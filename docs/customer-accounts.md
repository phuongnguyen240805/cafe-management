# Customer accounts and private purchases

Updated 13 December 2026. Applies to the local Docker backend and frontend.

## Customer flow

- Header now links to **Đơn mua / My purchases**, replacing public order lookup.
- Customers register with name, a unique lowercase username and password. New public registrations are always `customer`; supplying another role is rejected.
- Sign-in is required to checkout. Guest browsing/cart remain available; a guest sent to sign-in can register and return to checkout with the current bag.
- Orders are assigned to the authenticated user's ID server-side. A submitted `customer_id` is ignored.
- My purchases lists only that customer's orders with pagination and tabs for confirmation, preparation, delivery, completion and cancellation. Detail includes items, totals, delivery details, payment state and timeline.
- Customers can cancel their own Pending/Preparing orders with a reason. A database transaction locks the order and restores stock once; a repeated cancellation is idempotent.
- Existing historical orders without `customer_id` are visible to operators only. They are not claimed by matching a name, phone or order number.

## Access controls

All order lookup, log, creation, cancellation and proof APIs require authentication. Query filters scope customer reads to `customer_id`; operators retain access needed for fulfillment. Customers cannot access global orders, staff management, status changes or payment verification.

Payment proofs are no longer served by `/uploads`. Only product images are served statically; proof downloads go through an authenticated owner/operator endpoint with `Cache-Control: private, no-store`. UI loads proof as an authenticated blob. Diagnostic/debug API routes are unmounted.

Sessions are verified with `/auth/me`, not trusted from a locally stored role. Expired JWTs cannot be refreshed. Query cache clears on sign-in/out and token changes across tabs. Cart clears when leaving a signed-in account, while a guest cart is retained on first sign-in. This does not implement email verification, password reset or a third-party identity provider.

## Database and deployment

Apply `migrations/009_customer_accounts.sql` after backup; it adds the customer role, nullable order owner and atomic cancellation function. Local database has been backed up in ignored tmp/. Docker first-volume init includes the migration. New function execution is restricted to backend roles, not PUBLIC.

For a separate Supabase cloud deployment, use server service credentials and private storage/RLS policies. Legacy cloud public payment-proof URLs require changing the bucket policies there too. The local Docker stack does not expose PostgreSQL/PostgREST on host ports and blocks legacy proof URLs at the application layer.

## Verification

- 10 backend tests passed (including owner vs non-owner access rules).
- Live local API test with two disposable customer accounts verified owner-only lists/details/logs/proofs/cancellation, anonymous blocking, no customer access to staff/admin operations, ignored spoofed customer IDs, forced registration role, safe public user responses, expired-session refusal and single stock restoration after repeated cancellation.
- Both temporary orders were cancelled and removed with their accounts/proof. No shipment or payment was made.
- Browser fixture checks passed for guest Buy now → registration → checkout, prefilled name, purchases tabs/detail/cancel, sign-out/account switch without prior-order leakage, session validation after reload and VI/EN.
- Purchase screens and customer header passed 320–1440 px horizontal overflow checks; no JavaScript page errors.

- Additional browser check passed for changing tokens in another tab: the open purchases screen synchronizes account identity and removes the previous customer's orders. Existing Admin sign-in/order access remains available.
