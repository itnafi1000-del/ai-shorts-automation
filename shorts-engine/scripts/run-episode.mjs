#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { uploadToYouTube } from "./upload-youtube.mjs";
import { uploadViaWebhook } from "./upload-webhook.mjs";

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
    } else if (!args.job) {
      args.job = token;
    }
  }
  return args;
}

function getNextEpisodeNumber(episodesRoot) {
  if (!fs.existsSync(episodesRoot)) {
    return 1;
  }
  const entries = fs.readdirSync(episodesRoot, { withFileTypes: true });
  let maxEp = 0;
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const match = /^ep-(\d+)/i.exec(entry.name);
    if (match) {
      maxEp = Math.max(maxEp, Number(match[1]));
    }
  }
  return maxEp + 1;
}

function formatDate(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function appendJsonArray(filePath, item) {
  let list = [];
  if (fs.existsSync(filePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
  }
  list.push(item);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(list, null, 2), "utf8");
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.job) {
    console.error(
      "Usage: npm run episode -- --job jobs/sample-short.json [--meta jobs/meta.json] [--profile profiles/daily.json] [--upload youtube|webhook|none]",
    );
    process.exit(1);
  }

  const jobPath = path.isAbsolute(args.job)
    ? args.job
    : path.resolve(ENGINE_ROOT, args.job);
  if (!fs.existsSync(jobPath)) {
    console.error(`[episode] Job file not found: ${jobPath}`);
    process.exit(1);
  }

  const jobData = JSON.parse(fs.readFileSync(jobPath, "utf8"));
  let profileData = null;
  let profileHistoryPath = null;
  if (args.profile) {
    const profilePath = path.isAbsolute(args.profile)
      ? args.profile
      : path.resolve(ENGINE_ROOT, args.profile);
    if (fs.existsSync(profilePath)) {
      profileData = JSON.parse(fs.readFileSync(profilePath, "utf8"));
      profileHistoryPath = profilePath.replace(/\.json$/i, ".history.json");
    }
  }

  let inputMeta = {};
  if (args.meta) {
    const metaPath = path.isAbsolute(args.meta)
      ? args.meta
      : path.resolve(ENGINE_ROOT, args.meta);
    if (fs.existsSync(metaPath)) {
      inputMeta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
    }
  }

  const episodesRoot = path.join(ENGINE_ROOT, "episodes");
  fs.mkdirSync(episodesRoot, { recursive: true });

  const episodeNumber = getNextEpisodeNumber(episodesRoot);
  const epPadded = String(episodeNumber).padStart(3, "0");
  const dateStr = formatDate();
  const folderName = `ep-${epPadded}-${dateStr}`;
  const episodeDir = path.join(episodesRoot, folderName);
  fs.mkdirSync(episodeDir, { recursive: true });

  const savedJobPath = path.join(episodeDir, "job.json");
  const videoOutPath = path.join(episodeDir, "video.mp4");
  const metadataPath = path.join(episodeDir, "metadata.json");

  fs.writeFileSync(savedJobPath, JSON.stringify(jobData, null, 2), "utf8");

  console.log(`\n========================================`);
  console.log(`  Episode #${epPadded} | ${folderName}`);
  console.log(`========================================`);

  const renderScript = path.join(__dirname, "render-short.mjs");
  const renderRes = spawnSync(
    process.execPath,
    [renderScript, "--job", savedJobPath, "--out", videoOutPath],
    { cwd: ENGINE_ROOT, stdio: "inherit" },
  );

  if (renderRes.status !== 0 || !fs.existsSync(videoOutPath)) {
    console.error(`[episode] Render failed for ${folderName}`);
    process.exit(renderRes.status || 1);
  }

  const defaultHashtags =
    profileData?.publish?.defaultHashtags || ["#Shorts", "#AI"];
  const rawTitle =
    args.title ||
    inputMeta.title ||
    `${jobData.title || "AI Short"} | Ep ${epPadded} #Shorts`;
  const rawDescription =
    args.description ||
    inputMeta.description ||
    `${jobData.title || "Automated Short"} — Episode ${epPadded}\n\n${defaultHashtags.join(" ")}`;
  const privacyStatus = (
    args.privacy ||
    inputMeta.privacyStatus ||
    profileData?.publish?.visibility ||
    "private"
  ).toLowerCase();

  const metadata = {
    episodeNumber,
    episodeId: `ep-${epPadded}`,
    date: dateStr,
    folder: episodeDir,
    videoPath: videoOutPath,
    title: rawTitle,
    description: rawDescription,
    tags: inputMeta.tags || defaultHashtags.map((h) => h.replace(/^#/, "")),
    categoryId: inputMeta.categoryId || "22",
    privacyStatus,
    uploadStatus: "rendered",
    createdAt: new Date().toISOString(),
  };

  const uploadMode = (
    args.upload ||
    profileData?.publish?.method ||
    "none"
  ).toLowerCase();

  if (uploadMode === "youtube" || uploadMode === "youtube-api") {
    const hasCreds =
      Boolean(process.env.YOUTUBE_CLIENT_ID) &&
      Boolean(process.env.YOUTUBE_CLIENT_SECRET) &&
      Boolean(process.env.YOUTUBE_REFRESH_TOKEN);

    if (!hasCreds) {
      metadata.uploadStatus = "rendered_pending_youtube_auth";
      console.log(
        "\n[episode] Video rendered and saved! Skipping YouTube upload because .env is not configured yet.",
      );
      console.log(
        "[episode] Run `npm run auth:youtube` once, then upload with:\n" +
          `  npm run upload:youtube -- --meta "${metadataPath}"\n`,
      );
    } else {
      const ytResult = await uploadToYouTube({
        videoPath: videoOutPath,
        title: metadata.title,
        description: metadata.description,
        tags: metadata.tags,
        categoryId: metadata.categoryId,
        privacyStatus: metadata.privacyStatus,
      });
      metadata.uploadStatus = "published";
      metadata.youtube = ytResult;
    }
  } else if (uploadMode === "webhook") {
    const whResult = await uploadViaWebhook({
      videoPath: videoOutPath,
      metadata,
    });
    metadata.uploadStatus = "webhook_delivered";
    metadata.webhook = whResult;
  }

  fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2), "utf8");

  const historyEntry = {
    episodeNumber,
    episodeId: metadata.episodeId,
    date: dateStr,
    title: metadata.title,
    videoPath: videoOutPath,
    uploadStatus: metadata.uploadStatus,
    videoUrl: metadata.youtube?.shortsUrl || null,
  };

  appendJsonArray(path.join(episodesRoot, "index.json"), historyEntry);
  if (profileHistoryPath) {
    appendJsonArray(profileHistoryPath, historyEntry);
  }

  console.log(`\n[episode] Saved Episode #${epPadded} -> ${episodeDir}`);
  console.log(`[episode] Status: ${metadata.uploadStatus}\n`);
}

main().catch((err) => {
  console.error(`[episode] Error: ${err.message}`);
  process.exit(1);
});
