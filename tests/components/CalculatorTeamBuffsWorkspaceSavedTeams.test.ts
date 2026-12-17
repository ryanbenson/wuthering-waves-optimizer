import { describe, it, expect, beforeEach } from "vitest";
import { render, fireEvent, waitFor } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";
import { nextTick } from "vue";
import CalculatorTeamBuffsWorkspace from "../../src/components/CalculatorTeamBuffsWorkspace.vue";
import { useCharacterStore } from "../../src/stores/character";
import { useSettingsStore } from "../../src/stores/settings";
import { useConfirm } from "../../src/composables/useConfirm";
import { useToast } from "../../src/composables/useToast";

// Issue #756, ADR 0063: the Team Buffs tab's saved-team controls.
let pinia: ReturnType<typeof createPinia>;

function setUp(teamBuffs: Record<string, unknown>) {
  const store = useCharacterStore();
  store.setCharacterData("Jinhsi", { teamBuffs });
  return store;
}

function mount() {
  return render(CalculatorTeamBuffsWorkspace, {
    props: { character: "Jinhsi", suggestedTeams: [{ members: ["Yuanwu", "Verina"] }] },
    global: { plugins: [pinia], stubs: { WorkspaceCharacterBrowser: true, AppHoverZoomAvatar: true } },
  });
}

const sel = (name: string) => `[${name}]`;

async function answer(choice: true | false | "discard") {
  const { confirmRequest, settle } = useConfirm();
  await waitFor(() => expect(confirmRequest.value).not.toBeNull());
  const request = confirmRequest.value;
  settle(choice);
  await nextTick();
  return request;
}

