(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const asset = name => 'v4/' + name;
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
    show($('#entrance'), 'entrance-' + key + '.webp', label + ' ' + note);
    $('#edit-label').textContent = label;
    $('#edit-note').textContent = note;
  });

  const views = {
    garden: 'We frame the house from across the lawn using photograph 06 as a guide.',
    street: 'Gaps in the topiary reveal patches of the brickwork.',
    entrance: 'The oblique view reveals the window recesses and the sides of the lamps.',
    oblique: 'The ridge and dormers separate the garden from the distant trees.',
    front: 'Look across the lawn toward the front steps.',
    garage: 'The drive turns toward the two garage doors.',
    terrace: 'The low maple stands beside the dining set.',
    back: 'The chimney and patio furniture sit in front of the rear siding.'
  };
  const layers = {
    studio: 'Studio export of all 13 layers.',
    architecture: 'Offline rendering of the finished architecture with 7,406,110 Gaussians.',
    site: 'Offline rendering with the terrace objects, plants and grounds, totaling 13,491,354 Gaussians.',
    full: 'Offline rendering of all 16,116,437 Gaussians, including the distant environment.'
  };
  let view = 'garden';
  function scene() {
    const layer = $('#layer').value;
    const file = view + (layer === 'studio' ? '' : '-' + layer) + '.webp';
    const img = $('#still');
    img.width = view === 'entrance' ? 2400 : 2880;
    img.height = view === 'entrance' ? 1600 : 1620;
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
  choose('revision', key => {
    const before = key + '-previous.webp', after = key + '.webp';
    comparison('landscape', before, after, title(key));
    $('#prior').href = asset(before);
    $('#latest').href = asset(after);
  });
  scene();
  surfaces();
})();
