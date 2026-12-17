import { readAuthConfig } from "../../_lib/config.js";
import { handleStart } from "../../_lib/handlers.js";

/** GET /api/auth/discord/start (ADR 0064). */
export function GET(request: Request): Response {
  return handleStart(request, readAuthConfig());
}
