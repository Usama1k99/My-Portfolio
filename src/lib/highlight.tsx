import React, { createContext, useContext, useState } from 'react';

interface HighlightState {
  /** the stack chip currently hovered or focused */
  active: string | null;
  setActive: (name: string | null) => void;
}

const Ctx = createContext<HighlightState>({ active: null, setActive: () => {} });

export const HighlightProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [active, setActive] = useState<string | null>(null);
  return <Ctx.Provider value={{ active, setActive }}>{children}</Ctx.Provider>;
};

export const useHighlight = () => useContext(Ctx);
