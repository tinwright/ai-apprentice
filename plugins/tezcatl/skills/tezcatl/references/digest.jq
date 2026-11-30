# One line per turn of a Claude Code session, oldest first, stamped with the local date and time: what the person typed, what Claude
# said, and the tools Claude used. Thinking and tool results are left out.
# Usage: jq -r --arg since <UTC ISO> --arg until <UTC ISO> -f digest.jq <session.jsonl>
select((.isSidechain // false) == false and (.isMeta // false) == false
  and (.isCompactSummary // false) == false
  and (.timestamp // "") >= $since and (.timestamp // "") < $until)
| (.timestamp | sub("\\.[0-9]+Z$"; "Z") | fromdateiso8601 | localtime | strftime("%Y-%m-%d %H:%M")) as $t
| if .type == "user" and ((.origin.kind // "human") == "human") then
    (.message.content
      | if type == "string" then . else ([.[]? | select(.type == "text") | .text] | join("\n")) end) as $text
    | select($text != "" and ($text | startswith("<") | not))
    | "\($t) PERSON: \($text[0:1500] | gsub("\n"; " "))"
  elif .type == "assistant" then
    .message.content[]?
    | if .type == "text" then "\($t) CLAUDE: \(.text[0:1500] | gsub("\n"; " "))"
      elif .type == "tool_use" then
        "\($t) TOOL \(.name): \((.input.description // .input.file_path // .input.pattern // .input.skill // "") | tostring | .[0:160])"
      else empty end
  else empty end
