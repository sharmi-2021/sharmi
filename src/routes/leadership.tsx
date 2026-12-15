import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Reveal } from "@/components/Reveal";
import { useLeaders } from "@/lib/data";

export const Route = createFileRoute("/leadership")({
  head: () => ({
    meta: [
      { title: "Leadership & Governance — Shalom Life Center" },
      { name: "description", content: "Meet the Director, Secretary, Treasurer and Trustees of Shalom Life Center." },
      { property: "og:title", content: "Leadership — Shalom Life Center" },
      { property: "og:description", content: "The board guiding Shalom Life Center's mission." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Leadership,
});

const initials = (n: string) => n.split(/[\s.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("");

function Card({ name, role, featured }: { name: string; role: string; featured?: boolean }) {
  return (
    <div className="glass h-full rounded-3xl p-7 text-center shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-glow">
      <div className={`mx-auto grid h-20 w-20 place-items-center rounded-full font-display text-2xl font-bold shadow-glow ${featured ? "bg-maroon text-gold" : "bg-gold text-primary"}`}>
        {initials(name)}
      </div>
      <h3 className="mt-5 text-xl font-semibold tracking-wide text-primary">{name}</h3>
      <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${featured ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>{role}</span>
    </div>
  );
}

function Leadership() {
  const { data = [], isLoading } = useLeaders({ fallback: true });
  const officers = data.filter((l) => l.role.toLowerCase() !== "trustee");
  const trustees = data.filter((l) => l.role.toLowerCase() === "trustee");
  return (
    <>
      <PageHeader eyebrow="Leadership & Governance" title="Servants who lead with love" text="Our board ensures every rupee and every hour serves those in need, with transparency and accountability." />
      <section className="px-5 py-16">
        <div className="mx-auto max-w-6xl">
          {isLoading && <p className="text-center text-muted-foreground">Loading…</p>}
          {officers.length > 0 && <h2 className="text-center text-3xl font-semibold text-primary">Office Bearers</h2>}
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {officers.map((o, i) => <Reveal key={o.id} delay={i * 0.08}><Card name={o.name} role={o.role} featured /></Reveal>)}
          </div>
          {trustees.length > 0 && <h2 className="mt-16 text-center text-3xl font-semibold text-primary">Trustees</h2>}
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {trustees.map((t, i) => <Reveal key={t.id} delay={i * 0.08}><Card name={t.name} role="Trustee" /></Reveal>)}
          </div>
        </div>
      </section>
    </>
  );
}
