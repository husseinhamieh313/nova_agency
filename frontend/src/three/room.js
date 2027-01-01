import {
  CubeReflectionMapping, CubeTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBFormat, UnsignedInt5999Type,
} from 'three';
import roomUrl from '../assets/room.bin';

// The studio room the objects reflect, already filtered for each roughness.
// three.js can build it on the fly, but that froze the page for over a second on
// laptop graphics. This is PMREMGenerator.fromScene(new RoomEnvironment(), 0.04)
// from three.js 0.188, gzipped 9/9/9/5 pixels: for each level, six faces.
const SIZES = [128, 64, 32, 16, 8];

const face = (data, size) => new DataTexture(data, size, size, RGBFormat, UnsignedInt5999Type);

let levels; // read once, shared by every scene
const loadLevels = async () => {
  const response = await fetch(roomUrl);
  if (!response.ok) throw new Error(`Could not load the reflections (${response.status})`);
  const pixels = new Uint32Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  let offset = 0;
  return SIZES.map((size) => Array.from({ length: 6 }, () => face(pixels.slice(offset, (offset += size * size)), size)));
};

export const createRoom = async () => {
  levels = levels || loadLevels();
  let faces;
  try {
    faces = await levels;
  } catch (error) {
    levels = undefined; // let the next page try again
    throw error;
  }
  const cube = (images) =>
    new CubeTexture(images, CubeReflectionMapping, undefined, undefined, LinearFilter, LinearMipmapLinearFilter, RGBFormat, UnsignedInt5999Type);
  const room = cube(faces[0]);
  // three.js counts one level more here than it uploads, so an unused 4px level fills the gap.
  room.mipmaps = [...faces.slice(1), Array.from({ length: 6 }, () => face(new Uint32Array(16), 4))].map(cube);
  room.generateMipmaps = false;
  room.isPMREMTexture = true; // already filtered
  room.isRenderTargetTexture = true; // same left-right orientation as three.js's own
  room.needsUpdate = true;
  return room;
};
