---
title: skills
description: Reusable AI agent skills, operational runbooks, and local decision engines.
publish: true
enableToc: false
modified: 2026-12-29
date: 2026-12-29
---

A collection of reusable AI agent skills, operational runbooks, and local decision engines built for daily engineering, inbox triage, and personal workflow automation.

### installation

Install the full collection or pick an individual skill using the [`skills` CLI](https://github.com/vercel-labs/agent-skills):

```bash
# install all skills from this repository
npx skills add https://github.com/yclian/skills.git

# or install a specific skill
npx skills add https://github.com/yclian/skills.git --skill <skill-name>
```

---

### catalog

| skill | summary | quick install |
| :--- | :--- | :--- |
| [antigravity-extras](/skills/antigravity-extras/) | Operational tribal knowledge, hidden internals, quirks, and runbooks for Google Antigravity / Antigravity 2.0 that the assistant does not natively know about itself. Covers persistent scheduled tasks (sidecars), browser automation (/browser) CDP boot-up and security quirks, application runtime lifecycle, profile architectures, conversation/profile syncing and merging, and process quirks. | `npx skills add https://github.com/yclian/skills.git --skill antigravity-extras` |
| [calendar-tbd-recommender](/skills/calendar-tbd-recommender/) | Automatically scans Google Calendar for upcoming events with placeholder locations (TBD, TBC, ???, or blank), analyzes meeting format and travel context (flights/transits), matches against a curated taste graph of venues, and generates contextual recommendations. Can patch confirmed venues directly back to the calendar. | `npx skills add https://github.com/yclian/skills.git --skill calendar-tbd-recommender` |
| [dossier](/skills/dossier/) | Generic Signal -> Dossier -> Action workflow contract across work execution, research, investment theses, learning mastery (WSET L3, Nuclear, Quantum, Language), and editorial publishing. Use when creating, compiling, auditing, archiving, or upgrading a living Markdown dossier in Oxana, wiring a new domain into Workbench/Tutti/Oxana/Mastery Spar/weekly-social-dispatch, or enforcing work vs. personal confidentiality scopes, evidence_hash idempotency, 3-layer decision stacks, 3-bucket triage, and Stretch CTAs. | `npx skills add https://github.com/yclian/skills.git --skill dossier` |
| [engineering](/skills/engineering/) | Core software engineering, coding, testing, git workflow, resilience, and architecture standards grounded by YC Lian. Use when writing or refactoring code, designing tests (Dual-Boundary / Reality-and-Oracle Verification), making git commits, merging branches or preparing PRs (Conventional Commits, Jira refs, squashing granular commits by category), structuring modules/packages, building resilient cloud/serverless integrations or scheduled (Hermes cron) jobs, or writing architecture docs (ARCH.md, DATAFLOW.md, ADRs) and implementation plans. | `npx skills add https://github.com/yclian/skills.git --skill engineering` |
| [fleet-restic-backup](/skills/fleet-restic-backup/) | Architecture, pre-hook orchestration, and operational runbook for multi-node encrypted backups across mixed-OS fleets (Linux, Windows, macOS) into a unified, deduplicated restic repository. | `npx skills add https://github.com/yclian/skills.git --skill fleet-restic-backup` |
| [gcloud-remote-auth](/skills/gcloud-remote-auth/) | Re-authenticate Google Cloud CLI (`gcloud`) and Application Default Credentials (ADC) in remote, SSH, container, or headless sessions where the agent shell has no interactive stdin. Use when `/gcloud-remote-auth` is invoked, when the user asks for a gcloud login link, or whenever `gcloud`, `bq`, `dataform`, Terraform, or Google Cloud SDKs fail with expired credentials, `Reauthentication required`, or `DefaultCredentialsError`. | `npx skills add https://github.com/yclian/skills.git --skill gcloud-remote-auth` |
| [gmail-filter-manager](/skills/gmail-filter-manager/) | Compose, validate, and safely deploy Gmail gateway routing filters (Terraform) without hitting silent delivery-time failures. Enforces flat boolean clauses, partition symmetry, and pre-apply canary checks. | `npx skills add https://github.com/yclian/skills.git --skill gmail-filter-manager` |
| [hermes-bot](/skills/hermes-bot/) | Build, harden, optimize, and troubleshoot Hermes Agent bots (multi-profile multiplexed gateways, Telegram bot management, skill/menu pruning, Turn-1 SOUL.md fast paths, deterministic cron design, and state.db latency triage). Use when creating or splitting Hermes bots, rotating bot tokens, locking down allowlists, shrinking noisy command menus, fixing slow multi-turn local-LLM bot replies, or diagnosing silent/stalled Hermes gateways. | `npx skills add https://github.com/yclian/skills.git --skill hermes-bot` |
| [laya-system-one](/skills/laya-system-one/) | Build high-speed, zero-token software with Laya: a local non-autoregressive "System 1" decision engine powered by ModernBERT-large (395M). Delivers typed judgments (Choice, Noul, Score) in ~35ms on standard CPU ($0.00 token cost). Use when designing or writing code for fast semantic routing, bulk event/email filtering, data classification pipelines, error triage, or when replacing an expensive LLM prompt-and-parse step with a local machine-native decision head. | `npx skills add https://github.com/yclian/skills.git --skill laya-system-one` |
| [local-llm-ops](/skills/local-llm-ops/) | Evaluate, tune, upgrade, and benchmark local OpenAI-compatible LLM inference stacks running llama.cpp + llama-swap on consumer GPUs (8 GB–24 GB VRAM + 32–64 GB System RAM) and System 1 decision engines (/v1/systemone, Laya). Covers VRAM-tier quant selection, zero-downtime llama.cpp binary staging, automated --n-cpu-moe VRAM/throughput sweeping, a 6-task CS + Parallel Tool-Calling oracle, a repo-agnostic 4-axis real-codebase bake-off (coding, long-context testing, security/integrity breaking, executive dossier), and a 15-case System 1 decision suite. Use whenever upgrading llama.cpp, testing a new local GGUF model or quant, tuning --n-cpu-moe, or comparing local coding/agentic/decision models head-to-head. | `npx skills add https://github.com/yclian/skills.git --skill local-llm-ops` |
| [personal-telemetry](/skills/personal-telemetry/) | Agnostic personal & engineering observability framework that measures Work, Projects, Systems (dotfiles/skills/infra), and optional Wellness without vanity metrics or vendor lock-in. Includes a zero-dependency Git/determinism CLI + Markdown reporter, with optional Toggl time tracking, Google Health API v4 biometrics, and Postgres/Grafana dashboards. | `npx skills add https://github.com/yclian/skills.git --skill personal-telemetry` |
| [rex-agy-resume](/skills/rex-agy-resume/) | Configure exact per-pane auto-resume for Antigravity CLI (agy) inside Superlogical's Rex terminal multiplexer using Rex's OSC 7577 Program Resume Protocol, a cross-platform agy lifecycle hook, and a resume.trust.agy rule in init.lua - without needing a Rex extension. | `npx skills add https://github.com/yclian/skills.git --skill rex-agy-resume` |
| [todo-in-obsidian](/skills/todo-in-obsidian/) | Review, triage, and carry forward TODOs across weekly journal notes in Obsidian. It runs a full backlog review with disposition codes (DAL, DSE, KIV, NIN...), effort estimates, delegability calls, a recommended disposition per item, bulk-accept, carry-forward into the new week's note, and delegation check-ins. Use whenever the user wants to review weekly entries, do a backlog or TODO review, close out last week, carry over todos, triage open items, revive deferred (DLT) items, check on delegated items, or plan the coming week from their journal. Trigger even on casual phrasing like "what's still open from last week", "clean up my todos", "run through last week and carry over", or "help me plan this week". Always requires access to the weekly journal folder - ask for it first. | `npx skills add https://github.com/yclian/skills.git --skill todo-in-obsidian` |
| [work-signal](/skills/work-signal/) | Morning triage of a work Gmail inbox: surface what actually needs the user (leadership threads, security/compliance/infrastructure, approvals, colleague asks, executive digests), suppress CI pipeline and vendor noise, and render a markdown brief in chat. Triggers include "/work-signal", "what needs my attention in work email", "triage my inbox", "anything from leadership", "inbox brief", "check unread work email", and the scheduled weekday morning run. Does NOT read one specific email, search mail by topic, compose, reply, or send - and does NOT write the weekly executive summary, which is work-week-recap. | `npx skills add https://github.com/yclian/skills.git --skill work-signal` |

---

### ecosystem & source

- **Source repository**: [github.com/yclian/skills](https://github.com/yclian/skills)
- **Discover more skills**: [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills)
