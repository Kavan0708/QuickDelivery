import { createContext, useContext, useEffect, useMemo, useState } from "react";
const CartContext = createContext(null);
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem("qd_cart")) || []; } catch { return []; }
  });
  useEffect(() => { localStorage.setItem("qd_cart", JSON.stringify(items)); }, [items]);
  const add = product => setItems(current => {
    const found = current.find(item => item._id === product._id);
    return found ? current.map(item => item._id === product._id ? {...item, qty:item.qty+1} : item) : [...current, {...product, qty:1}];
  });
  const change = (id, amount) => setItems(current => current.map(item => item._id === id ? {...item, qty:item.qty+amount} : item).filter(item => item.qty > 0));
  const clear = () => setItems([]);
  const total = useMemo(() => items.reduce((sum,item)=>sum+item.price*item.qty,0),[items]);
  return <CartContext.Provider value={{items,add,change,clear,total,count:items.reduce((s,i)=>s+i.qty,0)}}>{children}</CartContext.Provider>;
}
export const useCart = () => useContext(CartContext);
