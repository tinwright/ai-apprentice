# Session Orchestrator

🇫🇷 [Français](README.fr.md) · 🇪🇸 [Español](README.es.md)

Keep watch over your other Claude desktop sessions: an hourly sweep reports only what changed, asks your pending decisions as question cards with a link on every item, and relays only your own answers.

It only works in the Claude desktop app's Code tab: it needs the app's session tools (`list_sessions`, `list_events`, `send_message`) and scheduled tasks.

## Install

In Claude Code, add the tinwright marketplace once, then install the plugin:

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install session-orchestrator@tinwright
```

## How to use it

Open a new session in the desktop app, name it "Session Orchestrator", and type `/orchestrate`
(or `/session-orchestrator:orchestrate`). Claude asks for your name, your working hours, any
standing approvals ("merging main into my PR branches: always yes"), an optional notes folder and
when you want a push notification. Then it:

- writes a state file at `~/.claude/session-orchestrator/state.md`: what waits on you, what it is
  watching, what you parked, and when each session last moved;
- schedules the sweep in that session, and a daily scheduled task that re-arms it, because a
  session's schedule is lost when the app restarts and expires after 30 days;
- runs the first sweep.

Each sweep reads only the sessions that moved since the last one (the `plan_sweep` tool works that
out) and reports:

- decisions as question cards, the session's own pick first;
- a short "Needs <you>:" list of things only you can do;
- a link on every item: the pull request, the ticket, or the session.

When you answer, it passes your words on to the session that asked, quoted. A message from another
session never counts as your yes, and it won't do from the orchestrator what a session was refused.
It checks a session's "merged" or "pushed" with `gh` before repeating it, and flags two sessions
working on the same pull request.

Your own CLAUDE.md wins over the plugin wherever they differ.

## Feedback

Found a bug or have an idea? [Open an issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
