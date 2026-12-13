import { useTranslation } from "../../i18n/Language";
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './about.css';
const moments = [{
  name: 'A quiet pause',
  title: 'Make room for a slower moment.',
  text: 'Browse the menu at your own pace. Find a familiar favorite or try something different.',
  image: 'photo-1442512595331-e89e73853f31',
  alt: 'Coffee being prepared with warm natural light'
}, {
  name: 'Your way to order',
  title: 'A good cup, on your terms.',
  text: 'Choose dine-in, pickup or delivery at checkout. Follow your order with its tracking number.',
  image: 'photo-1495474472287-4d71bcdd2085',
  alt: 'A freshly prepared cup of coffee'
}, {
  name: 'Something to share',
  title: 'Small moments. Better together.',
  text: 'Explore coffee and treats, build your cart and bring a little warmth to your day.',
  image: 'photo-1509042239860-f550ce710b93',
  alt: 'Coffee cups arranged on a cafe table'
}];
const photo = id => ({
  'photo-1442512595331-e89e73853f31': '/images/coffee-ritual.jpg',
  'photo-1495474472287-4d71bcdd2085': '/images/coffee-table.jpg',
  'photo-1509042239860-f550ce710b93': '/images/coffee-moment.jpg'
})[id];
export default function About() {
  const {
    t,
    locale,
    language
  } = useTranslation();
  const [active, setActive] = useState(0);
  const root = useRef(null);
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }), {
      threshold: 0.12
    });
    root.current.querySelectorAll('[data-reveal]').forEach(el => {
      el.classList.add('will-reveal');
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);
  const moment = moments[active];
  return <article className="about-story" ref={root}>
    <header className="story-intro" data-reveal>
      <p className="story-kicker">{t("LEAXIE / OUR STORY")}</p>
      <h1>{t("More than coffee.")}<br /><em>{t("A moment to feel good.")}</em></h1>
      <p>{t("A love for coffee. A simpler way to order. A little space in your day for something you enjoy.")}</p>
      <Link className="story-link" to="/menu">{t("Find your next favorite")}<span aria-hidden="true">↗</span></Link>
    </header>
    <figure className="story-cover" data-reveal>
      <StoryImage src={photo('photo-1442512595331-e89e73853f31')} alt={t("Coffee preparation, an illustration of the cafe ritual")} eager />
      <figcaption><span>{t("THE EVERYDAY RITUAL")}</span><p>{t("Slow down.")}<br />{t("Savor the little things.")}</p></figcaption>
    </figure>
    <section className="story-editorial" data-reveal aria-labelledby="story-heading">
      <p className="story-kicker">{t("MADE FOR YOUR EVERYDAY")}</p>
      <div><h2 id="story-heading">{t("Simple pleasures.")}<br />{t("Thoughtful experiences.")}</h2><p>{t("Leaxie combines a love of cafe culture with a clear ordering experience. From discovering the menu to tracking your order, every step should feel easy.")}</p><p>{t("Choose your favorites, check availability and order in the way that suits your day.")}</p></div>
    </section>
    <section className="story-moments" data-reveal aria-labelledby="moments-heading">
      <div className="story-section-heading"><p className="story-kicker">{t("FIND YOUR MOMENT")}</p><h2 id="moments-heading">{t("How will you enjoy yours?")}</h2></div>
      <div className="story-tabs" role="tablist" aria-label={t("Cafe experiences")}>{moments.map((item, i) => <button key={t(item.name)} id={`moment-tab-${i}`} role="tab" aria-selected={active === i} aria-controls="moment-panel" tabIndex={active === i ? 0 : -1} onClick={() => setActive(i)} onKeyDown={e => {
          if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
            e.preventDefault();
            const next = e.key === 'Home' ? 0 : e.key === 'End' ? 2 : (i + (e.key === 'ArrowRight' ? 1 : 2)) % 3;
            setActive(next);
            document.getElementById(`moment-tab-${next}`)?.focus();
          }
        }}>{item.name}</button>)}</div>
      <div className="story-moment" id="moment-panel" role="tabpanel" aria-labelledby={`moment-tab-${active}`} tabIndex={0}>
        <div className="story-moment-photo" key={moment.image}><StoryImage src={photo(moment.image)} alt={moment.alt} /></div>
        <div className="story-moment-copy"><span className="story-number">0{active + 1} / 03</span><h3>{t(moment.title)}</h3><p>{t(moment.text)}</p><Link to="/menu" className="story-link">{t("Explore the menu ↗")}</Link></div>
      </div>
    </section>
    <section className="story-faq" data-reveal aria-labelledby="faq-heading"><div><p className="story-kicker">{t("A LITTLE HELP")}</p><h2 id="faq-heading">{t("Before your first sip.")}</h2></div><div>{[['Do I need an account to order?', 'You can browse freely. Sign in or create a customer account to place an order and keep your purchases private.'], ['Can I pick up my order?', 'Yes. Select Pickup at checkout, or choose Dine-in or Delivery and provide the requested details.'], ['How can I follow my order?', 'Keep the order number provided after checkout and enter it on the Track Order page.']].map(([q, a]) => <details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></section>
    <section className="story-outro" data-reveal><p className="story-kicker">{t("YOUR NEXT COFFEE MOMENT")}</p><h2>{t("Shall we make it a coffee?")}</h2><Link to="/menu" className="coffee-primary">{t("Browse the menu ↗")}</Link><p className="story-photo-note">{t("Coffee photography is illustrative, not a representation of our premises or team.")}</p></section>
  </article>;
}
function StoryImage({
  src,
  alt,
  eager = false
}) {
  const {
    t,
    locale,
    language
  } = useTranslation();
  const [failed, setFailed] = useState(false);
  return failed ? <div className="story-image-fallback" role="img" aria-label={alt}><span aria-hidden="true">☕</span></div> : <img src={src} alt={alt} width={1200} height={900} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" onError={() => setFailed(true)} />;
}
