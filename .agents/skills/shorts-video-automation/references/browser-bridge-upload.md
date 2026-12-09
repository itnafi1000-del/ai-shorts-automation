# Upload & Publish Video via `browser-bridge` MCP

Use this workflow when `publish.method === "browser-bridge"` after rendering the
final episode `.mp4` (e.g., `episodes/ep-XXX-YYYY-MM-DD/video.mp4`).

Powered by **[Universal AI Browser Bridge](https://github.com/itnafi1000-del/universal-ai-browser-bridge)**
(`browser-bridge` MCP server), which controls the user's already logged-in browser.

## Step-by-Step Procedure

1. **Verify Browser Connection:**
   - Call `browser-bridge:browser_status` to confirm `connected: true`.
   - If disconnected, ask the user to open their browser and ensure the
     **Universal AI Browser Bridge** extension is ON.

2. **Open YouTube Studio:**
   - Call `browser-bridge:list_tabs` to check if `studio.youtube.com` is already open.
   - If open, call `browser-bridge:switch_tab` to focus it; otherwise call
     `browser-bridge:open_tab` with `url: "https://studio.youtube.com"`.

3. **Open the Upload Dialog:**
   - Call `browser-bridge:click_element` with `text: "Create"`, then click
     `"Upload videos"`.
   - Wait for the upload modal (`browser-bridge:wait_for_selector` on
     `input[type="file"]`).

4. **Select the Video File:**
   - Pause and ask the user to select the rendered video file (provide the exact
     local file path, e.g.,
     `G:\video automation ai\shorts-engine\episodes\ep-XXX-YYYY-MM-DD\video.mp4`)
     in the browser file picker, OR use the `upload_file` tool if available.
   - Wait until the Details screen loads (`browser-bridge:wait_for_selector` for
     the Title input).

5. **Fill Metadata Automatically:**
   - Use `browser-bridge:get_page_content` to get the exact selectors for the
     **Title** and **Description** fields.
   - Use `browser-bridge:type_text` to fill in the SEO-optimized **Title**
     (≤100 chars, include `#Shorts`), **Description**, and relevant **#hashtags**
     from `episodes/ep-XXX-YYYY-MM-DD/metadata.json`.
   - Select **"No, it's not made for kids"** using `browser-bridge:click_element`.
   - Click **Next** through *Video elements* and *Checks* to reach the
     **Visibility** step.

6. **Set Visibility & Confirm Before Publishing:**
   - Select **Public**, **Unlisted**, or **Schedule** according to the user's
     preference (default to **Unlisted** or **Private** if unspecified).
   - Take a final verification screenshot with `browser-bridge:take_screenshot`
     before clicking **Save / Publish**.
   - Return the published/draft YouTube video URL to the user and update
     `episodes/ep-XXX-YYYY-MM-DD/metadata.json` + `episodes/index.json` with
     `uploadStatus: "published"` and the video URL.
