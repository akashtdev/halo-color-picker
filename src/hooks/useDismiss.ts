import { type RefObject, useEffect } from 'react';

export function useDismiss(
  active: boolean,
  ref: RefObject<HTMLElement | null>,
  portalRef: RefObject<HTMLElement | null> | undefined,
  onDismiss: () => void,
): void {
  useEffect(() => {
    if (!active) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDismiss();
    };

    const onPointerDown = (event: PointerEvent) => {
      const node1 = ref.current;
      const node2 = portalRef?.current;

      const inside1 = node1?.contains(event.target as Node);
      const inside2 = node2?.contains(event.target as Node);

      if (!inside1 && !inside2) onDismiss();
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, [active, ref, portalRef, onDismiss]);
}
