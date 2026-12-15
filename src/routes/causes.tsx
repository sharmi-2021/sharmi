import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/Reveal";
import { FeaturedCauses, TrustBanner, DonationDetails } from "@/components/PortalSections";

export const Route = createFileRoute("/causes")({ head: () => ({ meta: [
  { title: "Our Causes — Shalom Life Center" },
  { name: "description", content: "Support education, healthcare, food security, women’s empowerment and emergency relief in Sivakasi." },
  { property: "og:title", content: "Our Causes — Shalom Life Center" },
  { property: "og:description", content: "Care and opportunity for children, women, elders and vulnerable families." },
  { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
] }), component: Causes });
function Causes() { return <><PageHeader eyebrow="Our Causes" title="Small acts. Lasting change." text="Education, health, nourishment and dignity for the people who need them most." /><FeaturedCauses full /><TrustBanner /><DonationDetails /></>; }