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

## History File (`profiles/<profile-id>.history.json`)

An array of objects appended after each run so topics are never repeated:

```json
[
  {
    "date": "2026-12-08",
    "topic": "3 AI shortcuts to save 2 hours a day",
    "title": "দিনে ২ ঘণ্টা বাঁচাবে এই ৩টি AI শর্টকাট! #Shorts",
    "mp4Path": "G:\\video automation ai\\shorts-engine\\out\\daily-ai-tips-2026-12-08.mp4",
    "videoUrl": "https://youtube.com/shorts/example",
    "status": "published"
  }
]
```
