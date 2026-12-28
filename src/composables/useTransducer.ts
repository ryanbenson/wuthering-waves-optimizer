import { computed, ref } from "vue";
import { copyEcho } from "../echoes/echoCopy";
import {
  rerollSubstats,
  substatFields,
  transducerCost,
  type EchoSubstat,
} from "../echoes/transducer";
import { ECHO_SUBSTAT_SLOTS } from "../echoes/tuningOdds";
import { useCharacterStore } from "../stores/character";
import { useInventoryStore } from "../stores/inventory";
import { randomString } from "../utils/strings";
import { useEchoEditFields, type EchoEditTarget } from "./useEchoEditFields";

const NO_LOCKS = () => Array.from({ length: ECHO_SUBSTAT_SLOTS }, () => false);

/**
 * One Transducer session on an echo (ADR 0072). It works on a copy of the
 * substats: nothing reaches the stores until saveCopy or replaceOriginal.
 */
export function useTransducer(getTarget: () => EchoEditTarget) {
  const inventoryStore = useInventoryStore();
  const characterStore = useCharacterStore();
  const fields = useEchoEditFields(getTarget);

  const original = ref<EchoSubstat[]>([]);
  const current = ref<EchoSubstat[]>([]);
  /** The latest reroll, until it's kept or rerolled over. */
  const rolled = ref<EchoSubstat[] | null>(null);
  const locked = ref<boolean[]>(NO_LOCKS());
  const spent = ref(0);

  const lockedCount = computed(() => locked.value.filter(Boolean).length);
  const cost = computed(() => transducerCost(lockedCount.value));

  /** What saving would write: the new roll when one is showing. */
  const result = computed(() => rolled.value ?? current.value);
  const hasChanges = computed(() =>
    result.value.some(([stat, value], i) => stat !== original.value[i][0] || value !== original.value[i][1]),
  );

  const isEchoLocked = computed(() => Boolean((fields.currentEcho.value as { locked?: boolean } | null)?.locked));

  /** Characters whose echo would change if the original is replaced. */
  const equippedOn = computed<string[]>(() => {
    const target = getTarget();
    const id = fields.echoId.value;
    const characters = new Set<string>(id ? inventoryStore.getEchoEquippedChars(id) : []);
    if (target.context === "build") characters.add(target.character);
    return [...characters];
  });

  function backToOriginal() {
    current.value = original.value;
    rolled.value = null;
    locked.value = NO_LOCKS();
    spent.value = 0;
  }

  /** Starts a new session from the echo as it is now. */
  function start() {
    original.value = fields.slots.map((slot) => [slot.type.value, Number(slot.value.value)]);
    backToOriginal();
  }

  function toggleLock(index: number) {
    locked.value = locked.value.map((isLocked, i) => (i === index ? !isLocked : isLocked));
  }

  function reroll() {
    if (cost.value == null) return;
    rolled.value = rerollSubstats(current.value, locked.value);
    spent.value += cost.value;
  }

  function keepRoll() {
    if (!rolled.value) return;
    current.value = rolled.value;
    rolled.value = null;
  }

  /** Adds the result to the inventory as a new echo; the original isn't touched. */
  function saveCopy() {
    const source = fields.currentEcho.value ?? {
      echo: fields.echo.value,
      echoSet: fields.echoSet.value,
      rank: fields.rank.value,
      stat: fields.stat.value,
      type: fields.type.value,
    };
    inventoryStore.saveEcho({ ...copyEcho(source, randomString()), ...substatFields(result.value) });
  }

  /** Writes the result onto the echo itself. False if it's locked in the inventory. */
  function replaceOriginal(): boolean {
    if (isEchoLocked.value) return false;
    const target = getTarget();
    const patch = substatFields(result.value);
    if (fields.currentEcho.value) {
      inventoryStore.patchEcho(fields.echoId.value, patch);
    } else if (target.context === "build") {
      characterStore.setCharacterData(target.character, { echoes: { [target.index]: patch } });
    } else {
      return false;
    }
    return true;
  }

  return {
    ...fields,
    current,
    rolled,
    locked,
    lockedCount,
    spent,
    cost,
    result,
    hasChanges,
    isEchoLocked,
    equippedOn,
    start,
    startOver: backToOriginal,
    toggleLock,
    reroll,
    keepRoll,
    saveCopy,
    replaceOriginal,
  };
}
