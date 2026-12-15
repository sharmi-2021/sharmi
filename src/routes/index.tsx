import { createFileRoute, Link } from "@tanstack/react-router";
import { animate, motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { BookOpen, Bird, TreePine, HandHeart, Phone, Heart, ArrowRight, Megaphone, Soup, Users, MapPin } from "lucide-react";
import { TRUST_PHOTOS } from "@/lib/trust-photos";
import { HomeGallery, LuxuryPhoto, RealFieldImpact } from "@/components/TrustPhotos";
import { Reveal } from "@/components/Reveal";
import { SITE, tel } from "@/lib/site";
import { useAnnouncement, DEFAULT_ANNOUNCEMENT } from "@/lib/data";
import { HeroSlideshow } from "@/components/HeroSlideshow";
import { FeaturedCauses, VolunteerInvitation, TrustBanner, DonationDetails } from "@/components/PortalSections";
import { HERO_IMPACT } from "@/lib/portal";
import { MissionSection } from "@/components/MissionSection";

export const Route = createFileRoute("/")({ 
  head: () => ({
    meta: [
      { title: "Shalom Life Center — Love, Care & Shelter in Sivakasi" },
      { name: "description", content: "A registered charitable trust empowering underprivileged children, women and elders through the love of God." },
      { property: "og:title", content: "Shalom Life Center — Love, Care & Shelter" },
      { property: "og:description", content: "Empowering underprivileged children, women and elders in Sivakasi, South India." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Counter({ to, suffix = "+" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 2, onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{v.toLocaleString("en-US")}{suffix}</span>;
}

const stats = HERO_IMPACT;
const impactIcons = { meals: Soup, elders: Users, children: BookOpen };

const photoBy = (title: string) => TRUST_PHOTOS.find((p) => p.title === title)!;
const pillars = [
  { icon: BookOpen, title: "Education & Guidance", text: "Books, tuition and mentoring that open doors for every child.", tone: "bg-gold text-primary", photo: photoBy("Encouraging young learners") },
  { icon: Bird, title: "Peace & Faith", text: "Rooted in the love of God, bringing hope and peace to every home.", tone: "bg-trust text-primary-foreground", photo: photoBy("Community relief gathering") },
  { icon: TreePine, title: "Child Welfare & Growth", text: "Nutrition, health and safe spaces so children can flourish.", tone: "bg-hope text-hope-foreground", photo: photoBy("School supplies for every child") },
  { icon: HandHeart, title: "Elderly Care & Shelter", text: "Dignified shelter, meals and companionship for our elders.", tone: "bg-secondary text-primary", photo: photoBy("Care packages for grandmothers") },
];

function Index() {
  const { data: announcement = DEFAULT_ANNOUNCEMENT } = useAnnouncement();
  return (
    <>
      <HeroSlideshow />
      <section aria-label="Our community impact" className="border-b border-border bg-card px-5 py-10 md:py-14">
        <div className="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-border">
          {stats.map((s, i) => {
            const Icon = impactIcons[s.kind];
            return <Reveal key={s.kind} delay={i * 0.08}>
              <div className="px-2 text-center sm:px-6">
                <Icon className="mx-auto mb-3 h-5 w-5 text-gold sm:h-6 sm:w-6" aria-hidden="true" />
                <p className="font-sans text-3xl font-extrabold text-foreground md:text-5xl"><Counter to={s.n} /></p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">{s.label}</p>
              </div>
            </Reveal>;
          })}
        </div>
      </section>

      <section className="bg-muted px-5 pb-14 pt-8 md:pb-24 md:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/70 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary/80 shadow-soft md:px-4 md:tracking-[0.22em]"
          >
            <Heart className="h-3.5 w-3.5 text-primary" fill="currentColor" /> Registered Trust · {SITE.reg}
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 text-3xl font-semibold leading-[1.1] text-primary sm:text-5xl md:text-6xl"
          >
            Serving People. <span className="italic">Empowering Communities.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-foreground/75 md:mt-5 md:text-lg"
          >
            {SITE.tagline}
          </motion.p>
        </div>
      </section>

      <div className="overflow-hidden bg-secondary py-3 text-foreground">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 text-sm">
          <Megaphone className="h-4 w-4 shrink-0 text-gold" />
          <p className="min-w-0 break-words leading-relaxed">{announcement}</p>
        </div>
      </div>

      <section className="bg-muted px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <Reveal className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary/70">Our Four Pillars</p>
            <h2 className="mt-3 text-4xl font-semibold text-gradient-maroon md:text-5xl">What our emblem stands for</h2>
          </Reveal>
          <div className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-4 md:overflow-visible">
            {pillars.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.1} className="w-[78%] shrink-0 snap-center md:w-auto">
                <div className="group h-full rounded-3xl bg-card p-4 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-glow">
                  <LuxuryPhoto photo={p.photo} caption={false} className="aspect-[4/3]" />
                  <div className="px-3 pb-3">
                  <span className={`-mt-7 relative grid h-14 w-14 place-items-center rounded-2xl shadow-soft ${p.tone}`}><p.icon className="h-7 w-7" /></span>
                  <h3 className="mt-5 text-2xl font-semibold text-primary">{p.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{p.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <FeaturedCauses />
      <RealFieldImpact />
      <MissionSection />
      <HomeGallery />
      <VolunteerInvitation />
      <TrustBanner />
      <DonationDetails />

      <section className="px-5 py-20">
        <Reveal className="mx-auto max-w-4xl rounded-lg bg-secondary p-10 text-center text-foreground shadow-glow md:p-14">
          <h2 className="text-3xl font-semibold md:text-5xl">Be the reason someone hopes again.</h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">Your gift provides meals, school books and a safe bed for those who need it most.</p>
          <Link to="/contact" className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 font-semibold text-primary">
            Support our work <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </section>

      <section aria-labelledby="home-map-title" className="bg-muted px-5 py-16 md:py-20">
        <div className="mx-auto max-w-6xl">
          <Reveal className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary/70">Our Location</p>
            <h2 id="home-map-title" className="mt-3 text-4xl font-semibold text-primary md:text-5xl">Find Us On Google Maps</h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm text-muted-foreground md:text-base">{SITE.address}</p>
          </Reveal>
          <Reveal className="mt-8 overflow-hidden rounded-3xl border-2 border-gold/60 bg-card p-2 shadow-soft">
            <div className="relative overflow-hidden rounded-2xl">
              <iframe
                title="Map of Shalom Life Center, Sivakasi"
                className="block h-[26rem] w-full md:h-[30rem]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src="https://www.google.com/maps?q=9.4589092,77.7755902&z=17&output=embed"
              />
              <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center">
                <span className="mb-1 whitespace-nowrap rounded-full bg-card px-3 py-1 text-xs font-bold text-primary shadow-soft">Shalom Life Center</span>
                <MapPin className="h-10 w-10 text-primary drop-shadow-lg" fill="currentColor" stroke="var(--card)" />
              </div>
              <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-gold/60 bg-card/95 p-4 shadow-glow backdrop-blur md:inset-x-auto md:left-4 md:top-4 md:bottom-auto md:max-w-xs">
                <p className="text-lg font-extrabold text-primary">Shalom Life Center</p>
                <p className="mt-1 text-xs leading-relaxed text-foreground/80 md:text-sm">D.No. 9/605B/7E, 4th Street, Thiruppathi Nagar, Reserveline, Anaiyur (PO), Sivakasi - 626 124, Virudhunagar Dt. (South India)</p>
                <a
                  href="https://maps.app.goo.gl/W57D4oKUMUgNkkCE8"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-primary shadow-soft"
                >
                  <MapPin className="h-4 w-4" /> Get Directions
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
