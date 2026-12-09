<div align="center">

# 🎬 AI Shorts Automation Engine

**Zero-Touch 9:16 Vertical Video Rendering, Episode Archiving & Headless YouTube Shorts Auto-Publishing**

[![Remotion](https://img.shields.io/badge/Remotion-4.0-0B84F3?style=for-the-badge&logo=react&logoColor=white)](https://www.remotion.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![YouTube Data API v3](https://img.shields.io/badge/YouTube%20API-v3-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://developers.google.com/youtube/v3)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Antigravity Skill](https://img.shields.io/badge/Antigravity-Skill%20Included-7C3AED?style=for-the-badge)](#antigravity-agent-skill)

Turn a JSON script, AI-generated outline, or folder of local clips into a crisp **1080×1920 (9:16)** MP4 with kinetic captions, smooth transitions, numbered episode folders, and **100% unattended YouTube Shorts uploads** — no browser popups, no manual editing.

</div>

---

## ✨ Key Features

- **🎨 Programmatic 9:16 Shorts Engine (Remotion + TypeScript + Zod)**
  - Multi-scene timeline with `fade` and `slide` transitions (`@remotion/transitions`).
  - Supports **both** kinetic typography motion-graphics **and** local/remote video & image clips with smooth **Ken Burns** motion (`zoom-in`, `zoom-out`, `pan-left`, `pan-right`).
  - Word-highlighted **kinetic captions** positioned in the Shorts/Reels/TikTok safe zone.
  - Top progress bar, brand watermark (`@handle`), CTA outro pill, voiceover track, and auto-fading background music.
  - Built-in **Bengali + English** typography support and 5 color theme presets (`midnight`, `sunset`, `emerald`, `royal`, `minimal`).
- **🎙️ Built-in Neural AI Voiceover (`edge-tts`) + Auto Timing Sync**
  - Automatically generates crisp Bengali (`bn-BD-PradeepNeural`, `bn-BD-NabanitaNeural`) or English (`en-US-AndrewNeural`, `en-US-AriaNeural`) neural voiceovers (`voiceover.mp3`) with zero paid API keys.
  - Measures exact audio duration and auto-scales scene timings so narration and visuals stay perfectly synced.
- **🗂️ Automatic Numbered Episode Archiving**
  - Every run automatically increments the episode counter and creates an organized archive folder:
    ```text
    shorts-engine/episodes/
    ├── index.json
    ├── ep-001-2026-12-09/
    │   ├── script.txt      # Spoken narration script
    │   ├── voiceover.mp3   # Neural TTS voiceover audio
    │   ├── job.json        # Auto-synced scene script & props
    │   ├── video.mp4       # Rendered 1080x1920 30fps H.264 Short
    │   └── metadata.json   # SEO title, description, tags & YouTube URL
    └── ep-002-2026-12-10/
        └── ...
    ```
- **🚀 3 Flexible Auto-Publishing Methods**
  - **Universal AI Browser Bridge MCP (`browser-bridge`)**: Integrates directly with **[universal-ai-browser-bridge](https://github.com/itnafi1000-del/universal-ai-browser-bridge)** to control your already logged-in YouTube Studio tab — fills Title, Description, `#hashtags`, Audience, Visibility, and captures a verification screenshot with zero Google Cloud setup.
  - **YouTube Data API v3 (`youtube-api`)**: 100% headless OAuth 2.0 Refresh Token uploader (`npm run auth:youtube` once, zero browser forever after).
  - **Multi-Platform Webhook (`webhook`)**: Connect **Postiz / n8n / Make** to cross-post to **YouTube Shorts + Instagram Reels + TikTok**.
- **🤖 Built-in Antigravity Agent Skill**
  - Ships with `.agents/skills/shorts-video-automation/` — an interactive onboarding + daily auto-pilot skill that interviews the user on style, niche, platform, and schedule, then generates non-repeating daily episodes automatically.

---

## 🏗️ Architecture

```mermaid
flowchart LR
    A["1. Scheduled Trigger<br/>& Profile History"] --> B["2. AI Script &<br/>SEO Metadata"]
    B --> C["3. Neural Voiceover<br/>(edge-tts .mp3)"]
    C --> D["4. Remotion 9:16 Edit<br/>& Episode Archive"]
    D --> E{"5. Auto-Publish"}
    E -->|browser-bridge MCP| I["YouTube Studio<br/>(Universal AI Browser Bridge)"]
    E -->|YouTube API v3| F["YouTube Shorts<br/>(OAuth Refresh Token)"]
    E -->|Webhook| G["Postiz / n8n / Make<br/>(Reels / TikTok / Shorts)"]
    E -->|Local| H["Saved Locally"]
```

---

## ⚡ Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/itnafi1000-del/ai-shorts-automation.git
cd ai-shorts-automation/shorts-engine
npm install
```

### 2. Render Your First Numbered Episode (Local Test)

```bash
npm run episode -- --job jobs/sample-short.json --upload none
```

This creates `episodes/ep-001-YYYY-MM-DD/` containing `video.mp4`, `job.json`, and `metadata.json`.

### 3. Preview & Edit Live in Remotion Studio

```bash
npm run dev
```

---

## 🌐 Publishing via Universal AI Browser Bridge MCP (No Google Cloud Needed)

Prefer publishing directly through your already logged-in Chrome YouTube Studio session without setting up Google Cloud OAuth? Install **[Universal AI Browser Bridge](https://github.com/itnafi1000-del/universal-ai-browser-bridge)** and enable the `browser-bridge` MCP server:

1. Toggle the **Universal AI Browser Bridge** Chrome extension **ON**.
2. Set `"method": "browser-bridge"` in your channel profile (`profiles/<id>.json`).
3. When the episode finishes rendering, the agent automatically verifies `browser-bridge:browser_status`, opens/focuses `studio.youtube.com`, launches the upload modal, fills SEO Title + Description + `#hashtags`, selects **"No, it's not made for kids"**, advances to Visibility, takes a final verification screenshot via `browser-bridge:take_screenshot`, and returns your YouTube URL.

See [`.agents/skills/shorts-video-automation/references/browser-bridge-upload.md`](.agents/skills/shorts-video-automation/references/browser-bridge-upload.md) for the complete MCP step-by-step flow.

---

## 🔐 One-Time YouTube Data API v3 Setup (3 Minutes)

To enable **100% unattended daily YouTube Shorts uploads** without ever opening a browser again:

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create a project.
2. Enable **YouTube Data API v3** (`APIs & Services → Library`).
3. Configure **OAuth Consent Screen**:
   - Select **External**, add scope `https://www.googleapis.com/auth/youtube.upload`.
   - **Important:** Switch publishing status to **In Production** so your refresh token does not expire every 7 days.
4. Go to **Credentials → Create OAuth client ID → Desktop app**, download the JSON, and save it as:
   ```text
   shorts-engine/client_secret.json
   ```
5. Run the one-time authorization script:
   ```bash
   npm run auth:youtube
   ```
   Approve access once in your browser — `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, and `YOUTUBE_REFRESH_TOKEN` are automatically saved to `shorts-engine/.env`.

6. Run a full render + YouTube upload in one command:
   ```bash
   npm run episode -- --job jobs/sample-short.json --profile profiles/sample-daily-shorts.json --upload youtube
   ```

> **Free Quota:** Google provides **10,000 units/day** for free. Each Short upload uses ~1,600 units (~6 Shorts/day at \$0 cost).

---

## 🧰 CLI Commands

Run all commands from inside `shorts-engine/`:

| Command | Description |
| :--- | :--- |
| `npm run episode -- --job jobs/sample-short.json --upload youtube` | Render next numbered episode (`ep-XXX-YYYY-MM-DD/`), archive metadata, and upload to YouTube |
| `npm run render:short -- --job jobs/sample-short.json` | Render a single Short to `out/<name>.mp4` |
| `npm run render:short -- --job jobs/sample-short.json --frames 15,110,210` | Fast visual QA — export key frames as PNG |
| `npm run render:batch` | Batch render every `.json` file in `jobs/` |
| `npm run auth:youtube` | One-time OAuth 2.0 flow to save YouTube refresh token into `.env` |
| `npm run upload:youtube -- --meta episodes/ep-001-.../metadata.json` | Upload an already-rendered episode to YouTube |
| `npm run dev` | Launch interactive Remotion Studio |
| `npm run lint` | Run ESLint + TypeScript type checks |

---

## ⏰ Daily Scheduling (GitHub Actions or Antigravity Cron)

### Option A: GitHub Actions (Included Template)
Copy [`templates/daily-shorts.yml`](templates/daily-shorts.yml) to `.github/workflows/daily-shorts.yml` and add `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, and `YOUTUBE_REFRESH_TOKEN` to your repository under **Settings → Secrets and variables → Actions**. It runs daily on a cron schedule and also supports manual dispatch.

### Option B: Antigravity Agent Skill
This repository ships with the full **`shorts-video-automation`** skill under [`.agents/skills/shorts-video-automation/SKILL.md`](.agents/skills/shorts-video-automation/SKILL.md). Open this repo in Antigravity and ask:

> *"Set up my daily YouTube Shorts automation"*

The agent will interactively ask your **video style**, **topic/niche**, **target platform**, and **daily publish time**, save your profile, and register a recurring scheduled automation that writes fresh non-repeating scripts, renders numbered episodes, and publishes automatically.

---

## 📁 Project Structure

```text
.
├── .agents/skills/shorts-video-automation/   # Portable Antigravity Agent Skill
├── templates/daily-shorts.yml                # GitHub Actions daily cron template
├── shorts-engine/
│   ├── src/
│   │   ├── schema.ts                         # Zod job schema & 5 theme presets
│   │   ├── ShortsVideo.tsx                   # Main 9:16 composition + transitions + audio
│   │   ├── Root.tsx                          # Remotion root registration
│   │   └── components/
│   │       ├── ShortsScene.tsx               # Animated badge, headline, body, CTA
│   │       ├── SceneMedia.tsx                # Video/image Ken Burns + gradient backgrounds
│   │       └── KineticCaption.tsx            # Word-highlighted Shorts captions
│   ├── scripts/
│   │   ├── run-episode.mjs                   # Numbered episode archive + render + upload
│   │   ├── render-short.mjs                  # Single MP4 / frame renderer + asset staging
│   │   ├── render-batch.mjs                  # Batch job renderer
│   │   ├── auth-youtube.mjs                  # One-time OAuth 2.0 refresh token helper
│   │   ├── upload-youtube.mjs                # Headless YouTube Data API v3 uploader
│   │   └── upload-webhook.mjs                # Webhook uploader (Postiz / n8n / Make)
│   ├── jobs/                                 # Sample & generated scene job JSONs
│   ├── profiles/                             # Channel profiles & publish history
│   ├── episodes/                             # Auto-numbered episode folders (ep-001...)
│   └── .env.example                          # Environment variables template
└── README.md
```

---

## 🛡️ Security

- `.env`, `client_secret.json`, and rendered `.mp4` files are excluded via `.gitignore`.
- Never commit OAuth tokens or Google Cloud client secrets to version control.

---

## 📄 License

MIT — feel free to fork, customize templates, and scale your own automated Shorts channels!
