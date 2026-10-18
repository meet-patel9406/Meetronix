-- AI/ML Engineering Dashboard — initial schema
-- Apply with Supabase CLI/migrations. Review against existing project's schema first.
-- All tables below are private user-owned records. Never expose service-role credentials to clients.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  timezone text not null default 'your target market/Sydney',
  weekly_hours_target numeric(5,2),
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slug text not null,
  name text not null,
  project_type text not null default 'portfolio' check (project_type in ('foundation','portfolio')),
  summary text not null default '',
  problem_statement text not null default '',
  target_user text not null default '',
  scope jsonb not null default '[]'::jsonb,
  non_goals jsonb not null default '[]'::jsonb,
  status text not null default 'not_started' check (status in ('not_started','in_progress','blocked','review','completed','archived')),
  priority text not null default 'normal' check (priority in ('low','normal','high','critical')),
  start_date date,
  target_date date,
  repository_url text,
  demo_url text,
  architecture_url text,
  metrics jsonb not null default '{}'::jsonb,
  risks jsonb not null default '[]'::jsonb,
  reflection text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, slug)
);

create table if not exists public.roadmap_months (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month_number integer not null check (month_number between 1 and 12),
  title text not null,
  objective text not null default '',
  project_slugs text[] not null default '{}',
  deliverables jsonb not null default '[]'::jsonb,
  just_in_time_concepts jsonb not null default '[]'::jsonb,
  acceptance_criteria jsonb not null default '[]'::jsonb,
  evidence_to_publish jsonb not null default '[]'::jsonb,
  career_portfolio_action text not null default '',
  exit_gate text not null default '',
  status text not null default 'not_started' check (status in ('not_started','in_progress','blocked','review','completed','skipped')),
  skip_reason text,
  blocker_note text,
  start_date date,
  end_date date,
  notes text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, month_number)
);

create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  roadmap_month_id uuid references public.roadmap_months(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  slug text not null,
  title text not null,
  description text not null default '',
  deliverable text not null default '',
  just_in_time_concepts jsonb not null default '[]'::jsonb,
  acceptance_criteria jsonb not null default '[]'::jsonb,
  evidence_checklist jsonb not null default '[]'::jsonb,
  exit_gate text not null default '',
  status text not null default 'not_started' check (status in ('not_started','in_progress','blocked','review','completed','skipped')),
  skip_reason text,
  blocker_note text,
  start_date date,
  due_date date,
  completed_at timestamptz,
  notes text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, slug)
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  milestone_id uuid references public.milestones(id) on delete set null,
  roadmap_month_id uuid references public.roadmap_months(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  description text not null default '',
  status text not null default 'backlog' check (status in ('backlog','todo','in_progress','blocked','done','cancelled')),
  priority text not null default 'normal' check (priority in ('low','normal','high','critical')),
  due_date date,
  estimate_minutes integer check (estimate_minutes is null or estimate_minutes >= 0),
  actual_minutes integer check (actual_minutes is null or actual_minutes >= 0),
  tags text[] not null default '{}',
  blocker_note text,
  sort_order integer not null default 0,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slug text not null,
  name text not null,
  category text not null,
  description text not null default '',
  relevance text not null default '',
  status text not null default 'not_started' check (status in ('not_started','learning','practicing','demonstrated','needs_refresh')),
  confidence_note text not null default '',
  next_practice_action text not null default '',
  last_demonstrated_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, slug)
);

