import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import L from "leaflet";
import { Link } from "react-router-dom";

function emojiIcon(emoji) {
  return L.divIcon({
    className: "emoji-pin",
    html: `<div class="emoji-pin-glyph">${emoji || "📍"}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

function createClusterCustomIcon(cluster) {
  const count = cluster.getChildCount();
  return L.divIcon({
    html: `<div class="cluster-badge"><span>${count}</span></div>`,
    className: "cluster-badge-wrap",
    iconSize: L.point(40, 40, true),
  });
}

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    const bounds = L.latLngBounds(points.map((p) => [p.latitude, p.longitude]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 11 });
  }, [points, map]);
  return null;
}

const LEGEND = [
  ["🩺", "Medical / Doctor"],
  ["🏥", "Nurse / Health"],
  ["💊", "Pharma"],
  ["🎓", "Education / Professor"],
  ["💻", "IT / Software"],
  ["⚙️", "Engineer"],
  ["💼", "Business / Owner"],
  ["📊", "Finance"],
  ["🏛️", "Government"],
  ["🌾", "Agriculture"],
  ["🛡️", "Defence / Police"],
  ["⚖️", "Law"],
  ["🚗", "Driver"],
  ["👨‍🍳", "Chef"],
  ["🧵", "Tailoring / Stitching"],
  ["🧺", "Basket Weaving"],
  ["🧶", "Handloom / Powerloom"],
  ["🏠", "Homemaker"],
  ["🎒", "Student / Unemployed"],
  ["📍", "Other"],
];

export default function MapView({ slug, points = [] }) {
  const center = points.length
    ? [points[0].latitude, points[0].longitude]
    : [17.45, 79.7];

  return (
    <div>
      <div style={{ height: 520, borderRadius: 12, overflow: "hidden", border: "1px solid #e2e8f0" }}>
        <MapContainer center={center} zoom={8} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitBounds points={points} />
          <MarkerClusterGroup
            chunkedLoading
            iconCreateFunction={createClusterCustomIcon}
            maxClusterRadius={35}
          >
            {points.map((p) => (
              <Marker
                key={p.id}
                position={[p.latitude, p.longitude]}
                icon={emojiIcon(p.icon)}
              >
                <Popup>
                  <strong>{p.full_name}</strong>
                  <br />
                  {p.ssc_year ? `SSC ${p.ssc_year}` : ""}
                  <br />
                  {p.designation}
                  <br />
                  {p.current_location}
                  <br />
                  <Link to={`/s/${slug}/alumni/${p.id}`}>View profile</Link>
                </Popup>
              </Marker>
            ))}
          </MarkerClusterGroup>
        </MapContainer>
      </div>

      <div className="map-legend">
        {LEGEND.map(([sym, label]) => (
          <span key={label} className="map-legend-item">
            <span className="map-legend-emoji">{sym}</span> {label}
          </span>
        ))}
      </div>
    </div>
  );
}