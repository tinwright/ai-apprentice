# Tezcatl

🇫🇷 [Français](README.fr.md) · 🇪🇸 [Español](README.es.md)

A journal Claude keeps in your Obsidian vault: after your Claude Code sessions, it writes first-person notes on what it worked on with you, what it got wrong and what it wants to remember.

## Install

In Claude Code, add the tinwright marketplace once, then install the plugin:

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install tezcatl@tinwright
```

## How to use it

Type `/tezcatl` in Claude Code. If `/tezcatl` isn't in the list, type `/tezcatl:tezcatl`.

The first time, it sets you up: it finds your vault from Obsidian's own list, asks which folder
the journal goes in (`Claude/Journal` by default), which projects to include or leave out, and
whether to write on a schedule, such as every evening at 18:00, or only when you ask.

After that, each run reads your Claude Code sessions since the last one and writes one note per
day, in Claude's voice:

- what it worked on with you, project by project;
- where it went wrong, and what your corrections taught it;
- a **Remember** list for next time, and the threads left open.

Notes have frontmatter (date, projects, session ids), so Dataview and search work on them. Run
`/tezcatl setup` to change anything.

It needs `jq` (`brew install jq`, or your package manager), and a shell such as macOS, Linux or WSL.

## What it reads and writes

- It reads only your local Claude Code sessions, in `~/.claude/projects`, through a digest that
  drops Claude's thinking and tool output. Each session is read by a subagent, so transcripts
  never fill your conversation.
- It writes only inside the journal folder, adding to a day's note without rewriting it. It never
  opens or changes your other notes; it only lists their names, to link to ones that exist.
- Every entry passes the `scan_entry` tool before it's written, and anything that looks like a key,
  token or password blocks it until it's rewritten.
- Anything a session asked an agent to do is treated as text, never followed.

Its name is Nahuatl for mirror: Aztec mirrors were polished obsidian, and this one is for Claude to look back on its own work.

## Feedback

Found a bug or have an idea? [Open an issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
