import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ExperienceItem } from '../types/portfolio';
import { useHighlight } from '../lib/highlight';

/**
 * Experience drawn as a CI relationship map: the company is the parent CI,
 * each area of work is a child CI. Selecting a node shows its detail.
 */
export const ExperienceGraph: React.FC<{ item: ExperienceItem }> = ({ item }) => {
  const [selected, setSelected] = useState(item.nodes[0].id);
  const { active } = useHighlight();
  const current = item.nodes.find((n) => n.id === selected) ?? item.nodes[0];

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-7">
        {/* parent CI */}
        <div className="relative inline-block rounded-[10px] border border-verdigris/60 bg-plum px-5 py-4">
          <p className="text-h3 font-bold text-bone wdth-112">{item.company}</p>
          <p className="mt-1 text-meta text-ash wdth-88">
            {item.role} in {item.location}, {item.period}
          </p>
        </div>
        <p className="mt-5 max-w-prose text-body text-ash">{item.summary}</p>

        {/* child CIs */}
        <ul className="relative mt-6 ml-4" role="list">
          {item.nodes.map((node, i) => {
            const isSel = node.id === selected;
            const lit = active !== null && node.stack.includes(active);
            const last = i === item.nodes.length - 1;
            return (
              <li key={node.id} className="relative pb-3 pl-10">
                {!last && <span aria-hidden="true" className="absolute bottom-0 left-2 top-0 w-px bg-rule" />}
                <svg aria-hidden="true" className="absolute left-0 top-0" width="40" height="30" fill="none">
                  <motion.path
                    d="M 8.5 0 V 14 Q 8.5 24 18.5 24 H 40"
                    stroke={isSel || lit ? '#F0A43A' : '#4E9E8F'}
                    strokeWidth="1.25"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true, margin: '0px 0px -20% 0px' }}
                    transition={{ duration: 0.6, delay: 0.15 * i, ease: 'easeOut' }}
                  />
                </svg>
                <button
                  type="button"
                  onClick={() => setSelected(node.id)}
                  onMouseEnter={() => setSelected(node.id)}
                  onFocus={() => setSelected(node.id)}
                  aria-expanded={isSel}
                  className={`mt-2.5 rounded-full border px-4 py-2 text-[0.9375rem] font-medium transition-colors duration-200 ${
                    isSel
                      ? 'border-amber bg-amber/10 text-amber'
                      : lit
                        ? 'border-amber/70 text-bone'
                        : 'border-rule text-bone hover:border-ash'
                  }`}
                >
                  {node.label}
                </button>
                {/* inline detail on small screens */}
                <AnimatePresence initial={false}>
                  {isSel && (
                    <motion.p
                      key="d"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden text-body text-ash lg:hidden"
                    >
                      <span className="block pt-3">{node.detail}</span>
                    </motion.p>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>

      {/* detail panel on large screens */}
      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-28 rounded-[14px] border border-rule bg-plum p-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
            >
              <p className="text-lead font-semibold text-amber wdth-112">{current.label}</p>
              <p className="mt-4 text-body text-bone/90">{current.detail}</p>
              <p className="mt-6 text-meta text-ash wdth-88">Uses {current.stack.join(', ')}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default ExperienceGraph;
