const crypto = require('node:crypto');
const localAddresses = require('../data/vietnam-addresses.json');

const errorWithStatus = (message, status = 400) => Object.assign(new Error(message), { status });
const clean = value => String(value || '').trim();
function createGhnService({ env = process.env, fetcher = fetch, now = Date.now } = {}) {
  const cache = new Map();
  const quotes = new Map();
  const configured = () => Boolean(env.GHN_TOKEN && /^\d+$/.test(env.GHN_SHOP_ID || ''));
  const base = () => env.GHN_ENV === 'staging' ? 'https://dev-online-gateway.ghn.vn/shiip/public-api' : 'https://online-gateway.ghn.vn/shiip/public-api';
  async function call(path, body) {
    if (!configured()) throw errorWithStatus('GHN is not configured. Please choose pickup or dine-in.', 503);
    let response;
    try { response = await fetcher(base() + path, { method: body ? 'POST' : 'GET', headers: { Token: env.GHN_TOKEN, ShopId: env.GHN_SHOP_ID, 'Content-Type':'application/json' }, ...(body ? {body:JSON.stringify(body)} : {}), signal:AbortSignal.timeout(10000) }); }
    catch { throw errorWithStatus('GHN is temporarily unavailable. Please try again.', 502); }
    let payload;
    try { payload = await response.json(); } catch { throw errorWithStatus('Invalid response from GHN.',502); }
    if (!response.ok || payload.code !== 200) throw errorWithStatus('GHN could not quote this address. Check the recipient details and service coverage.',502);
    return payload.data;
  }
  async function cached(path) {
    const prior=cache.get(path); if(prior && prior.expires>now()) return prior.value;
    const value=await call(path); if(!Array.isArray(value)) throw errorWithStatus('Address list is unavailable. Please retry.',502);
    cache.set(path,{value,expires:now()+3600000});return value;
  }
  const sorted = list => list.sort((a,b)=>a.name.localeCompare(b.name,'vi'));
  async function provinces() {
    return sorted(configured() ? (await cached('/v3/master-data/province/all?offset=0&limit=200')).filter(p=>p.status===1).map(p=>({id:p._id,name:p.name})) : localAddresses.map(p=>({id:p.code,name:p.name})));
  }
  async function wards(provinceId) {
    if(configured()) return sorted((await cached(`/v3/master-data/ward/all-by-province-id?province_id=${Number(provinceId)}&offset=0&limit=200`)).filter(p=>p.status===1).map(p=>({id:p._id,name:p.name})));
    const province=localAddresses.find(p=>p.code===Number(provinceId));
    if(!province) throw errorWithStatus('Invalid province.');
    return sorted(province.wards.map(w=>({id:w.code,name:w.name})));
  }
  const binding = (body, pricing) => JSON.stringify({name:clean(body.customer_name),phone:clean(body.contact_number),street:clean(body.address_line),province:Number(body.province_id),ward:Number(body.ward_id),payment:body.payment_method,items:pricing.items.map(i=>[i.product_id,i.quantity,i.price]).sort((a,b)=>a[0].localeCompare(b[0]))});
  async function quote(body, pricing) {
    if(!configured()) throw errorWithStatus('GHN is not configured. Please choose pickup or dine-in.',503);
    const province=(await provinces()).find(p=>p.id===Number(body.province_id));
    const ward=(await wards(body.province_id)).find(w=>w.id===Number(body.ward_id));
    if(!province||!ward) throw errorWithStatus('Please select a valid province and ward.');
    const quantity=pricing.items.reduce((n,i)=>n+i.quantity,0);
    const unitWeight=Number(env.GHN_ITEM_WEIGHT_GRAMS || 500);
    const weight=Math.ceil(quantity*unitWeight+Number(env.GHN_PACKAGING_WEIGHT_GRAMS || 200));
    const length=Number(env.GHN_PACKAGE_LENGTH_CM || 25), width=Number(env.GHN_PACKAGE_WIDTH_CM || 20), height=Number(env.GHN_PACKAGE_HEIGHT_CM || 20);
    if(![weight,length,width,height].every(n=>Number.isFinite(n)&&n>0)||weight>=20000||Math.max(length,width,height)>200) throw errorWithStatus('This order needs a manual shipping quote.');
    const address=[clean(body.address_line),ward.name,province.name].join(', ');
    const result=await call('/v2/shipping-order/preview',{payment_type_id:1,required_note:'KHONGCHOXEMHANG',to_name:clean(body.customer_name),to_phone:clean(body.contact_number),to_address:address,to_ward_name:ward.name,to_province_name:province.name,is_new_to_address:true,weight,length,width,height,service_type_id:2,cod_amount:body.payment_method==='Cash on Delivery'?Math.round(pricing.subtotal):0,insurance_value:Math.min(5000000,Math.round(pricing.subtotal)),items:pricing.items.map(i=>({name:i.name,quantity:i.quantity,price:Math.round(i.price)}))});
    if(!Number.isFinite(result?.total_fee)||result.total_fee<0||!Number.isFinite(Date.parse(result.expected_delivery_time))) throw errorWithStatus('GHN returned an incomplete quote. Please retry.',502);
    for(const [id,q] of quotes) if(q.expires<=now()) quotes.delete(id);
    if(quotes.size>=1000) quotes.delete(quotes.keys().next().value);
    const id=crypto.randomUUID(),expires=now()+600000;
    const value={id,fee:result.total_fee,currency:'VND',expected_delivery_time:result.expected_delivery_time,expires_at:new Date(expires).toISOString(),address,province:province.name,ward:ward.name,weight_grams:weight,estimated_package:true};
    quotes.set(id,{value,expires,binding:binding(body,pricing)});return value;
  }
  function validateQuote(body,pricing) {
    const quote=quotes.get(body.shipping_quote_id);
    if(!quote||quote.expires<=now()||quote.binding!==binding(body,pricing)) throw errorWithStatus('Shipping quote expired or order details changed. Please calculate shipping again.');
    return quote.value;
  }
  return {configured,provinces,wards,quote,validateQuote};
}
const service=createGhnService();
module.exports={...service,createGhnService};
