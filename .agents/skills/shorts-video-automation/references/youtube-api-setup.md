# One-Time YouTube Data API v3 Setup (Zero Browser Forever After)

Scalable GitHub auto-posting pipelines use Google OAuth 2.0 **Refresh Tokens**
so daily uploads run 100% headlessly without ever opening Chrome again.

## 3-Minute One-Time Setup

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create (or select) a project.
2. Enable **YouTube Data API v3**:
   `APIs & Services` → `Library` → search **YouTube Data API v3** → **Enable**.
3. Configure **OAuth Consent Screen**:
   - Choose **External** → fill App Name & Email → Save.
   - Add scope: `https://www.googleapis.com/auth/youtube.upload`.
   - **Important:** Publish the app to **In Production** (under Audience / Publishing status) so Google does not expire your refresh token every 7 days.
4. Create OAuth Credentials:
   - `APIs & Services` → `Credentials` → `+ Create Credentials` → **OAuth client ID**.
   - Application type: **Desktop app**.
   - Download the JSON file and save it as:
     `g:\video automation ai\shorts-engine\client_secret.json`
5. Run the one-time local auth command:
   ```powershell
   Set-Location "g:\video automation ai\shorts-engine"
   npm run auth:youtube
   ```
   Sign in once in the opened browser tab and approve upload access. The script
   automatically writes `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, and
   `YOUTUBE_REFRESH_TOKEN` to `shorts-engine/.env`.

## Daily Quota
- Free default quota: **10,000 units/day**.
- Each `videos.insert` upload costs **~1,600 units** (~6 Shorts/day for free).

## GitHub Actions (Optional Cloud Scheduling)
Add these 3 values from `.env` to your GitHub repository under
`Settings → Secrets and variables → Actions`:
- `YOUTUBE_CLIENT_ID`
- `YOUTUBE_CLIENT_SECRET`
- `YOUTUBE_REFRESH_TOKEN`
