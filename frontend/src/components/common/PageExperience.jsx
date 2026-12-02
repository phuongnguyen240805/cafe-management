import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import './page-experience.css';

/** Presentation only: observes route content without touching API or form state. */
export default function PageExperience({ children }) {
  const { pathname } = useLocation();
  const root = useRef(null);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (reduced || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('experience-visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.08 });
    const register = () => root.current?.querySelectorAll('.product-card,.order-card,.stat-card,.cart-item,.checkout-form,.staff-form,.empty-state,.empty-cart').forEach(el => {
      if (el.dataset.motionReady) return;
      el.dataset.motionReady = 'true';
      el.classList.add('experience-reveal');
      observer.observe(el);
    });
    register();
    const changes = new MutationObserver(register);
    changes.observe(root.current, { childList: true, subtree: true });
    return () => {
      observer.disconnect(); changes.disconnect();
      root.current?.querySelectorAll('.experience-reveal').forEach(el => { el.classList.remove('experience-reveal', 'experience-visible'); delete el.dataset.motionReady; });
    };
  }, [pathname]);
  return <div ref={root} className="page-experience" key={pathname}>{children}</div>;
}
