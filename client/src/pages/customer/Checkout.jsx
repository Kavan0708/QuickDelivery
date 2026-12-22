import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import LiveMap from "../../components/LiveMap";
import api, { errorText, money } from "../../api";
export default function Checkout() {
  const { items, total, clear } = useCart();
  const { user } = useAuth();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || "");
  const [address, setAddress] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [destination, setDestination] = useState(null);
  const [locating, setLocating] = useState("");
  const locate = () => {
    if (!navigator.geolocation) return setLocating("This browser cannot share location.");
    setLocating("Getting your location...");
    navigator.geolocation.getCurrentPosition(
      p => { setDestination({ lat: p.coords.latitude, lng: p.coords.longitude }); setLocating("Location added."); },
      () => setLocating("Could not get location. You can still order with your address."),
      { enableHighAccuracy: true, timeout: 10000 });
  };
  const payable = total + (total >= 499 ? 0 : 29);
  const submit = async e => {
    e.preventDefault();
    if (!items.length) return;
    setBusy(true); setError("");
    try {
      await api.post("/orders", { name, phone, address, destination, paymentMethod: "COD", items: items.map(i => ({ productId: i._id, quantity: i.qty })) });
      clear(); setDone(true);
    } catch (err) { setError(errorText(err)); }
    setBusy(false);
  };
  if (done) return <main className="container page-space success-page"><div className="success-icon">✓</div><h1>Order placed!</h1><p>We've received your order. Pay in cash when it arrives.</p><Link className="primary-button" to="/orders">View my orders</Link></main>;
  if (!items.length) return <main className="container page-space"><h1>Your cart is empty</h1><Link to="/">Start shopping</Link></main>;
  return <main className="container page-space"><div className="page-title"><span className="eyebrow">ALMOST THERE</span><h1>Checkout</h1></div>
    <form className="checkout-form" onSubmit={submit}><section className="form-panel">
      <h2>Delivery details</h2>
      <label>Full name<input required value={name} onChange={e => setName(e.target.value)} placeholder="Enter your name" /></label>
      <label>Mobile number<input required pattern="[0-9]{10}" value={phone} onChange={e => setPhone(e.target.value)} placeholder="10-digit mobile number" /></label>
      <label>Full delivery address<textarea required value={address} onChange={e => setAddress(e.target.value)} placeholder="House / flat, street, area, city and PIN code" /></label>
      <button type="button" className="chip" onClick={locate}>📍 Use my current location</button> <small>{locating || "Optional. Helps the delivery partner find you."}</small>
      {destination && <LiveMap destination={destination} />}
      <h2>Payment method</h2>
      <label className="radio-line"><input type="radio" checked readOnly /> Cash on delivery</label>
      <label className="radio-line muted"><input type="radio" disabled /> Online payment (coming soon)</label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="primary-button full-button" disabled={busy}>{busy ? "Placing order..." : `Place order · ${money(payable)}`}</button>
    </section></form>
  </main>;
}
