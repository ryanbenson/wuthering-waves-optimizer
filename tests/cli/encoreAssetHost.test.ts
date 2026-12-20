import { describe, expect, it } from "vitest";
import { preferEncoreStorageHost } from "../../cli/lib/api";

describe("preferEncoreStorageHost", () => {
  it("moves API resource links to the storage host", () => {
    expect(
      preferEncoreStorageHost(
        "https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_34034_UI.webp",
      ),
    ).toBe(
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_34034_UI.webp",
    );
  });

  it("leaves other links alone", () => {
    expect(preferEncoreStorageHost("https://ryanbenson.github.io/x.webp")).toBe("https://ryanbenson.github.io/x.webp");
    expect(preferEncoreStorageHost("")).toBe("");
  });
});
