import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ProductCard';
import LoadingGrid from '../components/LoadingGrid';
import { CURATED_CATEGORIES, formatPrice } from '../utils/formatters';
import { getEditorialImage } from '../utils/editorialImages';
import ProductImage from '../components/ProductImage';

const HomePage = () => {
  const { products, loading, error, retryLoad } = useProducts();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });

  const heroProduct =
    products.find((item) => item.category === 'fragrances' && item.id === 7) ||
    products.find((item) => item.category === 'fragrances') ||
    products[0];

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
            <span className="eyebrow">Autumn / Winter Edition</span>
            <h1 className="hero-title">Everyday objects, quietly elevated.</h1>
            <p className="hero-lead">Fragrance, skincare, home &amp; carry — chosen slowly.</p>
            <div className="hero-actions">
              <Link to="/shop" className="btn btn-primary">
                Explore Collection
              </Link>
              <Link to={heroProduct ? `/product/${heroProduct.id}` : '/shop'} className="btn-text">
                View Featured Piece <ArrowRight size={14} strokeWidth={1.6} />
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-stage">
              <ProductImage
                src={
                  heroProduct?.images?.[0] ||
                  heroProduct?.thumbnail ||
                  getEditorialImage('fragrances')
                }
                fallbackSrc={heroProduct?.fallbackThumbnail}
                category={heroProduct?.category || 'fragrances'}
                alt={heroProduct ? heroProduct.title : 'Atelier signature fragrance'}
              />
            </div>
            {heroProduct && (
              <div className="hero-caption">
                <div>
                  <div className="eyebrow">Featured Edit</div>
                  <Link to={`/product/${heroProduct.id}`} className="hero-caption-title">
                    {heroProduct.title}
                  </Link>
                </div>
                <span className="tabular" style={{ fontWeight: 500 }}>
                  {formatPrice(heroProduct.price)}
                </span>
              </div>
            )}
          </div>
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
            <div className="product-grid">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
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
