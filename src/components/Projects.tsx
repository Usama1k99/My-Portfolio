import React, { useCallback, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { portfolioData } from '../data/portfolioData';
import { ProjectItem } from '../types/portfolio';
import { useHighlight } from '../lib/highlight';
import TiltCard from './TiltCard';
import ScrambleThumb from './ScrambleThumb';
import ProjectSheet from './ProjectSheet';

export const Projects: React.FC = () => {
  const { projects } = portfolioData;
  const { active } = useHighlight();
  const [open, setOpen] = useState<{ project: ProjectItem; rect: DOMRect } | null>(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => {
          const lit = active !== null && p.stack.includes(active);
          return (
            <TiltCard
              key={p.id}
              maxTilt={p.featured ? 5 : 7}
              className={`rounded-[14px] border bg-plum p-5 transition-[border-color,box-shadow] duration-300 data-[hovered]:border-amber/70 ${
                p.featured ? 'sm:col-span-2' : ''
              } ${lit ? 'border-amber shadow-[0_0_0_4px_rgba(240,164,58,0.12)]' : 'border-rule'}`}
            >
              <div>
                <ScrambleThumb id={p.id} label={p.title} grid={p.featured ? 8 : 6} className={p.featured ? 'sm:aspect-[5/2]' : ''} />
              </div>
              <div className="mt-5">
                <p className="text-meta text-ash wdth-88">{p.kind}</p>
                <h3 className="mt-1 text-h3 font-bold text-bone wdth-112">
                  <button
                    type="button"
                    onClick={(e) => {
                      const card = (e.currentTarget as HTMLElement).closest('.group\\/tilt') as HTMLElement | null;
                      setOpen({ project: p, rect: (card ?? e.currentTarget).getBoundingClientRect() });
                    }}
                    className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                  >
                    {p.title}
                  </button>
                </h3>
                <p className="mt-2 max-w-prose text-[0.9375rem] leading-relaxed text-ash">{p.description}</p>
                {p.result && <p className="mt-3 text-[0.9375rem] font-semibold text-amber">{p.result}</p>}
              </div>
              <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3">
                <ul className="flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <li
                      key={s}
                      className={`rounded-full border px-2.5 py-0.5 text-[0.8125rem] wdth-88 ${
                        s === active ? 'border-amber text-amber' : 'border-rule text-ash'
                      }`}
                    >
                      {s}
                    </li>
                  ))}
                </ul>
                <a
                  href={p.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-meta font-medium text-bone underline decoration-rule underline-offset-4 hover:text-amber hover:decoration-amber"
                >
                  Code
                </a>
              </div>
            </TiltCard>
          );
        })}
      </div>

      <AnimatePresence>
        {open && <ProjectSheet key={open.project.id} project={open.project} from={open.rect} onClose={close} />}
      </AnimatePresence>
    </>
  );
};

export default Projects;
