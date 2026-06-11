export interface Cell {
  id: number;
  ring: number;
  x: number;
  y: number;
  z: number;
}

export interface Wheel {
  cells: Cell[];
  radius: number;
}

const TOP = -Math.PI / 2;

function ringsFor(count: number): number {
  let placed = 0;
  let ring = 0;
  while (placed < count) {
    placed += ring === 0 ? 1 : 6 * ring;
    ring += 1;
  }
  return ring - 1;
}

export function buildWheel(count: number, swatchSize: number, gap = 0): Wheel {
  const cells: Cell[] = [];
  if (count <= 0) return { cells, radius: 0 };

  const step = swatchSize * 0.72 + gap;
  const ringCount = ringsFor(count);
  let placed = 0;
  let ring = 0;

  while (placed < count) {
    const capacity = ring === 0 ? 1 : 6 * ring;
    const here = Math.min(capacity, count - placed);
    const radius = ring * step;
    const layer = (ringCount - ring) * 100;

    for (let i = 0; i < here; i += 1) {
      const theta = TOP + (i * 2 * Math.PI) / here;
      const fromTop = Math.min(i, here - i);
      cells.push({
        id: placed + i,
        ring,
        x: ring === 0 ? 0 : Math.cos(theta) * radius,
        y: ring === 0 ? 0 : Math.sin(theta) * radius,
        z: layer + fromTop,
      });
    }

    placed += here;
    ring += 1;
  }

  let radius = 0;
  for (const cell of cells) radius = Math.max(radius, Math.hypot(cell.x, cell.y));
  return { cells, radius };
}
