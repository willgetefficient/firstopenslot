alter table booking_requests add column if not exists stripe_payment_method_id text;
alter table booking_requests add column if not exists stripe_payment_intent_id text;
alter table booking_requests add column if not exists card_status text not null default 'pending';
