import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { HandHeart, Send } from "lucide-react";
import { PageHeader, Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { TrustBanner } from "@/components/PortalSections";
import { INTERESTS, volunteerSchema } from "@/lib/volunteer-schema";
import { flushPendingVolunteers, saveVolunteer } from "@/lib/volunteer-submit";
import { api } from "@/lib/api";
import { volunteerWhatsAppUrl } from "@/lib/inquiry";
import photo from "@/assets/cause-education.jpg";

export const Route = createFileRoute("/volunteer")({ head: () => ({ meta: [
  { title: "Become a Volunteer — Shalom Life Center" },
  { name: "description", content: "Join Shalom Life Center as a volunteer in teaching, healthcare support, event organizing or elder care." },
  { property: "og:title", content: "Volunteer with Shalom Life Center" },
  { property: "og:description", content: "Share your time and compassion. Register to volunteer with our Sivakasi community trust." },
  { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
] }), component: Volunteer });
const field = "mt-2 w-full rounded-lg border border-input bg-card px-4 py-3 text-base outline-none focus:border-ring focus:ring-2 focus:ring-ring/20";
const insertVolunteer = () => api.volunteers.create;

function Volunteer() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  // Send any registrations kept on this device after an earlier failed save.
  useEffect(() => { void flushPendingVolunteers(insertVolunteer(), window.localStorage).catch(() => {}); }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget;
    const parsed = volunteerSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Please check your details."); return; }
    setError(""); setBusy(true);
    const outcome = await saveVolunteer(parsed.data, insertVolunteer(), window.localStorage);
    const message = outcome === "saved"
      ? "Thank you! Your volunteer registration has been received."
      : "Thank you! Your registration is ready. Press Send in WhatsApp to reach the trust.";
    form.reset(); setDone(message); setBusy(false);
    toast.success(message);
    const url = volunteerWhatsAppUrl(parsed.data);
    setTimeout(() => window.location.assign(url), 1200);
  }
  return <><PageHeader eyebrow="Join Hands as a Volunteer" title="Be the Reason Someone Smiles Today." /><section className="px-5 py-14 md:py-20"><div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2"><Reveal><img src={photo} alt="A volunteer helping a child learn" width={1024} height={768} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" /><h2 className="mt-7 text-3xl font-semibold text-primary">Your time is a gift.</h2><p className="mt-4 leading-relaxed text-muted-foreground">Support a child’s learning, offer companionship to an elder, help with community events or contribute your healthcare skills.</p><ul className="mt-6 grid gap-3 sm:grid-cols-2">{INTERESTS.map(interest => <li key={interest} className="flex items-center gap-2 text-sm"><HandHeart className="h-4 w-4 text-primary" />{interest}</li>)}</ul></Reveal><form onSubmit={submit} className="self-start rounded-lg border border-border bg-card p-6 shadow-soft md:p-8"><h2 className="text-3xl font-semibold text-primary">Volunteer Registration</h2><div className="mt-6 grid gap-5 sm:grid-cols-2"><label className="text-sm font-semibold">Full Name<input name="full_name" required maxLength={100} autoComplete="name" className={field} /></label><label className="text-sm font-semibold">Phone Number<input name="phone" type="tel" required minLength={7} maxLength={20} autoComplete="tel" className={field} /></label><label className="text-sm font-semibold sm:col-span-2">Email<input name="email" type="email" required maxLength={255} autoComplete="email" className={field} /></label><label className="text-sm font-semibold sm:col-span-2">City / Location<input name="city" required maxLength={100} autoComplete="address-level2" className={field} /></label><label className="text-sm font-semibold sm:col-span-2">Area of Interest<select name="interest" required defaultValue="" className={field}><option value="" disabled>Select an area</option>{INTERESTS.map(x => <option key={x}>{x}</option>)}</select></label></div><p className="mt-5 text-xs leading-relaxed text-muted-foreground">Your contact details will be shared with the trust team to coordinate volunteering.</p>{error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}{done && <p role="status" className="mt-4 text-sm text-emerald">{done}</p>}<Button disabled={busy} size="lg" className="mt-6 w-full" type="submit"><Send />{busy ? "Submitting…" : "Register as a Volunteer"}</Button></form></div></section><TrustBanner /></>;
}