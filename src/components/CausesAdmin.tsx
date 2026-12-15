import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api, UPLOAD_TOKEN } from "@/lib/api";
import { causeImage, causesSchema, type Cause } from "@/lib/causes";
import { causesQueryOptions } from "@/lib/causes-query";

const field = "mt-2 w-full rounded-lg border border-input bg-card px-3 py-2 text-base outline-none focus:ring-2 focus:ring-ring/20";

export function CausesAdmin() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery(causesQueryOptions);
  const [editing, setEditing] = useState<(Cause & { url?: string }) | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const persist = async (causes: Cause[], extra: { file?: File; remove?: string[] } = {}) => {
    const validated = causesSchema.parse(causes);
    await api.settings.put("causes", JSON.stringify(validated), extra);
    await qc.invalidateQueries({ queryKey: ["causes"] });
  };
  const startEditing = (cause: Cause & { url?: string }) => { setEditing(cause); setPhoto(null); };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!editing || !data || busy) return;
    if (photo && (!["image/jpeg", "image/png", "image/webp"].includes(photo.type) || photo.size > 10 * 1024 * 1024)) {
      toast.error("Choose a JPG, PNG or WebP photo smaller than 10 MB."); return;
    }
    setBusy(true);
    try {
      // With a new photo the server stores it, writes its file name in place of UPLOAD_TOKEN and deletes the old one.
      const next = photo ? { ...editing, imagePath: UPLOAD_TOKEN } : editing;
      const existing = data.find(cause => cause.id === editing.id);
      const replaced = photo && existing?.imagePath ? [existing.imagePath] : [];
      await persist(existing ? data.map(cause => cause.id === next.id ? next : cause) : [...data, next], photo ? { file: photo, remove: replaced } : {});
      setEditing(null); setPhoto(null); toast.success("Cause saved");
    } catch {
      toast.error("Could not save. Check the text and photo, then try again.");
    } finally { setBusy(false); }
  };
  const remove = async (cause: Cause) => {
    if (!data || busy || !confirm(`Delete ${cause.title}?`)) return;
    setBusy(true);
    try {
      await persist(data.filter(item => item.id !== cause.id), cause.imagePath ? { remove: [cause.imagePath] } : {});
      toast.success("Cause deleted");
    } catch { toast.error("Could not delete this cause. Please try again."); }
    finally { setBusy(false); }
  };
  if (isLoading) return <p>Loading causes…</p>;
  if (error) return <p role="alert" className="text-destructive">Could not load causes. Please try again.</p>;
  return <div>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-2xl font-semibold text-primary">Our Causes</h2>
      <Button disabled={busy || editing !== null} onClick={() => startEditing({ id: crypto.randomUUID(), title: "", badge: "", text: "", imagePath: null, defaultImage: null })}><Plus />Add cause</Button>
    </div>
    {editing && <form onSubmit={save} className="mt-6 space-y-5 border-b border-border pb-6">
      <label className="block font-semibold">Title<input required maxLength={120} value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} className={field} /></label>
      <label className="block font-semibold">Category<input required maxLength={60} value={editing.badge} onChange={e => setEditing({ ...editing, badge: e.target.value })} className={field} /></label>
      <label className="block font-semibold">Description<textarea required rows={5} maxLength={5000} value={editing.text} onChange={e => setEditing({ ...editing, text: e.target.value })} className={field} /></label>
      {causeImage(editing) && <img src={causeImage(editing)} alt={editing.title} className="aspect-[4/3] w-full max-w-sm rounded-lg object-cover" />}
      <label className="block font-semibold">Photo<input key={editing.id} type="file" accept="image/jpeg,image/png,image/webp" required={!editing.imagePath && editing.defaultImage === null} onChange={e => setPhoto(e.target.files?.[0] ?? null)} className={field} /></label>
      <div className="flex flex-wrap gap-3"><Button type="submit" disabled={busy}><Save />{busy ? "Saving…" : "Save cause"}</Button><Button type="button" variant="outline" disabled={busy} onClick={() => { setEditing(null); setPhoto(null); }}><X />Cancel</Button></div>
    </form>}
    {!data?.length && !editing && <p className="mt-6 text-muted-foreground">No causes yet.</p>}
    <div className="mt-6 grid gap-5 sm:grid-cols-2">{data?.map(cause => <article key={cause.id} className="overflow-hidden rounded-lg border border-border bg-card">
      <img src={causeImage(cause)} alt={cause.title} className="aspect-[4/3] w-full object-cover" />
      <div className="p-4"><p className="text-xs font-semibold text-muted-foreground">{cause.badge}</p><h3 className="mt-2 break-words text-xl font-semibold text-primary">{cause.title}</h3><p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">{cause.text}</p>
        <div className="mt-4 flex gap-2"><Button variant="outline" disabled={busy || editing !== null} onClick={() => startEditing(cause)}><Pencil />Edit</Button><Button variant="ghost" size="icon" disabled={busy || editing !== null} title="Delete cause" aria-label={`Delete ${cause.title}`} onClick={() => void remove(cause)}><Trash2 className="text-destructive" /></Button></div>
      </div>
    </article>)}</div>
  </div>;
}