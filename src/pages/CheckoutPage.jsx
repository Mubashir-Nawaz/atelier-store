import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatters';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  paymentMethod: 'cod',
  notes: '',
};

const CheckoutPage = () => {
  const { items, summary, clearCart } = useCart();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [order, setOrder] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!form.email.trim() || !form.email.includes('@')) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      nextErrors.phone = 'Enter a contact phone number.';
    }
    if (!form.address.trim()) nextErrors.address = 'Street address is required.';
    if (!form.city.trim()) nextErrors.city = 'City is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    const orderNumber = `ATL-${String(Date.now()).slice(-6)}`;
    setOrder({
      orderNumber,
      customer: form.fullName,
      email: form.email,
      city: form.city,
      paymentMethod: form.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Card Payment',
      itemCount: summary.itemCount,
      total: summary.total,
    });
    clearCart();
  };

  if (order) {
    return (
      <div className="container">
        <div className="confirmation-box">
          <div
            style={{
              width: '48px',
              height: '48px',
              border: '1px solid var(--ink)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Check size={20} strokeWidth={1.5} />
          </div>
          <span className="eyebrow tabular">Order {order.orderNumber}</span>
          <h1>Thank you, {order.customer}.</h1>
          <p style={{ color: 'var(--ink-muted)', maxWidth: '48ch' }}>
            Your order of {order.itemCount}{' '}
            {order.itemCount === 1 ? 'item' : 'items'} totaling{' '}
            <strong className="tabular" style={{ color: 'var(--ink)' }}>
              {formatPrice(order.total)}
            </strong>{' '}
            ({order.paymentMethod}) has been confirmed for {order.city}. A confirmation receipt has
            been sent to {order.email}.
          </p>
          <div style={{ display: 'flex', gap: '0.85rem', paddingTop: '0.75rem' }}>
            <Link to="/shop" className="btn btn-primary">
              Continue Exploring
            </Link>
            <Link to="/" className="btn btn-outline">
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container" style={{ paddingBlock: '5rem' }}>
        <div className="state-panel">
          <h3>Nothing to check out yet.</h3>
          <p>Add one or more items from the collection to complete your order.</p>
          <Link to="/shop" className="btn btn-primary">
            Visit Shop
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
            Final Step
          </div>
          <h1 className="section-heading">Checkout</h1>
        </div>
        <Link to="/cart" className="btn-text">
          Edit Bag
        </Link>
      </div>

      <div className="split-page-grid">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <section className="form-section">
            <h2>Contact Details</h2>
            <div className="field-grid">
              <div className="field full">
                <label htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Ayesha Khan"
                />
                {errors.fullName && <span className="form-error">{errors.fullName}</span>}
              </div>

              <div className="field">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="field">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+92 300 0000000"
                />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>
            </div>
          </section>

          <section className="form-section">
            <h2>Shipping Address</h2>
            <div className="field-grid">
              <div className="field full">
                <label htmlFor="address">Street Address</label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="House 14, Street 6, Block B"
                />
                {errors.address && <span className="form-error">{errors.address}</span>}
              </div>

              <div className="field">
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Islamabad"
                />
                {errors.city && <span className="form-error">{errors.city}</span>}
              </div>

              <div className="field">
                <label htmlFor="postalCode">Postal Code (Optional)</label>
                <input
                  id="postalCode"
                  name="postalCode"
                  type="text"
                  value={form.postalCode}
                  onChange={handleChange}
                  placeholder="44000"
                />
              </div>

              <div className="field full">
                <label htmlFor="notes">Delivery Notes (Optional)</label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={2}
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Gate instructions or preferred delivery window"
                />
              </div>
            </div>
          </section>

          <section className="form-section" style={{ borderBottom: 0, paddingBottom: 0 }}>
            <h2>Payment Method</h2>
            <div className="radio-group">
              <label className={`radio-option ${form.paymentMethod === 'cod' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={form.paymentMethod === 'cod'}
                  onChange={handleChange}
                />
                <span>Cash on Delivery</span>
              </label>

              <label className={`radio-option ${form.paymentMethod === 'card' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={form.paymentMethod === 'card'}
                  onChange={handleChange}
                />
                <span>Card Payment</span>
              </label>
            </div>
          </section>

          <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', minWidth: '240px' }}>
            Place Order &mdash; {formatPrice(summary.total)}
          </button>
        </form>

        <aside className="summary-panel">
          <h2>In Your Bag</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  fontSize: '13.5px',
                  paddingBottom: '0.7rem',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <span style={{ color: 'var(--ink)' }}>
                  {item.title}{' '}
                  <span className="tabular" style={{ color: 'var(--ink-subtle)' }}>
                    &times;{item.quantity}
                  </span>
                </span>
                <span className="tabular">{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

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
          <div className="summary-row">
            <span>Shipping</span>
            <span className="tabular">
              {summary.shipping === 0 ? 'Complimentary' : formatPrice(summary.shipping)}
            </span>
          </div>
          <div className="summary-row total">
            <span>Total Due</span>
            <span className="tabular">{formatPrice(summary.total)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CheckoutPage;
