'use strict';

// Both renderings are precomputed for each camera. Never display mismatched poses.
const stageCache = new Map();
function decoded(src, priority = 'auto') {
  if (!stageCache.has(src)) {
    const image = new Image();
    image.fetchPriority = priority;
    image.src = src;
    const task = image.decode().then(() => image).catch(error => {
      stageCache.delete(src);
      throw error;
    });
    stageCache.set(src, task);
  }
  return stageCache.get(src);
}

function bindWipe(figure) {
  const stage = figure.querySelector('.wipe-stage');
  const input = stage.querySelector('input');
  const update = () => {
    stage.style.setProperty('--position', input.value + '%');
    input.setAttribute('aria-valuetext', input.value + ' percent of the left view');
  };
  input.addEventListener('input', update);
  update();
}
document.querySelectorAll('.wipe').forEach(bindWipe);

function controls() {
  const angle = document.querySelector('#angle');
  const readout = document.querySelector('#degrees');
  const hint = document.querySelector('#tilt-help');
  const images = [...document.querySelectorAll('#views img')];
  const buttons = [...document.querySelectorAll('[data-angle]')];
  let shown = 52;
  let pending = 0;
  let timer;
  const files = a => ['cards', 'gs'].map(type => 'assets/turn/' + type + a + '.webp');
  const message = 'Drag to raise the camera. Both images use the same pose at each of 29 elevations.';
  hint.textContent = message;
  function preload(a) {
    if (navigator.connection?.saveData) return;
    [a - 2, a + 2].filter(x => x >= 12 && x <= 68).forEach(x => {
      files(x).forEach(src => decoded(src, 'low').catch(() => {}));
    });
  }
  async function go(a) {
    const ticket = ++pending;
    clearTimeout(timer);
    angle.value = String(a);
    angle.setAttribute('aria-valuetext', a + ' degrees');
    if (a === shown) {
      hint.textContent = message;
      return;
    }
    hint.textContent = 'Loading both views at ' + a + '°…';
    try {
      const pair = await Promise.all(files(a).map(src => decoded(src, 'high')));
      if (ticket !== pending) return;
      pair.forEach((im, i) => {
        images[i].src = im.src;
        images[i].alt = (i ? 'Gaussian display and generated lily' : 'Textured mesh and fixed flower card') + ' at ' + a + ' degrees.';
      });
      shown = a;
      readout.value = a + '°';
      buttons.forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.angle) === a));
      hint.textContent = message;
      timer = setTimeout(() => preload(a), 320);
    } catch {
      if (ticket !== pending) return;
      angle.value = String(shown);
      angle.setAttribute('aria-valuetext', shown + ' degrees');
      hint.textContent = 'The pair could not load. The last complete view is still shown. Select an angle to retry.';
    }
  }
  angle.addEventListener('input', () => go(Number(angle.value)));
  buttons.forEach(b => b.addEventListener('click', () => go(Number(b.dataset.angle))));
  document.querySelector('.tilt-controls').hidden = false;
  angle.setAttribute('aria-valuetext', '52 degrees');
}
controls();

function compareParts() {
  const modes = document.querySelector('.modes');
  const buttons = [...modes.querySelectorAll('button')];
  const wipe = document.querySelector('#shell');
  const stage = wipe.querySelector('.wipe-stage');
  const pair = [wipe.querySelector('.wipe-before'), wipe.querySelector('.wipe-after')];
  const left = wipe.querySelector('figcaption span');
  const hint = wipe.querySelector('.hint');
  const options = {
    label: ['meshlabel', 'label', 'Textured mesh', 'the nameplate'],
    shell: ['mesh', 'base', 'Textured mesh', 'the display without the lily or garden'],
    all: ['cards', 'wide', 'Mesh + image cards', 'the complete scene']
  };
  let request = 0;
  modes.hidden = false;
  buttons.forEach(button => button.addEventListener('click', async () => {
    const [a, b, title, subject] = options[button.dataset.scene];
    const token = ++request;
    stage.setAttribute('aria-busy','true');
    hint.textContent = 'Loading both views…';
    try {
      const frames = await Promise.all([a,b].map(n => decoded('assets/' + n + '.webp')));
      if (request !== token) return;
      pair.forEach((node,i) => {
        node.src = frames[i].src;
        node.alt = (i ? 'Gaussian rendering of ' : 'Triangle rendering of ') + subject + '.';
      });
      left.textContent = title;
      hint.textContent = 'Drag the divider';
      buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
    } catch {
      if (request === token) hint.textContent = 'Load failed. Try again.';
    } finally {
      if (request === token) stage.removeAttribute('aria-busy');
    }
  }));
}
compareParts();

const copy = document.querySelector('#copy');
if (navigator.clipboard && copy) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const entry = document.querySelector('#bibtex');
    try {
      await navigator.clipboard.writeText(entry.textContent);
      copy.textContent = 'Copied';
    } catch {
      window.getSelection().selectAllChildren(entry);
      copy.textContent = 'Selected. Copy with your keyboard.';
    }
    setTimeout(() => { copy.textContent = 'Copy BibTeX'; }, 2000);
  });
}
