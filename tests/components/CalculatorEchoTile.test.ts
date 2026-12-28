import { describe, it, expect, beforeEach } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { render, fireEvent } from "@testing-library/vue";
import CalculatorEchoTile from "../../src/components/CalculatorEchoTile.vue";
import { useCharacterStore } from "../../src/stores/character";
import { useInventoryStore } from "../../src/stores/inventory";

const CHARACTER = "TestChar";

function setInlineEcho(index: number, overrides: Record<string, unknown> = {}) {
  const characterStore = useCharacterStore() as any;
  characterStore.setCharacterData(CHARACTER, {
    echoes: {
      [index]: {
        echo: "AeroDrake",
        echoSet: "MoltenRift",
        type: 1,
        rank: "5",
        stat: "CritRate",
        echoSubStatsType1: "CritRate",
        echoSubStatsValue1: 7.5,
        ...overrides,
      },
    },
  });
}

function renderTile(index = 0, isExpanded = false) {
  return render(CalculatorEchoTile, {
    props: { character: CHARACTER, index, isExpanded },
    global: {
      stubs: { AppRichSelect: true },
      directives: { tooltip: () => {} },
    },
  });
}

describe("CalculatorEchoTile action buttons", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("renders Reset/Save/Browse as always-visible buttons, not hidden behind a menu", () => {
    setInlineEcho(0);
    const { container } = renderTile(0);
    expect(container.querySelector('[data-test-echo-item-reset="0"]')).not.toBeNull();
    expect(container.querySelector('[data-test-echo-item-save="0"]')).not.toBeNull();
    expect(container.querySelector('[data-test-echo-item-browse="0"]')).not.toBeNull();
    // the old "..." overflow trigger for these three actions is gone
    expect(container.querySelector('[data-test-echo-item-menu="0"]')).toBeNull();
  });

  it("clicking Browse emits open-echoes-browser with this tile's index, without opening a menu first", async () => {
    setInlineEcho(2);
    const { container, emitted } = renderTile(2);
    const browseBtn = container.querySelector('[data-test-echo-item-browse="2"]') as HTMLElement;
    await fireEvent.click(browseBtn);
    expect(emitted("open-echoes-browser")?.[0]).toEqual([2]);
  });

  it("clicking Reset clears the character's echo slot and emits on-echo-removed", async () => {
    setInlineEcho(0);
    const characterStore = useCharacterStore() as any;
    const { container, emitted } = renderTile(0);
    const resetBtn = container.querySelector('[data-test-echo-item-reset="0"]') as HTMLElement;
    await fireEvent.click(resetBtn);
    expect(emitted("on-echo-removed")).toBeTruthy();
    expect(characterStore.characters[CHARACTER].echoes[0].echo).toBeFalsy();
  });

  it("clicking Save persists the current echo as a standalone, equipped inventory record", async () => {
    setInlineEcho(0);
    const characterStore = useCharacterStore() as any;
    const inventoryStore = useInventoryStore() as any;
    const { container } = renderTile(0);
    const saveBtn = container.querySelector('[data-test-echo-item-save="0"]') as HTMLElement;
    await fireEvent.click(saveBtn);

    const newEchoId = characterStore.characters[CHARACTER].echoes[0].echoId;
    expect(newEchoId).toBeTruthy();
    const savedEcho = inventoryStore.getEchoById(newEchoId);
    expect(savedEcho?.echo).toBe("AeroDrake");
    expect(savedEcho?.echoSubStatsType1).toBe("CritRate");
    expect(inventoryStore.getEquippedEchoData(newEchoId)?.[CHARACTER]).toBe(0);
  });
});

