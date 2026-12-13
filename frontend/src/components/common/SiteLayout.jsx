import { useTranslation } from "../../i18n/Language";
import React, { useContext } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import Navbar from './Navbar';
import CoffeeAssistant from './CoffeeAssistant';
export default function SiteLayout({
  children
}) {
  const {
    t,
    locale,
    language
  } = useTranslation();
  const {
    pathname
  } = useLocation();
  const {
    user
  } = useContext(AuthContext);
  const workspace = /^\/(admin|staff)(\/|$)/.test(pathname);
  return <div className={workspace ? 'cafe-site cafe-workspace' : 'cafe-site'}>
    <a className="skip-link" href="#main-content">{t("Skip to content")}</a><Navbar />
    <div className={workspace ? 'office-layout' : undefined}>
      {workspace && <aside className="office-sidebar"><p className="cafe-kicker">{t("LEAXIE WORKSPACE")}</p><div className="office-profile"><span>{(user?.name || user?.username || 'L').slice(0, 1).toUpperCase()}</span><div><strong>{user?.name || user?.username}</strong><small>{user?.role === 'admin' ? t('Administrator') : t('Service team')}</small></div></div><nav aria-label={t("Workspace navigation")}>{user?.role === 'admin' && <><NavLink to="/admin" end>{t("Overview & menu")}</NavLink><NavLink to="/admin/deliveries">{t("Deliveries & payments")}</NavLink><Link to="/admin#team">{t("Team management")}</Link></>}<NavLink to="/staff">{t("Service counter")}</NavLink></nav><div className="office-sidebar-note"><strong>{t("Every order matters.")}</strong><p>{t("One place for your menu, team and daily service.")}</p></div></aside>}
      <main className="cafe-main" id="main-content" tabIndex={-1}>{children}</main>
    </div>
    {!workspace && <footer className="cafe-footer">
      <div className="cafe-footer-top"><div><p className="cafe-kicker">{t("MAKE ROOM FOR A LITTLE JOY")}</p><h2>{t("See you at")}<br /><em>{t("your next cup.")}</em></h2></div><Link className="cafe-button cafe-button-light" to="/menu">{t("Find your favorite")}<span aria-hidden="true">↗</span></Link></div>
      <div className="cafe-footer-grid"><div><Link to="/" className="cafe-footer-brand">{t("leaxie")}</Link><p>{t("Coffee, something sweet,")}<br />{t("and a moment to make your own.")}</p></div><nav aria-label={t("Explore")}><h3>{t("Explore")}</h3><Link to="/menu">{t("Our menu")}</Link><Link to="/about">{t("Our story")}</Link></nav><nav aria-label={t("Your order")}><h3>{t("Your order")}</h3><Link to="/cart">{t("Shopping bag")}</Link><Link to="/orders">{t("My purchases")}</Link></nav><div><h3>{t("Your coffee, your way")}</h3><p>{t("Dine in · Pick up · Delivery")}</p><Link to="/menu">{t("Choose how at checkout ↗")}</Link></div></div>
      <div className="cafe-footer-bottom"><span>{t("Leaxie Cafe · A little pause. A better cup.")}</span><Link to="/login">{t("Staff sign in")}</Link><span>{t("Photography is illustrative.")}</span></div>
    </footer>}
    {!workspace && <CoffeeAssistant />}
  </div>;
}
