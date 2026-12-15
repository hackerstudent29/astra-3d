import { Vector3, Ray, DoubleSide } from "three";
import { MeshBVH } from "three-mesh-bvh";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { PNG } from "pngjs";
import { writeFileSync } from "node:fs";
import { makeAtlas, atlasWidth, downlights } from "../src/lightmap";

const { height, charts, meshes } = makeAtlas();
const bvh = new MeshBVH(mergeGeometries([...meshes.values()]));
const image = new PNG({ width: atlasWidth, height });
const ray = new Ray(),
  delta = new Vector3();
const lamps = downlights.map((p) => p.clone().add(new Vector3(0, -0.12, 0)));
function direct(point: Vector3, normal: Vector3) {
  let flux = 0;
  for (const lamp of lamps) {
    delta.subVectors(lamp, point);
    const d2 = delta.lengthSq();
    if (delta.y <= 0 || d2 > 36 || delta.dot(normal) <= 0) continue;
    const distance = Math.sqrt(d2);
    ray.set(point, delta.divideScalar(distance));
    if (!bvh.raycastFirst(ray, DoubleSide, 0.002, distance))
      flux += (10 * delta.y * delta.dot(normal)) / (d2 + 0.6);
  }
  return flux;
}
// Deterministic cosine-weighted rays for visibility and one diffuse bounce.
const samples = 32;
const rays = Array.from({ length: samples }, (_, i) => {
  const a = i * 2.39996323,
    r = Math.sqrt((i + 0.5) / samples);
  return new Vector3(r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r));
});
const byte = (v: number) => Math.min(255, Math.round(255 * v));
for (const { origin, u, v, normal, x, y, w, h } of charts) {
  const directions = rays.map((d) =>
    normal
      .clone()
      .multiplyScalar(d.z)
      .addScaledVector(u, d.x / u.length())
      .addScaledVector(v, d.y / v.length()),
  );
  const point = new Vector3();
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      point
        .copy(origin)
        .addScaledVector(u, (i + 0.08) / (w - 0.84))
        .addScaledVector(v, (j + 0.08) / (h - 0.84))
        .addScaledVector(normal, 0.012);
      let sky = 0,
        occlusion = 0,
        bounce = 0;
      for (const direction of directions) {
        ray.set(point, direction);
        const hit = bvh.raycastFirst(ray, DoubleSide, 0.002, 25);
        if (!hit) {
          sky += direction.y > 0 ? 1 : 0.28;
          continue;
        }
        occlusion += Math.max(0, 1 - hit.distance / 1.8);
        if (
          hit.face &&
          hit.distance < 9 &&
          hit.face.normal.dot(direction) < 0
        ) {
          bounce += direct(
            hit.point.addScaledVector(hit.face.normal, 0.01),
            hit.face.normal,
          );
        }
      }
      const offset = 4 * ((y + j) * atlasWidth + x + i);
      image.data[offset] = byte(
        (1 - (0.85 * occlusion) / samples) * (0.2 + (0.8 * sky) / samples),
      );
      image.data[offset + 1] = byte(
        Math.sqrt((direct(point, normal) + (0.52 * bounce) / samples) / 9),
      );
      image.data[offset + 2] = byte(1 - occlusion / samples);
      image.data[offset + 3] = 255;
    }
}
writeFileSync("public/light/baked.png", PNG.sync.write(image));
console.log(charts.length, "charts", atlasWidth, height);
