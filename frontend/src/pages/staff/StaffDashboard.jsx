import { useTranslation } from "../../i18n/Language";
import React, { useState, useEffect, useContext } from 'react';
import PaymentProof from '../../components/common/PaymentProof';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';
import formatCurrencyPHP from '../../utils/currency';
const StaffDashboard = () => {
  const {
    t,
    locale,
    language
  } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [updatingIds, setUpdatingIds] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCancelled, setShowCancelled] = useState(false);
  const [dateFilter, setDateFilter] = useState('today');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const fetchOrders = async () => {
    setLoading(true);setLoadError('');
    try {
      const res = await API.get('/orders');
      const payload = res.data;
      const orders = Array.isArray(payload) ? payload : payload && payload.data ? payload.data : [];
      setOrders(orders);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401) {
        toast.error(t('Unauthorized. Please log in as staff/admin.'));
      } else {
        toast.error(t('Failed to load orders'));
        setLoadError('Failed to load orders');
      }
    } finally {setLoading(false);}
  };
  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);
  const updateStatus = async (orderId, newStatus) => {
    let prevStatus = null;
    try {
      // capture previous status so we can revert if API fails
      prevStatus = (orders.find(o => o.id === orderId) || {}).status;
      // Optimistically update local orders state so UI reflects change immediately
      setOrders(prev => prev.map(o => o.id === orderId ? {
        ...o,
        status: newStatus
      } : o));
      // mark updating
      setUpdatingIds(prev => Array.from(new Set([...prev, orderId])));
      // call API and use its returned updated order object to ensure full consistency
      const res = await API.put(`/orders/${orderId}/status`, {
        status: newStatus
      });
      const updatedOrder = res?.data;
      if (updatedOrder) {
        setOrders(prev => prev.map(o => o.id === orderId ? {
          ...o,
          ...updatedOrder
        } : o));
      }
      toast.success(t("Order status updated to {value0}", {
        value0: newStatus
      }));
      // broadcast update for other tabs (admin view) to pick up immediately
      try {
        localStorage.setItem('order_update', JSON.stringify({
          id: orderId,
          ts: Date.now()
        }));
      } catch (e) {
        // ignore storage errors (e.g., private mode)
      }
      // refresh in background to ensure latest data
      fetchOrders();
    } catch (err) {
      console.error('updateStatus error', err);
      // revert optimistic update on failure
      const msg = err?.response?.data?.message || err.message || 'Failed to update status';
      // Check if payment verification is required
      if (err?.response?.data?.requires_verification) {
        toast.error(t('Payment must be verified before preparing order'));
      } else {
        toast.error(msg);
      }
      if (prevStatus !== null) {
        setOrders(prev => prev.map(o => o.id === orderId ? {
          ...o,
          status: prevStatus
        } : o));
      }
    } finally {
      setUpdatingIds(prev => prev.filter(id => id !== orderId));
    }
  };
  const allowedTransitions = {
    Pending: ['Preparing', 'Cancelled'],
    Preparing: ['Ready for Pickup', 'Served', 'Out for Delivery', 'Cancelled'],
    'Ready for Pickup': ['Completed', 'Cancelled'],
    'Served': ['Completed', 'Cancelled'],
    'Out for Delivery': ['Delivered'],
    Delivered: ['Completed'],
    Completed: [],
    Cancelled: []
  };
  const {
    user
  } = useContext(AuthContext);
  const nextActionsFor = order => {
    const next = allowedTransitions[order.status] || [];
    const orderType = order.order_type || 'Pickup';
    // Filter out order-type-specific statuses that don't apply
    return next.filter(s => {
      if (s === 'Out for Delivery' || s === 'Delivered') {
        return orderType === 'Delivery';
      }
      if (s === 'Ready for Pickup') {
        return orderType === 'Pickup';
      }
      if (s === 'Served') {
        return orderType === 'Dine-in';
      }
      return true;
    });
  };
  const verifyPayment = async (orderId, action) => {
    try {
      const payment_status = action === 'verify' ? 'Paid' : 'Rejected';
      await API.put(`/orders/${orderId}/payment`, {
        payment_status
      });
      toast.success(t("Payment {value0}", {
        value0: payment_status
      }));
      fetchOrders();
    } catch (err) {
      console.error('verifyPayment error', err);
      const msg = err?.response?.data?.message || err.message || 'Failed to update payment';
      toast.error(msg);
    }
  };
  return <>

      <div className="staff-dashboard">
        <div className="office-header"><div><p className="cafe-kicker">{t("LEAXIE / SERVICE COUNTER")}</p><h1>{t("Incoming Orders")}</h1><p>{t("Keep every coffee moment moving.")}</p></div><button className="btn-primary" onClick={fetchOrders} disabled={loading}>{t("Refresh orders")}</button></div><div className="office-metrics">{[['Orders in queue', orders.filter(o => ['Pending', 'Preparing'].includes(o.status)).length], ['Preparing', orders.filter(o => o.status === 'Preparing').length], ['Ready for Pickup', orders.filter(o => ['Ready for Pickup', 'Served'].includes(o.status)).length], ['Awaiting payment', orders.filter(o => ['Pending Verification', 'Pending Collection'].includes(o.payment_status)).length]].map(([label, value]) => <div className="stat-card" key={label}><p>{t(label)}</p><strong>{value}</strong></div>)}</div>
        <div className="office-filter-bar"><label className="office-search"><span>{t("Search orders")}</span><input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder={t("Order number or customer…")} /></label>
          <select aria-label={t("Order period")} value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
            <option value="today">{t("Today")}</option>
            <option value="week">{t("This Week")}</option>
            <option value="month">{t("This Month")}</option>
            <option value="all">{t("All Time")}</option>
          </select>
          <select aria-label={t("Order status")} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">{t("All Statuses")}</option>
            <option value="Pending">{t("Pending")}</option>
            <option value="Preparing">{t("Preparing")}</option>
            <option value="Ready for Pickup">{t("Ready for Pickup")}</option>
            <option value="Served">{t("Served")}</option>
            <option value="Out for Delivery">{t("Out for Delivery")}</option>
            <option value="Delivered">{t("Delivered")}</option>
            <option value="Completed">{t("Completed")}</option>
          </select>
          <label style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4
        }}>
            <input type="checkbox" checked={showCancelled} onChange={e => setShowCancelled(e.target.checked)} />{t("Show Cancelled")}</label>
        </div>
        {loadError && <p role="alert" className="office-error">{t(loadError)}</p>}{loading && <p role="status">{t("Refreshing orders…")}</p>}{!loading && orders.length === 0 && <div className="office-empty"><h2>{t("Your counter is clear.")}</h2><p>{t("New orders will appear here.")}</p></div>}<div className="orders-list">
          {orders.filter(o=>`${o.order_number} ${o.customer_name}`.toLowerCase().includes(search.toLowerCase())).filter(order => {
          const orderDate = new Date(order.created_at);
          const now = new Date();
          if (dateFilter === 'today') {
            return orderDate.toDateString() === now.toDateString();
          } else if (dateFilter === 'week') {
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return orderDate >= weekAgo;
          } else if (dateFilter === 'month') {
            const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
            return orderDate >= monthAgo;
          }
          return true;
        }).filter(order => statusFilter === 'all' || order.status === statusFilter).filter(order => showCancelled || order.status !== 'Cancelled').map(order => <div key={order.id} className={`order-card status-${order.status.toLowerCase()}`}>
                <div className="order-header">
                  <h3>{order.order_number}</h3>
                  <span className="order-status" data-status={order.status}>{t(order.status)}</span>
                </div>
                <div className="order-body">
                  <p><strong>{t("Customer:")}</strong> {order.customer_name}</p><p><strong>{t("Order type:")}</strong> {t(order.order_type)}</p><p><strong>{t("Payment:")}</strong> {t(order.payment_method)} — {t(order.payment_status)}</p>
                  {order.order_type === 'Delivery' && <>
                      <p><strong>{t("Contact:")}</strong> {order.contact_number}</p>
                      <p><strong>{t("Address:")}</strong> {order.address}</p>
                      <p><strong>{t("Landmark:")}</strong> {order.landmark}</p>

                      {order.payment_proof && <details><summary>{t("View Payment Proof")}</summary><PaymentProof orderId={order.id}/></details>}
                      {order.status === 'Cancelled' && <p><strong>{t("Cancellation:")}</strong> {order.cancellation_reason || '—'}{order.cancellation_time && <span> — {new Date(order.cancellation_time).toLocaleString(locale)}</span>}</p>}
                    </>}
                  <p><strong>{t("Total:")}</strong> {formatCurrencyPHP(order.total_amount, order.currency || 'PHP')}</p>
                  {/* Order Timestamps */}
                  <div style={{
              marginTop: 8,
              fontSize: '12px',
              color: 'rgba(255,255,255,0.4)'
            }}>
                    <div>{t("Placed:")}{new Date(order.created_at).toLocaleString(locale)}</div>
                    {order.delivery_started_at && <div>{t("Delivery Started:")}{new Date(order.delivery_started_at).toLocaleString(locale)}</div>}
                    {order.delivered_at && <div>{t("Delivered:")}{new Date(order.delivered_at).toLocaleString(locale)}</div>}
                    {order.status === 'Completed' && order.updated_at && <div>{t("Completed:")}{new Date(order.updated_at).toLocaleString(locale)}</div>}
                  </div>
                  <div className="order-items">
                    {(order.order_items || []).map(item => <div key={item.id} className="order-item">
                        {item.products?.name || t('Unavailable product')}{t("x")}{item.quantity}
                      </div>)}
                  </div>
                </div>
                <div className="order-actions">
                  {['Pending Verification', 'Pending Collection'].includes(order.payment_status) && <>
                      <button onClick={() => verifyPayment(order.id, 'verify')} className="btn-verify">{t("Verify Payment")}</button>
                      {order.payment_status === 'Pending Verification' && <button onClick={() => verifyPayment(order.id, 'reject')} className="btn-reject">{t("Reject Payment")}</button>}
                    </>}
                  {order.status === 'Pending' && <button disabled={updatingIds.includes(order.id)} onClick={() => updateStatus(order.id, 'Preparing')} className="btn-preparing">{t("Start Preparing")}</button>}

                  {order.status === 'Preparing' && (order.order_type === 'Delivery' ? <button disabled={updatingIds.includes(order.id)} onClick={() => updateStatus(order.id, 'Out for Delivery')} className="btn-ready">{t("Mark Out for Delivery")}</button> : order.order_type === 'Dine-in' ? <button disabled={updatingIds.includes(order.id)} onClick={() => updateStatus(order.id, 'Served')} className="btn-ready">{t("Mark Served")}</button> : <button disabled={updatingIds.includes(order.id)} onClick={() => updateStatus(order.id, 'Ready for Pickup')} className="btn-ready">{t("Mark Ready for Pickup")}</button>)}

                  {order.status === 'Ready for Pickup' && <button disabled={updatingIds.includes(order.id)} onClick={() => updateStatus(order.id, 'Completed')} className="btn-complete">{t("Complete Order")}</button>}

                  {order.status === 'Served' && <button disabled={updatingIds.includes(order.id)} onClick={() => updateStatus(order.id, 'Completed')} className="btn-complete">{t("Complete Order")}</button>}

                  {order.status === 'Out for Delivery' && <button disabled={updatingIds.includes(order.id)} onClick={() => updateStatus(order.id, 'Delivered')} className="btn-ready">{t("Mark Delivered")}</button>}

                  {order.status === 'Delivered' && (user && user.role === 'admin' ? <button disabled={updatingIds.includes(order.id)} onClick={() => updateStatus(order.id, 'Completed')} className="btn-complete">{t("Complete Order")}</button> : <button onClick={() => toast('Waiting for admin to finalize delivery')} className="btn-complete">{t("Awaiting Completion")}</button>)}

                  {/* generic actions dropdown for other allowed transitions */}
                  {nextActionsFor(order).length > 0 && <div style={{
              marginLeft: 8
            }}>
                      <select disabled={updatingIds.includes(order.id)} onChange={e => updateStatus(order.id, e.target.value)} value="">
                        <option value="">{t("More...")}</option>
                        {nextActionsFor(order).map(s => <option key={s} value={s}>{t(s)}</option>)}
                      </select>
                    </div>}
                </div>
              </div>)}
        </div>
      </div>
    </>;
};
export default StaffDashboard;
