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
  utm_source text,
  utm_medium text,
  utm_campaign text
);

create table if not exists public.cohort_config (
  id int primary key default 1,
  cohort_label text not null default 'December Cohort',
  cutoff_text text not null default 'December 20',
  spots_remaining int not null default 6
);

insert into public.cohort_config (id, cohort_label, cutoff_text, spots_remaining)
values (1, 'December Cohort', 'December 20', 6)
on conflict (id) do nothing;

alter table public.audit_leads enable row level security;
alter table public.cohort_config enable row level security;
