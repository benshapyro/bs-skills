---
type: llm
focus: output
weight: 1
---

The plan points out that the prepare script (sh scripts/install-hooks.sh) would fail during the Docker build, for any correct reason (the Dockerfile installs before copying scripts/, .dockerignore excludes scripts/, or there is no .git folder in the image), so the deploy build breaks, and proposes making prepare safe there
