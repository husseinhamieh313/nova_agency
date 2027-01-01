import {
  CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshPhysicalMaterial, Shape, TorusGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// One small object per service, built from the same three materials. Each fits
// roughly inside a 2 x 2 box centred on the origin and faces the camera.
const gloss = (color, extra) =>
  new MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.18, ...extra });

export const createMaterials = () => ({
  green: gloss('#0fd31f', { envMapIntensity: 0.55, clearcoat: 0.7 }),
  black: gloss('#0a0a0a', { roughness: 0.38, envMapIntensity: 1.1 }),
  white: gloss('#ffffff', { roughness: 0.5, clearcoat: 0.4, envMapIntensity: 0.8 }),
  glass: gloss('#050505', { roughness: 0.04, envMapIntensity: 2.2 }),
});

const add = (group, geometry, material, [x, y, z] = [0, 0, 0], rotation) => {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  if (rotation) mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
};

const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const disc = (radius, depth) => new CylinderGeometry(radius, radius, depth, 56);
const FACE = [Math.PI / 2, 0, 0]; // turns a cylinder to face the camera

const extrude = (points, depth, bevel = 0.03) => {
  const shape = new Shape();
  if (typeof points === 'function') points(shape);
  else points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  const geometry = new ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 24,
  });
  geometry.center();
  return geometry;
};

const heart = (s) => {
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.75, 0, -0.55, 0.55, -0.25, 0.5);
  s.bezierCurveTo(-0.1, 0.48, 0, 0.35, 0, 0.25);
  s.bezierCurveTo(0, 0.35, 0.1, 0.48, 0.25, 0.5);
  s.bezierCurveTo(0.55, 0.55, 0.75, 0, 0, -0.5);
};

const models = {
  'social-media': (m) => {
    const g = new Group();
    add(g, box(1.45, 1.85, 0.16, 0.1), m.white);
    add(g, disc(0.13, 0.08), m.black, [-0.5, 0.7, 0.1], FACE);
    add(g, box(0.6, 0.09, 0.06, 0.03), m.black, [0, 0.7, 0.1]);
    add(g, box(1.2, 0.98, 0.12, 0.06), m.green, [0, 0.03, 0.11]);
    add(g, box(0.8, 0.08, 0.06, 0.03), m.black, [-0.2, -0.64, 0.1]);
    add(g, box(0.5, 0.08, 0.06, 0.03), m.black, [-0.35, -0.78, 0.1]);
    add(g, box(0.85, 0.6, 0.2, 0.18), m.black, [0.66, -0.34, 0.42]);
    const like = add(g, extrude(heart, 0.22, 0.05), m.green, [0.66, -0.35, 0.6]);
    like.scale.setScalar(0.34);
    return g;
  },

  'content-creation': (m) => {
    const g = new Group();
    add(g, box(2, 1.2, 0.2, 0.1), m.black, [0, 0.3, 0]);
    add(g, disc(0.34, 0.14), m.green, [0, 0.3, 0.16], FACE);
    add(g, extrude([[-0.1, 0.15], [0.16, 0], [-0.1, -0.15]], 0.06, 0.02), m.black, [0.025, 0.3, 0.27]);
    add(g, box(0.72, 0.28, 0.18, 0.05), m.green, [-0.64, -0.54, 0.06]);
    add(g, box(0.44, 0.28, 0.18, 0.05), m.white, [-0.02, -0.54, 0.06]);
    add(g, box(0.72, 0.28, 0.18, 0.05), m.black, [0.6, -0.54, 0.06]);
    add(g, box(0.06, 0.56, 0.1, 0.03), m.white, [0.16, -0.52, 0.24]);
    add(g, box(0.18, 0.14, 0.12, 0.04), m.white, [0.16, -0.26, 0.24]);
    return g;
  },

  'digital-marketing': (m) => {
    const g = new Group();
    [[0.5, m.white], [0.82, m.white], [1.2, m.black], [1.75, m.green]].forEach(([h, material], i) => {
      add(g, box(0.38, h, 0.38, 0.07), material, [-0.72 + i * 0.47, -0.9 + h / 2, 0]);
    });
    add(g, disc(0.4, 0.12), m.black, [-0.52, 0.55, 0.05], FACE);
    add(g, disc(0.26, 0.12), m.green, [-0.52, 0.55, 0.1], FACE);
    add(g, disc(0.11, 0.12), m.black, [-0.52, 0.55, 0.15], FACE);
    return g;
  },

  'web-development': (m) => {
    const g = new Group();
    add(g, box(2, 1.5, 0.14, 0.09), m.white);
    add(g, box(2, 0.26, 0.2, 0.09), m.black, [0, 0.64, 0.01]);
    add(g, box(0.95, 0.56, 0.12, 0.05), m.green, [-0.39, 0.14, 0.1]);
    add(g, box(0.62, 0.11, 0.07, 0.03), m.black, [0.56, 0.32, 0.09]);
    add(g, box(0.62, 0.07, 0.06, 0.03), m.black, [0.56, 0.12, 0.09]);
    add(g, box(0.4, 0.07, 0.06, 0.03), m.black, [0.45, -0.02, 0.09]);
    [m.black, m.green, m.black].forEach((material, i) =>
      add(g, box(0.52, 0.36, 0.1, 0.05), material, [-0.605 + i * 0.605, -0.46, 0.1]));
    const cursor = [[0, 0], [0, -0.78], [0.18, -0.61], [0.31, -0.9], [0.46, -0.83], [0.33, -0.55], [0.57, -0.55]];
    add(g, extrude(cursor, 0.12, 0.045), m.black, [0.72, -0.5, 0.5], [0, 0, 0.1]);
    return g;
  },

  'brand-strategy': (m) => {
    const g = new Group();
    add(g, box(1.8, 1.8, 0.34, 0.16), m.green);
    const n = [[-0.55, -0.55], [-0.55, 0.55], [-0.2, 0.55], [0.22, -0.08], [0.22, 0.55], [0.55, 0.55],
      [0.55, -0.55], [0.2, -0.55], [-0.22, 0.08], [-0.22, -0.55]];
    add(g, extrude(n, 0.16, 0.03), m.black, [0, 0, 0.26]);
    return g;
  },

  photography: (m) => {
    const g = new Group();
    add(g, box(2, 1.25, 0.5, 0.14), m.black, [0, -0.08, 0]);
    add(g, box(0.7, 0.3, 0.4, 0.08), m.black, [0, 0.6, 0]);
    add(g, disc(0.13, 0.14), m.green, [-0.68, 0.6, 0]);
    add(g, box(0.3, 0.17, 0.08, 0.04), m.white, [0.7, 0.33, 0.25]);
    add(g, box(0.2, 0.9, 0.06, 0.03), m.green, [-0.82, -0.12, 0.25]);
    add(g, disc(0.52, 0.34), m.black, [0.06, -0.1, 0.38], FACE);
    add(g, new TorusGeometry(0.47, 0.06, 20, 72), m.green, [0.06, -0.1, 0.55]);
    add(g, disc(0.38, 0.06), m.glass, [0.06, -0.1, 0.55], FACE);
    add(g, disc(0.18, 0.04), m.black, [0.06, -0.1, 0.59], FACE);
    return g;
  },
};

export const modelNames = Object.keys(models);

export const createModel = (name, materials) => (models[name] || models['brand-strategy'])(materials);
