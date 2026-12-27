create table if not exists booking_requests (
  id text primary key,
  created_at timestamptz not null default now(),
  status text not null default 'received',
  appointment_type text not null,
  metro_slug text not null,
  office_slugs text[] not null,
  date_start date not null,
  date_end date not null,
  time_of_day text not null,
  full_name text not null,
  email text not null,
  phone text not null,
  sms_opt_in boolean not null,
  notes text,
  stripe_customer_id text,
  stripe_setup_intent_id text,
  stripe_payment_method_id text,
  stripe_payment_intent_id text,
  card_status text not null default 'pending',
  payment_status text not null default 'unpaid',
  demo_mode boolean not null default true
);

create index if not exists booking_requests_created_at_idx
  on booking_requests (created_at desc);

create index if not exists booking_requests_phone_idx
  on booking_requests (phone);
