import { createContext } from 'react';
import type { Action, Deal } from '../deal/state';

/** Kept apart from the store, with type imports only, so editing the deal logic never replaces it while the page is open. */
export const DealContext = createContext<{ deal: Deal; send: (a: Action) => void } | null>(null);

/** The role picked in “View as”. Empty means everyone. */
export const RoleContext = createContext('');
