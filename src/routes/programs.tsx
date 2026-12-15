import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import children from "@/assets/children.jpg";
import women from "@/assets/women.jpg";
import elders from "@/assets/elders.jpg";
import { PageHeader } from "@/components/Reveal";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/programs")({
  head: () => ({
    meta: [
      { title: "Programs & Welfare — Shalom Life Center" },
      { name: "description", content: "Children empowerment, women support and elderly shelter programs in Sivakasi." },
      { property: "og:title", content: "Programs & Welfare — Shalom Life Center" },
      { property: "og:description", content: "Our welfare activities for children, women and elders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Programs,
});

type Status = "Ongoing" | "Expanding" | "Upcoming";
const tabs: { key: string; label: string; img: string; items: { title: string; text: string; status: Status }[] }[] = [
  { key: "children", label: "Children Empowerment", img: children, items: [
    { title: "Evening Tuition Center", text: "Free daily study support and school supplies.", status: "Ongoing" },
    { title: "Nutrition Program", text: "Healthy meals for growing children.", status: "Ongoing" },
    { title: "Scholarship Fund", text: "Fees support for higher education.", status: "Expanding" },
  ]},
  { key: "women", label: "Women Support", img: women, items: [
    { title: "Tailoring Skills", text: "Vocational training for self-employment.", status: "Ongoing" },
    { title: "Self-Help Groups", text: "Savings, counselling and community support.", status: "Expanding" },
    { title: "Widow Assistance", text: "Monthly provisions and guidance.", status: "Upcoming" },
  ]},
  { key: "elders", label: "Elderly Shelter", img: elders, items: [
    { title: "Shelter Home", text: "Safe residence with dignity and care.", status: "Ongoing" },
    { title: "Daily Meals", text: "Three nutritious meals every day.", status: "Ongoing" },
    { title: "Health Camps", text: "Regular check-ups and medicines.", status: "Upcoming" },
  ]},
];

const badge: Record<Status, string> = {
  Ongoing: "bg-hope text-hope-foreground",
  Expanding: "bg-trust text-primary-foreground",
  Upcoming: "bg-gold text-primary",
};

function Programs() {
  const [active, setActive] = useState(tabs[0]!.key);
  const tab = tabs.find((t) => t.key === active)!;
  return (
    <>
      <PageHeader eyebrow="Programs & Welfare" title="Hands that help, every day" />
      <section className="px-5 py-14">
        <div className="mx-auto max-w-6xl">
          <div className="flex gap-2 overflow-x-auto pb-2 sm:justify-center">
            {tabs.map((t) => (
              <button key={t.key} onClick={() => setActive(t.key)} className={cn("shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-all", active === t.key ? "bg-maroon text-primary-foreground shadow-glow" : "bg-secondary text-secondary-foreground hover:bg-accent")}>
                {t.label}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={tab.key} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }} className="mt-10 grid gap-8 lg:grid-cols-2">
              <img src={tab.img} alt={tab.label} width={1024} height={1024} loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-soft" />
              <div className="grid gap-4">
                {tab.items.map((it) => (
                  <div key={it.title} className="glass flex items-start justify-between gap-4 rounded-2xl p-5 shadow-soft">
                    <div className="min-w-0">
                      <h3 className="text-xl font-semibold text-primary">{it.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{it.text}</p>
                    </div>
                    <span className={cn("shrink-0 rounded-full px-3 py-1 text-xs font-semibold", badge[it.status])}>{it.status}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
