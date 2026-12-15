import { describe, expect, it } from "vitest";
import { causeSchema, causesSchema, DEFAULT_CAUSES, causeImage } from "./causes";
import { CAUSES } from "./portal";

describe("cause photo fallbacks", () => {
  it("default causes use static photos from /public, not database or CDN links", () => {
    expect(DEFAULT_CAUSES.map(c => causeImage(c))).toEqual([
      "/causes/education-center-group.jpg",
      "/causes/elder-care-blanket.jpg",
      "/causes/relief-woman-supplies.jpg",
      "/causes/mahardar-village-group.jpg",
    ]);
  });
  it("an uploaded photo whose link is missing falls back to a static photo", () => {
    const uploaded = { ...DEFAULT_CAUSES[0]!, imagePath: "photo.jpg", defaultImage: null, url: "" };
    expect(causeImage(uploaded, 2)).toBe("/causes/relief-woman-supplies.jpg");
  });
});

describe("editable causes", () => {
  it("preserves all existing causes before admins save changes", () => {
    expect(DEFAULT_CAUSES.map(c => ({ title: c.title, badge: c.badge, text: c.text, image: causeImage(c) }))).toEqual(CAUSES.map(c => ({ ...c })));
  });
  it("accepts updated text and an uploaded photo", () => {
    const updated = causeSchema.parse({ ...DEFAULT_CAUSES[0], title: "Community meals", text: "Fresh meals for elders", imagePath: "meal-photo.jpeg", defaultImage: null });
    expect(causeSchema.parse(updated)).toEqual(updated);
    expect(causeImage({ ...updated, url: "https://example.org/photo.jpeg" })).toBe("https://example.org/photo.jpeg");
  });
  it("requires a photo for a new cause and nonempty content", () => {
    expect(causeSchema.safeParse({ ...DEFAULT_CAUSES[0], imagePath: null, defaultImage: null }).success).toBe(false);
    for (const field of ["title", "badge", "text"]) expect(causeSchema.safeParse({ ...DEFAULT_CAUSES[0], [field]: " " }).success).toBe(false);
  });
  it("allows removing causes without restoring defaults", () => expect(causesSchema.parse([])).toEqual([]));
  it("rejects duplicate cause identities", () => expect(causesSchema.safeParse([DEFAULT_CAUSES[0], DEFAULT_CAUSES[0]]).success).toBe(false));
});