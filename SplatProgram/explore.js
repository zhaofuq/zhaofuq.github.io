'use strict';

const $ = selector => document.querySelector(selector);
const files = name => 'v2/' + name + '.webp';

function updateImage(link, name, description) {
  const img = link.querySelector('img');
  link.href = img.src = files(name);
  img.alt = description;
}

function buttons(group, change) {
  const box = $('[data-set="' + group + '"]');
  const all = box.querySelectorAll('button');
  for (const button of all) {
    button.addEventListener('click', () => {
      for (const other of all) other.setAttribute('aria-pressed', String(button === other));
      change(button.dataset.value);
    });
  }
}

const poses = {
  before: 'Original facade without shutters.',
  flat: 'Sixteen shutters against the brick wall.',
  swing: 'Lower shutters rotated 60°.'
};
buttons('shutter', pose => {
  updateImage($('.edits a:first-child'), 'front_' + pose, 'Front view. ' + poses[pose]);
  updateImage($('.edits a:last-child'), 'both_' + pose, 'Oblique view. ' + poses[pose]);
  $('#edit-label').textContent = poses[pose];
});

const cameras = {
  6: ['Front facade.', 'Two clipped shrubs share a single TripoSplat prediction. We removed wall fragments and wrapped the remaining foliage around each crown.'],
  9: ['Oblique view.', 'The pitched roof and dormers show how the decoded charts meet. The camera looks down across the front planting beds.'],
  13: ['Garden elevation.', 'The programs define the rear siding, chimney and curved paving. Look for the dining set on the left side of the terrace.'],
  10: ['On the terrace.', 'The dining set is one TripoSplat asset. A second job used a perspective-corrected crop to generate the clay fireplace on its programmed metal stand.']
};
let camera = '6';
let preferred = 'move';
const film = $('#film');
const select = $('#layer');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let onScreen = false;
let autoStart = !reducedMotion.matches;

function playWhenVisible() {
  if (onScreen && autoStart && !film.hidden) {
    autoStart = false;
    film.play().catch(() => { /* Native controls are available if autoplay is blocked. */ });
  }
}
if ('IntersectionObserver' in window) {
  new IntersectionObserver(entries => {
    onScreen = entries[0].isIntersecting;
    if (!onScreen) film.pause();
    else playWhenVisible();
  }, {threshold: .15}).observe($('.stage'));
}
function scene() {
  const moving = camera === '6' || camera === '9';
  const mode = !moving && preferred === 'move' ? 'scene' : preferred;
  const option = select.querySelector('[value=move]');
  option.hidden = option.disabled = !moving;
  select.value = mode;
  film.pause();
  film.hidden = mode !== 'move';
  const still = $('.stage a');
  still.hidden = !film.hidden;
  const [title, note] = cameras[camera];
  $('#camera-label').textContent = title;
  $('#camera-note').textContent = note;
  if (!film.hidden) {
    film.poster = files('poster' + camera);
    film.src = 'v2/walk' + camera + '.mp4';
    film.setAttribute('aria-label', 'Short camera motion. ' + title);
    autoStart = !reducedMotion.matches;
    playWhenVisible();
  } else {
    updateImage(still, mode + camera, title + ' ' + select.selectedOptions[0].text);
    $('#still').height = moving ? 1080 : 1280;
  }
  $('#large').href = files((film.hidden ? mode : 'scene') + camera);
}
buttons('view', value => { camera = value; scene(); });
select.addEventListener('change', () => { preferred = select.value; scene(); });

const range = $('.split input');
function divide() {
  $('.split').style.setProperty('--x', range.value + '%');
  range.setAttribute('aria-valuetext', range.value + '% mesh, ' + (100 - range.value) + '% Gaussians');
}
range.addEventListener('input', divide);
divide();
buttons('pair', view => {
  const detail = view === 'front' ? 'entrance' : 'roof';
  for (const [id, method] of [['mesh','mesh'], ['gs','ranked']]) {
    const img = $('#' + id);
    img.height = view === 'front' ? 1056 : 1050;
    $('#' + id + '-link').href = img.src = files(view + '-' + method);
  }
  for (const tile of document.querySelectorAll('.crops div')) {
    updateImage(tile.querySelector('a'), detail + '-' + tile.dataset.method, tile.querySelector('span').textContent + ' detail of the ' + detail);
  }
});
