import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import path from "node:path";
import { loadEnv, type Plugin, type ViteDevServer } from "vite";

/**
 * Dev-only: serves the Vercel functions under api/ from `npm run dev`, so the
 * auth endpoints (ADR 0064) work locally without `vercel dev`. A request to
 * /api/foo/bar runs the `GET`/`POST`/… export of api/foo/bar.ts through Vite's
 * SSR loader. Secrets come from .env.local (gitignored). Never part of a build.
 */
export function devApiPlugin(): Plugin {
  return {
    name: "wutheringtools:dev-api",
    apply: "serve",
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.root, "");
      for (const [key, value] of Object.entries(env)) {
        if (process.env[key] === undefined) process.env[key] = value;
      }
      server.middlewares.use("/api", (req, res, next) => {
        handleApiRequest(server, req, res).then((handled) => {
          if (!handled) next();
        }, next);
      });
    },
  };
}

function resolveHandlerFile(root: string, pathname: string): string | null {
  const apiDir = path.resolve(root, "api");
  const segments = pathname.split("/").filter(Boolean);
  // Underscore folders (api/_lib) are helpers, not endpoints — same rule as Vercel.
  if (segments.length === 0 || segments.some((s) => s.startsWith("_") || s.startsWith("."))) return null;
  const file = path.resolve(apiDir, `${segments.join("/")}.ts`);
  if (!file.startsWith(`${apiDir}${path.sep}`) || !existsSync(file)) return null;
  return file;
}

async function readBody(req: IncomingMessage): Promise<Buffer | undefined> {
  if (req.method === "GET" || req.method === "HEAD") return undefined;
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks);
}

/**
 * Saves the build assistant's snapshot from a chat request for the evals
 * (#770), when AGENT_EVAL_CAPTURE=1. Dev server only; the folder is
 * gitignored because it holds the user's own builds.
 */
function captureAgentSnapshot(root: string, body: Buffer): void {
  try {
    const snapshot = JSON.parse(body.toString("utf8"))?.snapshot;
    if (!snapshot || typeof snapshot !== "object") return;
    const dir = path.resolve(root, "evals/agent/snapshots/captured");
    const name = String(snapshot.characterKey ?? "none").replace(/[^A-Za-z0-9_-]/g, "") || "none";
    mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${name}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
    writeFileSync(file, JSON.stringify(snapshot, null, 2));
    console.info(`[agent eval] captured ${path.relative(root, file)}`);
  } catch {
    // A bad body is the handler's problem; capture just skips it.
  }
}

async function handleApiRequest(server: ViteDevServer, req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  // Mounted at /api, so req.url is the rest of the path.
  const url = new URL(`/api${req.url ?? ""}`, `http://${req.headers.host ?? "localhost"}`);
  const file = resolveHandlerFile(server.config.root, url.pathname.replace(/^\/api/, ""));
  if (!file) return false;

  const mod = (await server.ssrLoadModule(file)) as Record<string, unknown>;
  const method = (req.method ?? "GET").toUpperCase();
  const handler = mod[method];
  if (typeof handler !== "function") {
    res.statusCode = 405;
    res.end();
    return true;
  }

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) value.forEach((v) => headers.append(key, v));
    else if (value !== undefined) headers.set(key, value);
  }
  const body = await readBody(req);
  if (process.env.AGENT_EVAL_CAPTURE === "1" && method === "POST" && url.pathname === "/api/agent/chat" && body) {
    captureAgentSnapshot(server.config.root, body);
  }
  // Like Vercel, abort the request when the browser goes away (e.g. Stop in the build assistant).
  const abort = new AbortController();
  res.on("close", () => {
    if (!res.writableFinished) abort.abort();
  });
  const request = new Request(url, {
    method,
    headers,
    body: body && body.length > 0 ? new Uint8Array(body) : undefined,
    signal: abort.signal,
  });
  const response = (await handler(request)) as Response;

  res.statusCode = response.status;
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() !== "set-cookie") res.setHeader(key, value);
  });
  const cookies = response.headers.getSetCookie();
  if (cookies.length > 0) res.setHeader("Set-Cookie", cookies);
  if (!response.body) {
    res.end();
    return true;
  }
  // Pass the body on chunk by chunk, so streamed responses (the build assistant's events) arrive live.
  res.flushHeaders();
  const reader = response.body.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(Buffer.from(value));
    }
  } catch {
    // The browser went away; the abort above has already stopped the handler.
  } finally {
    res.end();
  }
  return true;
}
