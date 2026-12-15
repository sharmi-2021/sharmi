import { queryOptions, useQuery } from "@tanstack/react-query";
import { api, orFallback, uploadUrl } from "./api";
import { causesSchema, DEFAULT_CAUSES, type Cause } from "./causes";

const withUrls = (causes: Cause[]) => causes.map((cause) => ({ ...cause, url: uploadUrl(cause.imagePath) }));
const CAUSES_FALLBACK = withUrls(DEFAULT_CAUSES);

async function loadCauses() {
  const raw = (await api.settings.get())["causes"];
  return withUrls(raw ? causesSchema.parse(JSON.parse(raw)) : DEFAULT_CAUSES);
}

/** Strict: used by the admin panel so a failed read never gets saved over real causes. */
export const causesQueryOptions = queryOptions({ queryKey: ["causes"], queryFn: loadCauses, staleTime: 60_000 });

/** Public pages: default causes with static photos until the backend answers, and whenever it is not running. */
export function useCauses() {
  return useQuery({ queryKey: ["causes", "public"], queryFn: () => orFallback(loadCauses, CAUSES_FALLBACK), staleTime: 60_000 }).data ?? CAUSES_FALLBACK;
}
