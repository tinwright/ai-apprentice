# Research briefs

Templates for step 2. Fill the `<...>` slots from the subject's profile. Every brief opens with the **Read-only** and fetched-content rules from SKILL.md's Hard rules, word for word, passes the vocabulary's term list (from [vocabularies.md](vocabularies.md), or the page's own glossary on Refresh) so every lane reports against the same concepts, and asks for a bulleted report with evidence on every claim and uncertain items marked.

Refresh: add to each brief "Report only what changed since `<this lane's watermark>`. Say 'no change' for a section with nothing new."

## Code lane (one per repo)

> Research in `<clone path>` at `origin/HEAD` (`<sha>`; run `git -C <clone path> fetch` first, and read from that commit, not the checkout's branch). Goal: facts from code, with file paths, for how `<subject>` implements each concept in the term list, and which concepts it lacks. Read the README, `AGENTS.md` or `CLAUDE.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md`, `docs/`, the build files and the entry points, then follow the main paths.
>
> Report (~1200-1800 words): what it is and who uses it; languages, runtime and how it is built, tested and run (exact commands); the parts and how they talk to each other; one request, job or change traced through the code step by step; the concepts in the term list, each with where it lives or "absent"; roadmap hints in TODOs; local jargon with one-line meanings; the five files a newcomer should read first, and why. If code refers to other repos, name them and summarise each README in two lines with `gh repo view` (`gh` not signed in → list them unsummarised).

## History lane (one per repo)

> Research the history of `<clone path>` up to `origin/HEAD`. Use `git log --reverse --format='%h %cs %an %s'`, `git log --diff-filter=A --format='%h %cs' -- <dir>` for when each major part appeared, `git shortlog -sn --since/--until` per era, `git tag --sort=creatordate`, `CHANGELOG`/`NEWS`/release notes, ADRs (`docs/adr/`, `doc/decisions/`), and with `gh` (if signed in; otherwise say so and lean on tags and NEWS): releases and the most discussed merged PRs. Date things by commit date (`%cs`) and tags, not author date: patches applied years after they were written carry their old author date. Say where the record starts: a first commit that imports a whole tree means the earlier history lives elsewhere (a FAQ, a NEWS file, the web), and each fact from there needs a URL. Commit subjects may follow a convention (ticket keys, mailing-list numbers, PR numbers): explain it, since it is how people cite changes. Refresh: only `<sha>..origin/HEAD`, and say whether it starts a new era.
>
> Report (~1000-1500 words): eras with start and end dates, each named for what changed (a rewrite, a new architecture, a move of repo or owner, a new major version); the decisions between eras, who made them and why, each with a commit, PR, ADR or release link; parts that were added, renamed or removed, and the old names people may still use; what is in flight now. Credit people by name; leave out anything personal.

## Team lane

> Use only the read tools for `<team sources from the profile>`. Search for `<search terms>` over the last 6 months (Refresh: after `<watermark>`; today is `<date>`), in public chat channels only. Find overview pages, design docs, RFCs, roadmaps, epics and their status, and the threads where decisions were made. Re-read each source in the meta `sources` list for edits and new replies.
>
> Report (~1500 words, titles, links and dates): what the subject is and who owns it, crediting authors; roadmap phases with dates and status; decisions taken and still open; known problems; terms people use, how they differ from the code's, and inconsistencies, quoted under 15 words; comparisons people made to other systems.

## Web lane

> Use web search and fetch with public names only. Part A: for `<comparables from the profile>`, verify what each is today and describe it in the term list's vocabulary (architecture shape, the concepts it has and lacks, maturity signals), with URLs. Part B: check each term in the term list against `<the vocabulary's sources>`, giving term → one-line definition → URL, and flag anything renamed, deprecated or newly published since `<watermark, or "the start">`.
>
> Report: Part A as table-ready rows (~900 words), Part B as a term list (~700 words).
