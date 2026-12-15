/** Static copies in /public/trust so every trust photo renders on any host (Lovable, Vercel, etc.). */
const staticPhoto = (name: string) => ({ url: `/trust/${name}.jpg` });
const reliefWoman = staticPhoto("relief-woman-supplies");
const reliefFamily = staticPhoto("relief-family-supplies");
const villageGroup = staticPhoto("mahardar-village-group");
const elderSupplies = staticPhoto("elder-care-supplies");
const elderBlanket = staticPhoto("elder-care-blanket");
const eduGroup = staticPhoto("education-center-group");
const eduGirlAward = staticPhoto("education-girl-award");
const eduBoyAward = staticPhoto("education-boy-award");
const eduGirlPlate = staticPhoto("education-girl-plate");
const boardGroup = staticPhoto("board-meeting-group");
const boardTeam = staticPhoto("board-meeting-team");
const officeBanner = staticPhoto("office-banner");
const officeSign = staticPhoto("office-signboard");
const sivakasiGift = staticPhoto("sivakasi-children-gift");
const sivakasiGroup = staticPhoto("sivakasi-children-group");
const openTrustees = staticPhoto("opening-day-trustees");
const openClass = staticPhoto("opening-day-class");
const openChildren = staticPhoto("opening-day-children");
const openCelebration = staticPhoto("opening-day-celebration");

export const FIELD_PLACES = {
  dang: "Mahardar Village, Dang District, Gujarat",
  silvassa: "Children's Education Center, Silvassa",
  office: "Trust office, Anaiyur, Sivakasi",
  sivakasi: "Shalom Life Center, Sivakasi",
} as const;

export type TrustPhoto = { src: string; title: string; cat: "Children" | "Women" | "Elders" | "Events"; place: string; wide?: boolean };

/** Real photographs from Shalom Life Center field programs (not used in the hero slideshow). */
export const TRUST_PHOTOS: TrustPhoto[] = [
  { src: openTrustees.url, title: "Opening day — trustees with our children", cat: "Events", place: FIELD_PLACES.sivakasi, wide: true },
  { src: openClass.url, title: "Opening day — first class", cat: "Children", place: FIELD_PLACES.sivakasi, wide: true },
  { src: openChildren.url, title: "Opening day — children together", cat: "Events", place: FIELD_PLACES.sivakasi, wide: true },
  { src: openCelebration.url, title: "Opening day celebration", cat: "Events", place: FIELD_PLACES.sivakasi, wide: true },
  { src: sivakasiGift.url, title: "Our Sivakasi children", cat: "Children", place: FIELD_PLACES.sivakasi, wide: true },
  { src: boardGroup.url, title: "Board meeting — our trustees", cat: "Events", place: FIELD_PLACES.office, wide: true },
  { src: sivakasiGroup.url, title: "Sharing gifts together", cat: "Children", place: FIELD_PLACES.sivakasi, wide: true },
  { src: eduGroup.url, title: "Children's Education Center family", cat: "Children", place: FIELD_PLACES.silvassa, wide: true },
  { src: boardTeam.url, title: "Board members together", cat: "Events", place: FIELD_PLACES.office, wide: true },
  { src: officeBanner.url, title: "Our meeting hall", cat: "Events", place: FIELD_PLACES.office },
  { src: officeSign.url, title: "Shalom Life Center office", cat: "Events", place: FIELD_PLACES.office },
  { src: villageGroup.url, title: "Community relief gathering", cat: "Events", place: FIELD_PLACES.dang, wide: true },
  { src: elderBlanket.url, title: "Warm blankets for elders", cat: "Elders", place: FIELD_PLACES.dang },
  { src: eduGirlAward.url, title: "Encouraging young learners", cat: "Children", place: FIELD_PLACES.silvassa },
  { src: reliefWoman.url, title: "Ration kits for mothers", cat: "Women", place: FIELD_PLACES.dang },
  { src: eduBoyAward.url, title: "School supplies for every child", cat: "Children", place: FIELD_PLACES.silvassa },
  { src: elderSupplies.url, title: "Care packages for grandmothers", cat: "Elders", place: FIELD_PLACES.dang },
  { src: eduGirlPlate.url, title: "Celebrating progress in class", cat: "Children", place: FIELD_PLACES.silvassa },
  { src: reliefFamily.url, title: "Household relief for families", cat: "Women", place: FIELD_PLACES.dang },
];
