import { useTranslation } from "../../i18n/Language";
import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiSearch, FiPlus, FiCheck, FiX } from 'react-icons/fi';
import { useQuery } from '@tanstack/react-query';
import API from '../../services/api';
import { CartContext } from '../../context/CartContext';
import toast from 'react-hot-toast';
import formatCurrency from '../../utils/currency';
import CafeImage from '../../components/common/CafeImage';
const categories = [['all', 'All favorites'], ['coffee', 'Coffee'], ['milk', 'Milk & mellow'], ['tea', 'Tea & more']];
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase();
const illustrativePhoto = name => {
  const text = normalize(name);
  if (/croissant|pastry|cake|banh/.test(text)) return ['/images/cafe-hero.webp', 'left top'];
  if (/latte|cappuccino|milk|sua/.test(text)) return ['/images/coffee-table.jpg', 'center'];
  if (/espresso|americano|black/.test(text)) return ['/images/coffee-moment.jpg', 'center'];
  return ['/images/coffee-ritual.jpg', 'center'];
};
const matchesCategory = (product, category) => {
  const text = normalize(`${product.name} ${product.description || ''}`);
  if (category === 'coffee') return /coffee|espresso|americano|latte|cappuccino|mocha|cafe|ca phe/.test(text);
  if (category === 'milk') return /milk|latte|cappuccino|cream|sua|mocha|flat white/.test(text);
  if (category === 'tea') return /tea|matcha|tra\b|chocolate|cocoa/.test(text);
  return true;
};
export default function Menu({
  embedded = false
}) {
  const {
    t,
    locale,
    language
  } = useTranslation();
  const {
    addToCart
  } = useContext(CartContext);
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const search = params.get('q') || '';
  const category = categories.some(([key]) => key === params.get('category')) ? params.get('category') : 'all';
  const [addedId, setAddedId] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const update = (key, value) => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (value && value !== 'all') next.set(key, value);else next.delete(key);
    return next;
  }, {
    replace: true,
    preventScrollReset: true
  });
  const {
    data: products = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const {
        data
      } = await API.get('/products');
      return Array.isArray(data) ? data : data.data || [];
    },
    staleTime: 30000
  });
  const visible = products.filter(p => p.status !== 'archived' && matchesCategory(p, category) && normalize(`${p.name} ${p.description || ''}`).includes(normalize(search.trim())));
  const add = product => {
    if (addToCart(product)) {
      setAddedId(product.id);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setAddedId(null), 1600);
      toast.success(t("{value0} added to your bag", {
        value0: product.name
      }));
    } else toast.error(t('You’ve reached the available quantity. Please check your bag.'));
  };
  const buyNow = product => {
    if (addToCart(product)) navigate('/checkout');else toast.error(t('You’ve reached the available quantity. Please check your bag.'));
  };
  return <div className={`cafe-menu-section${embedded ? ' is-embedded' : ''}`}>
    <div className="cafe-section-title"><div><p className="cafe-kicker">{t("A LITTLE SOMETHING TO LOOK FORWARD TO")}</p><h2>{embedded ? <>{t("Good things.")}<br /><em>{t("By the cup.")}</em></> : <>{t("Find your")}<br /><em>{t("next favorite.")}</em></>}</h2></div><p>{t("Made for your coffee moment.")}<br />{t("Choose a favorite. We’ll take it from here.")}</p></div>
    <div className="cafe-menu-toolbar"><div className="cafe-category-list" role="group" aria-label={t("Filter menu")}>{categories.map(([key, label]) => <button key={key} aria-pressed={category === key} onClick={() => update('category', key)}>{t(label)}</button>)}</div><div className="cafe-menu-search"><FiSearch aria-hidden="true" /><input type="search" name="q" aria-label={t("Search menu")} placeholder={t("Find a little something…")} value={search} onChange={e => update('q', e.target.value)} />{search && <button aria-label={t("Clear search")} onClick={() => update('q', '')}><FiX aria-hidden="true" /></button>}</div></div>
    <div className="cafe-menu-meta" role="status">{isLoading ? t('Getting the menu ready…') : error ? t('Menu temporarily unavailable') : t('{count} favorites to explore', {count:visible.length})}<span>{t("Dine in · Pick up · Delivery")}</span></div>
    {isLoading && <div className="cafe-product-grid" aria-hidden="true">{[1, 2, 3, 4].map(n => <div key={n} className="cafe-product-skeleton" />)}</div>}
    {error ? <div className="cafe-menu-empty" role="alert"><h3>{t("A small pause at the counter.")}</h3><p>{t("We couldn’t load the menu. Please try again in a moment.")}</p><button className="cafe-button" onClick={() => refetch()}>{t("Reload the menu ↻")}</button></div> : !isLoading && !visible.length ? <div className="cafe-menu-empty"><h3>{search || category !== 'all' ? t('Let’s find something else.') : t('Something good is on its way.')}</h3><p>{search || category !== 'all' ? t('Try another name or explore the full menu.') : t('The menu isn’t available yet. Please check back soon.')}</p>{(search || category !== 'all') && <button className="cafe-button" onClick={() => setParams({}, {
        replace: true,
        preventScrollReset: true
      })}>{t("See all favorites")}</button>}</div> : null}
    <div className="cafe-product-grid">{visible.map(product => {
        const stock = product.stock ?? product.inventory ?? product.quantity_available;
        const unavailable = product.status === 'out_of_stock' || stock != null && stock <= 0;
        const [fallbackSrc, fallbackPosition] = illustrativePhoto(product.name);
        return <article className={`cafe-product-card${unavailable ? ' is-unavailable' : ''}`} key={product.id} data-reveal><div className="cafe-product-photo"><CafeImage src={product.image_url} fallbackSrc={fallbackSrc} style={{
              objectPosition: product.image_url ? undefined : fallbackPosition
            }} alt={product.image_url ? product.name : `Illustrative coffee photograph for ${product.name}`} /><span className="cafe-product-status">{unavailable ? t('Taking a little break') : t('On the menu')}</span>{!product.image_url && <small>{t("Illustrative photo")}</small>}</div><div className="cafe-product-title"><h3>{product.name}</h3><span>{formatCurrency(product.price)}</span></div><p>{product.description || t('A little something for your next coffee moment.')}</p><div className="cafe-product-bottom"><span>{unavailable ? t('Currently unavailable') : t('Available to order')}</span><div className="cafe-product-actions"><button aria-label={t(unavailable?'Unavailable: {name}':'Add to bag: {name}',{name:product.name})} className={addedId === product.id ? 'is-added' : ''} disabled={unavailable} onClick={() => add(product)}>{addedId === product.id ? <FiCheck aria-hidden="true" /> : <FiPlus aria-hidden="true" />}<span>{unavailable ? t('Sold out') : addedId === product.id ? t('Added') : t('Add to bag')}</span></button><button className="cafe-buy-now" aria-label={t('Buy now: {name}',{name:product.name})} disabled={unavailable} onClick={() => buyNow(product)}>{t("Buy now")}<span aria-hidden="true">↗</span></button></div></div></article>;
      })}</div>
    {embedded && <div className="cafe-menu-end"><span>{t("A familiar favorite or something new?")}</span><Link className="cafe-underlink" to="/menu">{t("Explore the full menu ↗")}</Link></div>}
  </div>;
}
