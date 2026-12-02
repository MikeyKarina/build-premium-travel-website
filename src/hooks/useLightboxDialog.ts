import { useEffect, useRef } from 'react';
import { useDialog } from './useDialog';

export function useLightboxDialog(open: boolean, onClose: () => void, onMove: (direction: number) => void) {
  const dialogRef = useDialog(open, onClose);
  const moveRef = useRef(onMove);
  moveRef.current = onMove;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        moveRef.current(event.key === 'ArrowLeft' ? -1 : 1);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return dialogRef;
}