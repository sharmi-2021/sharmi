import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LogOut, Trash2, Pencil, Plus, Save, Users, Images, Inbox, Megaphone, X, Landmark } from "lucide-react";
import { api, apiMessage, ApiError, AUTH_EVENT, getToken, setToken, type Admin } from "@/lib/api";
import { useAnnouncement, useGalleryItems, useLeaders } from "@/lib/data";
import { cn } from "@/lib/utils";
import { VolunteersAdmin } from "@/components/VolunteersAdmin";
import { MissionAdmin } from "@/components/MissionAdmin";
import { CausesAdmin } from "@/components/CausesAdmin";
import { DonationAdmin } from "@/components/DonationAdmin";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin — Shalom Life Center" },
      { name: "description", content: "Admin dashboard for Shalom Life Center." },
      { property: "og:title", content: "Admin — Shalom Life Center" },
      { property: "og:description", content: "Admin dashboard." },
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

const field = "w-full rounded-xl border border-input bg-card px-4 py-2.5 text-base outline-none focus:border-ring focus:ring-2 focus:ring-ring/20";
const btn = "inline-flex items-center justify-center gap-2 rounded-full bg-maroon px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60";

function AdminPage() {
  // undefined = still checking; every account in the backend's admins table is an admin.
  const [admin, setAdmin] = useState<Admin | null | undefined>(undefined);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    let active = true;
    const check = () => {
      if (!getToken()) { setAdmin(null); return; }
      api.auth.me()
        .then((a) => { if (active) { setOffline(false); setAdmin(a); } })
        .catch((e: unknown) => { if (active) { setOffline(e instanceof ApiError && e.status === 0); setAdmin(null); } });
    };
    check();
    window.addEventListener(AUTH_EVENT, check);
    return () => { active = false; window.removeEventListener(AUTH_EVENT, check); };
  }, []);

  return (
    <div className="min-h-screen px-4 pb-32 pt-16 sm:pt-20 md:pt-28">
      {admin === undefined ? null : !admin ? (
        <>
          {offline && <p role="alert" className="mx-auto mb-4 max-w-md rounded-2xl bg-secondary p-4 text-center text-sm text-primary">The backend server is not reachable. Start it, then reload this page.</p>}
          <Login />
        </>
      ) : (
        <Dashboard email={admin.email} />
      )}
    </div>
  );
}

function Login() {
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"in" | "up">("in");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim().toLowerCase();
    const password = String(f.get("password"));
    setLoading(true);
    try {
      const result = mode === "up" ? await api.auth.signup(email, password) : await api.auth.login(email, password);
      toast.success(mode === "up" ? "Account created" : "Signed in");
      setToken(result.token);
    } catch (error) {
      toast.error(apiMessage(error));
      setLoading(false);
    }
  };
  return (
    <form onSubmit={submit} className="glass mx-auto max-w-md space-y-4 rounded-3xl p-8 shadow-glow">
      <h1 className="text-center text-4xl font-semibold text-gradient-maroon">Admin {mode === "in" ? "Sign In" : "Sign Up"}</h1>
      <div className="grid grid-cols-2 gap-1 rounded-full bg-secondary p-1">
        {(["in", "up"] as const).map((m) => (
          <button key={m} type="button" onClick={() => setMode(m)} className={cn("rounded-full py-2 text-sm font-semibold", mode === m ? "bg-maroon text-primary-foreground" : "text-secondary-foreground")}>
            {m === "in" ? "Sign In" : "Sign Up"}
          </button>
        ))}
      </div>
      <input name="email" type="email" required placeholder="Email" autoComplete="email" className={field} />
      <input name="password" type="password" required minLength={6} placeholder="Password (min 6 characters)" autoComplete={mode === "in" ? "current-password" : "new-password"} className={field} />
      <button disabled={loading} className={cn(btn, "w-full py-3")}>{loading ? "Please wait…" : mode === "in" ? "Sign in" : "Create account"}</button>
      <Link to="/" className="block text-center text-sm text-muted-foreground hover:text-primary">← Back to website</Link>
    </form>
  );
}

