alter table booking_requests add column if not exists verification_code text;

create table if not exists sms_messages (
  id text primary key,
  request_id text,
  direction text not null,
  from_number text not null,
  to_number text not null,
  body text not null,
  twilio_sid text,
  created_at timestamptz not null default now()
);

create index if not exists sms_messages_request_id_idx
  on sms_messages (request_id, created_at);
