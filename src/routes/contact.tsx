import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Phone, Mail, MapPin, Send } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Reveal } from "@/components/Reveal";
import { SITE, tel } from "@/lib/site";
import { api } from "@/lib/api";
import { inquirySchema, inquiryWhatsAppUrl } from "@/lib/inquiry";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & Volunteer — Shalom Life Center" },
      { name: "description", content: "Call, email or visit Shalom Life Center in Anaiyur, Sivakasi. Volunteer or donate." },
      { property: "og:title", content: "Contact Shalom Life Center" },
      { property: "og:description", content: "Tap to call, email or send a volunteer inquiry." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

const field = "w-full rounded-xl border border-input bg-card px-4 py-3 text-base outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20";

function Contact() {
  const [sending, setSending] = useState(false);
  const [whatsAppUrl, setWhatsAppUrl] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const result = inquirySchema.safeParse({
      name: String(f.get("name")).trim(),
      phone: String(f.get("phone")).trim(),
      email: String(f.get("email") || "").trim() || null,
      type: String(f.get("type")),
      message: String(f.get("message")).trim(),
    });
    if (!result.success) { toast.error("Please check your name, phone and message."); return; }
    setSending(true);
    setWhatsAppUrl("");
    try {
      await api.inquiries.create(result.data);
      const url = inquiryWhatsAppUrl(result.data);
      setWhatsAppUrl(url);
      form.reset();
      toast.success("Inquiry saved. Opening WhatsApp…");
      window.location.assign(url);
    } catch { toast.error("Your inquiry could not be saved. Please try again."); }
    finally { setSending(false); }
  };

  return (
    <>
      <PageHeader eyebrow="Contact Us" title="We'd love to hear from you" />
      <section className="px-5 py-14">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SITE.phones.map((p, i) => (
              <Reveal key={p} delay={i * 0.06}>
                <a href={tel(p)} className="flex items-center gap-3 rounded-2xl bg-maroon p-5 text-primary-foreground shadow-soft transition-transform active:scale-95 hover:-translate-y-1">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold text-primary"><Phone className="h-5 w-5" /></span>
                  <span className="min-w-0"><span className="block text-xs text-primary-foreground/70">Tap to call</span><span className="block font-semibold">{p}</span></span>
                </a>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="glass rounded-2xl p-6 shadow-soft">
                <p className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-primary" /><span>{SITE.address}</span></p>
                <a href={`mailto:${SITE.email}`} className="mt-4 flex gap-3 break-all text-trust"><Mail className="h-5 w-5 shrink-0" />{SITE.email}</a>
              </div>
              <iframe title="Map of Shalom Life Center, Anaiyur, Sivakasi" className="h-72 w-full rounded-2xl shadow-soft" loading="lazy" src="https://www.google.com/maps?q=9.4589092,77.7755902&z=17&output=embed" />
              <a href="https://maps.app.goo.gl/W57D4oKUMUgNkkCE8" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-primary underline"><MapPin className="h-4 w-4" />Open in Google Maps</a>
            </div>
            <form onSubmit={submit} className="glass space-y-4 rounded-3xl p-6 shadow-soft md:p-8">
              <h2 className="text-3xl font-semibold text-primary">Contact & Volunteer Inquiry</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <input required name="name" placeholder="Your name" className={field} maxLength={100} />
                <input required name="phone" type="tel" placeholder="Phone number" className={field} maxLength={20} />
              </div>
              <input name="email" type="email" placeholder="Email (optional)" className={field} maxLength={255} />
              <select name="type" className={field} defaultValue="Volunteer">
                <option>Volunteer</option><option>Donation</option><option>Booking</option><option>General inquiry</option>
              </select>
              <textarea required name="message" rows={4} placeholder="How would you like to help?" className={field} maxLength={1000} />
              <Button type="submit" disabled={sending} className="h-auto w-full rounded-full py-3.5 shadow-glow">
                <Send className="h-4 w-4" /> {sending ? "Submitting…" : "Submit"}
              </Button>
              {whatsAppUrl && <p role="status" className="text-sm text-muted-foreground">Inquiry saved. <a href={whatsAppUrl} className="text-primary underline">Continue to WhatsApp</a></p>}
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
