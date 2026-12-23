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
  bounds: [[-4.55, .12, -1.36], [-.10, 2.84, 6.42]],
  guide: 'opens on the whole room. Choose Reference to see the original camera angle or Balcony to look back toward the sofa.',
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
  ['living-room', livingRoom],
  ['apartment', apartment],
]);