create table if not exists public.evidence_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  evidence_type text not null default 'other' check (evidence_type in ('repository','demo','test_report','benchmark','architecture','writeup','screenshot','certificate','other')),
  url text,
  description text not null default '',
  validation_method text not null default '',
  independent_capability_note text not null default '',
  related_project_id uuid references public.projects(id) on delete set null,
  related_milestone_id uuid references public.milestones(id) on delete set null,
  related_task_id uuid references public.tasks(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skill_evidence (
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete cascade,
  evidence_item_id uuid not null references public.evidence_items(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (skill_id, evidence_item_id)
);

create table if not exists public.learning_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_type text not null default 'learning' check (entry_type in ('learning','blocker','experiment','decision','reflection','debugging')),
  title text not null,
  body text not null default '',
  what_tried text not null default '',
  result text not null default '',
  takeaway text not null default '',
  next_action text not null default '',
  related_project_id uuid references public.projects(id) on delete set null,
  related_milestone_id uuid references public.milestones(id) on delete set null,
  related_task_id uuid references public.tasks(id) on delete set null,
  related_skill_id uuid references public.skills(id) on delete set null,
  links jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  url text,
  resource_type text not null default 'documentation' check (resource_type in ('documentation','course','article','video','book','dataset','tool','reference','other')),
  source text not null default '',
  why_useful text not null default '',
  status text not null default 'queued' check (status in ('queued','in_use','completed','reference')),
  related_skill_slugs text[] not null default '{}',
  related_project_slugs text[] not null default '{}',
  related_milestone_slugs text[] not null default '{}',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.career_opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  organization text not null,
  role_title text not null,
  location text not null default '',
  source_url text,
  source_note text,
  date_found date not null default current_date,
  date_checked date,
  application_status text not null default 'watching' check (application_status in ('watching','researching','ready_to_apply','applied','screening','interviewing','offer','rejected','withdrawn','closed')),
  required_skill_slugs text[] not null default '{}',
  evidence_gaps jsonb not null default '[]'::jsonb,
  next_action text not null default '',
  next_action_due date, not null default '',
  notes text not null default '',
  outcome text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  shipped_outcomes jsonb not null default '[]'::jsonb,
  failures_and_causes text not null default '',
  useful_concept text not null default '',
  demonstrated_skills jsonb not null default '[]'::jsonb,
  blockers jsonb not null default '[]'::jsonb,
  deferred_scope jsonb not null default '[]'::jsonb,
  next_week_outcomes jsonb not null default '[]'::jsonb,
  sustainability_note text not null default '',
  career_action text not null default '',
  evidence_links jsonb not null default '[]'::jsonb,
  time_spent_minutes integer check (time_spent_minutes is null or time_spent_minutes >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, week_start)
);

-- Helpful indexes
create index if not exists idx_months_user_order on public.roadmap_months(user_id, month_number);
create index if not exists idx_milestones_user_status on public.milestones(user_id, status, sort_order);
create index if not exists idx_tasks_user_status_due on public.tasks(user_id, status, due_date);
create index if not exists idx_tasks_user_project on public.tasks(user_id, project_id);
create index if not exists idx_skills_user_category on public.skills(user_id, category, status);
create index if not exists idx_learning_user_created on public.learning_entries(user_id, created_at desc);
create index if not exists idx_career_user_status on public.career_opportunities(user_id, application_status);
create index if not exists idx_reviews_user_week on public.weekly_reviews(user_id, week_start desc);

-- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array['profiles','projects','roadmap_months','milestones','tasks','skills','evidence_items','learning_entries','resources','career_opportunities','weekly_reviews']
  loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I', t, t);
    execute format('create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- RLS: user-owned tables are private.
do $$
declare t text;
begin
  foreach t in array array['profiles','projects','roadmap_months','milestones','tasks','skills','evidence_items','skill_evidence','learning_entries','resources','career_opportunities','weekly_reviews']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_select_own', t);
    execute format('create policy %I on public.%I for select using (auth.uid() = user_id)', t || '_select_own', t);
    execute format('drop policy if exists %I on public.%I', t || '_insert_own', t);
    execute format('create policy %I on public.%I for insert with check (auth.uid() = user_id)', t || '_insert_own', t);
    execute format('drop policy if exists %I on public.%I', t || '_update_own', t);
    execute format('create policy %I on public.%I for update using (auth.uid() = user_id) with check (auth.uid() = user_id)', t || '_update_own', t);
    execute format('drop policy if exists %I on public.%I', t || '_delete_own', t);
    execute format('create policy %I on public.%I for delete using (auth.uid() = user_id)', t || '_delete_own', t);
  end loop;
end $$;

-- Note: skill_evidence's composite primary key is not user_id-first, but RLS uses user_id.
-- Add FK consistency checks in application/service layer or add composite unique constraints
-- if cross-table ownership is a concern. RLS protects rows, but foreign-key references alone
-- do not prove the referenced row belongs to the same user. Validate ownership server-side.
