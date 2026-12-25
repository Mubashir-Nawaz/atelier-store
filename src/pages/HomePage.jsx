import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ProductCard';
import LoadingGrid from '../components/LoadingGrid';
import FeaturedShowcase from '../components/FeaturedShowcase';
import { CURATED_CATEGORIES } from '../utils/formatters';

const HomePage = () => {
  const { products, loading, error, retryLoad } = useProducts();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [featuredIndex, setFeaturedIndex] = useState(0);

  // One signature piece per department for the hero liquid showcase, opening on Chanel Coco Noir
  const featuredSlides = useMemo(() => {
    if (products.length === 0) return [];
    const primary =
      products.find((item) => item.category === 'fragrances' && item.id === 7) ||
      products.find((item) => item.category === 'fragrances') ||
      products[0];
    const picked = [primary];
    const seenCategories = new Set([primary.category]);
    const preferredOrder = ['home-decoration', 'womens-bags', 'sunglasses', 'furniture'];

    preferredOrder.forEach((slug) => {
      const candidate = products.find(
        (item) => item.category === slug && !seenCategories.has(item.category),
      );
      if (candidate) {
        picked.push(candidate);
        seenCategories.add(candidate.category);
      }
    });

    return picked;
  }, [products]);

  const safeFeaturedIndex =
    featuredSlides.length > 0 ? featuredIndex % featuredSlides.length : 0;
  const heroProduct = featuredSlides[safeFeaturedIndex] || products[0];

  const featuredProducts = products.slice(0, 8);

  // Scroll-reveal: sections fade up as they enter the viewport
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => e.isIntersecting && e.target.classList.add('visible')),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [products]);
  const railCategories = CURATED_CATEGORIES.filter((cat) => cat.slug !== 'all');

  const handleSubscribe = (event) => {
    event.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes('@') || !cleaned.includes('.')) {
      setStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }
    setStatus({
      type: 'success',
      message: `Thank you. Seasonal notes will be sent to ${cleaned}.`,
    });
    setEmail('');
  };

  return (
    <>
      {/* Asymmetric Editorial Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="hero-eyebrow">
              <span className="hero-eyebrow-rule" aria-hidden="true" />
              <span>Autumn / Winter Edition</span>
            </span>

            <h1 className="hero-title">
              Everyday objects, <em>quietly</em> elevated.
            </h1>

            <p className="hero-lead">
              Fragrance, skincare, home, eyewear &amp; carry — thoughtfully selected for calm,
              lasting everyday living.
            </p>

            <div className="hero-actions">
              <Link to="/shop" className="btn btn-primary hero-cta-primary">
                <span>Explore Collection</span>
                <ArrowRight size={14} strokeWidth={1.6} />
              </Link>
              <Link
                to={heroProduct ? `/product/${heroProduct.id}` : '/shop'}
                className="btn-text hero-cta-secondary"
              >
                <span>View Featured Piece</span>
                <ArrowRight size={14} strokeWidth={1.6} />
              </Link>
            </div>

            <div className="hero-footnote">
              <span>Small-batch curation</span>
              <span className="hero-footnote-dot" aria-hidden="true" />
              <span>Free shipping over $120</span>
              <span className="hero-footnote-dot" aria-hidden="true" />
              <span>30-day returns</span>
            </div>
          </div>

          <FeaturedShowcase
            slides={featuredSlides}
            loading={loading}
            activeIndex={safeFeaturedIndex}
            onChangeIndex={setFeaturedIndex}
          />
        </div>
      </section>

      {/* Hairline Category Rail */}
      <section aria-label="Shop by department">
        <div className="category-rail">
          {railCategories.map((category, index) => (
            <Link
              key={category.slug}
              to={`/shop?category=${category.slug}`}
              className="category-tile"
            >
              <span className="category-index tabular">0{index + 1}</span>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span className="category-name">{category.label}</span>
                <ArrowRight size={15} strokeWidth={1.4} />
              </div>
            </Link>
          ))}
        </div>
      </section>


      {/* Infinite category scroller */}
      <div className="marquee" aria-label="Departments">
        <div className="marquee-track">
          {[...railCategories, ...railCategories, ...railCategories, ...railCategories].map(
            (category, index) => (
              <Link
                key={`${category.slug}-${index}`}
                to={`/shop?category=${category.slug}`}
                className="marquee-item"
              >
                {category.label} <span>✦</span>
              </Link>
            )
          )}
        </div>
      </div>

      {/* Selected Arrivals */}
      <section className="home-section reveal">
        <div className="container">
          <div className="section-header-row">
            <div>
              <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>
                Curated Selection
              </div>
              <h2 className="section-heading">Selected Arrivals</h2>
            </div>
            <Link to="/shop" className="btn-text">
              View All ({products.length || 28}) <ArrowRight size={14} strokeWidth={1.6} />
            </Link>
          </div>

          {loading ? (
            <LoadingGrid count={8} />
          ) : error ? (
            <div className="state-panel">
              <h3>Catalog temporarily unavailable</h3>
              <p>{error}</p>
              <button type="button" className="btn btn-primary" onClick={retryLoad}>
                Retry Loading
              </button>
            </div>
          ) : (
            <div className="product-grid featured-grid">
              {featuredProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="featured-card-slot"
                  style={{ '--card-index': index }}
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Editorial Story Band */}
      <section className="story-band reveal">
        <div className="container story-grid">
          <div>
            <div className="eyebrow" style={{ marginBottom: '0.6rem' }}>
              Our Point of View
            </div>
            <h2 className="section-heading">Fewer things, chosen with care.</h2>
          </div>

          <div>
            <p style={{ color: 'var(--ink-muted)', maxWidth: '58ch', lineHeight: 1.75 }}>
              Instead of chasing rapid seasonal clutter, Atelier brings together objects that age
              gracefully on a shelf, in a room, or on the move. Each piece is selected for honest
              materials, calm proportion, and lasting everyday utility.
            </p>
            <div className="story-list">
              <div className="story-metric">
                <strong className="tabular">{products.length || 28}</strong>
                <span>Curated seasonal pieces</span>
              </div>
              <div className="story-metric">
                <strong className="tabular">6</strong>
                <span>Focused departments</span>
              </div>
              <div className="story-metric">
                <strong>30 Days</strong>
                <span>Unhurried return window</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Controlled Newsletter Form */}
      <section className="container newsletter-band">
        <div>
          <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>
            Private Dispatch
          </div>
          <h2 className="section-heading">Receive seasonal notes and early access.</h2>
        </div>

        <form className="newsletter-form" onSubmit={handleSubscribe} noValidate>
          <div className="newsletter-row">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (status.message) setStatus({ type: '', message: '' });
              }}
            />
            <button type="submit">Subscribe</button>
          </div>
          {status.message ? (
            <p className={status.type === 'error' ? 'form-error' : 'form-success'}>
              {status.message}
            </p>
          ) : (
            <p className="form-hint">One quiet letter a month. Unsubscribe whenever you wish.</p>
          )}
        </form>
      </section>
    </>
  );
};

export default HomePage;
