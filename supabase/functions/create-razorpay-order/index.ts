/// <reference path="../_shared/deno.d.ts" />
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("APP_ORIGIN") || "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "Content-Type": "application/json" },
});
const fail = (message: string, status = 400) => json({ error: message }, status);

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return fail("Method not allowed", 405);
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const keyId = Deno.env.get("RAZORPAY_KEY_ID")!;
    const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET")!;
    if (!keyId || !keySecret) return fail("Razorpay is not configured. Add the Test Mode API keys to Supabase secrets.", 503);

    const auth = req.headers.get("Authorization");
    if (!auth) return fail("Please sign in before checkout.", 401);
    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: auth } } });
    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData.user) return fail("Your session has expired. Please sign in again.", 401);

    const { items, customer } = await req.json();
    if (!Array.isArray(items) || items.length === 0) return fail("Your cart is empty.");
    const required = ["name", "email", "phone", "address", "city", "state", "pin"];
    if (!customer || required.some(k => !String(customer[k] || "").trim())) return fail("Please complete all delivery details.");

    // Validate each submitted line against the current server-side catalogue prices.
    const admin = createClient(supabaseUrl, serviceKey);
    let totalPaise = 0;
    const verifiedItems = [];
    for (const item of items) {
      const qty = Math.max(1, Math.min(100, Math.floor(Number(item.quantity) || 1)));
      let unitPrice: number | null = null;
      let productName = String(item.name || "").slice(0, 180);
      let lineDescription = String(item.description || "").slice(0, 500);
      if (item.kind === "product") {
        const { data, error } = await admin.from("products").select("id,name,mrp,offer_price,price,stock").eq("id", item.id).maybeSingle();
        if (error || !data) return fail("A product in your cart is no longer available. Refresh your cart.");
        unitPrice = Number(data.offer_price || data.price || data.mrp || 0);
        productName = data.name;
        if (Number(data.stock) >= 0 && Number(data.stock) < qty) return fail(productName + " does not have enough stock.");
      } else if (item.kind === "hardware") {
        const rawId = String(item.id || "");
        const parts = rawId.split(":");
        if (parts.length < 5 || parts[0] !== "hw") return fail("Unable to validate a hardware cart item.");
        const groupName = parts[1];
        const categoryName = parts[2];
        const brand = parts[3];
        const { data, error } = await admin.from("hardware_products").select("id,group_name,category_name,brand,mrp,active").eq("group_name", groupName).eq("category_name", categoryName).eq("brand", brand).eq("active", true).maybeSingle();
        if (error || !data) return fail("A hardware item in your cart is no longer available.");
        unitPrice = Number(data.mrp || 0);
        const { data: variantRows } = await admin.from("hardware_variants").select("size,material,finish,stock,active").eq("hardware_product_id", data.id).eq("active", true);
        const opts = item.options || {};
        if (variantRows?.length) {
          const variant = variantRows.find(v => String(v.size) === String(opts.Size || "Standard") && String(v.material) === String(opts.Material || "Standard") && String(v.finish) === String(opts.Finish || "Standard"));
          if (!variant || Number(variant.stock || 0) < qty) return fail("The selected hardware variant is unavailable or out of stock.");
        }
        productName = String(data.brand) + " " + String(data.category_name);
      } else {
        return fail("An unsupported product was found in your cart.");
      }
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) return fail("A product is missing a valid price. Please contact the store.");
      const lineTotal = Math.round(unitPrice * 100) * qty;
      totalPaise += lineTotal;
      verifiedItems.push({
        id: item.id, name: productName, description: lineDescription,
        quantity: qty, price: unitPrice, options: item.options || {}, kind: item.kind,
      });
    }
    if (totalPaise < 100) return fail("The minimum payment amount is ₹1.");
    if (totalPaise > 50000000) return fail("Order total exceeds the supported payment limit.");

    // Create pending order first so a cancelled/failed payment is still visible to the store.
    const { data: glassOrder, error: insertError } = await admin.from("orders").insert({
      user_id: userData.user.id,
      items: verifiedItems,
      total: totalPaise / 100,
      status: "pending",
      payment_status: "pending",
      payment_provider: "razorpay",
      customer_name: String(customer.name).slice(0, 150),
      phone: String(customer.phone).slice(0, 30),
      email: String(customer.email).slice(0, 254),
      address: String(customer.address).slice(0, 600),
      city: String(customer.city).slice(0, 100),
      state: String(customer.state).slice(0, 100),
      pin: String(customer.pin).slice(0, 15),
    }).select().single();
    if (insertError) return fail("Could not create the pending order: " + insertError.message, 500);

    const rpResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Authorization": "Basic " + btoa(keyId + ":" + keySecret),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: totalPaise,
        currency: "INR",
        receipt: "gm_" + String(glassOrder.id).replace(/[^a-zA-Z0-9]/g, "").slice(-30),
        notes: { glassmart_order_id: String(glassOrder.id), customer_id: userData.user.id },
      }),
    });
    const rpOrder = await rpResponse.json();
    if (!rpResponse.ok || !rpOrder.id) {
      await admin.from("orders").update({ payment_status: "failed", status: "payment_failed" }).eq("id", glassOrder.id);
      return fail(rpOrder.error?.description || "Razorpay could not create the payment order.", 502);
    }
    const { error: saveError } = await admin.from("orders").update({ razorpay_order_id: rpOrder.id }).eq("id", glassOrder.id);
    if (saveError) return fail("Razorpay order created but could not be attached to Glassmart order. Contact support.", 500);

    return json({
      glassmartOrderId: glassOrder.id,
      orderId: rpOrder.id,
      amount: rpOrder.amount,
      currency: rpOrder.currency,
      keyId,
    });
  } catch (error) {
    console.error("create-razorpay-order:", error);
    return fail("Unexpected payment setup error.", 500);
  }
});
