export const CURATED_CATEGORIES = [
  { slug: 'all', label: 'All Objects' },
  { slug: 'fragrances', label: 'Fragrance' },
  { slug: 'skin-care', label: 'Skin Care' },
  { slug: 'home-decoration', label: 'Home' },
  { slug: 'womens-bags', label: 'Carry' },
  { slug: 'sunglasses', label: 'Eyewear' },
  { slug: 'furniture', label: 'Living' },
];

export const formatPrice = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

export const getCategoryLabel = (slug) => {
  const match = CURATED_CATEGORIES.find((item) => item.slug === slug);
  if (match) return match.label;
  return String(slug || '')
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const getOriginalPrice = (price, discountPercentage = 0) => {
  if (!discountPercentage || discountPercentage < 1) return null;
  return Number((price / (1 - discountPercentage / 100)).toFixed(2));
};
