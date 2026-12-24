import { useQuery } from "@tanstack/react-query";
import { fetchBranding } from "./api";

const DEFAULT_BRANDING = {
  school_name: "Alumni",
  dashboard_name: "Alumni Dashboard",
  dashboard_subtitle: "",
  logo_url: null,
  primary_color: "#4f46e5",
  navbar_color: "#ffffff",
  navbar_text_color: "#1e293b",
  navbar_links: [
    { label: "Dashboard", path: "/" },
  ],
  card_fields: [
    "full_name", "designation", "ssc_year", "age",
    "gender", "experience", "current_location",
  ],
  profile_fields: [
    "designation", "gender", "age", "experience",
    "current_location", "industry", "help_options",
  ],
  kpi_cards: [
    { key: "total_alumni", label: "Total Alumni", icon: "👥", color: "#4f46e5" },
    { key: "years_covered", label: "Years Covered", icon: "📅", color: "#10b981" },
    { key: "countries", label: "Countries", icon: "🌍", color: "#f59e0b" },
    { key: "industries", label: "Industries", icon: "💼", color: "#ec4899" },
  ],
};

export default function useBranding(slug) {
  const { data } = useQuery({
    queryKey: ["branding", slug],
    queryFn: () => fetchBranding(slug),
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
  });
  return { ...DEFAULT_BRANDING, ...(data || {}) };
}