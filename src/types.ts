export interface Channels {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface Hsl {
  h: number;
  s: number;
  l: number;
  a?: number;
}

export type ColorInput = string | { r: number; g: number; b: number; a?: number } | Hsl;

export interface HaloColor {
  hex: string;
  rgb: string;
  rgba: string;
  hsl: string;
  hsla: string;
  r: number;
  g: number;
  b: number;
  a: number;
  h: number;
  s: number;
  l: number;
}
