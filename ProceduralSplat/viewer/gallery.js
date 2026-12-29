const demo = document.getElementById('demo');
const switcher = demo.querySelector('.scene-switch');
const buttons = [...switcher.querySelectorAll('button')];
const link = demo.querySelector('.zoom');
const preview = link.querySelector('img');

function syncScene() {
  const key = location.hash === '#living-room' ? 'golden-hour' : location.hash.slice(1);
  const selected = buttons.find(button => button.dataset.scene === key);
  if (!selected) return;
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  link.href = selected.querySelector('img').src;
  preview.src = link.href;
  preview.alt = selected.textContent.trim();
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
