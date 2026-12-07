import { describe, it, expect } from "vitest";
import { render, fireEvent } from "@testing-library/vue";
import TeamBuffsMyTeams, { type MyTeamsEntry } from "../../src/components/teamBuffsWorkspace/TeamBuffsMyTeams.vue";

// Issue #756
const teams: MyTeamsEntry[] = [
  {
    id: "a",
    name: "Hypercarry",
    members: [
      { key: "Zhezhi", name: "Zhezhi", rarity: 5 },
      { key: "Shorekeeper", name: "Shorekeeper", rarity: 5 },
    ],
    groups: [
      {
        id: "team2",
        label: "Shorekeeper",
        memberKey: "Shorekeeper",
        entries: [{ key: "Stellarealm", name: "Supernal Stellarealm", stats: ["Crit DMG"] }],
      },
    ],
    buffCount: 1,
  },
  { id: "b", name: "Budget", members: [], groups: [], buffCount: 0 },
];

describe("TeamBuffsMyTeams", () => {
  it("marks the current team and applies another", async () => {
    const { container, getAllByRole, emitted, getByText } = render(TeamBuffsMyTeams, {
      props: { teams, currentId: "a", characterName: "Jinhsi" },
    });
    expect(getByText("My teams for Jinhsi")).toBeTruthy();
    expect(container.querySelector('[data-test-my-teams-current="a"]')).toBeTruthy();
    const apply = getAllByRole("button", { name: /^Apply team/ });
    expect(apply).toHaveLength(1);
    await fireEvent.click(apply[0]);
    expect(emitted().apply).toEqual([["b"]]);
  });

  it("asks to delete a team", async () => {
    const { getByRole, emitted } = render(TeamBuffsMyTeams, { props: { teams, currentId: null } });
    await fireEvent.click(getByRole("button", { name: "Delete team Hypercarry" }));
    expect(emitted().delete).toEqual([["a"]]);
  });

  it("expands a grouped preview of a team's buffs", async () => {
    const { container, getByRole, getByText } = render(TeamBuffsMyTeams, { props: { teams, currentId: null } });
    expect(container.querySelector('[data-test-my-teams-preview="a"]')).toBeNull();
    await fireEvent.click(getByRole("button", { name: /Buffs \(1\)/ }));
    expect(getByText(/Supernal Stellarealm/).textContent).toContain("Crit DMG");
    await fireEvent.click(getByRole("button", { name: /Buffs \(0\)/ }));
    expect(getByText("No buffs turned on.")).toBeTruthy();
  });

  it("says how to start when there are no teams", () => {
    const { getByText } = render(TeamBuffsMyTeams, { props: { teams: [], currentId: null } });
    expect(getByText("Save your current team to switch between setups.")).toBeTruthy();
  });
});
