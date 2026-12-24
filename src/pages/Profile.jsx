import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import { fetchAlumniDetail } from "../api";
import useBranding from "../useBranding";

function pinIcon(emoji) {
  return L.divIcon({
    className: "emoji-pin",
    html: `<div class="emoji-pin-glyph">${emoji || "📍"}</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}

export default function Profile() {
  const { slug, id } = useParams();
  const branding = useBranding(slug);

  const { data: alum, isLoading } = useQuery({
    queryKey: ["alumni-detail", slug, id],
    queryFn: () => fetchAlumniDetail(slug, id),
    enabled: !!slug && !!id,
  });

  if (isLoading) return <div className="page"><p style={{ padding: 24 }}>Loading...</p></div>;
  if (!alum) return <div className="page"><p style={{ padding: 24 }}>Not found</p></div>;

  const lat = typeof alum.latitude === "number" ? alum.latitude : 20.5937;
  const lng = typeof alum.longitude === "number" ? alum.longitude : 78.9629;

  const primary = branding.primary_color || "#4f46e5";
  const navbarBg = branding.navbar_color || "#ffffff";
  const navbarText = branding.navbar_text_color || "#1e293b";

  const profileFields = Array.isArray(branding.profile_fields) && branding.profile_fields.length
    ? branding.profile_fields
    : ["designation", "gender", "age", "experience", "current_location", "industry", "help_options"];

  const labelMap = {
    designation: "Designation",
    gender: "Gender",
    age: "Age",
    experience: "Experience",
    current_location: "Current Location",
    industry: "Industry",
    ssc_year: "SSC Year",
    full_name: "Full Name",
  };

  return (
    <div className="page">
      <header className="navbar" style={{ background: navbarBg, color: navbarText }}>
        <Link to={`/s/${slug}`} className="brand" style={{ color: navbarText }}>
          {branding.logo_url ? (
            <img src={branding.logo_url} alt="logo" className="logo-img" />
          ) : (
            <div className="logo" style={{ background: primary }}>
              {(branding.school_name || "A").slice(0, 3).toUpperCase()}
            </div>
          )}
          <span>{branding.school_name}</span>
        </Link>
      </header>

      <main className="content">
        <div className="profile-header panel">
          <div className="avatar big" style={{ background: "#e0e7ff", color: primary }}>
            {alum.full_name?.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1>{alum.full_name}</h1>
            <p className="muted">{alum.designation || "—"}</p>
            <div className="tags">
              {alum.ssc_year && <span className="tag">SSC {alum.ssc_year}</span>}
              {alum.age && <span className="tag">Age {alum.age}</span>}
              {alum.gender && <span className="tag">{alum.gender}</span>}
              {alum.experience != null && <span className="tag">{alum.experience} yrs exp</span>}
              {alum.industry && <span className="tag">{alum.industry}</span>}
            </div>
          </div>
        </div>

        <div className="two-col">
          <section className="panel">
            <h2>Details</h2>
            {profileFields
              .filter((f) => f !== "help_options" && f !== "full_name")
              .map((field) => {
                let val = alum[field];
                if (field === "experience" && val != null) val = `${val} years`;
                return (
                  <p key={field}>
                    <strong>{labelMap[field] || field}:</strong>{" "}
                    {val != null && val !== "" ? val : "—"}
                  </p>
                );
              })}

            {profileFields.includes("help_options") && (
              <>
                <h3>Wants to contribute to school</h3>
                <ul>
                  {(alum.help_options || []).length ? (
                    alum.help_options.map((opt) => <li key={opt}>{opt}</li>)
                  ) : (
                    <li>Not specified</li>
                  )}
                </ul>
              </>
            )}
          </section>

          <section className="panel">
            <h2>Location</h2>
            <div style={{ height: 300, borderRadius: 12, overflow: "hidden" }}>
              <MapContainer
                key={`${lat}-${lng}`}
                center={[lat, lng]}
                zoom={11}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[lat, lng]} icon={pinIcon(alum.icon)} />
              </MapContainer>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}