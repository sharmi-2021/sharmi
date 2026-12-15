import { z } from "zod";
import { CAUSES } from "./portal";

export const causeSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  badge: z.string().trim().min(1).max(60),
  text: z.string().trim().min(1).max(5000),
  imagePath: z.string().regex(/^[a-zA-Z0-9_-]+\.(jpeg|jpg|png|webp)$/).nullable(),
  defaultImage: z.number().int().min(0).max(CAUSES.length - 1).nullable(),
}).refine(cause => cause.imagePath !== null || cause.defaultImage !== null, { message: "Choose a cause photo." });
export const causesSchema = z.array(causeSchema).refine(causes => new Set(causes.map(cause => cause.id)).size === causes.length, { message: "Cause IDs must be unique." });
export type Cause = z.infer<typeof causeSchema>;
export const DEFAULT_CAUSES: Cause[] = CAUSES.map((cause, index) => ({ id: `cause-${index}`, title: cause.title, badge: cause.badge, text: cause.text, imagePath: null, defaultImage: index }));
/** Static photo shown when a cause has no usable photo (missing database, expired link, broken URL). */
export function fallbackCauseImage(index = 0): string {
  return CAUSES[((index % CAUSES.length) + CAUSES.length) % CAUSES.length]?.image ?? CAUSES[0].image;
}
export function causeImage(cause: Cause & { url?: string }, index = 0): string {
  if (cause.imagePath && cause.url) return cause.url;
  const preset = cause.defaultImage === null ? undefined : CAUSES[cause.defaultImage];
  return preset ? preset.image : fallbackCauseImage(index);
}