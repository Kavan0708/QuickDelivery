import { useEffect, useState } from "react";
import api, { errorText } from "./api";
// While active, sends this device's position to the server every 10 seconds.
export default function useShareLocation(active) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!active) { setStatus(""); return; }
    if (!navigator.geolocation || !window.isSecureContext) { setStatus("Location needs HTTPS (or localhost) in this browser."); return; }
    let latest = null, sent = false, stopped = false;
    const send = async () => {
      if (!latest) return;
      try { await api.patch("/delivery/location", latest); if (!stopped) setStatus("Sharing your live location with the customer."); }
      catch (e) { if (!stopped) setStatus(errorText(e)); }
    };
    setStatus("Getting your location...");
    const watch = navigator.geolocation.watchPosition(
      p => { latest = { lat: p.coords.latitude, lng: p.coords.longitude }; if (!sent) { sent = true; send(); } },
      e => { latest = null; sent = false; setStatus(e.code === 1 ? "Location is blocked. Allow location for this site in the browser settings." : "Cannot get your location. Turn on GPS."); },
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    const timer = setInterval(send, 10000);
    return () => { stopped = true; navigator.geolocation.clearWatch(watch); clearInterval(timer); };
  }, [active]);
  return status;
}
