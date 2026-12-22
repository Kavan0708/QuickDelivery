import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Search, Clock3, ShieldCheck, Truck } from "lucide-react";
import { categories } from "../../data/products";
import { Link } from "react-router-dom";
import api, { errorText } from "../../api";
import CategoryCard from "../../components/CategoryCard";
import ProductCard from "../../components/ProductCard";
export default function Home(){
 const [products,setProducts]=useState(null); const [error,setError]=useState("");
 useEffect(()=>{api.get("/products").then(r=>setProducts(r.data)).catch(e=>setError(errorText(e)));},[]);
 const [category,setCategory]=useState("All"); const [search,setSearch]=useState("");
 const visible=useMemo(()=>(products||[]).filter(p=>(category==="All"||p.category===category)&&p.name.toLowerCase().includes(search.toLowerCase())),[products,category,search]);
 return <main>
  <section className="hero container"><div className="hero-copy"><span className="eyebrow"><span className="live-dot"/> YOUR CITY. YOUR CONVENIENCE.</span><h1>Good things,<br/><em>delivered.</em></h1><p>From fresh groceries to the little things you love. Get everything you need, without slowing down.</p><a className="primary-button" href="#shop">Explore essentials <ArrowRight size={17}/></a><div className="hero-note"><span>✦</span> Fast delivery. Thoughtfully curated.</div></div><div className="hero-visual"><img className="hero-main-img" src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=1100" alt="Fresh groceries in a market"/><div className="delivery-float"><span className="float-icon"><Truck size={19}/></span><span><b>At your doorstep</b><small>Quick, safe & reliable</small></span><span className="float-check">✓</span></div><div className="fresh-stamp">FRESH<br/><b>FINDS</b><small>EVERY DAY</small></div></div></section>
  <section className="benefits container"><div><Clock3/><span><b>Quick delivery</b><small>Right when you need it</small></span></div><div><ShieldCheck/><span><b>Quality assured</b><small>Carefully selected products</small></span></div><div><Truck/><span><b>Easy doorstep delivery</b><small>Track every order</small></span></div></section>
  <section className="container category-section" id="categories"><div className="section-heading"><div><span className="eyebrow">A LITTLE BIT OF EVERYTHING</span><h2>Shop by category</h2></div><span className="muted">Find your everyday favourites</span></div><div className="category-grid">{categories.map(c=><CategoryCard key={c.name} category={c} active={category===c.name} onClick={()=>{setCategory(category===c.name?"All":c.name);document.getElementById("shop")?.scrollIntoView({behavior:"smooth"});}}/>)}</div></section>
  <section className="container shop-section" id="shop"><div className="section-heading product-heading"><div><span className="eyebrow">CURATED FOR YOU</span><h2>{category==="All"?"Popular right now":category}</h2></div><label className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products..."/></label></div><div className="product-grid">{visible.map(p=><ProductCard key={p._id} product={p}/>)}</div>{error&&<p className="empty error">{error}</p>}{!error&&!products&&<p className="empty">Loading products...</p>}{products&&visible.length===0&&<p className="empty">No products found. Try another search.</p>}</section>
  <section className="partner-banner container"><div><span className="eyebrow">GROW WITH QUICKDELIVERY</span><h2>Good things happen<br/>when we work together.</h2><p>Reach more customers. Deliver more smiles.</p></div><div className="partner-actions"><Link to="/seller" className="light-button">Become a seller <ArrowRight size={16}/></Link><Link to="/delivery" className="outline-light">Join as delivery partner</Link></div></section>
 </main>;
}
