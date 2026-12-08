-- OwnerSight schema (applied to the Supabase project "ownersight")
create table if not exists public.audit_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  full_name text not null,
  business_name text not null,
  whatsapp_number text not null,
  sector text,
  team_scale text,
  branches text,
  primary_challenge text,
  urgency_timeline text,
  seriousness_tier text,
  is_qualified boolean default false,
  status text not null default 'stage1_captured',
  follow_up_status text not null default 'new',
  next_follow_up date,
  notes text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  session_id text
);
create index if not exists audit_leads_created_idx on public.audit_leads (created_at desc);

create table if not exists public.funnel_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event text not null,
  session_id text,
  lead_id uuid references public.audit_leads(id) on delete set null,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  meta jsonb
);
create index if not exists funnel_events_created_idx on public.funnel_events (created_at desc);
create index if not exists funnel_events_event_idx on public.funnel_events (event);

create table if not exists public.cohort_config (
  id int primary key default 1,
  cohort_label text not null default 'This Week',
  cutoff_text text not null default 'this week',
  spots_remaining int not null default 6
);
insert into public.cohort_config (id) values (1) on conflict (id) do nothing;

-- Only the server (service role) can read or write. No public policies.
alter table public.audit_leads enable row level security;
alter table public.funnel_events enable row level security;
alter table public.cohort_config enable row level security;
