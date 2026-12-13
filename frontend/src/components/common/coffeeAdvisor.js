const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase();
const groups = [
  { id:'strong', input:/dam|dang|manh|strong|bitter/, menu:/espresso|americano|black|robusta|den/, reason:'tên hoặc mô tả gợi nhóm cà phê đậm' },
  { id:'milk', input:/beo|sua|creamy|milk|mem|nhe/, menu:/latte|cappuccino|milk|sua|cream|flat white/, reason:'menu có nhắc đến nhóm cà phê sữa' },
  { id:'sweet', input:/ngot|sweet|chocolate|socola|caramel/, menu:/mocha|chocolate|caramel|vanilla|socola/, reason:'menu có hương vị chocolate hoặc vị ngọt' },
  { id:'cold', input:/lanh|da\b|iced|cold/, menu:/iced|cold|da\b|lanh/, reason:'menu có mô tả đồ uống lạnh' },
  { id:'tea', input:/tra\b|tea|matcha/, menu:/tea|tra\b|matcha/, reason:'thuộc nhóm trà hoặc matcha' },
];
function adviseCoffeeVI(products, message, previous = {}) {
  const text = normalize(message);
  if (/di ung|allerg|mang thai|pregnan|tim mach|benh|caffeine|cafein/.test(text)) return { preferences:previous, products:[], text:'Dạ, với dị ứng hoặc yêu cầu sức khỏe, mình chưa có dữ liệu thành phần và caffeine được xác minh để tư vấn an toàn. Bạn hãy trao đổi với nhân viên trước khi chọn món nhé; mình không tự xác nhận món nào phù hợp trong trường hợp này.' };
  if (/^(cam on|thanks|thank you|ok|oke)[!.\s]*$/.test(text)) return { preferences:previous, products:[], text:'Dạ, rất vui được hỗ trợ bạn! Khi chọn được món, bạn bấm “Thêm vào giỏ” rồi kiểm tra lại đơn ở giỏ hàng nhé.' };
  const preferences = {...previous};
  for (const group of groups) {
    if (group.input.test(text)) preferences[group.id] = true;
  }
  const noMilk = /khong (?:thich |uong |co )?sua|khong beo|no milk|without milk/.test(text);
  const lowSweet = /it ngot|khong ngot|khong duong|less sweet|no sugar/.test(text);
  if (noMilk) { preferences.noMilk=true; delete preferences.milk; }
  if (lowSweet) { preferences.lowSweet=true; delete preferences.sweet; }
  if (/thich sua|muon sua|co sua/.test(text) && !noMilk) delete preferences.noMilk;
  const criteria = groups.filter(g=>preferences[g.id]);
  if (!criteria.length && !preferences.lowSweet && !preferences.noMilk) return { preferences, products:[], text:'Dạ chào bạn, mình là trợ lý chọn món của Leaxie ☕ Bạn thích cà phê đậm hay nhẹ béo sữa? Nếu thích trà hoặc chocolate, bạn cũng có thể nói mình biết nhé.' };
  const ranked = products.filter(p=>p.status==='available' && Number(p.stock)>0).map(p=>{
    const description=normalize(`${p.name} ${p.description||''}`);
    const matches=criteria.filter(g=>g.menu.test(description));
    const excluded = preferences.noMilk && /latte|cappuccino|milk|sua|cream|flat white/.test(description);
    const sweetConflict = preferences.lowSweet && /mocha|chocolate|caramel|vanilla|sweet/.test(description);
    const simpleCoffee = (preferences.lowSweet || preferences.noMilk) && /espresso|americano|black|den/.test(description);
    return {...p,score:matches.length+(simpleCoffee?1:0),reasons:matches.map(g=>g.reason),excluded:excluded||sweetConflict};
  }).filter(p=>!p.excluded && p.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
  const caution=preferences.lowSweet?' Mình chưa có mức đường cụ thể của từng món, nên bạn cần xác nhận với nhân viên nếu muốn ít/không đường.':'';
  return { preferences, products:ranked, text:ranked.length ? `Dạ, mình đã cân nhắc khẩu vị bạn vừa chia sẻ cùng những lựa chọn trước đó. Bạn có thể thử ${ranked.map(p=>p.name).join(', ')} — các món này đang còn hàng và có tên/mô tả gần với gu của bạn.${caution} Bạn muốn nghiêng về vị đậm hơn hay nhẹ hơn để mình gợi ý tiếp?` : `Dạ, menu hiện chưa có món còn hàng khớp đủ thông tin mình tìm được. Mình không muốn gợi ý sai cho bạn. Bạn có muốn đổi sang cà phê đậm, cà phê sữa hoặc trà không?${caution}` };
}

export function adviseCoffee(products,message,previous={},language='vi') {
 const reply=adviseCoffeeVI(products,message,previous);
 if(language!=='en')return reply;
 const input=normalize(message);
 let text;
 if(/di ung|allerg|mang thai|pregnan|tim mach|benh|caffeine|cafein/.test(input))text='For allergies or health requirements, please ask our staff. I do not have verified ingredient or caffeine information.';
 else if(/^(cam on|thanks|thank you|ok|oke)[!.\s]*$/.test(input))text='Happy to help! Add a favorite to your bag and review your order before checkout.';
 else if(reply.products.length)text='Based on your preferences, you might enjoy '+reply.products.map(p=>p.name).join(', ')+'. These drinks are currently available and their menu descriptions match your tastes. Would you prefer a bolder or lighter cup?';
 else if(!Object.keys(reply.preferences).length)text='Hello! I’m the Leaxie menu assistant. Do you prefer bold coffee, mellow milk drinks, tea or chocolate?';
 else text='I couldn’t find an available item matching these preferences. Would you like to try bold coffee, a milk drink or tea?';
 if(reply.preferences.lowSweet)text+=' Please confirm the sugar level with staff; I do not have verified sugar amounts.';
 return {...reply,text,products:reply.products.map(p=>({...p,reasons:['Matches the name or description in our menu. Please confirm preparation details with staff.']}))};
}
