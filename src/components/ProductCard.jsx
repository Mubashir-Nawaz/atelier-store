import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import ProductImage from './ProductImage';
import { formatPrice, getCategoryLabel } from '../utils/formatters';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { id, title, price, category, stock, thumbnail, images } = product;

  const handleQuickAdd = (event) => {
    event.preventDefault();
    addToCart(product, 1, false);
  };

  return (
    <article className="product-card">
      <div className="product-media">
        <Link to={`/product/${id}`} aria-label={`View details for ${title}`} style={{ display: 'block', width: '100%', height: '100%' }}>
          <ProductImage
            src={thumbnail || images?.[0]}
            fallbackSrc={product.fallbackThumbnail}
            category={category}
            alt={title}
            loading="lazy"
          />
        </Link>
        <button
          type="button"
          className="quick-add-btn"
          onClick={handleQuickAdd}
          disabled={stock === 0}
        >
          {stock === 0 ? 'Sold Out' : '+ Add to Bag'}
        </button>
      </div>

      <div className="product-meta">
        <div className="product-info">
          <div className="product-cat">{getCategoryLabel(category)}</div>
          <Link to={`/product/${id}`} className="product-title">
            {title}
          </Link>
        </div>
        <span className="product-price tabular">{formatPrice(price)}</span>
      </div>
    </article>
  );
};

export default ProductCard;
