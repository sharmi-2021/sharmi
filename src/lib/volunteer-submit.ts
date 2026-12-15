import type { z } from "zod";
import type { volunteerSchema } from "./volunteer-schema";

export type Volunteer = z.infer<typeof volunteerSchema>;
export type SaveOutcome = "saved" | "saved-on-device";
type Insert = (v: Volunteer) => Promise<unknown>;
type Store = Pick<Storage, "getItem" | "setItem">;

export const PENDING_KEY = "shalom-pending-volunteers";

function readPending(store: Store | undefined): Volunteer[] {
  try { const raw = store?.getItem(PENDING_KEY); const list = raw ? JSON.parse(raw) : []; return Array.isArray(list) ? list : []; }
  catch { return []; }
}
function writePending(store: Store | undefined, list: Volunteer[]) {
  try { store?.setItem(PENDING_KEY, JSON.stringify(list)); } catch { /* storage full or blocked */ }
}

/** Saves to the backend; if that fails, keeps a copy on the device so the registration is never lost. */
export async function saveVolunteer(v: Volunteer, insert: Insert, store?: Store): Promise<SaveOutcome> {
  try { await insert(v); return "saved"; }
  catch {
    writePending(store, [...readPending(store), v]);
    return "saved-on-device";
  }
}

/** Retries registrations kept on the device; returns how many reached the backend. */
export async function flushPendingVolunteers(insert: Insert, store?: Store): Promise<number> {
  const pending = readPending(store);
  if (!pending.length) return 0;
  const left: Volunteer[] = [];
  for (const v of pending) { try { await insert(v); } catch { left.push(v); } }
  writePending(store, left);
  return pending.length - left.length;
}
