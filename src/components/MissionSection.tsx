import { Link } from "@tanstack/react-router";
import { useMission } from "@/lib/mission-query";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/Reveal";
import community from "@/assets/hero-community.jpg";
import { SafeImage } from "@/components/SafeImage";

export function MissionSection() {
  const mission = useMission();
  const featured = mission.photos.find(photo => photo.featured) ?? mission.photos[0];
  return <section aria-label="Our Mission" className="px-5 py-16">
    <div className="mx-auto max-w-6xl">
      <div className="grid gap-10 md:grid-cols-2 md:items-center">
        <Reveal><SafeImage src={featured?.url || community} fallback={community} alt={featured?.title || "Women, children and elders together in a caring community"} width={1536} height={1024} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" /></Reveal>
        <Reveal><p className="text-xs font-semibold uppercase tracking-widest text-primary/70">Our Mission</p><h2 className="mt-3 text-4xl font-semibold text-primary">Love, care and dignity for every generation.</h2><p className="mt-5 whitespace-pre-wrap break-words leading-relaxed text-muted-foreground">{mission.statement}</p><Button asChild className="mt-6"><Link to="/causes">Explore Our Causes</Link></Button></Reveal>
      </div>
      {(mission.vision || mission.values.length > 0) && <div className="mt-12 grid gap-10 border-t border-border pt-10 md:grid-cols-2">
        {mission.vision && <div><h3 className="text-3xl font-semibold text-primary">Our Vision</h3><p className="mt-4 whitespace-pre-wrap break-words leading-relaxed text-muted-foreground">{mission.vision}</p></div>}
        {mission.values.length > 0 && <div><h3 className="text-3xl font-semibold text-primary">Core Values</h3><ul className="mt-4 space-y-3">{mission.values.map((value, i) => <li key={i} className="break-words border-l-2 border-gold pl-4 text-muted-foreground">{value}</li>)}</ul></div>}
      </div>}
      {mission.photos.length > 1 && <div className="mt-10 grid gap-5 sm:grid-cols-2 md:grid-cols-3">{mission.photos.filter(photo => photo.path !== featured?.path).map(photo => <figure key={photo.path}><SafeImage src={photo.url} fallback={community} alt={photo.title} width={1024} height={768} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" /><figcaption className="mt-2 break-words text-sm text-muted-foreground">{photo.title}</figcaption></figure>)}</div>}
    </div>
  </section>;
}