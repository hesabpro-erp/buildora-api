#!/usr/bin/env bash
# End-to-end: real brief -> real model -> real files -> preview -> deploy.
set -u
BASE=${BASE:-http://localhost:8099}
BRIEF=${BRIEF:-"A landing page for a specialty coffee roastery in Cairo called Roast & Co. Three sections, a menu of 4 coffees with prices in EGP, a subscribe form, and a warm dark design."}
TOK=$(curl -s -X POST $BASE/api/session -H 'content-type: application/json' -d '{}' | jq -r .token)
echo "token: ${TOK:0:8}…"
PID=$(curl -s -X POST $BASE/api/projects -H "authorization: Bearer $TOK" -H 'content-type: application/json' \
  -d "$(jq -nc --arg b "$BRIEF" '{name:"Roast & Co",type:"restaurant",lang:"en",brief:$b}')" | jq -r .project.id)
echo "project: $PID"
curl -s -X POST $BASE/api/projects/$PID/build -H "authorization: Bearer $TOK" -o /dev/null -w "build kick: %{http_code}\n"
for i in $(seq 1 40); do
  sleep 3
  S=$(curl -s $BASE/api/projects/$PID -H "authorization: Bearer $TOK")
  ST=$(echo "$S" | jq -r .project.status)
  echo "  [$((i*3))s] $ST"
  [ "$ST" = "ready" ] && break
  [ "$ST" = "failed" ] && break
done
echo "=== log ==="; echo "$S" | jq -r '.project.log[] | "\(.level)  \(.text)"'
echo "=== files ==="; echo "$S" | jq -r '.files | to_entries[] | "\(.key)  \(.value|length) bytes"'
echo "=== provider ==="; echo "$S" | jq -c '{provider:.project.provider, model:.project.model, credits:.project.creditsUsed}'
echo "=== preview ==="; curl -s -o /tmp/prev.html -w "http %{http_code} %{size_download} bytes\n" "$BASE/preview/$PID/"
head -c 200 /tmp/prev.html; echo
echo "=== deploy ==="
DEP=$(curl -s -X POST $BASE/api/projects/$PID/deploy -H "authorization: Bearer $TOK")
echo "$DEP" | jq -c '.deployment | {status,url}'
SLUG=$(echo "$DEP" | jq -r '.deployment.url' | sed -E 's#.*/s/([^/]+)/.*#\1#')
curl -s -o /tmp/dep.html -w "deployed site: http %{http_code} %{size_download} bytes\n" "$BASE/s/$SLUG/"
echo "=== edit via chat ==="
curl -s -X POST $BASE/api/projects/$PID/chat -H "authorization: Bearer $TOK" -H 'content-type: application/json' \
  -d '{"text":"Change the main headline to mention free delivery in Cairo and add a note under the subscribe button that says we reply within one day."}' -o /dev/null -w "chat kick: %{http_code}\n"
for i in $(seq 1 20); do
  sleep 3
  S2=$(curl -s $BASE/api/projects/$PID -H "authorization: Bearer $TOK")
  ST=$(echo "$S2" | jq -r .project.status)
  echo "  [$((i*3))s] $ST"
  [ "$ST" = "ready" ] && break
done
echo "$S2" | jq -r '.messages[-1] | "reply: \(.content)"' | head -5
echo "PID=$PID" > /tmp/e2e-pid
