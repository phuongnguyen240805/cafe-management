import React from 'react';
import Menu from './Menu';
import { Link } from 'react-router-dom';
import CafeImage from '../../components/common/CafeImage';

const Home = () => {
  return <>
    <section className="coffee-hero ritual-hero" aria-labelledby="coffee-title">
      <div className="coffee-hero-copy">
        <p className="coffee-eyebrow"><span className="ritual-dot" /> THE COFFEE RITUAL</p>
        <h1 id="coffee-title">A little pause.<br /><em>A better cup.</em></h1>
        <p>Good coffee. Something sweet. A moment just for you. Find your favorite and let us take care of the rest.</p>
        <div className="coffee-hero-actions"><a href="#our-menu" className="coffee-primary">Explore the menu <span aria-hidden="true">↗</span></a><Link to="/track" className="coffee-secondary">Track your order</Link></div>
        <div className="coffee-service"><span>Dine in</span><span>Pick up</span><span>Delivery</span></div>
        <p className="ritual-scroll"><span aria-hidden="true">↓</span> A good day starts here</p>
      </div>
      <figure className="ritual-hero-visual">
        <CafeImage src="/images/cafe-hero.webp" alt="Rosetta latte and a golden croissant in warm afternoon sunlight" eager width={1536} height={1024} />
        <figcaption className="ritual-photo-note">A taste of the everyday.</figcaption>
        <div className="ritual-floating-note" aria-hidden="true"><span>THE ART OF SLOWING DOWN</span><strong>One cup at a time.</strong><i>Made for your coffee moment ↗</i></div>
      </figure>
    </section>
    <div className="ritual-divider" data-reveal><span>GOOD COFFEE</span><i>✳</i><span>SMALL PLEASURES</span><i>✳</i><span>YOUR DAILY PAUSE</span></div>
    <section className="ritual-discover" aria-labelledby="discover-heading">
      <div className="ritual-section-heading" data-reveal><div><p className="coffee-eyebrow">A LITTLE INSPIRATION</p><h2 id="discover-heading">Find your kind of moment.</h2></div><Link to="/about" className="coffee-secondary">Get to know Leaxie ↗</Link></div>
      <div className="ritual-moment-grid">
        {[
          ['01', 'For the love of coffee.', 'From the first aroma to the last sip.', '/images/coffee-ritual.jpg', 'Coffee prepared with a glass pour-over brewer', '/menu', 'Explore the menu'],
          ['02', 'A pause worth taking.', 'A familiar favorite. A little time for you.', '/images/coffee-table.jpg', 'Coffee and a quiet moment at a cafe table', '/about', 'Discover our story'],
          ['03', 'Better, together.', 'Make your next catch-up a coffee moment.', '/images/coffee-moment.jpg', 'Cups of coffee shared across a cafe table', '/menu', 'Find something to share'],
        ].map(([number, title, text, src, alt, to, label]) => <Link className="ritual-moment-card" to={to} key={number} data-reveal><div className="ritual-moment-image"><CafeImage src={src} alt={alt} /><span>{number}</span><b aria-hidden="true">↗</b></div><h3>{title}</h3><p>{text}</p><span className="ritual-card-link">{label} <span aria-hidden="true">↗</span></span></Link>)}
      </div>
    </section>
    <div id="our-menu" className="coffee-menu-anchor"><Menu embedded /></div>
    <section className="ritual-invitation" data-reveal><CafeImage src="/images/coffee-table.jpg" alt="Coffee on a sunlit cafe table" /><div><p className="coffee-eyebrow">A MOMENT, YOUR WAY</p><h2>Stay a while.<br /><em>Or take a little joy to go.</em></h2><p>Choose dine-in, pickup or delivery when you order. Your next coffee moment is just a few taps away.</p><Link to="/menu" className="coffee-primary">Make it a coffee <span aria-hidden="true">↗</span></Link></div></section>
    <p className="ritual-image-credit">Cafe imagery is illustrative. See the menu for available products.</p>
  </>;
};

export default Home;
