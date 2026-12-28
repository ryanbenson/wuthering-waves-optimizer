<template>
  <p v-if="!hasFinishedEchoes" class="text-sm opacity-70" data-test-transducer-no-finished>
    {{ t("echoes.transducer.page.noFinished") }}
  </p>
  <div v-else class="flex flex-col gap-4">
    <div v-if="echo" class="flex items-center gap-3" data-test-transducer-picked>
      <div
        class="size-14 shrink-0 rounded-full border-2 border-amber-300 bg-cover"
        :style="{ backgroundImage: `url(${echoImage})` }"></div>
      <div class="min-w-0">
        <div class="font-bold truncate">{{ echoName }}</div>
        <div class="text-xs opacity-70">
          <template v-if="echoSet">{{ setDisplayName(echoSet, getEchoSetLabelByType(echoSet)) }} · </template>
          {{ t("echoes.costN", { cost: type ?? "—" }) }}
        </div>
      </div>
    </div>
    <button
      type="button"
      class="btn btn-sm"
      :class="echo ? 'btn-outline' : 'btn-primary'"
      data-test-transducer-browse
      @click="browserRef?.triggerOpenModal()">
      {{ t(echo ? "echoes.transducer.page.chooseDifferent" : "echoes.browser.title") }}
    </button>
    <WorkspaceEchoesBrowser ref="browserRef" :character="null" :eligible="canUseTransducer" @pick="emit('select', $event)" />
  </div>
</template>

<script setup lang="ts">
// "From inventory" on the Transducer page: the echo browser, showing only the
// finished 5★ echoes Transducers work on.
import { computed, ref } from "vue";
import { useEchoEditFields } from "../composables/useEchoEditFields";
import { getEchoSetLabelByType } from "../echoes/stats";
import { canUseTransducer } from "../echoes/transducer";
import { setDisplayName } from "../i18n/displayNames";
import { useUiText } from "../i18n/ui";
import { useInventoryStore } from "../stores/inventory";
import WorkspaceEchoesBrowser from "./characterWorkspace/WorkspaceEchoesBrowser.vue";

const { t } = useUiText();

defineOptions({ name: "TransducerInventoryEcho" });

const props = defineProps<{ selectedId: string | null }>();
const emit = defineEmits<{ select: [echoId: string] }>();

const inventoryStore = useInventoryStore();
const browserRef = ref<InstanceType<typeof WorkspaceEchoesBrowser> | null>(null);

const { echo, echoSet, type, echoName, echoImage } = useEchoEditFields(() => ({
  context: "inventory",
  echoId: props.selectedId,
}));

const hasFinishedEchoes = computed(() => (inventoryStore.echoes as any[]).some((item) => canUseTransducer(item)));
</script>
