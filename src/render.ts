import { sliders } from "./sliders";
import * as T from "three";
import { MeshBVH } from "three-mesh-bvh";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { parts, finishes } from "./shell";

export function createScene(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(64, 1, 0.035, 650);
  scene.background = new T.Color(0xd4e3eb);
  scene.fog = new T.FogExp2(0xd6e2ec, 0.0105);
  const sky = new T.Mesh(
    new T.SphereGeometry(490, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 dir;
    void main(){
      vec3 n=normalize(dir);
      float glow=pow(max(0.,dot(n,normalize(vec3(-1.,.15,.4)))),14.);
      gl_FragColor=vec4(mix(vec3(.93,.91,.88),vec3(.23,.57,.83),pow(max(n.y,0.),.45))+glow*vec3(.25,.1,.025),1.);
    }`,
    }),
  );
  scene.add(sky, new T.HemisphereLight(0xe0efff, 0xffe8d5, 1.65));
  const sun = new T.DirectionalLight(0xffe1bc, 3);
  sun.position.set(-24, 20, 27);
  sun.target.position.set(0, 0, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -28,
    right: 28,
    bottom: -26,
    top: 26,
    near: 0.5,
    far: 85,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.012;
  scene.add(sun, sun.target);
  const cube = new T.BoxGeometry();
  const collision: T.BufferGeometry[] = [];
  for (const [name, color] of Object.entries(finishes)) {
    if (name === "invisible") continue;
    const glass = name === "glass";
    const water = name === "water" || name === "bay";
    const material = new T.MeshStandardMaterial({
      color,
      roughness: glass || water ? 0.15 : 0.78,
      transparent: glass,
      opacity: glass ? 0.29 : 1,
      depthWrite: !glass,
    });
    const batch = parts.filter((p) => p.finish === name);
    const mesh = new T.InstancedMesh(cube, material, batch.length);
    mesh.castShadow = !glass && !water;
    mesh.receiveShadow = !glass;
    batch.forEach(({ center, size, rotation, solid }, index) => {
      const matrix = new T.Matrix4().compose(
        new T.Vector3(...center),
        new T.Quaternion().setFromEuler(new T.Euler(...rotation)),
        new T.Vector3(...size),
      );
      mesh.setMatrixAt(index, matrix);
      if (solid) collision.push(cube.clone().applyMatrix4(matrix));
    });
    scene.add(mesh);
  }
  const trim = new T.MeshStandardMaterial({ color: finishes.frame });
  const leaves = sliders.map(({ size, timber }) => {
    const group = new T.Group();
    const pane = new T.Mesh(
      cube,
      new T.MeshStandardMaterial({
        color: timber ? finishes.wood : finishes.glass,
        transparent: !timber,
        opacity: timber ? 1 : 0.32,
        roughness: 0.16,
      }),
    );
    pane.scale.copy(size);
    group.add(pane);
    if (!timber) {
      const axis = size.x > size.z ? "x" : "z";
      for (const side of [-1, 1]) {
        const edge = new T.Mesh(cube, trim);
        edge.scale.set(0.044, size.y, 0.044);
        edge.position[axis] = (side * (size[axis] - 0.044)) / 2;
        group.add(edge);
      }
    }
    scene.add(group);
    return group;
  });
  const bvh = new MeshBVH(mergeGeometries(collision));
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener("resize", resize);
  return {
    camera,
    bvh,
    draw(positions: T.Vector3[]) {
      leaves.forEach((leaf, i) => leaf.position.copy(positions[i]));
      sky.position.copy(camera.position);
      renderer.render(scene, camera);
    },
  };
}
