#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENGINE_ROOT = path.resolve(__dirname, "..");

dotenv.config({ path: path.join(ENGINE_ROOT, ".env") });

export async function uploadViaWebhook({ videoPath, metadata, webhookUrl, apiKey }) {
  const targetUrl = webhookUrl || process.env.WEBHOOK_URL;
  if (!targetUrl) {
    throw new Error("Missing WEBHOOK_URL in .env or --url argument.");
  }
  if (!fs.existsSync(videoPath)) {
    throw new Error(`Video file not found: ${videoPath}`);
  }

  const headers = { "Content-Type": "application/json" };
  const key = apiKey || process.env.WEBHOOK_API_KEY;
  if (key) {
    headers.Authorization = `Bearer ${key}`;
  }

  const payload = {
    event: "shorts.episode.ready",
    videoPath,
    metadata,
    sentAt: new Date().toISOString(),
  };

  console.log(`[upload:webhook] POST ${targetUrl}`);
  const res = await fetch(targetUrl, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Webhook failed (${res.status}): ${text.slice(0, 300)}`);
  }

  const body = await res.text();
  console.log("[upload:webhook] Webhook delivered successfully.");
  return { status: res.status, response: body, deliveredAt: new Date().toISOString() };
}
