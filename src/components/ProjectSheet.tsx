import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { ProjectItem } from '../types/portfolio';
import { pauseScroll, resumeScroll } from '../lib/smoothScroll';

interface Props {
  project: ProjectItem;
  from: DOMRect;
  onClose: () => void;
}

/** Detail sheet that grows out of the clicked card (FLIP from its rect). */
export const ProjectSheet: React.FC<Props> = ({ project, from, onClose }) => {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    pauseScroll();
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>('a[href], button');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      resumeScroll();
      opener?.focus({ preventScroll: true });
    };
  }, [onClose]);

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = Math.min(720, vw - 32);
  const h = Math.min(600, vh - 64);
  const to = { left: (vw - w) / 2, top: (vh - h) / 2, width: w, height: h };

  return (
    <div className="fixed inset-0 z-[70]">
      <motion.div
        className="absolute inset-0 bg-graphite/80 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`sheet-${project.id}`}
        className="absolute overflow-hidden rounded-[14px] border border-amber/60 bg-plum shadow-[0_40px_80px_-20px_rgba(10,8,14,0.8)]"
        initial={{ left: from.left, top: from.top, width: from.width, height: from.height }}
        animate={to}
        exit={{ left: from.left, top: from.top, width: from.width, height: from.height, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      >
        <div className="h-full overflow-y-auto p-7 md:p-9" data-lenis-prevent>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="text-meta text-ash wdth-88">
                  {project.kind}, {project.short.toLowerCase()}
                </p>
                <h3 id={`sheet-${project.id}`} className="mt-1 text-h2 font-bold text-bone wdth-112">
                  {project.title}
                </h3>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="rounded-full border border-rule px-4 py-1.5 text-meta text-bone hover:border-amber hover:text-amber"
              >
                Close
              </button>
            </div>
            <p className="mt-5 max-w-prose text-body text-bone/90">{project.description}</p>
            {project.result && <p className="mt-4 text-body font-semibold text-amber">{project.result}</p>}
            <ul className="mt-6 space-y-3">
              {project.details.map((d) => (
                <li key={d} className="relative pl-5 text-body text-ash">
                  <span aria-hidden="true" className="absolute left-0 top-[0.7em] h-1.5 w-1.5 rounded-full bg-verdigris" />
                  {d}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-amber px-5 py-2.5 text-[0.9375rem] font-semibold text-graphite"
              >
                View code on GitHub
              </a>
              <p className="text-meta text-ash wdth-88">Built with {project.stack.join(', ')}</p>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default ProjectSheet;
