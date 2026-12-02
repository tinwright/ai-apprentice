---
name: commit-and-push
description: Group the working tree's changes into ordered conventional commits, push them, and make sure a draft PR exists. Use when the user says "commit and push", "push my work", "ship it", "commit this", "package up my changes", or anything that means commit plus push.
---

# Commit and push

## 1. Look at the changes

```bash
git status
git diff --stat
git diff --cached --stat
```

- Clean tree: say so and stop.
- Detached HEAD: say so and stop. Never push from one.
- Generated branch name (`worktree-...`, `claude/...`, a timestamp): rename it first, after its issue (`house-rules:branch`).
- Untracked files you didn't create: ask before including them.

## 2. Group and order the commits

Each commit is one coherent, self-contained unit. Order them so each builds on the last:

1. Foundations: types, models, utilities, dependencies.
2. Implementation: the feature or fix itself.
3. Consumers: what uses it (UI, routes, wiring).
4. Tests, with or right after the code they test.
5. Config, tooling and docs.

A single-purpose change is one commit.

## 3. Show the plan, then wait

```text
1. feat(models): add the Invoice type
   - src/models/invoice.ts
2. feat(billing): send invoices on renewal
   - src/billing/renew.ts
   - src/billing/renew.test.ts
3. docs(billing): describe renewal invoices
   - docs/billing.md
```

Wait for the user's go-ahead. "Go ahead" covers the whole plan, with no further prompts. Skip the wait when the user already asked you to commit and push without checking in.

## 4. Commit

For each commit, stage its files by name, never `git add .` or `git add -A`:

```bash
git add <files>
git commit -m "<type>(<scope>): <description>"
```

- Conventional commits (`feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `chore`, `ci`, `build`, `style`), subject under 70 characters, imperative mood.
- Keep Claude Code's standard attribution trailer; add no other co-author.

**One file, two commits.** When a file has hunks for different commits, stage hunks from a patch. Never edit the file to hide the other commit's changes, and don't merge the commits because the file is mixed (`git add -p` is interactive and unavailable):

```bash
git diff -U0 -- <file> > <scratchpad>/<name>.patch
# delete the hunks (each @@ … @@ block) that belong to a later commit
git apply --cached --unidiff-zero <scratchpad>/<name>.patch
git diff --cached -- <file>    # check that only the intended hunks are staged
```

The working file keeps every change; the next commit stages the rest with `git add <file>`. If a hunk mixes both concerns even at `-U0`, keep it in the earlier commit and say so in the plan.

## 5. Push

Run the repository's checks first (lint, type-check, related tests; see the House Rules settings). Then push as `house-rules:git-push` says: `git push -u origin HEAD`, never `--no-verify`. A failing hook means fixing the cause.

## 6. Make sure a PR exists

```bash
gh pr view --json url,number
```

- **There is one**: print its URL, and update its description and Review guide if the new commits change what a reviewer should look at.
- **There isn't**: open a draft as `house-rules:git-push` says: the repository's template filled in, the Review guide on top, `Closes #<issue>` when the branch has one, `--body-file`. Print its URL.
