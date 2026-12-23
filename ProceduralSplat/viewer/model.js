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

export const livingRoom = {
  label: 'Living room', start: 'Overview',
  poster: 'living-room.webp', alt: 'Sunlit living room facing the arched balcony and skyline',
  preview: { url: files + 'living-room-preview.spz', bytes: 21513885 },
  full: { url: files + 'living-room.spz', bytes: 38112478 },
  // Studio's portrait reference uses vertical FoV. The other cameras use horizontal FoV.
  views: {
    Overview:  [[-3.65, 1.47, .019], [-2.157, 1.226, 2.71], 96.2],
    Reference: [[-3.45, 1.5, 0], [-2.043, 1.1724, 2.649], 57.9, 'vertical'],
    Sofa:      [[-4.53, 1.446, 2.69], [-.5, 1.16, 3.51], 90],
    Window:    [[-1.43, 1.45, .5], [-2.39, 1.16, 4.64], 86.5],
    Balcony:   [[-3.39, 1.58, 6.37], [-1.41, .987, 2.56], 98.9],
  },
};
