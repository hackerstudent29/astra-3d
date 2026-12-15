import {
  Quaternion,
  BoxGeometry,
  Euler,
  Float32BufferAttribute,
  Vector3,
} from "three";
import { parts, type Part } from "./shell";
import lights from "./lights.json";

export const downlights = lights.rows.flatMap((row) =>
  row.x.flatMap((x) => row.z.map((z) => new Vector3(x, row.y, z))),
);
export const atlasWidth = 1024;
export function worldBox(part: Part) {
  return new BoxGeometry(...part.size)
    .applyQuaternion(new Quaternion().setFromEuler(new Euler(...part.rotation)))
    .translate(...part.center);
}

export function makeAtlas() {
  const meshes = new Map<Part, BoxGeometry>();
  const charts = [];
  let x = 0,
    y = 0,
    row = 0;
  for (const part of parts) {
    if (["invisible", "glass", "bay", "water", "frame"].includes(part.finish))
      continue;
    const geometry = worldBox(part);
    meshes.set(part, geometry);
    const coords = [];
    const vertex = (i: number) =>
      new Vector3().fromBufferAttribute(geometry.attributes.position, i);
    for (let i = 0; i < 24; i += 4) {
      const origin = vertex(i),
        u = vertex(i + 1).sub(origin),
        v = vertex(i + 2).sub(origin);
      const normal = new Vector3().fromBufferAttribute(
        geometry.attributes.normal,
        i,
      );
      const w = Math.ceil(u.length() * 5) + 1,
        h = Math.ceil(v.length() * 5) + 1;
      if (x + w > atlasWidth) {
        x = 0;
        y += row;
        row = 0;
      }
      charts.push({ origin, u, v, normal, x, y, w, h });
      for (const [s, t] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ])
        coords.push(x + 0.5 + s * (w - 1), y + 0.5 + t * (h - 1));
      x += w;
      row = Math.max(row, h);
    }
    geometry.setAttribute("uv1", new Float32BufferAttribute(coords, 2));
  }
  const height = y + row;
  for (const geometry of meshes.values()) {
    const attr = geometry.attributes.uv1;
    for (let i = 0; i < attr.count; i++)
      attr.setXY(i, attr.getX(i) / atlasWidth, attr.getY(i) / height);
  }
  return { height, charts, meshes };
}
