# What the person typed in one Claude Code session, oldest first: the turns they sent, the
# messages they queued while a turn was running, and slash commands with their arguments. One
# line each: UTC timestamp, a tab, the text. Sidechains, harness lines, shell output, artifact
# comments (anyone viewing the artifact can write those) and anything a scheduled task, another
# session or a tool sent are left out, and so are lines copied in from the session this one was
# forked or resumed from, which that session's own file already holds.
# Usage: jq -r --arg session <session id, the file name> --arg since <UTC ISO> --arg until <UTC ISO> -f messages.jq <session.jsonl>
def typed: if type == "string" then . else ([.[]? | select(.type == "text") | .text] | join("\n")) end;
def command:
  if test("<command-name>") then
    ([capture("<command-name>(?<n>[^<]*)</command-name>").n] + [capture("<command-args>(?<a>[\\s\\S]*?)</command-args>").a]
      | map(select(. != "")) | join(" "))
  else . end;
def harness:
  test("^\\s*(<(task-notification|system-reminder|local-command|bash-|side-sessions-event|agent-message|ci-monitor-event)|\\[Request interrupted|\\[Artifact comment)");

select((.isSidechain // false) == false and (.isMeta // false) == false
  and (.isCompactSummary // false) == false
  and (.sessionId // $session) == $session
  and (.timestamp // "") >= $since and (.timestamp // "") < $until)
| .timestamp as $t
| if .type == "user" and ((.origin.kind // "human") == "human") then .message.content | typed
  elif .type == "attachment" and .attachment.type == "queued_command"
    and ((.attachment.origin.kind // "human") == "human") then .attachment.prompt | typed
  else empty end
| command
| select(. != "" and (harness | not))
| gsub("<pasted_content[^>]*>[\\s\\S]*?</pasted_content[^>]*>"; " [pasted] ")
| "\($t)\t\(.[0:2000] | gsub("\\s*\n\\s*"; " ⏎ "))"
