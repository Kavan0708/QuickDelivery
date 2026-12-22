import { useCallback, useState } from "react";
import { Sparkles } from "lucide-react";
import api, { errorText, label, money } from "../../api";
import usePoll from "../../usePoll";
import { categories } from "../../data/products";

const TABS = ["Overview", "Orders", "Delivery partners", "Sellers", "Products", "Customers"];
const NEXT = { PENDING: "CONFIRMED", CONFIRMED: "PREPARING", PREPARING: "READY_FOR_PICKUP" };
const ACTION = { CONFIRMED: "Confirm", PREPARING: "Start preparing", READY_FOR_PICKUP: "Mark ready" };
const get = async url => (await api.get(url)).data;

// Runs a change, shows any error, then refreshes the list.
function useAction(reload) {
  const [message, setMessage] = useState("");
  const run = async change => {
    let ok = true;
    try { await change(); setMessage(""); } catch (e) { setMessage(errorText(e)); ok = false; }
    await reload();
    return ok;
  };
  return [message, run];
}
const Problem = ({ text }) => text ? <p className="error" role="alert">{text}</p> : null;

function Overview() {
  const loader = useCallback(() => get("/admin/stats"), []);
  const { data: s, error } = usePoll(loader);
  const [ai, setAi] = useState(null);
  const [busy, setBusy] = useState(false);
  const [aiError, setAiError] = useState("");
  const summarise = async () => {
    setBusy(true); setAiError("");
    try { setAi((await api.post("/admin/ai-summary")).data); } catch (e) { setAiError(errorText(e)); }
    setBusy(false);
  };
  if (!s) return <><Problem text={error} />{!error && <p className="empty">Loading...</p>}</>;
  const cards = [["Orders today", s.today], ["All orders", s.orders], ["Delivered revenue", money(s.revenue)], ["Customers", s.customers], ["Partners online", `${s.partnersOnline} / ${s.partners}`], ["Partners to approve", s.partnersPending], ["Sellers to approve", s.sellersPending]];
  return <>
    <Problem text={error} />
    <div className="stat-grid">{cards.map(([k, v]) => <div className="stat" key={k}><small>{k}</small><b>{v}</b></div>)}</div>
    <section className="panel-box ai-box">
      <div className="row"><h2><Sparkles size={17} /> {ai?.mode === "basic" ? "Operations summary (basic)" : "AI operations summary"}</h2><button className="primary-button small" onClick={summarise} disabled={busy}>{busy ? "Thinking..." : "Generate"}</button></div>
      <Problem text={aiError} />
      <p className="summary-text">{ai ? ai.summary : "Get a short briefing on what needs your attention."}</p>
    </section>
    <div className="two-col">
      <section className="panel-box"><h2>Orders by status</h2>{Object.entries(s.byStatus).map(([k, v]) => <div className="row" key={k}><span>{label(k)}</span><b>{v}</b></div>)}{!s.orders && <p>No orders yet.</p>}</section>
      <section className="panel-box"><h2>Top products</h2>{s.topProducts.map(p => <div className="row" key={p.name}><span>{p.name}</span><b>{p.quantity} sold</b></div>)}{!s.topProducts.length && <p>No sales yet.</p>}
        <h2>Low stock</h2>{s.lowStock.map(p => <div className="row" key={p.name}><span>{p.name}</span><b>{p.stock} left</b></div>)}{!s.lowStock.length && <p>All products are stocked.</p>}</section>
    </div>
  </>;
}

