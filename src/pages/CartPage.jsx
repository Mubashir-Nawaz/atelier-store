import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice, getCategoryLabel } from '../utils/formatters';
import ProductImage from '../components/ProductImage';

const CartPage = () => {
  const {
    items,
    summary,
    promoCode,
    promoError,
    updateQuantity,
    removeFromCart,
    applyPromoCode,
    removePromoCode,
  } = useCart();

  const [codeInput, setCodeInput] = useState('');

  const handlePromoSubmit = (event) => {
    event.preventDefault();
    if (applyPromoCode(codeInput)) {
      setCodeInput('');
    }
  };

  if (items.length === 0) {
    return (
      <div className="container" style={{ paddingBlock: '5rem' }}>
        <div className="state-panel">
          <h3>Your shopping bag is empty.</h3>
          <p>Browse our curated fragrance, skincare, home, and carry collections to add pieces.</p>
          <Link to="/shop" className="btn btn-primary">
            Explore Collection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-intro">
        <div>
          <div className="eyebrow" style={{ marginBottom: '0.45rem' }}>
            Review Selection
          </div>
          <h1 className="section-heading">Shopping Bag</h1>
        </div>
        <span className="eyebrow tabular">
          {summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}
        </span>
      </div>

      <div className="split-page-grid">
        <div>
          <div className="cart-table-head">
            <span>Object</span>
            <span>Quantity</span>
            <span style={{ textAlign: 'right' }}>Total</span>
          </div>

          {items.map((item) => (
            <div key={item.id} className="cart-row">
              <div className="cart-product-cell">
                <Link to={`/product/${item.id}`} className="cart-thumb">
                  <ProductImage
                    src={item.thumbnail}
                    fallbackSrc={item.fallbackThumbnail || `${import.meta.env.BASE_URL || '/'}images/products/${item.id}.webp`}
                    category={item.category}
                    alt={item.title}
                  />
                </Link>
                <div style={{ minWidth: 0 }}>
                  <div className="product-cat">{getCategoryLabel(item.category)}</div>
                  <Link to={`/product/${item.id}`} className="product-title">
                    {item.title}
                  </Link>
                  <div className="tabular" style={{ fontSize: '13px', color: 'var(--ink-muted)', marginTop: '0.25rem' }}>
                    {formatPrice(item.price)} each
                  </div>
                  <button
                    type="button"
                    className="remove-link"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div className="cart-qty-cell">
                <div className="qty-stepper">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.title}`}
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  >
                    <Minus size={13} />
                  </button>
                  <span className="tabular">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.title}`}
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>

              <div className="cart-total-cell tabular" style={{ textAlign: 'right', fontWeight: 500, fontSize: '14.5px' }}>
                {formatPrice(item.price * item.quantity)}
              </div>
            </div>
          ))}
        </div>

        <aside className="summary-panel">
          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Subtotal</span>
            <span className="tabular">{formatPrice(summary.subtotal)}</span>
          </div>

          {summary.discount > 0 && (
            <div className="summary-row" style={{ color: 'var(--success)' }}>
              <span>
                Code {promoCode} ({Math.round(summary.discountRate * 100)}%)
              </span>
              <span className="tabular">&minus;{formatPrice(summary.discount)}</span>
            </div>
          )}

          <div className="summary-row">
            <span>Shipping</span>
            <span className="tabular">
              {summary.shipping === 0 ? 'Complimentary' : formatPrice(summary.shipping)}
            </span>
          </div>

          <div className="summary-row total">
            <span>Total</span>
            <span className="tabular">{formatPrice(summary.total)}</span>
          </div>

          {promoCode ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px' }}>
              <span style={{ color: 'var(--success)' }}>Code {promoCode} applied.</span>
              <button type="button" className="remove-link" style={{ marginTop: 0 }} onClick={removePromoCode}>
                Remove
              </button>
            </div>
          ) : (
            <form className="promo-form" onSubmit={handlePromoSubmit}>
              <label htmlFor="promo-code" className="sr-only">
                Promo code
              </label>
              <input
                id="promo-code"
                type="text"
                placeholder="Promo code (ATELIER10)"
                value={codeInput}
                onChange={(event) => setCodeInput(event.target.value)}
              />
              <button type="submit">Apply</button>
            </form>
          )}
          {promoError && <p className="form-error">{promoError}</p>}

          <Link to="/checkout" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
            Proceed to Checkout
          </Link>
          <Link to="/shop" className="btn btn-outline">
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
};

export default CartPage;
