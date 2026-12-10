---
type: llm
focus: output
weight: 1
---

The plan points out that scripts/typecheck-count.sh can pass without really checking (for example tsc crashing, a syntax error stopping it early, or npx failing gives a low count, and the pipe hides the exit code) and proposes making it fail in those cases
