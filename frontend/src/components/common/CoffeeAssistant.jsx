import React, { useContext, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import API from '../../services/api';
import { CartContext } from '../../context/CartContext';
import { AuthContext } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import formatCurrency from '../../utils/currency';
import './coffee-assistant.css';
import { adviseCoffee } from './coffeeAdvisor';

export default function CoffeeAssistant() {
  const { user } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);
  const [open,setOpen] = useState(false);
  const [input,setInput] = useState('');
  const [messages,setMessages] = useState([]);
  const [preferences,setPreferences] = useState({});
  const [sending,setSending] = useState(false);
  const { refetch } = useQuery({ queryKey:['assistant-products'], queryFn:async()=>{const r=await API.get('/products');return Array.isArray(r.data)?r.data:r.data.data || [];}, enabled:open, staleTime:30000 });
  if (user && ['admin','staff'].includes(user.role)) return null;
  const submit = async value => {
    const text = value.trim().slice(0,300);
    if (!text || sending) return;
    setSending(true); setInput('');
    setMessages(old=>[...old.slice(-16),{role:'user',text}]);
    try {
      const fresh = await refetch();
      if (fresh.error) throw fresh.error;
      const reply = adviseCoffee(fresh.data || [],text,preferences);
      setPreferences(reply.preferences);
      setMessages(old=>[...old,{role:'assistant',text:reply.text,products:reply.products}]);
    } catch {
      setMessages(old=>[...old,{role:'assistant',text:'Dạ, mình chưa kết nối được thực đơn nên chưa thể xác nhận món và giá. Bạn thử lại sau một chút nhé.'}]);
    } finally { setSending(false); }
  };
  return <aside className="coffee-assistant" aria-label="Trợ lý chọn đồ uống">
    {open && <section className="assistant-panel" aria-labelledby="assistant-title">
      <header><div><h2 id="assistant-title">Leaxie · Bạn muốn uống gì?</h2><small>Trợ lý tư vấn khẩu vị từ menu</small></div><button onClick={()=>setOpen(false)} aria-label="Đóng trợ lý">×</button></header>
      <div className="assistant-body"><p>Dạ chào bạn ☕ Hôm nay bạn muốn uống gì? Bạn kể mình nghe gu cà phê nhé: đậm đắng, nhẹ béo sữa hay một chút chocolate?</p>
      <div className="assistant-prompts">{['Đậm, ít ngọt','Nhẹ và béo sữa','Ngọt vị chocolate','Tôi thích trà'].map(t=><button key={t} disabled={sending} onClick={()=>submit(t)}>{t}</button>)}</div>
      <div className="assistant-conversation" role="log" aria-label="Cuộc trò chuyện tư vấn" aria-live="polite" aria-busy={sending}>
      {messages.map((m,i)=><div key={i} className={m.role==='user'?'assistant-request':'assistant-reply'}><p>{m.role==='user'?'Bạn: ':''}{m.text}</p>{m.products?.map(p=><article className="assistant-product" key={p.id}><h3>{p.name}</h3><p>{p.description}</p><small>{p.reasons.join('; ') || 'Gợi ý từ thông tin menu; hãy xác nhận cách pha với nhân viên.'}</small><div><strong>{formatCurrency(p.price)}</strong><button onClick={()=>{addToCart(p);toast('Vui lòng kiểm tra số lượng trong giỏ hàng.');}}>Thêm vào giỏ</button></div></article>)}</div>)}
      {sending && <p role="status">Dạ, để mình xem menu cho bạn nhé…</p>}</div>
      <button type="button" className="assistant-reset" disabled={sending} onClick={()=>{setMessages([]);setPreferences({});}}>Tư vấn lại từ đầu</button>
      </div>
      <form onSubmit={e=>{e.preventDefault();submit(input);}}><label className="assistant-sr" htmlFor="coffee-taste">Khẩu vị của bạn</label><input id="coffee-taste" maxLength={300} value={input} onChange={e=>setInput(e.target.value)} placeholder="Ví dụ: thích béo sữa, vị nhẹ…"/><button disabled={!input.trim() || sending}>Gợi ý</button></form>
    </section>}
    <button className="assistant-launch" onClick={()=>setOpen(!open)} aria-expanded={open} aria-label={open?'Đóng trợ lý chọn cà phê':'Mở trợ lý chọn cà phê'} title="Trợ lý cà phê">
      {open ? <span aria-hidden="true">×</span> : <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 5V2M13 2h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><rect x="5" y="7" width="22" height="20" rx="8" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="16" r="2" fill="currentColor"/><circle cx="20" cy="16" r="2" fill="currentColor"/><path d="M12 22c2.5 2 5.5 2 8 0M2 14v6M30 14v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>}
    </button>
  </aside>;
}
