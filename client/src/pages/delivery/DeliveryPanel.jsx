import { useCallback, useState } from "react";
import { MapPin, Phone } from "lucide-react";
import api, { errorText, label, money } from "../../api";
import usePoll from "../../usePoll";
import useShareLocation from "../../useShareLocation";

const STEP = { ASSIGNED: ["PICKED_UP", "Picked up"], PICKED_UP: ["OUT_FOR_DELIVERY", "Start delivery"], OUT_FOR_DELIVERY: ["DELIVERED", "Mark delivered"] };

export default function DeliveryPanel() {
  const loader = useCallback(async () => {
    const me = (await api.get("/delivery/me")).data;
    const orders = me.approved ? (await api.get("/delivery/orders")).data : [];
    return { me, orders };
  }, []);
  const { data, error, reload } = usePoll(loader, 8000);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async change => {
    setBusy(true);
    try { await change(); setMessage(""); } catch (e) { setMessage(errorText(e)); }
    await reload();
    setBusy(false);
  };
  const sharing = useShareLocation(Boolean(data?.orders.some(o => STEP[o.status])));
  if (!data) return <main className="container page-space">{error ? <p className="error">{error}</p> : <p className="empty">Loading...</p>}</main>;
  const { me, orders } = data;
  const current = orders.filter(o => STEP[o.status]);
  const history = orders.filter(o => !STEP[o.status]);
  return <main className="container page-space narrow">
    <div className="page-title"><span className="eyebrow">QUICKDELIVERY · DELIVERY</span><h1>Hi, {me.name}</h1></div>
    {(error || message) && <p className="error" role="alert">{error || message}</p>}
    {!me.approved ? <div className="empty-cart"><div>⏳</div><h2>Waiting for approval</h2><p>An admin needs to approve your account before you can take deliveries.</p></div> : <>
      <div className="panel-box row">
        <span><b>{me.available ? "You're online" : "You're offline"}</b><br /><small>{me.available ? "Admin can assign you orders." : "Go online to receive orders."}</small></span>
        <button className="primary-button small" disabled={busy} onClick={() => run(() => api.patch("/delivery/availability", { available: !me.available }))}>{me.available ? "Go offline" : "Go online"}</button>
      </div>
      <div className="stat-grid">{[["Today's deliveries", me.todayDelivered], ["Today's earnings", money(me.todayEarnings)], ["All deliveries", me.delivered], ["Total earnings", money(me.earnings)]].map(([k, v]) => <div className="stat" key={k}><small>{k}</small><b>{v}</b></div>)}</div>
      <h2>Assigned deliveries</h2>
      {sharing && <p className="hint">📍 {sharing} Keep this screen open.</p>}
      {!current.length && <p className="empty">No active deliveries.</p>}
      {current.map(o => <article className="work-card" key={o._id}>
        <div className="row"><b>#{o._id.slice(-6).toUpperCase()} · {o.customerName}</b><span className="status-pill">{label(o.status)}</span></div>
        <small>{o.items.map(i => `${i.name} × ${i.quantity}`).join(", ")}</small>
        <small>{o.address}</small>
        <b>Collect {money(o.total)} in cash</b>
        <div className="actions">
          <button className="primary-button small" disabled={busy} onClick={() => (STEP[o.status][0] !== "DELIVERED" || window.confirm(`Delivered and collected ${money(o.total)}?`)) && run(() => api.patch(`/delivery/orders/${o._id}/status`, { status: STEP[o.status][0] }))}>{STEP[o.status][1]}</button>
          <a className="chip" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(o.destination?.lat !== undefined ? `${o.destination.lat},${o.destination.lng}` : o.address)}`}><MapPin size={14} /> Directions</a>
          <a className="chip" href={`tel:${o.phone}`}><Phone size={14} /> Call</a>
        </div>
      </article>)}
      <h2>History</h2>
      {!history.length && <p className="empty">Completed deliveries show up here.</p>}
      {history.map(o => <article className="work-card" key={o._id}><div className="row"><b>#{o._id.slice(-6).toUpperCase()} · {money(o.total)}</b><span className="status-pill">{label(o.status)}</span></div><small>{o.address}</small></article>)}
    </>}
  </main>;
}
