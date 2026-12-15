import { createFileRoute } from "@tanstack/react-router";
import { SafeImage } from "@/components/SafeImage";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { TRUST_PHOTOS } from "@/lib/trust-photos";
import { PageHeader } from "@/components/Reveal";
import { cn } from "@/lib/utils";
import { useGalleryItems } from "@/lib/data";
import { LuxuryPhoto } from "@/components/TrustPhotos";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery & Events — Shalom Life Center" },
      { name: "description", content: "Photos from our community events, children's programs and elder care." },
      { property: "og:title", content: "Gallery — Shalom Life Center" },
      { property: "og:description", content: "Moments of love and care from Shalom Life Center." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Gallery,
});

const photos = TRUST_PHOTOS;
const cats = ["All", "Children", "Women", "Elders", "Events"];

function Gallery() {
  const [cat, setCat] = useState("All");
  const [idx, setIdx] = useState<number | null>(null);
  const { data: uploaded = [] } = useGalleryItems();
  const all: { src: string; cat: string; title: string; place?: string }[] = [...uploaded.map((u) => ({ src: u.url, cat: u.category, title: u.title })), ...photos];
  const list = cat === "All" ? all : all.filter((p) => p.cat === cat);
  const go = (d: number) => setIdx((i) => (i === null ? i : (i + d + list.length) % list.length));

  return (
    <>
      <PageHeader eyebrow="Gallery & Events" title="Moments of grace" />
      <section className="px-5 py-14">
        <div className="mx-auto max-w-6xl">
          <div className="flex gap-2 overflow-x-auto pb-2 sm:justify-center">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={cn("shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-all", cat === c ? "bg-maroon text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent")}>{c}</button>
            ))}
          </div>
          <motion.div layout className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 md:gap-6">
            <AnimatePresence>
              {list.map((p, i) => (
                <motion.button layout key={p.src + p.title} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} onClick={() => setIdx(i)} aria-label={`Open photo: ${p.title}`} className="block w-full text-left">
                  <LuxuryPhoto photo={p} className="aspect-[4/5]" />
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      <AnimatePresence>
        {idx !== null && list[idx] && (
          <motion.div className="fixed inset-0 z-50 grid place-items-center bg-foreground/90 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIdx(null)}>
            <button aria-label="Close" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full glass-dark text-primary-foreground"><X /></button>
            <button aria-label="Previous" onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute left-3 grid h-11 w-11 place-items-center rounded-full glass-dark text-primary-foreground"><ChevronLeft /></button>
            <motion.figure key={idx} initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={(e) => e.stopPropagation()} className="max-w-4xl">
              <SafeImage src={list[idx].src} alt={list[idx].title} className="max-h-[80vh] w-full rounded-2xl object-contain" />
              <figcaption className="mt-3 text-center text-primary-foreground">{list[idx].title}{list[idx].place && <span className="block text-sm opacity-80">{list[idx].place}</span>}</figcaption>
            </motion.figure>
            <button aria-label="Next" onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute right-3 grid h-11 w-11 place-items-center rounded-full glass-dark text-primary-foreground"><ChevronRight /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
