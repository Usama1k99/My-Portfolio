import React, { useEffect, useState } from 'react';
import { useDecryptText } from '../hooks/useDecryptText';
import { REPLAY_EVENT } from '../lib/intro';

interface Props {
  text: string;
  className?: string;
  duration?: number;
  delay?: number;
  active?: boolean;
  replayKey?: number | string;
  seed?: number;
  /** animate font width from compressed (62) to this value while decrypting */
  widthTo?: number;
  as?: 'span' | 'div' | 'p';
  style?: React.CSSProperties;
}

/** Real text stays in aria-label; the animated glyphs are hidden from screen readers. */
export const DecryptText: React.FC<Props> = ({ text, className = '', widthTo, as = 'span', style, active = true, replayKey, ...opts }) => {
  const [replays, setReplays] = useState(0);

  useEffect(() => {
    const onReplay = () => setReplays((r) => r + 1);
    window.addEventListener(REPLAY_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_EVENT, onReplay);
  }, []);

  const { text: shown, progress } = useDecryptText(text, {
    ...opts,
    active: active || replays > 0,
    replayKey: `${replayKey ?? ''}-${replays}`,
  });
  const eased = 1 - Math.pow(1 - progress, 3);
  const widthStyle = widthTo ? { fontVariationSettings: `'wdth' ${62 + (widthTo - 62) * eased}` } : undefined;
  const Tag = as;
  return (
    <Tag className={className} aria-label={text} style={{ ...style, ...widthStyle }}>
      <span aria-hidden="true">{shown}</span>
    </Tag>
  );
};

export default DecryptText;
