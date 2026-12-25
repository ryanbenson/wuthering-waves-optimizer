import { describe, it, expect } from "vitest";
import {
  generateLoadouts,
  normalizeLoadoutFormat,
  normalizeSetFormat,
  loadoutMatchesSetFormat,
  getOptimizerLoadoutKey,
  getOptimizerLoadoutHash,
  hashOptimizerLoadoutKey,
  normalizeOptimizerLoadout,
  resolveOptimizerEmptyReason,
  splitOptimizerWorkerCount,
  OPTIMIZER_EMPTY_REASON_MESSAGES,
  type OptimizerSetFormat,
} from "../../src/calculator/optimizer";

function makeEcho(echo: string, type: number, echoId: string) {
  return { echo, type, echoId, echoSet: "TestSet", rank: 5, stat: "ATK" };
}

function costSignature(loadout: { type: number }[]): string {
  return loadout
    .map((e) => Number(e.type))
    .sort((a, b) => b - a)
    .join("");
}

describe("normalizeLoadoutFormat", () => {
  it("returns Any for missing or invalid values", () => {
    expect(normalizeLoadoutFormat(undefined)).toBe("Any");
    expect(normalizeLoadoutFormat(null)).toBe("Any");
    expect(normalizeLoadoutFormat("999")).toBe("Any");
  });

  it("accepts valid formats", () => {
    expect(normalizeLoadoutFormat("Any")).toBe("Any");
    expect(normalizeLoadoutFormat("43311")).toBe("43311");
    expect(normalizeLoadoutFormat("44111")).toBe("44111");
  });
});

function collectLoadouts(
  echoes: ReturnType<typeof makeEcho>[],
  mainEchoKeys: string[],
  format: "Any" | "43311" | "44111",
) {
  const loadouts: ReturnType<typeof makeEcho>[][] = [];
  for (const loadout of generateLoadouts(
    echoes,
    mainEchoKeys,
    0,
    [],
    0,
    new Set(),
    new Set(),
    format,
  )) {
    // generateLoadouts mutates the combo array; clone each yield
    loadouts.push(JSON.parse(JSON.stringify(loadout)));
  }
  return loadouts;
}

describe("generateLoadouts loadout formats", () => {
  const echoes = [
    makeEcho("Main4", 4, "m4"),
    makeEcho("Main3", 3, "m3"),
    makeEcho("FourA", 4, "f4a"),
    makeEcho("ThreeA", 3, "t3a"),
    makeEcho("ThreeB", 3, "t3b"),
    makeEcho("OneA", 1, "o1a"),
    makeEcho("OneB", 1, "o1b"),
    makeEcho("OneC", 1, "o1c"),
  ];

  it("Any still yields partial and full loadouts", () => {
    const loadouts = collectLoadouts(echoes, ["Main4"], "Any");
    expect(loadouts.length).toBeGreaterThan(0);
    expect(loadouts.some((l) => l.length < 5)).toBe(true);
    expect(loadouts.some((l) => l.length === 5)).toBe(true);
    expect(loadouts.every((l) => l[0].echo === "Main4")).toBe(true);
  });

  it("43311 only yields five-echo loadouts with costs 4,3,3,1,1", () => {
    const loadouts = collectLoadouts(echoes, ["Main4"], "43311");
    expect(loadouts.length).toBeGreaterThan(0);
    for (const loadout of loadouts) {
      expect(loadout).toHaveLength(5);
      expect(loadout[0].echo).toBe("Main4");
      expect(costSignature(loadout)).toBe("43311");
    }
  });

  it("44111 only yields five-echo loadouts with costs 4,4,1,1,1", () => {
    const loadouts = collectLoadouts(echoes, ["Main4"], "44111");
    expect(loadouts.length).toBeGreaterThan(0);
    for (const loadout of loadouts) {
      expect(loadout).toHaveLength(5);
      expect(loadout[0].echo).toBe("Main4");
      expect(costSignature(loadout)).toBe("44111");
    }
  });

  it("allows a 3-cost main echo with 44111 but yields no loadouts", () => {
    const loadouts = collectLoadouts(echoes, ["Main3"], "44111");
    expect(loadouts).toHaveLength(0);
  });

  it("allows a 3-cost main echo with 43311 and yields matching loadouts", () => {
    const loadouts = collectLoadouts(echoes, ["Main3"], "43311");
    expect(loadouts.length).toBeGreaterThan(0);
    for (const loadout of loadouts) {
      expect(loadout[0].echo).toBe("Main3");
      expect(costSignature(loadout)).toBe("43311");
    }
  });
});

