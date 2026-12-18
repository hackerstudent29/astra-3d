import grounds from "./grounds.json";
import * as T from "three";

export const waves = `
uniform float seconds;
uniform vec3 impact;
vec2 swell(vec2 p){
  float t=seconds;
  vec2 slope=vec2(sin(dot(p,vec2(3.2,5.5))+1.8*t),cos(dot(p,vec2(-4.1,2.7))-1.42*t));
  slope+=.46*vec2(cos(11.*p.x+8.*p.y-t),sin(15.*p.y+3.*p.x+t*2.2));
  slope+=.21*sin(p.yx*36.+slope+t*2.);
  vec2 offset=p-impact.xy;
  float age=t-impact.z;
  float ring=length(offset)-age*1.45;
  slope+=3.*offset/max(.02,length(offset))*sin(ring*25.)*exp(-ring*ring*4.-age*1.6);
  return slope;
}
float caustic(vec2 p){
  vec2 s=swell(p*1.25);
  return pow(max(0.,1.-abs(s.x+s.y)),4.);
}
`;

export function waterControls(
  canvas: HTMLCanvasElement,
  camera: T.PerspectiveCamera,
) {
  const cabinLight = new T.Uniform(0);
  const seconds = new T.Uniform(0);
  const impact = new T.Uniform(new T.Vector3(0, 0, -10));
  const ray = new T.Raycaster();
  const plane = new T.Plane(new T.Vector3(0, 1, 0), 0.05);
  canvas.addEventListener("pointerdown", (event) => {
    const bounds = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((event.clientX - bounds.left) * 2) / bounds.width - 1,
        1 - ((event.clientY - bounds.top) * 2) / bounds.height,
      ),
      camera,
    );
    const p = ray.ray.intersectPlane(plane, new T.Vector3());
    if (p && Math.abs(p.x + 1) < 8.92 && Math.abs(p.z - 18.5) < 2.45)
      impact.value.set(p.x, p.z, seconds.value);
  });
  return { seconds, impact, cabinLight };
}
export type WaterUniforms = ReturnType<typeof waterControls>;

export function waterMaterial(
  material: T.MeshStandardMaterial,
  uniforms: WaterUniforms,
  bay: boolean,
) {
  material.roughness = bay ? 0.16 : 0.08;
  material.metalness = 0.42;
  material.color.setHex(bay ? 0x24667a : 0x127b90);
  material.customProgramCacheKey = () => (bay ? "bay" : "basin");
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader =
      "varying vec3 waterPoint;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `
    waterPoint=(modelMatrix * instanceMatrix * vec4(transformed,1.)).xyz;
    #include <project_vertex>
  `,
      );
    shader.fragmentShader =
      "uniform float cabinLight;\n" +
      waves +
      "varying vec3 waterPoint;\n" +
      shader.fragmentShader
        .replace(
          "#include <normal_fragment_maps>",
          `
    #include <normal_fragment_maps>
    vec2 slope=swell(waterPoint.xz)*${bay ? ".082" : ".035"};
    normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y));
  `,
        )
        .replace(
          "#include <emissivemap_fragment>",
          `
    #include <emissivemap_fragment>
    float edge=${bay ? "abs(waterPoint.z-26.)" : "abs(waterPoint.z-20.94)"};
    diffuseColor.rgb+=vec3(.22,.34,.36)*exp(-edge*6.)*caustic(waterPoint.xz);
    ${
      bay
        ? `
    // Project the warm window bands down the reflected sight line.
    vec3 sight=normalize(waterPoint-cameraPosition);
    vec2 hull=vec2(${Number(grounds.yacht[1]).toFixed(2)},${Number(grounds.yacht[3]).toFixed(2)});
    vec2 local=waterPoint.xz-hull;
    float dist=-2.83-local.y;
    float reach=dist/max(.02,sight.z);
    float column=local.x+reach*(sight.x+slope.x*.72);
    float altitude=reach*(-sight.y+slope.y*.86);
    float lit=(1.-smoothstep(4.8,5.9,abs(column+3.3)))*smoothstep(.06,.33,fract(column));
    float bands=exp(-1.6*abs(altitude-1.39))+.47*exp(-1.34*abs(altitude-3.14));
    totalEmissiveRadiance+=cabinLight*vec3(.92,.42,.14)*lit*bands*step(0.,dist)*step(.01,sight.z);
    `
        : ""
    }
  `,
        );
  };
}
