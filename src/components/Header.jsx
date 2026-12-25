import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductContext';
import { formatPrice, getCategoryLabel } from '../utils/formatters';
import ProductImage from './ProductImage';

const BANNER_STORAGE_KEY = 'atelier_banner_dismissed';

const readBannerVisible = () => {
  try {
    return window.sessionStorage.getItem(BANNER_STORAGE_KEY) !== '1';
  } catch {
    return true;
  }
};

const Header = () => {
  const { summary, setIsDrawerOpen } = useCart();
  const { products } = useProducts();
  const navigate = useNavigate();
  const location = useLocation();

  const [bannerVisible, setBannerVisible] = useState(readBannerVisible);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  const activeCategory = new URLSearchParams(location.search).get('category') || '';
  const isHomeRoute = location.pathname === '/';
  const isShopRoute = location.pathname === '/shop';
  const isFragranceActive = isShopRoute && activeCategory === 'fragrances';
  const isHomeDecorActive = isShopRoute && activeCategory === 'home-decoration';
  const isAllShopActive = isShopRoute && !isFragranceActive && !isHomeDecorActive;

  const dismissBanner = () => {
    setBannerVisible(false);
    try {
      window.sessionStorage.setItem(BANNER_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  };

  const closeMenu = () => setMenuOpen(false);
  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery('');
  };

  useEffect(() => {
    if (!searchOpen) return undefined;
    searchInputRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeSearch();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.brand.toLowerCase().includes(q) ||
          getCategoryLabel(item.category).toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [products, searchQuery]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const q = searchQuery.trim();
    closeSearch();
    if (q) {
      navigate(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/shop');
    }
  };

  return (
    <>
      {bannerVisible && (
        <div className="announcement" role="region" aria-label="Store promotion">
          <p className="announcement-text">
            Complimentary shipping on orders above $120 &mdash; Use code ATELIER10 for 10% off
          </p>
          <button
            type="button"
            className="announcement-close"
            aria-label="Dismiss announcement"
            onClick={dismissBanner}
          >
            <X size={14} strokeWidth={1.6} />
          </button>
        </div>
      )}

      <header className="site-header">
        <div className="container header-inner">
          <nav className="header-nav" aria-label="Primary">
            <Link to="/" className={`nav-link ${isHomeRoute ? 'active' : ''}`}>
              Journal
            </Link>
            <Link to="/shop" className={`nav-link ${isAllShopActive ? 'active' : ''}`}>
              Shop
            </Link>
            <Link
              to="/shop?category=fragrances"
              className={`nav-link ${isFragranceActive ? 'active' : ''}`}
            >
              Fragrance
            </Link>
            <Link
              to="/shop?category=home-decoration"
              className={`nav-link ${isHomeDecorActive ? 'active' : ''}`}
            >
              Home
            </Link>
          </nav>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuOpen((open) => !open);
              setSearchOpen(false);
            }}
          >
            {menuOpen ? <X size={19} strokeWidth={1.5} /> : <Menu size={19} strokeWidth={1.5} />}
          </button>

          <Link
            to="/"
            className="brand-mark"
            onClick={() => {
              closeMenu();
              closeSearch();
            }}
          >
            Atelier
          </Link>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label={searchOpen ? 'Close search' : 'Search collection'}
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen((open) => !open);
                setMenuOpen(false);
              }}
            >
              {searchOpen ? <X size={17} strokeWidth={1.5} /> : <Search size={17} strokeWidth={1.5} />}
              <span className="sr-only">Search</span>
            </button>
            <button
              type="button"
              className="icon-btn tabular"
              aria-label={`Open shopping bag with ${summary.itemCount} ${summary.itemCount === 1 ? 'item' : 'items'}`}
              onClick={() => {
                closeSearch();
                setIsDrawerOpen(true);
              }}
            >
              <ShoppingBag size={17} strokeWidth={1.5} />
              <span>Bag ({summary.itemCount})</span>
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="search-panel" role="search" aria-label="Search store">
            <div className="container search-panel-inner">
              <form className="header-search-form" onSubmit={handleSearchSubmit}>
                <Search size={16} strokeWidth={1.5} color="var(--ink-subtle)" />
                <input
                  ref={searchInputRef}
                  type="search"
                  placeholder="Search fragrance, skincare, home objects, bags..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
                <button type="submit" className="btn-text search-submit-btn">
                  Search
                </button>
              </form>

              {searchQuery.trim() && (
                <div className="header-search-results">
                  {searchMatches.length === 0 ? (
                    <p className="search-empty-note">
                      No objects match &ldquo;{searchQuery.trim()}&rdquo;.
                    </p>
                  ) : (
                    searchMatches.map((item) => (
                      <Link
                        key={item.id}
                        to={`/product/${item.id}`}
                        className="search-result-item"
                        onClick={closeSearch}
                      >
                        <div className="search-result-thumb">
                          <ProductImage
                            src={item.thumbnail}
                            fallbackSrc={item.fallbackThumbnail}
                            category={item.category}
                            alt={item.title}
                          />
                        </div>
                        <div className="search-result-meta">
                          <span className="product-cat">{getCategoryLabel(item.category)}</span>
                          <span className="search-result-title">{item.title}</span>
                        </div>
                        <span className="tabular search-result-price">
                          {formatPrice(item.price)}
                        </span>
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {menuOpen && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            <Link to="/" onClick={closeMenu}>
              Journal
            </Link>
            <Link to="/shop" onClick={closeMenu}>
              All Objects
            </Link>
            <Link to="/shop?category=fragrances" onClick={closeMenu}>
              Fragrance
            </Link>
            <Link to="/shop?category=skin-care" onClick={closeMenu}>
              Skin Care
            </Link>
            <Link to="/shop?category=home-decoration" onClick={closeMenu}>
              Home Objects
            </Link>
            <Link to="/shop?category=womens-bags" onClick={closeMenu}>
              Carry
            </Link>
            <Link to="/shop?category=sunglasses" onClick={closeMenu}>
              Eyewear
            </Link>
            <Link to="/shop?category=furniture" onClick={closeMenu}>
              Living
            </Link>
            <Link to="/cart" onClick={closeMenu}>
              Shopping Bag ({summary.itemCount})
            </Link>
          </nav>
        )}
      </header>
    </>
  );
};

export default Header;
