import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ProductCard';
import LoadingGrid from '../components/LoadingGrid';
import { CURATED_CATEGORIES, formatPrice, getCategoryLabel } from '../utils/formatters';

const ShopPage = () => {
  const { products, loading, error, retryLoad } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get('category') || 'all';
  const urlQuery = searchParams.get('q') || '';
  const [searchTerm, setSearchTerm] = useState(urlQuery);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    setSearchTerm(urlQuery);
  }, [urlQuery]);

  const catalogMaxPrice = useMemo(() => {
    if (products.length === 0) return 3000;
    return Math.ceil(Math.max(...products.map((item) => item.price)) / 50) * 50;
  }, [products]);

  const [maxPrice, setMaxPrice] = useState(null);
  const activeMaxPrice = maxPrice ?? catalogMaxPrice;

  const setCategory = (slug) => {
    if (slug === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ category: slug });
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSortBy('featured');
    setMaxPrice(null);
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const matches = products.filter((product) => {
      const categoryMatch =
        selectedCategory === 'all' || product.category === selectedCategory;
      const priceMatch = product.price <= activeMaxPrice;
      const searchMatch =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        getCategoryLabel(product.category).toLowerCase().includes(query);

      return categoryMatch && priceMatch && searchMatch;
    });

    const sorted = [...matches];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating-desc') sorted.sort((a, b) => b.rating - a.rating);
    if (sortBy === 'title-asc') sorted.sort((a, b) => a.title.localeCompare(b.title));

    return sorted;
  }, [products, selectedCategory, searchTerm, sortBy, activeMaxPrice]);

  return (
    <div className="container">
      <div className="page-intro">
        <div>
          <div className="eyebrow" style={{ marginBottom: '0.45rem' }}>
            Collection Archive
          </div>
          <h1 className="section-heading">
            {selectedCategory === 'all' ? 'All Objects' : getCategoryLabel(selectedCategory)}
          </h1>
        </div>
        <span className="eyebrow tabular">
          {loading
            ? 'Loading...'
            : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'piece' : 'pieces'}`}
        </span>
      </div>

      {/* Category tabs + Search / Price / Sort controls */}
      <div className="shop-controls">
        <div className="category-tabs" role="tablist" aria-label="Filter by category">
          {CURATED_CATEGORIES.map((category) => (
            <button
              key={category.slug}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category.slug}
              className={`tab-btn ${selectedCategory === category.slug ? 'active' : ''}`}
              onClick={() => setCategory(category.slug)}
            >
              {category.label}
            </button>
          ))}
        </div>

        <div className="filter-toolbar">
          <div className="search-field">
            <Search size={15} strokeWidth={1.5} color="var(--ink-subtle)" />
            <label htmlFor="shop-search" className="sr-only">
              Search products
            </label>
            <input
              id="shop-search"
              type="search"
              placeholder="Search title, brand, or material..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchTerm('')}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="filter-group">
            <label className="price-filter">
              <span>Max price</span>
              <input
                type="range"
                min={20}
                max={catalogMaxPrice}
                step={10}
                value={Math.min(activeMaxPrice, catalogMaxPrice)}
                onChange={(event) => setMaxPrice(Number(event.target.value))}
              />
              <strong className="tabular" style={{ color: 'var(--ink)', fontWeight: 500 }}>
                {formatPrice(Math.min(activeMaxPrice, catalogMaxPrice))}
              </strong>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="sr-only">Sort products</span>
              <select
                className="sort-select"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="featured">Sort: Curated Order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Highest Rated</option>
                <option value="title-asc">Name: A to Z</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Results Grid / Loading / Error / Empty States */}
      {loading ? (
        <LoadingGrid count={8} />
      ) : error ? (
        <div className="state-panel">
          <h3>Unable to load collection</h3>
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={retryLoad}>
            Try Again
          </button>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="state-panel">
          <h3>No matching objects found</h3>
          <p>Try widening your search query, increasing the maximum price, or browsing all categories.</p>
          <button type="button" className="btn btn-outline" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ShopPage;
