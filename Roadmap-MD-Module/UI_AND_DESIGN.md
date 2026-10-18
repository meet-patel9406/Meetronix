# UI and Interaction Design

## Design character
A calm, high-signal engineering workspace. Not a school LMS, not a gamified habit tracker, not a marketing landing page.

## Layout
- Desktop: left sidebar for primary sections; top bar for global search, quick-add, profile/settings.
- Main content width optimized for work surfaces; avoid excessive whitespace.
- Mobile: collapsible navigation, stacked cards, horizontal scrolling only for genuinely tabular data.
- Use existing site's brand tokens, typography and component library before introducing new styling.

## Overview layout
1. Compact page title and current month/milestone.
2. “Next actions” list with status, priority and due dates.
3. Progress row: roadmap progress, current project, evidence-backed skills, weekly review state.
4. Roadmap timeline or month grid.
5. Blockers and recent learning log.
6. Portfolio and career snapshot.

## Interaction patterns
- Inline status change for tasks and milestones.
- Edit forms in side panel/modal or dedicated page, consistent with existing app.
- Confirm destructive operations.
- Save state should be explicit: saving, saved, failed; do not imply persistence before server success.
- Use optimistic updates only with rollback and visible error handling.
- Provide empty states that suggest the next useful action.
- Add quick-capture actions for task, blocker, learning note and evidence.
- Filters should be shareable in URL if the existing router supports it naturally.

## Status colors
Use semantic and accessible status labels with text/icons, not color alone:
- not started/backlog: neutral
- in progress/learning: blue
- blocked: amber/red with reason
- review: violet/neutral
- completed/demonstrated: green
- cancelled/skipped: muted

## Charts and progress
Only display metrics with documented calculations. Keep charts secondary to action lists. All charts need text summaries and accessible labels.
