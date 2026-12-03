export interface Banner {
  id: string;
  title: string;
  subtitle?: string | null;
  badge?: string | null;
  discount?: string | null;
  link?: string | null;
  image?: string | null;
}

export interface HomeData {
  categories: string[];
  banners: Banner[];
  flash: any[];
  flashEndsAt: string | null;
  deals: any[];
  recommended: { items: any[]; page: number; pageCount: number; total: number };
}

/** Promo card tints from the design: green "New season", orange "Weekend audio". */
export const PROMO_STYLES = [
  { bg: "#E4F1EC", label: "#08523B", stroke: "#0B6E4F" },
  { bg: "#FCEBDD", label: "#8F2D0C", stroke: "#B83A10" },
  { bg: "#E5ECFB", label: "#1E3A8A", stroke: "#1D4ED8" },
];
