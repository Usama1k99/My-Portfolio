import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';

/**
 * The page's backbone: a 1px line in the left gutter that draws itself as you
 * scroll, connecting every section node. Replaces the old scroll-progress bar.
 */
export const GraphSpine: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.5', 'end 0.9'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });

  return (
    <div ref={ref} className="relative">
      <span aria-hidden="true" className="absolute bottom-0 left-3 top-3 w-px -translate-x-1/2 bg-rule" />
      <motion.span
        aria-hidden="true"
        className="absolute bottom-0 left-3 top-3 w-px -translate-x-1/2 origin-top bg-verdigris"
        style={{ scaleY }}
      />
      {children}
    </div>
  );
};

export default GraphSpine;
