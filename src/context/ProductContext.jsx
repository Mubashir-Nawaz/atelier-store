import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchCuratedCatalog } from '../api/productsApi';

const ProductContext = createContext(null);

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadCatalog = async () => {
      setLoading(true);
      setError('');
      try {
        const items = await fetchCuratedCatalog(controller.signal);
        setProducts(items);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to reach the product catalog. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadCatalog();
    return () => controller.abort();
  }, [reloadKey]);

  const retryLoad = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  const value = {
    products,
    loading,
    error,
    retryLoad,
  };

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
};

export const useProducts = () => {
  const ctx = useContext(ProductContext);
  if (!ctx) {
    throw new Error('useProducts must be used inside ProductProvider.');
  }
  return ctx;
};
