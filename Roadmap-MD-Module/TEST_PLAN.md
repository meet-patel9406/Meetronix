# Test Plan and Definition of Done

## Functional tests
### Roadmap
- User can view all 12 months and open month detail.
- User can edit a milestone status, dates, notes and acceptance criteria.
- Status survives refresh and new session.
- Skipped milestone requires a reason.
- Blocked milestone supports blocker text.

### Tasks
- User can create, edit, filter and change task status.
- Invalid dates/required fields are rejected with helpful messages.
- Task links to correct milestone/project.
- Progress recalculates after status changes.

### Skills and evidence
- Skill can move between statuses.
- Demonstrated status requires or strongly prompts for artifact, validation method and independent-capability note.
- Evidence links are clickable and editable.
- Completing a task does not silently mark a skill demonstrated.

### Learning log and weekly review
- User can create log entries linked to tasks/projects/milestones.
- Weekly review saves, loads and can be edited.
- Latest review appears on overview.

### Career tracker
- User can create/update an opportunity and log next action.
- Source URL and date checked are stored for claims about role requirements or location-specific requirements wording.
- No fabricated job data is seeded as real.

### Persistence and access control
- Records survive refresh.
- Authenticated user can only access own private records.
- Anonymous user cannot access private records.
- Attempted user_id spoofing is rejected.
- Seed/initializer is idempotent and does not duplicate rows on rerun.

## Quality tests
- Existing app tests still pass.
- Lint/typecheck/build pass according to project scripts.
- Responsive layout checked at mobile and desktop widths.
- Keyboard navigation and visible focus work.
- Forms have labels and errors are announced/accessibly associated.
- Loading, empty, error and success states are present.
- No secrets in browser bundle or committed files.
- SQL migration applies cleanly to a fresh local/test Supabase database.

## Manual end-to-end acceptance
1. Sign in.
2. Initialize roadmap data.
3. Change Month 1 milestone to in progress.
4. Create task “Add tests for malformed CSV rows”.
5. Mark task done and refresh.
6. Add learning entry describing the test and result.
7. Add evidence URL to a skill.
8. Complete a weekly review.
9. Confirm dashboard progress reflects the change.
10. Sign in as another user and confirm no private records leak.

## Reporting
The agent must report actual command outputs or concise outcomes. Do not claim tests passed if they were not run.