const TABS = [
  { key: "leaders", label: "Leadership", icon: Users },
  { key: "gallery", label: "Gallery", icon: Images },
  { key: "inquiries", label: "Inquiries", icon: Inbox },
  { key: "volunteers", label: "Volunteers", icon: Users },
  { key: "banner", label: "Announcement", icon: Megaphone },
  { key: "mission", label: "Our Mission", icon: Pencil },
  { key: "causes", label: "Our Causes", icon: Pencil },
  { key: "donation", label: "Bank Donations", icon: Landmark },
] as const;
type Tab = (typeof TABS)[number]["key"];

function Dashboard({ email }: { email: string }) {
  const [tab, setTab] = useState<Tab>("leaders");
  const qc = useQueryClient();
  const signOut = async () => { await qc.cancelQueries(); qc.clear(); setToken(null); };
  return (
    <div className="mx-auto max-w-5xl">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="min-w-0">
          <h1 className="text-4xl font-semibold text-gradient-maroon">Admin Dashboard</h1>
          <p className="truncate text-sm text-muted-foreground">{email}</p>
        </div>
        <button onClick={signOut} className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground"><LogOut className="h-4 w-4" /> Sign out</button>
      </div>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={cn("inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold", tab === t.key ? "bg-maroon text-primary-foreground shadow-glow" : "bg-secondary text-secondary-foreground")}>
            <t.icon className="h-4 w-4" />{t.label}
          </button>
        ))}
      </div>
      <div className="glass mt-6 rounded-3xl p-5 shadow-soft md:p-8">
        {tab === "leaders" && <LeadersAdmin />}
        {tab === "gallery" && <GalleryAdmin />}
        {tab === "inquiries" && <InquiriesAdmin />}
        {tab === "volunteers" && <VolunteersAdmin />}
        {tab === "banner" && <BannerAdmin />}
        {tab === "mission" && <MissionAdmin />}
        {tab === "causes" && <CausesAdmin />}
        {tab === "donation" && <DonationAdmin />}
      </div>
    </div>
  );
}

