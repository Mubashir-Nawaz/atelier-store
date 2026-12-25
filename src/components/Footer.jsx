import { Link } from 'react-router-dom';

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">Atelier</div>
            <p style={{ fontSize: '13.5px', color: 'var(--ink-muted)', maxWidth: '34ch' }}>
              A calm, curated store of everyday fragrance, skincare, home objects, and carry goods
              selected for longevity and quiet utility.
            </p>
          </div>

          <div className="footer-col">
            <h4>Collections</h4>
            <div className="footer-links">
              <Link to="/shop?category=fragrances">Fragrance</Link>
              <Link to="/shop?category=skin-care">Skin Care</Link>
              <Link to="/shop?category=home-decoration">Home Objects</Link>
              <Link to="/shop?category=womens-bags">Carry Goods</Link>
              <Link to="/shop?category=sunglasses">Eyewear</Link>
              <Link to="/shop?category=furniture">Living</Link>
            </div>
          </div>

          <div className="footer-col">
            <h4>Store</h4>
            <div className="footer-links">
              <Link to="/shop">Shop All</Link>
              <Link to="/cart">Shopping Bag</Link>
              <Link to="/checkout">Checkout</Link>
            </div>
          </div>

          <div className="footer-col">
            <h4>Client Care</h4>
            <div className="footer-links">
              <Link to="/shop">Shipping &amp; Returns</Link>
              <Link to="/cart">Order Tracking</Link>
              <a href="mailto:care@ateliergoods.com">care@ateliergoods.com</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {year} Atelier Goods. All rights reserved.</span>
          <span>Objects for quiet daily living</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
