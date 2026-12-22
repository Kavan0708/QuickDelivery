import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const pin = emoji => L.divIcon({ className: "map-pin", html: emoji, iconSize: [34, 34], iconAnchor: [17, 17] });

// OpenStreetMap map: the delivery partner and, if shared, the customer's location.
export default function LiveMap({ partner, destination }) {
  const box = useRef(null);
  const map = useRef(null);
  const markers = useRef(null);
  const fitted = useRef("");

  useEffect(() => {
    map.current = L.map(box.current, { zoomAnimation: false }).setView([23.0225, 72.5714], 13);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap contributors" }).addTo(map.current);
    markers.current = L.layerGroup().addTo(map.current);
    return () => { map.current.stop(); map.current.remove(); fitted.current = ""; };
  }, []);

  useEffect(() => {
    markers.current.clearLayers();
    const points = [];
    for (const [place, emoji, title] of [[partner, "🛵", "Delivery partner"], [destination, "🏠", "Delivery address"]]) {
      if (place?.lat === undefined) continue;
      L.marker([place.lat, place.lng], { icon: pin(emoji), title }).addTo(markers.current);
      points.push([place.lat, place.lng]);
    }
    if (!points.length) return;
    // Zoom to fit when a marker first appears, then follow without undoing the user's zoom.
    const shape = String(points.length);
    if (fitted.current !== shape) { map.current.fitBounds(points, { padding: [40, 40], maxZoom: 16 }); fitted.current = shape; }
    else if (!map.current.getBounds().contains(points[0])) map.current.panTo(points[0]);
  }, [partner?.lat, partner?.lng, destination?.lat, destination?.lng]);

  return <div className="live-map" ref={box} />;
}

// Straight-line distance in km
export function distanceKm(a, b) {
  const rad = d => d * Math.PI / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
