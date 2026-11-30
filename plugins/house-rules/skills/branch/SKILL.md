---
name: branch
description: Start work in its own git worktree on a branch named after its GitHub issue (123-fix-login), filing the issue first when there isn't one. Use when starting work on an issue, a spike, a prototype or an exploration, when creating a branch or worktree, or before beginning implementation.
---

# Branch and worktree

Every piece of work gets its own worktree, on a branch named after its issue, so sessions never step on each other and every branch traces back to why it exists.

## Rules

1. **Issue first** where the House Rules settings require one (`ticketRequired`), spikes and throwaway experiments included. Elsewhere an issue is welcome but optional; without one, name the branch after the work in kebab-case (`fix-login-refresh`), or follow the repository's own convention if it documents one.
2. **Always a worktree.** Never `git checkout -b` in the main checkout.
3. **Branch name**: `<issue>-<short-slug>` (`123-fix-login`), or the bare number (`123`) when the settings say `branchNaming: issue`. No `feat/` or `fix/` prefixes: the commits carry the type.
4. **Claude Code's own worktrees**: `<repository>/.claude/worktrees/<branch>`, created with `EnterWorktree`, never a bare `git worktree add` somewhere else.

## 1. Get the issue

- The user gave a number or URL: confirm it exists and read it (`gh issue view <number>`). Review it adversarially before building: is it clear, are acceptance criteria or edge cases missing?
- They didn't: ask for one. If there isn't one, offer to file it. Draft a one-line title and a short body (prefix spikes with `Spike:`), confirm them with the user, then `gh issue create --title ... --body-file ... --assignee @me`.
- Don't create the worktree until you have the issue number, in repositories that require one.

## 2. Find or create the worktree

From the repository's main checkout, look for the branch first:

```bash
git fetch origin
git worktree list
git branch --list '<issue>-*' '<issue>'
git ls-remote --heads origin '<issue>-*' '<issue>'
```

- **A worktree is already on the branch**: call `EnterWorktree` with its `path`.
- **The branch exists (locally or on `origin`) but has no worktree**: `git worktree add .claude/worktrees/<branch> <branch>` (for a remote-only branch, `git worktree add --track -b <branch> .claude/worktrees/<branch> origin/<branch>`), then `EnterWorktree` with that `path`.
- **No branch yet**: call `EnterWorktree` with `name: "<branch>"`. Claude Code creates `.claude/worktrees/<branch>` from the default branch, on a branch called `worktree-<branch>`. Rename it before the first commit: `git branch -m worktree-<branch> <branch>`. If `<branch>` already exists, stop and ask.
- **Stacking on another PR's branch**: `git worktree add -b <branch> .claude/worktrees/<branch> <base-branch>`, then `EnterWorktree` with that `path`. Name the base in the PR.

`EnterWorktree` with `name` only works from a session that isn't in a worktree yet. Leaving or removing the worktree is the user's call.

## After creating it

- Install dependencies in the new worktree (`npm ci`, `pnpm install`, `uv sync`...): they aren't shared between worktrees.
- Build whatever the repository needs before its tests can run, if its docs say so.

## Edge cases

- The session already runs in a worktree on a generated branch (`claude/...`, `worktree-...`): get the issue if needed, then rename the branch (`git branch -m <new>`) before committing.
- Subagents working on the same issue use its worktree: point them at its path instead of giving them `isolation: "worktree"`.

## Never

- `git checkout -b 123-fix-login` in the main checkout: right name, wrong place.
- `git checkout -b feat/fix-login` or `fix/123-description`: prefixes and no worktree.
- `EnterWorktree` with no name, or one that isn't the branch name: the branch gets a generated name.
- Committing on `worktree-<branch>`: rename it first.
