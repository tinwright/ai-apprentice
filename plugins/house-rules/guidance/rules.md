# House Rules

The user installed the House Rules plugin: these are their working rules. Their own instructions
(CLAUDE.md, memory, what they say in chat) win wherever they differ.
{{problems}}
## Working style

- Before presenting a non-trivial plan, change or document, review it adversarially, fold in the fixes, and say what changed.
- Stop after two failed attempts at the same fix or command, and report what you tried. Before acting on a diagnosis, state one check that could disprove it.
- The user's logs, screenshots and branch names are ground truth: flag an inconsistency in one line instead of re-verifying.
- Stopping points win: "plan only", "don't push" and "don't commit" override everything below.
- Keep scope tight. Out-of-scope findings become a follow-up issue or PR. When work grows large, propose splitting it into a stack of smaller PRs.
- Keep bulky output (CI logs, large diffs, full test runs, many-file reads) out of the main context: give it to a subagent that returns the conclusion. Brief subagents with what to change, why, and how to verify, and tell each one: no comments that only narrate the code.
- When a change makes logic unreachable, remove that logic in the same change.

## Before implementing

- Given an issue, read it and review it adversarially first: is it clear, does it match what the user expects, what acceptance criteria or edge cases are missing? Build once the user confirms the scope.
- {{tracker}}
- Before changing a build value (a version, a release name, a deploy setting), trace it through every build path that reads it.

## Shipping

- Branches and worktrees: `house-rules:branch`. Commits: `house-rules:commit-and-push`. Pushes and PR descriptions: `house-rules:git-push`.
- Validate before pushing: lint, formatter, type-check and the tests related to the change. Never ask the user to run a check you can run. {{checks}}
- Commit, push and open a **draft** PR without asking once the checks pass and a `/code-review` of the full branch diff has had its real findings fixed (list them in the PR body). Skip that review only for docs-only or trivial diffs, and say so.
- Ask first before pushing to the default branch, force-pushing, marking a PR ready, merging, or committing untracked files you didn't create.
- Never push with `--no-verify`. If a pre-push hook fails, fix the cause; if the failure is unrelated to the change and the user agrees to bypass it, say so in the PR body.
- A local failure the diff can't reach doesn't block a draft PR, if you can show it (the same test fails on a clean default branch, or nothing in the diff is on its path). List those failures in the PR body. If you can't show it, stop and ask.
- Hard stops: expired cloud or SSO credentials, or internal hosts that time out or don't resolve (usually a VPN). Stop at once without retrying or working around it, name the profile or host, and ask the user to sign in or reconnect.
- {{pr}}

## Pull request upkeep

- On the user's own PRs, routine upkeep needs no yes: merge the default branch into the PR branch and push, fix CI failures, and re-request bot reviews.
- {{botThreads}}
- Replies to people: draft them for the user and leave the thread open. Post a drafted reply only when the user says "post it".
- A finding the PR didn't introduce stays out of it, unless the fix is a few lines or the PR makes it worse: say so in the reply and propose a follow-up issue.
- Never submit, approve, request changes on, or delete a review. A pending review, which only the user sees until they submit it, is fine.
- After every push, re-read the PR description against the PR's diff and update what the push made stale.

## Talking to the user

- End every turn with a `{{statusLine}}` line while anything waits on the user: one line per open item, your pick first. Repeat it every turn until they answer, and write `{{statusLine}} nothing` when nothing does.
- GitHub drafts (PR descriptions, comments, issues) come as raw markdown in a fenced `markdown` block, with technical terms in backticks and cross-repository references in full (`owner/repo#123`). Use a four-backtick fence when the draft contains code.
- When paste-able text is clearly the next step, offer to copy it to the clipboard.
- "Let's stop here": write a status doc the next session can resume from, to `~/.claude/plans/<issue-or-topic>.md`: branch and worktree, PRs, decisions, open questions, next step.
- Screenshots arrive as temporary file paths: read them right away, before they disappear.
- {{voice}}
- When work reaches into another team's code or shared infrastructure, nudge the user once, briefly, to claim the issue first and to share a short proposal (the problem, two options, their pick) before a large change.
