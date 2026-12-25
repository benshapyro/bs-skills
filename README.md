# bs-skills

Skills I built for working with AI agents: deciding what to build, keeping projects in order, writing clearly, learning things properly and finishing what I start.

They work in Claude (the app, Cowork and Claude Code) and in Codex. Most are plain written instructions, and a few include small scripts. They're free to use and change.

You don't need to be a developer. Ask for what you want in your own words and the right skill usually starts by itself.

## Pick a starting point

| You want to... | Skill | Try saying |
|---|---|---|
| Find the word for something you can only describe | [`high-signal-words`](plugins/writing/skills/high-signal-words) | "What's it called when a page feels calm and has lots of space?" |
| Decide if an idea is worth building | [`prd`](plugins/product/skills/prd) | "I have an app idea. Is it worth the effort?" |
| Let an AI agent loose on your code safely | [`agent-ready`](plugins/project-setup/skills/agent-ready) | "Is this repo agent-ready?" |
| Cut a plan or process down | [`cut-and-simplify`](plugins/productivity/skills/cut-and-simplify) | "Do we really need all of these steps?" |
| Learn something well enough to teach it | [`learn-anything`](plugins/learning/skills/learn-anything) | "Teach me how mortgages work." |

## All the plugins

A plugin is a small bundle of skills. Install only the ones you want.

### product

From an idea to a brief a coding agent can build.

- [`prd`](plugins/product/skills/prd): decide if an idea is worth building, and write down exactly what it is.
- [`design-disco`](plugins/product/skills/design-disco): agree on a design system before anyone builds it.
- [`build-spec`](plugins/product/skills/build-spec): brief a coding agent so it can finish alone, with proof that it worked.

### project-setup

Get a project ready for AI agents and keep it in order.

- [`agent-ready`](plugins/project-setup/skills/agent-ready): check how safe a codebase is for AI agents, then close the gaps.
- [`codebase-audit`](plugins/project-setup/skills/codebase-audit): a health check for an owner who doesn't write code.
- [`ai-pr-review-setup`](plugins/project-setup/skills/ai-pr-review-setup): automatic Claude reviews on GitHub pull requests, tested to show they catch problems.
- [`project-filing`](plugins/project-setup/skills/project-filing): where each project document goes and what to call it, with templates.
- [`handover`](plugins/project-setup/skills/handover): a short note so the next AI session doesn't start from zero.
- [`changelog`](plugins/project-setup/skills/changelog): keep a clean history of what changed.

It also has two automatic parts:

- **Handover reminders:** when you come back to a project where the last session did real work and left no note, the AI offers to write one. If you say you're stopping, it writes the note, or offers one if the project has never had any. The first time, it explains what a handover note is. It asks once in a project without notes and at most once a day in one that keeps them, and it creates nothing in a new project without your yes. To turn it off for a project, run `git config handover.reminders off` there.
- **Long conversations:** when Claude or Codex shortens a long conversation, it's told what to keep.

To know when to offer, it keeps a few small files on your computer, in `~/.local/state/bs-skills/handover`. Nothing is sent anywhere, and you can delete them at any time.

Handover notes are files in your project. They don't replace Claude's or Codex's own memory.

### writing

Say it clearly.

- [`say-less-but-more`](plugins/writing/skills/say-less-but-more): tighten a draft without changing what it means.
- [`high-signal-words`](plugins/writing/skills/high-signal-words): find the exact word for what you mean, and learn the ones around it.
- [`lessons-log`](plugins/writing/skills/lessons-log): keep the lessons from your work that are worth sharing.

### learning

Understand it, or help someone else to.

- [`learn-anything`](plugins/learning/skills/learn-anything): a one-on-one tutor that adapts to you.
- [`walk-me-through`](plugins/learning/skills/walk-me-through): an interactive page that explains something dense one idea at a time.

### productivity

Decide, follow through and finish.

