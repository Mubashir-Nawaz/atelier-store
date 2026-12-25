import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice, getCategoryLabel } from '../utils/formatters';
import ProductImage from './ProductImage';

const CartDrawer = () => {
  const { items, summary, isDrawerOpen, setIsDrawerOpen, updateQuantity, removeFromCart } =
    useCart();

  useEffect(() => {
    if (!isDrawerOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIsDrawerOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isDrawerOpen, setIsDrawerOpen]);

  if (!isDrawerOpen) return null;

  const progress = Math.min(
    100,
    ((summary.freeShippingThreshold - summary.remainingForFreeShipping) /
      summary.freeShippingThreshold) *
      100,
  );

  return (
    <>
      <div className="drawer-backdrop" onClick={() => setIsDrawerOpen(false)} aria-hidden="true" />
      <aside className="drawer-panel" role="dialog" aria-modal="true" aria-label="Shopping bag">
        <div className="drawer-head">
          <h2>Shopping Bag ({summary.itemCount})</h2>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close shopping bag"
            onClick={() => setIsDrawerOpen(false)}
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>

        <div className="drawer-shipping-bar">
          {summary.remainingForFreeShipping === 0 && summary.subtotal > 0 ? (
            <span>Your order qualifies for complimentary shipping.</span>
          ) : (
            <span>
              Add <strong className="tabular">{formatPrice(summary.remainingForFreeShipping)}</strong>{' '}
              more for complimentary shipping.
            </span>
          )}
          <div className="shipping-track">
            <div className="shipping-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="state-panel" style={{ border: 0, paddingBlock: '3rem' }}>
              <h3>Your bag is empty.</h3>
              <p>Explore fragrance, skincare, and objects for everyday living.</p>
              <Link
                to="/shop"
                className="btn btn-primary"
                onClick={() => setIsDrawerOpen(false)}
              >
                Browse Collection
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="drawer-item">
                <Link
                  to={`/product/${item.id}`}
                  className="drawer-item-img"
                  onClick={() => setIsDrawerOpen(false)}
                >
                  <ProductImage
                    src={item.thumbnail}
                    fallbackSrc={item.fallbackThumbnail || `${import.meta.env.BASE_URL || '/'}images/products/${item.id}.webp`}
                    category={item.category}
                    alt={item.title}
                  />
                </Link>
                <div>
                  <div className="product-cat">{getCategoryLabel(item.category)}</div>
                  <Link
                    to={`/product/${item.id}`}
                    className="drawer-item-title"
                    onClick={() => setIsDrawerOpen(false)}
                  >
                    {item.title}
                  </Link>
                  <div className="drawer-item-controls">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.title}`}
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus size={12} />
                      </button>
                      <span className="tabular">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.title}`}
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <span className="tabular" style={{ fontSize: '13.5px', fontWeight: 500 }}>
                      {formatPrice(item.price * item.quantity)}
                    </span>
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
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-foot">
            <div className="summary-row">
              <span>Subtotal</span>
              <span className="tabular">{formatPrice(summary.subtotal)}</span>
            </div>
            {summary.discount > 0 && (
              <div className="summary-row" style={{ color: 'var(--success)' }}>
                <span>Discount</span>
                <span className="tabular">&minus;{formatPrice(summary.discount)}</span>
              </div>
            )}
            <div className="summary-row total">
              <span>Estimated Total</span>
              <span className="tabular">{formatPrice(summary.total)}</span>
            </div>
            <Link
              to="/checkout"
              className="btn btn-primary"
              onClick={() => setIsDrawerOpen(false)}
            >
              Proceed to Checkout
            </Link>
            <Link
              to="/cart"
              className="btn btn-outline"
              onClick={() => setIsDrawerOpen(false)}
            >
              View Full Bag
            </Link>
          </div>
        )}
      </aside>
    </>
  );
};

export default CartDrawer;
