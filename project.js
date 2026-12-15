// Project pages: click an image to see it larger; click or press Escape to close.
(() => {
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Enlarged image');
  const img = document.createElement('img');
  box.appendChild(img);
  document.body.appendChild(box);
  const close = () => box.classList.remove('open');
  // delegated, so it also works on images that appear after unlocking
  document.addEventListener('click', e => {
    const el = e.target.closest('.p-hero img, .p-row img');
    if (!el) return;
    img.src = el.src; img.alt = el.alt; img.className = el.className;
    box.classList.add('open');
  });
  box.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
