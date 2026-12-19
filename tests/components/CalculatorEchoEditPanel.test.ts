import { describe, it, expect, beforeEach } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { render, fireEvent } from "@testing-library/vue";
import CalculatorEchoEditPanel from "../../src/components/CalculatorEchoEditPanel.vue";
import { useCharacterStore } from "../../src/stores/character";
import { useInventoryStore } from "../../src/stores/inventory";

const CHARACTER = "TestChar";
const AUTOSAVE_NOTICE = "Your stats are saved automatically as you select them.";

function renderPanel(props: Record<string, unknown>) {
  return render(CalculatorEchoEditPanel, {
    props: { isOpen: true, echoId: null, ...props },
    global: {
      stubs: { AppRichSelect: true, RouterLink: true },
      directives: { tooltip: () => {} },
    },
  });
}

describe("CalculatorEchoEditPanel wiring", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute("open");
    };
  });

  it("build context: renders the header and the extracted EchoEditFields body, with a Browse button", () => {
    const characterStore = useCharacterStore() as any;
    characterStore.setCharacterData(CHARACTER, {
      echoes: { 0: { echo: "AeroDrake", type: 1, rank: "5", stat: "CritRate" } },
    });
    const { container, getByText, queryByText } = renderPanel({
      context: "build", character: CHARACTER, index: 0, isCreating: true,
    });
    expect(queryByText(AUTOSAVE_NOTICE)).toBeNull();

    getByText("Aero Drake");
    expect(container.querySelector("[data-test-echo-edit-browse]")).not.toBeNull();
    expect(container.querySelector('[data-test-echo-edit-rank="4"]')).not.toBeNull();
  });

  it("inventory context: renders the field body but no Browse button", () => {
    const inventoryStore = useInventoryStore() as any;
    inventoryStore.saveEcho({ echoId: "e1", echo: "AeroDrake", type: 1, rank: 5, stat: "CritRate" });
    const { container, getByText } = renderPanel({ context: "inventory", echoId: "e1" });

    getByText("Aero Drake");
    expect(container.querySelector("[data-test-echo-edit-browse]")).toBeNull();
    expect(container.querySelector('[data-test-echo-edit-rank="4"]')).not.toBeNull();
  });

  it("shows the autosave notice only while creating an inventory echo", async () => {
    useInventoryStore().saveEcho({ echoId: "e1", echo: null, rank: 5, stat: null });
    const { queryByText, rerender } = renderPanel({ context: "inventory", echoId: "e1" });
    expect(queryByText(AUTOSAVE_NOTICE)).toBeNull();

    await rerender({ isCreating: true });
    expect(queryByText(AUTOSAVE_NOTICE)).not.toBeNull();

    await rerender({ isCreating: false });
    expect(queryByText(AUTOSAVE_NOTICE)).toBeNull();
  });

  it("clicking Find opens the extracted EchoPickerDialog", async () => {
    const characterStore = useCharacterStore() as any;
    characterStore.setCharacterData(CHARACTER, { echoes: { 0: {} } });
    const { baseElement, getByText } = renderPanel({ context: "build", character: CHARACTER, index: 0 });

    await fireEvent.click(getByText("Find"));

    // The picker is teleported to <body>.
    expect(baseElement.querySelector(".modal-box")).not.toBeNull();
  });

  it("inventory context: the header's Odds button opens the echo's odds in a dialog", async () => {
    const inventoryStore = useInventoryStore() as any;
    inventoryStore.saveEcho({
      echoId: "e1", echo: "AeroDrake", type: 1, rank: 5, stat: "CritRate",
      echoSubStatsType1: "CritRate", echoSubStatsValue1: 8.1,
    });
    const { container } = renderPanel({ context: "inventory", echoId: "e1" });

    expect(container.querySelector("[data-test-echo-edit-tab]")).toBeNull();
    expect(document.querySelector("[data-test-echo-tune-odds]")).toBeNull();
    await fireEvent.click(container.querySelector("[data-test-echo-edit-odds]")!);

    expect(document.querySelector("[data-test-echo-tune-odds]")).not.toBeNull();
  });

  it("inventory context: a finished echo has no Odds button (its odds need a build's character)", () => {
    const characterStore = useCharacterStore() as any;
    characterStore.activeCharacter = "Brant";
    const inventoryStore = useInventoryStore() as any;
    inventoryStore.saveEcho({
      echoId: "e1", echo: "AeroDrake", type: 1, rank: 5, stat: "CritRate",
      echoSubStatsType1: "CritRate", echoSubStatsValue1: 8.1,
      echoSubStatsType2: "CritDMG", echoSubStatsValue2: 16.2,
      echoSubStatsType3: "ATK", echoSubStatsValue3: 8.6,
      echoSubStatsType4: "HP", echoSubStatsValue4: 7.9,
      echoSubStatsType5: "DEF_FLAT", echoSubStatsValue5: 50,
    });
    const { container } = renderPanel({ context: "inventory", echoId: "e1" });

    expect(container.querySelector("[data-test-echo-edit-odds]")).toBeNull();
  });

  it("renders nothing when isOpen is false", () => {
    const { container } = renderPanel({ context: "build", character: CHARACTER, index: 0, isOpen: false });
    expect(container.querySelector("[data-test-echo-edit-panel]")).toBeNull();
  });
});
