# Glassmart Razorpay Test Mode setup

## 1. Supabase database migration
Run `supabase/migrations/202612030001_razorpay_orders.sql` once in Supabase SQL Editor.

## 2. Deploy Edge Functions
Deploy these two functions from the repository using Supabase CLI:
```bash
supabase functions deploy create-razorpay-order
supabase functions deploy verify-razorpay-payment
``

## 3. Configure secrets in Supabase
In Supabase Dashboard → Edge Functions → Secrets, add:
- `RAZORPAY_KEY_ID`: client's Test Mode Key ID
- `RAZORPAY_KEY_SECRET`: client's Test Mode Key Secret
- `APP_ORIGIN`: the exact Glassmart Vercel website origin, e.g. `https://your-glassmart-domain.vercel.app`

Supabase provides `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions automatically. Never put the Razorpay secret in Vite environment variables or the GitHub repository.

## 4. Razorpay account settings
Use Test Mode keys. For automatic capture, enable payment capture in the Razorpay account's payment settings. The verification function deliberately accepts only captured payments.

## 5. Test
- Sign in to Glassmart with a customer account.
- Add an in-stock, priced item to the cart.
- Complete delivery details and place the order.
- Use Razorpay's official Test Mode payment methods/details shown in its docs.
- Confirm the customer returns to Glassmart with an order confirmation.
- Verify the order is `payment_status=paid` and `status=confirmed` in Supabase.
- Verify payment and order IDs appear in Admin → Orders.

The checkout backend validates submitted products against current Supabase catalogue prices. Hardware prices currently come from `hardware_products.mrp`; hardware variant availability is checked against `hardware_variants`. If a catalogue record has no price, it will fail safely rather than charging a client-provided amount.

## Notes
A pending Glassmart order is created before the Razorpay window. Cancelling checkout leaves it pending so support staff can inspect it. The browser never marks an order paid; the verification function checks the HMAC signature and retrieves the payment from Razorpay before updating Supabase.
