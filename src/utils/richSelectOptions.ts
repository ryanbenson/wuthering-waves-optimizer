import type { AppRichSelectOption } from "../components/AppRichSelect.vue";
import { echoSetLabelMap, getEchoSetIconByType } from "../echoes/stats";
import { echoSearchText } from "./echoNameSearch";
import { echoDisplayName, setBonusDisplayName, setDisplayName } from "../i18n/displayNames";

type EchoListItem = {
  key: string;
  name: string;
  image?: string | null;
};

type EchoBuckets = Record<string, EchoListItem[]>;

const ECHO_GROUPS = ["Calamity", "Overlord", "Elite", "Common"] as const;

/** Grouped echo options with icons for AppRichSelect. */
export function buildEchoSelectOptions(
  buckets: EchoBuckets,
): AppRichSelectOption[] {
  return ECHO_GROUPS.flatMap((group) =>
    (buckets[group] ?? []).map((echo) => ({
      value: echo.key,
      // In the chosen language (#783); the search still finds the English name.
      label: echoDisplayName(echo.key, echo.name),
      searchText: echoSearchText(echo.key, echo.name),
      group,
      image: echo.image ?? null,
    })),
  );
}

/** Echo set options with set icons. */
export function buildEchoSetSelectOptions(
  setKeys: string[],
): AppRichSelectOption[] {
  // Set keys or full bonus labels ("Freezing Frost 5 Set"); shown in the
  // chosen language (#783), and the search still finds the English.
  return setKeys.map((key) => {
    const english = echoSetLabelMap[key] ?? key;
    return {
      value: key,
      label: echoSetLabelMap[key] ? setDisplayName(key, english) : setBonusDisplayName(key),
      searchText: english,
      image: getEchoSetIconByType(key) || null,
    };
  });
}

/** Simple label/value options (levels, costs, refinements, etc.). */
export function buildSimpleSelectOptions(
  values: ReadonlyArray<string | number>,
  labelFn?: (value: string | number) => string,
): AppRichSelectOption[] {
  return values.map((value) => ({
    value,
    label: labelFn ? labelFn(value) : String(value),
  }));
}
