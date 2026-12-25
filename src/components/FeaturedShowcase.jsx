import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import ProductImage from './ProductImage';
import { formatPrice, getCategoryLabel } from '../utils/formatters';

const TRANSITION_MS = 920;
const AUTO_ADVANCE_MS = 5200;

const STAGE_ACCENTS = {
  fragrances: {
    blobA: 'rgba(155, 111, 71, 0.22)',
    blobB: 'rgba(219, 200, 175, 0.45)',
    halo: 'rgba(155, 111, 71, 0.14)',
  },
  'home-decoration': {
    blobA: 'rgba(122, 134, 112, 0.2)',
    blobB: 'rgba(215, 209, 194, 0.48)',
    halo: 'rgba(105, 118, 96, 0.14)',
  },
  'womens-bags': {
    blobA: 'rgba(96, 116, 138, 0.2)',
    blobB: 'rgba(210, 214, 216, 0.45)',
    halo: 'rgba(84, 104, 126, 0.13)',
  },
  sunglasses: {
    blobA: 'rgba(72, 66, 60, 0.18)',
    blobB: 'rgba(219, 210, 196, 0.5)',
    halo: 'rgba(54, 48, 42, 0.13)',
  },
  furniture: {
    blobA: 'rgba(146, 98, 64, 0.22)',
    blobB: 'rgba(224, 211, 193, 0.5)',
    halo: 'rgba(130, 86, 54, 0.14)',
  },
  'skin-care': {
    blobA: 'rgba(168, 140, 104, 0.22)',
    blobB: 'rgba(226, 220, 204, 0.48)',
    halo: 'rgba(152, 126, 92, 0.13)',
  },
};

const DEFAULT_ACCENT = STAGE_ACCENTS.fragrances;

const getProductImageUrl = (product) =>
  product?.images?.[0] || product?.thumbnail || product?.fallbackThumbnail || '';

const easeInOutQuart = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);

