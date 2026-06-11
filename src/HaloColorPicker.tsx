import {
  type CSSProperties,
  type KeyboardEvent,
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useControllableState } from './hooks/useControllableState';
import { useDismiss } from './hooks/useDismiss';
import { useFisheye } from './hooks/useFisheye';
import { describe, toCss } from './lib/color';
import { DEFAULT_PALETTE } from './lib/palette';
import type { Cell } from './lib/wheel';
import { buildWheel } from './lib/wheel';
import type { ColorInput, HaloColor } from './types';

const RIM = 3;
const PLATE_PAD = 16;

type StyleVars = CSSProperties & Record<string, string | number>;

export interface HaloColorPickerProps {
  value?: ColorInput;
  defaultValue?: ColorInput;
  swatches?: ColorInput[];
  onChange?: (color: HaloColor) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: 'click' | 'hover';
  closeOnSelect?: boolean;
  disabled?: boolean;
  coreSize?: number;
  swatchSize?: number;
  gap?: number;
  duration?: number;
  glow?: boolean;
  magnify?: 'none' | 'focus' | 'dock';
  placement?: 'top' | 'bottom' | 'auto';
  morph?: boolean;
  liftOnHover?: boolean;
  portal?: boolean;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

const HaloCell = memo(
  ({
    cell,
    colorInput,
    colorResolvedHex,
    fillCss,
    picked,
    isOpen,
    swatchSize,
    fisheyeRef,
    onPick,
  }: {
    cell: Cell;
    colorInput: ColorInput;
    colorResolvedHex: string;
    fillCss: string;
    picked: boolean;
    isOpen: boolean;
    swatchSize: number;
    fisheyeRef: (node: HTMLElement | null) => void;
    onPick: (color: ColorInput) => void;
  }) => {
    return (
      <button
        type="button"
        ref={fisheyeRef}
        data-cell=""
        className="halo-cell"
        role="option"
        aria-selected={picked}
        aria-label={colorResolvedHex}
        data-picked={picked}
        tabIndex={isOpen ? 0 : -1}
        style={
          {
            '--x': `${cell.x}px`,
            '--y': `${cell.y}px`,
            '--fill': fillCss,
            '--z': cell.z,
            '--ring': cell.ring,
            width: swatchSize,
            height: swatchSize,
            zIndex: cell.z,
          } as StyleVars
        }
        onClick={() => onPick(colorInput)}
      />
    );
  },
);
HaloCell.displayName = 'HaloCell';

export function HaloColorPicker({
  value,
  defaultValue = '#0a84ff',
  swatches = DEFAULT_PALETTE,
  onChange,
  open,
  defaultOpen = false,
  onOpenChange,
  trigger = 'click',
  closeOnSelect = true,
  disabled = false,
  coreSize = 28,
  swatchSize = 28,
  gap = 0,
  duration = 260,
  glow: _glow = true,
  magnify = 'focus',
  placement = 'auto',
  morph = true,
  liftOnHover = false,
  portal = true,
  label = 'Choose a color',
  className,
  style,
}: HaloColorPickerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const rimRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [selected, setSelected] = useControllableState<ColorInput>({ value, defaultValue });
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);

  const safeGap = Math.max(0, Math.min(gap, swatchSize * 0.5));
  const swatchesKey = JSON.stringify(swatches);
  const { cells, radius } = useMemo(
    () => buildWheel(swatches.length, swatchSize, safeGap),
    [swatches.length, swatchSize, safeGap],
  );

  const colors = useMemo(() => {
    try {
      const parsed = JSON.parse(swatchesKey) as ColorInput[];
      return parsed.map((c) => toCss(c));
    } catch {
      return [];
    }
  }, [swatchesKey]);
  const plateRadius = radius + swatchSize / 2 + PLATE_PAD;
  const diameter = plateRadius * 2;

  const magnifyOn = magnify !== 'none';
  const magnifyMode = magnify === 'dock' ? 'dock' : 'focus';
  const fisheye = useFisheye({
    cells,
    swatchSize,
    colors,
    active: magnifyOn && isOpen && !disabled,
    mode: magnifyMode,
    lift: liftOnHover,
    rimRef,
    onHover: setPreviewIndex,
  });

