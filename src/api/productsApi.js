import fallbackCatalog from '../data/fallbackCatalog.json';

const API_BASE = '/api/products';
const CDN_ORIGIN = 'https://cdn.dummyjson.com/product-images/';
const PROXY_IMAGES_BASE = '/cdn-images/';
const ASSET_BASE = import.meta.env.BASE_URL || '/';

export const CATEGORY_SLUGS = [
  'fragrances',
  'skin-care',
  'home-decoration',
  'womens-bags',
  'sunglasses',
  'furniture',
];

const FALLBACK_BY_ID = new Set(fallbackCatalog.map((item) => String(item.id)));

const rewriteImageUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  if (url.startsWith(CDN_ORIGIN)) {
    return `${PROXY_IMAGES_BASE}${url.slice(CDN_ORIGIN.length)}`;
  }
  return url;
};

const getLocalThumbnail = (id) =>
  FALLBACK_BY_ID.has(String(id)) ? `${ASSET_BASE}images/products/${id}.webp` : null;

const normalizeProduct = (raw) => {
  const {
    id,
    title,
    description,
    price,
    discountPercentage,
    rating,
    stock,
    brand,
    category,
    thumbnail,
    images,
    reviews,
    sku,
    warrantyInformation,
    shippingInformation,
    returnPolicy,
    availabilityStatus,
    dimensions,
  } = raw;

  const localThumb = getLocalThumbnail(id);
  const proxiedThumb = rewriteImageUrl(thumbnail) || localThumb;
  const rawImages = Array.isArray(images) && images.length > 0 ? images : [thumbnail];
  const proxiedImages = rawImages.filter(Boolean).map(rewriteImageUrl);

  return {
    id,
    title,
    description,
    price,
    discountPercentage: discountPercentage ?? 0,
    rating: rating ?? 0,
    stock: stock ?? 0,
    brand: brand || 'Atelier Studio',
    category,
    thumbnail: proxiedThumb,
    fallbackThumbnail: localThumb,
    images: proxiedImages.length > 0 ? proxiedImages : [proxiedThumb].filter(Boolean),
    reviews: Array.isArray(reviews) ? reviews : [],
    sku: sku || `ATL-${id}`,
    warrantyInformation: warrantyInformation || '1 year studio guarantee',
    shippingInformation: shippingInformation || 'Ships in 2–4 business days',
    returnPolicy: returnPolicy || '30-day returns',
    availabilityStatus: availabilityStatus || (stock > 0 ? 'In Stock' : 'Out of Stock'),
    dimensions: dimensions || null,
  };
};

const isAbortError = (err) => err?.name === 'AbortError';

const fetchJson = async (url, signal) => {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${url}`);
  }
  return response.json();
};

const getFallbackCatalog = () =>
  fallbackCatalog.map((item) => {
    const localThumb = getLocalThumbnail(item.id);
    return normalizeProduct({
      ...item,
      thumbnail: localThumb || item.thumbnail,
      images: localThumb ? [localThumb] : item.images,
    });
  });

export const fetchCuratedCatalog = async (signal) => {
  try {
    const requests = CATEGORY_SLUGS.map(async (slug) => {
      const data = await fetchJson(`${API_BASE}/category/${slug}?limit=8`, signal);
      if (!Array.isArray(data.products)) {
        throw new Error(`Invalid catalog response for "${slug}".`);
      }
      return data.products.map((item) => normalizeProduct(item));
    });

    const groups = await Promise.all(requests);

    // Interleave categories so the opening catalog grid feels editorial and varied
    const interleaved = [];
    const maxLen = Math.max(...groups.map((group) => group.length));
    for (let i = 0; i < maxLen; i += 1) {
      groups.forEach((group) => {
        if (group[i]) interleaved.push(group[i]);
      });
    }

    return interleaved;
  } catch (err) {
    if (isAbortError(err)) throw err;
    console.warn('Live catalog unavailable; using bundled snapshot fallback.', err);
    return getFallbackCatalog();
  }
};

export const fetchProductById = async (id, signal) => {
  try {
    const raw = await fetchJson(`${API_BASE}/${id}`, signal);
    return normalizeProduct(raw);
  } catch (err) {
    if (isAbortError(err)) throw err;
    const match = fallbackCatalog.find((item) => String(item.id) === String(id));
    if (match) {
      console.warn(`Live product #${id} unavailable; using bundled snapshot fallback.`, err);
      const localThumb = getLocalThumbnail(match.id);
      return normalizeProduct({
        ...match,
        thumbnail: localThumb || match.thumbnail,
        images: localThumb ? [localThumb] : match.images,
      });
    }
    throw new Error(`Product #${id} could not be found.`);
  }
};
