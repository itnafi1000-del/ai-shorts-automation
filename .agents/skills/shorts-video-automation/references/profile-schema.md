# Automation Profile Schema

Profiles are stored in `g:\video automation ai\shorts-engine\profiles\<profile-id>.json`.

## Example Profile (`profiles/daily-ai-tips.json`)

```json
{
  "profileId": "daily-ai-tips",
  "displayName": "Daily AI Tips Shorts",
  "style": "Faceless Tips / Facts (Kinetic Text + Motion Graphics)",
  "niche": "Practical AI tools and productivity tips",
  "language": "Bengali",
  "tone": "Energetic, crisp, easy to understand",
  "targetDurationSec": 25,
  "voiceover": {
    "enabled": true,
    "voice": "bn-BD-PradeepNeural",
    "rate": "+4%"
  },
  "theme": {
    "preset": "midnight",
    "accentColor": "#38BDF8",
    "brandHandle": "@yourchannel",
    "showProgressBar": true
  },
  "transition": {
    "type": "fade",
    "durationSec": 0.35
  },
  "cta": {
    "text": "ফলো ও সাবস্ক্রাইব করুন",
    "subtext": "প্রতিদিন নতুন AI টিপস পেতে"
  },
  "publish": {
    "platform": "youtube-shorts",
    "method": "browser-bridge",
    "visibility": "unlisted",
    "defaultHashtags": ["#Shorts", "#AI", "#TechTips", "#BanglaTech"]
  },
  "schedule": {
    "cadence": "daily",
    "time": "20:00",
    "timezone": "Asia/Dhaka",
    "cron": "CRON_TZ=Asia/Dhaka 0 20 * * *"
  }
}
```

## Available Neural Voices (`edge-tts`)
- Bengali Male: `bn-BD-PradeepNeural`
- Bengali Female: `bn-BD-NabanitaNeural`
- English Male: `en-US-AndrewNeural`
- English Female: `en-US-AriaNeural`

## Episode Archive Structure

Each run automatically creates the next numbered episode folder:

```text
episodes/
├── index.json
└── ep-001-2026-12-09/
    ├── script.txt       # Full spoken narration script
    ├── voiceover.mp3    # Generated neural TTS audio
    ├── job.json         # Synced scene-by-scene Remotion props
    ├── video.mp4        # Rendered 1080x1920 30fps H.264 Short
    └── metadata.json    # SEO title, description, tags & YouTube URL
```
