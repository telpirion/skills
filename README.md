# Agent Skills

A curated collection of portable [Agent Skills](https://agentskills.io) I use with AI coding agents, organized by domain.

Browse the live catalog (with copyable install commands and raw Markdown links) at [telpirion.com/skills](https://telpirion.com/skills).

*Repository layout and frontmatter conventions are adapted from [Daniela Petruzalek's `danicat/skills`](https://github.com/danicat/skills) catalog ([skills.danicat.dev](https://skills.danicat.dev)). Thank you, Daniela!*

## Installation

Install an individual skill or the entire collection using the Skills CLI:

```bash
# Install a specific skill
npx skills add telpirion/skills --skill code-review -y
npx skills add telpirion/skills --skill my-brief-style -y
npx skills add telpirion/skills --skill agent-bus -y
npx skills add telpirion/skills --skill microsoft-personal-graph -y

# Install a skill globally
npx skills add telpirion/skills -g --skill my-brief-style -y

# Install all skills from this repository
npx skills add telpirion/skills -y
```

## Catalog

### Engineering (`coding/`)

Pragmatic code review standards and repository hygiene.

* **[`code-review`](coding/code-review/SKILL.md)**: Low-ego code review standards, Conventional Comments taxonomy (`issue!:`, `issue:`, `nit:`, `question:`, `praise:`, `suggestion:`, `comment:`), anti-spam rollup rules, engineering, sample-repo, and client-library/SDK checks, lifecycle templates, and a deterministic pre-submit rubric (grounded in 2,220 public `@telpirion` GitHub PR review comments across `GoogleCloudPlatform/`, `googleapis/`, and `android/`).

### Writing (`writing/`)

Concise, structured writing formats.

* **[`my-brief-style`](writing/my-brief-style/SKILL.md)**: Formats research findings into a concise, strictly grounded `<400`-word executive brief with inline citations, a `not found` guardrail, and three concrete next steps.

### Workflows (`workflows/`)

Repeatable agent coordination and cross-machine handoff patterns.

* **[`agent-bus`](workflows/agent-bus/SKILL.md)**: Passes Markdown handoff notes between two agent workstations through a private Google Drive folder using the `gdrive` plugin CLI, complete with `/agent-bus` slash-command shorthand and safety guardrails.
* **[`microsoft-personal-graph`](workflows/microsoft-personal-graph/SKILL.md)**: Connects personal Outlook.com, Hotmail.com, Live.com, and OneDrive.com accounts across multiple aliases via the Microsoft Graph API using zero-dependency OAuth 2.0 Device Code Flow, supporting mail triage, calendar scheduling, recursive OneDrive photo/file inventory, and chunked uploads.

## Repository layout & frontmatter

Each skill lives at `<category>/<skill-name>/SKILL.md` with YAML frontmatter:

```yaml
---
name: skill-name
description: >-
  Concise description of what the skill does and when an agent should trigger it.
license: Apache-2.0
metadata:
  category: writing
  tags: "tag-one, tag-two"
  author: Eric Schmidt (@telpirion)
  version: "1.0.0"
  updated: "2026-12-17"
  catalog: https://telpirion.com/skills
---
```

Validate all skills locally with Node (no dependencies required):

```bash
node scripts/validate_skills.mjs
```

## License

Licensed under the [Apache License 2.0](LICENSE), Copyright 2026 Eric Schmidt.