describe("optimizer loadout hash dedupe", () => {
  it("hashes the same signature to the same safe-integer number", () => {
    const key = "Foo:Set:4:5:ATK:Crit Rate:10.5||||";
    const hash = hashOptimizerLoadoutKey(key);
    expect(hashOptimizerLoadoutKey(key)).toBe(hash);
    expect(typeof hash).toBe("number");
    expect(Number.isSafeInteger(hash)).toBe(true);
  });

  it("produces well-distributed hashes across many distinct keys (no BigInt, no collisions in a large sample)", () => {
    const seen = new Set<number>();
    const n = 50000;
    for (let i = 0; i < n; i++) {
      const key = `Echo${i}:Set${i % 7}:${(i % 4) + 1}:5:ATK:Crit Rate:${(i % 100) / 10}||||`;
      seen.add(hashOptimizerLoadoutKey(key));
    }
    expect(seen.size).toBe(n);
  });

  it("collapses identical-stat copies and order variants to one hash", () => {
    const main = makeEcho("Main4", 4, "m4");
    const a1 = {
      ...makeEcho("OneA", 1, "o1a"),
      echoSubStatsType1: "Crit Rate",
      echoSubStatsValue1: 10.5,
    };
    const a2 = {
      ...makeEcho("OneA", 1, "o1a-copy"),
      echoSubStatsType1: "Crit Rate",
      echoSubStatsValue1: 10.5,
    };
    const b = makeEcho("OneB", 1, "o1b");

    const loadout1 = normalizeOptimizerLoadout([main, a1, b]);
    const loadout2 = normalizeOptimizerLoadout([main, b, a2]);

    expect(getOptimizerLoadoutKey(loadout1)).toBe(getOptimizerLoadoutKey(loadout2));
    expect(getOptimizerLoadoutHash(loadout1)).toBe(getOptimizerLoadoutHash(loadout2));
  });

  it("keeps distinct rolls as distinct hashes", () => {
    const main = makeEcho("Main4", 4, "m4");
    const low = {
      ...makeEcho("OneA", 1, "o1a"),
      echoSubStatsType1: "Crit Rate",
      echoSubStatsValue1: 6.3,
    };
    const high = {
      ...makeEcho("OneA", 1, "o1a-copy"),
      echoSubStatsType1: "Crit Rate",
      echoSubStatsValue1: 10.5,
    };
    const b = makeEcho("OneB", 1, "o1b");

    expect(getOptimizerLoadoutHash([main, low, b])).not.toBe(
      getOptimizerLoadoutHash([main, high, b]),
    );
  });
});

describe("resolveOptimizerEmptyReason", () => {
  it("reports empty inventory first", () => {
    expect(
      resolveOptimizerEmptyReason({
        inventoryCount: 0,
        setFilteredCount: 0,
        generatedCount: 0,
      }),
    ).toBe("no-inventory");
  });

  it("reports missing set echoes when inventory has items", () => {
    expect(
      resolveOptimizerEmptyReason({
        inventoryCount: 12,
        setFilteredCount: 0,
        generatedCount: 0,
      }),
    ).toBe("no-set-echoes");
  });

  it("reports filtering when loadouts were generated but none ranked", () => {
    expect(
      resolveOptimizerEmptyReason({
        inventoryCount: 12,
        setFilteredCount: 8,
        generatedCount: 100,
      }),
    ).toBe("filtered");
  });

  it("falls back when echoes exist but no loadouts were generated", () => {
    expect(
      resolveOptimizerEmptyReason({
        inventoryCount: 12,
        setFilteredCount: 8,
        generatedCount: 0,
      }),
    ).toBe("none-found");
  });

  it("has a message for every reason", () => {
    for (const reason of [
      "no-inventory",
      "no-set-echoes",
      "filtered",
      "none-found",
    ] as const) {
      expect(OPTIMIZER_EMPTY_REASON_MESSAGES[reason].length).toBeGreaterThan(0);
    }
  });
});

