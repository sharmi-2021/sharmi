import { queryOptions, useQuery } from "@tanstack/react-query";
import { api, orFallback, uploadUrl } from "./api";
import { EMPTY_DONATION, donationSchema } from "./donation";

const DONATION_FALLBACK = { ...EMPTY_DONATION, qrUrl: "" };

async function loadDonation() {
  const raw = (await api.settings.get())["donation"];
  let donation = EMPTY_DONATION;
  if (raw) { try { donation = donationSchema.parse(JSON.parse(raw)); } catch { donation = EMPTY_DONATION; } }
  return { ...donation, qrUrl: uploadUrl(donation.qrPath) };
}

/** Strict: used by the admin panel so a failed read never gets saved over the real details. */
export const donationQueryOptions = queryOptions({ queryKey: ["donation"], queryFn: loadDonation, staleTime: 60_000 });

/** Public pages: "Contact the trust" rows until the backend answers, and whenever it is not running. */
export function useDonation() {
  return useQuery({ queryKey: ["donation", "public"], queryFn: () => orFallback(loadDonation, DONATION_FALLBACK), staleTime: 60_000 }).data ?? DONATION_FALLBACK;
}