function Orders() {
  const [status, setStatus] = useState("");
  const loader = useCallback(async () => {
    const [orders, users] = await Promise.all([get(`/admin/orders?status=${status}`), get("/admin/users?role=delivery")]);
    return { orders, online: users.filter(u => u.active && u.approved && u.available) };
  }, [status]);
  const { data, error, reload } = usePoll(loader);
  const [message, run] = useAction(reload);
  return <>
    <div className="row"><select value={status} onChange={e => setStatus(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option>{["PENDING", "CONFIRMED", "PREPARING", "READY_FOR_PICKUP", "ASSIGNED", "PICKED_UP", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"].map(s => <option key={s} value={s}>{label(s)}</option>)}</select></div>
    <Problem text={error || message} />
    {data && !data.orders.length && <p className="empty">No orders here.</p>}
    {data?.orders.map(o => <article className="work-card" key={o._id}>
      <div className="row"><b>#{o._id.slice(-6).toUpperCase()} · {o.customerName}</b><span className="status-pill">{label(o.status)}</span></div>
      <small>{o.items.map(i => `${i.name} × ${i.quantity}`).join(", ")}</small>
      <small>{o.address} · {o.phone}</small>
      <small>{money(o.total)} · {o.paymentMethod} · {label(o.paymentStatus)}{o.deliveryPartner && ` · Partner: ${o.deliveryPartner.name}`}</small>
      <div className="actions">
        {NEXT[o.status] && <button className="primary-button small" onClick={() => run(() => api.patch(`/admin/orders/${o._id}/status`, { status: NEXT[o.status] }))}>{ACTION[NEXT[o.status]]}</button>}
        {["READY_FOR_PICKUP", "ASSIGNED"].includes(o.status) && (data.online.length
          ? <select value="" aria-label="Assign delivery partner" onChange={e => run(() => api.patch(`/admin/orders/${o._id}/assign`, { partnerId: e.target.value }))}><option value="" disabled>{o.status === "ASSIGNED" ? "Reassign to..." : "Assign to..."}</option>{data.online.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}</select>
          : <small>No delivery partner is online</small>)}
        {!["DELIVERED", "CANCELLED", "REFUNDED"].includes(o.status) && <button className="text-button" onClick={() => window.confirm("Cancel this order?") && run(() => api.patch(`/admin/orders/${o._id}/status`, { status: "CANCELLED" }))}>Cancel</button>}
      </div>
    </article>)}
  </>;
}

function People({ role }) {
  const loader = useCallback(() => get(`/admin/users?role=${role}`), [role]);
  const { data, error, reload } = usePoll(loader);
  const [message, run] = useAction(reload);
  const blank = { name: "", email: "", phone: "", password: "" };
  const [form, setForm] = useState(blank);
  const add = async e => {
    e.preventDefault();
    if (await run(() => api.post("/admin/delivery-partners", form))) setForm(blank);
  };
  const update = (u, change) => run(() => api.patch(`/admin/users/${u._id}`, change));
  return <>
    {role === "delivery" && <form className="inline-form" onSubmit={add}>
      {[["name", "Name", "text"], ["email", "Email", "email"], ["phone", "Phone", "tel"], ["password", "Password (8+)", "password"]].map(([k, p, type]) =>
        <input key={k} required type={type} minLength={k === "password" ? 8 : undefined} placeholder={p} aria-label={p} value={form[k]} autoComplete="off" onChange={e => setForm({ ...form, [k]: e.target.value })} />)}
      <button className="primary-button small">Add partner</button>
    </form>}
    <Problem text={error || message} />
    {data && !data.length && <p className="empty">Nobody here yet.</p>}
    {data?.map(u => <article className="work-card" key={u._id}>
      <div className="row"><b>{u.name}</b><span className="status-pill">{!u.active ? "Blocked" : !u.approved ? "Awaiting approval" : role === "delivery" ? (u.available ? "Online" : "Offline") : "Active"}</span></div>
      <small>{u.email}{u.phone && ` · ${u.phone}`}</small>
      {u.location?.at && <a className="hint" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${u.location.lat},${u.location.lng}`}>📍 Last delivery location · {new Date(u.location.at).toLocaleString("en-IN")}</a>}
      <div className="actions">
        {role !== "customer" && !u.approved && <button className="primary-button small" onClick={() => update(u, { approved: true })}>Approve</button>}
        <button className="text-button" onClick={() => update(u, { active: !u.active })}>{u.active ? "Block" : "Unblock"}</button>
      </div>
    </article>)}
  </>;
}

export function ProductRow({ p, run }) {
  const [price, setPrice] = useState(p.price);
  const [stock, setStock] = useState(p.stock);
  return <article className="work-card">
    <div className="row"><b>{p.name}</b><span className="status-pill">{p.active ? p.category : "Hidden"}</span></div>
    <div className="actions">
      <label>Price ₹<input type="number" min="0" value={price} onChange={e => setPrice(e.target.value)} /></label>
      <label>Stock<input type="number" min="0" value={stock} onChange={e => setStock(e.target.value)} /></label>
      <button className="primary-button small" disabled={price === "" || stock === ""} onClick={() => run(() => api.patch(`/products/${p._id}`, { price: Number(price), stock: Number(stock) }))}>Save</button>
      <button className="text-button" onClick={() => run(() => api.patch(`/products/${p._id}`, { active: !p.active }))}>{p.active ? "Hide from store" : "Show in store"}</button>
    </div>
  </article>;
}

export function Products({ source = "/admin/products" }) {
  const loader = useCallback(() => get(source), [source]);
  // Long interval so typing in a row is not interrupted
  const { data, error, reload } = usePoll(loader, 60000);
  const [message, run] = useAction(reload);
  const blank = { name: "", category: categories[0].name, price: "", stock: "", unit: "", image: "" };
  const [form, setForm] = useState(blank);
  const field = k => ({ value: form[k], "aria-label": k, onChange: e => setForm({ ...form, [k]: e.target.value }) });
  const add = async e => {
    e.preventDefault();
    if (await run(() => api.post("/products", { ...form, unit: form.unit || "1 unit", price: Number(form.price), stock: Number(form.stock) }))) setForm(blank);
  };
  return <>
    <form className="inline-form" onSubmit={add}>
      <input required placeholder="Product name" {...field("name")} />
      <select {...field("category")}>{categories.map(c => <option key={c.name}>{c.name}</option>)}</select>
      <input required type="number" min="0" placeholder="Price ₹" {...field("price")} />
      <input required type="number" min="0" placeholder="Stock" {...field("stock")} />
      <input placeholder="Unit, e.g. 500 g" {...field("unit")} />
      <input type="url" placeholder="Image link (optional)" {...field("image")} />
      <button className="primary-button small">Add product</button>
    </form>
    <Problem text={error || message} />
    {data?.map(p => <ProductRow key={p._id + p.updatedAt} p={p} run={run} />)}
  </>;
}

export default function AdminPanel() {
  const [tab, setTab] = useState(TABS[0]);
  return <main className="container page-space">
    <div className="page-title"><span className="eyebrow">QUICKDELIVERY · ADMIN</span><h1>Admin panel</h1></div>
    <div className="tabs">{TABS.map(t => <button key={t} className={t === tab ? "active" : ""} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab === "Overview" && <Overview />}
    {tab === "Orders" && <Orders />}
    {tab === "Delivery partners" && <People key="delivery" role="delivery" />}
    {tab === "Sellers" && <People key="seller" role="seller" />}
    {tab === "Products" && <Products />}
    {tab === "Customers" && <People key="customer" role="customer" />}
  </main>;
}
