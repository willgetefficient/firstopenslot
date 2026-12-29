-- Idempotent refund columns for Postgres/PGlite.
-- Production D1 cannot run ADD COLUMN IF NOT EXISTS; apply migrations/d1/004_stripe_refund.sql
-- to firstopenslot-db before deploying refund handling.
alter table booking_requests add column if not exists stripe_refund_id text;
alter table booking_requests add column if not exists refunded_at text;