function collectShardedLoadouts(
  echoes: ReturnType<typeof makeEcho>[],
  mainEchoKeys: string[],
  format: "Any" | "43311" | "44111",
  shardIndex: number,
  shardCount: number,
) {
  const loadouts: ReturnType<typeof makeEcho>[][] = [];
  for (const loadout of generateLoadouts(
    echoes,
    mainEchoKeys,
    0,
    [],
    0,
    new Set(),
    new Set(),
    format,
    undefined,
    shardIndex,
    shardCount,
  )) {
    loadouts.push(JSON.parse(JSON.stringify(loadout)));
  }
  return loadouts;
}

function sortedKeys(loadouts: ReturnType<typeof makeEcho>[][]): string[] {
  return loadouts.map((l) => getOptimizerLoadoutKey(l)).sort();
}

describe("generateLoadouts sharding", () => {
  // Distinct substats on each MainX copy so their signatures differ — keeps this test's
  // "no loss or duplication" assertion clean of the incidental stat-identical-echo
  // duplicates that getOptimizerLoadoutHash dedup is separately meant to handle.
  const echoes = [
    {
      ...makeEcho("MainX", 4, "mx1"),
      echoSubStatsType1: "Crit Rate",
      echoSubStatsValue1: 1,
    },
    {
      ...makeEcho("MainX", 4, "mx2"),
      echoSubStatsType1: "Crit Rate",
      echoSubStatsValue1: 2,
    },
    {
      ...makeEcho("MainX", 4, "mx3"),
      echoSubStatsType1: "Crit Rate",
      echoSubStatsValue1: 3,
    },
    makeEcho("FourA", 4, "f4a"),
    makeEcho("ThreeA", 3, "t3a"),
    makeEcho("ThreeB", 3, "t3b"),
    makeEcho("OneA", 1, "o1a"),
    makeEcho("OneB", 1, "o1b"),
  ];

  it("shardCount=1 matches unsharded output (main-echo mode)", () => {
    const base = sortedKeys(collectLoadouts(echoes, ["MainX"], "Any"));
    const sharded = sortedKeys(
      collectShardedLoadouts(echoes, ["MainX"], "Any", 0, 1),
    );
    expect(sharded).toEqual(base);
  });

  it("shardCount=1 matches unsharded output (no main echo)", () => {
    const base = sortedKeys(collectLoadouts(echoes, [], "Any"));
    const sharded = sortedKeys(collectShardedLoadouts(echoes, [], "Any", 0, 1));
    expect(sharded).toEqual(base);
  });

  it("shards partition main-echo branches without loss or duplication", () => {
    const base = sortedKeys(collectLoadouts(echoes, ["MainX"], "Any"));
    const shardCount = 3;
    const unionKeys = Array.from({ length: shardCount }, (_, i) =>
      collectShardedLoadouts(echoes, ["MainX"], "Any", i, shardCount),
    )
      .flat()
      .map((l) => getOptimizerLoadoutKey(l))
      .sort();
    expect(unionKeys).toEqual(base);
  });

  it("shards partition top-level branches without loss or duplication (no main echo)", () => {
    const base = sortedKeys(collectLoadouts(echoes, [], "Any"));
    const shardCount = 3;
    const unionKeys = Array.from({ length: shardCount }, (_, i) =>
      collectShardedLoadouts(echoes, [], "Any", i, shardCount),
    )
      .flat()
      .map((l) => getOptimizerLoadoutKey(l))
      .sort();
    expect(unionKeys).toEqual(base);
  });
});

