async function priceCart(input, database) {
  const supabase = database || require('../config/supabase');
  const quantities = new Map();
  for (const item of input) quantities.set(item.product_id, (quantities.get(item.product_id) || 0) + Number(item.quantity));
  const { data: products, error } = await supabase.from('products').select('id, name, price, stock, status').in('id', [...quantities.keys()]);
  if (error) throw error;
  const items = [...quantities].map(([product_id, quantity]) => {
    const product = products.find(p => p.id === product_id);
    if (!product || product.status !== 'available' || Number(product.stock) < quantity) {
      const error = new Error('A selected product is unavailable or has insufficient stock.'); error.status = 400; throw error;
    }
    return { product_id, quantity, price: Number(product.price), name: product.name };
  });
  return { products, items, subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0) };
}
module.exports = { priceCart };
