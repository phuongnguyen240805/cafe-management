import { useTranslation } from "../../i18n/Language";
import React, { useState, useEffect, useContext, useRef } from 'react';
import PaymentProof from '../../components/common/PaymentProof';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';
import formatCurrencyPHP from '../../utils/currency';
const DeliveryOrders = () => {
  const {
    t,
    locale,
    language
  } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    payment_status: 'all',
    status: 'all',
    q: ''
  });
  const [selectedProof, setSelectedProof] = useState(null);
  const proofDialog=useRef(null);
  useEffect(()=>{if(selectedProof&&!proofDialog.current?.open)proofDialog.current?.showModal();},[selectedProof]);
  const [updatingIds, setUpdatingIds] = useState([]);
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await API.get('/orders');
      const payload = res.data;
      let data = Array.isArray(payload) ? payload : payload && payload.data ? payload.data : [];
      // filter for Delivery
      data = data.filter(o => o.order_type === 'Delivery');

      // Apply filters
      if (filters.payment_status !== 'all') data = data.filter(o => (o.payment_status || '') === filters.payment_status);
      if (filters.status !== 'all') data = data.filter(o => (o.status || '') === filters.status);
      if (filters.q) {
        const q = filters.q.toLowerCase();
        data = data.filter(o => (o.order_number || '').toLowerCase().includes(q) || (o.customer_name || '').toLowerCase().includes(q));
      }
      setOrders(data);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401) {
        toast.error(t('Unauthorized. Please log in as admin/staff.'));
      } else {
        toast.error(t('Failed to load delivery orders'));
      }
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchOrders();
    const iv = setInterval(fetchOrders, 30000);
    // Listen for order updates from other tabs (e.g. staff marking Out for Delivery)
    const onStorage = e => {
      if (!e) return;
      try {
        if (e.key === 'order_update') {
          // refresh orders to reflect changes made elsewhere
          fetchOrders();
        }
      } catch (err) {
        // ignore
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      clearInterval(iv);
      window.removeEventListener('storage', onStorage);
    };
    // cleanup storage listener
    // (note: returning a single cleanup; ensure listener removal)
  }, [filters]);
  const handleVerify = async orderId => {
    try {
      await API.put(`/orders/${orderId}/payment`, {
        payment_status: 'Paid'
      });
      toast.success(t('Payment marked Paid'));
      fetchOrders();
    } catch (err) {
      toast.error(t('Failed to verify payment'));
    }
  };
  const handleReject = async orderId => {
    try {
      await API.put(`/orders/${orderId}/payment`, {
        payment_status: 'Rejected'
      });
      toast.success(t('Payment marked Rejected'));
      fetchOrders();
    } catch (err) {
      toast.error(t('Failed to reject payment'));
    }
  };
  const handleStatusChange = async (orderId, newStatus) => {
    let prevStatus = null;
    try {
      prevStatus = (orders.find(o => o.id === orderId) || {}).status;
      // Optimistically update local orders state so UI updates immediately
      setOrders(prev => prev.map(o => o.id === orderId ? {
        ...o,
        status: newStatus
      } : o));
      // mark updating
      setUpdatingIds(prev => Array.from(new Set([...prev, orderId])));
      // call API and apply returned order object to keep full state in sync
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
      toast.success(t('Order status updated'));
      // still refresh in background
      fetchOrders();
    } catch (err) {
      // Check if payment verification is required
      if (err?.response?.data?.requires_verification) {
        toast.error(t('Payment must be verified before preparing order'));
      } else {
        toast.error(t('Failed to update status'));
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
  const statusOptionsFor = order => {
    const next = allowedTransitions[order.status] || [];
    // include current status as first option so select shows it
    const opts = [order.status, ...next.filter(s => s !== order.status)];
    return opts;
  };
  return <>

      <div className="admin-section">
        <div className="office-header"><div><p className="cafe-kicker">{t("LEAXIE / FULFILLMENT")}</p><h1>{t("Delivery Orders & Payments")}</h1><p>{t("Track deliveries and verify incoming payments.")}</p></div></div>

        <div className="admin-filters">
          <select aria-label={t("Payment status")} value={filters.payment_status} onChange={e => setFilters(f => ({
          ...f,
          payment_status: e.target.value
        }))}>
            <option value="all">{t("All Payment Statuses")}</option>
            <option value="Pending Verification">{t("Pending Verification")}</option>
            <option value="Pending Collection">{t("Pending Collection")}</option><option value="Paid">{t("Paid")}</option>
            <option value="Rejected">{t("Rejected")}</option>
          </select>
          <select aria-label={t("Order status")} value={filters.status} onChange={e => setFilters(f => ({
          ...f,
          status: e.target.value
        }))}>
            <option value="all">{t("All Order Statuses")}</option>
            <option value="Pending">{t("Pending")}</option>
            <option value="Preparing">{t("Preparing")}</option>
            <option value="Ready for Pickup">{t("Ready for Pickup")}</option>
            <option value="Served">{t("Served")}</option>
            <option value="Out for Delivery">{t("Out for Delivery")}</option>
            <option value="Delivered">{t("Delivered")}</option>
            <option value="Completed">{t("Completed")}</option>
            <option value="Cancelled">{t("Cancelled")}</option>
          </select>
          <input placeholder={t("Search order# or customer")} value={filters.q} onChange={e => setFilters(f => ({
          ...f,
          q: e.target.value
        }))} />
          <button onClick={fetchOrders} className="btn-primary">{t("Refresh")}</button>
        </div>

        {loading ? <p>{t("Loading...")}</p> : <div className="orders-list">{orders.length === 0 && <div className="office-empty"><h2>{t("No matching deliveries.")}</h2><p>{t("Change your filters or refresh the list.")}</p></div>}
            {orders.map(order => <div key={order.id} className="order-card">
                <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8
          }}>
                  <div>
                    <h4>{order.order_number} <small>{new Date(order.created_at).toLocaleString(locale)}</small></h4>
                    <p style={{
                margin: '4px 0'
              }}><strong>{t("Customer:")}</strong> {order.customer_name} <br /> <strong>{t("Contact:")}</strong> {order.contact_number}</p>
                    <p style={{
                margin: '4px 0'
              }}><strong>{t("Address:")}</strong> {order.address} <br /><strong>{t("Landmark:")}</strong> {order.landmark}</p>
                  </div>
                  <div>
                    <p style={{
                margin: '4px 0'
              }}><strong>{t("Total:")}</strong> {formatCurrencyPHP(order.total_amount, order.currency || 'PHP')}</p>
                    <p style={{
                margin: '4px 0'
              }}><strong>{t("Payment:")}</strong> {t(order.payment_method)} / {t(order.payment_status) || t('N/A')}</p>
                    <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                margin: '6px 0'
              }}>
                      <span className="order-status" style={{
                  background: 'rgba(232,201,122,0.1)',
                  color: '#e8c97a',
                  padding: '4px 8px',
                  borderRadius: 6,
                  fontWeight: 600
                }}>{t(order.status)}</span>
                    </div>
                    {order.status === 'Cancelled' && <p style={{
                margin: '4px 0',
                color: '#ff6b6b'
              }}><strong>{t("Cancellation:")}</strong> {order.cancellation_reason || '—'}{order.cancellation_time && <span> — {new Date(order.cancellation_time).toLocaleString(locale)}</span>}</p>}
                    <small style={{
                color: 'rgba(255,255,255,0.36)'
              }}>{t("Last:")}{new Date(order.updated_at || order.delivery_started_at || order.delivered_at || order.created_at).toLocaleString(locale)}</small>
                  </div>
                </div>

                <div className="order-actions">
                  {order.payment_proof && <button className="btn" onClick={() => setSelectedProof(order.id)}>{t("View Proof")}</button>}
                  {['Pending Verification', 'Pending Collection'].includes(order.payment_status) && <>
                      <button className="btn-primary" onClick={() => handleVerify(order.id)}>{t("Verify")}</button>
                      {order.payment_status === 'Pending Verification' && <button className="btn-danger" onClick={() => handleReject(order.id)}>{t("Reject")}</button>}
                    </>}

                  <select disabled={updatingIds.includes(order.id) || (allowedTransitions[order.status] || []).length === 0} value="" onChange={e => handleStatusChange(order.id, e.target.value)}>
                    <option value="">{t("Status:")}{t(order.status)}</option>
                    {(allowedTransitions[order.status] || []).map(s => <option key={s} value={s}>{t(s)}</option>)}
                  </select>
                </div>
              </div>)}
          </div>}

        {selectedProof && <dialog ref={proofDialog} className="modal-proof office-proof" aria-label={t("Payment proof")} onCancel={()=>setSelectedProof(null)} onClick={e=>{if(e.target===e.currentTarget)setSelectedProof(null);}}>
            <div>
              <button style={{
            float: 'right'
          }} onClick={() => setSelectedProof(null)}>{t("Close")}</button>
              <PaymentProof orderId={selectedProof}/>
            </div>
          </dialog>}
      </div>
    </>;
};
export default DeliveryOrders;
