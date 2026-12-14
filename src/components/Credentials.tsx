import React, { useEffect, useState } from 'react';
import { portfolioData } from '../data/portfolioData';
import TiltCard from './TiltCard';
import DecryptText from './DecryptText';

async function sha256Short(text: string) {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .slice(0, 12)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  } catch {
    return 'SHA256-UNAVAILABLE';
  }
}

export const Credentials: React.FC = () => {
  const { certifications, education } = portfolioData;
  const cert = certifications[0];
  const edu = education[0];
  const [hash, setHash] = useState('');
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    sha256Short(`${cert.issuer}:${cert.code}:${cert.fullName}`).then(setHash);
  }, [cert]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <TiltCard
        maxTilt={5}
        onMouseEnter={() => setReplay((r) => r + 1)}
        onFocus={() => setReplay((r) => r + 1)}
        tabIndex={0}
        aria-label={`${cert.issuer} ${cert.fullName}, status ${cert.status}`}
        className="rounded-[14px] border border-rule bg-plum p-7 transition-colors duration-300 data-[hovered]:border-amber/70 lg:col-span-7 md:p-9"
      >
        <div>
          <div className="flex items-center justify-between gap-4">
            <p className="text-meta text-ash wdth-88">{cert.issuer} certification</p>
            <p className="flex items-center gap-2 text-meta text-verdigris">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-verdigris" />
              {cert.status}
            </p>
          </div>
          <p className="mt-6 text-[clamp(3rem,7vw,5rem)] font-extrabold leading-none tracking-[-0.02em] text-bone wdth-125">{cert.code}</p>
          <p className="mt-3 max-w-[40ch] text-lead text-bone/90 wdth-100">{cert.fullName}</p>
        </div>
        <ul className="mt-7 flex flex-wrap gap-2">
          {cert.covers.map((c) => (
            <li key={c} className="rounded-full border border-rule px-3 py-1 text-[0.8125rem] text-ash wdth-88">
              {c}
            </li>
          ))}
        </ul>
        <div className="mt-8 border-t border-rule pt-4">
          {hash && (
            <DecryptText
              text={`sha256 ${hash}`}
              className="font-cipher text-[0.8125rem] text-amber/90"
              active={replay > 0}
              replayKey={replay}
              duration={600}
              seed={replay + 3}
            />
          )}
        </div>
      </TiltCard>

      <TiltCard
        maxTilt={5}
        className="rounded-[14px] border border-rule bg-plum p-7 transition-colors duration-300 data-[hovered]:border-amber/70 lg:col-span-5 md:p-9"
      >
        <div>
          <p className="text-meta text-ash wdth-88">Education, graduated {edu.completionYear}</p>
          <p className="mt-6 text-h3 font-bold text-bone wdth-112">{edu.degree}</p>
          <p className="mt-1 text-body text-bone/90">{edu.field}</p>
          <p className="mt-4 text-[0.9375rem] text-ash">
            {edu.institution}, {edu.location}
          </p>
          {edu.note && <p className="mt-4 text-[0.9375rem] text-ash">{edu.note}</p>}
        </div>
      </TiltCard>
    </div>
  );
};

export default Credentials;
