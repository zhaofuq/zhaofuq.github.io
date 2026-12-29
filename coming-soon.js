// Only controls for resources that are still private use this notice.
(() => {
  const notice = document.createElement('div');
  notice.id = 'coming-soon';
  notice.setAttribute('role', 'status');
  notice.style.cssText = [
    'position:fixed', 'bottom:calc(24px + env(safe-area-inset-bottom))',
    'left:50%', 'transform:translateX(-50%)', 'z-index:100',
    'border-radius:8px', 'background:#20242a', 'color:white',
    'padding:10px 18px', 'font:500 15px/1.4 system-ui,sans-serif',
    'pointer-events:none', 'white-space:nowrap'
  ].join(';');
  notice.hidden = true;
  document.body.append(notice);

  let timer;
  function showNotice(event) {
    event.preventDefault();
    notice.hidden = false;
    notice.textContent = 'Coming soon';
    clearTimeout(timer);
    timer = setTimeout(() => { notice.hidden = true; }, 2200);
  }

  for (const control of document.querySelectorAll('a[href="#coming-soon"], button[data-coming-soon]')) {
    control.title = 'Coming soon';
    control.addEventListener('click', showNotice);
  }
})();
