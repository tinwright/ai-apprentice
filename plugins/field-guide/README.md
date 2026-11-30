# Field Guide

🇫🇷 [Français](README.fr.md) · 🇪🇸 [Español](README.es.md)

A field guide to a codebase you're new to: its words mapped to the field's standard vocabulary, diagrams of how it works, its history and where it's going, on one page with hover definitions that you refresh as the code moves.

## Install

In Claude Code, add the tinwright marketplace once, then install the plugin:

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install field-guide@tinwright
```

## How to use it

In the repo, type `/field-guide` followed by what you want a guide to, for example
`/field-guide the checkout service, in this repo and owner/web`. If `/field-guide` isn't in the
list, type `/field-guide:field-guide`.

Claude first agrees the subject with you: which repos, which wiki, tracker and chat it may read,
and which vocabulary to map onto. That's the field's standard terms: Anthropic's for an AI agent,
DORA and continuous delivery for CI/CD, domain-driven design for a domain service, POSIX for a
shell, and so on. Then it researches in parallel (the code, its git history, the team's docs and
the web) and writes one page:

- the short version, and the names that get confused;
- an interactive diagram of the parts, and one change traced from end to end;
- a table of the team's words next to the field's, and the words worth retiring;
- how it got here: eras, the decisions between them and who made them;
- where it's going, and how it compares with similar systems;
- where to start: the files to read first and the commands to run;
- a glossary, and a hover card on every term in the text.

Every claim links to its evidence: a file, a commit, a ticket or a source. A `check_page` tool
checks the page before it's published, and a second Claude reviews it against the research.

When your session can publish Artifacts, it's a private page you can share; otherwise it's one
HTML file. Run `/field-guide` again with the page's link to refresh it: Claude reads only what
changed since last time. It also offers to set that up on a schedule.

It only reads: it never posts, comments or edits anything in the sources, leaves private chats
out, and never puts internal code names in web searches.

## Feedback

Found a bug or have an idea? [Open an issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
