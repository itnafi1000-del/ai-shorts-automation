#!/usr/bin/env node
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { exec } from "node:child_process";
import { fileURLToPath } from "node:url";
import { google } from "googleapis";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENGINE_ROOT = path.resolve(__dirname, "..");

const SCOPES = ["https://www.googleapis.com/auth/youtube.upload"];
const DEFAULT_PORT = 3489;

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

function upsertEnvFile(envPath, updates) {
  let content = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
  for (const [key, value] of Object.entries(updates)) {
    const line = `${key}=${value}`;
    const regex = new RegExp(`^${key}=.*$`, "m");
    if (regex.test(content)) {
      content = content.replace(regex, line);
    } else {
      content = content.trimEnd() ? `${content.trimEnd()}\n${line}\n` : `${line}\n`;
    }
  }
  fs.writeFileSync(envPath, content, "utf8");
}

function openBrowser(url) {
  const cmd =
    process.platform === "win32"
      ? `start "" "${url}"`
      : process.platform === "darwin"
        ? `open "${url}"`
        : `xdg-open "${url}"`;
  exec(cmd);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const secretPath = args.secret
    ? path.resolve(args.secret)
    : path.join(ENGINE_ROOT, "client_secret.json");

  if (!fs.existsSync(secretPath)) {
    console.error(`\n[auth:youtube] client_secret.json not found at:\n  ${secretPath}\n`);
    console.error("Quick 3-minute setup:");
    console.error("  1. Open https://console.cloud.google.com/apis/library/youtube.googleapis.com");
    console.error("  2. Enable 'YouTube Data API v3'");
    console.error("  3. OAuth Consent Screen -> External -> Publish to Production (prevents 7-day token expiry)");
    console.error("  4. Credentials -> Create OAuth client ID -> Application type: Desktop app");
    console.error(`  5. Download JSON and save it as: ${path.join(ENGINE_ROOT, "client_secret.json")}`);
    console.error("  6. Re-run: npm run auth:youtube\n");
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(secretPath, "utf8"));
  const creds = raw.installed || raw.web;
  if (!creds?.client_id || !creds?.client_secret) {
    console.error("[auth:youtube] Invalid client_secret.json format (missing client_id/client_secret).");
    process.exit(1);
  }

  const port = Number(args.port || DEFAULT_PORT);
  const redirectUri = `http://localhost:${port}/oauth2callback`;

  const oauth2Client = new google.auth.OAuth2(
    creds.client_id,
    creds.client_secret,
    redirectUri,
  );

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
  });

  console.log("\n[auth:youtube] Opening Google OAuth consent screen in your browser...");
  console.log("If it does not open automatically, visit:\n");
  console.log(`  ${authUrl}\n`);

  const server = http.createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url, `http://localhost:${port}`);
      if (reqUrl.pathname !== "/oauth2callback") {
        res.writeHead(404);
        res.end("Not found");
        return;
      }

      const code = reqUrl.searchParams.get("code");
      const error = reqUrl.searchParams.get("error");

      if (error) {
        res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        res.end(`<h2>Authorization failed: ${error}</h2>`);
        server.close();
        process.exit(1);
      }

      if (!code) {
        res.writeHead(400, { "Content-Type": "text/plain" });
        res.end("Missing authorization code.");
        return;
      }

      const { tokens } = await oauth2Client.getToken(code);
      if (!tokens.refresh_token) {
        res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        res.end(
          "<h2>No refresh_token returned.</h2><p>Revoke app access at myaccount.google.com/permissions and retry.</p>",
        );
        console.error(
          "[auth:youtube] Google did not return a refresh_token. Revoke previous access and retry.",
        );
        server.close();
        process.exit(1);
      }

      const envPath = path.join(ENGINE_ROOT, ".env");
      upsertEnvFile(envPath, {
        YOUTUBE_CLIENT_ID: creds.client_id,
        YOUTUBE_CLIENT_SECRET: creds.client_secret,
        YOUTUBE_REFRESH_TOKEN: tokens.refresh_token,
      });

      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(
        "<h2>YouTube Auto-Upload Authorized!</h2><p>Refresh token saved to <code>.env</code>. You can close this tab — future uploads are 100% unattended.</p>",
      );

      console.log(`[auth:youtube] Success! Credentials saved to ${envPath}`);
      console.log("[auth:youtube] Future daily uploads require ZERO browser interaction.\n");
      server.close();
      process.exit(0);
    } catch (err) {
      console.error("[auth:youtube] Error exchanging code:", err.message);
      res.writeHead(500);
      res.end("Internal error exchanging OAuth code.");
      server.close();
      process.exit(1);
    }
  });

  server.listen(port, "127.0.0.1", () => {
    openBrowser(authUrl);
  });
}

main();
