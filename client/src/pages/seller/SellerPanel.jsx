import { useCallback, useState } from "react";
import api, { errorText, label, money } from "../../api";
import usePoll from "../../usePoll";
import { useAuth } from "../../context/AuthContext";
import { Products } from "../admin/AdminPanel";

const TABS = ["Overview", "My products", "Orders"];
const NEXT = { PENDING: ["CONFIRMED", "Accept order"], CONFIRMED: ["PREPARING", "Start preparing"], PREPARING: ["READY_FOR_PICKUP", "Ready for pickup"] };

export default function SellerPanel() {
  const { user } = useAuth();
  const [tab, setTab] = useState(TABS[0]);
  const loader = useCallback(async () => {
    const [products, orders] = await Promise.all([api.get("/seller/products"), api.get("/seller/orders")]);
    return { products: products.data, orders: orders.data };
  }, []);
  const { data, error, reload } = usePoll(loader, 8000);
  const [message, setMessage] = useState("");
  const update = async (id, status) => {
    try { await api.patch(`/seller/orders/${id}/status`, { status }); setMessage(""); } catch (e) { setMessage(errorText(e)); }
    await reload();
  };

  const header = <div className="page-title"><span className="eyebrow">QUICKDELIVERY · SELLER</span><h1>{user.name}'s store</h1></div>;
  if (!data) return <main className="container page-space">{header}{error
    ? <div className="empty-cart"><div>⏳</div><h2>{error}</h2><p>This page updates by itself once the admin approves your account.</p></div>
    : <p className="empty">Loading...</p>}</main>;

  const { products, orders } = data;
  const sold = orders.filter(o => o.status === "DELIVERED").reduce((s, o) => s + o.total, 0);
  const open = orders.filter(o => !["DELIVERED", "CANCELLED", "REFUNDED"].includes(o.status));
  const low = products.filter(p => p.active && p.stock <= 5);
  return <main className="container page-space">
    {header}
    <div className="tabs">{TABS.map(t => <button key={t} className={t === tab ? "active" : ""} onClick={() => setTab(t)}>{t}{t === "Orders" && open.length ? ` (${open.length})` : ""}</button>)}</div>
    {(error || message) && <p className="error" role="alert">{error || message}</p>}
    {tab === "Overview" && <>
      <div className="stat-grid">{[["Products", products.filter(p => p.active).length], ["Open orders", open.length], ["Delivered sales", money(sold)], ["Low stock", low.length]].map(([k, v]) => <div className="stat" key={k}><small>{k}</small><b>{v}</b></div>)}</div>
      {!products.length && <p className="empty">Start in "My products" and add your first item.</p>}
      {low.map(p => <p className="hint" key={p._id}>Low stock: {p.name} ({p.stock} left)</p>)}
    </>}
    {tab === "My products" && <Products source="/seller/products" />}
    {tab === "Orders" && <>
      {!orders.length && <p className="empty">No orders for your products yet.</p>}
      {orders.map(o => <article className="work-card" key={o._id}>
        <div className="row"><b>#{o._id.slice(-6).toUpperCase()} · {money(o.total)}</b><span className="status-pill">{label(o.status)}</span></div>
        <small>{o.items.map(i => `${i.name} × ${i.quantity}`).join(", ")}</small>
        <small>{new Date(o.createdAt).toLocaleString("en-IN")}</small>
        {NEXT[o.status] && (o.canUpdate
          ? <div className="actions"><button className="primary-button small" onClick={() => update(o._id, NEXT[o.status][0])}>{NEXT[o.status][1]}</button></div>
          : <small>This order has items from other sellers, so the admin updates it.</small>)}
      </article>)}
    </>}
  </main>;
}
