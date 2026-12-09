import { readAuthConfig } from "../_lib/config.js";
import { handleLogout } from "../_lib/handlers.js";

/** POST /api/auth/logout (ADR 0064). Other methods get a 405. */
export function POST(request: Request): Response {
  return handleLogout(request, readAuthConfig());
}

export function GET(request: Request): Response {
  return handleLogout(request, readAuthConfig());
}
