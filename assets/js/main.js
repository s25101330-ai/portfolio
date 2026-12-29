/* Lea Famat – personal website. No libraries needed. */
(() => {
  /* Messages from the contact form are delivered to this address. */
  const EMAIL = 's25101330@stu.edu.tw';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }
  };
  const starPath = (c, x, y, r, rot = 0) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const q = i % 2 ? r * .46 : r, a = rot + i * Math.PI / 5;
      c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q);
    }
    c.closePath();
  };

  /* ---------- light / dark ---------- */
  const mode = $('.mode');
  const label = () => {
    const dark = root.dataset.theme === 'dark';
    mode.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    mode.title = dark ? 'Light mode' : 'Dark mode';
  };
  const setTheme = t => { root.dataset.theme = t; store.set('lea-theme', t); label(); document.dispatchEvent(new Event('themechange')); };
  const flip = from => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || calm) return setTheme(next);
    const b = from.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    root.classList.add('switching');
    const vt = document.startViewTransition(() => setTheme(next));
    vt.ready.then(() => root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    vt.finished.finally(() => root.classList.remove('switching'));
  };
  label();
  mode.addEventListener('click', () => flip(mode));

  /* ---------- tabs: the blue pill follows the cursor ---------- */
  const tabs = $('.tabs'), pill = $('.pill'), links = $$('.tabs a');
  const here = links.find(a => a.getAttribute('aria-current')) || links[0];
  const movePill = a => {
    pill.style.width = a.offsetWidth + 'px';
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
    links.forEach(l => l.classList.toggle('on', l === a));
  };
  links.forEach(a => { a.addEventListener('pointerenter', () => movePill(a)); a.addEventListener('focus', () => movePill(a)); });
  tabs.addEventListener('pointerleave', () => movePill(here));
  tabs.addEventListener('focusout', () => movePill(here));
  addEventListener('resize', () => movePill(here));
  document.fonts?.ready.then(() => { movePill(here); pill.getBoundingClientRect(); pill.style.transition = ''; });
  pill.style.transition = 'none'; movePill(here);

  /* ---------- star dust behind the cursor ---------- */
  let burst = () => {};
  if (!calm) {
    const cv = $('#sparkles'), c = cv.getContext('2d'); let bits = [], last = null, run = false;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; c.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener('resize', size);
    const tick = () => {
      c.clearRect(0, 0, innerWidth, innerHeight);
      bits = bits.filter(b => (b.life -= .022) > 0);
      for (const b of bits) {
        b.x += b.vx; b.y += b.vy; b.vy += .035; b.rot += b.spin;
        c.globalAlpha = Math.min(1, b.life * 1.6);
        starPath(c, b.x, b.y, b.r * b.life + 1, b.rot);
        c.fillStyle = b.col; c.fill(); c.lineWidth = 1; c.strokeStyle = '#10304d'; c.stroke();
      }
      c.globalAlpha = 1;
      if (bits.length) requestAnimationFrame(tick); else run = false;
    };
    const add = (x, y, p, r) => {
      bits.push({ x, y, vx: (Math.random() - .5) * p, vy: (Math.random() - .7) * p, r, rot: Math.random() * 6, spin: (Math.random() - .5) * .2, life: 1, col: ['#ffd45e', '#89cff0', '#ffffff'][Math.random() * 3 | 0] });
      if (!run) { run = true; requestAnimationFrame(tick); }
    };
    burst = (x, y, n = 16) => { for (let i = 0; i < n; i++) add(x, y, 9, 11); };
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      if (!last || Math.hypot(e.clientX - last.x, e.clientY - last.y) > 34) { last = { x: e.clientX, y: e.clientY }; add(e.clientX, e.clientY, 1.4, 7); }
    }, { passive: true });
  }

  /* ---------- buttons lean toward the cursor, cards tilt ---------- */
  $$('.btn').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      b.style.setProperty('--mx', x + 'px'); b.style.setProperty('--my', y + 'px');
      if (!calm) { b.style.setProperty('--x', (x - r.width / 2) * .14 + 'px'); b.style.setProperty('--y', (y - r.height / 2) * .22 + 'px'); }
    });
    b.addEventListener('pointerleave', () => { b.style.setProperty('--x', '0px'); b.style.setProperty('--y', '0px'); });
  });
  if (!calm) $$('[data-tilt]').forEach(t => {
    t.addEventListener('pointermove', e => {
      const r = t.getBoundingClientRect();
      t.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 12 + 'deg');
      t.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 10 + 'deg');
    });
    t.addEventListener('pointerleave', () => { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); });
  });

  /* ---------- the sky: outlined stars wake up and connect near the cursor ---------- */
  const skies = $$('.sky').map(sky => {
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); sky.prepend(cv);
    const c = cv.getContext('2d'); let W = 0, H = 0, stars = [], shots = [], mouse = null, seen = true, going = false;
    const mk = (x, y, r, planted) => ({ x, y, r, ph: Math.random() * 7, rot: Math.random() - .5, lit: planted ? 1 : 0, planted });
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2), w = sky.clientWidth, h = sky.clientHeight;
      if (w === W && h === H) return;
      W = w; H = h; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      const keep = stars.filter(s => s.planted), n = Math.min(95, W * H / 9500 | 0);
      stars = Array.from({ length: n }, () => mk(Math.random() * W, Math.random() * H * .86, 3 + Math.random() ** 3 * 14)).concat(keep);
      draw(0);
    };
    const draw = t => {
      const dark = root.dataset.theme === 'dark'; c.clearRect(0, 0, W, H);
      const lit = [];
      for (const s of stars) {
        const near = mouse ? Math.max(0, 1 - Math.hypot(mouse.x - s.x, mouse.y - s.y) / 190) : 0;
        s.lit += ((s.planted ? 1 : near) - s.lit) * .12;
        const tw = calm ? .8 : .7 + .3 * Math.sin(t / 900 + s.ph), r = s.r * (1 + s.lit * .5);
        if (near > .05) lit.push(s);
        starPath(c, s.x, s.y, r, s.rot + s.lit * .7);
        c.globalAlpha = Math.min(1, tw * (dark ? .9 : .95));
        if (dark && s.r < 7) { c.fillStyle = '#e9f6fe'; c.fill(); }
        c.lineWidth = 1.4; c.lineJoin = 'round'; c.strokeStyle = dark ? '#a9dcf5' : '#ffffff'; c.stroke();
        if (s.lit > .04) { c.globalAlpha = s.lit; c.fillStyle = '#ffd45e'; c.fill(); }
      }
      c.lineWidth = 1.2; c.strokeStyle = dark ? '#ffd45e' : '#10304d';
      lit.forEach((a, i) => lit.slice(i + 1).forEach(b => {
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) { c.globalAlpha = Math.min(a.lit, b.lit) * (1 - d / 130); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
      }));
      shots = shots.filter(s => {
        s.k += .028; const e = 1 - (1 - Math.min(1, s.k)) ** 3, x = s.x0 + (s.x - s.x0) * e, y = s.y0 + (s.y - s.y0) * e;
        c.globalAlpha = 1 - e; c.lineWidth = 3; c.strokeStyle = dark ? '#ffd45e' : '#ffffff'; c.beginPath(); c.moveTo(s.x0 + (x - s.x0) * .55, s.y0 + (y - s.y0) * .55); c.lineTo(x, y); c.stroke();
        c.globalAlpha = 1; starPath(c, x, y, 13, e * 9); c.fillStyle = '#ffd45e'; c.fill();
        if (s.k < 1) return true;
        stars.push(mk(s.x, s.y, 9, true)); return false;
      });
      c.globalAlpha = 1;
    };
    const loop = t => { draw(t); if (seen && !document.hidden) requestAnimationFrame(loop); else going = false; };
    const start = () => { if (!going && !calm) { going = true; requestAnimationFrame(loop); } };
    new ResizeObserver(size).observe(sky); size();
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) start(); }).observe(sky);
    document.addEventListener('visibilitychange', start);
    document.addEventListener('themechange', () => draw(0));
    const at = e => { const r = sky.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    sky.addEventListener('pointermove', e => { mouse = at(e); });
    sky.addEventListener('pointerleave', () => { mouse = null; });
    const plant = (x, y) => { stars.push(mk(x, y, 9, true)); if (calm) draw(0); };
    sky.addEventListener('click', e => {
      if (e.target.closest('a,button,input')) return;
      const p = at(e); plant(p.x, p.y); burst(e.clientX, e.clientY, 8); dream();
    });
    return { sky, shoot() {
      const x = W * (.48 + Math.random() * .47), y = H * (.12 + Math.random() * .5);
      if (calm) plant(x, y); else shots.push({ x, y, x0: x - 330, y0: y - 260, k: 0 });
    } };
  });

  /* ---------- a thousand dreams ---------- */
  const wish = $('.wish'), count = $('#count');
  const ideas = ['Set one small goal for this week.', 'Try something new, even a tiny thing.', 'Put on a song and do nothing else.', 'Take a quiet moment just for you.', 'Learn one thing you didn’t know yesterday.', 'Make something, even if it isn’t perfect.', 'Keep going. Slow still counts.'];
  let n = Math.min(1000, Number(store.get('lea-dreams')) || 0), turn = n;
  const show = () => { if (count) count.textContent = n.toLocaleString('en'); };
  function dream() {
    n = Math.min(1000, n + 1); store.set('lea-dreams', n); show();
    if (!wish) return;
    wish.textContent = n === 1000 ? 'A thousand dreams. You filled the whole sky.' : ideas[turn++ % ideas.length];
    wish.classList.remove('pop'); void wish.offsetWidth; wish.classList.add('pop');
  }
  show();
  $('#catch')?.addEventListener('click', e => {
    skies.find(s => s.sky.contains(e.currentTarget))?.shoot(); dream();
  });

  /* ---------- about: a small music-box tune, played by the browser ---------- */
  const tune = $('#tune');
  if (tune) {
    const img = $('#record'), still = img.src, gif = still.replace('.png', '.gif');
    const notes = [72, 0, 76, 79, 0, 84, 83, 79, 77, 0, 81, 84, 0, 81, 79, 0, 76, 0, 79, 83, 0, 79, 76, 74, 74, 0, 77, 81, 79, 0, 74, 0];
    const bass = [48, 53, 52, 55]; let ac, out, timer, i, when;
    const ping = (m, t, v, len) => {
      const f = 440 * 2 ** ((m - 69) / 12);
      [[1, 1], [2, .28], [4, .07]].forEach(([k, a]) => {
        const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * k;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len / k ** .4);
        o.connect(g).connect(out); o.start(t); o.stop(t + len);
      });
    };
    const fill = () => { while (when < ac.currentTime + 1.4) { const m = notes[i % 32]; if (m) ping(m, when, .16, 1.8); if (i % 8 === 0) ping(bass[(i / 8) % 4], when, .17, 3); when += .27; i++; } };
    const stop = () => { clearInterval(timer); timer = 0; out?.gain.setTargetAtTime(0, ac.currentTime, .12); const old = ac; setTimeout(() => old?.close(), 700); img.src = still; tune.setAttribute('aria-pressed', 'false'); $('span', tune).textContent = 'Play a quiet tune'; };
    tune.addEventListener('click', () => {
      if (timer) return stop();
      ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .7; out.connect(ac.destination);
      i = 0; when = ac.currentTime + .08; fill(); timer = setInterval(fill, 400);
      if (!calm) img.src = gif; tune.setAttribute('aria-pressed', 'true'); $('span', tune).textContent = 'Stop the music';
    });
  }
  const lights = $('#lights');
  if (lights) {
    const say = () => { $('span', lights).textContent = root.dataset.theme === 'dark' ? 'Turn the lights on' : 'Turn the lights off'; };
    say(); document.addEventListener('themechange', say); lights.addEventListener('click', () => flip(lights));
  }

  /* ---------- projects ---------- */
  const cmp = $('.compare');
  if (cmp) {
    const r = $('input', cmp), set = () => cmp.style.setProperty('--pos', r.value + '%');
    r.addEventListener('input', set); set();
    // on a mouse the divider simply follows the cursor
    cmp.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const b = cmp.getBoundingClientRect(); r.value = (e.clientX - b.left) / b.width * 100; set(); } });
  }
  const spot = $('.spot');
  if (spot) $$('.lines button').forEach(b => {
    const on = () => {
      const [x, y, w, h] = b.dataset.box.split(',');
      Object.assign(spot.style, { left: x + '%', top: y + '%', width: w + '%', height: h + '%' }); spot.classList.add('on');
      $$('.lines button').forEach(o => o.classList.toggle('on', o === b));
    };
    const off = () => { spot.classList.remove('on'); b.classList.remove('on'); };
    b.addEventListener('pointerenter', on); b.addEventListener('focus', on); b.addEventListener('click', on);
    b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') off(); }); b.addEventListener('blur', off);
  });
  const box = $('dialog');
  if (box) {
    $$('[data-zoom]').forEach(z => z.addEventListener('click', () => { const i = $('img', box); i.src = z.dataset.zoom; i.alt = z.dataset.alt; box.showModal(); }));
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('button')) box.close(); });
  }

  /* ---------- copy buttons ---------- */
  const copy = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch {
      const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch { /* not allowed */ } t.remove(); return ok;
    }
  };
  $$('.copy-btn').forEach(b => b.addEventListener('click', async e => {
    const ok = await copy(b.dataset.copy); b.textContent = ok ? 'Copied' : 'Press Ctrl+C';
    if (ok && e.clientX) burst(e.clientX, e.clientY, 10);
    setTimeout(() => { b.textContent = 'Copy'; }, 1800);
  }));

  /* ---------- send a message ----------
     Online: delivered to EMAIL through FormSubmit (formsubmit.co), no server needed.
     The first message triggers an activation email that Lea has to confirm once.
     Opened as a file on a computer, or if delivery fails: hands over to the visitor's email app. */
  const form = $('#message-form');
  if (form) {
    const status = $('.status'), send = $('#send'), msg = form.elements.message, left = $('#left');
    const rules = {
      name: v => v.trim() ? '' : 'Please add your name.',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email, like name@example.com.',
      message: v => v.trim().length >= 5 ? '' : 'Please write a short message.'
    };
    const check = k => {
      const f = form.elements[k], e = rules[k](f.value); $('#' + k + '-err').textContent = e;
      if (e) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid'); return !e;
    };
    Object.keys(rules).forEach(k => {
      form.elements[k].addEventListener('blur', () => { if (form.elements[k].value) check(k); });
      form.elements[k].addEventListener('input', () => { if (form.elements[k].hasAttribute('aria-invalid')) check(k); });
    });
    const tally = () => { left.textContent = `${msg.value.length} / ${msg.maxLength}`; };
    msg.addEventListener('input', tally); tally();

    const say = (title, text, tools) => {
      status.hidden = false; status.replaceChildren();
      const b = document.createElement('b'), p = document.createElement('p'); b.textContent = title; p.textContent = text; status.append(b, p);
      if (!tools) return;
      const row = document.createElement('div'); row.className = 'row';
      const a = document.createElement('a'); a.className = 'btn'; a.href = tools.link; a.textContent = 'Open email app';
      const c = document.createElement('button'); c.type = 'button'; c.className = 'btn ghost'; c.textContent = 'Copy message';
      c.addEventListener('click', async () => { c.textContent = await copy(`To: ${EMAIL}\n${tools.body}`) ? 'Copied' : 'Could not copy'; });
      row.append(a, c); status.append(row);
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const bad = Object.keys(rules).filter(k => !check(k));
      if (bad.length) { form.elements[bad[0]].focus(); return; }
      if (form.elements._honey.value) return;
      const d = { name: form.elements.name.value.trim(), email: form.elements.email.value.trim(), topic: form.elements.topic.value, message: msg.value.trim() };
      const subject = `${d.topic} – message from ${d.name}`, body = `${d.message}\n\nFrom: ${d.name}\nReply to: ${d.email}`;
      const tools = { body, link: `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };

      if (location.protocol === 'file:') {
        say('Your message is ready', 'Press send in your email app to deliver it. If nothing opened, use the buttons below.', tools);
        location.href = tools.link; return;
      }
      send.disabled = true; $('span', send).textContent = 'Sending…'; status.hidden = true;
      try {
        const res = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...d, _subject: subject, _template: 'table' }), signal: AbortSignal.timeout(20000)
        });
        const out = await res.json();
        if (!res.ok || String(out.success) !== 'true') throw new Error(out.message || 'Not delivered');
        say(`Thank you, ${d.name}!`, `Your message is on its way to Lea. The reply will go to ${d.email}.`);
        const r = send.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 40);
        form.reset(); tally();
      } catch (err) {
        console.warn('Contact form:', err.message);
        say('That didn’t go through', 'Your message is still here. You can send it from your own email instead.', tools);
      } finally {
        send.disabled = false; $('span', send).textContent = 'Send message';
        status.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
      }
    });
  }
})();
