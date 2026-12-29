# First Open Slot

Independent SMS concierge for hard-to-get appointments. Live verticals: Texas DPS, Global Entry and NEXUS interviews, Florida DHSMV road tests and REAL ID, and New Jersey MVC road tests and REAL ID. Not affiliated with Texas DPS, CBP, DHS, FLHSMV, county tax collectors, or NJMVC.

Canonical site: [https://firstopenslot.com](https://firstopenslot.com)

Texas DPS, Florida DHSMV, and New Jersey MVC customers submit locations and dates. The service watches for cancellations, texts the customer, and books the appointment in the customer’s name after they relay the one-time verification code. That fee is $39, due only after the appointment is confirmed.

Global Entry and NEXUS use a different model. After conditional approval, the customer pays a $29 alert fee upfront. First Open Slot monitors CBP enrollment-center availability and texts a matching interview opening with a direct link. The customer books it themselves in their own Trusted Traveler account. We never collect Login.gov or TTP credentials.

## Architecture

- **Cloudflare Worker** (`firstopenslot`) serves the Next.js app through vinext.
- **D1** (`firstopenslot-db`) stores `booking_requests` and the back-and-forth `sms_messages` thread.
- **Stripe** Checkout in `mode: "setup"` saves a card for Texas DPS, Florida DHSMV, and New Jersey MVC with $0 charged today. The $39 fee is charged only after an appointment is confirmed. Global Entry and NEXUS use Checkout in `mode: "payment"` for the $29 alert fee.
- **Twilio** sends outbound texts and posts inbound replies to `POST /api/webhooks/twilio`.
- Signed card-save links stay on `https://firstopenslot.com/pay/FOS-…?t=…`.

## Repository structure

- `app/` — pages and API routes, including `/pay/[requestId]`, `/api/webhooks/twilio`, and `/api/ops/sms`
- `components/` — intake form, vertical hub/booking pages, and pay-link UI
- `lib/` — D1/Postgres access, Stripe, Twilio, signed pay links, and SMS thread logging
- `migrations/` — SQL for local Postgres/PGlite
- `scripts/` — migrations plus SMS, payment-link, payment-fix, and vertical end-to-end tests
- `wrangler.jsonc` — Worker name, D1 binding, and `firstopenslot.com` routes

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without `DATABASE_URL`, requests are stored in local PGlite (`.pglite/`). Without Stripe and Twilio credentials, the intake flow still completes in demo mode: the request is saved, and no live text or card hold is sent.

Set `SITE_URL` only when you need canonical URLs to differ from `https://firstopenslot.com`.

## Scripts

- `npm run dev` — development server
- `npm run typecheck` — TypeScript
- `npm run lint` — ESLint
- `npm run build` — production build, then SQL migrations when `DATABASE_URL` is set
- `npm run build:vinext` — Cloudflare Worker bundle
- `npm run test:sms` — back-and-forth SMS webhook flow
- `npm run test:payment-link` — payment link extracted from the PAY text
- `npm run test:payments` — statement descriptor, charge idempotency, refunds, and confirmation SMS copy
- `npm run test:verticals` — four-vertical pages, sitemap, and intake checks
- `npm run test:alerts` — Global Entry $29 alert checkout, SMS commands, and webhook handling
- `npm run test:e2e` — SMS, payment-link, payment-fix, vertical, and alert suites, with a pass/fail summary

The e2e scripts default to `BASE_URL=http://127.0.0.1:8787`. Pass `--base-url https://firstopenslot.com` to target production. If `TWILIO_AUTH_TOKEN` is set, the scripts sign `X-Twilio-Signature`. If `CONCIERGE_OPS_TOKEN` is set, the SMS suite also reads the logged thread from `GET /api/ops/sms`.

## Environment

Names only. Do not commit secret values.

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Optional override for canonical origin. Defaults to `https://firstopenslot.com`. |
| `NEXT_PUBLIC_SITE_URL` | Optional origin used when building SMS card-save links. Defaults to `https://firstopenslot.com`. |
| `DATABASE_URL` | Postgres connection string in production |
| `STRIPE_SECRET_KEY` | Stripe secret key for SetupIntent card holds and the confirmation charge |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key returned to the client when card setup is enabled |
| `STRIPE_WEBHOOK_SECRET` | Verifies `POST /api/webhooks/stripe` |
| `TWILIO_ACCOUNT_SID` | Twilio account |
| `TWILIO_AUTH_TOKEN` | Twilio auth token and inbound webhook signature secret |
| `TWILIO_FROM_NUMBER` | SMS sender number, if not using a Messaging Service |
| `TWILIO_MESSAGING_SERVICE_SID` | Optional Twilio Messaging Service for A2P 10DLC |
| `ALLOW_UNSIGNED_TWILIO_TEST` | Local-only escape hatch for unsigned webhook tests on localhost |
| `CONCIERGE_OPS_TOKEN` | Bearer token for ops confirm, payment-link, SMS, and refund routes |

Card hold flow: `POST /api/requests` creates a Stripe customer when `STRIPE_SECRET_KEY` is set, then texts a signed `https://firstopenslot.com/pay/FOS-…?t=…` link. Opening that branded link starts a Stripe Checkout Session in `mode: "setup"` so the customer can save Apple Pay, Google Pay, Link, or a card with $0 charged today. `/texas-dps/book` offers the same Checkout setup CTA after intake. The $39 PaymentIntent is created only from the ops confirmation route, after the appointment is confirmed.

Global Entry / NEXUS flow: `POST /api/requests` with `vertical=global-entry` requires conditional approval, then starts Stripe Checkout in `mode: "payment"` for $29. `checkout.session.completed` activates alerts. `charge.refunded` deactivates them. Apply `migrations/d1/005_global_entry_alerts.sql` to production D1 before deploying this flow.

Inbound texts can ask for `PAY`/`LINK`, `STATUS`, or send a 4–8 digit DPS verification code. Global Entry customers can reply `PAUSE`, `RESUME`, or `BOOKED`. `STOP` and `HELP` follow Twilio defaults. Ops can send a follow-up with `POST /api/ops/sms` and read the thread with `GET /api/ops/sms?requestId=FOS-…`. Ops can refund a charged booking with `POST /api/ops/refund`. Apply `migrations/d1/004_stripe_refund.sql` to production D1 `firstopenslot-db` before deploying refund handling. Local Postgres/PGlite uses `migrations/004_stripe_refund.sql`.

## Routes

- `/` First Open Slot umbrella home
- `/texas-dps` Texas DPS pillar hub
- `/texas-dps/book` intake
- `/pay/[requestId]` signed mobile card-save link that opens Stripe Checkout setup
- `GET/POST /api/pay/[requestId]/checkout` starts a fresh Checkout setup session
- `POST /api/ops/refund` Bearer-protected refund for a charged booking
- `/texas-dps/locations` and `/texas-dps/locations/[slug]`
- `/texas-dps/road-test`
- `/texas-dps/first-time-license`
- `/texas-dps/guides` and `/texas-dps/guides/[slug]`
- `/privacy`, `/terms`, `/disclaimer`
- `/sitemap.xml`, `/robots.txt`
- `/llms.txt`, `/llms-full.txt`

Older paths such as `/book`, `/locations/...`, `/services/...`, and `/guides/...` redirect to the Texas DPS URLs.
