import { z } from "zod";
import { SITE } from "./site";

export const missionSchema = z.object({
  statement: z.string().trim().min(1).max(5000),
  vision: z.string().trim().max(5000).default(""),
  values: z.array(z.string().trim().min(1).max(500)).max(30).default([]),
  photos: z.array(z.object({ path: z.string().min(1), title: z.string().trim().min(1).max(120), featured: z.boolean() })).max(40).default([]),
});
export type Mission = z.infer<typeof missionSchema>;
export const DEFAULT_MISSION: Mission = {
  statement: `${SITE.tagline}.\n\nBased in Sivakasi, Tamil Nadu, our work brings together education, healthcare, nutritious meals, women’s empowerment and elder care.`,
  vision: "", values: [], photos: [],
};
export function featureMissionPhoto(mission: Mission, path: string): Mission {
  return { ...mission, photos: mission.photos.map(photo => ({ ...photo, featured: photo.path === path })) };
}