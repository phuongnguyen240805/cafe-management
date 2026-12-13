# Việt Nam checkout, operations UI and GHN

Updated 13 December 2026 (Asia/Bangkok).

## Local use

Open http://localhost:8080. The VI / EN selector in the header remembers the selected language. Admin has a workspace sidebar, product search/form/table, metrics and staff management. Staff has search, date/status filters, queue summaries and payment collection actions. Existing API role protection remains in force.

Payment methods:

- Techcombank transfer: account holder **LEAXIE COFE**, account **90398838675**. Customer supplies a transfer reference or image. Staff verifies manually; this integration does not read bank transactions automatically.
- Delivery: COD (Cash on Delivery), initially **Pending Collection**. Staff records collection before completing the order.
- Pickup/dine-in: cash at the café, also Pending Collection, or Techcombank.

## Configure GHN later

Put these backend-only values in the root `.env` for Docker, or `backend/.env` for direct Node development:

```
GHN_TOKEN=
GHN_SHOP_ID=
GHN_ENV=production
GHN_ITEM_WEIGHT_GRAMS=500
GHN_PACKAGING_WEIGHT_GRAMS=200
GHN_PACKAGE_LENGTH_CM=25
GHN_PACKAGE_WIDTH_CM=20
GHN_PACKAGE_HEIGHT_CM=20
```

The GHN shop must already have the café's correct pickup address and phone. Use `GHN_ENV=staging` with staging credentials to test. Configure the weight/dimensions to match actual packing; current defaults estimate one 500 g item plus 200 g packaging. Quotes for packages at/over 20 kg require manual handling. A single generic item weight is an estimate, not per-product measured weight.

After filling credentials:

```
docker compose up -d --force-recreate backend
```

GHN master data supplies the current two-level province/ward list when configured. Without GHN credentials, a bundled public snapshot provides all 34 provinces/cities and 3,321 wards/communes so address selection still works. Its IDs are never sent as GHN IDs. Before quoting, the server resolves the selection through GHN's own master data and sends its exact names to the preview endpoint.

The backend calls **preview**, which returns fees and ETA without booking a shipment. Nothing calls GHN's create-order endpoint. Delivery checkout is unavailable while GHN is unconfigured or a quote fails. Pickup/dine-in remain available. Customer name, phone and delivery address go to GHN when the customer requests a quote.

Each quote expires after 10 minutes and is bound to recipient, address, payment method, product IDs, quantities and server prices. Changing those fields requires recalculation. The server calculates product prices and adds its stored fee; client-submitted prices/totals/fees are ignored. Quotes are held in backend memory: a backend restart invalidates them; multiple backend replicas would require a shared quote store.

## Database

Apply only the new migrations on an existing database; do not replay all older migrations:

- `007_vietnam_checkout.sql`: payment collection state, order currency, shipping details and ETA. Existing orders retain PHP and original amounts; new orders use VND.
- `008_demo_prices_vnd.sql`: backs up and updates only original demo rows with matching name, description and old price. Espresso 30,000; Cappuccino 45,000; Green Tea 35,000; Croissant 35,000 VND. Custom products and historical orders are unchanged. Review custom menu prices before using them as VND.

The local Docker database was backed up under ignored `tmp/` before these migrations. New-volume initialization includes both migrations. Reports count completed VND orders for VND revenue; historical order screens use their recorded currency.

## Sources

- GHN new provinces: https://developer.ghn.vn/vi/docs/master-data/get-province-new
- GHN new wards: https://developer.ghn.vn/vi/docs/master-data/get-ward-new
- GHN preview/fees/ETA: https://developer.ghn.vn/vi/docs/order/preview
- Public fallback dataset: https://provinces.open-api.vn/api/v2/?depth=2 (retrieved 13 December 2026), documentation https://provinces.open-api.vn/

## Verification

Run `npm test --prefix backend` for the GHN contract fixtures, missing-configuration behavior, address completeness, quote expiry/tampering and server pricing checks. No live GHN credentials were provided; live account authorization and carrier coverage cannot be verified yet.

### Completed verification (13 December 2026)

- Production frontend build passed; 8 backend tests passed, including Techcombank reference/proof validation, cash/COD pending collection, server pricing and refusal to complete unpaid orders.
- Admin, delivery management and staff screens passed responsive checks at 320, 390, 768, 1024 and 1440 px without page overflow or JavaScript errors.
- UI fixture checks passed: product/order search, VI/EN language persistence, Techcombank account display, COD, dependent address lists, GHN fee/ETA display, quote invalidation on address/payment changes, and intercepted checkout submission. No real order or shipment was submitted.
- Read-only checks on the real Docker stack passed: Admin login, sales API, 34 provinces and dependent wards, VND sample prices and missing-GHN behavior. Backend and database are healthy.
- Existing backend dependency audit warnings remain outside this UI/payment integration scope; this is a local demo deployment, not a production readiness certification.

### GHN connection verified

Credentials were configured in the ignored root .env on 13 December 2026. Read-only production checks succeeded for token authorization, shop ownership, pickup-address availability, 34 GHN provinces and dependent wards. Fee and ETA APIs also succeeded on a test route from the shop to its own address. No shipment was booked. This confirms connection, not coverage of every destination or suitability of every café product for carrier transport.

### Automatic shipping estimates

Checkout now waits 700 ms after complete recipient/address entry, then fetches GHN fee/ETA automatically. Changes to recipient, address, payment, item quantity or price invalidate the old quote. Expired quotes refresh automatically. Leaving Delivery cancels pending requests, stale responses cannot overwrite a newer estimate, and carrier errors require explicit retry rather than an automatic retry loop. Browser fixture checks covered these cases without sending customer data to GHN or placing an order.

### Techcombank transfer QR

Checkout generates a local VietQR/NAPAS transfer-to-account QR using Techcombank BIN 970407, the configured Leaxie account, VND order total and a unique transfer description for this checkout. Rendering uses qrcode.react; no bank details or amount are sent to a third-party QR image service. The code is hidden while delivery pricing is incomplete, expired or changing. Changing the final total regenerates the code. Staff still verifies transfers manually; QR display/scan does not mark an order Paid.

QR validation decoded the rendered SVG with an independent QR reader and checked BIN, account, currency, holder, transfer description, amount and CRC for pickup (30,000 VND) and delivery (55,000 VND) fixtures. No real money was transferred. Banking-app acceptance has not been manually tested.

The header's previous order CTA now opens /login and remains visible at desktop/tablet/mobile widths. Both VI and EN labels are supported.

References: https://api.vietqr.io/v2/banks and https://vietqr.hvsc.vn/tai-lieu .
