const files = 'https://huggingface.co/zhaofq/ProceduralSplat/resolve/main/';

export const preview = { url: files + 'house-preview.spz', bytes: 34880189 };
export const full = { url: files + 'house.spz', bytes: 162166361 };

// Original Studio cameras in world space: eye, target and horizontal FoV.
export const views = {
  Front:   [[2.59, 5.39, 22.8], [1.59, 3.39, 0.05], 71.6],
  Oblique: [[-9.47, 12.07, 21.66], [-0.56, 2.75, -0.17], 72],
  Porch:   [[6.82, 2.24, 5.65], [2.18, 2.045, 1.33], 81],
  Garage:  [[-17.65, 2.24, -6.45], [-11.16, 2.49, 1.84], 101],
  Patio:   [[8.86, 2.2, -18.9], [5.35, 1.87, -12.5], 94],
  Back:    [[-0.79, 2.66, -32.96], [0.31, 2.73, -10.43], 69],
  Aerial:  [[11.5194, 23.262, 29.967], [0.254, 1.218, 0], 86.2],
};

export const house = {
  label: 'House', preview, full, views, start: 'Front',
  poster: '../media/garden.webp', alt: 'The house from the front lawn',
};

export const goldenHour = {
  label: 'Golden Hour', start: 'Lounge',
  poster: 'golden-hour.webp', alt: 'Sunset over the city beyond a black leather sofa and a striped rug',
  preview: { url: files + 'golden-hour-preview.spz', bytes: 32741970 },
  full: { url: files + 'golden-hour.spz', bytes: 69900287 },
  guide: 'opens in the lounge. Choose Terrace to see the skyline or Reverse to look back toward the dining table.',
  bounds: [[.12, .16, -4.84], [3.80, 2.38, 3.14]],
  viewBounds: {
    Terrace: [[1.02, .24, -5.93], [3.48, 2.26, 3.12]],
    Reverse: [[1.02, .24, -5.93], [3.48, 2.26, 3.12]],
    Study: [[4.22, .16, -4.47], [6.48, 2.40, .52]],
    Kitchen: [[1, .15, -.54], [3.29, 2.26, 6.19]],
  },
  views: {
    Lounge:  [[2.097533, 1.482129, .48759], [2.220445, 1.177525, -1.674239], 109],
    Sofa:    [[1.17, 1.105, -.788], [3.411, .856, -2.774], 77],
    Terrace: [[1.26, 1.139, -3.225], [2.526, .824, -5.436], 79],
    Reverse: [[2.167, 1.511, -5.414], [2.17, .995, -.206], 86],
    Study:   [[5.681, 1.49, -4.2], [4.27, 1.169, -3], 78],
    Dining:  [[1.565, 1.469, -.516], [1.85, 1.247, 2.02], 85, 'vertical'],
    // Narrow the portrait kitchen view on wide screens to keep the doorway out of frame.
    Kitchen: [[2.016, 1.383, 2.71], [1.813, 1.151, 5.703], 88],
  },
};

export const apartment = {
  label: 'Apartment', start: 'Reference',
  poster: 'apartment.webp', alt: 'View from the entry past the dining table toward the sunlit balcony',
  preview: { url: files + 'apartment-preview.spz', bytes: 26894537 },
  full: { url: files + 'apartment.spz', bytes: 57346960 },
  guide: 'opens at the entrance. Choose Bedroom to step into the adjoining room or Balcony to look back along the hall.',
  bounds: [[-3.83, .15, -1.65], [-.06, 2.23, 10.44]],
  // The bedroom is separated from the main hall by a partition.
  viewBounds: { Bedroom: [[.38, .15, 4.16], [3.42, 2.38, 6.88]] },
  views: {
    Reference: [[-.406, 1.42, 0], [-1.447152, 1.084365, 4.137844], 95.5],
    Lounge:    [[-.57, 1.43, 4.49], [-2.637, 1.124, 7.27], 96.5],
    Dining:    [[-.355, 1.44, 5.24], [-2.9, 1.279, 3.28], 88.5],
    Bedroom:   [[2.817, 1.414, 4.398], [1.162, .965, 5.664], 101.5],
    Balcony:   [[-1.336, 1.474, 9.087], [-2.006, 1.313, 4.15], 96],
    Sideboard: [[-1.771, 1.354, 4.317], [-3.82, 1.244, 3.364], 77],
  },
};

export const scenes = new Map([
  ['demo', house],
  ['golden-hour', goldenHour],
  ['apartment', apartment],
]);

export function sceneName(scene) {
  return scene === goldenHour ? scene.label : 'the ' + scene.label.toLowerCase();
}