describe("Team Buffs saved teams", () => {
  beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
    const { toasts } = useToast();
    toasts.value = [];
  });

  it("saves the current team under the name typed, then shows it as saved", async () => {
    const store = setUp({ selectedCharacter1: "Zhezhi", selectedCharacter2: "Shorekeeper" });
    const { container, getByRole, getByLabelText } = mount();
    expect(container.querySelector(sel("data-test-current-team-unsaved"))).toBeTruthy();

    await fireEvent.click(getByRole("button", { name: "Save team" }));
    const input = getByLabelText("New team name") as HTMLInputElement;
    expect(input.value).toBe("Zhezhi · Shorekeeper");
    await fireEvent.update(input, "Hypercarry");
    await fireEvent.click(container.querySelector(sel("data-test-current-team-name-confirm"))!);

    expect(store.getActiveTeam("Jinhsi")?.name).toBe("Hypercarry");
    expect(container.querySelector(sel("data-test-current-team-label"))!.textContent).toBe("Hypercarry");
    expect(container.querySelector(sel("data-test-current-team-saved"))).toBeTruthy();
  });

  it("renames the current team", async () => {
    const store = setUp({ selectedCharacter1: "Zhezhi" });
    store.saveTeam("Jinhsi", "Hypercarry");
    const { getByRole, getByLabelText } = mount();

    await fireEvent.click(getByRole("button", { name: "Rename team" }));
    await fireEvent.update(getByLabelText("Team name"), "Quickswap");
    await fireEvent.click(getByRole("button", { name: "Save" }));

    expect(store.getActiveTeam("Jinhsi")?.name).toBe("Quickswap");
  });

  it.each([
    ["Cancel keeps the unsaved team", false, 1, "Sanhua"],
    ["Discard applies without saving", "discard", 1, "Zhezhi"],
    ["Save first saves, then applies", true, 2, "Zhezhi"],
  ] as const)("asks before replacing an unsaved team: %s", async (_label, choice, teamCount, slot1) => {
    const store = setUp({ selectedCharacter1: "Zhezhi" });
    const saved = store.saveTeam("Jinhsi", "Hypercarry");
    store.clearAllTeamBuffs("Jinhsi");
    store.setCharacterData("Jinhsi", { teamBuffs: { selectedCharacter1: "Sanhua" } });
    const { getByRole } = mount();

    await fireEvent.click(getByRole("button", { name: "Apply team Hypercarry" }));
    const request = await answer(choice);

    expect(request?.discardLabel).toBe("Discard");
    expect(store.getSavedTeams("Jinhsi")).toHaveLength(teamCount);
    expect(store.characters.Jinhsi.teamBuffs.selectedCharacter1).toBe(slot1);
    if (choice !== false) expect(store.getActiveTeam("Jinhsi")?.id).toBe(saved.id);
    if (choice === true) expect(store.getSavedTeams("Jinhsi")[1].team.selectedCharacter1).toBe("Sanhua");
  });

  it("switches straight away from a saved team", async () => {
    const store = setUp({ selectedCharacter1: "Zhezhi" });
    store.saveTeam("Jinhsi", "Hypercarry");
    store.clearAllTeamBuffs("Jinhsi");
    store.setCharacterData("Jinhsi", { teamBuffs: { selectedCharacter1: "Yuanwu" } });
    const budget = store.saveTeam("Jinhsi", "Budget");
    const { getByRole } = mount();

    await fireEvent.click(getByRole("button", { name: "Apply team Hypercarry" }));

    expect(useConfirm().confirmRequest.value).toBeNull();
    expect(store.getActiveTeam("Jinhsi")?.name).toBe("Hypercarry");
    expect(store.getSavedTeams("Jinhsi").find((t: { id: string }) => t.id === budget.id).team.selectedCharacter1).toBe("Yuanwu");
  });

  it("Reset all on a saved team starts an unsaved one and says the saved team wasn't changed", async () => {
    const store = setUp({ selectedCharacter1: "Zhezhi" });
    store.saveTeam("Jinhsi", "Hypercarry");
    const { getByRole } = mount();

    await fireEvent.click(getByRole("button", { name: "Reset all" }));
    const request = await answer(true);

    expect(request?.message).toContain('Your saved team "Hypercarry" won\'t change.');
    expect(store.getActiveTeam("Jinhsi")).toBeNull();
    expect(store.getSavedTeams("Jinhsi")[0].team.selectedCharacter1).toBe("Zhezhi");
    expect(useToast().toasts.value.map((t) => t.message)).toEqual([
      'Started an unsaved team. "Hypercarry" wasn\'t changed.',
    ]);
  });

  // Issue #758: New team.
  it("New team on a saved team starts an empty one straight away and says the saved team wasn't changed", async () => {
    const store = setUp({ selectedCharacter1: "Zhezhi", hideUnused: true });
    store.saveTeam("Jinhsi", "Hypercarry");
    const { getByRole } = mount();

    await fireEvent.click(getByRole("button", { name: "New team" }));

    expect(useConfirm().confirmRequest.value).toBeNull();
    expect(store.getActiveTeam("Jinhsi")).toBeNull();
    expect(store.characters.Jinhsi.teamBuffs).toEqual({
      hideUnused: true,
      selectedCharacter1: null,
      selectedCharacter2: null,
      buffs: {},
    });
    expect(store.getSavedTeams("Jinhsi")[0].team.selectedCharacter1).toBe("Zhezhi");
    expect(useToast().toasts.value.map((t) => t.message)).toEqual(['Started a new team. "Hypercarry" wasn\'t changed.']);
  });

  it.each([
    ["Cancel keeps the unsaved team", false, 0, "Sanhua"],
    ["Discard starts a new team without saving", "discard", 0, null],
    ["Save first saves, then starts a new team", true, 1, null],
  ] as const)("New team asks before replacing an unsaved team: %s", async (_label, choice, teamCount, slot1) => {
    const store = setUp({ selectedCharacter1: "Sanhua" });
    const { getByRole } = mount();

    await fireEvent.click(getByRole("button", { name: "New team" }));
    const request = await answer(choice);

    expect(request?.message).toContain("Starting a new team replaces");
    expect(store.getSavedTeams("Jinhsi")).toHaveLength(teamCount);
    expect(store.characters.Jinhsi.teamBuffs.selectedCharacter1).toBe(slot1);
    expect(store.getActiveTeam("Jinhsi")).toBeNull();
    if (choice === true) expect(store.getSavedTeams("Jinhsi")[0].team.selectedCharacter1).toBe("Sanhua");
  });

  it("disables New team and shows no team name when the team is already empty and unsaved", () => {
    setUp({ selectedCharacter1: null });
    const { getByRole, container } = mount();
    expect((getByRole("button", { name: "New team" }) as HTMLButtonElement).disabled).toBe(true);
    expect(container.querySelector(sel("data-test-current-team-label"))).toBeNull();
    expect(container.querySelector(sel("data-test-current-team-unsaved"))).toBeNull();
  });

  it("using a recommended team while a saved one is current starts an unsaved team", async () => {
    useSettingsStore().upsertLab({ recommendedTeams: { isEnabled: true } });
    const store = setUp({ selectedCharacter1: "Zhezhi", selectedCharacter2: "Shorekeeper" });
    store.saveTeam("Jinhsi", "Hypercarry");
    const { getByRole } = mount();

    await fireEvent.click(getByRole("button", { name: /^Use team Yuanwu/ }));

    expect(store.getActiveTeam("Jinhsi")).toBeNull();
    expect(store.characters.Jinhsi.teamBuffs.selectedCharacter1).toBe("Yuanwu");
    expect(store.getSavedTeams("Jinhsi")[0].team.selectedCharacter1).toBe("Zhezhi");
    expect(useToast().toasts.value).toHaveLength(1);
  });

  // Issue #760: swapping teammates.
  it("Swap teammates exchanges the two slots and syncs to the saved team in use", async () => {
    const store = setUp({ selectedCharacter1: "Zhezhi", selectedCharacter2: "Shorekeeper", buffs: { MoonlitClouds: { isEnabled: true } } });
    store.saveTeam("Jinhsi", "Hypercarry");
    const { getByRole, container } = mount();

    await fireEvent.click(getByRole("button", { name: "Swap teammates" }));

    expect(store.characters.Jinhsi.teamBuffs.selectedCharacter1).toBe("Shorekeeper");
    expect(store.characters.Jinhsi.teamBuffs.selectedCharacter2).toBe("Zhezhi");
    expect(store.characters.Jinhsi.teamBuffs.buffs).toEqual({ MoonlitClouds: { isEnabled: true } });
    expect(store.getActiveTeam("Jinhsi")?.team.selectedCharacter1).toBe("Shorekeeper");
    expect(container.querySelector('[data-test-team-buffs-slot-name="1"]')!.textContent).toContain("Shorekeeper");
  });

  it("swaps a lone teammate into the other slot, and is disabled with nobody picked", async () => {
    const store = setUp({ selectedCharacter1: null, selectedCharacter2: "Verina" });
    const { getByRole } = mount();

    await fireEvent.click(getByRole("button", { name: "Swap teammates" }));
    expect(store.characters.Jinhsi.teamBuffs.selectedCharacter1).toBe("Verina");
    expect(store.characters.Jinhsi.teamBuffs.selectedCharacter2).toBeNull();

    store.setCharacterData("Jinhsi", { teamBuffs: { selectedCharacter1: null } });
    await nextTick();
    expect((getByRole("button", { name: "Swap teammates" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("deletes the current team after asking, keeping its buffs on", async () => {
    const store = setUp({ selectedCharacter1: "Zhezhi" });
    store.saveTeam("Jinhsi", "Hypercarry");
    const { getByRole } = mount();

    await fireEvent.click(getByRole("button", { name: "Delete team Hypercarry" }));
    const request = await answer(true);

    expect(request?.message).toContain("stay on as an unsaved team");
    expect(store.getSavedTeams("Jinhsi")).toEqual([]);
    expect(store.characters.Jinhsi.teamBuffs.selectedCharacter1).toBe("Zhezhi");
  });
});
