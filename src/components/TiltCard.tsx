import React, { useRef, useState, useEffect, useCallback } from 'react';

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
  /** rgb triplet for the cursor sheen */
  glareRgb?: string;
}

// Last known pointer position, so hover/tilt stays correct while the page
// scrolls under a stationary cursor.
const pointer = { x: 0, y: 0, known: false };
if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.known = true;
    },
    { passive: true },
  );
}

const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const REST = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';

/**
 * 3D tilt with a cursor sheen. The card renders as one flat surface, so its
 * text and images tilt together with it.
 */
export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  maxTilt = 7,
  glare = true,
  glareRgb = '240,164,58',
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [style, setStyle] = useState({ transform: REST, glareX: 50, glareY: 50, isHovered: false });
  const tilt = reducedMotion() ? Math.min(2, maxTilt) : maxTilt;

  const updateTilt = useCallback(
    (clientX: number, clientY: number) => {
      const card = cardRef.current;
      if (!card || !canHover()) return;
      const rect = card.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const rotateX = -((y - rect.height / 2) / (rect.height / 2)) * tilt;
      const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * tilt;
      setStyle({
        transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`,
        glareX: (x / rect.width) * 100,
        glareY: (y / rect.height) * 100,
        isHovered: true,
      });
    },
    [tilt],
  );

  const reset = () => setStyle((prev) => ({ ...prev, transform: REST, isHovered: false }));

  useEffect(() => {
    const onScroll = () => {
      const card = cardRef.current;
      if (!card || !pointer.known) return;
      const r = card.getBoundingClientRect();
      const inside = pointer.x >= r.left && pointer.x <= r.right && pointer.y >= r.top && pointer.y <= r.bottom;
      if (inside) updateTilt(pointer.x, pointer.y);
      else if (style.isHovered) reset();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [style.isHovered, updateTilt]);

  return (
    <div
      ref={cardRef}
      onMouseMove={(e) => updateTilt(e.clientX, e.clientY)}
      onMouseLeave={reset}
      data-hovered={style.isHovered || undefined}
      className={`group/tilt relative will-change-transform ${className}`}
      style={{
        transform: style.transform,
        transition: style.isHovered ? 'transform 0.12s ease-out' : 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        // flat: everything inside tilts as one surface with the card
        transformStyle: 'flat',
        backfaceVisibility: 'hidden',
      }}
      {...rest}
    >
      {children}
      {glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: style.isHovered ? 1 : 0,
            background: `radial-gradient(circle 140px at ${style.glareX}% ${style.glareY}%, rgba(${glareRgb}, 0.09), transparent 100%)`,
          }}
        />
      )}
    </div>
  );
};

export default TiltCard;
