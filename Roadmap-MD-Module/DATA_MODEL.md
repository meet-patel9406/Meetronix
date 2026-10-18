# Data Model and Persistence Rules

## Modeling approach
Separate reusable **template content** from user-specific **progress** where practical. For the initial personal dashboard, the simplest safe model is:
- Seeded user-owned records created for the authenticated user by an idempotent initializer, OR
- Shared read-only template tables plus user-owned progress tables.

Prefer shared template tables only if the implementation can handle ownership and updates cleanly. Do not expose unrestricted writes to shared seed templates. The provided migration uses user-owned records for simplicity and RLS.

## Main entities
- `profiles`: user preferences and dashboard settings
- `roadmap_months`: monthly objectives and career actions
- `milestones`: concrete project milestones and acceptance criteria
- `tasks`: actionable work linked to milestones/projects
- `projects`: portfolio project workspaces
- `skills`: skill inventory and evidence state
- `skill_evidence`: artifacts that demonstrate a skill
- `learning_entries`: learning notes, blockers, experiments, decisions, reflections
- `resources`: curated references
- `career_opportunities`: job/role/application tracker
- `weekly_reviews`: weekly reflection and next actions
- `evidence_items`: portfolio artifacts, links and documents
- `project_milestones`: join table if a milestone maps to multiple projects (optional; can instead use project_id on milestone for MVP)

## Common rules
- Use UUID primary keys.
- Every private record has `user_id uuid not null references auth.users(id) on delete cascade`.
- Use `timestamptz` for timestamps, `date` for due/start/end dates.
- Use `jsonb` only for flexible metadata, not for core fields that need filtering, constraints or joins.
- Index common filters (`user_id`, status, due date, month/order).
- Add `updated_at` trigger to mutable tables.
- RLS enabled on every user-owned table.
- Policies must use `auth.uid() = user_id` for select/insert/update/delete.
- Prefer `WITH CHECK (auth.uid() = user_id)` on inserts and updates.
- Do not allow users to alter `user_id` on update; enforce through RLS and/or trigger.
- Ensure `SECURITY DEFINER` functions, if any, set a safe `search_path` and are narrowly scoped.
- Never ship service-role credentials to the browser.
