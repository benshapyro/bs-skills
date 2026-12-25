#!/bin/bash
# Checks the two hooks without running Claude: ./tests/test_hooks.sh
# Check both transcript formats, repeated calls and non-human inputs.
set -u
here="$(cd "$(dirname "$0")/.." && pwd)"
nudge="$here/plugins/project-setup/hooks/handover_nudge.py"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/repo" "$tmp/data"; cd "$tmp/repo"
git init -q && echo a > a.txt && git add a.txt && git -c user.name=t -c user.email=t@t commit -q -m init
sleep 1
export HANDOVER_ATTENDED=1
say() { printf '{"type":"user","message":{"role":"user","content":"%s"}}\n' "$1" > "$tmp/$2.jsonl"; work; }
work() { sleep 0.1; [ -n "$(git status --porcelain a.txt)" ] && touch a.txt; true; } # make the open change part of this session
run() { printf '{"session_id":"%s","transcript_path":"%s","cwd":"%s","stop_hook_active":%s}' "$1" "$tmp/$1.jsonl" "$tmp/repo" "${2:-false}" | HANDOVER_STATE_DIR="$tmp/data/$1" /usr/bin/python3 "$nudge"; }
fails=0
expect() { # expect <name> <block|silent> <output>
  if { [ "$2" = block ] && [[ "$3" == *'"decision": "block"'* ]]; } || { [ "$2" = silent ] && [ -z "$3" ]; }; then echo "ok    $1"; else echo "FAIL  $1"; fails=$((fails+1)); fi
}
echo b >> a.txt
say "Great, I'm stopping for the day." s1; expect "stopping, work done, no note" block "$(run s1)"
expect "same session a second time" silent "$(run s1)"
say "Now add the VAT column please." s2; expect "not stopping" silent "$(run s2)"
say "That's it for today, thanks." s3; expect "already continuing from a hook" silent "$(run s3 true)"
mkdir -p docs/handovers && echo n > docs/handovers/2026-01-01-x.md; expect "note written this session" silent "$(run s3)"
rm -rf docs
say "Now add the VAT column please." s5
printf '{"type":"user","isMeta":true,"message":{"role":"user","content":[{"type":"text","text":"Base directory for this skill... write the handover note"}]}}\n' >> "$tmp/s5.jsonl"
expect "skill text that mentions handover notes" silent "$(run s5)"
printf '%s\n' '{"type":"event_msg","payload":{"type":"user_message","message":"done for today"}}' > "$tmp/s6.jsonl"; work
expect "Codex user event" block "$(run s6)"
expect "Codex same session" silent "$(run s6)"
printf '%s\n' '{"type":"response_item","payload":{"type":"message","role":"user","content":[{"type":"input_text","text":"done for the day"}]}}' > "$tmp/s7.jsonl"; work
expect "Codex response item" block "$(run s7)"
printf '%s\n' '{"type":"response_item","payload":{"type":"message","role":"assistant","content":[{"type":"text","text":"done for today"}]}}' '{"type":"response_item","payload":{"type":"message","role":"user","content":[{"type":"input_text","text":"# AGENTS.md instructions for example: write a handover note"}]}}' > "$tmp/s8.jsonl"; work
expect "ignore assistant and injected instructions" silent "$(run s8)"
printf '%s\n' '{"type":"event_msg","payload":{"type":"user_message","message":"done for today"}}' '{"type":"event_msg","payload":{"type":"user_message","message":"actually keep going"}}' > "$tmp/s9.jsonl"; work
expect "latest person request wins" silent "$(run s9)"
git checkout -q a.txt
say "ok I'm stopping here" s4; expect "no work done" silent "$(run s4)"
out="$(/usr/bin/python3 "$here/plugins/project-setup/hooks/compact_keep.py" </dev/null)"
[[ "$out" == *"Do not write a handover note"* ]] && echo "ok    compaction instructions" || { echo "FAIL  compaction instructions"; fails=$((fails+1)); }
/usr/bin/python3 "$here/tests/test_handover_offers.py" >"$tmp/offers.log" 2>&1 && echo "ok    offers: $(grep -E '^Ran' "$tmp/offers.log")" || { cat "$tmp/offers.log"; fails=$((fails+1)); }
/usr/bin/python3 "$here/tests/test_sync_codex.py" >"$tmp/codex.log" 2>&1 && echo "ok    Codex files match the Claude ones" || { cat "$tmp/codex.log"; fails=$((fails+1)); }
[ "$fails" -eq 0 ] && echo "All hook checks passed." || { echo "$fails check(s) failed."; exit 1; }
