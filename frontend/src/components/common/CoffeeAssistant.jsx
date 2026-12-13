import { useTranslation } from "../../i18n/Language";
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
  const {
    t,
    locale,
    language
  } = useTranslation();
  const {
    user
  } = useContext(AuthContext);
  const {
    addToCart
  } = useContext(CartContext);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [preferences, setPreferences] = useState({});
  const [sending, setSending] = useState(false);
  const {
    refetch
  } = useQuery({
    queryKey: ['assistant-products'],
    queryFn: async () => {
      const r = await API.get('/products');
      return Array.isArray(r.data) ? r.data : r.data.data || [];
    },
    enabled: open,
    staleTime: 30000
  });
  if (user && ['admin', 'staff'].includes(user.role)) return null;
  const submit = async value => {
    const text = value.trim().slice(0, 300);
    if (!text || sending) return;
    setSending(true);
    setInput('');
    setMessages(old => [...old.slice(-16), {
      role: 'user',
      text
    }]);
    try {
      const fresh = await refetch();
      if (fresh.error) throw fresh.error;
      const reply = adviseCoffee(fresh.data || [], text, preferences, language);
      setPreferences(reply.preferences);
      setMessages(old => [...old, {
        role: 'assistant',
        text: reply.text,
        products: reply.products
      }]);
    } catch {
      setMessages(old => [...old, {
        role: 'assistant',
        text: 'Dạ, mình chưa kết nối được thực đơn nên chưa thể xác nhận món và giá. Bạn thử lại sau một chút nhé.'
      }]);
    } finally {
      setSending(false);
    }
  };
  return <aside className="coffee-assistant" aria-label={t("Trợ lý chọn đồ uống")}>
    {open && <section className="assistant-panel" aria-labelledby="assistant-title">
      <header><div><h2 id="assistant-title">{t("Leaxie · Bạn muốn uống gì?")}</h2><small>{t("Trợ lý tư vấn khẩu vị từ menu")}</small></div><button onClick={() => setOpen(false)} aria-label={t("Đóng trợ lý")}>{t("×")}</button></header>
      <div className="assistant-body"><p>{t("Dạ chào bạn ☕ Hôm nay bạn muốn uống gì? Bạn kể mình nghe gu cà phê nhé: đậm đắng, nhẹ béo sữa hay một chút chocolate?")}</p>
      <div className="assistant-prompts">{['Đậm, ít ngọt', 'Nhẹ và béo sữa', 'Ngọt vị chocolate', 'Tôi thích trà'].map(prompt => <button key={prompt} disabled={sending} onClick={() => submit(t(prompt))}>{t(prompt)}</button>)}</div>
      <div className="assistant-conversation" role="log" aria-label={t("Cuộc trò chuyện tư vấn")} aria-live="polite" aria-busy={sending}>
      {messages.map((m, i) => <div key={i} className={m.role === 'user' ? 'assistant-request' : 'assistant-reply'}><p>{m.role === 'user' ? t('Bạn: ') : ''}{m.text}</p>{m.products?.map(p => <article className="assistant-product" key={p.id}><h3>{p.name}</h3><p>{p.description}</p><small>{p.reasons.map(reason=>t(reason)).join('; ') || t('Gợi ý từ thông tin menu; hãy xác nhận cách pha với nhân viên.')}</small><div><strong>{formatCurrency(p.price)}</strong><button onClick={() => {
                  addToCart(p);
                  toast(t('Please check the quantity in your bag.'));
                }}>{t("Thêm vào giỏ")}</button></div></article>)}</div>)}
      {sending && <p role="status">{t("Dạ, để mình xem menu cho bạn nhé…")}</p>}</div>
      </div>
      <form onSubmit={e => {
        e.preventDefault();
        submit(input);
      }}><label className="assistant-sr" htmlFor="coffee-taste">{t("Khẩu vị của bạn")}</label><input id="coffee-taste" maxLength={300} value={input} onChange={e => setInput(e.target.value)} placeholder={t("Ví dụ: thích béo sữa, vị nhẹ…")} /><button disabled={!input.trim() || sending}>{t("Gợi ý")}</button></form>
    </section>}
    <button className="assistant-launch" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? t('Đóng trợ lý chọn cà phê') : t('Mở trợ lý chọn cà phê')} title={t("Trợ lý cà phê")}>
      {open ? <span aria-hidden="true">{t("×")}</span> : <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 5V2M13 2h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><rect x="5" y="7" width="22" height="20" rx="8" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="16" r="2" fill="currentColor" /><circle cx="20" cy="16" r="2" fill="currentColor" /><path d="M12 22c2.5 2 5.5 2 8 0M2 14v6M30 14v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>}
    </button>
  </aside>;
}
