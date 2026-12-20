#!/usr/bin/env node
/**
 * shipped.mjs -- Closed-Loop Feedback Tap for yclian.com (dotcom).
 *
 * Ingests a published X/Twitter post (via Twitter's free public oEmbed API) or
 * a published LinkedIn post (`--linkedin --text "..." [--url ...]`) into
 * `content/timeline/YYYY/*.md` using the Quartz frontmatter schema from
 * `docs/specs/2026-09-19-timeline-mining-ingestion-instruction.md`, and appends
 * a concise calibration entry to YC's Editorial Dossier & Calibration Ledger.
 *
 * Zero extra npm dependencies (Node >=22 built-ins only).
 *
 * Usage:
 *   node scripts/shipped.mjs --url https://x.com/yclian/status/123456789
 *   node scripts/shipped.mjs --linkedin --text "My post body..." --url https://www.linkedin.com/posts/...
 *   node scripts/shipped.mjs --url https://x.com/yclian/status/123456789 --dry-run
 */

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const DEFAULT_TIMELINE_DIR = path.resolve(__dirname, "..", "content", "timeline")
export const DEFAULT_LEDGER_PATH = process.env.DOTCOM_LEDGER_PATH || ""
export const TWITTER_OEMBED_ENDPOINT = "https://publish.twitter.com/oembed"
const SAFE_DATE_RE = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/
const SAFE_TAG_RE = /^[a-z0-9_-]+$/i

/**
 * Format a Date as an ISO-8601 timestamp in SGT (+08:00).
 */
export function formatSgtIso(date = new Date()) {
  const sgtMs = date.getTime() + 8 * 60 * 60 * 1000
  const d = new Date(sgtMs)
  const pad = (n) => String(n).padStart(2, "0")
  const yyyy = d.getUTCFullYear()
  const mm = pad(d.getUTCMonth() + 1)
  const dd = pad(d.getUTCDate())
  const hh = pad(d.getUTCHours())
  const mi = pad(d.getUTCMinutes())
  const ss = pad(d.getUTCSeconds())
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss}+08:00`
}

/**
 * Decode common HTML entities (named + numeric decimal/hex).
 */
export function decodeHtmlEntities(input) {
  if (!input) return ""
  const named = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#39;": "'",
    "&apos;": "'",
    "&nbsp;": " ",
    "&mdash;": "\u2014",
    "&ndash;": "\u2013",
    "&hellip;": "...",
    "&lsquo;": "'",
    "&rsquo;": "'",
    "&ldquo;": '"',
    "&rdquo;": '"',
  }
  return input
    .replace(/&(?:amp|lt|gt|quot|#39|apos|nbsp|mdash|ndash|hellip|lsquo|rsquo|ldquo|rdquo);/gi, (m) => {
      return named[m.toLowerCase()] ?? m
    })
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
}

/**
 * Enforce Functional Architect orthographic guardrails:
 * straight quotes only, no em/en dashes, clean whitespace.
 */
export function sanitizeProse(text) {
  if (!text) return ""
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\s*[\u2014\u2013]\s*/g, " - ")
    .replace(/[\u2018\u2019\u2032]/g, "'")
    .replace(/[\u201C\u201D\u2033]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/\u00A0/g, " ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

/**
 * Convert Twitter oEmbed HTML payload into clean Markdown with zero extra deps.
 * Extracts the tweet paragraph(s) inside <blockquote> and strips attribution chrome.
 */
export function oembedHtmlToMarkdown(html) {
  if (!html) return ""
  const pMatches = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
  const rawBlocks = pMatches.length > 0 ? pMatches.map((m) => m[1]) : [html]

  const converted = rawBlocks.map((block) => {
    let s = block
    // Line breaks
    s = s.replace(/<br\s*\/?>/gi, "\n")
    // Anchors -> Markdown links (or plain label for hashtags/mentions/t.co self-links)
    s = s.replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, inner) => {
      const label = decodeHtmlEntities(inner.replace(/<[^>]+>/g, "")).trim()
      const cleanHref = decodeHtmlEntities(href).trim()
      if (!label) return cleanHref
      if (label.startsWith("#") || label.startsWith("@")) return label
      if (label === cleanHref) return cleanHref
      return `[${label}](${cleanHref})`
    })
    // Strip any remaining tags
    s = s.replace(/<[^>]+>/g, "")
    s = decodeHtmlEntities(s)
    return sanitizeProse(s)
  })

  return converted.filter(Boolean).join("\n\n")
}

/**
 * Fetch Twitter/X post metadata & HTML from Twitter's free public oEmbed endpoint.
 */
export async function fetchTweetOembed(tweetUrl, fetchImpl = fetch) {
  const endpoint = `${TWITTER_OEMBED_ENDPOINT}?url=${encodeURIComponent(tweetUrl)}&omit_script=true`
  const res = await fetchImpl(endpoint, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) {
    throw new Error(`Twitter oEmbed request failed (${res.status} ${res.statusText || ""})`.trim())
  }
  const data = await res.json()
  if (!data || typeof data.html !== "string") {
    throw new Error("Twitter oEmbed response missing 'html' field")
  }
  return {
    html: data.html,
    authorName: data.author_name || "",
    authorUrl: data.author_url || "",
    canonicalUrl: data.url || tweetUrl,
    markdown: oembedHtmlToMarkdown(data.html),
  }
}

/**
 * Derive a concise title from body text when --title is not explicitly given.
 */
export function deriveTitle(body, fallback = "Timeline note") {
  const clean = sanitizeProse(body)
  if (!clean) return fallback
  const firstLine = clean
    .split("\n")
    .map((l) => l.trim())
    .find(Boolean)
  if (!firstLine) return fallback
  // Strip markdown link syntax for the title
  const plain = firstLine.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim()
  if (plain.length <= 72) return plain
  const cut = plain.slice(0, 72)
  const lastSpace = cut.lastIndexOf(" ")
  return (lastSpace > 32 ? cut.slice(0, lastSpace) : cut).trim() + "..."
}

/**
 * Convert title into a clean URL/filename slug.
 */
export function slugify(text, fallback = "post") {
  const slug = String(text || "")
    .toLowerCase()
    .replace(/['"`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56)
    .replace(/-+$/g, "")
  return slug || fallback
}

