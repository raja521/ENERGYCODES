import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

/* Transient confirmations for actions that leave no visible trace — a saved
   record, a downloaded file, a cleared store. The region is aria-live so the
   same confirmation reaches screen reader users, and it is hidden in print. */

const ToastContext = createContext(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export default function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const nextId = useRef(0);
  const timers = useRef(new Set());

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const push = useCallback((message, icon = 'check-circle') => {
    const id = (nextId.current += 1);
    setItems(list => [...list, { id, message, icon }]);
    const t = setTimeout(() => {
      setItems(list => list.filter(item => item.id !== id));
      timers.current.delete(t);
    }, 5000);
    timers.current.add(t);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toast-region no-print" role="status" aria-live="polite">
        {items.map(item => (
          <div className="toast" key={item.id}>
            <Icon name={item.icon} size={17} />
            <span>{item.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
