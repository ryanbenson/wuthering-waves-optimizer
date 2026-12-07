import { describe, it, expect } from "vitest";
import {
  defaultTeamName,
  groupTeamPreview,
  isTeamEmpty,
  readSavedTeams,
  teamBuffsWithTeam,
  teamFromTeamBuffs,
} from "../../src/characters/savedTeams";

// Issue #756, ADR 0063.
describe("saved team helpers", () => {
  it("takes the team out of teamBuffs, without the view toggles, as a copy", () => {
    const stored = { selectedCharacter1: "Zhezhi", hideUnused: true, buffs: { A: { isEnabled: true } } };
    const team = teamFromTeamBuffs(stored);
    expect(team).toEqual({ selectedCharacter1: "Zhezhi", selectedCharacter2: null, buffs: { A: { isEnabled: true } } });
    team.buffs.A.isEnabled = false;
    expect(stored.buffs.A.isEnabled).toBe(true);
    expect(teamFromTeamBuffs(undefined)).toEqual({ selectedCharacter1: null, selectedCharacter2: null, buffs: {} });
  });

  it("puts a team in place of the current one, keeping the view toggles and dropping old buffs", () => {
    const current = { selectedCharacter1: "Yuanwu", hideImpossible: false, buffs: { Old: { isEnabled: true } } };
    const team = { selectedCharacter1: "Zhezhi", selectedCharacter2: "Verina", buffs: { New: { isEnabled: true } } };
    expect(teamBuffsWithTeam(current, team)).toEqual({ hideImpossible: false, ...team });
  });

  it("is empty with no teammates and nothing turned on", () => {
    expect(isTeamEmpty({ selectedCharacter1: null, selectedCharacter2: null, buffs: { A: { isEnabled: false } } })).toBe(true);
    expect(isTeamEmpty({ selectedCharacter1: null, selectedCharacter2: "Verina", buffs: {} })).toBe(false);
    expect(isTeamEmpty({ selectedCharacter1: null, selectedCharacter2: null, buffs: { A: { isEnabled: true } } })).toBe(false);
  });

  it("names a team after its teammates", () => {
    expect(defaultTeamName(["Zhezhi", "Shorekeeper"])).toBe("Zhezhi · Shorekeeper");
    expect(defaultTeamName(["", "Verina"])).toBe("Verina");
    expect(defaultTeamName([null, undefined])).toBe("");
  });

  it("drops malformed saved teams", () => {
    const good = { id: "a", name: "Team", createdAt: 1, updatedAt: 1, team: {} };
    expect(readSavedTeams([good, null, { id: 1 }, { id: "b", name: "No team" }])).toEqual([good]);
    expect(readSavedTeams("nope")).toEqual([]);
  });

  it("groups a team's buffs by source with buff and stat names only", () => {
    const groups = groupTeamPreview(
      { selectedCharacter1: "Verina", selectedCharacter2: null, buffs: { Blossom: { isEnabled: true }, Off: { isEnabled: false }, Glow: { isEnabled: true } } },
      {
        buffsByCharacter: {
          Verina: [
            { key: "Blossom", name: "Outro Skill: Blossom", modifiers: [{ modifier: "DMGDeepen" }, { modifier: "DMGDeepen" }] },
            { key: "Off", name: "Off", modifiers: [{ modifier: "ATK" }] },
            { key: "Always", name: "Always on", alwaysEnabled: true, modifiers: [] },
          ],
        },
        echoBuffs: [{ key: "Glow", name: "Rejuvenating Glow", modifiers: [{ modifier: "ATK" }] }],
        weaponBuffs: [],
        displayName: (key) => `${key}!`,
        modifierLabel: (m) => m.toLowerCase(),
      },
    );
    expect(groups).toEqual([
      {
        id: "team1",
        label: "Verina!",
        memberKey: "Verina",
        entries: [
          { key: "Blossom", name: "Outro Skill: Blossom", stats: ["dmgdeepen"] },
          { key: "Always", name: "Always on", stats: [] },
        ],
      },
      { id: "echo", label: "Echo Buffs", memberKey: null, entries: [{ key: "Glow", name: "Rejuvenating Glow", stats: ["atk"] }] },
    ]);
  });
});
