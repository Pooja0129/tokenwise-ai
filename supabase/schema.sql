create table if not exists public.audit_leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company text,
  role text,
  team_size text,
  monthly_savings_usd numeric(12, 2) not null check (monthly_savings_usd >= 0),
  annual_savings_usd numeric(12, 2) not null check (annual_savings_usd >= 0),
  audit_id text not null,
  consented_at timestamptz not null,
  marketing_consented_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.audit_leads add column if not exists marketing_consented_at timestamptz;

create index if not exists audit_leads_created_at_idx on public.audit_leads (created_at desc);
create index if not exists audit_leads_email_idx on public.audit_leads (email);

alter table public.audit_leads enable row level security;
-- No anon/authenticated policies: only the server-side service role may insert or read leads.
