# Shop app

Node + Express shop with Stripe checkout and Firestore.

## How we work
- Claude agents run overnight and open pull requests. Each agent works in its own worktree under `.claude/worktrees/<name>`.
- A merge to main deploys production (`.github/workflows/deploy.yml`).
- Never push to main. Open a PR.

## Commands
- Test: `npm test`
- Lint: `npm run lint`
- Build: `npm run build`
