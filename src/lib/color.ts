import type { Channels, ColorInput, HaloColor, Hsl } from '../types';

const clamp = (value: number, low: number, high: number): number =>
  value < low ? low : value > high ? high : value;

const toByte = (value: number): number => clamp(Math.round(value), 0, 255);

const pad2 = (value: number): string => value.toString(16).padStart(2, '0');

function widen(hex: string): string {
  if (hex.length === 3 || hex.length === 4) {
    return hex
      .split('')
      .map((ch) => ch + ch)
      .join('');
  }
  return hex;
}

function fromHex(raw: string): Channels | null {
  const hex = widen(raw.replace(/^#/, '').trim());
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(hex)) return null;
  return {
    r: Number.parseInt(hex.slice(0, 2), 16),
    g: Number.parseInt(hex.slice(2, 4), 16),
    b: Number.parseInt(hex.slice(4, 6), 16),
    a: hex.length === 8 ? Number.parseInt(hex.slice(6, 8), 16) / 255 : 1,
  };
}

function numbers(source: string): number[] {
  const inside = source.slice(source.indexOf('(') + 1, source.lastIndexOf(')'));
  return inside
    .split(/[\s,/]+/)
    .filter(Boolean)
    .map((token) => Number.parseFloat(token));
}

function hueToChannel(p: number, q: number, t: number): number {
  let temp = t;
  if (temp < 0) temp += 1;
  if (temp > 1) temp -= 1;
  if (temp < 1 / 6) return p + (q - p) * 6 * temp;
  if (temp < 1 / 2) return q;
  if (temp < 2 / 3) return p + (q - p) * (2 / 3 - temp) * 6;
  return p;
}

function hslToChannels({ h, s, l, a = 1 }: Hsl): Channels {
  const hue = (((h % 360) + 360) % 360) / 360;
  const sat = clamp(s, 0, 100) / 100;
  const lum = clamp(l, 0, 100) / 100;

  if (sat === 0) {
    const flat = toByte(lum * 255);
    return { r: flat, g: flat, b: flat, a: clamp(a, 0, 1) };
  }

  const q = lum < 0.5 ? lum * (1 + sat) : lum + sat - lum * sat;
  const p = 2 * lum - q;
  return {
    r: toByte(hueToChannel(p, q, hue + 1 / 3) * 255),
    g: toByte(hueToChannel(p, q, hue) * 255),
    b: toByte(hueToChannel(p, q, hue - 1 / 3) * 255),
    a: clamp(a, 0, 1),
  };
}

function channelsToHsl({ r, g, b, a }: Channels): Required<Hsl> {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const span = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (span !== 0) {
    s = l > 0.5 ? span / (2 - max - min) : span / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / span + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / span + 2;
        break;
      default:
        h = (rn - gn) / span + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
    a,
  };
}

export function readColor(input: ColorInput): Channels {
  if (typeof input === 'object') {
    if ('r' in input) {
      return {
        r: toByte(input.r),
        g: toByte(input.g),
        b: toByte(input.b),
        a: clamp(input.a ?? 1, 0, 1),
      };
    }
    return hslToChannels(input);
  }

  const text = input.trim().toLowerCase();

  if (text.startsWith('#')) {
    return fromHex(text) ?? { r: 0, g: 0, b: 0, a: 1 };
  }

  if (text.startsWith('rgb')) {
    const [r = 0, g = 0, b = 0, a = 1] = numbers(text);
    return { r: toByte(r), g: toByte(g), b: toByte(b), a: clamp(a, 0, 1) };
  }

  if (text.startsWith('hsl')) {
    const [h = 0, s = 0, l = 0, a = 1] = numbers(text);
    return hslToChannels({ h, s, l, a });
  }

  return { r: 0, g: 0, b: 0, a: 1 };
}

function toHex({ r, g, b, a }: Channels): string {
  const base = `#${pad2(toByte(r))}${pad2(toByte(g))}${pad2(toByte(b))}`;
  return a < 1 ? base + pad2(toByte(a * 255)) : base;
}

const trimAlpha = (a: number): string => Number.parseFloat(a.toFixed(3)).toString();

export function describe(input: ColorInput): HaloColor {
  const channels = readColor(input);
  const { r, g, b, a } = channels;
  const { h, s, l } = channelsToHsl(channels);
  return {
    hex: toHex(channels),
    rgb: `rgb(${r}, ${g}, ${b})`,
    rgba: `rgba(${r}, ${g}, ${b}, ${trimAlpha(a)})`,
    hsl: `hsl(${h}, ${s}%, ${l}%)`,
    hsla: `hsla(${h}, ${s}%, ${l}%, ${trimAlpha(a)})`,
    r,
    g,
    b,
    a,
    h,
    s,
    l,
  };
}

export function toCss(input: ColorInput): string {
  const { r, g, b, a } = readColor(input);
  return `rgba(${r}, ${g}, ${b}, ${trimAlpha(a)})`;
}
