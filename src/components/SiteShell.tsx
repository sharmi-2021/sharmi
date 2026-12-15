import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
/** Static copy in /public/brand so the crest renders on any host. */
const logo = { url: "/brand/shalom-logo.png" };
import { Home, Images, Menu, Phone, Sparkles, Users, X, Mail, MapPin, Heart } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { MOBILE_NAV, NAV, SITE, tel } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const icons = { "/": Home, "/causes": Sparkles, "/volunteer": Heart, "/gallery": Images, "/contact": Phone } as const;

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className={cn("flex min-w-0 items-center gap-3 py-2", !compact && "sm:gap-4")}>
      <img src={logo.url} alt="Shalom Life Center logo" width={471} height={530} className={cn("w-auto shrink-0 object-contain", compact ? "h-16" : "h-20 sm:h-24")} />
      <span className="min-w-0 leading-tight">
        <span className={cn("block font-brand font-bold leading-tight text-letterhead-title", compact ? "text-lg" : "text-xl sm:text-2xl")}>
          SHALOM LIFE CENTER
        </span>
        <span className="mt-1 block text-xs font-medium text-letterhead-ink">
          {SITE.reg}
        </span>
      </span>
    </Link>
  );
}


/** Cream wave + tan band; everything below the band is transparent so the page (hero photo) shows through. */
function LetterheadWave() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 140" preserveAspectRatio="none" className="letterhead-wave pointer-events-none relative block h-8 w-full sm:h-10 md:h-14">
      <path className="fill-letterhead" d="M0,0 H1440 V30 C1340,22 1200,20 1040,46 C760,96 360,134 0,126 Z" />
      <path className="fill-letterhead-band" d="M0,126 C360,134 760,96 1040,46 C1200,20 1340,22 1440,30 V60 C1350,52 1220,50 1060,74 C780,116 380,140 0,138 Z" />
    </svg>
  );
}

function NavLinks({ compact = false }: { compact?: boolean }) {
  return (
    <>
      {NAV.map((n) => (
        <Link
          key={n.to}
          to={n.to}
          className={cn("whitespace-nowrap rounded-full px-3 py-2 font-medium text-letterhead-ink transition-colors hover:bg-letterhead-band/40", compact ? "text-xs" : "text-sm")}
          activeProps={{ className: "!bg-primary !text-primary-foreground" }}
          activeOptions={{ exact: true }}
        >
          {n.label}
        </Link>
      ))}
      <Link to="/contact" className="ml-2 rounded-full bg-gold px-5 py-2 text-sm font-semibold text-letterhead-ink shadow-soft transition-transform hover:scale-105">
        Donate
      </Link>
    </>
  );
}

