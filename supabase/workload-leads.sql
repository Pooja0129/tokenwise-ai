create table if not exists public.workload_leads (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) <= 254),
  company text,
  role text,
  team_size text check (team_size is null or team_size in ('1-5', '6-20', '21-50', '51-200', '201+')),
  current_monthly_usd numeric(12, 2) not null check (current_monthly_usd >= 0),
  monthly_savings_usd numeric(12, 2) not null check (monthly_savings_usd >= 0),
  annual_savings_usd numeric(12, 2) not null check (annual_savings_usd >= 0),
  shared_report_url text not null,
  consented_at timestamptz not null,
  marketing_consented_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists workload_leads_created_at_idx on public.workload_leads (created_at desc);
create index if not exists workload_leads_email_idx on public.workload_leads (email);

alter table public.workload_leads enable row level security;
-- No anon/authenticated policies: only the server-side service role can write or read lead records.
