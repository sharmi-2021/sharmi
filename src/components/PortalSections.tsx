import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, HandHeart, ShieldCheck, FileText, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/Reveal";
import { useCauses } from "@/lib/causes-query";
import { causeImage, fallbackCauseImage, type Cause } from "@/lib/causes";
import { SITE, tel } from "@/lib/site";
import { useDonation } from "@/lib/donation-query";
import { donationRows } from "@/lib/donation";

function CausePhoto({ cause, index }: { cause: Cause & { url?: string }; index: number }) {
  const fallback = fallbackCauseImage(index);
  const [src, setSrc] = useState(() => causeImage(cause, index));
  return <img src={src} onError={() => { if (src !== fallback) setSrc(fallback); }} alt={cause.title} loading="lazy" width={1024} height={768} className="aspect-[4/3] w-full object-cover object-[50%_30%] transition-transform duration-700 group-hover:scale-105" />;
}

export function FeaturedCauses({ full = false }: { full?: boolean }) {
  const causes = useCauses();
  if (!causes.length) return null;
  return <section className="bg-background px-5 py-16 md:py-20"><div className="mx-auto max-w-6xl">
    <Reveal className="flex flex-wrap items-end justify-between gap-5">
      <div><p className="text-xs font-semibold uppercase tracking-widest text-primary/70">Care that changes lives</p><h2 className="mt-3 text-4xl font-semibold text-primary md:text-5xl">{full ? "Every cause. Every person." : "Featured Causes"}</h2></div>
      {!full && <Button asChild variant="outline"><Link to="/causes">All causes <ArrowRight /></Link></Button>}
    </Reveal>
    <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{causes.map((cause, i) => <Reveal key={cause.id} delay={i * 0.06} className="h-full">
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gold/50 bg-card shadow-soft">
        <CausePhoto key={causeImage(cause, i)} cause={cause} index={i} />
        <div className="flex min-w-0 flex-1 flex-col items-start p-5"><span className="max-w-full break-words rounded-full bg-gold px-3 py-1 text-[11px] font-semibold text-primary">{cause.badge}</span><h3 className="mt-4 break-words text-2xl font-semibold leading-tight text-primary">{cause.title}</h3><p className="mb-5 mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">{cause.text}</p><Button asChild variant="link" className="mt-auto px-0"><Link to="/contact">Support this cause <ArrowRight /></Link></Button></div>
      </article>
    </Reveal>)}</div>
  </div></section>;
}

export function VolunteerInvitation() {
  return <section className="bg-secondary px-5 py-16 text-foreground"><Reveal className="mx-auto max-w-4xl text-center"><HandHeart className="mx-auto h-10 w-10 text-gold" /><p className="mt-5 text-xs font-semibold uppercase tracking-widest text-gold">Join hands as a volunteer</p><h2 className="mt-3 text-4xl font-semibold md:text-5xl">Be the Reason Someone Smiles Today.</h2><p className="mx-auto mt-5 max-w-xl text-muted-foreground">Share your time, skills and compassion with children, women and elders in our community.</p><Button asChild size="lg" variant="secondary" className="mt-7"><Link to="/volunteer">Become a Volunteer <ArrowRight /></Link></Button></Reveal></section>;
}

export function TrustBanner() {
  return <section className="border-y border-border bg-muted px-5 py-9"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6"><div className="flex items-center gap-4"><ShieldCheck className="h-9 w-9 shrink-0 text-primary" /><div><p className="font-display text-2xl font-semibold text-primary">{SITE.name} · {SITE.reg}</p><p className="mt-1 text-sm text-muted-foreground">Registered charitable trust · Sivakasi, Tamil Nadu</p></div></div><Button asChild variant="outline"><Link to="/about"><FileText /> Trust & Governance</Link></Button></div></section>;
}

export function DonationDetails() {
  const data = useDonation();
  const rows = donationRows(data);
  const complete = rows.some(r => !r.missing);
  return <section className="bg-background px-5 py-14"><div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2 md:items-center"><div><p className="text-xs font-semibold uppercase tracking-widest text-primary/70">Give with confidence</p><h2 className="mt-3 text-4xl font-semibold text-primary">Direct Bank Donations</h2><p className="mt-4 max-w-lg whitespace-pre-wrap leading-relaxed text-muted-foreground">{data.note || (complete ? "Transfer directly to the trust's official account below. Thank you for your kindness." : "Please contact the trust for official bank transfer and UPI payment details before making a donation.")}</p>
    {data.qrUrl && <figure className="mt-6 w-48 rounded-lg border border-border bg-card p-3 shadow-soft"><img src={data.qrUrl} alt="UPI QR code for donations to Shalom Life Center" width={192} height={192} loading="lazy" className="aspect-square w-full object-contain" /><figcaption className="mt-2 text-center text-xs font-semibold text-muted-foreground">Scan to donate via UPI</figcaption></figure>}
  </div><div id="official-donation-information" className="scroll-mt-24 rounded-lg border border-border bg-card p-6 shadow-soft"><h3 className="text-2xl font-semibold text-primary">Official donation information</h3><dl className="mt-5 divide-y divide-border text-sm">{rows.map(r => <div key={r.label} className="flex flex-wrap justify-between gap-2 py-3"><dt className="font-semibold">{r.label}</dt><dd className={r.missing ? "text-muted-foreground" : "break-all font-semibold text-foreground"}>{r.value}</dd></div>)}</dl><Button asChild className="mt-5 w-full"><a href={tel(SITE.phones[0])}><Phone /> Call for donation details</a></Button></div></div></section>;
}