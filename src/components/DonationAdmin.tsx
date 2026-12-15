import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Save, Upload, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError, UPLOAD_TOKEN } from "@/lib/api";
import { EMPTY_DONATION, donationSchema, type Donation } from "@/lib/donation";
import { donationQueryOptions } from "@/lib/donation-query";
import { Button } from "@/components/ui/button";

const field = "mt-2 w-full rounded-lg border border-input bg-card px-3 py-2 text-base font-normal outline-none focus:ring-2 focus:ring-ring/20";
const FIELDS: { key: keyof Omit<Donation, "qrPath" | "note">; label: string; placeholder: string }[] = [
  { key: "accountName", label: "Account holder name", placeholder: "Shalom Life Center" },
  { key: "bankName", label: "Bank name", placeholder: "e.g. State Bank of India" },
  { key: "accountNumber", label: "Account number", placeholder: "Digits only" },
  { key: "ifsc", label: "IFSC code", placeholder: "e.g. SBIN0001234" },
  { key: "branch", label: "Branch", placeholder: "e.g. Sivakasi" },
  { key: "upiId", label: "UPI ID", placeholder: "e.g. shalom@sbi" },
];

export function DonationAdmin() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery(donationQueryOptions);
  const [draft, setDraft] = useState<Donation>(EMPTY_DONATION);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (data) { const { qrUrl: _q, ...rest } = data; setDraft(rest); } }, [data]);

  const persist = async (next: Donation, extra: { file?: File; remove?: string[] } = {}) => {
    const parsed = donationSchema.safeParse(next);
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Please check the details.");
    try { await api.settings.put("donation", JSON.stringify(parsed.data), extra); }
    catch (e) { throw new Error(e instanceof ApiError && e.status === 0 ? e.message : "Could not save donation details. Please try again."); }
    await qc.invalidateQueries({ queryKey: ["donation"] });
  };
  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    try { await action(); toast.success(success); } catch (e) { toast.error(e instanceof Error ? e.message : "Something went wrong."); } finally { setBusy(false); }
  };
  const save = (e: FormEvent) => { e.preventDefault(); void run(() => persist({ ...draft, qrPath: data?.qrPath ?? null }), "Donation details saved"); };

  const uploadQr = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const file = new FormData(form).get("qr");
    if (!(file instanceof File) || !file.size || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) { toast.error("Choose a JPG, PNG or WebP image."); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("Choose an image smaller than 5 MB."); return; }
    if (!data) return;
    const old = data.qrPath;
    void run(async () => {
      // The server stores the image, writes its file name in place of UPLOAD_TOKEN and deletes the old one.
      await persist({ ...draft, qrPath: UPLOAD_TOKEN }, { file, remove: old ? [old] : [] });
      form.reset();
    }, "UPI QR code updated");
  };
  const removeQr = () => {
    if (!data?.qrPath || !confirm("Remove the UPI QR code?")) return;
    const old = data.qrPath;
    void run(async () => {
      await persist({ ...draft, qrPath: null }, { remove: [old] });
    }, "UPI QR code removed");
  };

  if (isLoading) return <p>Loading donation details…</p>;
  if (error) return <p role="alert" className="text-destructive">Could not load donation details.</p>;
  return <div>
    <h2 className="text-2xl font-semibold text-primary">Direct Bank Donations</h2>
    <p className="mt-2 text-sm text-muted-foreground">These details appear in the "Direct Bank Donations" section of the website. Leave a field blank to show "Contact the trust".</p>
    <form onSubmit={save} className="mt-6 grid gap-5 sm:grid-cols-2">
      {FIELDS.map((f) => <label key={f.key} className="block font-semibold">{f.label}
        <input value={draft[f.key]} placeholder={f.placeholder} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} className={field} />
      </label>)}
      <label className="block font-semibold sm:col-span-2">Note for donors (optional)
        <textarea rows={3} maxLength={1000} value={draft.note} placeholder="e.g. Please share your payment receipt on WhatsApp so we can thank you." onChange={(e) => setDraft({ ...draft, note: e.target.value })} className={field} />
      </label>
      <div className="sm:col-span-2"><Button type="submit" disabled={busy}><Save />{busy ? "Saving…" : "Save donation details"}</Button></div>
    </form>
    <h3 className="mt-10 border-t border-border pt-8 text-xl font-semibold text-primary">UPI QR code</h3>
    <div className="mt-4 flex flex-wrap items-start gap-6">
      {data?.qrUrl ? <figure className="w-44 overflow-hidden rounded-lg border border-border bg-card p-2">
        <img src={data.qrUrl} alt="Current UPI QR code" width={176} height={176} className="aspect-square w-full object-contain" />
        <Button variant="ghost" size="sm" className="mt-2 w-full text-destructive" disabled={busy} onClick={removeQr}><Trash2 />Remove</Button>
      </figure> : <p className="text-sm text-muted-foreground">No QR code uploaded yet.</p>}
      <form onSubmit={uploadQr} className="grid min-w-0 flex-1 items-end gap-4 sm:grid-cols-[1fr_auto]">
        <label className="font-semibold">{data?.qrUrl ? "Replace QR image" : "QR image"}<input name="qr" type="file" required accept="image/jpeg,image/png,image/webp" className={field} /></label>
        <Button type="submit" disabled={busy}><Upload />Upload QR</Button>
      </form>
    </div>
  </div>;
}
