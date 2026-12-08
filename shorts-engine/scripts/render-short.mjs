#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENGINE_ROOT = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const eqIdx = token.indexOf("=");
      if (eqIdx !== -1) {
        args[token.slice(2, eqIdx)] = token.slice(eqIdx + 1);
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

function isRemoteUrl(src) {
  return /^https?:\/\//i.test(src) || src.startsWith("data:");
}

function stageAsset(src, jobSlug, jobDir) {
  if (!src || isRemoteUrl(src)) {
    return src;
  }

  const publicDir = path.join(ENGINE_ROOT, "public");
  const normalized = src.replace(/^\/+/, "").replace(/^public[\\/]/i, "");
  const inPublic = path.join(publicDir, normalized);
  if (fs.existsSync(inPublic)) {
    return normalized.replace(/\\/g, "/");
  }

  const candidatePaths = [
    path.isAbsolute(src) ? src : path.resolve(jobDir, src),
    path.resolve(ENGINE_ROOT, src),
  ];

  const found = candidatePaths.find((p) => fs.existsSync(p));
  if (!found) {
    throw new Error(
      `Asset not found: "${src}". Place it in public/ or pass a valid local path or HTTP URL.`,
    );
  }

  const stagedDir = path.join(publicDir, "staged", jobSlug);
  fs.mkdirSync(stagedDir, { recursive: true });
  const baseName = path.basename(found);
  const destPath = path.join(stagedDir, baseName);
  fs.copyFileSync(found, destPath);

  return path.posix.join("staged", jobSlug, baseName);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.job) {
    console.error(
      "Usage: npm run render:short -- --job jobs/sample-short.json [--out out/video.mp4] [--frames 0,45,90]",
    );
    process.exit(1);
  }

  const jobPath = path.isAbsolute(args.job)
    ? args.job
    : path.resolve(ENGINE_ROOT, args.job);

  if (!fs.existsSync(jobPath)) {
    console.error(`Job file not found: ${jobPath}`);
    process.exit(1);
  }

  const jobDir = path.dirname(jobPath);
  const jobSlug = path
    .basename(jobPath, path.extname(jobPath))
    .replace(/[^a-zA-Z0-9_-]/g, "-");

  const raw = fs.readFileSync(jobPath, "utf8");
  const job = JSON.parse(raw);

  if (!Array.isArray(job.scenes) || job.scenes.length === 0) {
    console.error("Invalid job JSON: 'scenes' must be a non-empty array.");
    process.exit(1);
  }

  // Stage any external local media/audio assets into public/staged/<jobSlug>/
  const resolvedJob = structuredClone(job);
  for (const scene of resolvedJob.scenes) {
    if (scene.media?.src) {
      scene.media.src = stageAsset(scene.media.src, jobSlug, jobDir);
    }
  }
  if (resolvedJob.audio?.voiceoverSrc) {
    resolvedJob.audio.voiceoverSrc = stageAsset(
      resolvedJob.audio.voiceoverSrc,
      jobSlug,
      jobDir,
    );
  }
  if (resolvedJob.audio?.musicSrc) {
    resolvedJob.audio.musicSrc = stageAsset(
      resolvedJob.audio.musicSrc,
      jobSlug,
      jobDir,
    );
  }

  const tmpDir = path.join(ENGINE_ROOT, ".tmp");
  fs.mkdirSync(tmpDir, { recursive: true });
  const resolvedPropsPath = path.join(tmpDir, `${jobSlug}.resolved.json`);
  fs.writeFileSync(
    resolvedPropsPath,
    JSON.stringify(resolvedJob, null, 2),
    "utf8",
  );

  const outDir = path.join(ENGINE_ROOT, "out");
  fs.mkdirSync(outDir, { recursive: true });

  const isFramesMode = Boolean(args.frames);
  const outPath = args.out
    ? path.isAbsolute(args.out)
      ? args.out
      : path.resolve(ENGINE_ROOT, args.out)
    : isFramesMode
      ? path.join(outDir, `${jobSlug}-frames`)
      : path.join(outDir, `${jobSlug}.mp4`);

  const remotionCliPath = path.join(
    ENGINE_ROOT,
    "node_modules",
    "@remotion",
    "cli",
    "remotion-cli.js",
  );
  const remotionArgs = [
    remotionCliPath,
    "render",
    "ShortsVideo",
    outPath,
    `--props=${resolvedPropsPath}`,
  ];

  if (isFramesMode) {
    remotionArgs.push(`--frames=${args.frames}`, "--image-format=png");
  }

  console.log(`\n[shorts-engine] Rendering "${jobSlug}" -> ${outPath}`);
  const result = spawnSync(process.execPath, remotionArgs, {
    cwd: ENGINE_ROOT,
    stdio: "inherit",
    shell: false,
  });

  if (result.status !== 0) {
    console.error(`[shorts-engine] Render failed with exit code ${result.status}`);
    process.exit(result.status ?? 1);
  }

  console.log(`\n[shorts-engine] Done! Output saved to: ${outPath}`);
}

main();
