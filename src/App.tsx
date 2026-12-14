import React, { useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import GraphSpine from './components/GraphSpine';
import Section from './components/Section';
import ExperienceGraph from './components/ExperienceGraph';
import Projects from './components/Projects';
import Credentials from './components/Credentials';
import Stack from './components/Stack';
import Contact from './components/Contact';
import CipherField from './components/CipherField';
import Cursor from './components/Cursor';
import { portfolioData } from './data/portfolioData';
import { HighlightProvider } from './lib/highlight';
import { startSmoothScroll } from './lib/smoothScroll';
import { REPLAY_EVENT } from './lib/intro';

/** Typing "decrypt" anywhere (outside inputs) replays the page decrypt. */
function useDecryptEasterEgg() {
  useEffect(() => {
    let buffer = '';
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.key.length !== 1) return;
      buffer = (buffer + e.key.toLowerCase()).slice(-7);
      if (buffer === 'decrypt') {
        buffer = '';
        window.dispatchEvent(new Event(REPLAY_EVENT));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

export const App: React.FC = () => {
  useEffect(() => startSmoothScroll(), []);
  useDecryptEasterEgg();

  return (
    <HighlightProvider>
      <a
        href="#main"
        className="sr-only z-[80] rounded-full bg-amber px-4 py-2 text-graphite focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <CipherField />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <Navbar />

      <main id="main" className="relative z-10 mx-auto max-w-page px-5 sm:px-8">
        <Hero />
        <GraphSpine>
          <Section id="experience" title="Work">
            <ExperienceGraph item={portfolioData.experience[0]} />
          </Section>
          <Section id="projects" title="Projects" intro="Mostly cryptography tools I built to learn how ciphers really work. Open a card for the details.">
            <Projects />
          </Section>
          <Section id="credentials" title="Credentials">
            <Credentials />
          </Section>
          <Section id="stack" title="Stack">
            <Stack />
          </Section>
          <Section id="contact" title="Let's build reliable software">
            <Contact />
          </Section>
        </GraphSpine>
      </main>

      <footer className="relative z-10 mx-auto max-w-page px-5 pb-10 sm:px-8">
        <div className="flex flex-col gap-3 border-t border-rule pt-6 text-meta text-ash wdth-88 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Syed Usama. Built with React, TypeScript and a ported Image Encryptor scrambler.</p>
          <a href="#top" className="text-bone hover:text-amber">
            Back to top
          </a>
        </div>
      </footer>
    </HighlightProvider>
  );
};

export default App;
