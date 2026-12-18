/**
 * A message split around the parts a screen styles itself (a bold name, a
 * badge), so each language keeps its own word order and the message stays
 * plain text. `render` writes the message with the given values; each slot
 * named in `slots` comes back as its own part, in the order the language puts it.
 *
 *   messageParts((v) => t("echoes.ratingGuide.weights", v), ["button"])
 *   → [{ text: "By default… Click " }, { slot: "button" }, { text: " if you want…" }]
 */
export type MessagePart = { text: string; slot?: undefined } | { slot: string; text?: undefined };

const marker = (index: number) => `\u0001${index}\u0002`;

export function messageParts(
  render: (values: Record<string, string>) => string,
  slots: string[],
  values: Record<string, unknown> = {},
): MessagePart[] {
  const withMarkers: Record<string, string> = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, String(value)]),
  );
  slots.forEach((slot, index) => (withMarkers[slot] = marker(index)));
  const parts: MessagePart[] = [];
  render(withMarkers)
    .split(/\u0001(\d+)\u0002/)
    .forEach((piece, index) => {
      if (index % 2 === 1) parts.push({ slot: slots[Number(piece)]! });
      else if (piece) parts.push({ text: piece });
    });
  return parts;
}
