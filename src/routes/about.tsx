import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/Reveal";
import { DonationDetails, TrustBanner, VolunteerInvitation } from "@/components/PortalSections";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";
import { MissionSection } from "@/components/MissionSection";

export const Route = createFileRoute("/about")({ 
  head: () => ({ meta: [
    { title: "About Us & Trust Governance — Shalom Life Center" },
    { name: "description", content: "Meet Shalom Life Center, a registered charitable trust serving children, women and elders in Sivakasi, Tamil Nadu." },
    { property: "og:title", content: "About Shalom Life Center" },
    { property: "og:description", content: "Our mission, registration and commitment to community care in Sivakasi." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }), component: About,
});

function About() { return <><PageHeader eyebrow="About Us" title="Shalom Life Center" text="Rooted in faith. United by compassion. Serving our community." /><TrustBanner /><MissionSection /><section className="bg-background px-5 py-16"><div className="mx-auto max-w-6xl"><h2 className="text-4xl font-semibold text-primary">Trust & Transparent Governance</h2><div className="mt-7 grid gap-10 md:grid-cols-3"><div><h3 className="text-2xl font-semibold text-primary">Registered Trust</h3><p className="mt-3 text-muted-foreground">{SITE.name}<br />{SITE.reg}</p><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{SITE.address}</p></div><div><h3 className="text-2xl font-semibold text-primary">Our Leadership</h3><p className="mt-3 text-muted-foreground">Meet the people guiding our community work.</p><Button asChild variant="link" className="mt-3 px-0"><Link to="/leadership">View Leadership →</Link></Button></div><div><h3 className="text-2xl font-semibold text-primary">Registration & Giving</h3><p className="mt-3 leading-relaxed text-muted-foreground">Contact the trust to request registration documents and current donation information. Tax exemption details are not currently published.</p><Button asChild variant="link" className="mt-3 px-0"><Link to="/contact">Contact the Trust →</Link></Button></div></div></div></section><VolunteerInvitation /><DonationDetails /></>; }