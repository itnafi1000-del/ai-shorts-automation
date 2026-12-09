---
name: shorts-video-automation
description: >-
  Full end-to-end daily YouTube Shorts automation skill: interviews the user on
  video style, topic/niche, voiceover, publishing method, and daily schedule,
  then sets up a recurring scheduled task that at the exact scheduled time
  writes a fresh script, generates a neural voiceover (.mp3), edits & renders a
  9:16 MP4 video into a numbered episode folder (episodes/ep-XXX-YYYY-MM-DD/),
  and uploads & publishes to YouTube Studio using Universal AI Browser Bridge
  MCP (browser-bridge), YouTube Data API v3, or Webhook. Use when the user asks
  to set up video automation, schedule daily Shorts/Reels, or auto-create and
  publish vertical videos.
---

# Shorts Video Automation — Full End-to-End Daily Task Pipeline

Engine path: `g:\video automation ai\shorts-engine`
Browser extension MCP: **[Universal AI Browser Bridge](https://github.com/itnafi1000-del/universal-ai-browser-bridge)** (`browser-bridge`)

This skill operates in two modes:
- **Mode 1 — Interactive Setup**: Collects style, niche/topic, voiceover
  preference, publishing method, and daily schedule, then creates a persistent
  profile and a scheduled daily task containing the complete 4-stage pipeline.
- **Mode 2 — Full 4-Stage Automated Task** *(Script → Voiceover → Video Edit &
  Render → YouTube Upload via `browser-bridge` MCP)*: Runs automatically at the
  scheduled time (or on-demand).

---

## Mode 1: Interactive Setup (First-Time Configuration)

Guide the user **one step at a time** (skip any step already answered):

### Step 1 — Ask Video Style
Use `ask_question` to ask what style of video they want:
- `Faceless Tips / Facts (Kinetic Text + Motion Graphics)`
- `Motivational / Quotes / Mindset`
- `Tech / AI / News Explainer`
- `Storytelling / Mini-Documentary`
- `Local Video/Image Clips + Voiceover`

### Step 2 — Ask Topic, Language, Voiceover & Branding
Ask the user:
- Niche/topic for the daily series (e.g., AI tools, tech tips, finance, facts)
- Language & voiceover preference:
  - Bengali Male (`bn-BD-PradeepNeural`), Bengali Female (`bn-BD-NabanitaNeural`)
  - English Male (`en-US-AndrewNeural`), English Female (`en-US-AriaNeural`)
  - Or no voiceover (music/text only)
- Target duration (15–45s), channel handle (`@yourchannel`), CTA text, and
  theme preset (`midnight`, `sunset`, `emerald`, `royal`, `minimal`).

### Step 3 — Ask Publishing Method & Visibility
Use `ask_question` to confirm how the finished video will be published:
- `(Recommended) Universal AI Browser Bridge MCP (browser-bridge) — Uploads directly in your logged-in YouTube Studio browser tab`
- `YouTube Data API v3 (youtube-api) — 100% Headless OAuth 2.0 refresh token`
- `Multi-Platform Webhook (webhook) — Postiz / n8n / Make`
- `Local Episode Archive Only (none)`

Also confirm default visibility (`public`, `unlisted`, or `private` — default to
`unlisted` or `private` if unspecified).

### Step 4 — Ask Daily Schedule & Timezone
Use `ask_question` to confirm:
- Cadence: `Daily`, `Weekdays (Mon–Fri)`, `Weekly`, or `Custom cron`
- Exact start time in the user's local timezone (e.g., `8:00 PM`, `9:00 AM`)
- IANA timezone (e.g., `Asia/Dhaka`).

### Step 5 — Save Profile & Create the Full-Task Scheduled Automation
1. Save the profile to `g:\video automation ai\shorts-engine\profiles\<profile-id>.json`
   (see [profile-schema.md](./references/profile-schema.md)).
2. Verify the selected publishing method:
   - For `browser-bridge`: call `browser-bridge:browser_status` to confirm
     `connected: true`.
   - For `youtube-api`: verify `.env` has `YOUTUBE_REFRESH_TOKEN` (else guide
     through [youtube-api-setup.md](./references/youtube-api-setup.md)).
3. Read the built-in `automation` skill
   (`C:\Users\tlibr\.gemini\antigravity\builtin\skills\automation\SKILL.md`) and
   create `C:\Users\tlibr\.gemini\config\sidecars\<sidecar-id>\sidecar.json`
   with `"builtin": "schedule"`, `"restart_policy": "always"`, and a
   **self-contained full-task prompt** that instructs the scheduled agent to:
   1. Load skill `shorts-video-automation` and read `profiles/<profile-id>.json`
      + `episodes/index.json`.
   2. **Stage 1 (Script):** Write a brand-new, non-repeating script, scene JSON
      (`jobs/<profile-id>-latest.json`), and SEO metadata
      (`jobs/<profile-id>-latest.meta.json`).
   3. **Stage 2 (Voiceover) + Stage 3 (Video Edit & Render):** Run
      `npm run episode -- --job jobs/<profile-id>-latest.json --meta jobs/<profile-id>-latest.meta.json --profile profiles/<profile-id>.json --auto-voiceover`
      to synthesize `voiceover.mp3`, auto-sync scene timings, render
      `video.mp4` (1080×1920, 30fps), and archive everything into
      `episodes/ep-XXX-YYYY-MM-DD/`.
   4. **Stage 4 (YouTube Upload):** Publish `episodes/ep-XXX-YYYY-MM-DD/video.mp4`
      with the SEO title, description, and hashtags via `browser-bridge` MCP
      (following [browser-bridge-upload.md](./references/browser-bridge-upload.md))
      or the configured upload method, and log the final YouTube URL.
4. **Never enable the sidecar yourself.** Share the exact `display_name`, link
   `[Open Automations Dashboard](sidecar://dashboard)`, and offer a one-time
   test run.

---

## Mode 2: Full 4-Stage Automated Task Execution

Execute these 4 stages in strict order on every scheduled or manual run:

### Stage 1 — Write Fresh Script & Scene Plan
1. Read `g:\video automation ai\shorts-engine\profiles\<profile-id>.json` and
   `g:\video automation ai\shorts-engine\episodes\index.json` (plus
   `profiles/<profile-id>.history.json` if present).
2. Pick a **brand-new topic** (never repeating past episodes) matching `style`,
   `niche`, `language`, and `tone`.
3. Write:
   - A natural, engaging **spoken narration script** (matching the target
     duration — ~60–110 words for a 20–35s Short).
   - 3–5 punchy scenes (Hook → Value Points → Payoff/CTA) saved to
     `g:\video automation ai\shorts-engine\jobs\<profile-id>-latest.json`
     (include `"voiceoverScript": "<full spoken script>"` in the JSON; see
     [job-schema.md](./references/job-schema.md)).
   - SEO upload metadata saved to
     `g:\video automation ai\shorts-engine\jobs\<profile-id>-latest.meta.json`:
     `{ "title": "... #Shorts", "description": "...", "tags": [...], "privacyStatus": "..." }`.

### Stage 2 & Stage 3 — Generate Voiceover, Edit & Render Episode MP4
Run the unified episode pipeline (which generates `voiceover.mp3` via
`edge-tts`, auto-syncs every scene's duration to the exact voiceover length,
edits with transitions/captions/progress bar/CTA, and renders `video.mp4` into
the next numbered folder `episodes/ep-XXX-YYYY-MM-DD/`):

```powershell
Set-Location "g:\video automation ai\shorts-engine"
npm run episode -- --job jobs/<profile-id>-latest.json --meta jobs/<profile-id>-latest.meta.json --profile profiles/<profile-id>.json --auto-voiceover
```

Verify the episode folder contains:
- `episodes/ep-XXX-YYYY-MM-DD/script.txt`
- `episodes/ep-XXX-YYYY-MM-DD/voiceover.mp3`
- `episodes/ep-XXX-YYYY-MM-DD/video.mp4` (non-zero size)
- `episodes/ep-XXX-YYYY-MM-DD/metadata.json`

### Stage 4 — Upload & Publish to YouTube

- **If `publish.method === "browser-bridge"` (Default):**
  Follow [browser-bridge-upload.md](./references/browser-bridge-upload.md) step
  by step using the `browser-bridge` MCP tools:
  1. `browser-bridge:browser_status` → verify `connected: true` (if disconnected,
     ask the user to turn ON the **Universal AI Browser Bridge** extension).
  2. `browser-bridge:list_tabs` → focus `studio.youtube.com` via `switch_tab` or
     open it via `open_tab`.
  3. `browser-bridge:click_element` (`text: "Create"` → `"Upload videos"`) and
     `wait_for_selector` on `input[type="file"]`.
  4. Ask the user to select `episodes/ep-XXX-YYYY-MM-DD/video.mp4` in the file
     picker (or use `upload_file` if available), then wait for the Details screen.
  5. `browser-bridge:get_page_content` + `type_text` to fill **Title** (≤100
     chars), **Description**, and **#hashtags** from `metadata.json`; select
     **"No, it's not made for kids"**; click **Next** through *Video elements*
     and *Checks* to **Visibility**.
  6. Select visibility (`Public` / `Unlisted` / `Private` / `Schedule`), capture
     a verification screenshot with `browser-bridge:take_screenshot` before
     clicking **Save / Publish**, and save the YouTube URL back into
     `metadata.json` and `episodes/index.json`.

- **If `publish.method === "youtube-api"` or `"webhook"`:**
  Already uploaded headlessly during `npm run episode` — confirm the returned
  YouTube URL in `metadata.json`.

### Final Report
Share the episode number (`ep-XXX`), clickable local links (`video.mp4`,
`voiceover.mp3`, `metadata.json`), and the YouTube Shorts URL.
