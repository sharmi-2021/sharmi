import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Save, Upload, Trash2, Star } from "lucide-react";
import { toast } from "sonner";
import { api, UPLOAD_TOKEN } from "@/lib/api";
import { DEFAULT_MISSION, featureMissionPhoto, missionSchema, type Mission } from "@/lib/mission";
import { missionQueryOptions } from "@/lib/mission-query";
import { Button } from "@/components/ui/button";

const field = "mt-2 w-full rounded-lg border border-input bg-card px-3 py-2 text-base outline-none focus:ring-2 focus:ring-ring/20";

export function MissionAdmin() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery(missionQueryOptions);
  const [draft, setDraft] = useState<Mission>(DEFAULT_MISSION);
  const [values, setValues] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (data) { setDraft(data); setValues(data.values.join("\n")); } }, [data]);
  const persist = async (mission: Mission, extra: { file?: File; remove?: string[] } = {}) => {
    const validated = missionSchema.parse(mission);
    await api.settings.put("mission", JSON.stringify(validated), extra);
    await qc.invalidateQueries({ queryKey: ["mission"] });
  };
  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    try { await action(); toast.success(success); } catch { toast.error("Could not save the mission change. Please try again."); } finally { setBusy(false); }
  };
  const save = (e: FormEvent) => { e.preventDefault(); void run(() => persist({ ...draft, values: values.split("\n").map(v => v.trim()).filter(Boolean) }), "Mission updated"); };
  const upload = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = new FormData(form);
    const file = fields.get("photo");
    const title = String(fields.get("title") || "").trim();
    if (!(file instanceof File) || !file.size || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) { toast.error("Choose a JPG, PNG or WebP photo."); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error("Choose a photo smaller than 10 MB."); return; }
    if (!data) return;
    void run(async () => {
      // The server stores the photo and writes its file name in place of UPLOAD_TOKEN.
      await persist({ ...data, photos: [...data.photos, { path: UPLOAD_TOKEN, title, featured: data.photos.length === 0 }] }, { file });
      form.reset();
    }, "Mission photo added");
  };
  const remove = (path: string) => {
    if (!data || !confirm("Delete this mission photo?")) return;
    void run(async () => {
      const remaining = data.photos.filter(photo => photo.path !== path);
      const next = { ...data, photos: remaining };
      await persist(remaining.some(photo => photo.featured) || !remaining[0] ? next : featureMissionPhoto(next, remaining[0].path), { remove: [path] });
    }, "Mission photo deleted");
  };
  if (isLoading) return <p>Loading mission…</p>;
  if (error) return <p role="alert" className="text-destructive">Could not load mission information.</p>;
  return <div>
    <h2 className="text-2xl font-semibold text-primary">Our Mission</h2>
    <form onSubmit={save} className="mt-6 space-y-5">
      <label className="block font-semibold">Mission statement<textarea required rows={5} maxLength={5000} value={draft.statement} onChange={e => setDraft({ ...draft, statement: e.target.value })} className={field} /></label>
      <label className="block font-semibold">Vision<textarea rows={3} maxLength={5000} value={draft.vision} onChange={e => setDraft({ ...draft, vision: e.target.value })} className={field} /></label>
      <label className="block font-semibold">Core values (one per line)<textarea rows={4} value={values} onChange={e => setValues(e.target.value)} className={field} /></label>
      <Button type="submit" disabled={busy}><Save />{busy ? "Saving…" : "Save mission"}</Button>
    </form>
    <h3 className="mt-10 border-t border-border pt-8 text-xl font-semibold text-primary">Mission photographs</h3>
    <form onSubmit={upload} className="mt-4 grid items-end gap-4 sm:grid-cols-2">
      <label className="font-semibold">Photo title<input name="title" required maxLength={120} className={field} /></label>
      <label className="font-semibold">Photo<input name="photo" type="file" required accept="image/jpeg,image/png,image/webp" className={field} /></label>
      <Button type="submit" disabled={busy}><Upload />Upload photo</Button>
    </form>
    <div className="mt-6 grid gap-5 sm:grid-cols-2 md:grid-cols-3">{data?.photos.map(photo => <figure key={photo.path} className="overflow-hidden rounded-lg border border-border bg-card">
      <img src={photo.url} alt={photo.title} width={640} height={480} className="aspect-[4/3] w-full object-cover" />
      <figcaption className="flex items-center gap-2 p-3"><span className="min-w-0 flex-1 break-words text-sm">{photo.title}</span>
        <Button variant={photo.featured ? "secondary" : "ghost"} size="icon" disabled={busy} title={photo.featured ? "Featured photo" : "Feature photo"} aria-label={`Feature ${photo.title}`} aria-pressed={photo.featured} onClick={() => { if (data) void run(() => persist(featureMissionPhoto(data, photo.path)), "Featured photo updated"); }}><Star /></Button>
        <Button variant="ghost" size="icon" disabled={busy} title="Delete photo" aria-label={`Delete ${photo.title}`} onClick={() => remove(photo.path)}><Trash2 className="text-destructive" /></Button>
      </figcaption>
    </figure>)}</div>
  </div>;
}