import { useContext, useEffect, useReducer, type ReactNode } from 'react';
import { reduce, START, type Deal } from '../deal/state';
import { DealContext } from './context';

/** Saved in this browser only. Change the key when the shape of the deal changes. */
const KEY = 'partner-deal.v2';
function load(): Deal {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return saved ? { ...START, ...saved } : START;
  } catch {
    return START;
  }
}

export function DealProvider({ children }: { children: ReactNode }) {
  const [deal, send] = useReducer(reduce, undefined, load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(deal));
    } catch {
      // Storage is off. The demo still works and starts fresh next time.
    }
  }, [deal]);
  return <DealContext.Provider value={{ deal, send }}>{children}</DealContext.Provider>;
}
export function useDeal() {
  const c = useContext(DealContext);
  if (!c) throw new Error('useDeal needs a DealProvider');
  return { ...c, set: (patch: Partial<Deal>) => c.send({ type: 'set', patch }) };
}
