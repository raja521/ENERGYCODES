import { useCallback, useEffect, useRef, useState } from 'react';
import { readJSON, writeJSON, removeKey } from './storage.js';

/* useState with a localStorage backing store.

   Reads once on mount (lazy initialiser) and writes on every change, so form
   controls bound to it keep their values across reloads. Returns the usual
   [value, setValue] pair plus a `clear` that removes the key and restores the
   initial value — used by the "Clear form" / "Reset filters" buttons. */
export default function usePersistentState(key, initial) {
  const initialRef = useRef(initial);
  const [value, setValue] = useState(() => {
    const stored = readJSON(key, undefined);
    if (stored === undefined) return initialRef.current;
    /* Merge stored objects over the initial shape so fields added in a later
       build still appear for users with an older saved value. */
    if (
      stored && typeof stored === 'object' && !Array.isArray(stored) &&
      initialRef.current && typeof initialRef.current === 'object' && !Array.isArray(initialRef.current)
    ) {
      return { ...initialRef.current, ...stored };
    }
    return stored;
  });

  useEffect(() => {
    writeJSON(key, value);
  }, [key, value]);

  const clear = useCallback(() => {
    removeKey(key);
    setValue(initialRef.current);
  }, [key]);

  return [value, setValue, clear];
}
