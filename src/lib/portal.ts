/** Static copies in /public so Featured Causes render on any host, without the database or CDN. */
export const STATIC_CAUSE_PHOTOS = {
  education: "/causes/education-center-group.jpg",
  health: "/causes/elder-care-blanket.jpg",
  food: "/causes/relief-woman-supplies.jpg",
  women: "/causes/mahardar-village-group.jpg",
} as const;

const { education, health, food, women } = STATIC_CAUSE_PHOTOS;

export const IMPACT = [
  { n: 50, label: "Children Supported" },
  { n: 15, label: "Elders Sheltered & Cared" },
  { n: 50, label: "Free Meals Served" },
] as const;

export const HERO_IMPACT = [
  { n: IMPACT[2].n, label: "Daily Meals Served", kind: "meals" },
  { n: IMPACT[1].n, label: "Elders Sheltered", kind: "elders" },
  { n: IMPACT[0].n, label: "Children Educated", kind: "children" },
] as const;

export const CAUSES = [
  { badge: "Education", title: "Education for Every Child", image: education, text: "School fees, books, uniforms, and tutoring so no child drops out due to financial constraints." },
  { badge: "Healthcare", title: "Free Health & Elder Care", image: health, text: "Regular medical check-ups, free medicines, and dedicated shelter care for underprivileged elders." },
  { badge: "Food Security", title: "Food for All Kitchens", image: food, text: "Nutritious daily meals and monthly ration kits for families, orphans, and women in need." },
  { badge: "Emergency Relief", title: "Women Empowerment & Emergency Fund", image: women, text: "Skill training, shelter, and rapid relief kits during emergencies for vulnerable families." },
] as const;