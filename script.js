// Sheshadrie Priyasad — "In Bloom"
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- loader: petals open one by one ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const petal = (len, wide) => `M0 0 C ${wide} ${-len * .35}, ${wide * .8} ${-len}, 0 ${-len} C ${-wide * .8} ${-len}, ${-wide} ${-len * .35}, 0 0Z`;
  const flowerParts = [];
  [['#bloomOuter', 10, 88, 28, 0], ['#bloomInner', 8, 54, 20, 22]].forEach(([id, n, len, wide, turn]) => {
    for (let i = 0; i < n; i++) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', petal(len, wide));
      p.style.setProperty('--r', `${(360 / n) * i + turn}deg`);
      $(id).append(p);
      flowerParts.push(p);
    }
  });
  const loader = $('#loader');
  const began = performance.now();
  const LOAD_MS = reduce ? 300 : 2200;
  let loaded = false;
  function closeLoader() {
    if (loaded) return;
    loaded = true;
    loader.classList.add('gone');
  }
  const tick = setInterval(() => {
    const p = clamp((performance.now() - began) / LOAD_MS);
    $('#pct').textContent = Math.round(p * 100);
    flowerParts.forEach((el, i) => { if (i / flowerParts.length < p) el.classList.add('open'); });
    if (p === 1) { clearInterval(tick); setTimeout(closeLoader, reduce ? 0 : 600); }
  }, 60);
  $('#skip').addEventListener('click', closeLoader);

  /* ---------- falling petals + flowers ---------- */
  const canvas = $('#petals'), ctx = canvas.getContext('2d');
  let W, H;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * d; canvas.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  size();
  addEventListener('resize', size);
  let accent = '#d9a52b';
  const mouse = { x: -999, y: -999 };
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  const make = anywhere => ({ x: Math.random() * W, y: anywhere ? Math.random() * H : -20, r: 5 + Math.random() * 7, a: Math.random() * 6, v: .35 + Math.random() * .6, s: Math.random() * .03 - .015, px: 0 });
  const falling = reduce ? [] : Array.from({ length: innerWidth < 700 ? 12 : 24 }, () => make(true));
  let blooms = [];
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = accent;
    falling.forEach((p, i) => {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 110) p.px += (dx / (d || 1)) * .7;
      p.px *= .94;
      p.x += Math.sin(p.a) * .6 + p.px;
      p.y += p.v;
      p.a += .012 + p.s;
      if (p.y > H + 20 || p.x < -40 || p.x > W + 40) falling[i] = make(false);
      ctx.save();
      ctx.globalAlpha = .5;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * .5, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    });
    blooms = blooms.filter(b => now - b.t < 2600);
    blooms.forEach(b => {
      const age = Math.max(0, now - b.t), grow = 1 - Math.pow(1 - clamp(age / 600), 3);
      ctx.save();
      ctx.globalAlpha = clamp((2600 - age) / 700);
      ctx.translate(b.x, b.y - age * .02);
      ctx.rotate(age / 1400 + b.spin);
      ctx.fillStyle = b.color;
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.ellipse(0, -b.r * .62 * grow, b.r * .34 * grow, b.r * .62 * grow, 0, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(0, 0, b.r * .26 * grow, 0, 7);
      ctx.fill();
      ctx.restore();
    });
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  const colours = ['#e8a23a', '#e5718a', '#c94f4f', '#8c6fd1', '#4f7fd1'];
  function bloomAt(x, y, r = 18 + Math.random() * 22, delay = 0) {
    blooms.push({ x, y, r, t: performance.now() + delay, spin: Math.random() * 6, color: colours[Math.random() * colours.length | 0] });
  }
  let sent = 0;
  $$('[data-flowers]').forEach(b => b.addEventListener('click', () => {
    for (let i = 0; i < 22; i++) bloomAt(Math.random() * W, Math.random() * H, 16 + Math.random() * 30, i * 45);
    sent++;
    $('#flowerMsg').textContent = sent === 1 ? 'One flower sent. Thank you!' : `${sent} flowers sent. Her garden is filling up.`;
  }));
  // A tap on empty space plants a flower there.
  addEventListener('click', e => {
    if (e.target.closest('a, button, dialog, header, img, li, .packet')) return;
    bloomAt(e.clientX, e.clientY);
  });

  /* ---------- hero parallax ---------- */
  const art = $('#heroArt');
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      $$('.arch', art).forEach((a, i) => { const k = [12, 30, -24][i]; a.style.translate = `${x * k}px ${y * k}px`; });
    }, { passive: true });
  }

  /* ---------- reveal + counters ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -60px 0px' });
  $$('.reveal').forEach(el => io.observe(el));
  const counter = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    counter.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, suffix = el.dataset.suffix || '';
    const from = end > 1900 ? 1950 : 0, t0 = performance.now();
    if (reduce) return;
    (function run(now) {
      const p = clamp((now - t0) / 1400);
      el.textContent = Math.round(from + (end - from) * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(run);
    })(t0);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => counter.observe(el));

  /* ---------- wardrobe ---------- */
  const looks = {
    gold: { name: 'Marigold', n: 6, text: 'A golden saree, jhumka earrings and a white wall: December, dressed for a celebration.' },
    blue: { name: 'Blue lotus', n: 5, text: 'An easy blue shirt dress against a wall of ferns. Sunday afternoon in the garden.' },
    cocoa: { name: 'Cinnamon', n: 3, text: 'A deep brown dress against warm stone and brass. Quiet, and very sure of itself.' },
  };
  const lookImg = $('#lookImg'), thumbs = $('#thumbs');
  let look = 'gold', shotNo = 1;
  function showShot(n) {
    shotNo = n;
    lookImg.src = `assets/img/${look}-${n}.jpg`;
    lookImg.alt = `Sheshadrie, ${looks[look].name} look, photo ${n}`;
    lookImg.classList.remove('swap');
    void lookImg.offsetWidth;
    lookImg.classList.add('swap');
    $$('button', thumbs).forEach((b, i) => b.setAttribute('aria-current', i + 1 === n));
  }
  function setLook(key) {
    look = key;
    document.documentElement.dataset.look = key;
    accent = { gold: '#d9a52b', blue: '#4a63b8', cocoa: '#a4654a' }[key];
    $('#lookTitle').textContent = looks[key].name;
    $('#lookText').textContent = looks[key].text;
    thumbs.innerHTML = '';
    for (let i = 1; i <= looks[key].n; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Photo ${i}`);
      b.innerHTML = `<img src="assets/img/${key}-${i}.jpg" alt="" loading="lazy">`;
      b.addEventListener('click', () => showShot(i));
      thumbs.append(b);
    }
    $$('.swatches button').forEach(b => b.setAttribute('aria-pressed', b.dataset.set === key));
    showShot(1);
  }
  $$('.swatches button').forEach(b => b.addEventListener('click', e => {
    setLook(b.dataset.set);
    for (let i = 0; i < 8; i++) bloomAt(e.clientX + (Math.random() - .5) * 240, e.clientY + (Math.random() - .5) * 120, 12 + Math.random() * 16, i * 50);
  }));
  $('#lookMain').addEventListener('click', () => showShot(shotNo % looks[look].n + 1));
  setLook('gold');

  /* ---------- films: seed packets ---------- */
  const films = [
    [1997, 'Apaye Thathpara Asu Haradahak', 'child artist'],
    [2011, 'Challenges', 'as Sharanya'],
    [2012, 'Senasuru Maruwa', 'as Anuththara'],
    [2013, 'Double Trouble', ''],
    [2015, 'Address Na', 'as Subha'],
    [2016, 'Zoom', 'as Shanuli'],
    [2024, 'Weerya', 'as Thilini Jayawardena'],
    [2024, 'Sihinayaki Adare', 'as Divya'],
    [2026, 'Eda Raa', 'as Priyani Dharmadasa'],
    [2026, 'Agnijaya', ''],
    [2026, 'Rahai Jeewithe', ''],
  ];
  const hues = [38, 8, 265, 190, 340, 215, 20, 320, 250, 12, 100];
  function drawing(i, h) {
    const n = 5 + (i % 4), thin = 9 + (i % 3) * 4;
    const petals = Array.from({ length: n }, (_, k) => `<ellipse cx="0" cy="-20" rx="${thin}" ry="21" fill="hsl(${h} 68% ${58 + (k % 2) * 8}%)" transform="rotate(${(360 / n) * k})"/>`).join('');
    return `<svg viewBox="-50 -50 100 122" aria-hidden="true"><path d="M0 0 Q ${i % 2 ? 10 : -10} 40 0 72" stroke="#4f6f52" stroke-width="3" fill="none"/><path d="M0 48 q 22 -18 26 -4 q -10 14 -26 4" fill="#6d8f6a"/>${petals}<circle r="10" fill="#f6d26b"/></svg>`;
  }
  films.forEach(([year, title, role], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'packet reveal';
    b.style.setProperty('--h', hues[i]);
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', [title, year, role].filter(Boolean).join(', '));
    b.innerHTML = `<span aria-hidden="true">
      <span class="face"><small>Film no. ${i + 1}</small>${drawing(i, hues[i])}<strong>${title}</strong></span>
      <span class="face back"><b>${year}</b><strong>${title}</strong><em>${role}</em></span>
    </span>`;
    b.addEventListener('click', () => b.setAttribute('aria-pressed', b.classList.toggle('flipped')));
    $('#packets').append(b);
    io.observe(b);
  });

  /* ---------- channel ---------- */
  [
    ['NvrKGvDtZuM', 'safari-2', 'We went on safari', 'Yala'],
    ['SltZ_Wzb6-Y', 'road-trip', 'Come to Yala with us', 'Road trip, part 1'],
    ['0TYcY58vELY', 'couple-car', 'Getting ready, the two of us', 'Behind the scenes of Ridee Rayak'],
    ['lXSfncZiU38', 'lounge', 'Last week', 'A visit to the cinema hall'],
    ['YaRES5TcGvk', 'cap', 'Travel to Australia with us', 'A long holiday vlog'],
    ['N5mIr-hU5Qw', 'coffee', 'How the day went', 'Day vlog'],
  ].forEach(([id, img, title, sub]) => {
    const a = document.createElement('a');
    a.className = 'vlog reveal';
    a.href = `https://www.youtube.com/watch?v=${id}`;
    a.target = '_blank';
    a.rel = 'noopener';
    a.innerHTML = `<i><img src="assets/img/${img}.jpg" alt="" loading="lazy"></i><h3>${title}</h3><p>${sub}</p>`;
    $('#vlogs').append(a);
    io.observe(a);
  });

  /* ---------- photo walk ---------- */
  // [file, caption, wide]
  const photos = [
    ['gold-4', 'In marigold'], ['safari-1', 'Looking out, Yala', 1], ['blue-3', 'A glance back'],
    ['agnijaya-1', 'From the Agnijaya promo', 1], ['cocoa-1', 'Brass and stone'], ['gala', 'A night at the show', 1],
    ['gold-3', 'Jhumkas'], ['road-trip', 'On the road with Krishan', 1], ['blue-4', 'Among the ferns'],
    ['flowers', 'Wearing flowers', 1], ['carousel', 'Christmas carousel'], ['night-drive', 'Night drive', 1],
    ['cocoa-3', 'Cinnamon'], ['coffee', 'First, coffee', 1], ['gold-5', 'Chin up'],
    ['trail', 'On the trail', 1], ['blue-5', 'Garden afternoon'], ['agnijaya-2', 'From the Agnijaya promo', 1],
    ['gold-6', 'Beside the little tree'], ['on-the-way', 'On the way', 1], ['cocoa-2', 'By the wall'],
    ['at-home', 'At home', 1], ['christmas', 'Once upon a Christmas'], ['couple-car', 'Dressed up', 1],
  ];
  const track = $('#track');
  photos.forEach(([file, caption, wide], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = wide ? 'shot wide' : 'shot';
    b.innerHTML = `<img src="assets/img/${file}.jpg" alt="${caption}" loading="lazy">`;
    b.addEventListener('click', () => openPhoto(i));
    track.append(b);
  });
  // On a wide screen the page pins and vertical scrolling moves the photos sideways.
  const walk = $('#walk'), wrap = $('#trackWrap'), bar = $('#walkBar');
  let travel = 0;
  function layoutWalk() {
    const pin = !reduce && innerWidth > 900 && innerHeight > 600;
    walk.classList.toggle('pinned', pin);
    travel = Math.max(0, track.scrollWidth - wrap.clientWidth);
    walk.style.height = pin ? `${innerHeight + travel}px` : '';
    track.style.transform = '';
    if (pin) wrap.scrollLeft = 0;
    $('#walkHint').textContent = pin ? 'Keep scrolling. Tap a photo to see it large.' : 'Swipe sideways. Tap a photo to see it large.';
    moveWalk();
  }
  function moveWalk() {
    if (walk.classList.contains('pinned')) {
      const p = clamp(-walk.getBoundingClientRect().top / (travel || 1));
      track.style.transform = `translateX(${-p * travel}px)`;
      bar.style.transform = `scaleX(${p})`;
    } else {
      bar.style.transform = `scaleX(${clamp(wrap.scrollLeft / (travel || 1))})`;
    }
  }
  wrap.addEventListener('scroll', moveWalk, { passive: true });
  // Keyboard users: bring the focused photo into view while pinned.
  track.addEventListener('focusin', e => {
    if (!walk.classList.contains('pinned') || !e.target.matches(':focus-visible')) return;
    wrap.scrollLeft = 0;
    const want = clamp(e.target.offsetLeft - innerWidth / 3, 0, travel);
    scrollTo({ top: walk.offsetTop + want, behavior: 'instant' });
  });

  /* ---------- viewer ---------- */
  const box = $('#box'), boxBody = $('#boxBody');
  let current = 0;
  function openPhoto(i) {
    current = (i + photos.length) % photos.length;
    const [file, caption] = photos[current];
    box.classList.remove('video');
    boxBody.innerHTML = `<figure><img src="assets/img/${file}.jpg" alt="${caption}"><figcaption>${caption}</figcaption></figure>`;
    if (!box.open) box.showModal();
  }
  $('#boxPrev').addEventListener('click', () => openPhoto(current - 1));
  $('#boxNext').addEventListener('click', () => openPhoto(current + 1));
  $('#boxX').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => (boxBody.innerHTML = ''));
  box.addEventListener('keydown', e => {
    if (box.classList.contains('video')) return;
    if (e.key === 'ArrowLeft') openPhoto(current - 1);
    if (e.key === 'ArrowRight') openPhoto(current + 1);
  });
  $$('[data-video]').forEach(m => m.addEventListener('click', () => {
    const id = m.dataset.video, title = m.dataset.title;
    box.classList.add('video');
    boxBody.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${title}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe><p>${title} · <a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Watch on YouTube ↗</a></p>`;
    box.showModal();
  }));

  /* ---------- scroll: story vine + active link ---------- */
  const vine = $('#vine'), links = $$('#nav a');
  function onScroll() {
    const r = vine.getBoundingClientRect();
    vine.style.setProperty('--grow', clamp((innerHeight * .65 - r.top) / r.height));
    let active = null;
    links.forEach(a => { if ($(a.getAttribute('href')).getBoundingClientRect().top < innerHeight * .5) active = a; });
    links.forEach(a => a.classList.toggle('active', a === active));
    moveWalk();
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', layoutWalk);
  addEventListener('load', layoutWalk);
  layoutWalk();
  onScroll();

  /* ---------- mobile menu ---------- */
  const menu = $('#menu'), nav = $('#nav');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  links.forEach(a => a.addEventListener('click', () => setMenu(false)));
})();
