import { useEffect, useState } from 'react';
import { getEditorialImage } from '../utils/editorialImages';

const ProductImage = ({
  src,
  fallbackSrc,
  category,
  alt,
  className = '',
  loading = 'eager',
}) => {
  const editorialFallback = getEditorialImage(category);
  const candidates = [src, fallbackSrc, editorialFallback].filter(
    (value, index, list) => Boolean(value) && list.indexOf(value) === index,
  );

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setAttempt(0);
  }, [src, fallbackSrc, editorialFallback]);

  const activeSrc = candidates[attempt] || editorialFallback;

  const handleError = (event) => {
    if (attempt < candidates.length - 1) {
      setAttempt((prev) => prev + 1);
    } else {
      event.currentTarget.onerror = null;
    }
  };

  return (
    <img
      src={activeSrc}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={handleError}
    />
  );
};

export default ProductImage;
