import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CartContext } from '../../context/CartContext';
import { useTranslation } from '../../i18n/Language';
import API from '../../services/api';
import toast from 'react-hot-toast';
import formatCurrency from '../../utils/currency';
import {AuthContext} from '../../context/AuthContext';
import { queryClient } from '../../lib/queryClient';
import BankTransferQR from '../../components/common/BankTransferQR';
export default function Checkout() {
  const {
    t,
    locale
  } = useTranslation();
  const {
    cart,
    totalAmount,
    clearCart
  } = useContext(CartContext);
  const {user}=useContext(AuthContext);
  const navigate = useNavigate();
  const [transferReference] = useState(() => 'LEAXIE ' + crypto.randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase());
  const [form, setForm] = useState({
    customer_name: user?.name || '',
    order_type: 'Pickup',
    contact_number: '',
    address_line: '',
    province_id: '',
    ward_id: '',
    table_number: '',
    notes: '',
    landmark: '',
    payment_method: 'Cash',
    payment_reference: ''
  });
  const [proof, setProof] = useState(null),
    [quote, setQuote] = useState(null),
    [quoteError, setQuoteError] = useState(''),
    [quoting, setQuoting] = useState(false),
    [submitting, setSubmitting] = useState(false),
    [submitError, setSubmitError] = useState(''),
    [clock, setClock] = useState(Date.now());
  const formRef = useRef(null);
  const delivery = form.order_type === 'Delivery';
  const {
    data: config
  } = useQuery({
    queryKey: ['shipping-config'],
    queryFn: async () => (await API.get('/shipping/config')).data,
    retry: false
  });
  const provinces = useQuery({
    queryKey: ['provinces'],
    queryFn: async () => (await API.get('/shipping/provinces')).data,
    enabled: delivery,
    retry: false,
    staleTime: 3600000
  });
  const wards = useQuery({
    queryKey: ['wards', form.province_id],
    queryFn: async () => (await API.get('/shipping/wards', {
      params: {
        province_id: form.province_id
      }
    })).data,
    enabled: delivery && Boolean(form.province_id),
    retry: false,
    staleTime: 3600000
  });
  const items = useMemo(() => cart.map(i => ({
    product_id: i.id,
    quantity: i.quantity
  })), [cart]);
  const quoteBody = {
    customer_name: form.customer_name,
    contact_number: form.contact_number,
    address_line: form.address_line,
    province_id: Number(form.province_id),
    ward_id: Number(form.ward_id),
    payment_method: form.payment_method,
    items
  };
  const quoteKey = JSON.stringify({
    ...quoteBody,
    prices: cart.map(i => i.price)
  });
  const validQuote = quote?.key === quoteKey && Date.parse(quote.expires_at) > clock;
  const fee = delivery && validQuote ? quote.fee : 0;
  const set = (key, value) => {
    setForm(previous => ({
      ...previous,
      [key]: value,
      ...(key === 'province_id' ? {
        ward_id: ''
      } : {}),
      ...(key === 'order_type' && previous.payment_method !== 'Techcombank' ? {
        payment_method: value === 'Delivery' ? 'Cash on Delivery' : 'Cash'
      } : {})
    }));
    setQuoteError('');
    setSubmitError('');
  };
  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 10000);
    return () => clearInterval(timer);
  }, []);
  const [quoteRetry, setQuoteRetry] = useState(0);
  const quoteExpired = Boolean(quote?.key === quoteKey && Date.parse(quote.expires_at) <= clock);
  const quoteReady = Boolean(cart.length && form.customer_name.trim() && /^(0\d{9}|\+84\d{9})$/.test(form.contact_number) && form.province_id && form.ward_id && form.address_line.trim().length >= 3);
  useEffect(() => {
    if (!delivery || !config?.configured || !quoteReady) {
      setQuoting(false);
      setQuoteError('');
      return;
    }
    if (validQuote) {
      setQuoting(false);
      setQuoteError('');
      return;
    }
    let active = true;
    const controller = new AbortController();
    setQuoting(true);
    setQuoteError('');
    const timer = setTimeout(async () => {
      try {
        const { data } = await API.post('/shipping/quote', quoteBody, { signal: controller.signal });
        if (!active) return;
        setQuote({ ...data, key: quoteKey });
        setClock(Date.now());
      } catch (error) {
        if (active && !controller.signal.aborted) setQuoteError(error.response?.data?.message || 'Unable to calculate shipping. Please try again.');
      } finally {
        if (active) setQuoting(false);
      }
    }, 700);
    return () => { active = false; clearTimeout(timer); controller.abort(); };
    // The serialized key covers all recipient, payment, item and price inputs.
    // Quote expiry and an explicit retry trigger a fresh request without retry loops.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteKey, delivery, config?.configured, quoteReady, quoteRetry, quoteExpired]);
  async function submit(event) {
    event.preventDefault();
    if (submitting || !cart.length) return;
    if (delivery && !validQuote) {
      setSubmitError(t('Calculate a valid shipping quote before placing your order.'));
      return;
    }
    if (form.payment_method === 'Techcombank' && !form.payment_reference.trim() && !proof) {
      setSubmitError(t('Enter a transfer reference or attach your payment proof.'));
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    try {
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (value !== '') data.append(key, value);
      });
      data.append('items', JSON.stringify(cart.map(i => ({
        product_id: i.id,
        quantity: i.quantity,
        price: i.price
      }))));
      data.append('total_amount', String(totalAmount + fee));
      data.append('delivery_fee', String(fee));
      if (delivery) {
        data.append('address', quote.address);
        data.append('shipping_quote_id', quote.id);
      }
      if (proof) data.append('payment_proof', proof);
      const response = await API.post('/orders', data);
      clearCart();
      queryClient.invalidateQueries({
        queryKey: ['products']
      });
      toast.success(t('Order placed successfully!'));
      navigate(`/orders/${response.data.order_number}`);
    } catch (error) {
      setSubmitError(t(error.response?.data?.message || 'Failed to place order. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }
  const field = (name, label, props = {}) => <div className="form-group"><label htmlFor={`checkout-${name}`}>{t(label)}</label><input id={`checkout-${name}`} name={name} value={form[name]} onChange={e => set(name, e.target.value)} {...props} /></div>;
  if (!cart.length) return <div className="checkout-empty"><h2>{t('Your bag is waiting for something good.')}</h2><p>{t('Choose a favorite from the menu before checking out.')}</p><Link className="cafe-button" to="/menu">{t('Explore the menu')}</Link></div>;
  return <div className="checkout-container checkout-modern"><form ref={formRef} className="checkout-form" onSubmit={submit}><div className="checkout-main-fields">
    <section className="checkout-step"><p className="cafe-kicker">01 / {t('YOUR DETAILS')}</p><h2>{t('Make this order yours.')}</h2>{field('customer_name', 'Customer name', {
            required: true,
            autoComplete: 'name',
            maxLength: 255
          })}{field('contact_number', 'Phone number', {
            type: 'tel',
            autoComplete: 'tel',
            required: delivery,
            pattern: '(0[0-9]{9}|\\+84[0-9]{9})',
            placeholder: '0901234567'
          })}</section>
    <section className="checkout-step"><p className="cafe-kicker">02 / {t('HOW TO ENJOY')}</p><fieldset className="checkout-choice"><legend>{t('Order type')}</legend>{[['Pickup', 'Pickup'], ['Dine-in', 'Dine-in'], ['Delivery', 'Delivery']].map(([value, label]) => <label key={value} className={form.order_type === value ? 'is-selected' : ''}><input type="radio" name="order_type" value={value} checked={form.order_type === value} onChange={() => set('order_type', value)} />{t(label)}</label>)}</fieldset>
    {form.order_type === 'Dine-in' && field('table_number', 'Table number', {
            required: true,
            maxLength: 30
          })}
    {delivery && <div className="checkout-delivery-fields"><div className="checkout-address-grid"><div className="form-group"><label htmlFor="checkout-province">{t('Province / City')}</label><select id="checkout-province" required value={form.province_id} disabled={provinces.isLoading} onChange={e => set('province_id', e.target.value)}><option value="">{t(provinces.isLoading ? 'Loading addresses…' : 'Select province / city')}</option>{provinces.data?.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div><div className="form-group"><label htmlFor="checkout-ward">{t('Ward / Commune')}</label><select id="checkout-ward" required value={form.ward_id} disabled={!form.province_id || wards.isLoading} onChange={e => set('ward_id', e.target.value)}><option value="">{t(wards.isLoading ? 'Loading addresses…' : 'Select ward / commune')}</option>{wards.data?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></div></div>
    {(provinces.isError || wards.isError) && <div role="alert" className="checkout-alert">{t('Address list unavailable. Please retry.')} <button type="button" onClick={() => {
                provinces.refetch();
                if (form.province_id) wards.refetch();
              }}>{t('Retry')}</button></div>}
    {field('address_line', 'Street address', {
              required: true,
              autoComplete: 'street-address',
              maxLength: 500,
              placeholder: t('House number, street, building…')
            })}
    {field('landmark', 'Landmark (optional)', {
              maxLength: 255
            })}
    <div className="checkout-shipping"><strong>{t("GHN ·")}{t('Shipping estimate')}</strong><p>{t('Fee and delivery date are estimated from your address and package size.')}</p>{config?.configured === false ? <p role="status">{t('GHN is not configured. Delivery will be available after the café connects its shop. You can choose pickup or dine-in.')}</p> : <p role="status" aria-live="polite">{t(quoting ? 'Calculating shipping automatically…' : validQuote ? 'Shipping estimate is up to date.' : 'Shipping is calculated automatically once your recipient and address details are complete.')}</p>}{quoteError && <div role="alert" className="checkout-error"><p>{t(quoteError)}</p><button type="button" className="cafe-button" disabled={quoting} onClick={() => setQuoteRetry(previous => previous + 1)}>{t('Retry shipping estimate')}</button></div>}{delivery && validQuote && <div className="checkout-quote" role="status"><strong>{formatCurrency(quote.fee)}</strong><p>{t('Estimated delivery')}: {new Intl.DateTimeFormat(locale, {
                    dateStyle: 'medium',
                    timeZone: 'Asia/Ho_Chi_Minh'
                  }).format(new Date(quote.expected_delivery_time))}</p><small>{t('Based on estimated packing. Final carrier handling may vary.')}</small></div>}{quote && !validQuote && !quoting && !quoteError && <p role="status">{t('Complete your updated details to refresh the shipping estimate.')}</p>}</div></div>}
    <div className="form-group"><label htmlFor="checkout-notes">{t('Notes (optional)')}</label><textarea id="checkout-notes" name="notes" maxLength={1000} value={form.notes} onChange={e => set('notes', e.target.value)} /></div></section>
    <section className="checkout-step"><p className="cafe-kicker">03 / {t('PAYMENT')}</p><fieldset className="checkout-choice checkout-payment"><legend>{t('Payment method')}</legend>{[[delivery ? 'Cash on Delivery' : 'Cash', delivery ? 'COD — Pay on delivery' : 'Cash — Pay at the café'], ['Techcombank', 'Techcombank transfer']].map(([value, label]) => <label key={value} className={form.payment_method === value ? 'is-selected' : ''}><input type="radio" name="payment_method" value={value} checked={form.payment_method === value} onChange={() => set('payment_method', value)} />{t(label)}</label>)}</fieldset>
    {form.payment_method === 'Techcombank' ? <div className="checkout-bank"><span>{t("TECHCOMBANK")}</span><h3>{t("LEAXIE COFE")}</h3><div className="checkout-bank-account"><strong>90398838675</strong><button type="button" onClick={async () => {
                try {
                  await navigator.clipboard.writeText('90398838675');
                  toast.success(t('Account number copied'));
                } catch {
                  toast.error(t('Please copy the account number manually.'));
                }
              }}>{t('Copy')}</button></div><p>{t('Transfer the order total. Staff will verify the transfer before preparing your order.')}</p><BankTransferQR amount={totalAmount + fee} reference={transferReference} ready={!delivery || (validQuote && !quoting)} />{field('payment_reference', 'Transfer reference', {
              maxLength: 255
            })}<div className="form-group"><label htmlFor="checkout-proof">{t('Payment proof (optional if you have a reference)')}</label><input id="checkout-proof" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => {
                const file = e.target.files[0];
                if (file && file.size > 8 * 1024 * 1024) {
                  toast.error(t('Image must be under 8 MB.'));
                  e.target.value = '';
                  setProof(null);
                } else setProof(file || null);
              }} /></div></div> : <p className="checkout-payment-note">{t('Pay when you receive your order. The order remains unpaid until staff confirms collection.')}</p>}</section>
    </div><aside className="checkout-summary"><p className="cafe-kicker">{t('YOUR LITTLE PLEASURES')}</p><h2>{t('Order summary')}</h2><div className="checkout-summary-items">{cart.map(item => <div key={item.id}><span>{item.quantity}{t("×")}{item.name}</span><strong>{formatCurrency(item.price * item.quantity)}</strong></div>)}</div><div className="checkout-summary-row"><span>{t('Subtotal')}</span><strong>{formatCurrency(totalAmount)}</strong></div><div className="checkout-summary-row"><span>{t('Delivery fee')}</span><strong>{delivery ? validQuote ? formatCurrency(fee) : t('Awaiting quote') : formatCurrency(0)}</strong></div><div className="checkout-total"><span>{t('Total')}</span><strong>{delivery && !validQuote ? '—' : formatCurrency(totalAmount + fee)}</strong></div>{submitError && <p role="alert" className="checkout-error">{submitError}</p>}<button type="submit" className="cafe-button" disabled={submitting || delivery && !validQuote}>{t(submitting ? 'Placing order…' : 'Place order')} <span aria-hidden="true">↗</span></button><Link className="cafe-underlink" to="/cart">{t('Back to your bag')}</Link><p className="checkout-summary-note">{t('Review your details before placing the order. Your order will be saved in My purchases.')}</p></aside></form></div>;
}
