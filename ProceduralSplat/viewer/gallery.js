import { house, scenes, sceneName } from './model.js?v=golden-1';

const demo = document.getElementById('demo');
const switcher = demo.querySelector('.scene-switch');
const buttons = switcher.querySelectorAll('button');
const caption = demo.querySelector('figcaption');
const houseCaption = caption.textContent;
const heading = demo.querySelector('h3 span');
const houseHeading = heading.textContent;
const houseTitle = demo.querySelector('iframe').title;
const [previewLink, fullLink] = demo.querySelectorAll('.downloads a[download]');
const size = file => (file.bytes / 1e6).toFixed(1) + ' MB';
let current = house;

function select(key) {
  const next = scenes.get(key);
  if (!next || current === next) return;
  current = next;
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.scene === key));
  }
  const name = sceneName(next);
  heading.textContent = next === house ? houseHeading : 'Explore ' + name + ' in 3D';
  caption.textContent = next === house ? houseCaption :
    'Choose a camera, then drag to orbit and scroll or pinch to zoom. The ' + size(next.preview) + ' preview ' + next.guide;
  previewLink.href = next.preview.url + '?download=true';
  previewLink.textContent = 'Preview SPZ · ' + size(next.preview) + ' ↓';
  fullLink.href = next.full.url + '?download=true';
  fullLink.textContent = 'Full SPZ · ' + size(next.full) + ' ↓';

  // Replace the browsing context so only one scene can hold a WebGL context or download.
  const previous = demo.querySelector('iframe');
  const replacement = previous.cloneNode(false);
  replacement.title = next === house ? houseTitle : 'Interactive 3D Gaussian rendering of ' + name;
  replacement.src = next === house ? 'viewer/' : 'viewer/?scene=' + key;
  previous.replaceWith(replacement);
}

function syncScene() {
  if (location.hash === '#living-room') {
    history.replaceState(history.state, '', '#golden-hour');
    demo.scrollIntoView();
  }
  select(location.hash.slice(1));
}
for (const button of buttons) {
  button.addEventListener('click', () => {
    history.replaceState(history.state, '', '#' + button.dataset.scene);
    syncScene();
  });
}
window.addEventListener('hashchange', syncScene);
syncScene();
switcher.hidden = false;
