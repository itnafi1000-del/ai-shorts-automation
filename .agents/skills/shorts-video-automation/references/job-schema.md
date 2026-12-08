# Shorts Job JSON Schema

Each video is defined by a JSON file passed to `npm run render:short -- --job <file.json>`.

## Top-Level Fields

| Field        | Type     | Default | Description |
| :----------- | :------- | :------ | :---------- |
| `title`      | string   | `"AI Shorts Automation"` | Job title |
| `fps`        | integer  | `30`    | Frames per second (24–60) |
| `width`      | integer  | `1080`  | Output width in pixels |
| `height`     | integer  | `1920`  | Output height in pixels (9:16) |
| `theme`      | object   | midnight preset | Visual styling & watermark |
| `audio`      | object   | none    | Optional voiceover and background music |
| `transition` | object   | fade (0.35s) | Transition between scenes |
| `cta`        | object   | none    | Call-to-action pill shown on the final scene |
| `scenes`     | array    | required (min 1) | Ordered list of scenes |

### `theme`
- `preset`: `"midnight" | "sunset" | "emerald" | "royal" | "minimal"`
- `accentColor`: optional hex color override (e.g. `"#38BDF8"`)
- `textColor`: default `"#FFFFFF"`
- `fontFamily`: CSS font stack (defaults to Bengali + English sans-serif)
- `showProgressBar`: boolean (default `true`)
- `brandHandle`: optional top-left watermark (e.g. `"@yourchannel"`)

### `audio`
- `voiceoverSrc`: local path, `public/` relative path, or URL
- `voiceoverVolume`: number `0–2` (default `1`)
- `musicSrc`: local path, `public/` relative path, or URL (loops + auto fades out)
- `musicVolume`: number `0–1` (default `0.22`)

### `transition`
- `type`: `"fade" | "slide" | "none"`
- `durationSec`: number `0–1.5` (default `0.35`)

### `cta`
- `text`: bold button label (required if `cta` is set)
- `subtext`: smaller supporting line (optional)

### `scenes[]`
- `id`: optional scene identifier
- `durationSec`: scene length in seconds (`0.8–60`, default `3.5`)
- `badge`: optional uppercase pill label (e.g. `"TIP 01"`, `"HOOK"`)
- `headline`: optional large bold headline (supports `\n` line breaks)
- `body`: optional supporting paragraph
- `caption`: optional kinetic word-highlighted subtitle in the lower safe zone
- `layout`: `"center" | "top-headline" | "bottom-caption"` (default `"center"`)
- `backgroundGradient`: optional `[startHex, endHex]` tuple for gradient scenes
- `media`: optional background image or video clip:
  - `type`: `"video" | "image"`
  - `src`: local path, `public/` relative path, or URL
  - `trimStartSec`: start offset in seconds for video clips (default `0`)
  - `muted`: boolean (default `true`)
  - `volume`: number `0–2` (default `1`)
  - `kenBurns`: `"zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "none"` (default `"zoom-in"`)
  - `overlayOpacity`: dark gradient scrim `0–0.9` (default `0.45`)

## Example: Local Video/Image Clips + Voiceover

```json
{
  "title": "Top 3 AI Tools",
  "fps": 30,
  "width": 1080,
  "height": 1920,
  "theme": {
    "preset": "royal",
    "brandHandle": "@mychannel",
    "showProgressBar": true
  },
  "audio": {
    "voiceoverSrc": "C:/media/voiceover.mp3",
    "musicSrc": "C:/media/bg-beat.mp3",
    "musicVolume": 0.16
  },
  "transition": {
    "type": "slide",
    "durationSec": 0.3
  },
  "cta": {
    "text": "Follow for Part 2!",
    "subtext": "Save this video for later"
  },
  "scenes": [
    {
      "id": "hook",
      "durationSec": 3.5,
      "badge": "AI TOOLS",
      "headline": "3 Free AI Tools\nYou Need Today",
      "caption": "These three AI tools will save you hours every week",
      "layout": "top-headline",
      "media": {
        "type": "video",
        "src": "C:/media/clip1.mp4",
        "trimStartSec": 2,
        "muted": true,
        "kenBurns": "zoom-in"
      }
    },
    {
      "id": "tool-1",
      "durationSec": 4.0,
      "badge": "TOOL #1",
      "headline": "Auto Video Editing",
      "caption": "Turn any script or folder of clips into a finished Short",
      "layout": "center",
      "media": {
        "type": "image",
        "src": "C:/media/screenshot1.png",
        "kenBurns": "pan-left",
        "overlayOpacity": 0.5
      }
    }
  ]
}
```