describe("splitOptimizerWorkerCount", () => {
  it("keeps a single generator shard until 16 total workers", () => {
    expect(splitOptimizerWorkerCount(2)).toEqual({
      generatorCount: 1,
      processorCount: 1,
    });
    expect(splitOptimizerWorkerCount(4)).toEqual({
      generatorCount: 1,
      processorCount: 3,
    });
    expect(splitOptimizerWorkerCount(8)).toEqual({
      generatorCount: 1,
      processorCount: 7,
    });
  });

  it("scales generator shards up for larger totals", () => {
    expect(splitOptimizerWorkerCount(16)).toEqual({
      generatorCount: 2,
      processorCount: 14,
    });
    expect(splitOptimizerWorkerCount(32)).toEqual({
      generatorCount: 4,
      processorCount: 28,
    });
  });
});

describe("normalizeSetFormat", () => {
  it("returns Any for missing or invalid values", () => {
    expect(normalizeSetFormat(undefined)).toBe("Any");
    expect(normalizeSetFormat(null)).toBe("Any");
    expect(normalizeSetFormat("4/1")).toBe("Any");
  });

  it("accepts valid set formats", () => {
    expect(normalizeSetFormat("Any")).toBe("Any");
    expect(normalizeSetFormat("5")).toBe("5");
    expect(normalizeSetFormat("2/3")).toBe("2/3");
    expect(normalizeSetFormat("2/2/1")).toBe("2/2/1");
  });
});

