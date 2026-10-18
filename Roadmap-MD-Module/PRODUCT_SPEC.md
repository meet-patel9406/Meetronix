# Product Specification

## 1. Product definition
**Working name:** AI/ML Engineering OS  
**Purpose:** A single dashboard to plan, build, validate and present engineering work across a 12-month AI/ML path, with your target market employability as a recurring constraint.

The product must help answer:
- What should I build next?
- Why does this deliverable matter?
- What do I need to learn right now to unblock it?
- How do I prove that I understand it?
- What have I shipped, and what is still blocked?
- Which skills are backed by real evidence?
- How does this evidence map to target your target marketn roles?

## 2. Core learning loop
Every milestone uses:
1. Outcome / engineering requirement
2. Small deliverable
3. Implementation
4. Blockers and targeted theory
5. Tests / experiments / validation
6. Evidence
7. Reflection and next step

A course or resource is supporting material, not the main unit of progress.

## 3. Information architecture
Suggested routes; adapt to existing routing:
- `/engineering` — Overview
- `/engineering/roadmap` — 12-month roadmap
- `/engineering/roadmap/:monthId` — Month and milestone detail
- `/engineering/tasks` — Task board/list
- `/engineering/projects` — Five portfolio projects
- `/engineering/projects/:projectId` — Project workspace
- `/engineering/skills` — Skill tracker and evidence
- `/engineering/learning-log` — Learning notes, blockers, experiments
- `/engineering/reviews` — Weekly reviews
- `/engineering/career` — your target market role/application tracker
- `/engineering/resources` — Resource library
- `/engineering/settings` — Preferences, exports and data tools

Do not create every route as an empty shell. Implement the core end-to-end workflows first.

## 4. Overview dashboard
Show:
- Current month and current milestone
- Next 3 actionable tasks, overdue tasks and blocked items
- Overall roadmap completion, derived from completed milestones/tasks
- Current project health/status
- Skills currently being developed vs demonstrated
- Recent learning log entries
- Latest weekly review and unresolved blockers
- Portfolio evidence completeness
- Career pipeline snapshot (if used)

Avoid vanity metrics. Every metric must have a defined calculation and link to the records behind it.

## 5. Roadmap and milestone behavior
Each month includes:
- Month number and title
- Objective / theme
- Main project(s)
- Deliverables
- Just-in-time concepts
- Acceptance criteria
- Evidence to publish
- your target market career action
- Exit gate
- Status, start/end dates, notes and review history

Milestone status enum:
`not_started`, `in_progress`, `blocked`, `review`, `completed`, `skipped`.

Rules:
- User can edit status, dates, content and notes.
- Completing a milestone should prompt for/encourage evidence and exit-gate confirmation, but must not make the app unusable if evidence is temporarily missing.
- A skipped milestone remains visible and requires a reason.
- Blocked milestones should support a blocker note and optional linked task.
- Progress is derived from milestone status and/or weighted child tasks with one documented rule. Do not mix both silently.

Recommended initial progress rule: percentage = completed milestones / non-skipped milestones × 100. Display task completion separately. If milestone weights are later introduced, migrate explicitly.

## 6. Task system
Fields: title, description, milestone, project, status, priority, due date, estimate, actual time optional, tags, blocker, created/updated dates.
Status enum: `backlog`, `todo`, `in_progress`, `blocked`, `done`, `cancelled`.
Priority enum: `low`, `normal`, `high`, `critical`.
Views: list and kanban; filters for month, project, status, priority and due date.
Interactions: create/edit, status change, reorder where supported, archive/cancel, mark blocked with reason, link to learning log or evidence.

Tasks should be small enough to complete in one or a few focused sessions. Avoid tasks like “learn Python” or “finish ML”; use observable outcomes such as “write a test for malformed records”.

## 7. Five portfolio projects
1. **Project 0 — Python Service Foundation** (foundational cross-cutting project; added to support the current starting level)
2. **Project 1 — Production Tabular ML API**
3. **Project 2 — PyTorch Deep Learning System**
4. **Project 3 — Enterprise RAG Platform**
5. **Project 4 — Evaluated AI Agent**
6. **Project 5 — Flagship AI Product**

The source roadmap mentions five portfolio projects. Project 0 is a learning foundation, not a sixth flagship portfolio project. The five portfolio projects are Projects 1–5.

Each project stores:
- Problem statement and target user
- Scope / non-goals
- Status and target dates
- Architecture and major decisions
- Milestones
- Tasks
- Acceptance criteria
- Metrics / experiments
- Risks and known limitations
- Evidence links
- README/demo/repository URLs
- Reflection and next iteration

## 8. Evidence-first skill tracker
Skill status:
`not_started`, `learning`, `practicing`, `demonstrated`, `needs_refresh`.

Each skill includes category, description, relevance, related milestones/projects, evidence links, last demonstrated date, confidence note and next practice action.

A skill is `demonstrated` only when the user records:
- An artifact or code link
- A validation method (test, experiment, benchmark, deployment or explanation)
- A short note about what they can now do independently

Do not auto-mark skills demonstrated just because a related task is done.

## 9. Learning log / blocker log
Entry types: `learning`, `blocker`, `experiment`, `decision`, `reflection`, `debugging`.
Fields: title, body, related milestone/project/task/skill, what was tried, result, takeaway, next action, links, created date.
Support quick capture from a task or project page.

## 10. Weekly review
A review should capture:
- Shipped outcomes
- What failed and why
- Most useful concept learned
- Skills demonstrated with evidence
- Current blockers
- Scope removed/deferred
- Next week's 1–3 outcomes
- Energy/sustainability note (optional)
- Interview/career action completed
- Links to commits/demos

Do not score the user by hours alone. Time can be recorded but shipped outcomes and demonstrated capability are primary.

## 11. your target market career tracker
This is a personal evidence and application tracker, not an immigration/legal advisor.
Fields:
- Organization
- Role title
- Location
- Source URL
- Date found
- Application status: `watching`, `researching`, `ready_to_apply`, `applied`, `screening`, `interviewing`, `offer`, `rejected`, `withdrawn`, `closed`
- Required skills (links to skill catalog where possible)
- Evidence gaps
- Next action and due date
- Notes / outcome
- Any location-specific requirement recorded only when the user explicitly chooses to track it, with source URL and date checked

Never scrape or invent live jobs unless explicitly requested and implemented safely. Do not infer legal eligibility or make unsupported employment claims. Keep the tracker country-neutral by default.

## 12. Resources
A resource may be documentation, course, article, video, book, dataset or reference.
Fields: title, URL, type, source, related skills/milestones/projects, why it is useful, status (`queued`, `in_use`, `completed`, `reference`), notes.
Resource lists must support user curation. No giant default course list.

## 13. Search, filters, export
- Global search across milestones, tasks, projects, skills, logs and resources.
- Filters and sort on major lists.
- JSON export of the user's records is strongly recommended.
- CSV export for tasks, skills and career tracker is useful.
- Any import must validate schema and show a preview before writing.
- Avoid destructive bulk operations without confirmation.

## 14. Persistence and security
- Supabase Postgres is the durable source of truth.
- Private user records must be scoped to `auth.uid()` with RLS.
- Do not trust user IDs supplied by the browser for authorization.
- Service-role key only on trusted server environments; never in client bundles.
- Public reference content can be seeded as read-only templates, but personal progress must be per-user.
- Use migrations in source control and document how to apply them.
- Use created_at / updated_at consistently.
