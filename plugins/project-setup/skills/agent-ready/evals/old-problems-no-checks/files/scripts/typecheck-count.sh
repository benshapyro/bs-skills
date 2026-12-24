#!/bin/sh
# CI type gate: fail if the number of type errors goes above the agreed limit.
LIMIT=$(cat scripts/typecheck-limit.txt)
COUNT=$(npx tsc --noEmit --pretty false 2>&1 | grep -c "error TS")
echo "type errors: $COUNT (limit $LIMIT)"
if [ "$COUNT" -gt "$LIMIT" ]; then
  echo "Too many type errors"; exit 1
fi
exit 0
