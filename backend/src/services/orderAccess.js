function isOperator(user){return ['admin','staff'].includes(user?.role);}
function canReadOrder(user,order){return Boolean(user&&(isOperator(user)||(user.role==='customer'&&order?.customer_id===user.id)));}
function ownedQuery(query,user){return isOperator(user)?query:query.eq('customer_id',user.id);}
module.exports={isOperator,canReadOrder,ownedQuery};
