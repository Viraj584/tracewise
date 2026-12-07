import { useEffect, useRef } from 'react';
import { useWorldStore } from './world-store';
import { playPaletteTick } from './sound-engine';

export interface BenchKeyboardOptions {
  enabled: boolean;
  activeLayer: number;
  onSelectLayer: (idx: number, openDetails?: boolean) => void;
  onToggleInspect: () => void;
  onCollapseInspect: () => void;
  onToggleExplode: () => void;
  onToggleLegend: () => void;
}

/** Key/label pairs rendered by the bottom datum ruler legend. */
export const BENCH_SHORTCUTS: readonly { key: string; label: string }[] = [
  { key: '1–5', label: 'Layer' },
  { key: 'X', label: 'View mode' },
  { key: 'E', label: 'Explode' },
  { key: 'O', label: 'Orbit' },
  { key: 'I', label: 'Inspect' },
  { key: 'Esc', label: 'Collapse' },
  { key: '?', label: 'Legend' },
] as const;

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return target.closest('[role="dialog"]') !== null;
}

/**
 * Global bench keyboard map for the Exploded Silicon Processor.
 * Attaches exactly one window `keydown` listener while `enabled` is true;
 * callbacks are read through a ref so re-renders never re-bind.
 */
export function useBenchKeyboard(opts: BenchKeyboardOptions): void {
  const optsRef = useRef(opts);

  const { enabled } = opts;

  useEffect(() => {
    optsRef.current = opts;
  });

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;

      const current = optsRef.current;

      const tick = (): void => {
        if (useWorldStore.getState().soundEnabled) playPaletteTick();
      };

      if (event.key >= '1' && event.key <= '5') {
        event.preventDefault();
        current.onSelectLayer(Number(event.key) - 1, false);
        return;
      }

      switch (event.key) {
        case 'x':
        case 'X':
          event.preventDefault();
          useWorldStore.getState().cycleViewMode();
          tick();
          return;
        case 'e':
        case 'E':
          event.preventDefault();
          current.onToggleExplode();
          tick();
          return;
        case 'o':
        case 'O':
          event.preventDefault();
          useWorldStore.getState().toggleFreeOrbit();
          tick();
          return;
        case 'i':
        case 'I':
          event.preventDefault();
          current.onToggleInspect();
          return;
        case 'Escape':
          current.onCollapseInspect();
          return;
        case '?':
          event.preventDefault();
          current.onToggleLegend();
          return;
        default:
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled]);
}