describe("CalculatorEchoTile saved state", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("labels the Save button 'Save' and leaves it enabled for an empty slot", () => {
    const { container } = renderTile(0);
    const saveBtn = container.querySelector('[data-test-echo-item-save="0"]') as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(false);
    expect(saveBtn.textContent).toContain("Save");
    expect(saveBtn.textContent).not.toContain("Saved");
  });

  it("labels the Save button 'Save' (active/primary) for inline (not-yet-saved) echo data", () => {
    setInlineEcho(0); // no echoId — live character-inline data only
    const { container } = renderTile(0);
    const saveBtn = container.querySelector('[data-test-echo-item-save="0"]') as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(false);
    expect(saveBtn.className).toContain("btn-primary");
    expect(saveBtn.textContent).toContain("Save");
    expect(saveBtn.textContent).not.toContain("Saved");
  });

  it("relabels the Save button 'Saved' and disables it once the echo is a real inventory record", () => {
    const inventoryStore = useInventoryStore() as any;
    const characterStore = useCharacterStore() as any;
    inventoryStore.saveEcho({
      echoId: "e1",
      echo: "AeroDrake",
      echoSet: "MoltenRift",
      type: 1,
      rank: 5,
      stat: "CritRate",
      echoSubStatsType1: "CritRate",
      echoSubStatsValue1: 7.5,
    });
    characterStore.setCharacterData(CHARACTER, { echoes: { 0: { echoId: "e1" } } });

    const { container } = renderTile(0);
    const saveBtn = container.querySelector('[data-test-echo-item-save="0"]') as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);
    expect(saveBtn.className).toContain("btn-ghost");
    expect(saveBtn.textContent).toContain("Saved");
  });

  it("shows the same Save button, in the same states, in the expanded (edit-mode) footer", () => {
    const inventoryStore = useInventoryStore() as any;
    const characterStore = useCharacterStore() as any;
    inventoryStore.saveEcho({ echoId: "e1", echo: "AeroDrake", type: 1, rank: 5, stat: "CritRate" });
    characterStore.setCharacterData(CHARACTER, { echoes: { 0: { echoId: "e1" } } });

    const { container } = renderTile(0, true);
    const saveBtn = container.querySelector('.btn[disabled]') as HTMLButtonElement;
    expect(saveBtn).not.toBeNull();
    expect(saveBtn.textContent).toContain("Saved");
    expect(container.textContent).toContain("Changes save automatically");
  });
});

describe("CalculatorEchoTile locked substats notice", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("shows a visible 'Substats locked' notice on a collapsed, locked tile", () => {
    const inventoryStore = useInventoryStore() as any;
    const characterStore = useCharacterStore() as any;
    inventoryStore.saveEcho({ echoId: "e1", echo: "AeroDrake", type: 1, rank: 5, stat: "CritRate", locked: true });
    characterStore.setCharacterData(CHARACTER, { echoes: { 0: { echoId: "e1" } } });

    const { container, getByText } = renderTile(0, false);
    expect(container.querySelector("[data-test-echo-item-locked-notice]")).not.toBeNull();
    getByText("Substats locked — unlock to edit");
  });

  it("shows no locked notice on an unlocked tile", () => {
    setInlineEcho(0);
    const { container } = renderTile(0, false);
    expect(container.querySelector("[data-test-echo-item-locked-notice]")).toBeNull();
  });
});