- [`parking-lot`](plugins/productivity/skills/parking-lot): save ideas for later without losing your place.
- [`sweep`](plugins/productivity/skills/sweep): find what's still open across your email, chat, calendar and task lists.
- [`annual-review`](plugins/productivity/skills/annual-review): look back on your year and plan the next one.
- [`cut-and-simplify`](plugins/productivity/skills/cut-and-simplify): Elon Musk's five steps for cutting a plan or process before you automate it.
- [`done-check`](plugins/productivity/skills/done-check): check a finished report or an agent's "done" against the evidence.

### music

Make songs.

- [`suno-assistant`](plugins/music/skills/suno-assistant): turn a song idea into a ready-to-paste Suno prompt, then refine it.

## Install

### Claude app or Cowork

Open **Customize > Plugins > Add > Add marketplace**, enter `benshapyro/bs-skills`, then install the plugins you want. They also sync to Claude Code.

### Claude Code

```bash
claude plugin marketplace add benshapyro/bs-skills
```

```bash
claude plugin install writing@bs-skills
```

### Codex

```bash
codex plugin marketplace add benshapyro/bs-skills
```

```bash
codex plugin add writing@bs-skills
```

To update later, run `codex plugin marketplace upgrade`.

**Turn skill descriptions on.** Since version 0.176, Codex shows the AI only each skill's name, so it can miss one that would help. In a test with one everyday request per skill, it picked the right one 14 times out of 20. With descriptions on, it got five of the six it had missed. The setting covers all your Codex skills and makes each session's starting text a little longer:

```bash
codex features disable omit_skill_descriptions
```

Or name the skill yourself: type `$` and pick it from the list.

### Just one skill

This uses the open [skills](https://github.com/vercel-labs/skills) tool, which needs Node.js. It copies the skill into your current project, so it won't update by itself.

```bash
npx skills add benshapyro/bs-skills --skill high-signal-words
```

Use a plugin or a single skill, not both, or you'll have the skill twice.

## If you installed before December 24, 2026

| Before | Now |
|---|---|
| `learning-loop` plugin | `project-setup` |
| `agent-ready`, `codebase-audit`, `ai-pr-review-setup` and `changelog` in `product` | `project-setup` |
| `done-check` in `product` | `productivity` |
| `learn-anything` and `walk-me-through` in `writing` | `learning` |
| `filing` | `project-filing` |
| `elon` | `cut-and-simplify` |
| `build-log` | `lessons-log` |

What to do depends on where you installed them:

- **Claude app or Cowork:** `learning-loop` is removed and nothing takes its place, including in Claude Code if your plugins sync there. Open **Customize > Plugins** and add `project-setup` from `bs-skills`.
- **Claude Code, with `claude plugin install`:** `learning-loop` moves to its new name for you.
- **Codex:** remove `learning-loop` and add `project-setup`.

Then add any other plugin that now holds a skill you use.

## For contributors

```bash
claude plugin validate .
claude plugin validate plugins/product      # or any plugin folder
./tests/test_hooks.sh                         # the automatic parts, no AI calls
cd plugins/project-setup && claude plugin eval . --scaffold --allow-tools Bash Write Edit   # handover behaviour, about $1 a run
```

`scripts/privacy-check.sh` blocks a commit that names a client (read from a clients folder; see the script), names anyone on a project's own names list (kept outside the repository), or includes a home-folder path. Turn it on for a repository, and all its worktrees, with `scripts/install-privacy-check.sh <repo> [names-file]`. Test it with `./tests/test_privacy_check.sh`.

Each skill keeps its own `CHANGELOG.md` and a `version` in its header. Raise the plugin's `version` too when a skill changes, then run `python3 scripts/sync-codex.py`. It copies the shared details from the `.claude-plugin` files into the Codex ones (`.codex-plugin` and `.agents/plugins`). `./tests/test_hooks.sh` fails if they're out of step.

## License

MIT. See [LICENSE](LICENSE).
