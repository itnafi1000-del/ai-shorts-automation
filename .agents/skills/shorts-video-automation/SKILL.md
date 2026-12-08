---
name: shorts-video-automation
description: >-
  Interactive setup and 100% unattended daily auto-pilot for 9:16 vertical
  videos (YouTube Shorts, Instagram Reels, TikTok). Interviews the user on
  video style, topic/niche, target platform, and daily publish schedule, then
  creates a recurring scheduled automation that writes fresh scripts, renders
  1080x1920 MP4s with Remotion, archives each day into numbered episode folders
  (episodes/ep-001-YYYY-MM-DD/), and auto-uploads to YouTube via YouTube Data
  API v3 (OAuth 2.0 refresh token — zero browser needed) or Webhook. Use when
  the user asks to set up video automation, schedule daily Shorts/Reels, or
  auto-create and publish vertical videos.
---

# Shorts Video Automation (Interactive Setup + Headless Daily Auto-Pilot)

Local engine: `g:\video automation ai\shorts-engine`

This skill has two modes:
- **Mode 1 — Interactive Setup**: Ask the user step-by-step about video style,
  content/topic, publishing target, and daily schedule, then save a profile and
  register a recurring daily Antigravity scheduled automation.
- **Mode 2 — Unattended Episode Run**: Read a saved profile + episode history,
  write a fresh non-repeating script + captions + SEO metadata, render the 9:16
  MP4 into a numbered episode folder (`episodes/ep-XXX-YYYY-MM-DD/`), and
  auto-upload via **YouTube Data API v3** (zero browser) or **Webhook**.

---

## Mode 1: Interactive Setup (When User Starts Automation Setup)

Guide the user **one step at a time** (skip any step already answered):

### Step 1 — Ask Video Style
Use `ask_question` to ask what style of video they want:
- `Faceless Tips / Facts (Kinetic Text + Motion Graphics)`
- `Motivational / Quotes / Mindset`
- `Tech / AI / News Explainer`
- `Storytelling / Mini-Documentary`
- `Local Video/Image Clips + Voiceover`

### Step 2 — Ask Topic, Language & Branding
Ask the user:
- Niche/topic for the daily series (e.g., AI tools, tech facts, finance tips)
- Language (e.g., Bengali, English, Banglish), tone, target duration (15–45s),
  channel handle (`@yourchannel`), CTA text, and theme preset
  (`midnight`, `sunset`, `emerald`, `royal`, `minimal`).

### Step 3 — Ask Target Platform & Upload Method
Use `ask_question` to ask how videos should be published:
- `(Recommended) YouTube Shorts — 100% Unattended via YouTube Data API v3 (one-time OAuth refresh token, no browser needed)`
- `Multi-Platform Webhook (Postiz / n8n / Make — YouTube + Reels + TikTok)`
- `Local Episode Archive Only (Save numbered episodes without uploading)`

Also confirm default visibility (`public`, `unlisted`, or `private`).

### Step 4 — Ask Daily Schedule & Timezone
Use `ask_question` to confirm:
- Cadence: `Daily`, `Weekdays (Mon–Fri)`, `Weekly`, or `Custom cron`
- Exact publish time (e.g., `9:00 AM`, `6:00 PM`, `8:00 PM`, or custom)
- IANA timezone (e.g., `Asia/Dhaka`).

### Step 5 — Save Profile, Check Credentials & Create Scheduled Automation
1. Save the profile to `g:\video automation ai\shorts-engine\profiles\<profile-id>.json`
   (see [profile-schema.md](./references/profile-schema.md)).
2. If `publish.method === "youtube-api"`, check whether
   `g:\video automation ai\shorts-engine\.env` has `YOUTUBE_REFRESH_TOKEN`. If
   not, guide the user through the one-time 3-minute setup in
   [youtube-api-setup.md](./references/youtube-api-setup.md) (`npm run auth:youtube`).
3. Read the built-in `automation` skill
   (`C:\Users\tlibr\.gemini\antigravity\builtin\skills\automation\SKILL.md`) and
   create `C:\Users\tlibr\.gemini\config\sidecars\<sidecar-id>\sidecar.json`
   with `"builtin": "schedule"`, `"restart_policy": "always"`, and a
   self-contained prompt instructing the agent to run **Mode 2** for
   `profiles/<profile-id>.json`.
4. **Never enable the sidecar yourself.** Share the exact `display_name`, link
   `[Open Automations Dashboard](sidecar://dashboard)`, and offer a test run.

---

## Mode 2: Unattended Episode Run (Daily Schedule or On-Demand)

1. **Read Profile & Episode History**
   - Read `profiles/<profile-id>.json` and `episodes/index.json` (plus
     `profiles/<profile-id>.history.json` if present) so the new episode number
     and topic never repeat prior episodes.

2. **Generate Fresh Episode Script & SEO Metadata**
   - Pick a fresh topic aligned with `style`, `niche`, `language`, and `tone`.
   - Build 3–5 punchy scenes (Hook → Value Points → CTA) with `headline`,
     `body`, and word-highlighted `caption`.
   - Save the job JSON to `jobs/<profile-id>-latest.json` (following
     [job-schema.md](./references/job-schema.md)) and metadata JSON
     (`{ title, description, tags, privacyStatus }`) to
     `jobs/<profile-id>-latest.meta.json`.

3. **Render, Archive by Episode Number & Auto-Upload**
   Run the unified episode runner:
   ```powershell
   Set-Location "g:\video automation ai\shorts-engine"
   npm run episode -- --job jobs/<profile-id>-latest.json --meta jobs/<profile-id>-latest.meta.json --profile profiles/<profile-id>.json
   ```
   This single command automatically:
   - Creates the next numbered folder: `episodes/ep-XXX-YYYY-MM-DD/`
   - Saves `job.json`, renders `video.mp4` (1080×1920, 30fps, H.264), and writes `metadata.json`
   - Uploads headlessly via YouTube Data API v3 (or Webhook) using `.env`
   - Appends the episode record to `episodes/index.json` and `profiles/<profile-id>.history.json`

4. **Verify & Report**
   - Confirm `episodes/ep-XXX-YYYY-MM-DD/video.mp4` and `metadata.json` exist,
     and report the episode number, local video link, and YouTube Shorts URL.