describe("CalculatorEchoTile inline expand-in-place editing", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    // jsdom doesn't implement <dialog>.showModal()/.close() — EchoPickerDialog
    // is always mounted as a sibling of the tile regardless of expanded state.
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute("open");
    };
  });

  it("collapsed: shows the summary view, not the field editor", () => {
    setInlineEcho(0);
    const { container } = renderTile(0, false);
    expect(container.querySelector('[data-test-echo-edit-rank="4"]')).toBeNull();
    expect(container.querySelector('[data-test-echo-item-substat="0"]')).not.toBeNull();
  });

  it("expanded: shows the field editor (rank buttons, substat slots) instead of the summary view", () => {
    setInlineEcho(0);
    const { container } = renderTile(0, true);
    expect(container.querySelector('[data-test-echo-edit-rank="4"]')).not.toBeNull();
    expect(container.querySelector('[data-test-echo-item-substat="0"]')).toBeNull();
  });

  it("clicking Edit on a collapsed tile emits toggle-edit with this tile's index", async () => {
    setInlineEcho(1);
    const { container, emitted } = renderTile(1, false);
    const editBtn = container.querySelector('[data-test-echo-item-edit="1"]') as HTMLElement;
    await fireEvent.click(editBtn);
    expect(emitted("toggle-edit")?.[0]).toEqual([1]);
  });

  it("clicking anywhere on a collapsed tile also emits toggle-edit (whole-card affordance)", async () => {
    setInlineEcho(0);
    const { container, emitted } = renderTile(0, false);
    await fireEvent.click(container.querySelector(".echo__tile") as HTMLElement);
    expect(emitted("toggle-edit")?.[0]).toEqual([0]);
  });

  it("pressing Enter on a collapsed tile emits toggle-edit (keyboard parity with the old button root)", async () => {
    setInlineEcho(0);
    const { container, emitted } = renderTile(0, false);
    await fireEvent.keyDown(container.querySelector(".echo__tile") as HTMLElement, { key: "Enter" });
    expect(emitted("toggle-edit")?.[0]).toEqual([0]);
  });

  it("clicking the collapse button on an expanded tile emits toggle-edit", async () => {
    setInlineEcho(0);
    const { container, emitted } = renderTile(0, true);
    const collapseBtn = container.querySelector("[data-test-echo-item-collapse]") as HTMLElement;
    await fireEvent.click(collapseBtn);
    expect(emitted("toggle-edit")?.[0]).toEqual([0]);
  });

  it("clicking inside the expanded editor does not also emit toggle-edit (no accidental double-collapse)", async () => {
    setInlineEcho(0);
    const { container, emitted } = renderTile(0, true);
    // Clicking the tile's own background while expanded must not toggle —
    // only the explicit collapse button does.
    await fireEvent.click(container.querySelector(".echo__tile") as HTMLElement);
    expect(emitted("toggle-edit")).toBeUndefined();
  });

  it("editing inline still writes through to the character store, same as the old docked panel did", async () => {
    setInlineEcho(0);
    const characterStore = useCharacterStore() as any;
    const { container } = renderTile(0, true);

    const rank4Btn = container.querySelector('[data-test-echo-edit-rank="4"]') as HTMLElement;
    await fireEvent.click(rank4Btn);

    expect(String(characterStore.characters[CHARACTER].echoes[0].rank)).toBe("4");
  });
});

describe("CalculatorEchoTile Odds button", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute("open");
    };
  });

  const FULL_SUBSTATS = {
    echoSubStatsType1: "CritRate",
    echoSubStatsValue1: 7.5,
    echoSubStatsType2: "CritDMG",
    echoSubStatsValue2: 15,
    echoSubStatsType3: "ATK",
    echoSubStatsValue3: 8.6,
    echoSubStatsType4: "HP",
    echoSubStatsValue4: 7.9,
    echoSubStatsType5: "DEF_FLAT",
    echoSubStatsValue5: 50,
  };

  function renderWithOdds(isExpanded = false) {
    return render(CalculatorEchoTile, {
      props: { character: CHARACTER, index: 0, isExpanded },
      global: {
        stubs: { AppRichSelect: true, RouterLink: true },
        directives: { tooltip: () => {} },
      },
    });
  }

  const oddsButton = (container: Element) =>
    container.querySelector('[data-test-echo-item-odds="0"]') as HTMLElement | null;

  it("has no Odds button on an empty slot", () => {
    const { container } = renderWithOdds();
    expect(oddsButton(container)).toBeNull();
  });

  it("a partly tuned echo's Odds shows where it can finish by grade, without expanding the tile", async () => {
    setInlineEcho(0);
    const { container, emitted } = renderWithOdds();
    await fireEvent.click(oddsButton(container)!);
    expect(document.body.querySelector("[data-test-echo-tune-odds]")).not.toBeNull();
    expect(document.body.querySelector("[data-test-echo-score-odds]")).not.toBeNull();
    expect(document.body.querySelector("[data-test-echo-score-grade-row]")).not.toBeNull();
    // A build judges by the character's Substat Score: no goal to pick.
    expect(document.body.querySelector("[data-test-echo-tune-odds-chance]")).toBeNull();
    expect(document.body.querySelector("[data-test-echo-better-odds]")).toBeNull();
    expect(emitted("toggle-edit")).toBeFalsy();
  });

  it("a fully tuned echo's Odds shows the chance a fresh echo beats it, not a goal", async () => {
    setInlineEcho(0, FULL_SUBSTATS);
    const { container } = renderWithOdds();
    await fireEvent.click(oddsButton(container)!);
    expect(document.body.querySelector("[data-test-echo-better-odds-chance]")).not.toBeNull();
    expect(document.body.querySelector("[data-test-echo-tune-odds-chance]")).toBeNull();
  });

  it("Edit weights in the dialog asks the Echoes tab to open the weights editor", async () => {
    setInlineEcho(0, FULL_SUBSTATS);
    const { container, emitted } = renderWithOdds();
    await fireEvent.click(oddsButton(container)!);
    await fireEvent.click(document.body.querySelector("[data-test-echo-tune-odds-edit-weights]") as HTMLElement);
    expect(emitted("open-weights-editor")).toBeTruthy();
  });

  it("the expanded editor has the Odds button and no Stats / Tune odds tabs", () => {
    setInlineEcho(0);
    const { container } = renderWithOdds(true);
    expect(oddsButton(container)).not.toBeNull();
    expect(container.querySelector("[data-test-echo-edit-tab]")).toBeNull();
  });
});

