-- Production D1 migration for firstopenslot-db.
-- Apply once before deploying Global Entry / NEXUS $29 alert checkout:
--   wrangler d1 execute firstopenslot-db --remote --file migrations/d1/005_global_entry_alerts.sql
-- The Worker also adds these columns on boot if they are missing.
alter table booking_requests add column vertical text;
alter table booking_requests add column conditional_approved integer;
alter table booking_requests add column alerts_paused integer not null default 0;
alter table booking_requests add column alert_expires_at text;
alter table booking_requests add column matching_slot_found integer not null default 0;
alter table booking_requests add column stripe_checkout_session_id text;
alter table booking_requests add column booked_at text;