export function SiteHeader() {
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const mastheadRef = useRef<HTMLDivElement>(null);
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    const on = () => {
      const bottom = mastheadRef.current?.getBoundingClientRect().bottom ?? 0;
      setCompact(bottom < 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  useEffect(() => setOpen(false), [path]);

  const menuButton = (
    <Button variant="ghost" size="icon" aria-label="Open menu" onClick={() => setOpen(true)} className="h-9 w-9 shrink-0 rounded-full text-letterhead-ink hover:bg-letterhead-band/40 hover:text-letterhead-ink lg:hidden">
      <Menu className="h-5 w-5" />
    </Button>
  );

  return (
    <>
      <div ref={mastheadRef} className="relative z-30">
        <div className="group relative royal-ticker h-8 overflow-hidden text-ticker-ink">
          <div className="flex h-full w-max animate-marquee items-center group-hover:[animation-play-state:paused]">
            {[0, 1].map((k) => (
              <span key={k} aria-hidden={k === 1} className="whitespace-nowrap px-4 text-xs font-bold tracking-wider">
                {[0, 1].map((repeat) => <span key={repeat}>JOIN US IN BUILDING HEALTHIER, STRONGER COMMUNITIES • SHALOM LIFE CENTER (<span className="text-brand-subtitle">{SITE.reg.toUpperCase()}</span>) • EMPOWERING CHILDREN, WOMEN &amp; ELDERS • <Phone className="mx-1 inline h-3 w-3 text-brand-subtitle" aria-hidden="true" /> CALL US:{" "}
                  {SITE.phones.map((p, i) => (
                    <span key={p}>{i > 0 && " / "}<a href={tel(p)} tabIndex={k === 1 ? -1 : undefined} className="underline-offset-2 hover:underline">{p}</a></span>
                  ))} • </span>)}
              </span>
            ))}
          </div>
        </div>

        <header className="letterhead relative border-b border-letterhead-band">
          <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-3 py-1 sm:gap-4 sm:px-6">
            <Link to="/" aria-label="Shalom Life Center home" className="shrink-0">
              <img src={logo.url} alt="Shalom Life Center crest" width={471} height={530} className="h-20 w-auto sm:h-28 md:h-40" />
            </Link>
            <div className="min-w-0 text-center">
              <p className="letterhead-title whitespace-nowrap font-brand text-[21px] font-black leading-none text-letterhead-title min-[380px]:text-[23px] sm:text-[38px] md:text-[48px] lg:text-[50px] xl:text-[66px]">
                SHALOM LIFE CENTER
              </p>
              <p className="mt-1 whitespace-nowrap font-sans text-[11px] font-semibold text-letterhead-ink sm:mt-2 sm:text-sm lg:text-base">{SITE.reg}</p>
            </div>
            <div className="flex flex-col items-end gap-1 self-start pt-1">
              <div className="flex items-center gap-0.5">
                <Button variant="ghost" size="icon" aria-label="Open menu" onClick={() => setOpen(true)} className="-mr-1.5 h-7 w-7 shrink-0 rounded-full text-letterhead-ink hover:bg-letterhead-band/40 hover:text-letterhead-ink lg:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
          <nav aria-label="Main" className="mx-auto hidden max-w-7xl items-center justify-end gap-0.5 px-6 pb-1.5 lg:-mt-3 lg:flex">
            <NavLinks compact />
          </nav>
        </header>
      </div>

      <AnimatePresence>
        {compact && (
          <motion.div
            initial={{ y: "-100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.25 }}
            className="letterhead fixed inset-x-0 top-0 z-40 border-b border-letterhead-band shadow-soft"
          >
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-1.5 sm:px-6">
              <Link to="/" className="flex min-w-0 items-center gap-2">
                <img src={logo.url} alt="" width={471} height={530} className="h-11 w-auto shrink-0" />
                <span className="truncate font-brand text-base font-bold text-letterhead-title sm:text-xl">SHALOM LIFE CENTER</span>
              </Link>
              <nav aria-label="Main (compact)" className="hidden items-center gap-0.5 lg:flex">
                <NavLinks compact />
              </nav>
              {menuButton}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-foreground/50" onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 28 }}
              className="absolute right-0 top-0 flex h-full w-[90%] max-w-sm flex-col overflow-y-auto bg-background p-4 shadow-soft sm:p-6"
            >
              <div className="grid grid-cols-[minmax(0,1fr)_40px] items-center gap-2">
                <Logo compact />
                <Button variant="ghost" size="icon" aria-label="Close menu" onClick={() => setOpen(false)} className="h-10 w-10 shrink-0 rounded-full bg-secondary text-primary"><X className="h-5 w-5" /></Button>
              </div>
              <nav className="mt-8 flex flex-col gap-1">
                {NAV.map((n) => (
                  <Link key={n.to} to={n.to} className="rounded-xl px-4 py-3 text-lg font-medium" activeProps={{ className: "bg-maroon text-primary-foreground" }} activeOptions={{ exact: true }}>
                    {n.label}
                  </Link>
                ))}
              </nav>
              <a href={tel(SITE.phones[0])} className="mt-auto flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald py-3.5 font-semibold text-emerald-foreground">
                <Phone className="h-5 w-5" /> Call {SITE.phones[0]}
              </a>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function MobileBottomNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <>
    {path !== "/" && (
      <Link to="/contact" className="fixed bottom-24 right-4 z-40 inline-flex animate-floaty items-center gap-2 rounded-full bg-gold px-5 py-3 text-sm font-bold text-primary shadow-glow md:hidden">
        <Heart className="h-4 w-4" fill="currentColor" /> Donate
      </Link>
    )}
    <nav className="royal-bottom-nav fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 rounded-2xl p-1.5 shadow-soft md:hidden">
      {MOBILE_NAV.map((n) => {
        const Icon = icons[n.to];
        return (
          <Link key={n.to} to={n.to} activeOptions={{ exact: true }} className="flex flex-col items-center gap-0.5 rounded-xl py-2 text-[10px] font-medium text-muted-foreground" activeProps={{ className: "!text-primary bg-secondary" }}>
            <Icon className="h-5 w-5" />
            {n.label}
          </Link>
        );
      })}
    </nav>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary px-5 pb-28 pt-14 text-foreground md:pb-10">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-4 text-sm text-muted-foreground">{SITE.tagline}</p>
        </div>
        <div className="space-y-3 text-sm">
          <p className="font-display text-xl text-gold">Reach Us</p>
          <p className="flex gap-2 text-muted-foreground"><MapPin className="h-4 w-4 shrink-0 translate-y-0.5" />{SITE.address}</p>
          <a href={`mailto:${SITE.email}`} className="flex gap-2 break-all text-muted-foreground hover:text-gold"><Mail className="h-4 w-4 shrink-0" />{SITE.email}</a>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-display text-xl text-gold">Call</p>
          {SITE.phones.map((p) => (
            <a key={p} href={tel(p)} className="flex items-center gap-2 text-muted-foreground hover:text-gold"><Phone className="h-4 w-4" />{p}</a>
          ))}
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-6xl border-t border-border pt-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Shalom Life Center · Registered Charitable Trust {SITE.reg}
      </p>
    </footer>
  );
}