describe("CalculatorEchoTile slot order", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("outlines and labels only the main echo slot", () => {
    setInlineEcho(0);
    setInlineEcho(1);
    const main = renderTile(0);
    expect(main.container.querySelector(".echo__tile--main")).not.toBeNull();
    expect(main.container.querySelector("[data-test-echo-item-main-badge]")).not.toBeNull();
    main.unmount();

    const other = renderTile(1);
    expect(other.container.querySelector(".echo__tile--main")).toBeNull();
    expect(other.container.querySelector("[data-test-echo-item-main-badge]")).toBeNull();
  });

  it("swaps with the neighbouring slot from the grip's arrow keys, without expanding", async () => {
    setInlineEcho(2);
    const { container, emitted } = renderTile(2);
    const grip = container.querySelector("[data-test-echo-item-grip]") as HTMLElement;
    await fireEvent.keyDown(grip, { key: "ArrowUp" });
    await fireEvent.keyDown(grip, { key: "ArrowDown" });
    await fireEvent.click(grip);
    expect(emitted().swap).toEqual([[2, 1], [2, 3]]);
    expect(emitted()["toggle-edit"]).toBeUndefined();
  });
});

describe("CalculatorEchoTile echo set (issue #708)", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("shows the set icon before the set name on a collapsed tile", () => {
    setInlineEcho(0);
    const { container } = renderTile(0);
    const set = container.querySelector("[data-test-echo-item-set]") as HTMLElement;
    const icon = set.querySelector("[data-test-echo-item-set-icon]") as HTMLImageElement;
    expect(icon.getAttribute("src")).toContain("/sets/MoltenRift.webp");
    expect(icon.getAttribute("alt")).toBe("Molten Rift");
    expect(set.textContent?.trim()).toBe("Molten Rift");
    expect(set.firstElementChild).toBe(icon);
  });

  it("shows no set icon or label when the echo has no set", () => {
    setInlineEcho(0, { echoSet: null });
    const { container } = renderTile(0);
    expect(container.querySelector("[data-test-echo-item-set]")).toBeNull();
    expect(container.querySelector("[data-test-echo-item-set-icon]")).toBeNull();
  });
});

describe("CalculatorEchoTile Reroll button", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  const finished = {
    echoSubStatsType2: "CritDMG", echoSubStatsValue2: 15,
    echoSubStatsType3: "ATK", echoSubStatsValue3: 8.6,
    echoSubStatsType4: "HP", echoSubStatsValue4: 7.9,
    echoSubStatsType5: "DEF", echoSubStatsValue5: 10,
  };
  const rerollButton = () => renderTile(0).container.querySelector('[data-test-echo-item-transducer="0"]');

  it("shows on a finished 5★ echo", () => {
    setInlineEcho(0, finished);
    expect(rerollButton()).not.toBeNull();
  });

  it("doesn't show on an unfinished or lower-rank echo", () => {
    setInlineEcho(0);
    expect(rerollButton()).toBeNull();
    setInlineEcho(0, { ...finished, rank: "4" });
    expect(rerollButton()).toBeNull();
  });
});
