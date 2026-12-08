#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENGINE_ROOT = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const args = { dir: "jobs" };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--dir=")) {
      args.dir = token.slice(6);
    } else if (token === "--dir" && argv[i + 1]) {
      args.dir = argv[++i];
    }
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const jobsDir = path.isAbsolute(args.dir)
    ? args.dir
    : path.resolve(ENGINE_ROOT, args.dir);

  if (!fs.existsSync(jobsDir)) {
    console.error(`Jobs directory not found: ${jobsDir}`);
    process.exit(1);
  }

  const jobFiles = fs
    .readdirSync(jobsDir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => path.join(jobsDir, f));

  if (jobFiles.length === 0) {
    console.log(`No .json job files found in ${jobsDir}`);
    process.exit(0);
  }

  console.log(`[shorts-engine] Batch rendering ${jobFiles.length} job(s)...`);
  const renderScript = path.join(__dirname, "render-short.mjs");
  const results = [];

  for (const jobFile of jobFiles) {
    const start = Date.now();
    const res = spawnSync(process.execPath, [renderScript, "--job", jobFile], {
      cwd: ENGINE_ROOT,
      stdio: "inherit",
    });
    const elapsedSec = ((Date.now() - start) / 1000).toFixed(1);
    results.push({
      file: path.basename(jobFile),
      ok: res.status === 0,
      elapsedSec,
    });
  }

  console.log("\n=== Batch Render Summary ===");
  for (const r of results) {
    console.log(
      `${r.ok ? "PASS" : "FAIL"} | ${r.file} (${r.elapsedSec}s)`,
    );
  }

  if (results.some((r) => !r.ok)) {
    process.exit(1);
  }
}

main();
