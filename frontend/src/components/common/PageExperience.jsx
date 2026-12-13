import { useTranslation } from "../../i18n/Language";
import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './page-experience.css';
import CafeImage from './CafeImage';
const routeStories = {
  '/menu': ['THE MENU', 'Something good is brewing.', 'Find a familiar favorite or a little something new.'],
  '/cart': ['YOUR COFFEE MOMENT', 'A little joy, collected.', 'Your favorites, ready for the next step.'],
  '/checkout': ['THE FINAL TOUCH', 'Make this moment yours.', 'Choose how you’d like to enjoy your order.'],
  '/track': ['FROM OUR COUNTER TO YOU', 'Follow your next good cup.', 'Enter your order number to see the latest update.']
};

/** Presentation only: observes route content without touching API or form state. */
export default function PageExperience({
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
  const root = useRef(null);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = preference.matches;
    window.scrollTo({
      top: 0,
      behavior: 'instant'
    });
    if (reduced || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('experience-visible');
        observer.unobserve(entry.target);
      }
    }), {
      threshold: 0.08
    });
    const register = () => root.current?.querySelectorAll('[data-reveal],.product-card,.order-card,.stat-card,.cart-item,.checkout-form,.staff-form,.empty-state,.empty-cart').forEach((el, i) => {
      if (el.dataset.motionReady) return;
      el.dataset.motionReady = 'true';
      el.classList.add('experience-reveal');
      el.style.setProperty('--reveal-delay', `${i % 3 * 75}ms`);
      observer.observe(el);
    });
    register();
    const changes = new MutationObserver(register);
    changes.observe(root.current, {
      childList: true,
      subtree: true
    });
    const onPreference = () => {
      if (preference.matches) root.current?.querySelectorAll('.experience-reveal').forEach(el => el.classList.add('experience-visible'));
    };
    preference.addEventListener('change', onPreference);
    return () => {
      observer.disconnect();
      changes.disconnect();
      preference.removeEventListener('change', onPreference);
      root.current?.querySelectorAll('.experience-reveal').forEach(el => {
        el.classList.remove('experience-reveal', 'experience-visible');
        delete el.dataset.motionReady;
      });
    };
  }, [pathname]);
  const story = pathname.startsWith('/track') ? null : routeStories[pathname];
  return <div ref={root} className="page-experience" key={pathname}>{['/cart', '/checkout'].includes(pathname) && <nav aria-label={t("Order progress")}><ol className="cafe-progress"><li aria-current={pathname === '/cart' ? 'step' : undefined}><span>1</span><Link to="/cart">{t("Your bag")}</Link></li><li aria-current={pathname === '/checkout' ? 'step' : undefined}><span>2</span>{t("Order details")}</li><li><span>3</span>{t("Confirmation")}</li></ol></nav>}{story && <header className="ritual-route-banner"><div><p className="coffee-eyebrow">{t(story[0])}</p><h1>{t(story[1])}</h1><p>{t(story[2])}</p></div><CafeImage src="/images/coffee-moment.jpg" alt={t("Fresh coffee on a cafe table")} eager /></header>}{children}</div>;
}
