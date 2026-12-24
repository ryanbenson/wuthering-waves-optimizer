/**
 * Exact echo matching (same echo, set, cost, rank, main stat, substats). The
 * logic is @wutheringtools/scanner-core's (packages/scanner-core, ADR 0034);
 * this app also ignores the Phantom skin, which only changes how an echo
 * looks (ADR 0071).
 */
import { getEchoIdentityKey as getExactIdentityKey } from "@wutheringtools/scanner-core/echoIdentity";
import { baseEchoKey } from "../echoes/phantomSkins";

type EchoLike = Parameters<typeof getExactIdentityKey>[0];

export function getEchoIdentityKey(echo: EchoLike): string {
  return getExactIdentityKey(
    typeof echo.echo === "string" ? { ...echo, echo: baseEchoKey(echo.echo) } : echo,
  );
}

/** Every echo's identity key, for O(1) "is this exact echo already here?" checks against a whole inventory. */
export function buildIdentityKeySet(echoes: Iterable<EchoLike>): Set<string> {
  const keys = new Set<string>();
  for (const echo of echoes) keys.add(getEchoIdentityKey(echo));
  return keys;
}
