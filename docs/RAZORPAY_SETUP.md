# Glassmart Razorpay Test Mode setup

## 1. Run the payment database migration
In Supabase Dashboard → SQL Editor, run the contents of:
`supabase/migrations/202612030001_razorpay_orders.sql`

This adds payment status/provider and Razorpay order/payment IDs to existing orders.

## 2. Configure Edge Function deployment
Set your real Supabase project ref in `supabase/config.toml` (replace the placeholder), then deploy from the repository root using Supabase CLI:
```bash
supabase login
supabase link --project-ref YOUR_SUPABASE_PROJECT_REF
supabase functions deploy create-razorpay-order
supabase functions deploy verify-razorpay-payment
``

## 3. Configure Supabase secrets
In Supabase Dashboard → Edge Functions → Secrets, add:
- `RAZORPAY_KEY_ID`: client's Test Mode Key ID
- `RAZORPAY_KEY_SECRET`: client's Test Mode Key Secret
- `APP_ORIGIN`: exact Glassmart website origin, e.g. `https://your-glassmart-domain.vercel.app`

Supabase supplies `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions automatically. Never put the Razorpay secret in Vite environment variables or GitHub.

## 4. Razorpay account settings
Use Test Mode credentials. Enable automatic payment capture in Razorpay payment settings (or configure capture for your account). The verification function accepts only captured payments.

## 5. Test end-to-end
- Sign in to Glassmart with a customer account.
- Add a priced, in-stock product to the cart.
- Complete all delivery fields and click Place Hardware Order.
- Use the test payment method/details from Razorpay's official Test Mode documentation.
- Confirm checkout returns to Glassmart and displays the order confirmation.
- Check Supabase `orders`: `payment_status = paid`, `status = confirmed`, and the Razorpay IDs are populated.
- Check Admin → Orders for the payment references.

The backend validates cart prices against Supabase. Normal products use `products.offer_price`, then `products.price`, then `products.mrp`. Hardware uses `hardware_products.mrp`. Hardware variant stock is checked against `hardware_variants`. Items without a valid positive price fail safely.

A pending order is created before opening Razorpay. Cancelling or failing checkout leaves the order pending/failed for the store to inspect. The browser never marks an order as paid; the verification function checks the HMAC signature and fetches the payment status directly from Razorpay before updating Supabase.
