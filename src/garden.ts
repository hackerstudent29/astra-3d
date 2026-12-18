import * as T from "three";
import grounds from "./grounds.json";

type Plant = [x: number, y: number, z: number, height: number];
type GetModel = (name: string) => Promise<T.Group>;

export function garden(
  scene: T.Scene,
  renderer: T.WebGLRenderer,
  model: GetModel,
  lights: T.Uniform<number>,
) {
  const time = new T.Uniform(0);
  const lawn: T.InstancedMesh[] = [];
  const markers = new T.MeshStandardMaterial({
    color: 0xffedd9,
    emissive: 0xffc47d,
  });
  const slab = new T.MeshStandardMaterial({ color: 0xd2caba, roughness: 0.8 });
  const basalt = new T.MeshStandardMaterial({ color: 0x37383b });
  const cube = new T.BoxGeometry();
  function batch(
    material: T.Material,
    positions: T.Vector3[],
    w: number,
    h: number,
    d: number,
  ) {
    const mesh = new T.InstancedMesh(cube, material, positions.length);
    positions.forEach((p, i) =>
      mesh.setMatrixAt(i, new T.Matrix4().makeScale(w, h, d).setPosition(p)),
    );
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  const paving = [],
    edges = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      const point = new T.Vector3(side * 12, -0.015, -3 + i * 0.92);
      paving.push(point);
      if (i % 3 === 0)
        edges.push(point.clone().add(new T.Vector3(side * 0.76, 0.045, 0)));
    }
    for (let i = 0; i < 6; i++)
      paving.push(new T.Vector3(side * (6.52 + i), -0.015, -3));
  }
  batch(slab, paving, 1, 0.055, 0.8);
  batch(basalt, edges, 0.14, 0.1, 0.3);
  batch(
    markers,
    edges.map((p) => p.clone().add(new T.Vector3(0, 0.051, 0))),
    0.12,
    0.012,
    0.28,
  );
  let seed = 391;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  async function plant(name: string, plants: Plant[], isGrass = false) {
    const source = await model(name);
    if (name === "palm") source.rotation.x = -Math.PI / 2;
    const bounds = new T.Box3().setFromObject(source, true);
    const size = bounds.getSize(new T.Vector3());
    const pivot = bounds.getCenter(new T.Vector3());
    pivot.y = bounds.min.y;
    if (name === "palm") pivot.set(0, 0, 0);
    const transforms = plants.map(([x, y, z, h]) => {
      const matrix = new T.Matrix4().makeRotationY(random() * Math.PI * 2);
      const scale = h / size.y;
      return matrix
        .scale(new T.Vector3(scale, scale, scale))
        .setPosition(x, y, z)
        .multiply(
          new T.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z),
        );
    });
    source.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      const mat = o.material.clone() as T.MeshStandardMaterial;
      mat.transparent = false;
      mat.depthWrite = true;
      mat.side = T.DoubleSide;
      mat.alphaTest = 0.44;
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.windClock = time;
        shader.vertexShader =
          "uniform float windClock;\n" +
          shader.vertexShader.replace(
            "#include <project_vertex>",
            `
         vec4 windBase=instanceMatrix*vec4(transformed,1.);
         float elevation=max(0.,windBase.y-instanceMatrix[3].y);
         windBase.x+=sin(windClock*1.35+windBase.z*.87+windBase.x*.62)*elevation*${isGrass ? "0.19" : "0.012"};
         vec4 mvPosition=modelViewMatrix*windBase;
         gl_Position=projectionMatrix*mvPosition;
       `,
          );
      };
      mat.customProgramCacheKey = () => name;
      const mesh = new T.InstancedMesh(o.geometry, mat, plants.length);
      transforms.forEach((m, i) =>
        mesh.setMatrixAt(i, m.clone().multiply(o.matrixWorld)),
      );
      mesh.castShadow = !isGrass;
      mesh.receiveShadow = true;
      if (isGrass) lawn.push(mesh);
      scene.add(mesh);
    });
    renderer.shadowMap.needsUpdate = true;
  }
  const palms = grounds.palms as Plant[];
  const shrubs: Plant[] = [],
    ferns: Plant[] = [],
    grass: Plant[] = [];
  for (const [x, y, z] of palms) {
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3;
      ferns.push([
        x + 0.45 * Math.cos(a),
        y - 0.025,
        z + 0.31 * Math.sin(a),
        0.25 + random() * 0.12,
      ]);
    }
  }
  for (let i = 0; i < 23; i++) {
    for (const side of [-1, 1]) {
      shrubs.push([side * 16.75, -0.04, -6 + 0.68 * i, 0.51 + random() * 0.16]);
    }
  }
  for (let i = 0; i < 840; i++) {
    grass.push([
      -17 + 34 * random(),
      -0.66,
      22.2 + 3.56 * random(),
      0.046 + random() * 0.032,
    ]);
  }
  for (let i = 0; i < 250; i++) {
    grass.push([12.4 + 5 * random(), -0.66, 16.55 + 5.5 * random(), 0.065]);
  }
  void Promise.all([
    plant("palm", palms),
    plant("fern_02", ferns),
    plant("wild_rooibos_bush", shrubs),
    plant("grass_bermuda_01", grass, true),
  ]).catch(console.error);
  return (position: T.Vector3) => {
    time.value = performance.now() * 0.001;
    markers.emissiveIntensity = lights.value * 4;
    for (const mesh of lawn) mesh.visible = position.z > 5 && position.y < 12;
  };
}
