import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import {
  DEFAULT_LEDGER_PATH,
  oembedHtmlToMarkdown,
  sanitizeProse,
  renderTimelineMarkdown,
  formatCalibrationEntry,
  appendCalibrationEntry,
  runShipped,
  TWITTER_OEMBED_ENDPOINT,
} from "./shipped.mjs"

describe("shipped.mjs closed-loop feedback tap", () => {
  it("converts Twitter oEmbed HTML cleanly to Markdown with zero extra deps", () => {
    const html = `<blockquote class="twitter-tweet"><p lang="en" dir="ltr">Hashing frontmatter breaks idempotency &mdash; every time.<br><br>Separate metadata hashes from body hashes. Read more at <a href="https://yclian.com/essays/idempotency">yclian.com/essays</a> <a href="https://twitter.com/hashtag/systems">#systems</a></p>&mdash; YC Lian (@yclian) <a href="https://twitter.com/yclian/status/123456789">December 20, 2026</a></blockquote>`
    const md = oembedHtmlToMarkdown(html)
    assert.equal(
      md,
      "Hashing frontmatter breaks idempotency - every time.\n\nSeparate metadata hashes from body hashes. Read more at [yclian.com/essays](https://yclian.com/essays/idempotency) #systems",
    )
    assert.doesNotMatch(md, /—/)
    assert.doesNotMatch(md, /<blockquote|<p|<a/)
  })

  it("sanitizes smart quotes and em/en dashes", () => {
    const clean = sanitizeProse("“System design” — beats ‘discipline’ – always…")
    assert.equal(clean, '"System design" - beats \'discipline\' - always...')
  })

  it("renders exact Quartz timeline frontmatter schema", () => {
    const md = renderTimelineMarkdown({
      title: "Hash body not frontmatter",
      date: "2026-12-20T14:00:00+08:00",
      source: "x",
      sourceUrl: "https://x.com/yclian/status/123456789",
      tags: ["systems", "architecture"],
      body: "Hash normalized body plus source inputs only.",
    })
    assert.match(md, /^---\n/)
    assert.match(md, /title: "Hash body not frontmatter"/)
    assert.match(md, /date: 2026-12-20T14:00:00\+08:00/)
    assert.match(md, /type: timeline/)
    assert.match(md, /source: x/)
    assert.match(md, /sourceUrl: "https:\/\/x\.com\/yclian\/status\/123456789"/)
    assert.match(md, /tags:\n  - systems\n  - architecture/)
    assert.match(md, /graph: false/)
    assert.match(md, /publish: true/)
  })

  it("supports --url X ingestion with mocked oEmbed and --dry-run (no files written)", async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "shipped-dry-"))
    const outDir = path.join(tmp, "timeline")
    const ledgerPath = path.join(tmp, "Ledger.md")
    fs.writeFileSync(
      ledgerPath,
      "## Calibration Ledger\n\n### ✅ Published Exemplars\n- *Traits*: sharp\n\n### ❌ Skipped\n",
      "utf-8",
    )

    let requestedUrl = null
    const mockFetch = async (url) => {
      requestedUrl = url
      return {
        ok: true,
        status: 200,
        json: async () => ({
          url: "https://x.com/yclian/status/999888777",
          author_name: "YC Lian",
          html: '<blockquote class="twitter-tweet"><p>Local $0 overnight prep beats cloud polling. #sovereign-fleet</p>&mdash; YC</blockquote>',
        }),
      }
    }

    try {
      const res = await runShipped(
        {
          url: "https://x.com/yclian/status/999888777",
          date: "2026-12-20T14:10:00+08:00",
          "out-dir": outDir,
          ledger: ledgerPath,
          "dry-run": true,
        },
        { fetchImpl: mockFetch },
      )

      assert.ok(requestedUrl.startsWith(TWITTER_OEMBED_ENDPOINT))
      assert.match(requestedUrl, /omit_script=true/)
      assert.equal(res.dryRun, true)
      assert.equal(res.source, "x")
      assert.deepEqual(res.tags, ["sovereign-fleet"])
      assert.match(res.filePath, /2026[\\/]2026-12-20-local-0-overnight-prep-beats-cloud-polling/)
      assert.equal(fs.existsSync(res.filePath), false)
      // Ledger untouched in dry-run
      assert.doesNotMatch(fs.readFileSync(ledgerPath, "utf-8"), /999888777/)
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true })
    }
  })

  it("writes content/timeline/YYYY/*.md and appends calibration entry for --linkedin mode", async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "shipped-li-"))
    const outDir = path.join(tmp, "timeline")
    const ledgerPath = path.join(tmp, "Ledger.md")
    fs.writeFileSync(
      ledgerPath,
      [
        "## ⚖️ Calibration Ledger (Published vs. Skipped)",
        "",
        "### ✅ Published Exemplars (The 2/10 Bar)",
        "- *Traits that pass*: lived scar.",
        "",
        "### ❌ Skipped / Rejected Log",
        "- *Anti-pattern 1*: plumbing.",
        "",
      ].join("\n"),
      "utf-8",
    )

    try {
      const res = await runShipped({
        linkedin: true,
        text: "Scars compound faster than commit counts.\n\nDecision Prescription: gate drafts on ripened dossiers.",
        url: "https://www.linkedin.com/posts/yclian_scars-compound",
        date: "2026-12-20T15:00:00+08:00",
        tags: "operating-models,agents",
        "out-dir": outDir,
        ledger: ledgerPath,
        "dry-run": false,
      })

      assert.equal(res.source, "linkedin")
      assert.equal(fs.existsSync(res.filePath), true)
      const written = fs.readFileSync(res.filePath, "utf-8")
      assert.match(written, /type: timeline/)
      assert.match(written, /source: linkedin/)
      assert.match(written, /sourceUrl: "https:\/\/www\.linkedin\.com\/posts\/yclian_scars-compound"/)
      assert.match(written, /graph: false/)
      assert.match(written, /publish: true/)
      assert.match(written, /tags:\n  - operating-models\n  - agents/)

      assert.equal(res.ledgerResult.updated, true)
      const ledgerContent = fs.readFileSync(ledgerPath, "utf-8")
      const entryIdx = ledgerContent.indexOf("2026-12-20")
      const skippedIdx = ledgerContent.indexOf("### ❌ Skipped")
      assert.ok(entryIdx > 0 && entryIdx < skippedIdx, "calibration entry should appear under Published Exemplars")
      assert.match(ledgerContent, /\[linkedin\] https:\/\/www\.linkedin\.com\/posts\/yclian_scars-compound/)

      // Verify idempotency: appending the exact same entry again is a no-op
      const second = appendCalibrationEntry(ledgerPath, res.calibrationEntry)
      assert.equal(second.updated, false)
      assert.equal(second.reason, "duplicate")
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true })
    }
  })

  it("formats concise calibration entries with bounded excerpt length", () => {
    const longBody = "A".repeat(200)
    const entry = formatCalibrationEntry({
      date: "2026-12-20T10:00:00+08:00",
      source: "x",
      sourceUrl: "https://x.com/yclian/status/1",
      body: longBody,
    })
    assert.match(entry, /^- `2026-12-20` \[x\] https:\/\/x\.com\/yclian\/status\/1 - A+\.\.\.$/)
    assert.ok(entry.length < 220)
  })

  it("hardening: rejects invalid --date, rejects bad --tags, and skips ledger when DEFAULT_LEDGER_PATH is empty", async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "shipped-harden-"))
    const outDir = path.join(tmp, "timeline")
    try {
      // No hardcoded personal path leak in DEFAULT_LEDGER_PATH when env var unset
      if (!process.env.DOTCOM_LEDGER_PATH) {
        assert.equal(DEFAULT_LEDGER_PATH, "")
      }

      // Invalid --date (path traversal & newline injection)
      await assert.rejects(
        () =>
          runShipped({
            linkedin: true,
            text: "Valid post body.",
            date: "../../etc/passwd",
            "out-dir": outDir,
            ledger: "",
          }),
        /Invalid --date/,
      )
      await assert.rejects(
        () =>
          runShipped({
            linkedin: true,
            text: "Valid post body.",
            date: "2026-12-20\nevil: true",
            "out-dir": outDir,
            ledger: "",
          }),
        /Invalid --date/,
      )

      // Bad --tags (colon / newline / space injection)
      await assert.rejects(
        () =>
          runShipped({
            linkedin: true,
            text: "Valid post body.",
            date: "2026-12-20",
            tags: "valid,bad:colon",
            "out-dir": outDir,
            ledger: "",
          }),
        /Invalid tag/,
      )
      await assert.rejects(
        () =>
          runShipped({
            linkedin: true,
            text: "Valid post body.",
            date: "2026-12-20",
            tags: "valid,line\nbreak",
            "out-dir": outDir,
            ledger: "",
          }),
        /Invalid tag/,
      )

      // Empty ledger skips append cleanly without throwing
      const res = await runShipped({
        linkedin: true,
        text: "Clean post with empty ledger.",
        date: "2026-12-20",
        tags: "systems,ai_ops",
        "out-dir": outDir,
        ledger: "",
      })
      assert.equal(fs.existsSync(res.filePath), true)
      assert.equal(res.ledgerResult.updated, false)
      assert.equal(res.ledgerResult.reason, "ledger_unconfigured")
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true })
    }
  })
})
