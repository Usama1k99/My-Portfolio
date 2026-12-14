import React from 'react';
import { portfolioData } from '../data/portfolioData';
import { useHighlight } from '../lib/highlight';

/** Grouped chips. Hovering or focusing one lights up the projects and work that use it. */
export const Stack: React.FC = () => {
  const { stack, projects, experience } = portfolioData;
  const { active, setActive } = useHighlight();

  const usage = (name: string) =>
    projects.filter((p) => p.stack.includes(name)).length + experience[0].nodes.filter((n) => n.stack.includes(name)).length;

  return (
    <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2" onMouseLeave={() => setActive(null)}>
      {stack.map((g) => (
        <div key={g.group}>
          <h3 className="text-lead font-semibold text-bone wdth-112">{g.group}</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {g.items.map((item) => {
              const n = usage(item);
              const on = active === item;
              return (
                <li key={item}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(item)}
                    onFocus={() => setActive(item)}
                    onBlur={() => setActive(null)}
                    aria-pressed={on}
                    className={`rounded-full border px-3.5 py-1.5 text-[0.9375rem] transition-colors duration-200 ${
                      on ? 'border-amber bg-amber/10 text-amber' : 'border-rule text-bone hover:border-ash'
                    }`}
                  >
                    {item}
                    {n > 0 && <span className="ml-2 text-[0.8125rem] text-ash">{n}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <p className="min-h-[1.5em] text-[0.9375rem] text-ash md:col-span-2" aria-live="polite">
        {active ? (
          <>
            <span className="text-amber">{active}</span> is used in{' '}
            {[
              ...experience[0].nodes.filter((n) => n.stack.includes(active)).map((n) => n.label),
              ...projects.filter((p) => p.stack.includes(active)).map((p) => p.title),
            ].join(', ') || 'coursework and smaller experiments'}
            .
          </>
        ) : (
          'Hover or tap a skill to see where it was used. The number is how many projects and work areas use it.'
        )}
      </p>
    </div>
  );
};

export default Stack;
