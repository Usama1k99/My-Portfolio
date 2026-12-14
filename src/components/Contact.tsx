import React, { useState } from 'react';
import { portfolioData } from '../data/portfolioData';
import DecryptText from './DecryptText';

export const Contact: React.FC = () => {
  const { personal, socials } = portfolioData;
  const [copied, setCopied] = useState(false);
  const [replay, setReplay] = useState(0);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(personal.email);
      setCopied(true);
      setReplay((r) => r + 1);
      setTimeout(() => {
        setCopied(false);
        setReplay((r) => r + 1);
      }, 1800);
    } catch {
      window.location.href = `mailto:${personal.email}`;
    }
  };

  return (
    <div>
      <p className="max-w-prose text-body text-ash">
        Open to discussions regarding ServiceNow architecture, CMDB governance, enterprise workflow engineering, and high-performance software projects.
      </p>
      <button
        type="button"
        onClick={copy}
        className="group mt-8 block max-w-full text-left"
        aria-label={copied ? 'Email address copied' : `Copy email address ${personal.email}`}
      >
        <DecryptText
          text={copied ? 'Copied to clipboard' : personal.email}
          active={replay > 0}
          replayKey={replay}
          duration={500}
          seed={replay + 17}
          className="block break-all text-[clamp(1.1rem,5.2vw,4rem)] font-bold leading-tight tracking-[-0.02em] text-bone transition-colors wdth-112 group-hover:text-amber"
        />
      </button>
      <p className="mt-2 text-meta text-ash wdth-88">
        Click the address to copy it, or{' '}
        <a href={`mailto:${personal.email}`} className="text-bone underline decoration-rule underline-offset-4 hover:text-amber">
          open your mail app
        </a>
        .
      </p>

      <ul className="mt-12 flex flex-wrap gap-3">
        {socials
          .filter((s) => s.platform !== 'Email' && !s.disabled)
          .map((s) => (
            <li key={s.platform}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-full border border-rule px-5 py-2.5 text-[0.9375rem] text-bone transition-colors hover:border-amber hover:text-amber"
              >
                {s.platform}
              </a>
            </li>
          ))}
        <li>
          <a
            href={personal.resumePdfPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-full border border-rule px-5 py-2.5 text-[0.9375rem] text-bone transition-colors hover:border-amber hover:text-amber"
          >
            CV (PDF)
          </a>
        </li>
      </ul>
    </div>
  );
};

export default Contact;
