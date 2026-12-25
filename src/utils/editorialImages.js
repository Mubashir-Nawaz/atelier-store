const BASE = import.meta.env.BASE_URL || '/';

const CATEGORY_IMAGES = {
  fragrances: `${BASE}images/fragrance.jpg`,
  'skin-care': `${BASE}images/skincare.jpg`,
  'home-decoration': `${BASE}images/furniture.jpg`,
  'womens-bags': `${BASE}images/skincare.jpg`,
  sunglasses: `${BASE}images/fragrance.jpg`,
  furniture: `${BASE}images/furniture.jpg`,
};

export const getEditorialImage = (category) =>
  CATEGORY_IMAGES[category] || `${BASE}images/fragrance.jpg`;

export const getProductGallery = (product) => {
  const remoteList = Array.isArray(product?.images) ? product.images.filter(Boolean) : [];
  const unique = [...new Set(remoteList)];
  if (unique.length > 0) {
    return unique.slice(0, 4);
  }
  return [product?.fallbackThumbnail || product?.thumbnail || getEditorialImage(product?.category)];
};
