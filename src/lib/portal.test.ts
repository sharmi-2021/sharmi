import { describe, expect, it } from "vitest";
import { HERO_IMPACT, IMPACT } from "./portal";
import { volunteerSchema } from "./volunteer-schema";

describe("user-provided impact totals", () => {
  it("records 50 children supported", () => expect(IMPACT[0].n).toBe(50));
  it("records 15 elders sheltered and cared for", () => expect(IMPACT[1].n).toBe(15));
  it("records 50 free meals served", () => expect(IMPACT[2].n).toBe(50));
});
describe("user-provided hero impact totals", () => {
  it("records 50 daily meals", () => expect(HERO_IMPACT.find((m) => m.kind === "meals")?.n).toBe(50));
  it("records 15 sheltered elders", () => expect(HERO_IMPACT.find((m) => m.kind === "elders")?.n).toBe(15));
  it("records 50 educated children", () => expect(HERO_IMPACT.find((m) => m.kind === "children")?.n).toBe(50));
});
describe("volunteer registration validation", () => {
  const valid = { full_name: "Community Volunteer", phone: "+91 90000 00000", email: "volunteer@example.org", city: "Sivakasi", interest: "Teaching" };
  it("accepts all requested interest areas", () => {
    for (const interest of ["Teaching", "Healthcare Support", "Event Organizing", "Elder Care"]) expect(volunteerSchema.safeParse({ ...valid, interest }).success).toBe(true);
    expect(volunteerSchema.safeParse({ ...valid, interest: "Not a valid area" }).success).toBe(false);
  });
  it("requires every requested contact field", () => {
    for (const key of ["full_name", "phone", "email", "city"]) expect(volunteerSchema.safeParse({ ...valid, [key]: "" }).success).toBe(false);
  });
  it("rejects invalid phone numbers and emails", () => {
    expect(volunteerSchema.safeParse({ ...valid, phone: "invalid-number" }).success).toBe(false);
    expect(volunteerSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
  });
});