import { readAuthConfig } from "../../_lib/config.js";
import { handleCallback } from "../../_lib/handlers.js";

/** GET /api/auth/discord/callback (ADR 0064). */
export function GET(request: Request): Promise<Response> {
  return handleCallback(request, readAuthConfig(), fetch);
}
