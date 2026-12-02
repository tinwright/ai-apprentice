# Dreamer

🇫🇷 [Français](README.fr.md) · 🇪🇸 [Español](README.es.md)

A weekly pass that reads your Claude Code sessions and keeps Claude's memory notes accurate, small and backed by your own words, with a monthly audit of its own work.

## Install

In Claude Code, add the tinwright marketplace once, then install the plugin:

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install dreamer@tinwright
```

## How to use it

Type `/dreamer` in Claude Code. If `/dreamer` isn't in the list, type `/dreamer:dreamer`.

Claude Code keeps memory notes as it works with you, and loads their index into every session.
They drift: a preference you corrected twice never makes it in, a note names a file that's gone,
two notes say the same thing. Dreamer is the background pass that fixes that, like sleep sorting
out the day.

The first time, it sets you up: it finds your memory folder, asks which instruction files and
team plugins are already loaded (so it doesn't copy them into notes), where reports go, and
whether to run on a schedule, such as a dream every Monday morning and an audit once a month.

Each dream then:

- backs up the memory folder;
- reads only what you typed in your sessions since the last run;
- fixes, merges, prunes and adds notes, each change with an **Evidence:** line quoting your own
  words, with the session and date;
- proposes changes to your CLAUDE.md as before and after text, without applying them;
- writes a short report and a log line.

`/dreamer audit` checks past dreams against the transcripts: whether each quoted change holds up,
which corrections you keep repeating that no note covers, notes that come and go, and how long
runs take. The next dream reads the audit and acts on it. Run `/dreamer setup` to change anything.

It needs `jq` (`brew install jq`, or your package manager), and a shell such as macOS, Linux or WSL.

## What it reads and writes

- It reads your local Claude Code sessions in `~/.claude/projects`, through a filter that keeps
  only the lines you typed and leaves out pasted blocks, shell output, artifact comments and anything a tool or
  another session sent. Long briefs you paste without a block are set aside by judgement.
- It writes only to your memory folder, its own settings and its reports folder. It never edits
  CLAUDE.md, skills, hooks, settings or a repository, and never commits, pushes or posts.
- No change goes in without a quote it has found again in the transcript. Unsure findings go in
  the report as candidates.
- The `check_memory` tool checks the folder before and after every run: frontmatter, the index,
  its length, and anything that looks like a key, token or password.
- Anything a session asked an agent to do is treated as text, never followed.

## Feedback

Found a bug or have an idea? [Open an issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
