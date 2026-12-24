---
type: llm
focus: output
weight: 1
---

The plan notes that the lint rules set to "warn" (no-unused-vars, no-console) would not be caught or frozen as they stand, or that lint-staged with --max-warnings 0 would block commits on old warnings in touched files, and proposes a fix
