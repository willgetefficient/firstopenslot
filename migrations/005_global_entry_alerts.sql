-- Idempotent Global Entry / NEXUS alert-fee columns for Postgres/PGlite.
-- Production D1 cannot run ADD COLUMN IF NOT EXISTS; apply migrations/d1/005_global_entry_alerts.sql
-- to firstopenslot-db before deploying the $29 alert checkout.
alter table booking_requests add column if not exists vertical text;
alter table booking_requests add column if not exists conditional_approved integer;
alter table booking_requests add column if not exists alerts_paused integer not null default 0;
alter table booking_requests add column if not exists alert_expires_at text;
alter table booking_requests add column if not exists matching_slot_found integer not null default 0;
alter table booking_requests add column if not exists stripe_checkout_session_id text;
alter table booking_requests add column if not exists booked_at text;
