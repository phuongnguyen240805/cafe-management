import React, { useContext, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import API from '../../services/api';
import { CartContext } from '../../context/CartContext';
import { AuthContext } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import formatCurrency from '../../utils/currency';
import './coffee-assistant.css';

const tastes = [
  { words: /đậm|đắng|mạnh|strong|bitter|ít ngọt|không ngọt/i, match: /espresso|americano|black|đen|robusta/i, label: 'vị cà phê đậm' },
  { words: /béo|sữa|creamy|milk|mềm|nhẹ/i, match: /latte|cappuccino|milk|sữa|cream|flat white/i, label: 'vị sữa, mềm và béo' },
  { words: /ngọt|sweet|chocolate|socola|caramel/i, match: /mocha|chocolate|caramel|vanilla|socola/i, label: 'hương vị ngọt hoặc chocolate' },
  { words: /lạnh|đá|iced|cold/i, match: /iced|cold|đá|lạnh/i, label: 'đồ uống lạnh' },
  { words: /trà|tea|matcha/i, match: /tea|trà|matcha/i, label: 'trà hoặc matcha' },
];
export function recommendCoffee(products, input) {
  const criteria = tastes.filter(t => t.words.test(input));
  return products.filter(p => p.status === 'available' && Number(p.stock) > 0)
    .map(p => { const text = `${p.name} ${p.description || ''}`; const matches = criteria.filter(t => t.match.test(text)); return { ...p, score: matches.length, reasons: matches.map(t => t.label) }; })
    .filter(p => criteria.length === 0 ? /coffee|espresso|latte|cappuccino|mocha|cà phê|americano/i.test(`${p.name} ${p.description || ''}`) : p.score > 0)
    .sort((a,b) => b.score - a.score).slice(0,3);
}
export default function CoffeeAssistant() {
  const { user } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);
  const [open,setOpen] = useState(false);
  const [input,setInput] = useState('');
  const [request,setRequest] = useState('');
  const { data = [], isFetching, error, refetch } = useQuery({ queryKey:['assistant-products'], queryFn:async()=>{const r=await API.get('/products');return Array.isArray(r.data)?r.data:r.data.data || [];}, enabled:open, staleTime:30000 });
  if (user && ['admin','staff'].includes(user.role)) return null;
  const results = request ? recommendCoffee(data,request) : [];
  const submit = value => { if(!value.trim())return;setRequest(value.trim().slice(0,300));setInput('');refetch(); };
  return <aside className="coffee-assistant" aria-label="Trợ lý chọn đồ uống">
    {open && <section className="assistant-panel" aria-labelledby="assistant-title">
      <header><div><h2 id="assistant-title">Tìm gu cà phê của bạn</h2><small>Gợi ý nhanh từ thực đơn hiện có</small></div><button onClick={()=>setOpen(false)} aria-label="Đóng trợ lý">×</button></header>
      <div className="assistant-body"><p>Bạn thích đậm đắng, nhẹ béo hay ngọt? Hãy kể khẩu vị, mình sẽ tìm món đang còn hàng.</p>
      <div className="assistant-prompts">{['Đậm, ít ngọt','Nhẹ và béo sữa','Ngọt vị chocolate','Tôi thích trà'].map(t=><button key={t} onClick={()=>submit(t)}>{t}</button>)}</div>
      {request && <p className="assistant-request">Bạn: {request}</p>}
      <div aria-live="polite" aria-busy={isFetching}>{isFetching ? <p>Đang kiểm tra thực đơn…</p> : error ? <p>Chưa tải được menu. <button onClick={()=>refetch()}>Thử lại</button></p> : request && <>
        <p>{results.length ? 'Những món đáng thử theo tên và mô tả trong menu:' : 'Chưa thấy món còn hàng khớp khẩu vị này. Bạn thử mô tả khác hoặc xem menu nhé.'}</p>
        {results.map(p=><article className="assistant-product" key={p.id}><h3>{p.name}</h3><p>{p.description}</p><small>{p.reasons.length ? `Khớp: ${p.reasons.join(', ')}` : 'Một lựa chọn cà phê trong menu'}</small><div><strong>{formatCurrency(p.price)}</strong><button onClick={()=>{const added=addToCart(p);toast[added?'success':'error'](added?'Đã thêm vào giỏ':'Đã đạt số lượng tồn kho');}}>Thêm vào giỏ</button></div></article>)}
      </>}</div><small className="assistant-note">Bộ gợi ý từ khóa, chưa phải AI hội thoại. Không xác nhận thành phần, dị ứng, lượng đường hoặc caffeine; hãy hỏi nhân viên nếu cần.</small></div>
      <form onSubmit={e=>{e.preventDefault();submit(input);}}><label className="assistant-sr" htmlFor="coffee-taste">Khẩu vị của bạn</label><input id="coffee-taste" maxLength={300} value={input} onChange={e=>setInput(e.target.value)} placeholder="Ví dụ: thích béo sữa, vị nhẹ…"/><button disabled={!input.trim() || isFetching}>Gợi ý</button></form>
    </section>}
    <button className="assistant-launch" onClick={()=>setOpen(!open)} aria-expanded={open} aria-label={open?'Đóng trợ lý chọn cà phê':'Mở trợ lý chọn cà phê'}>☕ {open?'Đóng':'Chọn cà phê'}</button>
  </aside>;
}
