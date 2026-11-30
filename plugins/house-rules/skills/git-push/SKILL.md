---
name: git-push
description: How to push a branch and open or update its pull request: always a draft, never --no-verify, and a Review guide at the top of every PR body that tells reviewers what approving means and where to look. Use whenever pushing a branch, opening a PR, or writing, updating or reviewing a PR description.
---

# Push and pull request

When the task is only writing, updating or reviewing a PR description, follow [Review guide](#review-guide) and don't push.

## Push

Push the checked-out branch as a Bash command of its own, run from the checkout (`cd` there in an earlier command), with nothing chained, piped or redirected:

```bash
git push -u origin HEAD
```

- Drop `-u` once the branch tracks its remote.
- After amending or rebasing a branch that was already pushed, use `git push --force-with-lease origin HEAD`, and only on a branch that is yours. Never force-push the default branch.
- Never `--no-verify`. If a pre-push hook fails, fix the cause and push again with hooks on. The one exception: the user explicitly agrees to bypass a check you have shown is unrelated to the change or flaky. Then name the check and why in the PR body.
- Pushing to the default branch needs the user's yes, every time.

After every push:

1. Look for the branch's PR: `gh pr view --json url,number,body`.
2. Print its URL, or the branch URL (`https://github.com/<owner>/<repo>/tree/<branch>`) when there is none.
3. If a PR exists, re-read its description against the PR's diff (`gh pr diff`) and update whatever the push made stale, including the Review guide. Never edit a closed or merged PR's description.

## Open a pull request

- Always a draft: `gh pr create --draft`. Marking it ready is the user's call.
- Read the repository's PR template first (`.github/pull_request_template.md`, or a file under `.github/PULL_REQUEST_TEMPLATE/`) and fill every section, keeping its boilerplate.
- The title is a conventional commit: `fix(login): keep the session after a refresh`.
- When the branch is named after an issue, the body says `Closes #<number>`, so merging closes it.
- Labels and team reviewers named in the House Rules settings go on every new PR (`gh pr create --label`, `gh pr edit --add-reviewer <org>/<team>`).
- Write the body to a file in the scratchpad and pass it with `--body-file`: an apostrophe breaks a single-quoted `--body`.

## Review guide

Every PR body starts with a review guide, right after the issue link if the template opens with one, at the same heading level as the template's sections. It tells a reviewer what approving means and where to spend their time, so they start with the risky parts. It orders the review; it doesn't replace it: everything not under Skim still gets a normal read.

```markdown
## Review guide (effort: <S, M or L>)

**Approving means:** <the decision the reviewer is making, in one sentence>.
**Look at:**

1. `<path>` (`<symbol or lines>`): <the question the reviewer should answer>
   **Answer:** <the author's answer and its evidence: a test, a guard, a line>

**Skim:** <the mechanical changes, and why they are mechanical>
**Already checked:** <what you ran and what it showed; what you did not check>
**Risk:** <low, medium or high>: <what breaks for whom if this is wrong>. Rollback: <how>.
```

- Write it from the final diff, not from the session's history, in under about 180 words.
- **Effort** rates what a careful reviewer must actually read, not the line count:
  - **S**: one place needs a careful read; the rest is mechanical or tests.
  - **M**: two or three places need a careful read, or one subtle area (concurrency, auth, data, contracts).
  - **L**: several subtle areas or a large surface of new logic. Offer a walkthrough, or propose a split.
- **Look at** has one to three items: where you made a judgment call, where a bug would hurt most (data, permissions, public contracts, CI, infrastructure), or where you're unsure, not where the most lines changed. Each asks a question the reviewer can answer from the diff. Needing more than three means the PR is too big: propose a split.
- **Answer** gives your answer in one sentence with its evidence, so the reviewer checks it instead of working it out. Take it from the diff and what was decided, never from a guess. With no answer yet, write `**Open:**` and what's unresolved: that's where the reviewer is needed most.
- **Skim** lists only what a reviewer can confirm is mechanical in seconds: renames, moved code, generated files, the project's own version bumps. Never a behaviour change, however small, and never a dependency upgrade (that goes under Look at or Risk). Leave the line out when nothing qualifies.
- **Already checked** names commands and results ("`npm test -- login`: 14 passed"), never "tests pass", and says what wasn't checked (no deploy, no end-to-end run).
- **Risk** always says what breaks for whom, even when low, and names anything needed after merge: a deploy, a migration, a flag. Rate it by impact, not by your confidence.
- Keep the template's own sections short: what and why in a few sentences. Investigation notes, alternatives and call-site findings go in one collapsed block at the end, moved there, never copied:

  ```markdown
  <details><summary>Background</summary>

  …

  </details>
  ```

- When later commits change what a reviewer should look at, update the guide in the same push (`gh pr edit --body-file`).
