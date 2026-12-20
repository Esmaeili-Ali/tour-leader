// Bundled cover photos (Wikimedia Commons, see README for full credits).
// Leaders pick one of these; no uploads in this MVP.
export const TOUR_IMAGES = [
  { src: "/tours/isfahan.jpg", label: "اصفهان، میدان نقش جهان" },
  { src: "/tours/shiraz.jpg", label: "شیراز، مسجد نصیرالملک" },
  { src: "/tours/persepolis.jpg", label: "تخت جمشید" },
  { src: "/tours/yazd.jpg", label: "یزد، باغ دولت‌آباد" },
  { src: "/tours/kashan.jpg", label: "کاشان، باغ فین" },
  { src: "/tours/masuleh.jpg", label: "ماسوله" },
  { src: "/tours/kandovan.jpg", label: "روستای کندوان" },
  { src: "/tours/mesr.jpg", label: "کویر مصر" },
] as const;

export const TOUR_IMAGE_SRCS: readonly string[] = TOUR_IMAGES.map((i) => i.src);