describe("generateLoadouts set formats (#446)", () => {
  function makeSetEcho(echo: string, type: number, echoId: string, echoSet: string) {
    return { echo, type, echoId, echoSet, rank: 5, stat: "ATK" };
  }

  function setCountSignature(loadout: { echoSet: string }[]): string {
    const counts = new Map<string, number>();
    for (const e of loadout) {
      counts.set(e.echoSet, (counts.get(e.echoSet) ?? 0) + 1);
    }
    return [...counts.values()].sort((a, b) => b - a).join("/");
  }

  function collectWithSetFormat(
    echoes: any[],
    mainEchoKeys: string[],
    loadoutFormat: "Any" | "43311" | "44111",
    setFormat: OptimizerSetFormat,
    shardIndex = 0,
    shardCount = 1,
  ) {
    return Array.from(
      generateLoadouts(
        echoes,
        mainEchoKeys,
        0,
        [],
        0,
        new Set(),
        new Set(),
        loadoutFormat,
        undefined,
        shardIndex,
        shardCount,
        setFormat,
      ),
      (loadout: any[]) => loadout.slice(),
    );
  }

  const mixedEchoes = [
    // VoidThunder: 2pc + 5pc set (5 echoes available)
    makeSetEcho("BossVT", 4, "vt4", "VoidThunder"),
    makeSetEcho("EliteVT1", 3, "vt3_1", "VoidThunder"),
    makeSetEcho("EliteVT2", 3, "vt3_2", "VoidThunder"),
    makeSetEcho("CommonVT1", 1, "vt1_1", "VoidThunder"),
    makeSetEcho("CommonVT2", 1, "vt1_2", "VoidThunder"),
    // MoltenRift: 2pc + 5pc set (3 echoes available)
    makeSetEcho("BossMR", 4, "mr4", "MoltenRift"),
    makeSetEcho("EliteMR1", 3, "mr3_1", "MoltenRift"),
    makeSetEcho("CommonMR1", 1, "mr1_1", "MoltenRift"),
    // CrownofValor: 3pc-only set (5 echoes available — no 2pc or 5pc bonus)
    makeSetEcho("BossCV", 4, "cv4", "CrownofValor"),
    makeSetEcho("EliteCV1", 3, "cv3_1", "CrownofValor"),
    makeSetEcho("EliteCV2", 3, "cv3_2", "CrownofValor"),
    makeSetEcho("CommonCV1", 1, "cv1_1", "CrownofValor"),
    makeSetEcho("CommonCV2", 1, "cv1_2", "CrownofValor"),
    // ShadowofShatteredDreams: 1pc-only set
    makeSetEcho("CommonSSD1", 1, "ssd1_1", "ShadowofShatteredDreams"),
  ];

  it("5 yields only complete 5-echo loadouts for sets with a 5pc bonus and matches brute-force filter", () => {
    const prunedLoadouts = collectWithSetFormat(mixedEchoes, [], "Any", "5");
    const pruned = prunedLoadouts.map((l) => getOptimizerLoadoutKey(l)).sort();
    const bruteForce = collectWithSetFormat(mixedEchoes, [], "Any", "Any")
      .filter((l) => loadoutMatchesSetFormat(l, "5"))
      .map((l) => getOptimizerLoadoutKey(l))
      .sort();
    expect(pruned.length).toBeGreaterThan(0);
    expect(pruned).toEqual(bruteForce);
    for (const loadout of prunedLoadouts) {
      expect(loadout.length).toBe(5);
      expect(setCountSignature(loadout)).toBe("5");
      expect(loadout.every((e) => e.echoSet === "VoidThunder")).toBe(true);
    }
    // 5 CrownofValor has no 5-piece bonus and must be rejected.
    expect(
      loadoutMatchesSetFormat(
        mixedEchoes.filter((e) => e.echoSet === "CrownofValor"),
        "5",
      ),
    ).toBe(false);
  });

  it("2/3 yields only 3pc-set + 2pc-set loadouts (never dead 2pc or 3pc groups) and matches brute-force filter", () => {
    const prunedLoadouts = collectWithSetFormat(mixedEchoes, ["BossCV"], "Any", "2/3");
    const pruned = prunedLoadouts.map((l) => getOptimizerLoadoutKey(l)).sort();
    const bruteForce = collectWithSetFormat(mixedEchoes, ["BossCV"], "Any", "Any")
      .filter((l) => loadoutMatchesSetFormat(l, "2/3"))
      .map((l) => getOptimizerLoadoutKey(l))
      .sort();
    expect(pruned.length).toBeGreaterThan(0);
    expect(pruned).toEqual(bruteForce);
    for (const loadout of prunedLoadouts) {
      expect(loadout.length).toBe(5);
      expect(setCountSignature(loadout)).toBe("3/2");
      const cvCount = loadout.filter((e) => e.echoSet === "CrownofValor").length;
      expect(cvCount).toBe(3);
    }
    // 3 VoidThunder + 2 CrownofValor leaves CrownofValor inactive -> rejected.
    expect(
      loadoutMatchesSetFormat(
        [
          makeSetEcho("A", 4, "1", "VoidThunder"),
          makeSetEcho("B", 3, "2", "VoidThunder"),
          makeSetEcho("C", 1, "3", "VoidThunder"),
          makeSetEcho("D", 3, "4", "CrownofValor"),
          makeSetEcho("E", 1, "5", "CrownofValor"),
        ],
        "2/3",
      ),
    ).toBe(false);
    // 3 VoidThunder + 2 MoltenRift has no 3pc set bonus -> rejected.
    expect(
      loadoutMatchesSetFormat(
        [
          makeSetEcho("A", 4, "1", "VoidThunder"),
          makeSetEcho("B", 3, "2", "VoidThunder"),
          makeSetEcho("C", 1, "3", "VoidThunder"),
          makeSetEcho("D", 3, "4", "MoltenRift"),
          makeSetEcho("E", 1, "5", "MoltenRift"),
        ],
        "2/3",
      ),
    ).toBe(false);
  });

  it("2/2/1 yields strictly 2+2+1 loadouts with two active 2pc bonuses and matches brute-force filter", () => {
    const prunedLoadouts = collectWithSetFormat(mixedEchoes, ["BossVT"], "Any", "2/2/1");
    const pruned = prunedLoadouts.map((l) => getOptimizerLoadoutKey(l)).sort();
    const bruteForce = collectWithSetFormat(mixedEchoes, ["BossVT"], "Any", "Any")
      .filter((l) => loadoutMatchesSetFormat(l, "2/2/1"))
      .map((l) => getOptimizerLoadoutKey(l))
      .sort();
    expect(pruned.length).toBeGreaterThan(0);
    expect(pruned).toEqual(bruteForce);
    for (const loadout of prunedLoadouts) {
      expect(loadout.length).toBe(5);
      expect(setCountSignature(loadout)).toBe("2/2/1");
      const vtCount = loadout.filter((e) => e.echoSet === "VoidThunder").length;
      const mrCount = loadout.filter((e) => e.echoSet === "MoltenRift").length;
      expect(vtCount).toBe(2);
      expect(mrCount).toBe(2);
    }
    // 2 CrownofValor + 2 VoidThunder + 1 other only activates one 2pc bonus -> rejected.
    expect(
      loadoutMatchesSetFormat(
        [
          makeSetEcho("A", 4, "1", "CrownofValor"),
          makeSetEcho("B", 3, "2", "CrownofValor"),
          makeSetEcho("C", 3, "3", "VoidThunder"),
          makeSetEcho("D", 1, "4", "VoidThunder"),
          makeSetEcho("E", 1, "5", "ShadowofShatteredDreams"),
        ],
        "2/2/1",
      ),
    ).toBe(false);
    // 3+2 builds are not returned under strict 2/2/1.
    expect(
      loadoutMatchesSetFormat(
        [
          makeSetEcho("A", 4, "1", "VoidThunder"),
          makeSetEcho("B", 3, "2", "VoidThunder"),
          makeSetEcho("C", 1, "3", "VoidThunder"),
          makeSetEcho("D", 3, "4", "MoltenRift"),
          makeSetEcho("E", 1, "5", "MoltenRift"),
        ],
        "2/2/1",
      ),
    ).toBe(false);
  });

  it("combines setFormat with loadoutFormat (43311) and shards without loss or duplication", () => {
    const baseLoadouts = collectWithSetFormat(mixedEchoes, ["BossCV"], "43311", "2/3");
    expect(baseLoadouts.length).toBeGreaterThan(0);
    for (const loadout of baseLoadouts) {
      expect(costSignature(loadout)).toBe("43311");
      expect(setCountSignature(loadout)).toBe("3/2");
    }

    const sharded = Array.from({ length: 3 }, (_, i) =>
      collectWithSetFormat(mixedEchoes, [], "Any", "2/2/1", i, 3),
    )
      .flat()
      .map((l) => getOptimizerLoadoutKey(l))
      .sort();
    const unsharded = collectWithSetFormat(mixedEchoes, [], "Any", "2/2/1")
      .map((l) => getOptimizerLoadoutKey(l))
      .sort();
    expect(sharded).toEqual(unsharded);
  });

  it("handles echoes with empty echoSet across all set formats consistently with brute force", () => {
    const echoesWithEmpty = [
      ...mixedEchoes,
      makeSetEcho("CommonEmpty1", 1, "empty1", ""),
      makeSetEcho("CommonEmpty2", 1, "empty2", ""),
    ];
    for (const fmt of ["5", "2/3", "2/2/1"] as const) {
      const pruned = collectWithSetFormat(echoesWithEmpty, [], "Any", fmt)
        .map((l) => getOptimizerLoadoutKey(l))
        .sort();
      const bruteForce = collectWithSetFormat(echoesWithEmpty, [], "Any", "Any")
        .filter((l) => loadoutMatchesSetFormat(l, fmt))
        .map((l) => getOptimizerLoadoutKey(l))
        .sort();
      expect(pruned).toEqual(bruteForce);
    }
    expect(
      loadoutMatchesSetFormat(
        [
          makeSetEcho("A", 4, "1", "VoidThunder"),
          makeSetEcho("B", 3, "2", "VoidThunder"),
          makeSetEcho("C", 3, "3", "MoltenRift"),
          makeSetEcho("D", 1, "4", "MoltenRift"),
          makeSetEcho("E", 1, "5", ""),
        ],
        "2/2/1",
      ),
    ).toBe(true);
    expect(
      loadoutMatchesSetFormat(
        [
          makeSetEcho("A", 4, "1", "VoidThunder"),
          makeSetEcho("B", 3, "2", "VoidThunder"),
          makeSetEcho("C", 3, "3", "CrownofValor"),
          makeSetEcho("D", 1, "4", ""),
          makeSetEcho("E", 1, "5", ""),
        ],
        "2/2/1",
      ),
    ).toBe(false);
  });
});
