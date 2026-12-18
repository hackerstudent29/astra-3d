import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Finishes } from "./interiors";
import { rooms } from "./layout";

// Fixed fittings are merged by finish. Only the fabric and fan rotors move.
export function millwork(
  scene: T.Scene,
  f: Finishes,
  level: T.Uniform<number>,
) {
  const brass = new T.MeshStandardMaterial({
    color: 0xd4a16b,
    metalness: 0.85,
    roughness: 0.26,
  });
  const bronze = new T.MeshStandardMaterial({
    color: 0x332c29,
    metalness: 0.61,
    roughness: 0.34,
  });
  const walnut = new T.MeshStandardMaterial({ ...f.wood, color: 0xbb8964 });
  const pearl = new T.MeshStandardMaterial({
    color: 0xf3ede4,
    roughness: 0.32,
  });
  const onyx = new T.MeshStandardMaterial({ ...f.marble, color: 0x686563 });
  const milk = new T.MeshStandardMaterial({
    color: 0xffefd5,
    emissive: 0xffbb74,
  });
  const cove = new T.MeshStandardMaterial({
    color: 0xffebcc,
    emissive: 0xffb673,
  });
  const fabric = new T.MeshPhysicalMaterial({
    ...f.linen,
    color: 0xfff1dc,
    side: T.DoubleSide,
    sheen: 0.78,
    sheenColor: new T.Color(0xffdeb5),
    roughness: 0.91,
  });
  const bins = new Map<T.Material, T.BufferGeometry[]>();
  function fix(
    m: T.Material,
    g: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
  ) {
    if (!bins.has(m)) bins.set(m, []);
    bins.get(m)!.push((g.index ? g.toNonIndexed() : g).translate(x, y, z));
  }
  function bar(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    fix(
      m,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      x,
      y,
      z,
    );
  }
  const curtains: T.Mesh[] = [];
  for (const [left, right, floor, z, height] of [
    [-10.9, -1.18, 0, 11.8, 2.68],
    [5.12, 10.9, 0, 11.8, 2.68],
    [-0.88, 4.88, 0, 12.83, 5.89],
    [-9.5, -3.12, 3.24, 11.65, 2.68],
    [5.96, 10.01, 3.24, 14.17, 2.68],
  ]) {
    bar(
      bronze,
      (left + right) / 2,
      floor + height,
      z,
      right - left,
      0.041,
      0.099,
    );
    for (const side of [-1, 1]) {
      const g = new T.PlaneGeometry(1, height - 0.041, 96, 14);
      const { position: p, uv } = g.attributes;
      for (let i = 0; i < p.count; i++) {
        const t = uv.getX(i),
          v = uv.getY(i),
          a = t * Math.PI * 16 + 0.48 * Math.sin(v * 4 + t * 6);
        p.setXYZ(
          i,
          t * (1.09 - 0.09 * v) * side,
          p.getY(i),
          (0.064 + 0.021 * (1 - v)) * Math.cos(a) + 0.013 * Math.sin(2 * a),
        );
        uv.setXY(i, t * 1.3, v * height);
      }
      g.computeVertexNormals();
      const curtain = new T.Mesh(g, fabric);
      curtain.position.set(side === 1 ? left : right, floor + height * 0.5, z);
      curtain.receiveShadow = true;
      scene.add(curtain);
      curtains.push(curtain);
    }
  }
  const rotors: T.Group[] = [];
  for (const [x, y, z, r] of [
    [8, 2.7, 9.51, 0.74],
    [-7.47, 5.94, 9.69, 0.93],
    [7.6, 5.94, 9.9, 0.83],
    [2, 5.94, 10.4, 1.19],
    [-14, 2.72, 13.53, 0.84],
  ]) {
    fix(brass, new T.CylinderGeometry(0.034, 0.034, 0.215), x, y - 0.1, z);
    fix(bronze, new T.CylinderGeometry(0.142, 0.126, 0.114), x, y - 0.21, z);
    fix(
      milk,
      new T.SphereGeometry(0.104, 24, 12).scale(1, 0.41, 1),
      x,
      y - 0.267,
      z,
    );
    const hub = new T.Group();
    hub.position.set(x, y - 0.211, z);
    for (let i = 0; i < 3; i++) {
      const blade = new T.Mesh(
        new RoundedBoxGeometry(r, 0.034, 0.167, 2, 0.016),
        walnut,
      );
      const angle = (i * Math.PI * 2) / 3;
      blade.rotation.order = "YXZ";
      blade.rotation.set(0.17, angle, 0);
      blade.position.set(
        r * 0.55 * Math.cos(angle),
        0,
        -r * 0.55 * Math.sin(angle),
      );
      hub.add(blade);
    }
    scene.add(hub);
    rotors.push(hub);
    if (x === -14) continue;
    // Inset perimeter reveal with a luminous inner lip
    const width = x === 2 ? 4.82 : 4.21,
      depth = x === 2 ? 3.45 : 3.48;
    for (const s of [-1, 1]) {
      for (const [m, offset, h] of [
        [bronze, 0, 0.034],
        [cove, 0.042, 0.026],
      ] as const) {
        bar(
          m,
          x,
          y - 0.018,
          z + s * (depth / 2 - offset),
          width - 2 * offset,
          h,
          0.032,
        );
        bar(
          m,
          x + s * (width / 2 - offset),
          y - 0.018,
          z,
          0.032,
          h,
          depth - 2 * offset,
        );
      }
    }
  }
  for (const [room, data] of Object.entries(rooms)) {
    for (const [name, x, y, z, w, h, d] of data.items) {
      if (name === "@vent") {
        const side = d > w;
        const length = Math.max(w, d);
        const face = (
          m: T.Material,
          u: number,
          v: number,
          depth: number,
          width: number,
          height: number,
          thickness: number,
          r = 0,
        ) =>
          bar(
            m,
            x + (side ? -depth : u),
            y + v,
            z + (side ? u : depth),
            side ? thickness : width,
            height,
            side ? width : thickness,
            r,
          );
        face(
          room === "Bedroom 2" ? bronze : pearl,
          0,
          h / 2,
          0,
          length,
          h,
          0.207,
          0.044,
        );
        face(bronze, 0, 0.062, 0.102, length - 0.112, 0.069, 0.013);
        for (let i = 0; i < 3; i++)
          face(onyx, 0, 0.04 + 0.021 * i, 0.112, length - 0.135, 0.006, 0.013);
        face(brass, 0, 0.114, 0.104, length - 0.093, 0.005, 0.004);
        face(cove, length * 0.385, 0.168, 0.104, 0.045, 0.008, 0.006);
      }
      if (name.startsWith("lampRound")) {
        const tall = h > 1,
          shade = tall ? 0.28 : h * 0.44;
        fix(
          onyx,
          new T.CylinderGeometry(w * 0.28, w * 0.37, 0.052, 36),
          x,
          y + 0.026,
          z,
        );
        fix(
          brass,
          new T.CylinderGeometry(0.012, 0.022, h - shade * 0.58, 24),
          x,
          y + (h - shade * 0.58) / 2,
          z,
        );
        const shape =
          room === "Bedroom 2"
            ? new T.CylinderGeometry(w * 0.32, w * 0.49, shade, 40)
            : new T.SphereGeometry(w * 0.48, 32, 16).scale(
                1,
                shade / (w * 0.96),
                1,
              );
        fix(milk, shape, x, y + h - shade * 0.5, z);
        fix(
          brass,
          new T.CylinderGeometry(w * 0.18, w * 0.18, 0.03),
          x,
          y + h - shade,
          z,
        );
      }
    }
  }
  // Foyer pendant cluster below the fixed roof, clear of the stair and bridge
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      x = -2.14 + 0.49 * Math.cos(a),
      z = 1.23 + 0.5 * Math.sin(a),
      drop = 1.18 + i * 0.256;
    fix(
      brass,
      new T.CylinderGeometry(0.006, 0.006, drop, 8),
      x,
      5.94 - drop / 2,
      z,
    );
    fix(milk, new T.SphereGeometry(0.15, 24, 16), x, 5.94 - drop, z);
    fix(
      brass,
      new T.TorusGeometry(0.164, 0.009, 8, 36).rotateY(a),
      x,
      5.94 - drop,
      z,
    );
  }
  for (const [material, shapes] of bins) {
    const mesh = new T.Mesh(mergeGeometries(shapes), material);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  const bounce = new T.PointLight(0xffce94, 0, 4);
  bounce.position.set(-10.21, 1.94, 9);
  scene.add(bounce);
  return (p: T.Vector3) => {
    const t = performance.now() * 0.001;
    milk.emissiveIntensity = level.value * 1.72;
    cove.emissiveIntensity = level.value * 3.5;
    bounce.intensity = level.value * 3.9;
    rotors.forEach((hub, i) => (hub.rotation.y = t * (0.64 + i * 0.06)));
    curtains.forEach((cloth, i) => {
      const dist = Math.hypot(p.x - cloth.position.x, p.z - cloth.position.z);
      cloth.scale.x =
        0.31 +
        0.65 * T.MathUtils.smoothstep(dist, 0.94, 3.1) +
        0.014 * Math.sin(t + i);
    });
  };
}
