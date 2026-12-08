#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { google } from "googleapis";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENGINE_ROOT = path.resolve(__dirname, "..");

dotenv.config({ path: path.join(ENGINE_ROOT, ".env") });

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const eq = token.indexOf("=");
      if (eq !== -1) {
        args[token.slice(2, eq)] = token.slice(eq + 1);
      } else {
        const key = token.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith("--")) {
          args[key] = next;
          i++;
        } else {
          args[key] = true;
        }
      }
    }
  }
  return args;
}

export async function uploadToYouTube({
  videoPath,
  title,
  description = "",
  tags = ["Shorts", "AI"],
  categoryId = "22",
  privacyStatus = "private",
  publishAt,
}) {
  const clientId = process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
  const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "Missing YouTube OAuth credentials in .env (YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN). Run `npm run auth:youtube` once first.",
    );
  }

  if (!fs.existsSync(videoPath)) {
    throw new Error(`Video file not found: ${videoPath}`);
  }

  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
  oauth2Client.setCredentials({ refresh_token: refreshToken });

  const youtube = google.youtube({ version: "v3", auth: oauth2Client });

  const safeTitle = String(title || "Automated Short #Shorts").slice(0, 100);
  const finalTitle = /#shorts/i.test(safeTitle)
    ? safeTitle
    : `${safeTitle.slice(0, 92)} #Shorts`;

  const statusBody = {
    privacyStatus: publishAt ? "private" : privacyStatus,
    selfDeclaredMadeForKids: false,
  };
  if (publishAt) {
    statusBody.publishAt = publishAt;
  }

  console.log(`[upload:youtube] Uploading "${finalTitle}" (${statusBody.privacyStatus})...`);

  const response = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: {
        title: finalTitle,
        description,
        tags,
        categoryId: String(categoryId),
      },
      status: statusBody,
    },
    media: {
      body: fs.createReadStream(videoPath),
    },
  });

  const videoId = response.data.id;
  const result = {
    videoId,
    shortsUrl: `https://youtube.com/shorts/${videoId}`,
    watchUrl: `https://youtu.be/${videoId}`,
    privacyStatus: statusBody.privacyStatus,
    uploadedAt: new Date().toISOString(),
  };

  console.log(`[upload:youtube] Upload complete!`);
  console.log(`  Shorts URL: ${result.shortsUrl}`);
  return result;
}

async function cli() {
  const args = parseArgs(process.argv.slice(2));
  let meta = {};
  let metaPath = null;

  if (args.meta) {
    metaPath = path.isAbsolute(args.meta)
      ? args.meta
      : path.resolve(ENGINE_ROOT, args.meta);
    meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  }

  const videoArg = args.video || meta.videoPath || meta.mp4Path;
  if (!videoArg) {
    console.error(
      "Usage: npm run upload:youtube -- --video episodes/ep-001/video.mp4 --meta episodes/ep-001/metadata.json",
    );
    process.exit(1);
  }

  const videoPath = path.isAbsolute(videoArg)
    ? videoArg
    : path.resolve(ENGINE_ROOT, videoArg);

  const result = await uploadToYouTube({
    videoPath,
    title: args.title || meta.title,
    description: args.description || meta.description || "",
    tags: args.tags
      ? args.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : meta.tags || ["Shorts"],
    categoryId: args.category || meta.categoryId || "22",
    privacyStatus: args.privacy || meta.privacyStatus || "private",
    publishAt: args.publishAt || meta.publishAt,
  });

  if (metaPath) {
    const updated = {
      ...meta,
      uploadStatus: "published",
      youtube: result,
    };
    fs.writeFileSync(metaPath, JSON.stringify(updated, null, 2), "utf8");
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  cli().catch((err) => {
    console.error(`[upload:youtube] Failed: ${err.message}`);
    process.exit(1);
  });
}
