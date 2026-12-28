/** A new inventory echo with the same stats: its own id, and none of the original's flags. */
export function copyEcho<T extends object>(source: T, echoId: string) {
  return {
    ...source,
    echoId,
    locked: false,
    trash: false,
    temp: false,
    ignoreFromOptimizer: false,
    favorite: false,
  };
}
