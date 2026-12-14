import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { portfolioData } from '../data/portfolioData';
import { isFirstVisit } from '../lib/intro';
import DecryptText from './DecryptText';
import ScramblePortrait from './ScramblePortrait';
import mePhoto from '../assets/me.png';

export const Hero: React.FC = () => {
  const { personal } = portfolioData;
  const reduce = useReducedMotion();
  const animate = isFirstVisit && !reduce;
  const [first, last] = personal.name.split(' ');

  return (
    <section id="top" className="relative pt-24 pb-20 md:pt-36 md:pb-28">
      <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <h1 className="font-extrabold uppercase leading-[0.86] tracking-[-0.03em] text-bone text-[clamp(3.5rem,11vw,8.5rem)]">
            <DecryptText as="span" className="block" text={first} widthTo={125} duration={800} active={animate} seed={11} style={{ fontVariationSettings: "'wdth' 125" }} />
            <DecryptText as="span" className="block" text={last} widthTo={125} duration={900} delay={120} active={animate} seed={29} style={{ fontVariationSettings: "'wdth' 125" }} />
          </h1>

          <motion.div
            initial={animate ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.5 }}
          >
            <p className="mt-8 max-w-[34ch] text-lead text-bone wdth-112 font-medium">{personal.tagline}</p>
            <p className="mt-4 max-w-prose text-body text-ash">{personal.intro}</p>

            <p className="mt-6 text-meta text-ash wdth-88">
              {personal.role} at <span className="text-bone">{personal.company}</span>, {personal.location}. CIS-DF certified.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={personal.resumePdfPath}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-amber px-6 py-3 text-[0.9375rem] font-semibold text-graphite transition-transform hover:-translate-y-0.5"
              >
                Download CV
              </a>
              <a
                href="#projects"
                className="rounded-full border border-rule px-6 py-3 text-[0.9375rem] font-medium text-bone transition-colors hover:border-amber hover:text-amber"
              >
                See projects
              </a>
            </div>
          </motion.div>
        </div>

        <div className="order-first lg:order-none lg:col-span-5">
          <ScramblePortrait
            src={mePhoto}
            alt="Portrait of Syed Usama. Move the pointer over it to decrypt, click to scramble it again."
            skipIntro={!animate}
            className="w-full max-w-[300px] sm:max-w-[360px] lg:ml-auto lg:max-w-[420px]"
          />
        </div>
      </div>
    </section>
  );
};

export default Hero;
