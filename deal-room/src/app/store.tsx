import { createContext, useContext, useEffect, useReducer, type ReactNode } from 'react';
import { newBook, reduce, runAll, taskFor, type Action, type Book, type DealState, type Task } from '../room/state';

type BookAction = { deal: string; do: Action } | { all: 'run' | 'reset' };

function step(book: Book, a: BookAction): Book {
  if ('all' in a) return a.all === 'run' ? runAll(book) : newBook();
  return { ...book, [a.deal]: reduce(book[a.deal], a.do) };
}

/** Saved in this browser only. Bump the version when the shape of a deal changes. */
const KEY = 'deal-room.v1';
function load(): Book {
  const fresh = newBook();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Book | null;
    return saved && Object.keys(fresh).every((id) => saved[id]?.audit) ? saved : fresh;
  } catch {
    return fresh;
  }
}

const Ctx = createContext<{ book: Book; send: (a: BookAction) => void } | null>(null);

export function BookProvider({ children }: { children: ReactNode }) {
  const [book, send] = useReducer(step, undefined, load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(book));
    } catch {
      // Storage is off. The demo still works, it just starts fresh next time.
    }
  }, [book]);
  return <Ctx.Provider value={{ book, send }}>{children}</Ctx.Provider>;
}

export function useBook() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useBook needs a BookProvider');
  return c;
}

export function useDeal(id: string): [DealState, (a: Action) => void] {
  const { book, send } = useBook();
  return [book[id], (a) => send({ deal: id, do: a })];
}

export const tasksOf = (book: Book): Task[] => Object.values(book).map(taskFor).filter((t): t is Task => t !== null);
