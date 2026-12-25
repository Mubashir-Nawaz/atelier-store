import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Minus, Plus, Star } from 'lucide-react';
import { fetchProductById } from '../api/productsApi';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { formatPrice, getCategoryLabel, getOriginalPrice } from '../utils/formatters';
import { getProductGallery } from '../utils/editorialImages';
import ProductImage from '../components/ProductImage';

const ProductDetailPage = () => {
  const { id } = useParams();
  const { products } = useProducts();
  const { addToCart } = useCart();

  const cachedProduct = products.find((item) => String(item.id) === String(id)) || null;

  const [product, setProduct] = useState(cachedProduct);
  const [loading, setLoading] = useState(!cachedProduct);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setActiveImage(0);
    setQuantity(1);

    if (cachedProduct) {
      setProduct(cachedProduct);
      setLoading(false);
      setError('');
      return undefined;
    }

    const controller = new AbortController();
    const loadDetail = async () => {
      setLoading(true);
      setError('');
      try {
        const fetched = await fetchProductById(id, controller.signal);
        setProduct(fetched);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load this product.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadDetail();
    return () => controller.abort();
  }, [id, cachedProduct]);

  if (loading) {
    return (
      <div className="container" style={{ paddingBlock: '3rem' }}>
        <div className="detail-grid">
          <div className="skeleton-box" style={{ aspectRatio: '4 / 4.4' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="skeleton-box" style={{ height: '14px', width: '28%' }} />
            <div className="skeleton-box" style={{ height: '44px', width: '80%' }} />
            <div className="skeleton-box" style={{ height: '24px', width: '32%' }} />
            <div className="skeleton-box" style={{ height: '90px', width: '100%' }} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ paddingBlock: '4rem' }}>
        <div className="state-panel">
          <h3>Piece not found</h3>
          <p>{error || 'This item is no longer part of the collection.'}</p>
          <Link to="/shop" className="btn btn-primary">
            Return to Shop
          </Link>
        </div>
      </div>
    );
  }

  const gallery = getProductGallery(product);
  const originalPrice = getOriginalPrice(product.price, product.discountPercentage);
  const related = products
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 4);

  const handleAdd = () => {
    addToCart(product, quantity, true);
  };

  return (
    <div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to={`/shop?category=${product.category}`}>
          {getCategoryLabel(product.category)}
        </Link>
        <span>/</span>
        <span style={{ color: 'var(--ink)' }}>{product.title}</span>
      </nav>

      <div className="detail-grid">
        <div className="detail-gallery">
          <div className="detail-main-image">
            <ProductImage
              src={gallery[activeImage] || gallery[0]}
              fallbackSrc={product.fallbackThumbnail}
              category={product.category}
              alt={product.title}
            />
          </div>
          {gallery.length > 1 && (
            <div className="thumb-row">
              {gallery.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  className={`thumb-btn ${idx === activeImage ? 'active' : ''}`}
                  aria-label={`View image ${idx + 1} of ${product.title}`}
                  onClick={() => setActiveImage(idx)}
                >
                  <ProductImage
                    src={url}
                    fallbackSrc={product.fallbackThumbnail}
                    category={product.category}
                    alt=""
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-copy">
          <div className="eyebrow">
            {product.brand} &mdash; {getCategoryLabel(product.category)}
          </div>
          <h1 className="detail-title">{product.title}</h1>

          <div className="detail-price-row">
            <span className="tabular" style={{ fontWeight: 500 }}>
              {formatPrice(product.price)}
            </span>
            {originalPrice && (
              <span className="price-compare tabular">{formatPrice(originalPrice)}</span>
            )}
            <span className="rating-inline tabular">
              <Star size={14} fill="currentColor" strokeWidth={1.2} />
              {product.rating.toFixed(1)}
              <span>
                ({product.reviews.length} {product.reviews.length === 1 ? 'review' : 'reviews'})
              </span>
            </span>
          </div>

          <p className="detail-desc">{product.description}</p>

          <div className="detail-buy-row">
            <div className="qty-stepper" aria-label="Quantity selector">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Minus size={14} />
              </button>
              <span className="tabular">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
              >
                <Plus size={14} />
              </button>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleAdd}
              disabled={product.stock === 0}
            >
              {product.stock === 0
                ? 'Out of Stock'
                : `Add to Bag — ${formatPrice(product.price * quantity)}`}
            </button>
          </div>

          <div className="spec-list">
            <div className="spec-row">
              <span>Availability</span>
              <span className="tabular">
                {product.availabilityStatus} ({product.stock} left)
              </span>
            </div>
            <div className="spec-row">
              <span>Reference</span>
              <span className="tabular">{product.sku}</span>
            </div>
            <div className="spec-row">
              <span>Shipping</span>
              <span>{product.shippingInformation}</span>
            </div>
            <div className="spec-row">
              <span>Returns</span>
              <span>{product.returnPolicy}</span>
            </div>
            <div className="spec-row">
              <span>Guarantee</span>
              <span>{product.warrantyInformation}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      {product.reviews.length > 0 && (
        <section className="reviews-section">
          <div className="eyebrow" style={{ marginBottom: '0.45rem' }}>
            Customer Impressions
          </div>
          <h2 className="section-heading">Reviews ({product.reviews.length})</h2>
          <div className="reviews-grid">
            {product.reviews.map((review, index) => (
              <article key={`${review.reviewerEmail || review.reviewerName}-${index}`} className="review-entry">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '13.5px', fontWeight: 500 }}>
                    {review.reviewerName}
                  </strong>
                  <span className="rating-inline tabular">
                    <Star size={12} fill="currentColor" strokeWidth={1.2} />
                    {review.rating}
                  </span>
                </div>
                <p>&ldquo;{review.comment}&rdquo;</p>
                <span className="eyebrow" style={{ fontSize: '10.5px' }}>
                  {new Date(review.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Related Objects */}
      {related.length > 0 && (
        <section className="home-section">
          <div className="section-header-row">
            <h2 className="section-heading">From the same department</h2>
            <Link to={`/shop?category=${product.category}`} className="btn-text">
              View Department
            </Link>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailPage;
