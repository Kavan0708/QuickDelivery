import { Link } from "react-router-dom";
import api, { label, money } from "../../api";
import usePoll from "../../usePoll";
import LiveMap, { distanceKm } from "../../components/LiveMap";

const ON_THE_WAY = ["ASSIGNED", "PICKED_UP", "OUT_FOR_DELIVERY"];
function Tracking({ order }) {
  const spot = order.deliveryPartner?.location;
  const home = order.destination?.lat !== undefined ? order.destination : null;
  const seconds = spot?.at ? Math.max(0, Math.round((Date.now() - new Date(spot.at)) / 1000)) : null;
  if (seconds === null) return <p className="hint">The map appears when your delivery partner shares their location.</p>;
  return <>
    <p className="hint">🛵 {seconds < 60 ? `Updated ${seconds} seconds ago` : `Last seen ${Math.round(seconds / 60)} min ago`}{home && ` · about ${distanceKm(spot, home).toFixed(1)} km away (straight line)`}</p>
    <LiveMap partner={spot} destination={home} />
  </>;
}
const load = async () => (await api.get("/orders/mine")).data;
export default function Orders() {
  const { data: orders, error } = usePoll(load, 8000);
  return <main className="container page-space"><div className="page-title"><span className="eyebrow">YOUR QUICKDELIVERY</span><h1>My orders</h1></div>
    {error && <p className="error">{error}</p>}
    {!orders ? !error && <p className="empty">Loading...</p>
      : !orders.length ? <div className="empty-cart"><div>📦</div><h2>No orders yet</h2><p>Your placed orders will appear here.</p><Link className="primary-button" to="/">Start shopping</Link></div>
      : <div className="orders-list">{orders.map(o => <article className="order-box" key={o._id}><div className="order-card">
          <div><b>Order #{o._id.slice(-6).toUpperCase()}</b><small>{new Date(o.createdAt).toLocaleString("en-IN")}</small><small>{o.items.map(i => `${i.name} × ${i.quantity}`).join(", ")}</small>
            {o.deliveryPartner && !["DELIVERED", "CANCELLED"].includes(o.status) && <small>Delivery partner: {o.deliveryPartner.name} {o.deliveryPartner.phone}</small>}</div>
          <div><span className="status-pill">{label(o.status)}</span><b>{money(o.total)}</b></div></div>
          {ON_THE_WAY.includes(o.status) && o.deliveryPartner && <Tracking order={o} />}
        </article>)}</div>}
  </main>;
}
