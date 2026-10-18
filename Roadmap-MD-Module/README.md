# AI/ML Engineering Dashboard — Agent Handoff Pack

This folder is the implementation brief for adding a project-first AI/ML learning and career dashboard to an **existing website**.

## Read in this order
1. `AGENT_IMPLEMENTATION_PROMPT.md` — paste this into your coding agent as the primary task.
2. `PRODUCT_SPEC.md` — product behavior, information architecture, UX and acceptance criteria.
3. `DATA_MODEL.md` — domain entities and relationships.
4. `supabase/migrations/001_initial_schema.sql` — initial database schema, indexes, triggers and Row Level Security.
5. `SEED_DATA.md` — canonical 12-month roadmap and five portfolio projects.
6. `UI_AND_DESIGN.md` — visual design and interaction guidance.
7. `TEST_PLAN.md` — definition of done and test scenarios.

## Important implementation rule
The agent must inspect the current website before changing anything. Preserve its framework, styling system, routing, authentication and deployment conventions. Do not scaffold a second website or replace the existing app. If a stack decision conflicts with this brief, keep the existing stack and adapt the implementation.

## Product principle
This is not a course catalog or a static spreadsheet. It is a personal engineering execution system:
**deliverable → build → identify gap → targeted learning → test → evidence → review**.

The roadmap is focused on engineering competence and portfolio evidence; it does not guarantee employment or market outcomes. Keep career guidance country-neutral and verify any external employment information against current authoritative sources.

## Suggested delivery phases
- Phase 0: inspect repository, report existing architecture and propose the smallest safe integration plan.
- Phase 1: dashboard shell, navigation, Supabase connection and auth-aware data access.
- Phase 2: roadmap, milestones, tasks, skill evidence and status tracking.
- Phase 3: projects, learning log, resources, career tracker and weekly review.
- Phase 4: analytics, import/export, accessibility, tests, error/loading/empty states.
- Phase 5: security review, migrations, deployment and handoff documentation.

Do not mark a phase complete without running its checks and reporting the actual results.
