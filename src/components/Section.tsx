import React from 'react';
import { motion } from 'motion/react';

interface Props {
  id: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
}

/** A section hangs off the graph spine by a node; the node turns verdigris once reached. */
export const Section: React.FC<Props> = ({ id, title, intro, children }) => (
  <section id={id} className="relative scroll-mt-24 pb-24 pl-10 md:pb-32 md:pl-16">
    <motion.span
      aria-hidden="true"
      className="absolute left-3 top-[0.55rem] block h-3 w-3 -translate-x-1/2 rounded-full border-2"
      initial={{ borderColor: '#3A3542', backgroundColor: '#17151B' }}
      whileInView={{ borderColor: '#4E9E8F', backgroundColor: '#4E9E8F', boxShadow: '0 0 0 6px rgba(78,158,143,0.15)' }}
      viewport={{ once: true, margin: '0px 0px -40% 0px' }}
      transition={{ duration: 0.5 }}
    />
    <h2 className="text-h2 font-bold tracking-[-0.02em] text-bone wdth-112">{title}</h2>
    {intro && <p className="mt-3 max-w-prose text-body text-ash">{intro}</p>}
    <div className="mt-10 md:mt-12">{children}</div>
  </section>
);

export default Section;