/**
 * Extract hashtags from body text and merge with any explicit tags.
 */
export function collectTags(body, explicitTags = []) {
  const seen = new Set()
  const out = []
  const add = (t) => {
    const clean = String(t || "")
      .trim()
      .replace(/^#/, "")
      .toLowerCase()
    if (clean && SAFE_TAG_RE.test(clean) && !seen.has(clean)) {
      seen.add(clean)
      out.push(clean)
    }
  }
  for (const t of explicitTags) add(t)
  for (const m of String(body || "").matchAll(/(?:^|\s)#([a-zA-Z][a-zA-Z0-9_-]{1,30})/g)) {
    add(m[1])
  }
  return out
}

function yamlQuote(val) {
  return JSON.stringify(String(val ?? ""))
}

/**
 * Render a Quartz timeline Markdown file matching
 * docs/specs/2026-09-19-timeline-mining-ingestion-instruction.md Section 4A.
 */
export function renderTimelineMarkdown({ title, date, source, sourceUrl, tags, body }) {
  const lines = [
    "---",
    `title: ${yamlQuote(title)}`,
    `date: ${date}`,
    "type: timeline",
    `source: ${source}`,
    `sourceUrl: ${yamlQuote(sourceUrl || "")}`,
  ]
  if (tags && tags.length > 0) {
    lines.push("tags:")
    for (const tag of tags) {
      lines.push(`  - ${tag}`)
    }
  } else {
    lines.push("tags: []")
  }
  lines.push("graph: false")
  lines.push("publish: true")
  lines.push("---")
  lines.push("")
  lines.push(sanitizeProse(body))
  lines.push("")
  return lines.join("\n")
}

/**
 * Build a concise single-line calibration entry for the Editorial Dossier.
 */
export function formatCalibrationEntry({ date, source, sourceUrl, body }) {
  const ymd = String(date || "").slice(0, 10)
  const singleLine = sanitizeProse(body).replace(/\s+/g, " ")
  const excerpt = singleLine.length > 140 ? `${singleLine.slice(0, 137).trim()}...` : singleLine
  const ref = sourceUrl ? ` ${sourceUrl}` : ""
  return `- \`${ymd}\` [${source}]${ref} - ${excerpt}`
}

/**
 * Insert the calibration entry under `### ✅ Published Exemplars` in the
 * Editorial Dossier & Calibration Ledger (or append to EOF if heading absent).
 */
export function appendCalibrationEntry(ledgerPath, entryLine) {
  if (!ledgerPath) {
    return { updated: false, reason: "ledger_unconfigured" }
  }
  if (!fs.existsSync(ledgerPath)) {
    return { updated: false, reason: "ledger_missing" }
  }
  const raw = fs.readFileSync(ledgerPath, "utf-8")
  if (raw.includes(entryLine)) {
    return { updated: false, reason: "duplicate" }
  }

  const newline = raw.includes("\r\n") ? "\r\n" : "\n"
  const headingRe = /^###\s+.*Published Exemplars.*$/m
  const m = headingRe.exec(raw)

  let nextContent
  if (m) {
    const afterHeadingIdx = m.index + m[0].length
    const rest = raw.slice(afterHeadingIdx)
    const nextSectionRe = /\r?\n##(#)?\s+/
    const nextMatch = nextSectionRe.exec(rest)
    if (nextMatch) {
      const insertAt = afterHeadingIdx + nextMatch.index
      const before = raw.slice(0, insertAt).replace(/[\r\n]+$/, "")
      const after = raw.slice(insertAt)
      nextContent = `${before}${newline}${entryLine}${newline}${after}`
    } else {
      const trimmed = raw.replace(/[\r\n]+$/, "")
      nextContent = `${trimmed}${newline}${entryLine}${newline}`
    }
  } else {
    const trimmed = raw.replace(/[\r\n]+$/, "")
    nextContent = `${trimmed}${newline}${entryLine}${newline}`
  }

  fs.writeFileSync(ledgerPath, nextContent, "utf-8")
  return { updated: true, reason: "appended" }
}

export function parseCliArgs(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      url: { type: "string" },
      linkedin: { type: "boolean", default: false },
      text: { type: "string" },
      title: { type: "string" },
      date: { type: "string" },
      tags: { type: "string" },
      "out-dir": { type: "string" },
      ledger: { type: "string" },
      "dry-run": { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    strict: true,
  })
  return values
}

/**
 * Main execution routine (injectable fetchImpl for deterministic unit testing).
 */
export async function runShipped(opts, { fetchImpl = fetch } = {}) {
  const isLinkedIn = Boolean(opts.linkedin)
  const dryRun = Boolean(opts["dry-run"])
  const timelineDir = opts["out-dir"] || DEFAULT_TIMELINE_DIR
  const ledgerPath = opts.ledger ?? DEFAULT_LEDGER_PATH
  const explicitTags = opts.tags
    ? opts.tags
        .split(",")
        .map((s) => s.trim().replace(/^#/, ""))
        .filter(Boolean)
    : []
  for (const tag of explicitTags) {
    if (!SAFE_TAG_RE.test(tag)) {
      throw new Error(`Invalid tag "${tag}". Tags must match /^[a-z0-9_-]+$/i`)
    }
  }

  const date = opts.date || formatSgtIso(new Date())
  if (!SAFE_DATE_RE.test(date) || !/^\d{4}-\d{2}-\d{2}$/.test(date.slice(0, 10))) {
    throw new Error(`Invalid --date "${date}". Expected YYYY-MM-DD or ISO-8601 timestamp`)
  }

  let source
  let sourceUrl = opts.url || ""
  let body = ""

  if (isLinkedIn) {
    source = "linkedin"
    if (!opts.text || !opts.text.trim()) {
      throw new Error("--linkedin mode requires --text \"...\"")
    }
    body = sanitizeProse(opts.text)
  } else {
    source = "x"
    if (!sourceUrl) {
      throw new Error("Provide --url <x-url> OR --linkedin --text \"...\"")
    }
    const oembed = await fetchTweetOembed(sourceUrl, fetchImpl)
    sourceUrl = oembed.canonicalUrl || sourceUrl
    body = oembed.markdown
  }

  const year = date.slice(0, 4)
  const ymd = date.slice(0, 10)
  const title = opts.title ? sanitizeProse(opts.title) : deriveTitle(body)
  const tags = collectTags(body, explicitTags)
  const slug = slugify(title)
  const filePath = path.join(timelineDir, year, `${ymd}-${slug}.md`)

  const markdown = renderTimelineMarkdown({
    title,
    date,
    source,
    sourceUrl,
    tags,
    body,
  })
  const calibrationEntry = formatCalibrationEntry({ date, source, sourceUrl, body })

  let ledgerResult = { updated: false, reason: "dry_run" }
  if (!dryRun) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    fs.writeFileSync(filePath, markdown, "utf-8")
    ledgerResult = appendCalibrationEntry(ledgerPath, calibrationEntry)
  }

  return {
    dryRun,
    source,
    sourceUrl,
    title,
    date,
    tags,
    filePath,
    markdown,
    calibrationEntry,
    ledgerResult,
  }
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2))
  if (opts.help) {
    console.log(
      [
        "Usage:",
        "  node scripts/shipped.mjs --url <x-url> [--tags a,b] [--dry-run]",
        '  node scripts/shipped.mjs --linkedin --text "..." [--url <li-url>] [--tags a,b] [--dry-run]',
      ].join("\n"),
    )
    return
  }
  const result = await runShipped(opts)
  if (result.dryRun) {
    console.log(`[dry-run] target: ${result.filePath}`)
    console.log("")
    console.log(result.markdown)
    console.log(`[dry-run] calibration entry: ${result.calibrationEntry}`)
  } else {
    console.log(`Wrote timeline record: ${result.filePath}`)
    console.log(
      `Calibration ledger (${result.ledgerResult.reason}): ${result.calibrationEntry}`,
    )
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error(`shipped.mjs error: ${err.message}`)
    process.exit(1)
  })
}
