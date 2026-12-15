import { Vector3 } from "three";

export interface Slider {
  origin: Vector3;
  size: Vector3;
  travel: Vector3;
  timber: boolean;
  group: number;
}
export const sliders: Slider[] = [];

// Stack each run on parallel tracks, leaving the corner free of posts.
function corner(
  x: number,
  y: number,
  z: number,
  width: number,
  depth: number,
  group: number,
) {
  const w = width / 4;
  for (let i = 0; i < 4; i++) {
    sliders.push({
      origin: new Vector3(x + w * (i + 0.5), y + 1.35, z - i * 0.055),
      size: new Vector3(w, 2.7, 0.038),
      travel: new Vector3(w * (3 - i), 0, 0),
      timber: false,
      group,
    });
  }
  const count = depth > 2 ? 3 : 5;
  const d = depth / count;
  for (let i = 0; i < count; i++) {
    sliders.push({
      origin: new Vector3(x - i * 0.052, y + 1.35, z - d * (i + 0.5)),
      size: new Vector3(0.038, 2.7, d),
      travel: new Vector3(0, 0, -d * (count - 1 - i)),
      timber: false,
      group,
    });
  }
}
corner(-1, 0, 13.2, 6, 1.2, 0);
corner(-9.6, 3.24, 12, 6.6, 3, 1);
sliders.push({
  origin: new Vector3(-3, 4.29, 5.75),
  size: new Vector3(0.06, 2.1, 1),
  travel: new Vector3(0, 0, -1),
  timber: true,
  group: 2,
});

export function doorTargets(x: number, y: number, z: number) {
  return [
    y < 2 && x > -3 && x < 6 && z > 10.9 && z < 15.4,
    y > 3 && x < -2 && z > 7.5 && z < 14.9,
    y > 3 && Math.abs(x + 3) < 1.65 && Math.abs(z - 5.75) < 1.15,
  ];
}
