import { useTranslation } from "../../i18n/Language";
import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiShoppingBag, FiArrowUpRight, FiUser } from 'react-icons/fi';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';
import { LanguageSwitcher } from '../../i18n/Language';
export default function Navbar() {
  const {
    t,
    locale,
    language
  } = useTranslation();
  const {
    user,
    logout
  } = useContext(AuthContext);
  const {
    cart
  } = useContext(CartContext);
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  useEffect(() => setOpen(false), [location.pathname, location.search]);
  useEffect(() => {
    if (!open) return;
    const close = event => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  const operator = user && ['admin','staff'].includes(user.role);
  const links = operator ? [[user.role === 'admin' ? '/admin' : '/staff', 'Dashboard'], ...(user.role === 'admin' ? [['/admin/deliveries', 'Deliveries']] : [])] : [['/', 'Home'], ['/menu', 'Our menu'], ['/about', 'Our story'], ['/orders', 'My purchases']];
  return <header className="cafe-header">
    <div className="cafe-announcement">{t("A little pause. A better cup.")}<span>{t("Dine in · Pick up · Delivery")}</span></div>
    <div className="cafe-nav">
      <Link to="/" className="cafe-wordmark" aria-label={t("Leaxie Cafe home")}>{t("leaxie")}<span>{t("COFFEE & LITTLE PLEASURES")}</span></Link>
      <nav className="cafe-desktop-nav" aria-label={t("Main navigation")}>{links.map(([to, label]) => <NavLink key={to} to={to} end>{t(label)}</NavLink>)}</nav>
      <div className="cafe-nav-actions">
        <LanguageSwitcher />
        {operator ? <button className="cafe-text-button" onClick={() => {
          logout();
          navigate('/login');
        }}>{t("Sign out")}</button> : <Link to="/cart" className="cafe-bag" aria-label={t('Shopping bag, {count} items',{count:quantity})}><FiShoppingBag aria-hidden="true" /><span className="cafe-bag-count" key={quantity}>{quantity}</span></Link>}
        {!user && <Link to="/login" className="cafe-order-link cafe-login-link">{t("Sign In")}<FiArrowUpRight aria-hidden="true" /></Link>}
        {user?.role==='customer' && <Link to="/account" aria-label={`${t('My account')}: ${user.name || user.username}`} title={user.name || user.username} className="cafe-login-link cafe-order-link cafe-customer-account"><FiUser aria-hidden="true"/><span>{user.name || user.username}</span></Link>}{user?.role==='customer' && <button className="cafe-customer-logout" aria-label={t('Sign out')} onClick={()=>{logout();navigate('/login');}}>↪</button>}<button ref={trigger} className="cafe-menu-toggle" aria-label={open ? t('Close navigation') : t('Open navigation')} aria-expanded={open} aria-controls="cafe-mobile-nav" onClick={() => setOpen(!open)}>{open ? <FiX /> : <FiMenu />}</button>
      </div>
    </div>
    {open && <nav id="cafe-mobile-nav" className="cafe-mobile-nav" aria-label={t("Mobile navigation")}>{links.map(([to, label], index) => <NavLink to={to} key={to} end><span>0{index + 1}</span>{t(label)}<FiArrowUpRight aria-hidden="true" /></NavLink>)}{!user && <Link to="/login" className="cafe-staff-link">{t("Sign In")}</Link>}{user?.role==='customer'&&<button className="cafe-mobile-signout" onClick={()=>{logout();setOpen(false);navigate('/login');}}>{t('Sign out')}</button>}</nav>}
  </header>;
}
