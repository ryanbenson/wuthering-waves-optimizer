import { readAuthConfig } from "../_lib/config.js";
import { handleSession } from "../_lib/handlers.js";

/** GET /api/auth/session (ADR 0064). */
export function GET(request: Request): Promise<Response> {
  return handleSession(request, readAuthConfig());
}
