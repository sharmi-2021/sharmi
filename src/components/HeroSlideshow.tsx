import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Heart, Pause, Play } from "lucide-react";
import meals from "@/assets/hero-meal-service.jpg";
import elders from "@/assets/hero-elder-care.jpg";
import education from "@/assets/hero-women-education.jpg";
import { Button } from "@/components/ui/button";

const slides = [
  { src: meals, alt: "Volunteers serving hot meals on steel plates to elderly women and men" },
  { src: elders, alt: "Caregivers offering water and companionship to elderly women and men in a community shelter" },
  { src: education, alt: "Rural women learning tailoring while volunteers support children with reading and education" },
];

export function HeroSlideshow() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touched, setTouched] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();
  const stopped = paused || touched || Boolean(reducedMotion);

  useEffect(() => {
    if (stopped) return;
    const timer = window.setInterval(() => setActive((value) => (value + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [stopped, active]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const hold = () => setTouched(true);
    const release = () => setTouched(false);
    el.addEventListener("mouseenter", hold);
    el.addEventListener("mouseleave", release);
    el.addEventListener("touchstart", hold, { passive: true });
    el.addEventListener("touchend", release);
    return () => {
      el.removeEventListener("mouseenter", hold);
      el.removeEventListener("mouseleave", release);
      el.removeEventListener("touchstart", hold);
      el.removeEventListener("touchend", release);
    };
  }, []);

  const slide = slides[active];
  if (!slide) return null;

  const goToDonation = () => {
    const target = document.getElementById("official-donation-information");
    if (!target) return;
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  };

  return (
    <section ref={sectionRef} aria-label="Shalom Life Center community care" aria-roledescription="carousel" className={`cinematic-hero relative isolate flex flex-col justify-end overflow-hidden ${stopped ? "hero-paused" : ""}`}>
      <AnimatePresence initial={false}>
        <motion.div key={active} initial={{ opacity: 0, x: reducedMotion ? 0 : "8%" }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: reducedMotion ? 0 : "-8%" }} transition={{ duration: reducedMotion ? 0 : 1.2, ease: "easeInOut" }} className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <img src={slide.src} alt={slide.alt} width={1920} height={1088} fetchPriority={active === 0 ? "high" : "auto"} className={`hero-pan h-full w-full object-cover object-center ${active % 2 === 1 ? "hero-pan-reverse" : ""}`} />
        </motion.div>
      </AnimatePresence>
      <div className="hero-vignette pointer-events-none absolute inset-0" />
      <motion.div initial={reducedMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="hero-impact relative z-10 mx-auto w-full max-w-6xl px-5 text-hero-ink sm:px-8">
        <h1 className="hero-impact-heading max-w-3xl font-sans text-3xl font-extrabold leading-[1.12] text-hero-ink md:text-5xl">
          Empowering Lives,<br /><span className="text-hero-gold">Restoring Hope</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-hero-ink/95 sm:text-base">
          Dedicated to providing daily meals, elder healthcare, shelter, and education across underprivileged communities.
        </p>
      </motion.div>
      <motion.div initial={reducedMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }} className="hero-actions relative z-10 flex w-full flex-col items-center gap-4 px-3">
        <div className="flex h-8 items-center gap-2 text-hero-ink">
          <div className="flex items-center" role="group" aria-label="Choose community photo">
            {slides.map((item, index) => (
              <Button key={item.src} variant="ghost" size="icon" aria-label={`Show community photo ${index + 1}`} aria-pressed={active === index} onClick={() => setActive(index)} className="h-8 w-8 rounded-full text-hero-ink hover:bg-hero-glass hover:text-hero-ink">
                <span className={`block h-1.5 rounded-full bg-hero-ink transition-all motion-reduce:transition-none ${active === index ? "w-5" : "w-1.5 opacity-50"}`} />
              </Button>
            ))}
          </div>
          {!reducedMotion && <Button variant="ghost" size="icon" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Play slideshow" : "Pause slideshow"} title={paused ? "Play slideshow" : "Pause slideshow"} className="h-8 w-8 rounded-full text-hero-ink hover:bg-hero-glass hover:text-hero-ink">{paused ? <Play /> : <Pause />}</Button>}
        </div>
        <div className="hero-action-bar mx-auto w-full max-w-[190px] rounded-full border border-hero-border bg-hero-glass p-1 backdrop-blur-md sm:p-1.5">
          <Button className="hero-donate h-9 w-full rounded-full px-3 text-xs font-semibold transition-transform hover:scale-[1.03] active:scale-[0.97] motion-reduce:transform-none sm:h-10 sm:text-sm" onClick={goToDonation}>
            <Heart className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" fill="#FFFFFF" stroke="var(--gold-deep)" strokeWidth={1.5} />Donate Now
          </Button>
        </div>
      </motion.div>
    </section>
  );
}