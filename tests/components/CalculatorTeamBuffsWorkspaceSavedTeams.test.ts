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
