import { describe, expect, it } from "vitest";
import { flushPendingVolunteers, PENDING_KEY, saveVolunteer, type Volunteer } from "./volunteer-submit";

const v: Volunteer = { full_name: "Asha", phone: "+91 99652 32672", email: "a@b.in", city: "Sivakasi", interest: "Teaching" };
function memStore() { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, val: string) => void m.set(k, val) }; }

describe("volunteer saving", () => {
  it("reports saved when the database accepts it", async () => {
    expect(await saveVolunteer(v, async () => {}, memStore())).toBe("saved");
  });

  it("keeps the registration on the device when the database fails", async () => {
    const store = memStore();
    expect(await saveVolunteer(v, async () => { throw new Error("rls"); }, store)).toBe("saved-on-device");
    expect(JSON.parse(store.getItem(PENDING_KEY)!)).toEqual([v]);
  });

  it("sends kept registrations once the database works again", async () => {
    const store = memStore();
    store.setItem(PENDING_KEY, JSON.stringify([v, v]));
    const sent: Volunteer[] = [];
    expect(await flushPendingVolunteers(async (x) => { sent.push(x); }, store)).toBe(2);
    expect(sent).toHaveLength(2);
    expect(JSON.parse(store.getItem(PENDING_KEY)!)).toEqual([]);
  });

});
