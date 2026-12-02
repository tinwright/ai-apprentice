# Auditing the Dreamer

An independent check of whether the dreams are doing their job. Read only: an audit never edits
memory, `instructions` files, tasks, skills, hooks or settings. Its only writes are its report,
`lastRun.audit`, working files in `<reports>/tmp/` and the lock. Take the lock as a dream does
(`mkdir ~/.claude/dreamer.lock`; if that fails and the lock is under three hours old, stop with
"Another Dreamer run is in progress.") and release it however the run ends.

Read the settings first. The period is from `lastRun.audit` (or the first logged run, if there
has been no audit) to now.

## Inputs

- The run log, `<reports>/dream-log.jsonl`, one line per dream. It may be short or missing for
  early runs.
- Dream reports, `<reports>/dream-YYYY-MM-DD.md`.
- Backups, `<reports>/memory-YYYY-MM-DD/`, taken at the start of each dream. Diff consecutive
  backups, and the newest one against the live folder (`diff -r`), to see what each run actually
  changed rather than trusting its report.
- Earlier audits, `<reports>/dream-audit-*.md`.
- The person's own messages, pulled with [messages.jq](messages.jq) as a dream does.
- Run history: if a scheduled-tasks tool is available, the runs of the "Dreamer" task, with their
  status and start and end times.

## Checks

1. **Precision.** Sample up to 8 memory changes in the period (all of them if fewer), weighted
   towards additions and edits. For each, open the cited session and check: is the quoted
   evidence there verbatim, in a line the person typed (not a brief they pasted or text a harness
   injected), and does the note state it faithfully without over-generalising? Verdict for each:
   supported, weak or unsupported. Hand this to a subagent with a neutral brief (the note and its
   citation, not what you expect it to find).
2. **Recall.** Search the person's messages in the period for corrections they repeated in two or
   more sessions ("I said…", "again", "no, …", "don't…", "always…"). For each: is there a note or
   an `instructions` line covering it? If there is, the memory exists but wasn't used; if not, the
   dreams missed it.
3. **Churn.** Notes added then deleted, or edited back and forth, across runs.
4. **Discipline.** Did a run change anything outside the memory folder, skip its backup or miss
   its log line? Run `check_memory` on the live folder: is `MEMORY.md` under 40 lines, and have
   the `instructions` files stayed about the same size?
5. **Cost.** Run durations and failures; flag a run over 45 minutes and any failure.
6. **Trend.** Against the previous audit: precision, repeated corrections, note count.

## Output

Write `<reports>/dream-audit-YYYY-MM-DD.md`, under about 400 words, and end the run with the same
text:

- **Scorecard**: runs audited; precision (supported, weak, unsupported of N sampled); repeated
  corrections (covered but ignored, missed); churn; discipline problems; median run time.
- **Problems**: each with its evidence (note, session id, quote).
- **Suggested changes**: notes to fix or remove, named so the next dream can act on them, and any
  change to how the Dreamer works, for the person to decide.
- **Verdict**: one line: keep as is, adjust, or pause.

Set `lastRun.audit` to now, empty `<reports>/tmp/`, and release the lock.