function LeadersAdmin() {
  const qc = useQueryClient();
  const { data = [] } = useLeaders();
  const [editing, setEditing] = useState<{ id?: string; name: string; role: string; sort: number } | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["leaders"] });

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const row = { name: editing.name.trim(), role: editing.role.trim(), sort: editing.sort };
    try { await (editing.id ? api.leaders.update(editing.id, row) : api.leaders.create(row)); }
    catch (error) { toast.error(apiMessage(error)); return; }
    toast.success("Saved");
    setEditing(null);
    refresh();
  };
  const remove = async (id: string) => {
    if (!confirm("Remove this member?")) return;
    try { await api.leaders.remove(id); }
    catch (error) { toast.error(apiMessage(error)); return; }
    toast.success("Removed");
    refresh();
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold text-primary">Leadership Members</h2>
        <button className={btn} onClick={() => setEditing({ name: "", role: "Trustee", sort: 100 })}><Plus className="h-4 w-4" /> Add</button>
      </div>
      {editing && (
        <form onSubmit={save} className="mt-4 grid gap-3 rounded-2xl bg-secondary p-4 sm:grid-cols-[1fr_1fr_100px_auto]">
          <input required maxLength={100} placeholder="Name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className={field} />
          <input required maxLength={60} placeholder="Role (e.g. Trustee)" value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })} className={field} />
          <input type="number" title="Display order" value={editing.sort} onChange={(e) => setEditing({ ...editing, sort: Number(e.target.value) })} className={field} />
          <div className="flex gap-2">
            <button className={btn}><Save className="h-4 w-4" /> Save</button>
            <button type="button" onClick={() => setEditing(null)} className="rounded-full bg-card px-3"><X className="h-4 w-4" /></button>
          </div>
        </form>
      )}
      <ul className="mt-4 divide-y divide-border">
        {data.map((l) => (
          <li key={l.id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate font-semibold">{l.name}</p>
              <p className="text-sm text-muted-foreground">{l.role}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button aria-label="Edit" onClick={() => setEditing({ id: l.id, name: l.name, role: l.role, sort: l.sort })} className="grid h-9 w-9 place-items-center rounded-full bg-secondary text-primary"><Pencil className="h-4 w-4" /></button>
              <button aria-label="Delete" onClick={() => remove(l.id)} className="grid h-9 w-9 place-items-center rounded-full bg-secondary text-destructive"><Trash2 className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function GalleryAdmin() {
  const qc = useQueryClient();
  const { data = [] } = useGalleryItems();
  const [busy, setBusy] = useState(false);

  const upload = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const file = f.get("file") as File;
    if (!file?.size) { toast.error("Choose a photo"); return; }
    setBusy(true);
    try { await api.gallery.create(f); }
    catch (error) { toast.error(apiMessage(error)); return; }
    finally { setBusy(false); }
    toast.success("Photo added");
    form.reset();
    qc.invalidateQueries({ queryKey: ["gallery"] });
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this photo?")) return;
    try { await api.gallery.remove(id); }
    catch (error) { toast.error(apiMessage(error)); return; }
    toast.success("Deleted");
    qc.invalidateQueries({ queryKey: ["gallery"] });
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold text-primary">Gallery & Event Photos</h2>
      <form onSubmit={upload} className="mt-4 grid gap-3 rounded-2xl bg-secondary p-4 sm:grid-cols-2">
        <input name="title" required maxLength={120} placeholder="Photo title / event name" className={field} />
        <select name="category" className={field}>{["Events", "Children", "Women", "Elders"].map((c) => <option key={c}>{c}</option>)}</select>
        <input name="file" type="file" accept="image/*" required className={cn(field, "sm:col-span-2")} />
        <button disabled={busy} className={cn(btn, "sm:col-span-2")}><Plus className="h-4 w-4" /> {busy ? "Uploading…" : "Add photo"}</button>
      </form>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
        {data.map((g) => (
          <div key={g.id} className="relative overflow-hidden rounded-2xl bg-card shadow-soft">
            <img src={g.url} alt={g.title} className="aspect-square w-full object-cover" />
            <div className="flex items-center justify-between gap-2 p-2">
              <div className="min-w-0"><p className="truncate text-sm font-medium">{g.title}</p><p className="text-xs text-muted-foreground">{g.category}</p></div>
              <button aria-label="Delete" onClick={() => remove(g.id)} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-secondary text-destructive"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
        {!data.length && <p className="col-span-full text-sm text-muted-foreground">No uploaded photos yet. The built-in sample photos always show on the Gallery page.</p>}
      </div>
    </div>
  );
}

function InquiriesAdmin() {
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({
    queryKey: ["inquiries"],
    queryFn: api.inquiries.list,
  });
  const remove = async (id: string) => {
    if (!confirm("Delete this inquiry?")) return;
    try { await api.inquiries.remove(id); }
    catch (error) { toast.error(apiMessage(error)); return; }
    qc.invalidateQueries({ queryKey: ["inquiries"] });
  };
  return (
    <div>
      <h2 className="text-2xl font-semibold text-primary">Contact Inquiries ({data.length})</h2>
      {isLoading && <p className="mt-4 text-muted-foreground">Loading…</p>}
      {!isLoading && !data.length && <p className="mt-4 text-muted-foreground">No messages yet.</p>}
      <ul className="mt-4 space-y-3">
        {data.map((q) => (
          <li key={q.id} className="rounded-2xl bg-card p-4 shadow-soft">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
              <div className="min-w-0">
                <p className="font-semibold">{q.name} <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">{q.type}</span></p>
                <p className="text-sm text-muted-foreground">
                  <a href={`tel:${q.phone}`} className="text-trust">{q.phone}</a>{q.email && <> · <a href={`mailto:${q.email}`} className="break-all text-trust">{q.email}</a></>} · {new Date(q.created_at).toLocaleString()}
                </p>
              </div>
              <button aria-label="Delete" onClick={() => remove(q.id)} className="grid h-9 w-9 place-items-center rounded-full bg-secondary text-destructive"><Trash2 className="h-4 w-4" /></button>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm">{q.message}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BannerAdmin() {
  const qc = useQueryClient();
  const { data } = useAnnouncement();
  const [text, setText] = useState("");
  useEffect(() => { if (data) setText(data); }, [data]);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    try { await api.settings.put("announcement", text.trim()); }
    catch (error) { toast.error(apiMessage(error)); return; }
    toast.success("Announcement updated");
    qc.invalidateQueries({ queryKey: ["announcement"] });
  };
  return (
    <form onSubmit={save} className="space-y-4">
      <h2 className="text-2xl font-semibold text-primary">Homepage Announcement</h2>
      <textarea required maxLength={300} rows={3} value={text} onChange={(e) => setText(e.target.value)} className={field} />
      <button className={btn}><Save className="h-4 w-4" /> Save announcement</button>
    </form>
  );
}
