import {
  DirectionalLight, Mesh, NeutralToneMapping, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry,
  Scene, ShadowMaterial, WebGLRenderer,
} from 'three';
import { createMaterials } from './models';
import { createRoom } from './room';

const FOV = 24;
// Most pixels one scene may draw, so large high-density screens stay smooth.
const MAX_PIXELS = 1.5e6;

// Renderer, lights and a shadow-catching wall behind the objects, so they sit
// on top of whatever colour the page has. Draws only when asked to, and not
// before `start` has prepared the graphics in the background.
export function createStage(canvas, { unitsHigh = 3, wall = -0.9, maxRatio = 1.75 } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== 'production'; // the check makes the page wait
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  scene.environmentIntensity = 0.7;

  const distance = unitsHigh / 2 / Math.tan((FOV * Math.PI) / 360);
  const camera = new PerspectiveCamera(FOV, 1, 0.1, distance * 3);
  camera.position.z = distance;

  const key = new DirectionalLight('#ffffff', 2.1);
  key.position.set(-unitsHigh * 0.45, unitsHigh * 0.8, distance * 0.7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  scene.add(key);

  const back = new Mesh(new PlaneGeometry(unitsHigh * 6, unitsHigh * 3), new ShadowMaterial({ opacity: 0.32 }));
  back.position.z = wall;
  back.receiveShadow = true;
  scene.add(back);

  const materials = createMaterials();
  let frame = 0;
  let live = false;
  let disposed = false;
  const draw = () => {
    frame = 0;
    if (!live) return;
    renderer.render(scene, camera);
  };

  const stage = {
    scene,
    camera,
    materials,
    unitsHigh,
    unitsWide: unitsHigh,
    // Call once the objects are in the scene. Resolves to false if the stage was
    // thrown away meanwhile.
    async start() {
      const room = await createRoom();
      if (disposed) return false;
      scene.environment = room;
      await renderer.compileAsync(scene, camera);
      if (disposed) return false;
      live = true;
      draw();
      return true;
    },
    invalidate() {
      if (live && !frame) frame = requestAnimationFrame(draw);
    },
    resize(width, height) {
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxRatio, Math.sqrt(MAX_PIXELS / (width * height))));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      stage.unitsWide = unitsHigh * camera.aspect;
      const reach = Math.max(stage.unitsWide, unitsHigh) * 0.75;
      Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: distance * 3 });
      key.shadow.camera.updateProjectionMatrix();
      draw();
    },
    dispose() {
      disposed = true;
      live = false;
      cancelAnimationFrame(frame);
      scene.traverse((object) => object.geometry?.dispose());
      Object.values(materials).forEach((material) => material.dispose());
      back.material.dispose();
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
  return stage;
}