  useLayoutEffect(() => {
    if (!rimRef.current || cells.length === 0) return;
    const colorStops: { angle: number; color: string }[] = [];
    for (const cell of cells) {
      if (cell.ring !== 2) continue;
      const angle = ((Math.atan2(cell.x, -cell.y) * 180) / Math.PI + 360) % 360;
      colorStops.push({ angle, color: colors[cell.id] ?? 'transparent' });
    }
    colorStops.sort((a, b) => a.angle - b.angle);
    if (colorStops.length > 0 && colorStops[0]) {
      const stops = colorStops.map((s) => `${s.color} ${s.angle.toFixed(1)}deg`);
      stops.push(`${colorStops[0].color} 360deg`);
      rimRef.current.style.background = `conic-gradient(from 0deg, ${stops.join(', ')})`;
    }
  }, [cells, colors]);

  const close = useCallback(() => {
    setOpen(false);
    setPreviewIndex(null);
  }, [setOpen]);
  useDismiss(isOpen && trigger === 'click', rootRef, portalRef, close);

  const [pos, setPos] = useState<{
    place: 'top' | 'bottom' | 'center';
    shift: number;
    shiftY: number;
  }>({ place: 'top', shift: 0, shiftY: 0 });

  const [triggerRect, setTriggerRect] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);

  useLayoutEffect(() => {
    if (!rootRef.current) return;

    const updateRect = () => {
      if (!rootRef.current) return;
      const box = rootRef.current.getBoundingClientRect();
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;

      const newTop = box.top + window.scrollY;
      const newLeft = box.left + window.scrollX;

      setTriggerRect((prev) => {
        if (
          prev &&
          prev.top === newTop &&
          prev.left === newLeft &&
          prev.width === box.width &&
          prev.height === box.height
        ) {
          return prev;
        }
        return { top: newTop, left: newLeft, width: box.width, height: box.height };
      });

      const nudge = (center: number, viewport: number) => {
        if (center - plateRadius < 8) return 8 - (center - plateRadius);
        const limit = viewport - 8;
        return center + plateRadius > limit ? limit - (center + plateRadius) : 0;
      };

      if (morph) {
        setPos((prev) => {
          const shift = nudge(cx, window.innerWidth);
          const shiftY = nudge(cy, window.innerHeight);
          if (prev.place === 'center' && prev.shift === shift && prev.shiftY === shiftY)
            return prev;
          return { place: 'center', shift, shiftY };
        });
        return;
      }

      let place: 'top' | 'bottom' = placement === 'bottom' ? 'bottom' : 'top';
      if (placement === 'auto' && box.top < diameter + 18) place = 'bottom';

      setPos((prev) => {
        const shift = nudge(cx, window.innerWidth);
        if (prev.place === place && prev.shift === shift && prev.shiftY === 0) return prev;
        return { place, shift, shiftY: 0 };
      });
    };

    updateRect();

    if (isOpen) {
      window.addEventListener('scroll', updateRect, { capture: true, passive: true });
      window.addEventListener('resize', updateRect);
      return () => {
        window.removeEventListener('scroll', updateRect, { capture: true });
        window.removeEventListener('resize', updateRect);
      };
    }
  }, [isOpen, placement, morph, diameter, plateRadius]);

  useEffect(() => {
    const wheelEl = wheelRef.current;
    if (!wheelEl) return;
    const preventScroll = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    wheelEl.addEventListener('wheel', preventScroll, { passive: false });
    return () => wheelEl.removeEventListener('wheel', preventScroll);
  }, []);

  const pick = useCallback(
    (color: ColorInput) => {
      if (disabled) return;
      setSelected(color);
      onChange?.(describe(color));
      if (closeOnSelect) setOpen(false);
    },
    [disabled, setSelected, onChange, closeOnSelect, setOpen],
  );

  const toggle = useCallback(() => {
    if (!disabled) setOpen(!isOpen);
  }, [disabled, isOpen, setOpen]);

  const clearHoverTimer = () => {
    if (hoverTimer.current) {
      clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  };

  const onPointerEnter = () => {
    if (trigger !== 'hover' || disabled) return;
    clearHoverTimer();
    hoverTimer.current = setTimeout(() => setOpen(true), 90);
  };

  const onPointerLeave = () => {
    if (trigger !== 'hover' || disabled) return;
    clearHoverTimer();
    hoverTimer.current = setTimeout(() => setOpen(false), 180);
  };

  const onWheelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const buttons = Array.from(
      wheelRef.current?.querySelectorAll<HTMLButtonElement>('[data-cell]') ?? [],
    );
    if (buttons.length === 0) return;
    event.preventDefault();
    const here = buttons.indexOf(document.activeElement as HTMLButtonElement);
    let next: number;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = buttons.length - 1;
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
      next = (here + 1 + buttons.length) % buttons.length;
    else next = (here - 1 + buttons.length) % buttons.length;
    buttons[next]?.focus();
  };

  const onWheelPointerUp = useCallback(() => {
    if (previewIndex !== null && swatches[previewIndex] !== undefined) {
      pick(swatches[previewIndex]);
    }
  }, [previewIndex, swatches, pick]);

  const selectedHex = describe(selected).hex;
  const displayColor =
    previewIndex !== null && colors[previewIndex] ? colors[previewIndex] : toCss(selected);

  const popStyle: StyleVars = {
    '--shift': `${pos.shift}px`,
    '--shiftY': `${pos.shiftY}px`,
    '--dur': `${duration}ms`,
  };

  const popoverContent = (
    <div className="halo-pop" data-placement={pos.place} style={popStyle} aria-hidden={!isOpen}>
      <div className="halo-disc" style={{ width: diameter, height: diameter }}>
        <div ref={rimRef} className="halo-rim" />
        <div className="halo-plate" style={{ inset: RIM }} />
        <div
          ref={wheelRef}
          className="halo-wheel"
          role="listbox"
          aria-label={label}
          onPointerMove={fisheye.onPointerMove}
          onPointerLeave={fisheye.onPointerLeave}
          onPointerUp={onWheelPointerUp}
          onKeyDown={onWheelKeyDown}
        >
          {[...cells]
            .sort((a, b) => a.z - b.z)
            .map((cell) => {
              const color = swatches[cell.id];
              if (color === undefined) return null;
              const resolved = describe(color);
              const picked = resolved.hex === selectedHex;
              return (
                <HaloCell
                  key={cell.id}
                  cell={cell}
                  colorInput={color}
                  colorResolvedHex={resolved.hex}
                  fillCss={colors[cell.id] ?? ''}
                  picked={picked}
                  isOpen={isOpen}
                  swatchSize={swatchSize}
                  fisheyeRef={fisheye.register(cell.id)}
                  onPick={pick}
                />
              );
            })}
        </div>
      </div>
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={['halo-root', className].filter(Boolean).join(' ')}
      style={{ width: coreSize, height: coreSize, ...style }}
      data-open={isOpen}
      data-disabled={disabled}
      data-morph={morph}
      data-magnify={magnifyMode}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <button
        type="button"
        className="halo-core"
        style={{ '--fill': displayColor, width: coreSize, height: coreSize } as StyleVars}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-label={label}
        disabled={disabled}
        onClick={toggle}
      />

      {portal && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={portalRef}
              className="halo-root"
              data-open={isOpen}
              data-disabled={disabled}
              data-morph={morph}
              data-magnify={magnifyMode}
              style={{
                position: 'absolute',
                top: triggerRect?.top ?? 0,
                left: triggerRect?.left ?? 0,
                width: triggerRect?.width ?? 0,
                height: triggerRect?.height ?? 0,
                zIndex: 9999,
                pointerEvents: 'none',
                background: 'transparent',
              }}
            >
              {popoverContent}
            </div>,
            document.body,
          )
        : popoverContent}
    </div>
  );
}
