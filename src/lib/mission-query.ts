import { queryOptions, useQuery } from "@tanstack/react-query";
import { api, orFallback, uploadUrl } from "./api";
import { DEFAULT_MISSION, missionSchema, type Mission } from "./mission";

const withUrls = (mission: Mission) => ({ ...mission, photos: mission.photos.map((photo) => ({ ...photo, url: uploadUrl(photo.path) })) });
const MISSION_FALLBACK = withUrls(DEFAULT_MISSION);

async function loadMission() {
  const raw = (await api.settings.get())["mission"];
  let mission = DEFAULT_MISSION;
  if (raw) { try { mission = missionSchema.parse(JSON.parse(raw)); } catch { mission = DEFAULT_MISSION; } }
  return withUrls(mission);
}

/** Strict: used by the admin panel so a failed read never gets saved over the real mission. */
export const missionQueryOptions = queryOptions({ queryKey: ["mission"], queryFn: loadMission, staleTime: 60_000 });

/** Public pages: built-in mission text until the backend answers, and whenever it is not running. */
export function useMission() {
  return useQuery({ queryKey: ["mission", "public"], queryFn: () => orFallback(loadMission, MISSION_FALLBACK), staleTime: 60_000 }).data ?? MISSION_FALLBACK;
}
