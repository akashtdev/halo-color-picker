import { type PointerEvent, type RefObject, useCallback, useEffect, useRef } from 'react';
import type { Cell } from '../lib/wheel';

type FisheyeMode = 'focus' | 'dock';

function parseRgb(css: string | undefined): [number, number, number] | null {
  if (!css) return null;
  const m = css.match(/-?\d+(\.\d+)?/g);
  if (!m || m.length < 3) return null;
  return [Number(m[0]), Number(m[1]), Number(m[2])];
}

interface FisheyeArgs {
  cells: Cell[];
  swatchSize: number;
  colors: string[];
  active: boolean;
  mode: FisheyeMode;
  lift: boolean;
  rimRef?: RefObject<HTMLElement | null>;
  onHover?: (id: number | null) => void;
}

export function useFisheye({
  cells,
  swatchSize,
  colors,
  active,
  mode,
  lift,
  rimRef,
  onHover,
}: FisheyeArgs) {
  const nodes = useRef(new Map<number, HTMLElement>());
  const frame = useRef<number | null>(null);
  const step = swatchSize * 0.72;
  const sigma = step;
  const dockAmp = 0.95;
  const focusAmp = 0.65;
  const rippleReach = step * 3.5;
  const pushAmp = swatchSize * 0.4;

  const currentHotId = useRef<number | null>(null);

  const registerCache = useRef<Map<number, (node: HTMLElement | null) => void>>(new Map());
  const register = useCallback((id: number) => {
    if (!registerCache.current.has(id)) {
      registerCache.current.set(id, (node: HTMLElement | null) => {
        if (node) nodes.current.set(id, node);
        else nodes.current.delete(id);
      });
    }
    return registerCache.current.get(id) || (() => {});
  }, []);

  const relax = useCallback(() => {
    for (const node of nodes.current.values()) {
      node.style.setProperty('--mag', '1');
      node.style.setProperty('--px', '0px');
      node.style.setProperty('--py', '0px');
      node.style.setProperty('--ambient-color', 'transparent');
      node.style.setProperty('--ambient-opacity', '0');
      node.removeAttribute('data-hot');
      if (lift) node.style.zIndex = node.style.getPropertyValue('--z');
    }
    if (currentHotId.current !== null) {
      currentHotId.current = null;
      onHover?.(null);
    }
  }, [lift, onHover]);

  const buildRimGradient = useCallback(
    (_hotCell: Cell | null) => {
      if (!rimRef?.current) return;

      const colorStops: { angle: number; color: string }[] = [];

      for (const cell of cells) {
        if (cell.ring !== 2) continue;
        const rgb = parseRgb(colors[cell.id]);
        if (!rgb) continue;

        const angle = ((Math.atan2(cell.x, -cell.y) * 180) / Math.PI + 360) % 360;

        colorStops.push({
          angle,
          color: `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`,
        });
      }

      colorStops.sort((a, b) => a.angle - b.angle);

      if (colorStops.length === 0 || !colorStops[0]) return;

      const stops = colorStops.map((s) => `${s.color} ${s.angle.toFixed(1)}deg`);
      stops.push(`${colorStops[0].color} 360deg`);

      rimRef.current.style.background = `conic-gradient(from 0deg, ${stops.join(', ')})`;
    },
    [cells, colors, rimRef],
  );

  const settle = useCallback(
    (px: number, py: number) => {
      let nearest: Cell | null = null;
      let nearestDist = Number.POSITIVE_INFINITY;
      for (const cell of cells) {
        const d = Math.hypot(cell.x - px, cell.y - py);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = cell;
        }
      }

      for (const cell of cells) {
        const node = nodes.current.get(cell.id);
        if (!node) continue;

        let mag = 1;
        let nudgeX = 0;
        let nudgeY = 0;
        let hot = false;

        if (mode === 'dock') {
          const d = Math.hypot(cell.x - px, cell.y - py);
          mag = 1 + dockAmp * Math.exp(-(d * d) / (2 * sigma * sigma));
        } else if (nearest && cell.id === nearest.id) {
          mag = 1 + focusAmp;
          hot = true;
        } else if (nearest) {
          const dx = cell.x - nearest.x;
          const dy = cell.y - nearest.y;
          const d = Math.hypot(dx, dy) || 1;
          const t = Math.max(0, 1 - d / rippleReach);
          const ease = t * t * t;
          mag = 1;
          nudgeX = (dx / d) * pushAmp * ease;
          nudgeY = (dy / d) * pushAmp * ease;
        }

        if (nearest && cell.id !== nearest.id) {
          const dx = cell.x - nearest.x;
          const dy = cell.y - nearest.y;
          const d = Math.hypot(dx, dy) || 1;
          const t = Math.max(0, 1 - d / (rippleReach * 1.5));
          const ringFactor = cell.ring ? cell.ring / 2 : 0;
          const ambientIntensity = t * t * 0.18 * (0.5 + ringFactor * 0.8);

          const hotColor = colors[nearest.id];
          if (hotColor && ambientIntensity > 0.01) {
            node.style.setProperty('--ambient-color', hotColor);
            node.style.setProperty('--ambient-opacity', ambientIntensity.toFixed(3));
          } else {
            node.style.setProperty('--ambient-color', 'transparent');
            node.style.setProperty('--ambient-opacity', '0');
          }
        } else if (hot) {
          node.style.setProperty('--ambient-color', 'transparent');
          node.style.setProperty('--ambient-opacity', '0');
        } else {
          node.style.setProperty('--ambient-color', 'transparent');
          node.style.setProperty('--ambient-opacity', '0');
        }

        node.style.setProperty('--mag', mag.toFixed(3));
        node.style.setProperty('--px', `${nudgeX.toFixed(2)}px`);
        node.style.setProperty('--py', `${nudgeY.toFixed(2)}px`);
        if (hot) node.setAttribute('data-hot', 'true');
        else node.removeAttribute('data-hot');
        if (lift) node.style.zIndex = String(1000 + Math.round(mag * 100));
      }

      buildRimGradient(nearest);

      const newHotId = nearest ? nearest.id : null;
      if (currentHotId.current !== newHotId) {
        currentHotId.current = newHotId;
        onHover?.(newHotId);
      }
    },
    [cells, colors, mode, sigma, rippleReach, pushAmp, lift, buildRimGradient, onHover],
  );

  useEffect(() => {
    if (!active) {
      relax();
      buildRimGradient(null);
    }
  }, [active, relax, buildRimGradient]);

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (!active) return;
      event.currentTarget.setAttribute('data-interacting', 'true');
      const box = event.currentTarget.getBoundingClientRect();
      const px = event.clientX - (box.left + box.width / 2);
      const py = event.clientY - (box.top + box.height / 2);
      if (frame.current !== null) return;
      frame.current = requestAnimationFrame(() => {
        frame.current = null;
        settle(px, py);
      });
    },
    [active, settle],
  );

  const onPointerLeave = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      event.currentTarget.removeAttribute('data-interacting');
      if (frame.current !== null) {
        cancelAnimationFrame(frame.current);
        frame.current = null;
      }
      relax();
      buildRimGradient(null);
    },
    [relax, buildRimGradient],
  );

  return { register, onPointerMove, onPointerLeave };
}
