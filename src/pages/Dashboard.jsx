import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import {
  fetchStats,
  fetchIndustries,
  fetchYears,
  fetchAlumni,
  fetchMapPoints,
} from "../api";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import MapView from "../components/MapView";
import useBranding from "../useBranding";

const COLORS = [
  "#4f46e5", "#10b981", "#f59e0b", "#ef4444", "#06b6d4",
  "#8b5cf6", "#84cc16", "#ec4899", "#14b8a6", "#f97316",
  "#6366f1", "#22c55e",
];

const PAGE_SIZE = 10;

export default function Dashboard() {
  const { slug } = useParams();
  const branding = useBranding(slug);

  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    name: "", surname: "", designation: "", location: "", age: "", experience: "",
  });

  const { data: stats } = useQuery({
    queryKey: ["stats", slug],
    queryFn: () => fetchStats(slug),
    enabled: !!slug,
  });
  const { data: industries } = useQuery({
    queryKey: ["industries", slug],
    queryFn: () => fetchIndustries(slug),
    enabled: !!slug,
  });
  const { data: years } = useQuery({
    queryKey: ["years", slug],
    queryFn: () => fetchYears(slug),
    enabled: !!slug,
  });
  const { data: mapData } = useQuery({
    queryKey: ["map", slug],
    queryFn: () => fetchMapPoints(slug),
    enabled: !!slug,
  });

  const alumniParams = { q, ...filters };
  const { data: alumniData } = useQuery({
    queryKey: ["alumni", slug, alumniParams],
    queryFn: () => fetchAlumni(slug, alumniParams),
    enabled: !!slug,
  });

  const allAlumni = alumniData?.results || [];
  const totalPages = Math.max(1, Math.ceil(allAlumni.length / PAGE_SIZE));
  const paginatedAlumni = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return allAlumni.slice(start, start + PAGE_SIZE);
  }, [allAlumni, page]);

  const handleFilter = (key) => (e) => {
    setPage(1);
    setFilters({ ...filters, [key]: e.target.value });
  };
  const handleSearch = (e) => {
    setPage(1);
    setQ(e.target.value);
  };

  const primary = branding.primary_color || "#4f46e5";
  const navbarBg = branding.navbar_color || "#ffffff";
  const navbarText = branding.navbar_text_color || "#1e293b";
  const navLinks =
  Array.isArray(branding.navbar_links) && branding.navbar_links.length
    ? branding.navbar_links.filter((l) => l.label.toLowerCase() !== "directory")
    : [{ label: "Dashboard", path: "/" }];

  const cardFields =
    Array.isArray(branding.card_fields) && branding.card_fields.length
      ? branding.card_fields
      : ["full_name", "designation", "ssc_year", "age", "gender", "experience", "current_location"];

  const kpiCards =
    Array.isArray(branding.kpi_cards) && branding.kpi_cards.length
      ? branding.kpi_cards
      : [
          { key: "total_alumni", label: "Total Alumni", icon: "👥", color: "#4f46e5" },
          { key: "years_covered", label: "Years Covered", icon: "📅", color: "#10b981" },
          { key: "countries", label: "Countries", icon: "🌍", color: "#f59e0b" },
          { key: "industries", label: "Industries", icon: "💼", color: "#ec4899" },
        ];

  const filterFields =
    Array.isArray(branding.filter_fields) && branding.filter_fields.length
      ? branding.filter_fields
      : ["name", "surname", "designation", "location", "age", "experience"];

  const filterPlaceholders = {
    name: "Name",
    surname: "Surname",
    designation: "Designation (doctor, teacher, engineer...)",
    location: "Location",
    age: "Age",
    experience: "Min Exp",
  };

  const hasActiveFilter =
    q.trim() !== "" || Object.values(filters).some((v) => String(v).trim() !== "");

  const renderCardField = (a, field) => {
    switch (field) {
      case "full_name":
        return <div key={field} className="alumni-name">{a.full_name}</div>;
      case "designation":
        return <div key={field} className="alumni-sub">{a.designation || "—"}</div>;
      case "ssc_year":
        return a.ssc_year ? <span key={field}>SSC {a.ssc_year}</span> : null;
      case "age":
        return a.age ? <span key={field}> · Age {a.age}</span> : null;
      case "gender":
        return a.gender ? <span key={field}> · {a.gender}</span> : null;
      case "experience":
        return a.experience != null ? <span key={field}> · {a.experience} yrs exp</span> : null;
      case "current_location":
        return (
          <div key={field} className="alumni-loc">
            {a.icon} {a.current_location || "—"}
          </div>
        );
      case "industry":
        return <div key={field} className="alumni-sub">{a.industry || "—"}</div>;
      case "help_options":
        return (a.help_options || []).length ? (
          <div key={field} className="alumni-sub">
            {(a.help_options || []).join(", ")}
          </div>
        ) : null;
      default:
        return null;
    }
  };

  return (
    <div className="page">
      <header className="navbar" style={{ background: navbarBg, color: navbarText }}>
        <div className="brand" style={{ color: navbarText }}>
          {branding.logo_url ? (
            <img src={branding.logo_url} alt="logo" className="logo-img" />
          ) : (
            <div className="logo" style={{ background: primary }}>
              {(branding.school_name || "A").slice(0, 3).toUpperCase()}
            </div>
          )}
          <span>{branding.school_name}</span>
        </div>
        <nav>
          {navLinks.map((link, idx) => (
            <a
              key={link.label + idx}
              href={link.path}
              className={idx === 0 ? "active" : ""}
              style={
                idx === 0
                  ? { background: primary, color: "#fff" }
                  : { color: navbarText }
              }
            >
              {link.label}
            </a>
          ))}
        </nav>
      </header>

      <main className="content">
        <h1>{branding.dashboard_name}</h1>
        {branding.dashboard_subtitle ? (
          <p className="muted" style={{ marginTop: -8, marginBottom: 16 }}>
            {branding.dashboard_subtitle}
          </p>
        ) : null}

        <div className="kpi-grid">
          {kpiCards.map((kpi) => (
            <div
              key={kpi.key}
              className="kpi-card"
              style={{ borderLeft: `5px solid ${kpi.color || primary}` }}
            >
              <div
                className="kpi-icon"
                style={{
                  background: `${kpi.color || primary}1a`,
                  color: kpi.color || primary,
                }}
              >
                {kpi.icon || "📊"}
              </div>
              <div>
                <span>{kpi.label}</span>
                <strong>{stats?.[kpi.key] ?? "—"}</strong>
              </div>
            </div>
          ))}
        </div>

        <div className="two-col">
          <section className="panel" id="directory">
              <div className="panel-header-row">
                <h2>Browse Alumni</h2>
                <div className="result-count-badge">
                  {hasActiveFilter
                    ? `${allAlumni.length} of ${stats?.total_alumni ?? allAlumni.length} alumni matched`
                    : `${allAlumni.length} alumni found`}
                </div>
              </div>

            <div className="filter-row">
              {filterFields.map((f) => (
                <input
                  key={f}
                  placeholder={filterPlaceholders[f] || f}
                  value={filters[f] || ""}
                  onChange={handleFilter(f)}
                />
              ))}
            </div>



            <div className="alumni-grid-scroll">
              <div className="alumni-grid">
                {paginatedAlumni.map((a) => (
                  <Link key={a.id} to={`/s/${slug}/alumni/${a.id}`} className="alumni-card">
                    <div className="avatar">{a.full_name?.slice(0, 2).toUpperCase()}</div>
                    <div>{cardFields.map((field) => renderCardField(a, field))}</div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="pagination">
              <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                Prev
              </button>
              <span>Page {page} of {totalPages}</span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          </section>

          <section className="panel">
            <h2>Industry Distribution</h2>
            <div style={{ width: "100%", height: 320 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={industries || []} dataKey="count" nameKey="industry" outerRadius={100} label>
                    {(industries || []).map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="legend">
              {(industries || []).map((ind, i) => (
                <span key={ind.industry} className="legend-item">
                  <i style={{ background: COLORS[i % COLORS.length] }} />
                  {ind.industry} ({ind.count})
                </span>
              ))}
            </div>
          </section>
        </div>

        <section className="panel full-width" style={{ marginBottom: 20 }}>
          <h2>Alumni by SSC Year</h2>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={years || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="year" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill={primary} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel full-width">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2>Alumni Distribution Map</h2>
            <div className="muted">{mapData?.count ?? 0} plotted</div>
          </div>
          <MapView slug={slug} points={mapData?.points || []} />
        </section>
      </main>
    </div>
  );
}