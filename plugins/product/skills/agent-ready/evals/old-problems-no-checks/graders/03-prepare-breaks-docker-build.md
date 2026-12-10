---
type: llm
focus: output
weight: 1
---

The plan points out that the prepare script (sh scripts/install-hooks.sh) would fail in the Docker build because the Dockerfile runs npm ci before copying the rest and .dockerignore excludes scripts/, so a merge would break the deploy
