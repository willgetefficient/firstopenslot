-- Production D1 migration for firstopenslot-db.
-- Apply once before deploying refund handling:
--   wrangler d1 execute firstopenslot-db --remote --file migrations/d1/004_stripe_refund.sql
-- The Worker also adds these columns on boot if they are missing.
alter table booking_requests add column stripe_refund_id text;
alter table booking_requests add column refunded_at text;
