# Session sweep state

Maintained by the session orchestrator. Each sweep reads this file, reports only what differs from it, then rewrites it. Edit any section by hand; the next sweep keeps your edits.

Last sweep: never

## How to re-arm

The sweep is a session-scoped cron in the orchestrator session ({{SESSION_ID}}). It is lost when the app restarts and expires 30 days after it was created (last created {{TODAY}}). The scheduled task "{{REARM_TITLE}}" messages the orchestrator every morning; it then runs `CronList` and re-creates the sweep if it is missing or 25 or more days old.

- cron: `{{CRON}}` (local time), recurring
- prompt: "{{SWEEP_PROMPT}}"

## Standing approvals

Quotes from {{NAME}}, with the date. The sweep relays a quote to a session that waits only on what it plainly covers, and reports that it did.

{{APPROVALS}}

## Report format

- Name: {{NAME}}
- Decisions: AskUserQuestion cards, at most 4 per call, the session's pick first marked "(Recommended)".
- Chores: a "Needs {{NAME}}:" list, one line each.
- Every item carries a clickable link (PR, ticket, session, page).
- Push notifications: {{PUSH_RULES}}
- Notes folder: {{NOTES_FOLDER}}

## Waiting on {{NAME}}

One line per item: session id | title | what is waiting | first reported.

(none)

## Watching, nothing needed from {{NAME}}

One line per item: session id | title | where it stands.

(none)

## Parked

One line per item: session id | title | parked until (a date, or "until {{NAME}} says").

(none)

## Last seen activity

One line per session: session id | lastActivityAt. The sweep rewrites this section from `plan_sweep`.
