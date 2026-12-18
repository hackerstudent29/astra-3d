import grounds from "./grounds.json";
import data from "./interiors.json";

export type Item = [
  name: string,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  angle?: number,
  finish?: string,
];
export const rooms = data as unknown as Record<
  string,
  { camera: number[]; items: Item[] }
>;
export const outdoorItems = [
  ...grounds.furniture,
  grounds.vehicle,
  grounds.yacht,
] as Item[];
export const furnishings = [
  ...Object.values(rooms).flatMap((r) => r.items),
  ...outdoorItems,
];

export function footprint([name, x, y, z, w, h, d, angle = 0]: Item) {
  if (
    name === "rugRectangle" ||
    (y > 0.1 && Math.abs(y - 3.24) > 0.1) ||
    h < 0.1
  )
    return;
  const scale = name.startsWith("potted") ? 0.55 : 0.94;
  return {
    x,
    y: y + h / 2,
    z,
    w: w * scale,
    h,
    d: d * scale,
    angle: (angle * Math.PI) / 180,
  };
}
