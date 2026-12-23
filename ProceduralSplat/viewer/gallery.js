import { house, livingRoom } from './model.js?v=room-1';

const demo = document.getElementById('demo');
const switcher = demo.querySelector('.scene-switch');
const buttons = switcher.querySelectorAll('button');
const caption = demo.querySelector('figcaption');
const houseCaption = caption.textContent;
const heading = demo.querySelector('h3');
const houseHeading = heading.textContent;
const houseTitle = demo.querySelector('iframe').title;
const [previewLink, fullLink] = demo.querySelectorAll('.downloads a[download]');
const size = file => (file.bytes / 1e6).toFixed(1) + ' MB';
let current = house;

function select(next) {
  if (current === next) return;
  current = next;
  const room = next === livingRoom;
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.scene === (room ? 'living-room' : 'demo')));
  }
  heading.textContent = room ? 'Explore the living room in 3D' : houseHeading;
  caption.textContent = room
    ? 'Choose a camera, then drag to orbit and scroll or pinch to zoom. The ' + size(next.preview) + ' preview opens on the whole room. Choose Reference to see the original camera angle or Balcony to look back toward the sofa.'
    : houseCaption;
  previewLink.href = next.preview.url + '?download=true';
  previewLink.textContent = 'Preview SPZ · ' + size(next.preview) + ' ↓';
  fullLink.href = next.full.url + '?download=true';
  fullLink.textContent = 'Full SPZ · ' + size(next.full) + ' ↓';

  // Replace the browsing context so only one scene can hold a WebGL context or download.
  const previous = demo.querySelector('iframe');
  const replacement = previous.cloneNode(false);
  replacement.title = room ? 'Interactive 3D Gaussian rendering of the living room' : houseTitle;
  replacement.src = room ? 'viewer/?scene=living-room' : 'viewer/';
  previous.replaceWith(replacement);
}

function syncScene() {
  if (location.hash === '#living-room') select(livingRoom);
  else if (location.hash === '#demo') select(house);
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
