// Home hero, rebuilt from the Framer site.
// 1. The logo is revealed by a white curtain (CSS, starts at 0.4 s).
// 2. From 2.1 s, moving the mouse leaves a trail of project images:
//    one appears every ~120 px of movement, stays 0.5 s, then fades out.
//    The caption bottom-left names the latest one and links to its page.
// 3. On touch screens a small reel above the logo flips through the same images.
(() => {
  const WORK = [
    ['01-blankscope', 'blankscope', '[blank] scope — ISMAR + NeurIPS, 2025'],
    ['02-era-computers', 'era-computers', 'era computers — Primavera, 2026'],
    ['03-sunbud-hero', 'sun-bud', 'Sun Bud — MIT, 2026'],
    ['04-spray', 'spray-to-play', 'spray! to play!'],
    ['05-smell', 'smell-as-signal', 'smell as signal'],
    ['06-focus-mode', 'focus-mode', 'focus mode'],
    ['07-qvr', 'qvr', '{qvr} — DesignTO, 2023'],
    ['08-sunbud-wrist', 'sun-bud', 'Sun Bud — wrist module, 2026'],
    ['09-winter-net', 'winter-net', 'Winter_Net — Toronto, 2023'],
    ['10-river', 'we-are-the-river', 'We Are the River — 2023'],
    ['11-lasg-photo', 'kit-of-parts', 'Kit of Parts — LASG, 2022'],
    ['12-bloom-canopy', 'bloom', 'Bloom — Waterloo, 2022'],
    ['13-clay-ai', 'clay-ai', 'Clay + AI — Waterloo, 2023'],
    ['14-sunbud-assembled', 'sun-bud', 'Sun Bud — assembled, 2026'],
  ].map(([file, slug, label]) => ({ src: `images/trail/${file}.jpg`, href: `work/${slug}.html`, label }));

  const START_AFTER = 2100;  // ms, when the logo animation has finished
  const SPACING = 120;       // px of mouse travel between images
  const VISIBLE_FOR = 500;   // ms before an image starts to fade

  const hero = document.getElementById('hero');
  const trail = hero.querySelector('.trail');
  const reel = hero.querySelector('.reel');
  const caption = document.getElementById('caption');
  const captionText = document.getElementById('caption-text');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = window.matchMedia('(hover: none)').matches;

  const show = w => { captionText.textContent = w.label; caption.href = w.href; };

  // preload so images appear instantly
  WORK.forEach(w => { const i = new Image(); i.src = w.src; });

  if (!touch && !reduce) {
    let ready = false, last = null, next = 0;
    setTimeout(() => { ready = true; }, START_AFTER);

    hero.addEventListener('pointermove', e => {
      if (!ready || e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (last && Math.hypot(x - last.x, y - last.y) < SPACING) return;
      last = { x, y };

      const w = WORK[next];
      next = (next + 1) % WORK.length;
      const img = document.createElement('img');
      img.src = w.src;
      img.alt = '';
      img.style.left = x + 'px';
      img.style.top = y + 'px';
      trail.appendChild(img);
      show(w);

      setTimeout(() => {
        img.classList.add('out');
        img.addEventListener('animationend', () => img.remove(), { once: true });
      }, VISIBLE_FOR);
    });
    hero.addEventListener('pointerleave', () => { last = null; });
  }

  if (touch || reduce) {
    const imgs = WORK.map(w => {
      const i = document.createElement('img');
      i.src = w.src; i.alt = '';
      reel.appendChild(i);
      return i;
    });
    let k = 0;
    imgs[0].classList.add('on');
    show(WORK[0]);
    if (!reduce) {
      setInterval(() => {
        imgs[k].classList.remove('on');
        k = (k + 1) % imgs.length;
        imgs[k].classList.add('on');
        show(WORK[k]);
      }, 900);
    }
  }

  // local time in Cambridge, bottom centre
  const clock = document.getElementById('clock');
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', second: '2-digit' });
  const tick = () => { clock.textContent = `Cambridge, MA  ${fmt.format(new Date())}`; };
  tick();
  setInterval(tick, 1000);

  // give the top bar a background once the page scrolls past the hero
  const bar = document.getElementById('top-bar');
  const onScroll = () => bar.classList.toggle('solid', window.scrollY > window.innerHeight * 0.85);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

document.getElementById('yr').textContent = new Date().getFullYear();
