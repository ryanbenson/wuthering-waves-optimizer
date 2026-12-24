import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { defineComponent, h, nextTick, ref } from "vue";
import { mount } from "@vue/test-utils";
import CalculatorCommandBar from "../../src/components/CalculatorCommandBar.vue";
import CalculatorCommandSheet from "../../src/components/CalculatorCommandSheet.vue";
import ResultsLoadingCover from "../../src/components/ResultsLoadingCover.vue";
import { provideResultsReady } from "../../src/composables/useBuildReady";

const stats = { totalHp: 1, totalAtk: 500, totalDef: 1, totalCritRate: 0.05, totalCritDMG: 1.5, energyRegen: 1 };

describe("Live Result Bar while the build loads (#836)", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    window.matchMedia = vi.fn().mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  });

  function mountBar(props: Record<string, unknown>) {
    return mount(CalculatorCommandBar, {
      props: {
        character: "Carlotta", characterLevel: "90", target: "Stat:totalAtk", damageType: "Average",
        statKeys: ["totalAtk"], stats, buildStats: { ...stats, totalAtk: 400 }, allDamages: {}, isDetailOpen: false,
        ...props,
      } as any,
      global: {
        directives: { tooltip: {} },
        stubs: {
          CalculatorOptimizerTarget: true, CalculatorOptimizerDamageType: true, CalculatorBuildSelect: true,
          CalculatorCommandSheet: true, AppHoverZoomAvatar: true, AppRichSelect: true, WorkspaceLevelStepper: true,
        },
      },
    });
  }
  const hero = (bar: ReturnType<typeof mountBar>) => bar.get(".command-bar__hero-value").text();
  const chip = (bar: ReturnType<typeof mountBar>) => bar.get('[data-test-live-result-bar-stat="totalAtk"]');

  it("shows a dash for every number, in the bar and the phone sheet", async () => {
    const bar = mountBar({ areResultsReady: false });
    expect(hero(bar)).toBe("–");
    expect(chip(bar).text()).toContain("–");
    expect(chip(bar).text()).not.toContain("500");
    expect(bar.find("[data-test-live-result-bar-stat-split]").exists()).toBe(false);
    expect(bar.getComponent(CalculatorCommandSheet).props("statChips")).toMatchObject([{ display: "–", share: null }]);

    await bar.setProps({ areResultsReady: true });
    expect(hero(bar)).toBe("500");
    expect(chip(bar).text()).toContain("500");
    expect(bar.find("[data-test-live-result-bar-delta]").exists()).toBe(false);
  });

  it("measures a weapon change against the last final number, not a partial one", async () => {
    const bar = mountBar({ areResultsReady: true });
    await bar.setProps({ areResultsReady: false, stats: { ...stats, totalAtk: 100 } });
    expect(hero(bar)).toBe("–");
    await bar.setProps({ stats: { ...stats, totalAtk: 620 } });
    await bar.setProps({ areResultsReady: true });
    expect(hero(bar)).toBe("620");
    expect(bar.get("[data-test-live-result-bar-delta]").text()).toBe("+120");
  });
});

describe("ResultsLoadingCover", () => {
  it("hides the results and shows a spinner until they are final", async () => {
    setActivePinia(createPinia());
    const areReady = ref(true);
    const Host = defineComponent({ setup() { provideResultsReady(areReady); return () => h(ResultsLoadingCover, () => "462"); } });
    const wrapper = mount(Host);
    const isHidden = () => wrapper.get("[data-test-results-content]").classes().includes("invisible");
    const hasSpinner = () => wrapper.find("[data-test-results-spinner]").exists();
    expect([isHidden(), hasSpinner()]).toEqual([false, false]);
    areReady.value = false;
    await nextTick();
    expect([isHidden(), hasSpinner()]).toEqual([true, true]);
    areReady.value = true;
    await nextTick();
    expect([isHidden(), hasSpinner()]).toEqual([false, false]);
  });
});
