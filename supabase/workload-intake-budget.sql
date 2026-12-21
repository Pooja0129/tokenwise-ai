-- Shared UTC-day request cap for the optional ChatGPT intake endpoint.
-- The endpoint permits at most 50 short requests per day and limits each
-- response to 1,200 output tokens. At the listed GPT-6.2 Sol rates, this
-- leaves substantial headroom below the assignment's $5/day ceiling.
create table if not exists public.workload_intake_daily_budget (
  day_utc date primary key,
  calls integer not null check (calls >= 0)
);

alter table public.workload_intake_daily_budget enable row level security;
revoke all on table public.workload_intake_daily_budget from public, anon, authenticated;

create or replace function public.claim_workload_intake_slot()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  claimed_calls integer;
begin
  insert into public.workload_intake_daily_budget (day_utc, calls)
  values ((now() at time zone 'utc')::date, 1)
  on conflict (day_utc) do update
    set calls = public.workload_intake_daily_budget.calls + 1
    where public.workload_intake_daily_budget.calls < 50
  returning calls into claimed_calls;

  return claimed_calls is not null;
end;
$$;

revoke all on function public.claim_workload_intake_slot() from public, anon, authenticated;
grant execute on function public.claim_workload_intake_slot() to service_role;