const usePrefersReducedMotion = () => {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => setReduced(event.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  return reduced;
};

const FeaturedShowcase = ({ slides = [], loading = false, activeIndex = 0, onChangeIndex }) => {
  const rawFilterId = useId();
  const filterId = `atelier-liquid-${rawFilterId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const prefersReducedMotion = usePrefersReducedMotion();

  const [prevIndex, setPrevIndex] = useState(null);
  const [direction, setDirection] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [liquidWave, setLiquidWave] = useState(0);

  const stageRef = useRef(null);
  const turbRef = useRef(null);
  const dispRef = useRef(null);
  const rafRef = useRef(null);
  const pointerStartX = useRef(null);
  const draggedRef = useRef(false);
  const lastIndexRef = useRef(activeIndex);
  const transitionSeedRef = useRef(3);

  const count = slides.length;
  const safeIndex = count > 0 ? ((activeIndex % count) + count) % count : 0;
  const pendingSwap = count >= 2 && lastIndexRef.current !== safeIndex && !prefersReducedMotion;
  const effectiveTransitioning = isTransitioning || pendingSwap;
  const effectiveWave = pendingSwap ? 0 : liquidWave;
  const effectivePrevIndex = pendingSwap ? lastIndexRef.current : prevIndex;

  const currentProduct = count > 0 ? slides[safeIndex] : null;
  const previousProduct =
    effectivePrevIndex !== null && slides[effectivePrevIndex] && effectivePrevIndex !== safeIndex
      ? slides[effectivePrevIndex]
      : null;
  const isPaused = isHovered || isUserPaused;

  const accent = useMemo(
    () => STAGE_ACCENTS[currentProduct?.category] || DEFAULT_ACCENT,
    [currentProduct?.category],
  );

  // Preload slide imagery so liquid transitions are instantaneous and flicker-free
  useEffect(() => {
    if (count === 0) return;
    slides.forEach((item) => {
      const url = getProductImageUrl(item);
      if (!url) return;
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.src = url;
    });
  }, [slides, count]);

  // Cancel any in-flight animation frame on unmount
  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  // Trigger smooth SVG liquid displacement wave whenever the active slide changes
  useLayoutEffect(() => {
    const prev = lastIndexRef.current;
    if (prev === safeIndex || count < 2) return undefined;

    lastIndexRef.current = safeIndex;
    setCycleKey((k) => k + 1);

    if (prefersReducedMotion) {
      setPrevIndex(null);
      setIsTransitioning(false);
      setLiquidWave(0);
      return undefined;
    }

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    transitionSeedRef.current = (transitionSeedRef.current + 7) % 97;
    if (turbRef.current) {
      turbRef.current.setAttribute('seed', String(transitionSeedRef.current));
    }

    setPrevIndex(prev);
    setLiquidWave(0);
    setIsTransitioning(true);

    const startTime = performance.now();

    const tick = (now) => {
      const rawProgress = Math.min(1, (now - startTime) / TRANSITION_MS);
      const eased = easeInOutQuart(rawProgress);
      // Bell wave peaks softly in the middle of the transition and settles cleanly to 0
      const wave = Math.sin(rawProgress * Math.PI);
      const displacementScale = Number((wave * 44).toFixed(2));
      const freqX = (0.011 + wave * 0.013).toFixed(4);
      const freqY = (0.018 + wave * 0.019).toFixed(4);

      if (dispRef.current) {
        dispRef.current.setAttribute('scale', String(displacementScale));
      }
      if (turbRef.current) {
        turbRef.current.setAttribute('baseFrequency', `${freqX} ${freqY}`);
      }

      setLiquidWave(eased);

      if (rawProgress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        if (dispRef.current) dispRef.current.setAttribute('scale', '0');
        setPrevIndex(null);
        setIsTransitioning(false);
        setLiquidWave(1);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [safeIndex, count, prefersReducedMotion]);

  const goTo = useCallback(
    (nextIdx, explicitDirection) => {
      if (count < 2) return;
      const wrapped = ((nextIdx % count) + count) % count;
      if (wrapped === safeIndex) return;
      const inferredDir =
        explicitDirection ??
        (wrapped === (safeIndex + 1) % count
          ? 1
          : wrapped === (safeIndex - 1 + count) % count
            ? -1
            : wrapped > safeIndex
              ? 1
              : -1);
      setDirection(inferredDir);
      onChangeIndex(wrapped);
    },
    [count, safeIndex, onChangeIndex],
  );

  const handleNext = useCallback(() => goTo(safeIndex + 1, 1), [goTo, safeIndex]);
  const handlePrev = useCallback(() => goTo(safeIndex - 1, -1), [goTo, safeIndex]);

  const handlePointerMove = (event) => {
    if (prefersReducedMotion || event.pointerType !== 'mouse' || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    setParallax({
      x: Number((relX * 14).toFixed(2)),
      y: Number((relY * 10).toFixed(2)),
    });
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    setParallax({ x: 0, y: 0 });
  };

  const handlePointerDown = (event) => {
    pointerStartX.current = event.clientX;
    draggedRef.current = false;
  };

  const handlePointerUp = (event) => {
    if (pointerStartX.current === null) return;
    const deltaX = event.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(deltaX) > 12) {
      draggedRef.current = true;
    }
    if (Math.abs(deltaX) > 48) {
      if (deltaX < 0) handleNext();
      else handlePrev();
    }
  };

  const handleSlideClick = (event) => {
    if (draggedRef.current) {
      event.preventDefault();
      draggedRef.current = false;
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    }
  };

  return (
    <div
      className="hero-visual"
      style={{
        '--blob-a': accent.blobA,
        '--blob-b': accent.blobB,
        '--stage-halo': accent.halo,
        '--parallax-x': `${parallax.x}px`,
        '--parallax-y': `${parallax.y}px`,
        '--liquid-dir': direction,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handlePointerLeave}
      onFocusCapture={() => setIsHovered(true)}
      onBlurCapture={() => setIsHovered(false)}
      onKeyDown={handleKeyDown}
    >
      {/* Scoped inline SVG turbulence filter (idle scale=0 so rest state stays razor-sharp) */}
      <svg className="liquid-svg-defs" aria-hidden="true" focusable="false">
        <defs>
          <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.011 0.018"
              numOctaves="2"
              seed="3"
              result="liquidNoise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="liquidNoise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Main Liquid Visual Stage */}
      <div
        ref={stageRef}
        className={`hero-image-stage ${effectiveTransitioning ? 'is-liquid-morphing' : ''}`}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        {/* Ambient morphing organic aura */}
        <div className="liquid-aura" aria-hidden="true">
          <span className="liquid-blob liquid-blob-a" />
          <span className="liquid-blob liquid-blob-b" />
          <span className="liquid-ring" />
          {effectiveTransitioning && (
            <span key={`ripple-${cycleKey}`} className="liquid-ripple" />
          )}
        </div>

        {/* Product layers with liquid SVG distortion + clip-path wave */}
        <div className="liquid-viewport">
          {loading && !currentProduct ? (
            <div className="skeleton-box liquid-skeleton" aria-hidden="true" />
          ) : (
            <>
              {previousProduct && effectiveTransitioning && (
                <div
                  key={`out-${previousProduct.id}-${cycleKey}`}
                  className="liquid-slide liquid-slide-out"
                  style={{
                    filter: `url(#${filterId}) blur(${(effectiveWave * 2.4).toFixed(2)}px)`,
                    opacity: Math.max(0, 1 - effectiveWave * 1.15),
                    transform: `translate3d(${(direction * -effectiveWave * 22).toFixed(1)}px, 0, 0) scale(${(1 + effectiveWave * 0.08).toFixed(3)})`,
                  }}
                  aria-hidden="true"
                >
                  <ProductImage
                    src={getProductImageUrl(previousProduct)}
                    fallbackSrc={previousProduct.fallbackThumbnail}
                    category={previousProduct.category}
                    alt=""
                  />
                </div>
              )}

              {currentProduct && (
                <Link
                  key={`in-${currentProduct.id}`}
                  to={`/product/${currentProduct.id}`}
                  onClick={handleSlideClick}
                  className={`liquid-slide liquid-slide-in ${effectiveTransitioning ? 'entering' : ''}`}
                  aria-label={`View featured piece: ${currentProduct.title}`}
                  style={
                    effectiveTransitioning
                      ? {
                          filter: `url(#${filterId}) blur(${((1 - effectiveWave) * 2).toFixed(2)}px)`,
                          opacity: Math.min(1, effectiveWave * 1.35 + 0.08),
                          transform: `translate3d(${(direction * (1 - effectiveWave) * 26).toFixed(1)}px, 0, 0) scale(${(1.09 - effectiveWave * 0.09).toFixed(3)})`,
                          clipPath:
                            direction >= 0
                              ? `circle(${(effectiveWave * 140).toFixed(1)}% at ${(22 + effectiveWave * 28).toFixed(1)}% 52%)`
                              : `circle(${(effectiveWave * 140).toFixed(1)}% at ${(78 - effectiveWave * 28).toFixed(1)}% 52%)`,
                        }
                      : undefined
                  }
                >
                  <ProductImage
                    src={getProductImageUrl(currentProduct)}
                    fallbackSrc={currentProduct.fallbackThumbnail}
                    category={currentProduct.category}
                    alt={currentProduct.title}
                  />
                </Link>
              )}
            </>
          )}
        </div>

        {/* Diagonal champagne gloss wave sweeping across on every transition */}
        <span
          key={`sheen-${cycleKey}`}
          className={`liquid-sheen ${effectiveTransitioning ? 'is-sweeping' : ''}`}
          aria-hidden="true"
        />
      </div>

      {/* Caption dock + Liquid progress controls */}
      {currentProduct && (
        <div className="hero-caption-dock">
          <div className="hero-caption">
            <div key={`caption-${currentProduct.id}`} className="hero-caption-copy">
              <div className="eyebrow">
                Featured Edit &mdash; {getCategoryLabel(currentProduct.category)}
              </div>
              <Link to={`/product/${currentProduct.id}`} className="hero-caption-title">
                {currentProduct.title}
              </Link>
            </div>
            <span
              key={`price-${currentProduct.id}`}
              className="hero-caption-price tabular"
            >
              {formatPrice(currentProduct.price)}
            </span>
          </div>

          {count > 1 && (
            <div className="liquid-controls" aria-label="Featured product navigation">
              <div className="liquid-dots" role="tablist" aria-label="Select featured product">
                {slides.map((item, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show ${item.title}`}
                      className={`liquid-dot ${isActive ? 'is-active' : ''}`}
                      onClick={() => goTo(idx)}
                    >
                      {isActive && (
                        <span
                          key={`fill-${item.id}-${cycleKey}`}
                          className={`liquid-dot-fill ${isPaused ? 'is-paused' : ''}`}
                          style={{ animationDuration: `${AUTO_ADVANCE_MS}ms` }}
                          onAnimationEnd={handleNext}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="liquid-nav-buttons">
                <button
                  type="button"
                  className="liquid-ctrl-btn"
                  aria-label={isUserPaused ? 'Resume featured rotation' : 'Pause featured rotation'}
                  aria-pressed={isUserPaused}
                  onClick={() => setIsUserPaused((p) => !p)}
                >
                  {isUserPaused ? (
                    <Play size={12} strokeWidth={1.7} />
                  ) : (
                    <Pause size={12} strokeWidth={1.7} />
                  )}
                </button>
                <button
                  type="button"
                  className="liquid-ctrl-btn"
                  aria-label="Previous featured product"
                  onClick={handlePrev}
                >
                  <ArrowLeft size={13} strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  className="liquid-ctrl-btn"
                  aria-label="Next featured product"
                  onClick={handleNext}
                >
                  <ArrowRight size={13} strokeWidth={1.6} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FeaturedShowcase;
