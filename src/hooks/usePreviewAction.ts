import { useEffect, useRef, useState } from 'react';

// A brief local processing state for demo forms; no network request is made.
export function usePreviewAction() {
  const [pending, setPending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const prepare = (complete: () => void) => {
    if (timer.current) clearTimeout(timer.current);
    setPending(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setPending(false);
      complete();
    }, 350);
  };

  return { pending, prepare };
}