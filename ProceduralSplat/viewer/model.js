const files = 'https://huggingface.co/zhaofq/ProceduralSplat/resolve/main/';

export const preview = { url: files + 'house-preview.spz', bytes: 34880189 };
export const full = { url: files + 'house.spz' };

// Original Studio cameras in world space: eye, target and horizontal FoV at 16:9.
export const views = {
  Front:   [[2.59, 5.39, 22.8], [1.59, 3.39, 0.05], 71.6],
  Oblique: [[-9.47, 12.07, 21.66], [-0.56, 2.75, -0.17], 72],
  Porch:   [[6.82, 2.24, 5.65], [2.18, 2.045, 1.33], 81],
  Garage:  [[-17.65, 2.24, -6.45], [-11.16, 2.49, 1.84], 101],
  Patio:   [[8.86, 2.2, -18.9], [5.35, 1.87, -12.5], 94],
  Back:    [[-0.79, 2.66, -32.96], [0.31, 2.73, -10.43], 69],
  Aerial:  [[11.5194, 23.262, 29.967], [0.254, 1.218, 0], 86.2],
};
