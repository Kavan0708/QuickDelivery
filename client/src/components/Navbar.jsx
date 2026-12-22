import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ShoppingBag, MapPin, Menu } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
export default function Navbar() {
  const { count } = useCart();
  const { user, logout } = useAuth();
  const [menu, setMenu] = useState(false);
  return <header className="topbar"><div className="nav-wrap">
    <Link to="/" className="brand"><span className="brand-mark">Q</span><span>quick<span className="brand-green">delivery</span><small>EVERYTHING, RIGHT ON TIME</small></span></Link>
    <div className="location"><MapPin size={17}/><span><small>Delivering to</small><b>Ahmedabad, Gujarat</b></span></div>
    <nav className={menu ? "open" : ""} onClick={() => setMenu(false)}>
      <NavLink to="/">Home</NavLink>
      <a href="/#categories">Categories</a>
      {(!user || user.role === "customer") && <NavLink to="/orders">My orders</NavLink>}
      {user?.role === "admin" && <NavLink to="/admin">Admin panel</NavLink>}
      {user?.role === "seller" && <NavLink to="/seller">My store</NavLink>}
      {user?.role === "delivery" && <NavLink to="/delivery">Deliveries</NavLink>}
      {user ? <><NavLink to="/login">Switch account</NavLink><button className="nav-button" onClick={logout}>Sign out ({user.name})</button></> : <NavLink to="/login">Sign in</NavLink>}
    </nav>
    <Link className="cart-button" to="/cart"><ShoppingBag size={18}/> Cart <b className="cart-count">{count}</b></Link>
    <button className="mobile-menu" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><Menu/></button>
  </div></header>;
}
