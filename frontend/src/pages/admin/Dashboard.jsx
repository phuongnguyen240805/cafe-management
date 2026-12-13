import { useTranslation } from "../../i18n/Language";
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import toast from 'react-hot-toast';
import StaffManagement from '../../components/admin/StaffManagement';
import formatCurrencyPHP from '../../utils/currency';
const AdminDashboard = () => {
  const {
    t,
    locale,
    language
  } = useTranslation();
  const [stats, setStats] = useState({
    totalSales: 0,
    orderCount: 0
  });
  const [products, setProducts] = useState([]);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    image_url: '',
    imageFile: null,
    status: 'available',
    id: null
  });
  const [editing, setEditing] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const visibleProducts = products.filter(p => `${p.name} ${p.description || ''}`.toLowerCase().includes(productSearch.toLowerCase()));
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [salesRes, productsRes, ordersRes] = await Promise.all([API.get('/reports/sales'), API.get('/products'), API.get('/orders')]);
        // Use sales report for totalSales
        const totalSales = salesRes.data && salesRes.data.totalSales ? salesRes.data.totalSales : 0;
        // Use pagination total from /orders for the true all-time order count
        const orderCount = ordersRes.data && ordersRes.data.pagination ? ordersRes.data.pagination.total : 0;
        setStats({
          totalSales,
          orderCount
        });
        setProducts(productsRes.data || []);
      } catch (err) {
        toast.error(t('Failed to load dashboard data'));
      }
    };
    fetchData();
  }, []);
  const handleProductChange = e => {
    const {
      name,
      value,
      files
    } = e.target;
    if (name === 'imageFile') {
      return setProductForm({
        ...productForm,
        imageFile: files[0]
      });
    }
    setProductForm({
      ...productForm,
      [name]: value
    });
  };
  const handleProductSubmit = async e => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      let imageUrl = productForm.image_url;
      // If a new image file is provided, upload it first
      if (productForm.imageFile) {
        const formData = new FormData();
        formData.append('image', productForm.imageFile);
        if (editing && productForm.id) formData.append('id', productForm.id);
        const uploadRes = await API.post('/products/upload', formData);
        imageUrl = uploadRes.data.image_url || uploadRes.data.publicUrl || uploadRes.data.image_url;
      }
      if (editing) {
        const res = await API.put(`/products/${productForm.id}`, {
          name: productForm.name,
          description: productForm.description,
          price: parseFloat(productForm.price),
          stock: parseInt(productForm.stock, 10),
          image_url: imageUrl,
          status: productForm.status
        });
        setProducts(p => p.map(it => it.id === res.data.id ? res.data : it));
        toast.success(t('Product updated'));
      } else {
        const res = await API.post('/products', {
          name: productForm.name,
          description: productForm.description,
          price: parseFloat(productForm.price),
          stock: parseInt(productForm.stock, 10),
          image_url: imageUrl,
          status: productForm.status
        });
        setProducts(p => [res.data, ...p]);
        toast.success(t('Product created'));
      }
      setProductForm({
        name: '',
        description: '',
        price: '',
        stock: '',
        image_url: '',
        status: 'available',
        id: null
      });
      setEditing(false);
    } catch (err) {
      toast.error(t('Failed to save product'));
    } finally {
      setSaving(false);
    }
  };
  const handleEditProduct = product => {
    setProductForm({
      name: product.name,
      description: product.description || '',
      price: product.price || '',
      stock: product.stock || 0,
      image_url: product.image_url || '',
      status: product.status || 'available',
      id: product.id
    });
    setEditing(true);
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };
  const handleDeleteProduct = async id => {
    if (!confirm(t('Delete this product?'))) return;
    try {
      await API.delete(`/products/${id}`);
      setProducts(p => p.filter(it => it.id !== id));
      toast.success(t('Product deleted'));
    } catch (err) {
      toast.error(t('Failed to delete product'));
    }
  };
  return <>

      <div className="admin-dashboard">
        <div className="dashboard-header">
          <div>
            <p className="cafe-kicker">{t("LEAXIE / OPERATIONS")}</p><h1>{t("Admin Dashboard")}</h1>
            <p>{t("Manage your café operations and inventory")}</p>
          </div>
        </div>

        <div className="dashboard-grid">
          <aside className="sidebar">
            <div className="sidebar-top">
              <Link to="/admin/deliveries" className="btn-delivery sidebar-delivery">{t("🚚 Delivery Orders")}</Link>
            </div>

            <div className="stats-vertical">
              <div className="stat-card small">
                <div className="stat-content">
                  <p className="stat-label">{t("Total Sales")}</p>
                  <p className="stat-value">{formatCurrencyPHP(stats.totalSales)}</p>
                </div>
              </div>
              <div className="stat-card small">
                <div className="stat-content">
                  <p className="stat-label">{t("Total Orders")}</p>
                  <p className="stat-value">{stats.orderCount}</p>
                </div>
              </div>
              <div className="stat-card small">
                <div className="stat-content">
                  <p className="stat-label">{t("Products")}</p>
                  <p className="stat-value">{products.length}</p>
                </div>
              </div>
            </div>
          </aside>

          <div className="mainpanel">
        <section id="products" className="admin-section">
          <div className="office-section-title"><h2>{t("Product Management")}</h2><label className="office-search"><span>{t("Search products")}</span><input type="search" value={productSearch} onChange={e => setProductSearch(e.target.value)} placeholder={t("Search by name…")} /></label></div>
          <p>{t("Add, edit, and manage your product inventory")}</p>

          <form className="product-form" onSubmit={handleProductSubmit}>
            <h3>{editing ? t('Edit Product') : t('Add New Product')}</h3>
            <div className="form-wrapper">
              <div className="form-group">
                <label className="form-label" htmlFor="dashboard-field-1">{t("Product Name")}</label>
                <input type="text" name="name" placeholder={t("Enter name")} value={productForm.name} onChange={handleProductChange} className="form-input" required id="dashboard-field-1" />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="dashboard-field-2">{t("Price")}</label>
                <input type="number" name="price" placeholder="0.00" value={productForm.price} onChange={handleProductChange} step="0.01" className="form-input" required id="dashboard-field-2" />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="dashboard-field-3">{t("Stock")}</label>
                <input type="number" name="stock" placeholder="0" value={productForm.stock} onChange={handleProductChange} className="form-input" required id="dashboard-field-3" />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="dashboard-field-4">{t("Status")}</label>
                <select name="status" value={productForm.status} onChange={handleProductChange} className="form-select" id="dashboard-field-4">
                  <option value="available">{t("Available")}</option>
                  <option value="out_of_stock">{t("Out of Stock")}</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="dashboard-field-5">{t("Image")}</label>
                <input type="file" name="imageFile" accept="image/*" onChange={handleProductChange} className="form-input" id="dashboard-field-5" />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="dashboard-field-6">{t("Description")}</label>
                <input type="text" name="description" placeholder={t("Enter description")} value={productForm.description} onChange={handleProductChange} className="form-input" id="dashboard-field-6" />
              </div>
            </div>

            <div className="form-buttons" style={{
                marginTop: '24px'
              }}>
              {editing && <button type="button" className="btn-cancel" onClick={() => {
                  setEditing(false);
                  setProductForm({
                    name: '',
                    description: '',
                    price: '',
                    stock: '',
                    image_url: '',
                    imageFile: null,
                    status: 'available',
                    id: null
                  });
                }}>{t("Cancel")}</button>}
              <button type="submit" className="btn-submit" disabled={saving}>
                {saving ? t('Saving…') : editing ? t('Update Product') : t('Create Product')}
              </button>
            </div>
          </form>

          {products.length > 0 ? <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t("Name")}</th>
                  <th>{t("Price")}</th>
                  <th>{t("Stock")}</th>
                  <th>{t("Status")}</th>
                  <th>{t("Actions")}</th>
                </tr>
              </thead>
              <tbody>
                {visibleProducts.map(product => <tr key={product.id}>
                    <td><div className="office-product-name">{product.image_url && <img src={product.image_url} alt="" width="40" height="40" loading="lazy" />}<strong>{product.name}</strong></div></td>
                    <td>{formatCurrencyPHP(product.price)}</td>
                    <td>{product.stock}</td>
                    <td style={{
                      color: product.status === 'available' ? '#51cf66' : '#ff6b6b'
                    }}>{t(product.status)}</td>
                    <td>
                      <div className="table-actions">
                        <button className="btn-edit" onClick={() => handleEditProduct(product)} type="button">{t("Edit")}</button>
                        <button className="btn-delete" onClick={() => handleDeleteProduct(product.id)} type="button">{t("Delete")}</button>
                      </div>
                    </td>
                  </tr>)}
              </tbody>
            </table>
            </div> : <div className="empty-state">{t("No products yet. Add one to get started!")}</div>}
        </section>

        <div id="team"><StaffManagement /></div>
          </div>
        </div>
      </div>
    </>;
};
export default AdminDashboard;
