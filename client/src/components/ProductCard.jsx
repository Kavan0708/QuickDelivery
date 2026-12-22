import { Star, Plus } from "lucide-react";
import { useCart } from "../context/CartContext";
export default function ProductCard({product}) {
 const {add}=useCart();
 return <article className="product-card"><div className="product-image">{product.image&&<img src={product.image} alt={product.name}/>}{product.tag&&<span className="product-tag">{product.tag}</span>}<button className="add-button" disabled={product.stock===0} onClick={()=>add(product)} aria-label={`Add ${product.name}`}><Plus size={19}/></button></div><div className="product-info">{product.rating&&<div className="rating"><Star size={13} fill="currentColor"/> {product.rating}</div>}<h3>{product.name}</h3><p>{product.unit}{product.stock===0&&" · Out of stock"}</p><div className="price-row"><strong>₹{product.price.toLocaleString("en-IN")}</strong>{product.oldPrice>product.price&&<del>₹{product.oldPrice.toLocaleString("en-IN")}</del>}</div></div></article>;
}
