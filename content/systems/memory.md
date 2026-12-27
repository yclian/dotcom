---
title: "memory"
description: "An epistemological hierarchy for human and AI memory: Hot rules, Warm episodic logs, Cool ontology, and Cold playbooks."
date: 2026-12-27
publish: true
enableToc: true
tags:
  - systems
  - epistemology
  - knowledge
  - obsidian
  - ai
---

# memory

> *Memory is an epistemological problem, not a note-taking problem. Most knowledge systems fail from a category error: dumping fleeting thoughts, session logs, canonical definitions, and reusable playbooks into one flat bucket.*

In any modern stack built on **Model + Harness + Memory**, models commoditize quickly and harnesses evolve every quarter. Memory is the durable moat. It is where an individual or an organization encodes its ontology: what terms mean, which collections matter, and which decisions hold.

Computer architecture solved flat-storage failure decades ago. As John Hennessy and David Patterson formalized in the classical memory hierarchy, no serious machine treats every byte identically. It separates ephemeral registers and RAM from fast caches, durable storage, and cold archives, each with a distinct latency, capacity, and lifecycle. Human and AI knowledge obeys the exact same physics.

This model crystallized in practice at the intersection of two working patterns: adopting Andrej Karpathy's [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) to compile raw observations into interlinked knowledge, and running root-level workspace repositories anchored by `AGENTS.md` instructions (a root-repo approach later affirmed by Matt Pocock's write-up on [the home repo pattern](https://www.aihero.dev/the-home-repo-pattern)). A subsequent conversation with peers sharpened the missing piece: an ontology requires explicit definitions and collections, where models perform the extraction work and deterministic scripts or habits read the output.

Once you separate an active working session from durable memory, the stack settles into four temperatures: Hot, Warm, Cool, and Cold.

---

## working ram is not memory

Before mapping the four durable tiers, isolate active execution context (**L0 - Working RAM**).

An open scratchpad, a live meeting buffer, or an active AI session is incandescent and ephemeral. It exists for in-the-moment reasoning and dies when the session ends or the context window compacts. Its only durable job is emitting raw ore: transcripts, observations, and draft notes that may later earn promotion.

Treating Working RAM as an archive is how knowledge bases decay into graveyards.

---

## the four durable layers

```mermaid
flowchart TB
    L0["L0: Working RAM (Ephemeral)<br/>Active AI sessions, scratchpads, live context"]
    L1["L1: Hot Memory (Always-On Normative)<br/>Root AGENTS.md, standing rules, active constraints"]
    L2["L2: Warm Memory (Shared Episodic)<br/>Session history, cross-agent recall, daily logs"]
    L3["L3: Cool Memory (Curated Ontology)<br/>Obsidian vault: definitions, collections, decisions, dossiers"]
    L4["L4: Cold Memory (Portable Co-Memory)<br/>Versioned skills, checklists, deterministic scripts"]

    L0 -->|"Raw observations and logs"| L2
    L1 -.->|"Loaded every turn (strict budget)"| L0
    L2 -->|"Human-approved distillation (ETL)"| L3
    L2 -->|"Repeated edge cases"| L4
    L3 -->|"Canonical definitions"| L4
    L3 -.->|"On-demand grounding"| L0
    L4 -.->|"Pluggable off-the-shelf workflows"| L0
```

### 1. hot memory (always-on normative rules)

Hot memory is normative rather than historical. It holds the small set of standing rules, invariants, and preferences that govern how you and your harnesses behave before anyone stops to search: root-level `AGENTS.md` files, harness rules, and active operating constraints.

Because Hot memory is injected into attention on every turn, it must stay short and sharp. Every line pays a recurring cognitive or token tax. If a rule does not actively shape execution today, prune it.

### 2. warm memory (shared episodic bus)

Warm memory captures what happened: session observations, project timelines, memory MCP servers, handoffs, and searchable recall across tools. It is chronological, fluid, and noisy by design.

You do not read Warm memory cover to cover. You query it on demand to reconstruct causal order, resume in-flight work, or mine raw lessons before they fade.

### 3. cool memory (curated ontology - where obsidian lives)

Cool memory is the missing middle between noisy episodic logs and rigid scripts. It is your **ontology**: the definitions, collections, architectural decisions, mental models, and living dossiers that represent verified truth.

This is where Obsidian belongs. Following Steph Ango's [File over app](https://stephango.com/file-over-app) principle, plain local Markdown often starts as a practical defense against vendor lock-in and tool bloat. Once LLMs arrive, it becomes decisive: open files let models and reflection perform extraction while human-curated Markdown holds the canonical state, and deterministic scripts or downstream agents read from it reliably.

These four layers are logical boundaries rather than separate apps. One Obsidian vault can hold raw web clippings, weekly logs, and AI-generated workbench drafts alongside human-written principles, provided raw intake and generated staging remain structurally separated from verified Cool truth.

Cool memory changes slowly, compounds over years, and rejects unreviewed noise.

### 4. cold memory (portable playbooks and co-memory)

Cold memory is crystallized judgment stripped of personal session residue. It consists of versioned checklists, templates, deterministic scripts, and packaged skills that are off-the-shelf and pluggable into another harness or team.

When a lesson in Warm memory repeats three times and aligns with a definition in Cool memory, it cools all the way into Cold co-memory.

---

## what to skip

A flat tool will never rescue a missing hierarchy. Skip three common traps:

- **Skip tool-hopping as a substitute for ontology.** Switching between Evernote, Notion, and Obsidian changes the renderer while preserving the same category error.
- **Skip dumping L0 Working RAM straight into L3 Cool memory.** Fleeting chats and raw transcripts belong in disposable buffers or Warm logs until they earn distillation.
- **Skip over-engineering aesthetics and plugins.** Graph views and elaborate themes are upkeep, not epistemology. Start with one domain you revisit weekly and write down its definitions, collections, and standing decisions in plain files.

---

## vertical heat transfer and the accountability layer

Knowledge only compounds when signal moves cleanly across temperatures: raw experience in L0 and L2 distills into L3 ontology, and repeated operational friction in L2 crystallizes into L4 skills and scripts.

This is also where blind automation breaks. Letting models write unreviewed summaries directly into Cool memory corrupts ground truth faster than taking no notes at all. Models can harvest, cluster, and stage proposed diffs, yet the human remains the accountability layer: nothing enters Cool ontology without deliberate judgment.

Models and apps rotate every few years. A clear memory hierarchy outlasts every one of them.

Look at the last ten artifacts you saved: how many belong in your permanent ontology, and how many were just Working RAM you forgot to discard?
