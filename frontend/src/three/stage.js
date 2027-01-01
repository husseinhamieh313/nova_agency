import {
  DirectionalLight, Mesh, NeutralToneMapping, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Scene, ShadowMaterial, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createMaterials } from './models';

const FOV = 24;

// Renderer, lights and a shadow-catching wall behind the objects, so they sit
// on top of whatever colour the page has. Draws only when asked to.
export function createStage(canvas, { unitsHigh = 3, wall = -0.9, maxRatio = 1.75 } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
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
  const draw = () => {
    frame = 0;
    renderer.render(scene, camera);
  };

  const stage = {
    scene,
    camera,
    materials,
    unitsHigh,
    unitsWide: unitsHigh,
    draw,
    invalidate() {
      if (!frame) frame = requestAnimationFrame(draw);
    },
    resize(width, height) {
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxRatio));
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
      cancelAnimationFrame(frame);
      scene.traverse((object) => object.geometry?.dispose());
      Object.values(materials).forEach((material) => material.dispose());
      back.material.dispose();
      environment.dispose();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
  return stage;
}
