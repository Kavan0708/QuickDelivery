import { useEffect, useRef, useState } from "react";
import { Sparkles, X, Send, Plus } from "lucide-react";
import api, { errorText, money } from "../api";
import { useCart } from "../context/CartContext";

export default function AssistantChat() {
  const { add } = useCart();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([{ role: "assistant", content: "Hi! Tell me what you need, like \"breakfast items under 300\"." }]);
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages, busy, open]);

  const send = async e => {
    e.preventDefault();
    if (!text.trim() || busy) return;
    const next = [...messages, { role: "user", content: text.trim() }];
    setMessages(next); setText(""); setBusy(true);
    try {
      const { data } = await api.post("/ai/chat", { messages: next.map(({ role, content }) => ({ role, content })) });
      setMessages([...next, { role: "assistant", content: data.reply, products: data.products, mode: data.mode }]);
    } catch (err) {
      setMessages([...next, { role: "assistant", content: errorText(err) }]);
    }
    setBusy(false);
  };

  if (!open) return <button className="chat-fab" onClick={() => setOpen(true)}><Sparkles size={18} /> Ask AI</button>;
  return <section className="chat-window" aria-label="Shopping assistant">
    <header><span><Sparkles size={16} /> Shopping assistant</span><button onClick={() => setOpen(false)} aria-label="Close"><X size={18} /></button></header>
    <div className="chat-log">
      {messages.map((m, i) => <div key={i} className={`bubble ${m.role}`}>
        <p>{m.content}</p>
        {m.mode === "basic" && <small>Basic search mode</small>}
        {m.products?.map(p => <div className="chat-product" key={p._id}><span><b>{p.name}</b><small>{money(p.price)} · {p.unit}</small></span><button onClick={() => add(p)} aria-label={`Add ${p.name}`}><Plus size={16} /></button></div>)}
      </div>)}
      {busy && <div className="bubble assistant"><p>Thinking...</p></div>}
      <div ref={end} />
    </div>
    <form onSubmit={send}><input value={text} onChange={e => setText(e.target.value)} maxLength={500} placeholder="What do you need?" aria-label="Message" /><button aria-label="Send" disabled={busy}><Send size={16} /></button></form>
  </section>;
}
