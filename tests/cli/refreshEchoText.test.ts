import { describe, expect, it } from "vitest";
import { asSourceText, replaceEchoDetails } from "../../cli/commands/refreshEchoText";

const OLD = `<span class="description">A deceptive Tacet Discord.</span>`;
const NEW = asSourceText(`<span class="description">Summon a Chest Mimic.\nCD: <span class="param">15</span>s.</span>`);
const file = (old: string, buff: string) => `export const mainEchoesData = {
  ChestMimic: {
    key: "ChestMimic",
    details: \`${old}\`,
    modifiers: [
      {
        key: "Copy",
        details: \`${old}\`,
      },
      {
        key: "Own",
        details: \`${buff}\`,
      },
    ],
  },
  Other: {
    key: "Other",
    details: \`${old}\`,
  },
};
`;

describe("refresh echo-text (#801)", () => {
  it("writes paragraphs on their own lines, indented like the file", () => {
    expect(NEW).toBe('<span class="description">Summon a Chest Mimic.\n    CD: <span class="param">15</span>s.</span>');
  });

  it("replaces the echo's text and buffs that copy it, leaving hand-written buff text and other echoes alone", () => {
    const next = replaceEchoDetails(file(OLD, "Hand-written."), "ChestMimic", OLD, NEW)!;
    expect(next.split(NEW)).toHaveLength(3);
    expect(next).toContain("details: `Hand-written.`");
    expect(next.slice(next.indexOf("Other:"))).toContain(OLD);
  });

  it("escapes text that would end the template literal", () => {
    const next = replaceEchoDetails(file(OLD, "x"), "ChestMimic", OLD, "a `b` ${c}")!;
    expect(next).toContain("details: `a \\`b\\` \\${c}`");
  });

  it("returns null when the echo or its text isn't in the file", () => {
    expect(replaceEchoDetails(file(OLD, "x"), "Missing", OLD, NEW)).toBeNull();
    expect(replaceEchoDetails(file(OLD, "x"), "ChestMimic", "not there", NEW)).toBeNull();
  });
});
