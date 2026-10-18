# Primary Coding-Agent Prompt

You are implementing a personal AI/ML Engineering Dashboard **inside an existing website**. This is an implementation task, not a request to build a separate demo.

## First action: inspect, do not code blindly
1. Inspect the repository tree, package manifest, framework, router, existing design system, auth, database clients, environment variable conventions, deployment target and test commands.
2. Identify existing reusable components and route/layout conventions.
3. Report a concise implementation plan and any risks before making broad changes.
4. Do not overwrite unrelated work, replace the framework, add a parallel app, or introduce a new design system.
5. If the app already uses Supabase, reuse the existing project/client/auth model. If not, add Supabase using the current stack's supported official client pattern.

## Read the full handoff pack
Read `PRODUCT_SPEC.md`, `DATA_MODEL.md`, `SEED_DATA.md`, `UI_AND_DESIGN.md`, `TEST_PLAN.md` and the SQL migration before implementation.

## Core objective
Create a polished, responsive, data-backed workspace that lets one learner manage a 12-month project-first AI/ML engineering plan aimed at AI/ML engineering competence and portfolio readiness. Users can change status, edit dates and content, add tasks, record learning gaps, attach evidence/links, track projects and skills, run weekly reviews, and see progress persist across sessions.

## Non-negotiable product rules
- Project-first learning. Do not recreate a static spreadsheet or course checklist.
- Avoid beginner-content repetition. Skills are validated through demonstrated work, explanations and debugging.
- Status and completion are editable; progress is computed from persisted records, not hardcoded.
- All meaningful user edits persist to Supabase and survive refresh/login.
- Use real loading, empty, error, and success states.
- Use accessible controls, keyboard navigation, labels, focus states and responsive layouts.
- Keep dates/timezones sane; store timestamps in UTC and render in the user's local timezone.
- Never put Supabase service-role keys or secrets in client code.
- Use Row Level Security (RLS) and authenticated-user scoping for every private table.
- Do not silently seed duplicate records. Use an explicit idempotent seeding strategy.
- Do not fabricate job listings, salary data, employment probabilities or employment or legal advice.
- Keep existing website functionality intact.

## Recommended architecture
Adapt to the existing stack. Prefer:
- Existing app routing and design system.
- Supabase Postgres as durable data store.
- Existing auth if present; otherwise Supabase Auth only if compatible with the current site.
- A typed data-access/service layer rather than Supabase calls scattered across UI components.
- Database migrations committed to the repository.
- Seed data imported via a controlled script or admin-only action; do not expose broad write access.
- Optimistic updates only where rollback/error handling is implemented.
- Derived progress computed from canonical tasks/milestones; avoid storing multiple inconsistent progress totals.

## Implementation order
### Phase 0 — repository reconnaissance
Return: current stack, route/layout plan, auth strategy, Supabase status, components to reuse, risks, test commands. Then proceed unless a truly blocking ambiguity exists.

### Phase 1 — foundation
- Add dashboard route(s) under the existing website.
- Add navigation entry consistent with the existing site.
- Add Supabase client using environment variables appropriate for this stack.
- Add typed domain models/data-access functions.
- Apply SQL migration and document environment setup.
- Implement authentication guard consistent with the app. Never rely on hidden UI alone for security.

### Phase 2 — core execution dashboard
Implement:
- Overview dashboard
- 12-month roadmap timeline/list
- Month detail and milestone detail
- Task management with status, priority, due date, estimate, tags and notes
- Skill tracker with evidence-based status
- Portfolio project detail pages
- Learning log / blocker log
- Weekly review

### Phase 3 — career and evidence
Implement:
- Portfolio evidence registry (GitHub, deployed demo, architecture docs, eval reports, screenshots, writeups)
- your target market career tracker for roles/applications and recurring skill requirements
- Resource library linked to milestones/skills
- Search and filters
- Export data to JSON/CSV if feasible without compromising core quality

### Phase 4 — quality and polish
- Responsive layout for desktop/tablet/mobile
- Charts and progress indicators based on database records
- Loading, empty, error and confirmation states
- Accessibility and keyboard interactions
- Automated tests for core workflows and RLS assumptions
- Error logging using the existing project conventions

### Phase 5 — verification and handoff
Run relevant lint, typecheck, tests and build. Verify:
1. User can create/update a task and see it after refresh.
2. Status changes update progress and are persisted.
3. User A cannot read/write User B's private records.
4. Seed operation is safe to rerun.
5. No secrets appear in browser bundles or committed files.
6. Existing site routes still work.

Report exactly what was implemented, migrations applied or still pending, environment variables needed (names only), tests run and results, and any known limitations. Never claim a deployment or migration succeeded unless verified.

## Design direction
Calm, professional engineering workspace. Dense enough for real work, not gamified. Use existing brand and tokens. Favor clear hierarchy, compact cards, strong typography, restrained color, visible progress, useful filters, and a command-center overview. Avoid oversized hero sections and excessive decorative charts.

## Data-model instructions
Use `DATA_MODEL.md` and the migration as the starting point. Adapt naming if needed to match existing conventions, but preserve semantics and RLS. If schema changes are needed, create a new migration rather than editing an already-applied migration.

## Important scope control
Do not implement every possible feature before the core persistence loop works. Prioritize:
1. Secure persistence
2. Roadmap/milestone/task status
3. Evidence and skill tracking
4. Weekly review
5. Career tracker and analytics
6. Optional enhancements

## Expected deliverables
- Integrated code in the existing website
- SQL migration(s)
- Seed/import mechanism and seed content
- `.env.example` with placeholder names only
- Updated project documentation
- Tests for persistence, progress derivation and access boundaries
- Short handoff report with run instructions
