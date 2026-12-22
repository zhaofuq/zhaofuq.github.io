(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const asset = name => 'media/' + name;
  const title = name => name[0].toUpperCase() + name.slice(1);
  function choose(group, render) {
    const tabs = $('[data-set="' + group + '"]');
    const buttons = [...tabs.querySelectorAll('button')];
    for (const button of buttons) button.addEventListener('click', () => {
      for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
      render(button.dataset.value);
    });
  }
  function show(img, src, alt) {
    img.src = asset(src);
    img.alt = alt;
    const link = img.closest('a');
    if (link) link.href = img.src;
  }

  const door = {
    raw: ['Decoded front wall.', 'The front of the right lantern reads clearly. At this angle its side becomes a broad strip of flat color.'],
    daylight: ['Baked daylight.', 'Light and local occlusion change the shading of the brick and trim. The flat side of the lamp is still visible.'],
    architecture: ['Refined fixtures.', 'An octagonal section swept along the height of the lantern supplies its side panes. The knocker, brick returns and mat also change.']
  };
  choose('edit', key => {
    const [label, note] = door[key];
    show($('#entrance'), key === 'architecture' ? 'refined.webp' : 'entrance-' + key + '.webp', label + ' ' + note);
    $('#edit-label').textContent = label;
    $('#edit-note').textContent = note;
  });

  const views = {
    garden: 'We frame the house from across the lawn using photograph 06 as a guide.',
    street: 'Gaps in the topiary reveal patches of the brickwork.',
    entrance: 'The oblique view reveals the window recesses and the sides of the lamps.',
    oblique: 'The ridge and dormers separate the garden from the distant trees.',
    front: 'The frontal close-up shows the radial brickwork and the glazing bars.',
    aerial: 'The road follows the slope of the lawn past the curb and drain.',
    patio: 'The clay fireplace stands between the camera and the dining set.',
    garage: 'The drive turns toward the two garage doors.',
    terrace: 'The low maple stands beside the dining set.',
    back: 'The chimney and patio furniture sit in front of the rear siding.'
  };
  const layers = {
    architecture: 'Four architectural layers with 7,403,328 Gaussians.',
    objects: 'The house, terrace furniture, fireplace and flowers total 7,819,794 Gaussians.',
    site: 'The planted grounds, curb and drain bring the count to 13,779,989 Gaussians.',
    full: 'All 22 layers with 16,656,338 Gaussians.'
  };
  let view = 'garden';
  function scene() {
    const layer = $('#layer').value;
    const file = view + (layer === 'full' ? '' : '-' + layer) + '.webp';
    const img = $('#still');
    img.width = view === 'entrance' ? 2400 : 2560;
    img.height = view === 'entrance' ? 1600 : 1440;
    show(img, file, title(view) + '. ' + layers[layer]);
    $('#large').href = img.src;
    $('#camera-label').textContent = title(view) + '.';
    $('#camera-note').textContent = views[view];
    $('#render-note').textContent = layers[layer];
  }
  choose('view', key => { view = key; scene(); });
  $('#layer').addEventListener('change', scene);

  choose('motion', key => {
    const player = $('#film');
    if (player.src.endsWith('/' + key + '.mp4')) return;
    const playing = !player.paused;
    player.pause();
    player.poster = asset(key + '-poster.webp');
    player.src = asset(key + '.mp4');
    player.setAttribute('aria-label', title(key) + ' camera path');
    $('#film-link').href = player.src;
    player.load();
    if (playing) player.play().catch(() => {});
  });

  for (const input of document.querySelectorAll('.split input')) {
    const update = () => input.closest('.split').style.setProperty('--x', input.value + '%');
    input.addEventListener('input', update);
    update();
  }
  function comparison(id, before, after, subject, label) {
    const box = $('#' + id + ' .split');
    const left = box.querySelector('.left');
    const dims = before.startsWith('entrance-') ? [3, 2]
      : /^(arch|brass|muntins)-/.test(before) ? [4, 3] : [16, 9];
    for (const image of box.querySelectorAll('img')) {
      [image.width, image.height] = dims;
      image.style.aspectRatio = dims.join(' / ');
    }
    if (label) left.textContent = label;
    show(box.querySelector('.before'), before, left.textContent + ' · ' + subject);
    show(box.querySelector('.after'), after, box.querySelector('.right').textContent + ' · ' + subject);
    box.querySelector('input').setAttribute('aria-label', 'Reveal more of the left image for ' + subject);
  }

  const details = {
    arch: ['street', 'Arched window'],
    brass: ['entrance', 'Brass knocker'],
    muntins: ['back', 'Rear windows']
  };
  let detail = 'arch';
  function surfaces() {
    const [camera, subject] = details[detail];
    const selected = $('#baseline');
    const frame = $('#scope').value === 'frame';
    const source = frame ? camera : detail;
    comparison('results', source + '-' + selected.value + '.png', source + '-ranked.png',
      frame ? title(camera) : subject, selected.selectedOptions[0].textContent);
    $('#results .split').classList.toggle('detail', !frame);
    for (const crop of document.querySelectorAll('.crops [data-method]')) {
      show(crop.querySelector('img'), detail + '-' + crop.dataset.method + '.png',
        subject + ' · ' + crop.querySelector('span').textContent);
    }
  }
  choose('detail', key => { detail = key; surfaces(); });
  $('#scope').addEventListener('change', surfaces);
  $('#baseline').addEventListener('change', surfaces);
  // Photographic comparison. The decoder ablation above uses a different reference.
  const notes = {
      "front": [
          "Topiary",
          "Two dark tiers of low branches sit below the upright shrubs in the photo. Our rendering separates those tiers, while the Blender plants join across the bed. Both renderings change the shadows on the lawn."
      ],
      "air": [
          "Dormers",
          "Our rendering reproduces the regular gray courses of shingles. The roof in Blender looks more mottled, but the dormer outlines sit closer to the photographed positions."
      ],
      "entry": [
          "Doorway",
          "Compare the light behind the lantern glass, the narrow panes beside the door and the cast shadow on the steps. Both renderings miss the diagonal shadow across the landing."
      ],
      "right": [
          "",
          "Notice the sunlit facade and long shadows in the photo. A curb and drain extend into the foreground of our rendering where the photograph shows grass."
      ],
      "west": [
          "",
          "In our rendering, a nearby branch obscures the right side of the house and the road crosses the lawn. The tree line in Blender closes the distant opening."
      ],
      "yard": [
          "",
          "Our rendering captures the contrast between the pale wall and the shaded lawn but loses foreground grass texture. Blender preserves finer grass detail in a much brighter yard."
      ],
      "drive": [
          "Garage doors",
          "A branch in our rendering hides part of the upper wall. The garage stays visible in Blender, although the pattern of the panels and the shadow across the drive differ from the photo."
      ],
      "patio": [
          "",
          "The clay fireplace sits in the right foreground in the photograph. Blender puts it near that edge. In our rendering it appears smaller and overlaps the chairs."
      ]
  };
  const labels = {photo:'Photograph', mesh:'Blender mesh', gs:'Ours'};
  const other = $('#other');
  const inspect = $('#enlarge');
  let camera = 'front';
  let close = false;
  function updatePhotos() {
    const [region, note] = notes[camera];
    const heading = $('[data-set="photograph"] button[aria-pressed="true"]').textContent;
    const aspect = close ? '5 / 3' : ['front','air','right','west'].includes(camera) ? '16 / 9' : '3 / 2';
    const fill = (img, method) => {
      const file = 'photo/' + camera + (close ? '-detail' : '') + '-' + method + '.webp';
      img.style.aspectRatio = aspect;
      img.alt = heading + ' · ' + labels[method] + (close ? ' · ' + region : '');
      if (img.getAttribute('src') !== file) img.src = file;
      const link = img.closest('a');
      if (link) link.href = file;
    };
    for (const panel of document.querySelectorAll('[data-panel]')) fill(panel, panel.dataset.panel);
    const left = other.value === 'both' ? 'mesh' : 'photo';
    const right = other.value === 'mesh' ? 'mesh' : 'gs';
    const split = $('#landscape .split');
    fill(split.querySelector('.before'),left);
    fill(split.querySelector('.after'),right);
    split.querySelector('.left').textContent = labels[left];
    split.querySelector('.right').textContent = labels[right];
    split.querySelector('input').setAttribute('aria-label','Reveal more of ' + labels[left] + ' in ' + heading);
    split.classList.toggle('closeup',close);
    inspect.hidden = !region;
    inspect.textContent = close ? 'Show full frame' : 'Inspect ' + region.toLowerCase();
    inspect.setAttribute('aria-pressed',String(close));
    $('#photo-name').textContent = heading.replace(' ', ' · ') + '.';
    $('#photo-note').textContent = note;
    for (const row of document.querySelectorAll('[data-row]')) {
      row.classList.toggle('selected',row.dataset.row === camera);
    }
  }
  choose('photograph', key => {camera=key;close=false;updatePhotos();});
  inspect.addEventListener('click', () => {close=!close;updatePhotos();});
  other.addEventListener('change',updatePhotos);
  scene();
  surfaces();
  updatePhotos();
})();
