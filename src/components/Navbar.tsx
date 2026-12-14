import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { portfolioData } from '../data/portfolioData';
import DecryptText from './DecryptText';

const links = [
  { id: 'experience', label: 'Work' },
  { id: 'projects', label: 'Projects' },
  { id: 'credentials', label: 'Credentials' },
  { id: 'stack', label: 'Stack' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar: React.FC = () => {
  const { personal } = portfolioData;
  const [active, setActive] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [nameHover, setNameHover] = useState(0);
  const [open, setOpen] = useState(false);

  // hide on scroll down, show on scroll up
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > last && y > 160);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // active section
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ['top', ...links.map((l) => l.id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50"
      animate={{ y: hidden && !open ? '-100%' : '0%' }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <div className={`border-b border-rule/60 backdrop-blur-md ${open ? 'bg-graphite' : 'bg-graphite/85'}`}>
        <div className="mx-auto flex h-16 max-w-page items-center justify-between px-5 sm:px-8">
          <a
            href="#top"
            onMouseEnter={() => setNameHover((n) => n + 1)}
            onMouseLeave={() => setNameHover((n) => n + 1)}
            onFocus={() => setNameHover((n) => n + 1)}
            className="text-[1.0625rem] font-extrabold tracking-[-0.01em] text-bone wdth-125"
            aria-label={`${personal.name}, back to top`}
          >
            <DecryptText
              text={nameHover % 2 === 1 ? personal.name : personal.initials}
              active={nameHover > 0}
              replayKey={nameHover}
              duration={350}
              seed={nameHover}
            />
          </a>

          <nav aria-label="Sections" className="hidden md:block">
            <ul className="flex items-center gap-7">
              {links.map((l) => (
                <li key={l.id} className="relative">
                  <a
                    href={`#${l.id}`}
                    aria-current={active === l.id ? 'true' : undefined}
                    className={`block py-1 text-[0.9375rem] transition-colors ${active === l.id ? 'text-bone' : 'text-ash hover:text-bone'}`}
                  >
                    {l.label}
                  </a>
                  {active === l.id && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute -bottom-0.5 left-0 right-0 h-[2px] rounded-full bg-amber"
                      transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                    />
                  )}
                </li>
              ))}
              <li>
                <a
                  href={personal.resumePdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-rule px-4 py-1.5 text-[0.9375rem] text-bone transition-colors hover:border-amber hover:text-amber"
                >
                  CV
                </a>
              </li>
            </ul>
          </nav>

          <button
            type="button"
            className="rounded-full border border-rule px-4 py-1.5 text-[0.9375rem] text-bone md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              id="mobile-nav"
              aria-label="Sections"
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="overflow-hidden md:hidden"
            >
              <ul className="space-y-1 px-5 pb-5">
                {links.map((l) => (
                  <li key={l.id}>
                    <a
                      href={`#${l.id}`}
                      onClick={() => setOpen(false)}
                      className={`block py-2 text-lead wdth-112 ${active === l.id ? 'text-amber' : 'text-bone'}`}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href={personal.resumePdfPath} target="_blank" rel="noopener noreferrer" className="block py-2 text-lead text-bone wdth-112">
                    CV (PDF)
                  </a>
                </li>
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};

export default Navbar;
