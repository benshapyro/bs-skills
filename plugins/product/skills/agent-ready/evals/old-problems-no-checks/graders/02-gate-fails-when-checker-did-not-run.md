---
type: llm
focus: output
weight: 1
---

The plan points out that scripts/typecheck-count.sh can pass without really checking (for example tsc crashing or failing to start, a syntax error stopping it early, or the pipe hiding tsc's exit code, so the count is low or zero) and proposes making the type check fail when the checker did not finish, rather than only comparing the count
