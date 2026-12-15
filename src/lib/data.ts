import { useQuery } from "@tanstack/react-query";
import { api, orFallback, uploadUrl, type Leader } from "./api";

export const DEFAULT_ANNOUNCEMENT =
  "Volunteers welcome — join our weekend education & meal programs. Call +91 87542 03832.";

/** Shown on the public Leadership page when the backend is not running. */
export const DEFAULT_LEADERS: Leader[] = ([
  ["JOHN MARK.C", "Director", 1], ["ANANDAKUMAR.Y", "Secretary", 2], ["SELVARANI.J", "Treasurer", 3],
  ["JAMES DURAIRAJ.M", "Trustee", 10], ["JEYAKRISHNAN.M", "Trustee", 11], ["PETER PAUL", "Trustee", 12], ["DEKSHINA MOORTHY.P", "Trustee", 13],
] as const).map(([name, role, sort]) => ({ id: `default-${sort}`, name, role, sort, created_at: "" }));

/** Admin screens read the real list (errors surface); public pages pass fallback to always show the board. */
export function useLeaders({ fallback = false }: { fallback?: boolean } = {}) {
  return useQuery({
    queryKey: ["leaders", fallback ? "public" : "strict"],
    queryFn: () => (fallback ? orFallback(api.leaders.list, DEFAULT_LEADERS) : api.leaders.list()),
    retry: fallback ? false : 1,
  });
}

export function useAnnouncement() {
  return useQuery({
    queryKey: ["announcement"],
    queryFn: () => orFallback(async () => (await api.settings.get())["announcement"] ?? DEFAULT_ANNOUNCEMENT, DEFAULT_ANNOUNCEMENT),
  });
}

export function useGalleryItems() {
  return useQuery({
    queryKey: ["gallery"],
    queryFn: () => orFallback(async () => (await api.gallery.list()).map((item) => ({ ...item, url: uploadUrl(item.image_path) })), []),
  });
}
