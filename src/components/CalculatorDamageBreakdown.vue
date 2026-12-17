<template>
  <div class="damage-breakdown">
    <div class="font-bold mt-2 text-lg text-primary">
      {{ attackLabel }}
    </div>
    <div
      v-if="damage.totalDamageContext.type === 'healing'"
      class="damage-breakdown--healing">
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="font-bold text-secondary">
          {{ displayDamage(damage.healAmount) }}
        </span>
        = (
        <span class="text-primary">
          {{ formatPercent(damage.totalDamageContext.talentVal * 100, 10) }}
        </span>
        ×
        <span class="text-primary">
          {{ formatPlain(damage.totalDamageContext.finalAtkDefHpVal) }}
        </span>
        +
        <span class="text-primary">
          {{ formatPlain(damage.totalDamageContext.flatBase) }}
        </span>
        ) × (1 +
        <span class="text-primary">
          {{
            formatPercent(damage.totalDamageContext.totalHealBonus * 100)
          }}
        </span>
        )
      </div>
      <div class="divider mt-2"></div>
      <div class="mv-breakdown">
        <div class="total-mv">
          <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.totalMv") }}</div>
          <div class="formula bg-base-200 p-2 rounded-md font-mono">
            (
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.originalTalentVal * 100,
                  2,
                )
              }}
            </span>
            +
            <span class="text-primary">
              {{ formatPlain(damage.totalDamageContext.talentModifierAdd) }}
            </span>
            × ( 1 +
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.talentModifierMultiply * 100,
                  2,
                )
              }}
            </span>
            ) × ( 1 +
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.talentModifierSpecialMultiply * 100,
                  2,
                )
              }}
            </span>
            ) ) +
            <span class="text-primary">
              {{ formatPlain(damage.totalDamageContext.originalFlatBase) }}
            </span>
            × ( 1 +
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.talentModifierMultiply * 100,
                  2,
                )
              }}
            </span>
            ) × ( 1 +
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.talentModifierSpecialMultiply * 100,
                  2,
                )
              }}
            </span>
            )
          </div>
        </div>
        <div class="total-mv">
          <div class="font-bold mt-2 text-lg text-primary">
            {{ t("results.breakdown.totalHealingBonus") }}
          </div>
          <div class="formula bg-base-200 p-2 rounded-md font-mono">
            <span class="text-secondary">
              {{
                formatPercent(
                  damage.totalDamageContext.totalHealBonus * 100,
                  2,
                )
              }}
            </span>
          </div>
        </div>
      </div>
    </div>
    <div
      v-if="damage.totalDamageContext.type === 'shield'"
      class="damage-breakdown--shield">
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="font-bold text-secondary">
          {{ displayDamage(damage.shieldAmount) }}
        </span>
        = (
        <span class="text-primary">
          {{ formatPercent(damage.totalDamageContext.talentVal * 100, 10) }}
        </span>
        ×
        <span class="text-primary">
          {{ formatPlain(damage.totalDamageContext.finalAtkDefHpVal) }}
        </span>
        +
        <span class="text-primary">
          {{ formatPlain(damage.totalDamageContext.flatBase) }}
        </span>
        ) × (1 +
        <span class="text-primary">
          {{
            formatPercent(damage.totalDamageContext.totalShieldBonus * 100)
          }}
        </span>
        )
      </div>
      <div class="divider mt-2"></div>
      <div class="mv-breakdown">
        <div class="total-mv">
          <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.totalMv") }}</div>
          <div class="formula bg-base-200 p-2 rounded-md font-mono">
            (
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.originalTalentVal * 100,
                  2,
                )
              }}
            </span>
            +
            <span class="text-primary">
              {{ formatPlain(damage.totalDamageContext.talentModifierAdd) }}
            </span>
            × ( 1 +
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.talentModifierMultiply * 100,
                  2,
                )
              }}
            </span>
            ) ) +
            <span class="text-primary">
              {{ formatPlain(damage.totalDamageContext.originalFlatBase) }}
            </span>
            × ( 1 +
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.talentModifierMultiply * 100,
                  2,
                )
              }}
            </span>
            )
          </div>
        </div>
        <div class="total-mv">
          <div class="font-bold mt-2 text-lg text-primary">
            {{ t("results.breakdown.totalShieldBonus") }}
          </div>
          <div class="formula bg-base-200 p-2 rounded-md font-mono">
            <span class="text-secondary">
              {{
                formatPercent(
                  damage.totalDamageContext.totalShieldBonus * 100,
                  2,
                )
              }}
            </span>
          </div>
        </div>
      </div>
    </div>
    <div
      v-if="
        damage.totalDamageContext.type === 'attack' &&
        damage.totalDamageContext.isFixed === true
      "
      class="damage-breakdown--attack-fixed">
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="font-bold text-secondary">
          {{ displayDamage(damage.totalDamage) }}
        </span>
      </div>
    </div>
    <div
      v-if="
        damage.totalDamageContext.type === 'attack' &&
        damage.totalDamageContext.isFixed === false
      "
      class="damage-breakdown--attack">
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <div>
          <span class="font-bold text-secondary">
            {{ displayDamage(damage.totalDamage) }}
          </span>
          =
          <span class="text-primary">
            {{
              formatPercent(
                damage.totalDamageContext.totalTalentValue * 100,
                10,
              )
            }}
          </span>
          ×
          <span class="text-primary">
            {{ formatPlain(damage.totalDamageContext.attack) }}
          </span>
          × (1 +
          <span class="text-primary">
            {{
              formatPercent(damage.totalDamageContext.totalDmgBonus * 100)
            }}
          </span>
          ) × (1 +
          <span class="text-primary">
            {{
              formatPercent(
                damage.totalDamageContext.totalDeepenEffect * 100,
              )
            }}
          </span>
          ) × (1 +
          <span class="text-primary">
            {{
              formatPercent(
                damage.totalDamageContext.specialMultiplier * 100,
              )
            }}
          </span>
          ) × (1 +
          <span class="text-primary">
            {{
              formatPercent(
                (damage.totalDamageContext.totalDamage ?? 0) * 100,
              )
            }}
          </span>
          ) ×
          <span class="text-primary">
            {{
              formatPercent(
                damage.totalDamageContext.defenseModifier * 100,
                10,
              )
            }}
          </span>
          ×
          <span class="text-primary">
            {{ formatPercent(damage.totalDamageContext.resistValue * 100) }}
          </span>
        </div>
      </div>
      <div class="divider mt-2"></div>
      <div class="mv-breakdown">
        <div class="total-mv">
          <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.totalMv") }}</div>
          <div class="formula bg-base-200 p-2 rounded-md font-mono">
            <span class="text-secondary font-bold">
              {{
                formatPercent(
                  damage.totalDamageContext.totalTalentValue * 100,
                  2,
                )
              }}
            </span>
            = (
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.rawTotalTalent * 100,
                  2,
                )
              }}
            </span>
            +
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.talentModifierAdd * 100,
                )
              }}
            </span>
            ) × (1 +
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.talentModifierMultiply * 100,
                )
              }}
            </span>
            ) × (1 +
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.totalTalentModifierSpecialMultiply * 100,
                )
              }}
            </span>
            )
          </div>
        </div>
        <div class="defense-breakdown">
          <div class="font-bold mt-2 text-lg text-primary">
            {{ t("results.breakdown.defenseModifier") }}
          </div>
          <div class="formula bg-base-200 p-2 rounded-md font-mono">
            <span class="text-secondary font-bold">
              {{
                formatPercent(
                  damage.totalDamageContext.defenseModifier * 100,
                  10,
                )
              }}
            </span>
            = (800 + 8 ×
            <span class="text-primary">
              {{ formatPlain(damage.totalDamageContext.charLevel) }}
            </span>
            ) / (800 + 8 ×
            <span class="text-primary">
              {{ formatPlain(damage.totalDamageContext.charLevel) }}
            </span>
            + (8 ×
            <span class="text-primary">
              {{ formatPlain(damage.totalDamageContext.enemyLevel) }}
            </span>
            + 792) (1 -
            <span class="text-primary">
              {{ formatPercent(damage.totalDamageContext.defIgnore * 100) }}
            </span>
            ) × (1 -
            <span class="text-primary">
              {{
                formatPercent(damage.totalDamageContext.defReduction * 100)
              }}
            </span>
            ))
          </div>
        </div>
        <div class="font-bold mt-2 text-lg text-primary">
          {{ t("results.breakdown.resistanceModifier") }}
        </div>
        <div class="formula bg-base-200 p-2 rounded-md font-mono">
          <span class="text-secondary font-bold">
            {{ formatPercent(damage.totalDamageContext.resistValue * 100) }}
          </span>
          <template
            v-if="usesPositiveResistFormula(damage.totalDamageContext)">
            = 1 - (
            <span class="text-primary">
              {{
                formatPercent(damage.totalDamageContext.enemyResist * 100)
              }}
            </span>
            - (
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.resistanceReduction * 100,
                )
              }}
            </span>
            +
            <span class="text-primary">
              {{
                formatPercent(
                  resistanceIgnoreValue(damage.totalDamageContext) * 100,
                )
              }}
            </span>
            ))
          </template>
          <template
            v-else-if="usesNegativeBaseResistFormula(damage.totalDamageContext)">
            = 1 - (
            <span class="text-primary">
              {{
                formatPercent(damage.totalDamageContext.enemyResist * 100)
              }}
            </span>
            - (
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.resistanceReduction * 100,
                )
              }}
            </span>
            +
            <span class="text-primary">
              {{
                formatPercent(
                  resistanceIgnoreValue(damage.totalDamageContext) * 100,
                )
              }}
            </span>
            ) / 2)
          </template>
          <template v-else>
            = 1 + ((
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.resistanceReduction * 100,
                )
              }}
            </span>
            +
            <span class="text-primary">
              {{
                formatPercent(
                  resistanceIgnoreValue(damage.totalDamageContext) * 100,
                )
              }}
            </span>
            ) -
            <span class="text-primary">
              {{
                formatPercent(damage.totalDamageContext.enemyResist * 100)
              }}
            </span>
            ) / 2
          </template>
        </div>
      </div>
      <div class="total-dmg-bonus">
        <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.totalDmgBonus") }}</div>
        <div class="formula bg-base-200 p-2 rounded-md font-mono">
          <div class="font-bold text-secondary">
            {{
              formatPercent(damage.totalDamageContext.totalDmgBonus * 100)
            }}
          </div>
        </div>
      </div>
      <div class="total-dmg-bonus">
        <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.totalAmplify") }}</div>
        <div class="formula bg-base-200 p-2 rounded-md font-mono">
          <div class="font-bold text-secondary">
            {{
              formatPercent(
                damage.totalDamageContext.totalDeepenEffect * 100,
              )
            }}
          </div>
        </div>
      </div>
      <div class="total-dmg-bonus">
        <div class="font-bold mt-2 text-lg text-primary">
          {{ t("results.breakdown.totalSpecialMultiplier") }}
        </div>
        <div class="formula bg-base-200 p-2 rounded-md font-mono">
          <div class="font-bold text-secondary">
            {{
              formatPercent(
                damage.totalDamageContext.specialMultiplier * 100,
              )
            }}
          </div>
        </div>
      </div>
      <div class="total-dmg-bonus">
        <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.totalDamageMultiplier") }}</div>
        <div class="formula bg-base-200 p-2 rounded-md font-mono">
          <template
            v-if="(damage.totalDamageContext.totalDamageEndgame ?? 0) !== 0">
            <span
              class="text-secondary font-bold"
              data-test-breakdown-total-dmg-multiplier>
              {{
                formatPercent(
                  (damage.totalDamageContext.totalDamageMultiplier ?? 1) * 100,
                )
              }}
            </span>
            = (1 +
            <span class="text-primary">
              {{
                formatPercent(
                  (damage.totalDamageContext.totalDamage ?? 0) * 100,
                )
              }}
            </span>
            ) x (1 +
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.totalDamageEndgame * 100,
                )
              }}
            </span>
            )
          </template>
          <div v-else class="font-bold text-secondary">
            {{
              formatPercent(
                (damage.totalDamageContext.totalDamage ?? 0) * 100,
              )
            }}
          </div>
        </div>
      </div>
      <div class="divider"></div>
      <div class="crit-dmg">
        <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.critDamage") }}</div>
        <div class="formula bg-base-200 p-2 rounded-md font-mono">
          <span class="font-bold text-secondary">
            {{ displayDamage(damage.critDamage) }}
          </span>
          =
          <span class="text-primary">
            {{ displayDamage(damage.totalDamage) }}
          </span>
          ×
          <span class="text-primary">
            {{ formatPercent(damage.totalDamageContext.critDamage * 100) }}
          </span>
        </div>
      </div>
      <div class="avg-dmg">
        <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.averageDamage") }}</div>
        <div class="formula bg-base-200 p-2 rounded-md font-mono">
          <span class="font-bold text-secondary">
            {{ displayDamage(damage.avgDamage) }}
          </span>
          =
          <span class="text-primary">
            {{ displayDamage(damage.totalDamage) }}
          </span>
          × (1 +
          <template v-if="damage.totalDamageContext.critRate > 1">
            (
            <span class="text-primary">
              {{ formatPercent(damage.totalDamageContext.critRate * 100) }}
            </span>
            -
            <span class="text-primary">
              {{
                formatPercent(
                  (damage.totalDamageContext.critRate - 1) * 100,
                )
              }}
            </span>
            )
          </template>
          <template v-else>
            <span class="text-primary">
              {{ formatPercent(damage.totalDamageContext.critRate * 100) }}
            </span>
          </template>
          × (
          <span class="text-primary">
            {{ formatPercent(damage.totalDamageContext.critDamage * 100) }}
          </span>
          - 1))
        </div>
      </div>
    </div>
    <div
      v-if="damage.totalDamageContext.type === 'tuneBreak'"
      class="damage-breakdown--tuneBreak">
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="font-bold text-secondary">
          {{ displayDamage(damage.totalDamage) }}
        </span>
        =
        <span class="text-primary">
          {{ formatPlain(damage.totalDamageContext.levelModifier) }}
        </span>
        × (
        <span class="text-primary">
          1 +
          {{
            formatPercent(
              damage.totalDamageContext.talentModifierMultiply * 100,
              2,
            )
          }}
        </span>
        ) × (
        <span class="text-primary">
          1 +
          {{
            formatPercent(
              damage.totalDamageContext.specialMultiplier * 100,
              2,
            )
          }}
        </span>
        ) ×
        <span class="text-primary">
          {{
            formatPercent(damage.totalDamageContext.totalTalent * 100, 2)
          }}
        </span>
        ×
        <span class="text-primary">
          {{
            formatPercent(
              damage.totalDamageContext.defenseModifier * 100,
              10,
            )
          }}
        </span>
        ×
        <span class="text-primary">
          {{
            formatPercent(damage.totalDamageContext.resistModifier * 100)
          }}
        </span>
        × (
        <span class="text-primary">
          1 +
          {{ formatPercent(damage.totalDamageContext.bonusDmg * 100) }}
        </span>
        ) ×
        <span class="text-primary">
          {{ formatPlain(damage.totalDamageContext.enemyTypeMultiplier) }}
        </span>
        × (
        <span class="text-primary">
          1 +
          {{
            formatPercent(damage.totalDamageContext.tuneBreakBoost * 100)
          }}
        </span>
        )
      </div>
      <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.levelModifier") }}</div>
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="text-secondary font-bold">
          {{ formatPlain(damage.totalDamageContext.levelModifier) }}
        </span>
      </div>
      <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.dmgMultiplier") }}</div>
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="text-secondary font-bold">
          {{
            formatPercent(
              damage.totalDamageContext.talentModifierMultiply * 100,
              2,
            )
          }}
        </span>
      </div>
      <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.tuneAmp") }}</div>
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="text-secondary font-bold">
          {{ formatPlain(damage.totalDamageContext.talent) }}
        </span>
      </div>
      <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.defenseModifier") }}</div>
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="text-secondary font-bold">
          {{
            formatPercent(
              damage.totalDamageContext.defenseModifier * 100,
              10,
            )
          }}
        </span>
        = (800 + 8 ×
        <span class="text-primary">
          {{ formatPlain(damage.totalDamageContext.charLevel) }}
        </span>
        ) / (800 + 8 ×
        <span class="text-primary">
          {{ formatPlain(damage.totalDamageContext.charLevel) }}
        </span>
        + (8 ×
        <span class="text-primary">
          {{ formatPlain(damage.totalDamageContext.enemyLevel) }}
        </span>
        + 792) × (1 -
        <span class="text-primary">
          {{ formatPercent(damage.totalDamageContext.defIgnore * 100) }}
        </span>
        ) × (1 -
        <span class="text-primary">
          {{ formatPercent(damage.totalDamageContext.defReduction * 100) }}
        </span>
        ))
      </div>
      <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.resistanceModifier") }}</div>
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="text-secondary font-bold">
          {{
            formatPercent(damage.totalDamageContext.resistModifier * 100)
          }}
        </span>
        <template
          v-if="usesPositiveResistFormula(damage.totalDamageContext)">
          = 1 - (
          <span class="text-primary">
            {{ formatPercent(damage.totalDamageContext.enemyResist * 100) }}
          </span>
          - (
          <span class="text-primary">
            {{
              formatPercent(
                damage.totalDamageContext.resistanceReduction * 100,
              )
            }}
          </span>
          +
          <span class="text-primary">
            {{
              formatPercent(
                resistanceIgnoreValue(damage.totalDamageContext) * 100,
              )
            }}
          </span>
          ))
        </template>
        <template
          v-else-if="usesNegativeBaseResistFormula(damage.totalDamageContext)">
          = 1 - (
          <span class="text-primary">
            {{ formatPercent(damage.totalDamageContext.enemyResist * 100) }}
          </span>
          - (
          <span class="text-primary">
            {{
              formatPercent(
                damage.totalDamageContext.resistanceReduction * 100,
              )
            }}
          </span>
          +
          <span class="text-primary">
            {{
              formatPercent(
                resistanceIgnoreValue(damage.totalDamageContext) * 100,
              )
            }}
          </span>
          ) / 2)
        </template>
        <template v-else>
          = 1 + ((
          <span class="text-primary">
            {{
              formatPercent(
                damage.totalDamageContext.resistanceReduction * 100,
              )
            }}
          </span>
          +
          <span class="text-primary">
            {{
              formatPercent(
                resistanceIgnoreValue(damage.totalDamageContext) * 100,
              )
            }}
          </span>
          ) -
          <span class="text-primary">
            {{ formatPercent(damage.totalDamageContext.enemyResist * 100) }}
          </span>
          ) / 2
        </template>
      </div>
      <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.bonusDmg") }}</div>
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="text-secondary font-bold">
          {{ formatPercent(damage.totalDamageContext.bonusDmg * 100) }}
        </span>
      </div>
      <div class="font-bold mt-2 text-lg text-primary">
        {{ t("results.breakdown.enemyTypeMultiplier") }}
      </div>
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="text-secondary font-bold">
          {{ formatPlain(damage.totalDamageContext.enemyTypeMultiplier) }}
        </span>
      </div>
      <div class="font-bold mt-2 text-lg text-primary">{{ statDisplayName("Tune Break Boost") }}</div>
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="text-secondary font-bold">
          {{
            formatPercent(damage.totalDamageContext.tuneBreakBoost * 100)
          }}
        </span>
      </div>
      <div class="divider"></div>
      <div class="crit-dmg">
        <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.critDamage") }}</div>
        <div class="formula bg-base-200 p-2 rounded-md font-mono">
          <span class="font-bold text-secondary">
            {{ displayDamage(damage.critDamage) }}
          </span>
          =
          <span class="text-primary">
            {{ displayDamage(damage.totalDamage) }}
          </span>
          ×
          <span class="text-primary">
            {{ formatPercent(damage.totalDamageContext.critDamage * 100) }}
          </span>
        </div>
      </div>
      <div class="avg-dmg">
        <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.averageDamage") }}</div>
        <div class="formula bg-base-200 p-2 rounded-md font-mono">
          <span class="font-bold text-secondary">
            {{ displayDamage(damage.avgDamage) }}
          </span>
          =
          <span class="text-primary">
            {{ displayDamage(damage.totalDamage) }}
          </span>
          × (1 +
          <template v-if="damage.totalDamageContext.critRate > 1">
            (
            <span class="text-primary">
              {{ formatPercent(damage.totalDamageContext.critRate * 100) }}
            </span>
            -
            <span class="text-primary">
              {{
                formatPercent(
                  (damage.totalDamageContext.critRate - 1) * 100,
                )
              }}
            </span>
            )
          </template>
          <template v-else>
            <span class="text-primary">
              {{ formatPercent(damage.totalDamageContext.critRate * 100) }}
            </span>
          </template>
          × (
          <span class="text-primary">
            {{ formatPercent(damage.totalDamageContext.critDamage * 100) }}
          </span>
          - 1))
        </div>
      </div>
    </div>
    <div
      v-if="
        damage.totalDamageContext.type === 'fusionBurst' ||
        damage.totalDamageContext.type === 'spectroFrazzle' ||
        damage.totalDamageContext.type === 'aeroErosion' ||
        damage.totalDamageContext.type === 'electroFlare' ||
        damage.totalDamageContext.type === 'glacioChafe' ||
        damage.totalDamageContext.type === 'glacioBiteForte'
      "
      class="damage-breakdown--fusionBurst">
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="font-bold text-secondary">
          {{ displayDamage(damage.totalDamage) }}
        </span>
        =
        <span class="text-primary">
          {{ formatPlain(damage.totalDamageContext.levelConstant) }}
        </span>
        × (
        <span class="text-primary">
          1 +
          {{
            formatPercent(
              damage.totalDamageContext.talentModifierMultiply * 100,
              2,
            )
          }}
        </span>
        ) × (
        <span class="text-primary">
          {{
            formatInt(damage.totalDamageContext.motionValue + (damage.totalDamageContext.motionValueRage ?? 0))
          }}
        </span> ÷ 10000 )
        ×
        <span class="text-primary">
          {{
            formatPercent(
              damage.totalDamageContext.defenseModifier * 100,
              10,
            )
          }}
        </span>
        ×
        <span class="text-primary">
          {{
            formatPercent(damage.totalDamageContext.resistModifier * 100)
          }}
        </span>
        × (
        <span class="text-primary">
          1 +
          {{ formatPercent(damage.totalDamageContext.totalDeepenEffect * 100) }}
        </span>
        )
        <template
          v-if="
            damage.totalDamageContext.specialMultiplier != null &&
            damage.totalDamageContext.specialMultiplier !== 0
          ">
          × (
          <span class="text-primary">
            1 +
            {{
              formatPercent(
                damage.totalDamageContext.specialMultiplier * 100,
                2,
              )
            }}
          </span>
          )
        </template>
        <template
          v-if="
            damage.totalDamageContext.totalDamage != null &&
            damage.totalDamageContext.totalDamage !== 0
          ">
          × (
          <span class="text-primary">
            1 +
            {{
              formatPercent(
                damage.totalDamageContext.totalDamage * 100,
                2,
              )
            }}
          </span>
          )
        </template>
      </div>
      <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.levelModifier") }}</div>
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="text-secondary font-bold">
          {{ formatPlain(damage.totalDamageContext.levelConstant) }}
        </span>
      </div>
      <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.dmgMultiplier") }}</div>
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="text-secondary font-bold">
          {{
            formatPercent(
              damage.totalDamageContext.talentModifierMultiply * 100,
              2,
            )
          }}
        </span>
      </div>
      <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.motionValue") }}</div>
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="text-secondary font-bold">
          {{ formatPlain(damage.totalDamageContext.motionValue + (damage.totalDamageContext.motionValueRage ?? 0)) }}
        </span><template v-if="damage.totalDamageContext.motionValueRage"> = {{ formatPlain(damage.totalDamageContext.motionValue) }} + {{ formatPlain(damage.totalDamageContext.motionValueRage) }}</template>
      </div>
      <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.defenseModifier") }}</div>
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="text-secondary font-bold">
          {{
            formatPercent(
              damage.totalDamageContext.defenseModifier * 100,
              10,
            )
          }}
        </span>
        = (800 + 8 ×
        <span class="text-primary">
          {{ formatPlain(damage.totalDamageContext.charLevel) }}
        </span>
        ) / (800 + 8 ×
        <span class="text-primary">
          {{ formatPlain(damage.totalDamageContext.charLevel) }}
        </span>
        + (8 ×
        <span class="text-primary">
          {{ formatPlain(damage.totalDamageContext.enemyLevel) }}
        </span>
        + 792) × (1 -
        <span class="text-primary">
          {{ formatPercent(damage.totalDamageContext.defReduction * 100) }}
        </span>
        ))
      </div>
      <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.resistanceModifier") }}</div>
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="text-secondary font-bold">
          {{
            formatPercent(damage.totalDamageContext.resistModifier * 100)
          }}
        </span>
        <template
          v-if="usesPositiveResistFormula(damage.totalDamageContext)">
          = 1 - (
          <span class="text-primary">
            {{ formatPercent(damage.totalDamageContext.enemyResist * 100) }}
          </span>
          - (
          <span class="text-primary">
            {{
              formatPercent(
                damage.totalDamageContext.resistanceReduction * 100,
              )
            }}
          </span>
          +
          <span class="text-primary">
            {{
              formatPercent(
                resistanceIgnoreValue(damage.totalDamageContext) * 100,
              )
            }}
          </span>
          ))
        </template>
        <template
          v-else-if="usesNegativeBaseResistFormula(damage.totalDamageContext)">
          = 1 - (
          <span class="text-primary">
            {{ formatPercent(damage.totalDamageContext.enemyResist * 100) }}
          </span>
          - (
          <span class="text-primary">
            {{
              formatPercent(
                damage.totalDamageContext.resistanceReduction * 100,
              )
            }}
          </span>
          +
          <span class="text-primary">
            {{
              formatPercent(
                resistanceIgnoreValue(damage.totalDamageContext) * 100,
              )
            }}
          </span>
          ) / 2)
        </template>
        <template v-else>
          = 1 + ((
          <span class="text-primary">
            {{
              formatPercent(
                damage.totalDamageContext.resistanceReduction * 100,
              )
            }}
          </span>
          +
          <span class="text-primary">
            {{
              formatPercent(
                resistanceIgnoreValue(damage.totalDamageContext) * 100,
              )
            }}
          </span>
          ) -
          <span class="text-primary">
            {{ formatPercent(damage.totalDamageContext.enemyResist * 100) }}
          </span>
          ) / 2
        </template>
      </div>
      <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.totalAmplify") }}</div>
      <div class="formula bg-base-200 p-2 rounded-md font-mono">
        <span class="text-secondary font-bold">
          {{
            formatPercent(damage.totalDamageContext.totalDeepenEffect * 100)
          }}
        </span>
      </div>
      <template
        v-if="
          damage.totalDamageContext.specialMultiplier != null &&
          damage.totalDamageContext.specialMultiplier !== 0
        ">
        <div class="font-bold mt-2 text-lg text-primary">
          {{ t("results.breakdown.totalSpecialMultiplier") }}
        </div>
        <div class="formula bg-base-200 p-2 rounded-md font-mono">
          <span class="text-secondary font-bold">
            {{
              formatPercent(
                damage.totalDamageContext.specialMultiplier * 100,
              )
            }}
          </span>
        </div>
      </template>
      <template
        v-if="
          (damage.totalDamageContext.totalDamage != null &&
            damage.totalDamageContext.totalDamage !== 0) ||
          (damage.totalDamageContext.totalDamageEndgame ?? 0) !== 0
        ">
        <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.totalDamageMultiplier") }}</div>
        <div class="formula bg-base-200 p-2 rounded-md font-mono">
          <template
            v-if="(damage.totalDamageContext.totalDamageEndgame ?? 0) !== 0">
            <span
              class="text-secondary font-bold"
              data-test-breakdown-total-dmg-multiplier>
              {{
                formatPercent(
                  (damage.totalDamageContext.totalDamageMultiplier ?? 1) * 100,
                )
              }}
            </span>
            = (1 +
            <span class="text-primary">
              {{
                formatPercent(
                  (damage.totalDamageContext.totalDamage ?? 0) * 100,
                )
              }}
            </span>
            ) x (1 +
            <span class="text-primary">
              {{
                formatPercent(
                  damage.totalDamageContext.totalDamageEndgame * 100,
                )
              }}
            </span>
            )
          </template>
          <span v-else class="text-secondary font-bold">
            {{
              formatPercent(damage.totalDamageContext.totalDamage * 100)
            }}
          </span>
        </div>
      </template>
      <div class="divider"></div>
      <div class="crit-dmg">
        <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.critDamage") }}</div>
        <div class="formula bg-base-200 p-2 rounded-md font-mono">
          <span class="font-bold text-secondary">
            {{ displayDamage(damage.critDamage) }}
          </span>
          =
          <span class="text-primary">
            {{ displayDamage(damage.totalDamage) }}
          </span>
          ×
          <span class="text-primary">
            {{ formatPercent(damage.totalDamageContext.critDamage * 100) }}
          </span>
        </div>
      </div>
      <div class="avg-dmg">
        <div class="font-bold mt-2 text-lg text-primary">{{ t("results.breakdown.averageDamage") }}</div>
        <div class="formula bg-base-200 p-2 rounded-md font-mono">
          <span class="font-bold text-secondary">
            {{ displayDamage(damage.avgDamage) }}
          </span>
          =
          <span class="text-primary">
            {{ displayDamage(damage.totalDamage) }}
          </span>
          × (1 +
          <template v-if="damage.totalDamageContext.critRate > 1">
            (
            <span class="text-primary">
              {{ formatPercent(damage.totalDamageContext.critRate * 100) }}
            </span>
            -
            <span class="text-primary">
              {{
                formatPercent(
                  (damage.totalDamageContext.critRate - 1) * 100,
                )
              }}
            </span>
            )
          </template>
          <template v-else>
            <span class="text-primary">
              {{ formatPercent(damage.totalDamageContext.critRate * 100) }}
            </span>
          </template>
          × (
          <span class="text-primary">
            {{ formatPercent(damage.totalDamageContext.critDamage * 100) }}
          </span>
          - 1))
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { displayDamage } from "../utils/numbers";
import { formatInt, formatPercent, formatPlain } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";
import { statDisplayName } from "../i18n/ui/labels";

const { t } = useUiText();

defineProps<{
  character: string;
  attackKey: string;
  attackLabel: string;
  damage: Record<string, any>;
}>();

function resistanceIgnoreValue(ctx: Record<string, any> = {}): number {
  return ctx.resistanceIgnore ?? 0;
}

function totalResistancePenetration(ctx: Record<string, any> = {}): number {
  return (ctx.resistanceReduction ?? 0) + resistanceIgnoreValue(ctx);
}

/** Matches getEnemyResistValue: simple 1-(resist-pen) only while effective resist stays >= 0. */
function usesPositiveResistFormula(ctx: Record<string, any> = {}): boolean {
  const penetration = totalResistancePenetration(ctx);
  if (penetration === 0) {
    return true;
  }
  // Negative base resist always uses the halved path in getEnemyResistValue.
  if ((ctx.enemyResist ?? 0) <= 0) {
    return false;
  }
  return ctx.enemyResist - penetration >= 0;
}

/** True when base resist is already <= 0 (halve all penetration from the start). */
function usesNegativeBaseResistFormula(ctx: Record<string, any> = {}): boolean {
  return (
    totalResistancePenetration(ctx) > 0 && (ctx.enemyResist ?? 0) <= 0
  );
}
</script>
