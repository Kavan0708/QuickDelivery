import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { errorText } from "../../api";
const HOME = { admin: "/admin", delivery: "/delivery", seller: "/seller" };
export default function Login() {
  const { login, register } = useAuth();
  const nav = useNavigate();
  const { state } = useLocation();
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", role: ["seller", "delivery"].includes(state?.role) ? state.role : "customer" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const field = key => ({ value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) });
  const submit = async e => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const user = await (isNew ? register(form) : login(form));
      nav(HOME[user.role] || state?.from || "/", { replace: true });
    } catch (err) { setError(errorText(err)); setBusy(false); }
  };
  return <main className="login-wrap"><form className="login-card" onSubmit={submit}>
    <span className="eyebrow">{isNew ? "JOIN US" : "WELCOME BACK"}</span>
    <h1>{isNew ? "Create account" : "Sign in"}</h1>
    {isNew && <>
      <label>Full name<input required {...field("name")} /></label>
      <label>Mobile number<input required pattern="[0-9]{10}" {...field("phone")} placeholder="10-digit mobile number" /></label>
      <label>I am a<select {...field("role")}><option value="customer">Customer</option><option value="seller">Seller</option><option value="delivery">Delivery partner</option></select></label>
    </>}
    <label>Email address<input required type="email" {...field("email")} placeholder="you@example.com" /></label>
    <label>Password<input required type="password" minLength={isNew ? 8 : undefined} {...field("password")} placeholder={isNew ? "At least 8 characters" : ""} /></label>
    <p className="hint">Tip: open a new tab to use a second account. Each tab stays signed in separately.</p>
    {error && <p className="error" role="alert">{error}</p>}
    <button className="primary-button full-button" disabled={busy}>{busy ? "Please wait..." : isNew ? "Create account" : "Sign in"}</button>
    <button type="button" className="link-button" onClick={() => { setIsNew(!isNew); setError(""); }}>{isNew ? "Already have an account? Sign in" : "New here? Create an account"}</button>
    <Link to="/" className="back-link">← Back to home</Link>
  </form></main>;
}
