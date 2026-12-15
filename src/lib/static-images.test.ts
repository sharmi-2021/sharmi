import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TRUST_PHOTOS } from "./trust-photos";
import { CAUSES } from "./portal";

const inPublic = (url: string) => existsSync(join(process.cwd(), "public", url));

describe("static site images", () => {
  it("every trust photo is a file in /public", () => {
    for (const photo of TRUST_PHOTOS) {
      expect(photo.src.startsWith("/trust/")).toBe(true);
      expect(inPublic(photo.src)).toBe(true);
    }
  });

  it("every default cause photo is a file in /public", () => {
    for (const cause of CAUSES) expect(inPublic(cause.image)).toBe(true);
  });

  it("the logo and photo placeholder are files in /public", () => {
    expect(inPublic("/brand/shalom-logo.png")).toBe(true);
    expect(inPublic("/brand/photo-placeholder.svg")).toBe(true);
  });
});
