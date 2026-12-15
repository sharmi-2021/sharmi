import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useGalleryItems } from "@/lib/data";
import { FIELD_PLACES, TRUST_PHOTOS, type TrustPhoto } from "@/lib/trust-photos";
import { cn } from "@/lib/utils";
import { SafeImage } from "@/components/SafeImage";

export function LuxuryPhoto({ photo, className, imgClassName, caption = true }: { photo: Pick<TrustPhoto, "src" | "title"> & { place?: string }; className?: string; imgClassName?: string; caption?: boolean }) {
  return (
    <figure className={cn("luxury-photo group relative", className)}>
      <SafeImage src={photo.src} alt={photo.title} loading="lazy" width={1024} height={1280} className={cn("h-full w-full object-cover object-[50%_30%] transition-transform duration-700 ease-out group-hover:scale-110", imgClassName)} />
      {caption && (
        <figcaption className="photo-caption absolute inset-x-0 bottom-0 p-3 text-left sm:p-4">
          <span className="block text-xs font-semibold leading-snug text-hero-ink sm:text-sm">{photo.title}</span>
          {photo.place && <span className="mt-0.5 hidden text-[11px] text-hero-ink/85 sm:block">{photo.place}</span>}
        </figcaption>
      )}
    </figure>
  );
}

const PROGRAMS = [
  {
    place: FIELD_PLACES.silvassa,
    title: "Evening classes that keep children learning",
    text: "Tuition, school supplies and steady encouragement for children at our education center.",
    photos: TRUST_PHOTOS.filter((p) => p.place === FIELD_PLACES.silvassa),
  },
  {
    place: FIELD_PLACES.dang,
    title: "Relief and care for village families and elders",
    text: "Ration kits, blankets and household supplies shared hand to hand with mothers and grandmothers.",
    photos: TRUST_PHOTOS.filter((p) => p.place === FIELD_PLACES.dang),
  },
];

export function RealFieldImpact() {
  return (
    <section className="bg-muted px-5 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary/70">Real Field Impact</p>
          <h2 className="mt-3 text-4xl font-semibold text-primary md:text-5xl">Genuine service, captured in the field</h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">Every photo below comes from our own community programs — real families, real children, real care.</p>
        </Reveal>
        <div className="mt-12 space-y-14">
          {PROGRAMS.map((prog, i) => {
            const [wide, ...rest] = [...prog.photos].sort((a, b) => Number(!!b.wide) - Number(!!a.wide));
            return (
              <Reveal key={prog.place} delay={0.05}>
                <div className={cn("grid items-center gap-6 lg:grid-cols-5 lg:gap-10", i % 2 === 1 && "lg:[&>*:first-child]:order-2")}>
                  <div className="lg:col-span-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-card px-3 py-1 text-xs font-semibold text-foreground"><MapPin className="h-3.5 w-3.5 text-gold" />{prog.place}</span>
                    <h3 className="mt-4 text-3xl font-semibold leading-tight text-primary">{prog.title}</h3>
                    <p className="mt-3 leading-relaxed text-muted-foreground">{prog.text}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-3">
                    {wide && <LuxuryPhoto photo={wide} className="col-span-2 aspect-[16/9]" imgClassName="object-center" />}
                    {rest.slice(0, 2).map((p) => <LuxuryPhoto key={p.src} photo={p} className="aspect-[3/4]" />)}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function HomeGallery() {
  const { data: uploaded = [] } = useGalleryItems();
  const items = [...uploaded.map((u) => ({ src: u.url, title: u.title })), ...TRUST_PHOTOS].slice(0, 8);
  return (
    <section className="px-5 py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary/70">Gallery</p>
          <h2 className="mt-3 text-4xl font-semibold text-gradient-maroon md:text-5xl">Our Moments &amp; Impact</h2>
        </Reveal>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-5">
          {items.map((p, i) => (
            <Reveal key={p.src + p.title} delay={(i % 4) * 0.06}>
              <LuxuryPhoto photo={p} className="aspect-[4/5]" />
            </Reveal>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link to="/gallery" className="inline-flex items-center gap-2 rounded-full bg-maroon px-7 py-3.5 font-semibold text-primary-foreground shadow-soft transition-transform hover:scale-105">
            View Full Gallery <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
