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
const hex = (buffer: ArrayBuffer) => Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, "0")).join("");
async function hmacSha256(secret: string, message: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message)));
}
function constantTimeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return result === 0;
}

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return fail("Method not allowed", 405);
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const secret = Deno.env.get("RAZORPAY_KEY_SECRET")!;
    const authorization = req.headers.get("Authorization");
    if (!authorization) return fail("Please sign in.", 401);
    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } } });
    const { data: authData, error: authError } = await userClient.auth.getUser();
    if (authError || !authData.user) return fail("Session expired. Sign in again.", 401);

    const { glassmartOrderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = await req.json();
    if (![glassmartOrderId, razorpayOrderId, razorpayPaymentId, razorpaySignature].every(v => typeof v === "string" && v.length > 0)) {
      return fail("Payment verification details are incomplete.");
    }
    const expected = await hmacSha256(secret, razorpayOrderId + "|" + razorpayPaymentId);
    if (!constantTimeEqual(expected, razorpaySignature)) return fail("Payment signature is invalid.", 403);

    const admin = createClient(supabaseUrl, serviceKey);
    const { data: order, error: orderError } = await admin.from("orders").select("*")
      .eq("id", glassmartOrderId).eq("user_id", authData.user.id).eq("razorpay_order_id", razorpayOrderId).maybeSingle();
    if (orderError || !order) return fail("Glassmart order could not be matched to this payment.", 404);

    // Confirm captured/paid state directly with Razorpay before marking the local order paid.
    const keyId = Deno.env.get("RAZORPAY_KEY_ID")!;
    const rpResponse = await fetch("https://api.razorpay.com/v1/payments/" + encodeURIComponent(razorpayPaymentId), {
      headers: { "Authorization": "Basic " + btoa(keyId + ":" + secret) },
    });
    const payment = await rpResponse.json();
    if (!rpResponse.ok || payment.order_id !== razorpayOrderId) return fail("Razorpay payment could not be confirmed.", 402);
    if (!["captured"].includes(payment.status)) return fail("Payment has not been captured yet. Current status: " + payment.status, 402);
    if (Number(payment.amount) !== Math.round(Number(order.total) * 100) || payment.currency !== "INR") {
      return fail("Payment amount does not match the Glassmart order.", 409);
    }

    const { data: updated, error: updateError } = await admin.from("orders").update({
      payment_status: "paid",
      payment_provider: "razorpay",
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      status: "confirmed",
      paid_at: new Date().toISOString(),
    }).eq("id", order.id).select().single();
    if (updateError) return fail("Payment verified, but order update failed. Contact support with payment ID " + razorpayPaymentId, 500);
    return json({ success: true, order: updated });
  } catch (error) {
    console.error("verify-razorpay-payment:", error);
    return fail("Unexpected payment verification error.", 500);
  }
});
