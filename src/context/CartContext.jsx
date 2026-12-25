import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const STORAGE_KEY = 'atelier_bag_v1';
const PROMO_CODES = {
  ATELIER10: 0.1,
  WELCOME15: 0.15,
};
const FREE_SHIPPING_THRESHOLD = 120;
const FLAT_SHIPPING_FEE = 12;

const CartContext = createContext(null);

const readInitialCart = () => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(readInitialCart);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [items]);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current);
    }
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const addToCart = useCallback(
    (product, quantity = 1, openDrawer = false) => {
      if (!product) return;
      setItems((prev) => {
        const existing = prev.find((entry) => entry.id === product.id);
        if (existing) {
          return prev.map((entry) =>
            entry.id === product.id
              ? { ...entry, quantity: Math.min(entry.quantity + quantity, product.stock || 99) }
              : entry,
          );
        }
        return [
          ...prev,
          {
            id: product.id,
            title: product.title,
            price: product.price,
            category: product.category,
            brand: product.brand,
            thumbnail: product.thumbnail,
            fallbackThumbnail: product.fallbackThumbnail,
            stock: product.stock || 99,
            quantity,
          },
        ];
      });
      showToast(`Added "${product.title}" to your bag.`);
      if (openDrawer) setIsDrawerOpen(true);
    },
    [showToast],
  );

  const updateQuantity = useCallback((id, nextQuantity) => {
    setItems((prev) => {
      if (nextQuantity <= 0) {
        return prev.filter((entry) => entry.id !== id);
      }
      return prev.map((entry) =>
        entry.id === id
          ? { ...entry, quantity: Math.min(nextQuantity, entry.stock || 99) }
          : entry,
      );
    });
  }, []);

  const removeFromCart = useCallback(
    (id) => {
      setItems((prev) => {
        const target = prev.find((entry) => entry.id === id);
        if (target) showToast(`Removed "${target.title}" from your bag.`);
        return prev.filter((entry) => entry.id !== id);
      });
    },
    [showToast],
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setPromoCode('');
    setPromoError('');
  }, []);

  const applyPromoCode = useCallback((rawCode) => {
    const cleaned = String(rawCode || '').trim().toUpperCase();
    if (!cleaned) {
      setPromoError('Enter a code such as ATELIER10.');
      return false;
    }
    if (!PROMO_CODES[cleaned]) {
      setPromoError('That code is not recognized. Try ATELIER10 or WELCOME15.');
      return false;
    }
    setPromoCode(cleaned);
    setPromoError('');
    return true;
  }, []);

  const removePromoCode = useCallback(() => {
    setPromoCode('');
    setPromoError('');
  }, []);

  const summary = useMemo(() => {
    const itemCount = items.reduce((total, entry) => total + entry.quantity, 0);
    const subtotal = items.reduce((total, entry) => total + entry.price * entry.quantity, 0);
    const discountRate = promoCode ? PROMO_CODES[promoCode] || 0 : 0;
    const discount = Number((subtotal * discountRate).toFixed(2));
    const afterDiscount = subtotal - discount;
    const shipping =
      afterDiscount === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    const total = Number((afterDiscount + shipping).toFixed(2));
    const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);

    return {
      itemCount,
      subtotal: Number(subtotal.toFixed(2)),
      discount,
      discountRate,
      shipping,
      total,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      remainingForFreeShipping: Number(remainingForFreeShipping.toFixed(2)),
    };
  }, [items, promoCode]);

  const value = {
    items,
    summary,
    promoCode,
    promoError,
    isDrawerOpen,
    toast,
    setIsDrawerOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyPromoCode,
    removePromoCode,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider.');
  }
  return ctx;
};
