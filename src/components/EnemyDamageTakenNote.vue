<template>
  <!-- The picked enemy's own "takes X% more ... DMG" (#827, #828): shown, never edited. -->
  <span
    v-for="entry in damageTaken ?? []"
    :key="entry.kind"
    class="badge badge-sm badge-info badge-outline gap-1 h-auto py-0.5 text-left"
    :title="t('enemy.damageTaken.hint')"
    data-test-enemy-damage-taken>
    {{ noteText(entry) }}
  </span>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import type { EnemyDamageTaken } from "../enemies/damageTaken";

defineProps<{ damageTaken: EnemyDamageTaken[] | null | undefined }>();

const { t } = useUiText();

function noteText({ kind, value, except }: EnemyDamageTaken): string {
  if (except) return t(`enemy.damageTaken.${kind}Except`, { value, status: t(`customBuffs.status.${except}`) });
  return t(`enemy.damageTaken.${kind}`, { value });
}
</script>
