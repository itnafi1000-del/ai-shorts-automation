# YouTube Shorts Upload via Internal Browser

Use this procedure when `publish.platform === "youtube-shorts"` after the MP4
has been rendered and verified on disk.

## Delegation to the `browser` Subagent

Invoke the `browser` subagent (`invoke_subagent` with `TypeName: "browser"`)
using a clear, complete prompt containing:
- **Absolute local MP4 path** (e.g., `G:\video automation ai\shorts-engine\out\<slug>.mp4`)
- **Video Title** (include `#Shorts`, max 100 chars)
- **Video Description** (summary + CTA + hashtags)
- **Visibility** (`Public`, `Unlisted`, or `Private` from the profile config)

## Steps the Browser Subagent Must Follow

1. Open `https://studio.youtube.com`.
2. **Check login status**:
   - If redirected to `accounts.google.com` or shown a login / 2FA / CAPTCHA
     screen, **pause immediately** and report `LOGIN_REQUIRED` so the user can
     sign in to their YouTube channel inside the browser tab.
3. Click the **Create** button (top-right) → **Upload videos**.
4. Upload the rendered `.mp4` file via the file input (`input[type="file"]`).
5. On the **Details** step:
   - Clear and enter the **Title**.
   - Clear and enter the **Description**.
   - Scroll to **Audience** and select **"No, it's not made for kids"**.
   - Click **Next**.
6. On **Video elements**, click **Next**.
7. On **Checks**, wait briefly if needed and click **Next**.
8. On **Visibility**:
   - Select the configured visibility radio button (`Public`, `Unlisted`, or
     `Private`).
   - Copy the YouTube video link shown in the dialog (e.g.
     `https://youtube.com/shorts/...` or `https://youtu.be/...`).
   - Click **Publish** (or **Save** for Private/Unlisted).
9. Wait until the **"Video published"** / **"Video saved"** confirmation dialog
   appears, then return the published status and video URL.
