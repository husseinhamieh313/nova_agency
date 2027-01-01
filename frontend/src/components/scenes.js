// Each scene is the same nine blocks in a different arrangement, which is what
// lets one service morph into the next. Row: [x, y, width, height, radius, colour]
const k = '#000000';
const g = '#3cf24a';
const w = '#ffffff';
const m = '#7bf484';

const scenes = {
  // a post with reactions and a reply
  'social-media': [
    [60, 40, 280, 320, 16, w], [84, 62, 40, 40, 20, k], [136, 66, 120, 12, 6, k],
    [136, 88, 70, 8, 4, m], [84, 120, 232, 150, 6, g], [84, 288, 28, 28, 14, k],
    [122, 288, 28, 28, 14, g], [84, 330, 150, 10, 5, m], [256, 236, 120, 60, 30, k],
  ],
  // a video frame over its edit timeline
  'content-creation': [
    [40, 50, 320, 200, 8, k], [165, 115, 70, 70, 35, g], [40, 268, 320, 6, 3, k],
    [226, 258, 8, 108, 4, k], [40, 288, 110, 32, 6, g], [156, 288, 64, 32, 6, k],
    [240, 288, 120, 32, 6, w], [40, 328, 180, 32, 6, w], [240, 328, 84, 32, 6, g],
  ],
  // a target and the results climbing
  'digital-marketing': [
    [40, 346, 320, 8, 4, k], [48, 286, 50, 60, 4, w], [110, 240, 50, 106, 4, w],
    [172, 190, 50, 156, 4, k], [234, 130, 50, 216, 4, k], [296, 50, 50, 296, 4, g],
    [44, 48, 110, 110, 55, k], [66, 70, 66, 66, 33, g], [86, 90, 26, 26, 13, k],
  ],
  // a page layout
  'web-development': [
    [40, 40, 320, 320, 8, w], [40, 40, 320, 36, 8, k], [60, 96, 160, 110, 4, g],
    [236, 96, 104, 18, 4, k], [236, 126, 104, 10, 5, m], [236, 146, 70, 10, 5, m],
    [60, 226, 84, 114, 4, k], [158, 226, 84, 114, 4, m], [256, 226, 84, 114, 4, g],
  ],
  // an N built on a grid
  'brand-strategy': [
    [40, 40, 320, 320, 0, g], [96, 90, 52, 220, 0, k], [252, 90, 52, 220, 0, k],
    [140, 104, 40, 66, 0, k], [166, 144, 40, 66, 0, k], [194, 186, 40, 66, 0, k],
    [222, 228, 40, 66, 0, k], [20, 20, 40, 40, 20, k], [340, 340, 40, 40, 20, k],
  ],
  // a camera
  photography: [
    [40, 90, 320, 230, 16, k], [116, 122, 168, 168, 84, g], [142, 148, 116, 116, 58, k],
    [170, 176, 60, 60, 30, m], [64, 64, 84, 40, 6, k], [298, 112, 40, 26, 4, g],
    [62, 112, 34, 12, 6, w], [206, 180, 18, 18, 9, w], [300, 284, 40, 12, 6, w],
  ],
};

const byCategory = {
  branding: 'brand-strategy',
  'web-dev': 'web-development',
  web: 'web-development',
  marketing: 'digital-marketing',
  content: 'content-creation',
  photo: 'photography',
};

export const sceneFor = (key) => {
  const slug = String(key || '').toLowerCase();
  return scenes[slug] || scenes[byCategory[slug]] || scenes['brand-strategy'];
};
