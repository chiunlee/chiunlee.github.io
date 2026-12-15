// Highlight colour switcher: four dots in the top bar (home) and the sidebar (project pages).
// Black is the default. The choice is remembered on this device.
// Loaded in <head> so the colour is set before the page paints.
(() => {
  const COLOURS = [
    { name: 'Black', value: '#111113' },
    { name: 'Green', value: '#1f8a3b' },   // Sun Bud screen
    { name: 'Blue', value: '#2563eb' },    // Sun Bud fittings
    { name: 'Orange', value: '#ff5a1f' },
  ];
  const KEY = 'cl-accent';
  const root = document.documentElement;
  let current = +(localStorage.getItem(KEY) || 0);
  if (!COLOURS[current]) current = 0;

  const apply = i => {
    current = i;
    root.style.setProperty('--accent', COLOURS[i].value);
    localStorage.setItem(KEY, i);
    document.querySelectorAll('.swatches button').forEach((b, k) =>
      b.setAttribute('aria-pressed', String(k % COLOURS.length === i)));
  };
  apply(current);

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.swatches').forEach(box => {
      COLOURS.forEach((c, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.style.setProperty('--c', c.value);
        b.title = c.name;
        b.setAttribute('aria-label', `Highlight colour: ${c.name}`);
        b.addEventListener('click', () => apply(i));
        box.appendChild(b);
      });
    });
    apply(current);
  });
})();
