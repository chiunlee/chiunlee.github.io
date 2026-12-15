// Password gate. The work, About and project pages are encrypted (AES-GCM);
// this derives the key from the password and decrypts them in the browser.
// After one correct entry the key is remembered on this device, so project
// pages open without asking again.
(() => {
  const meta = document.querySelector('meta[name="lock"]');
  const blocks = [...document.querySelectorAll('.locked')];
  if (!meta || !blocks.length) {            // source preview: nothing is encrypted
    document.documentElement.classList.add('unlocked');
    return;
  }
  const [saltB64, iterStr] = meta.content.split(':');
  const STORE = 'cl-key-' + saltB64;        // a rebuild (new salt) asks again
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const root = document.documentElement;
  root.classList.add('is-locked');

  async function keyFromPassword(pw) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: bytes(saltB64), iterations: +iterStr, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
  }

  async function open(key) {
    const html = [];
    for (const b of blocks) {               // throws if the key is wrong
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(b.dataset.iv) }, key, bytes(b.dataset.ct));
      html.push(new TextDecoder().decode(plain));
    }
    blocks.forEach((b, i) => { b.outerHTML = html[i]; });
    root.classList.remove('is-locked');
    root.classList.add('unlocked');
    document.dispatchEvent(new Event('unlocked'));
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  }

  // remembered key from an earlier visit
  const saved = localStorage.getItem(STORE);
  if (saved) {
    crypto.subtle.importKey('raw', bytes(saved), 'AES-GCM', true, ['decrypt'])
      .then(open)
      .catch(() => localStorage.removeItem(STORE));
  }

  const form = document.getElementById('gate');
  const input = document.getElementById('pw');
  const msg = document.getElementById('gate-msg');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    msg.textContent = 'Checking…';
    try {
      const key = await keyFromPassword(input.value);
      await open(key);
      localStorage.setItem(STORE, b64(await crypto.subtle.exportKey('raw', key)));
      msg.textContent = '';
      document.dispatchEvent(new Event('gate-opened'));
    } catch {
      msg.textContent = 'Wrong password';
      form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
      input.select();
    }
  });

  // while locked, in-page links to the work point at the password field instead
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && root.classList.contains('is-locked') && a.getAttribute('href') !== '#top') {
      e.preventDefault();
      input?.focus();
    }
  });
})();
