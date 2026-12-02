---
name: orchestrate
description: Set up this Claude desktop session as your session orchestrator, with a state file, an hourly sweep and a daily re-arm.
disable-model-invocation: true
argument-hint: "[path to an existing state file]"
---

# Set up the orchestrator

This session becomes the orchestrator. Check first that `list_sessions`, `CronCreate` and `create_scheduled_task` are available; without them, say the plugin needs the Claude desktop app's Code tab and stop.

If `$ARGUMENTS` names an existing state file, skip to step 3 with it: re-arm only.

## 1. Ask

One `AskUserQuestion` call, then follow up in chat for free text:

- **Name** the reports address ("Needs <name>:").
- **Working hours** for the sweep, as a cron in local time. Offer hourly on weekdays from 9 to 17 (`7 9-17 * * 1-5`, recommended), hourly every day, and every two hours. Keep the minute off `:00` and `:30`.
- **Standing approvals**: routine steps any session may take without asking, in their own words (for example "merging main into my PR branches and fixing CI: always yes"). Record each as a dated quote. None is fine.
- **Notes folder** (optional): a Markdown folder (an Obsidian vault folder, say) for a "Now" note and a daily log.
- **Push rules**: keep the default (only for a staging or production blocker, or a session stuck on something only they can do), or say what else.

The state file goes at `~/.claude/session-orchestrator/state.md` unless they name another path. Use the absolute path from here on.

## 2. Write the state file

Fill [state-template.md](state-template.md) and write it. Every `{{...}}` gets a value:

- `SESSION_ID`: this session's `local_…` id, from `echo $CLAUDE_CODE_HOST_SESSION_ID`. When that is empty, ask the user to copy it from the session's link in the sidebar.
- `TODAY`: today's date, `YYYY-MM-DD`.
- `CRON`, `NAME`, `PUSH_RULES`, `NOTES_FOLDER` ("none" when unset), `APPROVALS` (one bullet per quote, or "(none)").
- `REARM_TITLE`: "Re-arm session sweep".
- `SWEEP_PROMPT`: `Session sweep: follow the session-orchestrator skill, with the state file at <absolute path>.`

## 3. Schedule

1. `CronList`. Delete any older job with the same prompt.
2. `CronCreate` with the cron and the sweep prompt, `recurring: true`. Tell the user the next run time the result gives, and that the job lives only in this session and expires after 30 days.
3. `list_scheduled_tasks`. If "Re-arm session sweep" isn't there, `create_scheduled_task` with taskId `rearm-session-sweep`, a cron 10 minutes before the first sweep hour on the same days, and this prompt, filled in:

   > Send one message with send_message to session <orchestrator session id>: "Re-arm check: follow the Re-arming steps of the session-orchestrator skill." Do nothing else. If the session can't be reached, say so in one line.

   Tell the user each run opens a short session they can archive, and that a task due while the app is closed runs at its next launch.

## 4. First sweep

Run one sweep now, following the session-orchestrator skill. On an empty state file every session reads as new: read only those active in the last 24 hours, and record the rest in "Last seen activity" without reading them.

Done when the state file exists with no `{{` left, `CronList` shows the sweep, the re-arm task is listed, and the first sweep has reported.
