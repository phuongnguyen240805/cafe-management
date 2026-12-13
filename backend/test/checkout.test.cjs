const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createGhnService}=require('../src/services/ghn');
const {priceCart}=require('../src/services/checkout');
const body={customer_name:'Test User',contact_number:'0901234567',province_id:1,ward_id:2,address_line:'10 Test Street',payment_method:'Cash on Delivery'};
const pricing={items:[{product_id:'p1',name:'Coffee',quantity:2,price:30000}],subtotal:60000};
function fixture(options={}){
 const calls=[];let time=1000000;
 const env={GHN_TOKEN:'test-only',GHN_SHOP_ID:'123',GHN_ENV:'staging'};
 const fetcher=async(url,request)=>{calls.push({url,request});const data=url.includes('/province/all')?[{_id:1,name:'Test Province',status:1}]:url.includes('/ward/all')?[{_id:2,name:'Test Ward',status:1}]:{total_fee:25000,expected_delivery_time:'2026-12-15T12:00:00Z',...options.result};return {ok:options.ok!==false,json:async()=>({code:options.ok===false?400:200,data})};};
 return {service:createGhnService({env,fetcher,now:()=>time}),calls,advance:()=>time+=600001};
}
test('unconfigured service offers all 34 provinces and 3321 wards without a network request',async()=>{
 const s=createGhnService({env:{},fetcher:()=>assert.fail('Network forbidden')});
 const provinces=await s.provinces();assert.equal(provinces.length,34);
 let count=0;for(const p of provinces)count+=(await s.wards(p.id)).length;assert.equal(count,3321);
 await assert.rejects(s.quote(body,pricing),{status:503});
});
test('GHN preview returns real fee/ETA without creating a shipment and binds the quote',async()=>{
 const {service,calls,advance}=fixture();const q=await service.quote(body,pricing);
 assert.equal(q.fee,25000);assert.equal(q.currency,'VND');assert.equal(service.validateQuote({...body,shipping_quote_id:q.id},pricing).id,q.id);
 const request=JSON.parse(calls.at(-1).request.body);assert.equal(request.is_new_to_address,true);assert.equal(request.cod_amount,60000);assert.equal(request.payment_type_id,1);assert.equal(request.weight,1200);
 assert.ok(calls.every(c=>!c.url.endsWith('/create')));assert.ok(calls.at(-1).url.includes('dev-online-gateway.ghn.vn'));
 for(const patch of [{address_line:'Other address'},{ward_id:3},{payment_method:'Techcombank'},{contact_number:'0900000000'}])assert.throws(()=>service.validateQuote({...body,...patch,shipping_quote_id:q.id},pricing),{status:400});
 assert.throws(()=>service.validateQuote({...body,shipping_quote_id:q.id},{...pricing,items:[{...pricing.items[0],price:1}]}),{status:400});
 advance();assert.throws(()=>service.validateQuote({...body,shipping_quote_id:q.id},pricing),{status:400});
});
test('invalid addresses, incomplete carrier quotes and upstream failures block checkout',async()=>{
 const f=fixture();await assert.rejects(f.service.quote({...body,ward_id:99},pricing),{status:400});
 await assert.rejects(fixture({result:{expected_delivery_time:null}}).service.quote(body,pricing),{status:502});
 await assert.rejects(fixture({result:{total_fee:-1}}).service.quote(body,pricing),{status:502});
 await assert.rejects(fixture({ok:false}).service.quote(body,pricing),{status:502});
});
test('server pricing ignores submitted prices and merges duplicate product lines',async()=>{
 const db={from(){return{select(){return{in:async()=>({data:[{id:'p1',name:'Coffee',price:30000,stock:3,status:'available'}]})};}};}};
 const priced=await priceCart([{product_id:'p1',quantity:1,price:1},{product_id:'p1',quantity:2,price:0}],db);
 assert.equal(priced.subtotal,90000);assert.equal(priced.items.length,1);assert.equal(priced.items[0].quantity,3);
 await assert.rejects(priceCart([{product_id:'p1',quantity:4}],db),{status:400});
});
