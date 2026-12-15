export const SITE = {
  name: "Shalom Life Center",
  reg: "Reg. No. 29/2025",
  tagline:
    "Empowering Underprivileged Children, Women & Elders Shelter Through The Love Of GOD Care and Helping Center",
  phones: ["+91 99652 32672", "+91 87542 03832"] as [string, string],
  email: "shalomlifecenter25@gmail.com",
  inquiryWhatsApp: "919965232672",
  address:
    "D.No. 9/605B/7E, 4th Street, Thiruppathi Nagar, Reserveline, Anaiyur (PO), Sivakasi - 626 124, Virudhunagar Dt. (South India)",
  letterheadAddress: [
    "D.No. 9/605B7/E, 4th Street, Thiruppathi Nagar,",
    "Reserveline, Anaiyur (PO), Sivakasi - 626 124.",
    "Virudhunagar Dt. (South India)",
  ] as [string, string, string],
};

export const tel = (p: string) => `tel:${p.replace(/\s/g, "")}`;

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/causes", label: "Our Causes" },
  { to: "/volunteer", label: "Volunteer" },
  { to: "/leadership", label: "Leadership" },
  { to: "/gallery", label: "Gallery" },
  { to: "/contact", label: "Contact" },
] as const;

export const MOBILE_NAV = [NAV[0], NAV[2], NAV[3], NAV[5], NAV[6]] as const;
