import { waves, type WaterUniforms } from "./water";
import * as T from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import lights from "./lights.json";

function poolReflection(
  scene: T.Scene,
  lamps: T.Uniform<number>,
  water: WaterUniforms,
) {
  const pool = new Reflector(new T.PlaneGeometry(17.83, 4.89), {
    textureWidth: 768,
    textureHeight: 512,
    clipBias: 0.002,
    multisample: 0,
  });
  pool.position.set(-1, -0.047, 18.5);
  pool.rotation.x = -Math.PI / 2;
  const material = pool.material as T.ShaderMaterial;
  Object.assign(material.uniforms, water);
  material.uniforms.lampLevel = lamps;
  material.uniforms.poolLamps = { value: lights.poolX };
  material.vertexShader =
    "varying vec2 surface;\n" +
    material.vertexShader.replace(
      "void main() {",
      "void main() { surface = position.xy;",
    );
  material.fragmentShader =
    waves +
    `varying vec2 surface;
 uniform float lampLevel;
 uniform float poolLamps[6];
 ` +
    material.fragmentShader
      .replace(
        "vec4 base = texture2DProj( tDiffuse, vUv );",
        `
      vec2 p=vec2(surface.x-1.,18.5-surface.y);
      vec2 slope=swell(p);
      vec2 screen=vUv.xy/vUv.w+slope*.0045;
      vec4 base=texture2D(tDiffuse,clamp(screen,.001,.999));
    `,
      )
      .replace(
        "gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );",
        `
 float light=0.0;
 for(int i=0;i<6;i++){
  vec2 offset=surface-vec2(poolLamps[i]+1.0,2.4);
  light+=exp(-dot(offset,offset)*1.35);
 }
 vec3 reflected=base.rgb*vec3(.54,.72,.87);
 vec3 depth=mix(vec3(.013,.15,.23),vec3(.002,.018,.084),lampLevel);
 vec3 eye=normalize(cameraPosition-vec3(p.x,-.047,p.y));
 vec3 n=normalize(vec3(.045*slope.x,1.,.045*slope.y));
 vec3 through=refract(-eye,n,.75);
 vec2 bed=p+through.xz*1.35/max(.1,-through.y);
 vec2 grid=fract(bed*40.);
 float grout=smoothstep(.04,.12,min(grid.x,grid.y));
 float tile=mix(.72,1.,grout);
 float fresnel=.09+.87*pow(1.-clamp(dot(eye,n),0.,1.),3.);
 float foam=smoothstep(2.31,2.445,-surface.y)*(.12+.48*caustic(p));
 vec3 bottom=depth*(tile+.68*caustic(bed))+lampLevel*light*vec3(.01,.32,1.8);
 gl_FragColor=vec4(mix(bottom,reflected,fresnel)+vec3(foam)*(.8-.55*lampLevel),1.0);
 `,
      );
  // Only update reflections during the beauty pass, never in depth or AO passes.
  const capture = pool.onBeforeRender.bind(pool);
  pool.onBeforeRender = (...args) => {
    if (!scene.overrideMaterial) capture(...args);
  };
  scene.add(pool);
}

export function effects(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  lamps: T.Uniform<number>,
  water: WaterUniforms,
) {
  const draw = () => renderer.render(scene, camera);
  if (
    !renderer.extensions.has("EXT_color_buffer_float") ||
    matchMedia("(pointer:coarse)").matches
  ) {
    return { draw, resize() {} };
  }
  poolReflection(scene, lamps, water);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const ao = new GTAOPass(scene, camera, innerWidth, innerHeight);
  ao.updateGtaoMaterial({ radius: 0.42, thickness: 0.16, samples: 8 });
  ao.blendIntensity = 0.45;
  composer.addPass(ao);
  const lens = new BokehPass(scene, camera, {
    focus: 23,
    aperture: 0.00014,
    maxblur: 0.0014,
  });
  composer.addPass(lens);
  composer.addPass(
    new UnrealBloomPass(
      new T.Vector2(innerWidth, innerHeight),
      0.19,
      0.38,
      1.15,
    ),
  );
  composer.addPass(new OutputPass());
  composer.addPass(new SMAAPass());
  return {
    draw() {
      lens.enabled = !document.body.classList.contains("walking");
      composer.render();
    },
    resize() {
      composer.setPixelRatio(Math.min(renderer.getPixelRatio(), 1.15));
      composer.setSize(innerWidth, innerHeight);
    },
  };
}
