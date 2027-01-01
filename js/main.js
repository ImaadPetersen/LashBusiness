// Navigation, back-to-top and service cards
const menu = document.querySelector('#menu'), nav = document.querySelector('#nav');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', nav.classList.toggle('open')));

const topButton = document.querySelector('#top');
addEventListener('scroll', () => topButton.hidden = scrollY < 500);
topButton.addEventListener('click', () => scrollTo({top: 0}));

function renderServices(grid, filter) {
  const list = SERVICES.filter((s, i) =>
    filter === 'popular' ? [0, 1, 2].includes(i) : filter === 'All' || s.category === filter);
  // To add photos: replace the image path below with one per service
  grid.innerHTML = list.map(s => `<article class="card">
    <img src="assets/images/lashes.svg" alt="" loading="lazy">
    <h3>${s.name}</h3><p>${s.description}</p>
    <p class="meta"><strong>R${s.price}</strong> <span>${s.minutes} min</span></p>
    <a class="btn" href="booking.html?service=${encodeURIComponent(s.name)}">Book<span class="sr"> ${s.name}</span></a></article>`).join('');
}

document.querySelectorAll('[data-services]').forEach(grid => {
  const type = grid.dataset.services;
  renderServices(grid, type === 'all' ? 'All' : type);
  const bar = document.querySelector('.filters');
  if (type !== 'all' || !bar) return;
  ['All', 'Full sets', 'Infills', 'Other'].forEach(category => {
    const button = document.createElement('button');
    button.textContent = category;
    button.setAttribute('aria-pressed', category === 'All');
    button.addEventListener('click', () => {
      bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
      renderServices(grid, category);
    });
    bar.append(button);
  });
});

// 3D lash fan in the hero: follows the mouse or a finger
const art = document.querySelector('.hero img');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (art) {
  const canvas = document.createElement('canvas'), c = canvas.getContext('2d');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Three-dimensional fan of curled eyelashes');
  art.replaceWith(canvas);
  const lashes = Array.from({length: 150}, (_, i) => {
    const x = i / 149 * 2 - 1, jitter = Math.sin(i * 91.7);
    return {x, jitter, length: .38 + .3 * Math.sin((x + 1) * 1.35) + jitter * .06};
  });
  let targetX = 0, targetY = 0, yaw = 0, pitch = 0, visible = true;
  const hero = canvas.closest('.hero');
  hero.addEventListener('pointermove', e => {
    const box = hero.getBoundingClientRect();
    targetX = (e.clientX - box.left) / box.width - .5;
    targetY = (e.clientY - box.top) / box.height - .5;
    if (still) draw(0);
  });
  function project(x, y, z, size) {
    const x1 = x * Math.cos(yaw) + z * Math.sin(yaw), z1 = z * Math.cos(yaw) - x * Math.sin(yaw);
    const y1 = y * Math.cos(pitch) - z1 * Math.sin(pitch), z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch);
    const p = 3.2 / (3.2 - z2);
    return [size / 2 + x1 * p * size * .36, size * .42 + y1 * p * size * .36];
  }
  function draw(time) {
    const size = canvas.clientWidth, ratio = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(size * ratio)) canvas.width = canvas.height = Math.round(size * ratio);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.clearRect(0, 0, size, size);
    const sway = still ? .15 : Math.sin(time / 2600) * .35;
    yaw += (sway + targetX * 1.1 - yaw) * (still ? 1 : .06);
    pitch += (targetY * .6 - pitch) * (still ? 1 : .06);
    c.lineCap = 'round';
    lashes.forEach(({x, jitter, length}) => {
      const root = [x, .42 * (1 - x * x) - .1, .55 * (1 - x * x) - .2];
      let last = project(...root, size);
      for (let s = 1; s <= 10; s++) {
        const t = s / 10;
        const point = project(
          root[0] + (x * .75 + jitter * .08) * length * t,
          root[1] + length * (1.15 * t - 1.25 * t * t * t),
          root[2] + length * .8 * t, size);
        c.strokeStyle = `hsl(25 ${22 + t * 18}% ${20 + t * 34}%)`;
        c.lineWidth = Math.max(.4, size / 170 * (1 - t));
        c.beginPath(); c.moveTo(...last); c.lineTo(...point); c.stroke();
        last = point;
      }
    });
    c.strokeStyle = '#8c6f55'; c.lineWidth = size / 130; c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const x = i / 20 - 1;
      c.lineTo(...project(x, .42 * (1 - x * x) - .1, .55 * (1 - x * x) - .2, size));
    }
    c.stroke();
  }
  new IntersectionObserver(([entry]) => visible = entry.isIntersecting).observe(canvas);
  if (still) { draw(0); addEventListener('resize', () => draw(0)); }
  else requestAnimationFrame(function loop(time) { if (visible) draw(time); requestAnimationFrame(loop); });
}

// 3D tilt on treatment cards (mouse only)
if (!still && matchMedia('(hover: hover)').matches) {
  let tilted;
  const reset = () => { if (tilted) tilted.style.transform = ''; };
  document.addEventListener('pointermove', e => {
    const card = e.target.closest?.('.card');
    if (card !== tilted) reset();
    tilted = card;
    if (!card) return;
    const box = card.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - .5, y = (e.clientY - box.top) / box.height - .5;
    card.style.transform = `perspective(700px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg) translateZ(8px)`;
  });
}

// Rotating 3D treatment ring and gold sparkles on the homepage
const heroSection = document.querySelector('.hero');
if (heroSection) {
  const ring = document.createElement('section');
  ring.className = 'stage';
  ring.setAttribute('aria-label', 'Treatment carousel');
  ring.innerHTML = '<h2>Find your look</h2><div class="ring">' + SERVICES.slice(0, 6).concat(SERVICES.slice(13, 15))
    .map((s, i) => `<a style="--i:${i}" href="booking.html?service=${encodeURIComponent(s.name)}"><strong>${s.name}</strong><span>R${s.price}</span></a>`)
    .join('') + '</div>';
  heroSection.after(ring);
  for (let i = 0; i < 28; i++) {
    const spark = document.createElement('i');
    spark.className = 'spark';
    spark.setAttribute('aria-hidden', 'true');
    spark.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;--s:${2 + Math.random() * 5}px;animation-delay:-${Math.random() * 9}s`;
    heroSection.append(spark);
  }
}

// Sections and cards swing into view while scrolling
if (!still) {
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.animate([
      {opacity: 0, transform: 'perspective(900px) translateY(60px) rotateX(-18deg)'},
      {opacity: 1, transform: 'perspective(900px) translateY(0) rotateX(0)'}
    ], {duration: 800, easing: 'cubic-bezier(.2,.8,.2,1)'});
    reveal.unobserve(entry.target);
  }), {threshold: .15});
  document.querySelectorAll('main h2, .card, .two > div').forEach(el => reveal.observe(el));
}

// Lash preview: choose a style, see it drawn, then book it
if (heroSection) {
  // [service name, lashes, fan size, fan spread, thickness, what it looks like]
  const STYLES = [
    ['Classic lashes', 42, 1, 0, 1.8, 'Soft and natural, with clear separate lashes.'],
    ['Hybrid lashes', 42, 2, 7, 1.4, 'Textured, with a little extra fullness.'],
    ['Volume lashes', 40, 4, 12, .9, 'Fluffy and full from fine fans.'],
    ['Mega volume lashes', 44, 7, 14, .7, 'The darkest, densest lash line.'],
    ['Wispy lashes', 40, 2, 8, 1.2, 'Feathery, with longer spikes between shorter lashes.'],
    ['Wet-look lashes', 22, 4, 2, 1.1, 'Glossy-looking closed spikes with gaps between them.']
  ];
  const studio = document.createElement('section');
  studio.className = 'studio';
  studio.innerHTML = `<h2>Try your lashes on</h2><div class="choices" role="group" aria-label="Lash style">${
    STYLES.map((s, i) => `<button type="button" data-i="${i}">${s[0].replace(' lashes', '')}</button>`).join('')
  }</div><svg viewBox="0 0 600 340" role="img"></svg><p aria-live="polite"></p><a class="btn">Book this look</a>`;
  heroSection.after(studio);
  const svg = studio.querySelector('svg');
  function show(index) {
    const [name, count, fan, spread, width, text] = STYLES[index];
    let paths = '';
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1), x = 110 + 380 * t, y = 190 - 85 * Math.sin(Math.PI * t);
      const spike = index === 4 && i % 5 === 0 ? 1.4 : 1;
      const length = (42 + 48 * Math.sin(Math.PI * t * .8)) * spike;
      for (let j = 0; j < fan; j++) {
        const angle = (-150 + 120 * t + (fan > 1 ? (j / (fan - 1) - .5) * spread : 0)) * Math.PI / 180;
        const dx = Math.cos(angle) * length, dy = Math.sin(angle) * length;
        paths += `<path pathLength="1" stroke-width="${width}" d="M${x} ${y}q${dx * .8} ${dy * .8 + 12} ${dx} ${dy - 12}"/>`;
      }
    }
    svg.setAttribute('aria-label', `Drawing of ${name} on an open eye`);
    svg.innerHTML = `<circle cx="300" cy="190" r="72" fill="#8a5a44"/><circle cx="300" cy="190" r="32" fill="#1d0d12"/><circle cx="322" cy="168" r="12" fill="#fff"/>
      <g fill="none" stroke="#321621" stroke-linecap="round"><path stroke-width="5" d="M110 190C200 76 400 76 490 190"/><path stroke-width="2" d="M110 190C200 285 400 285 490 190"/><g class="draw">${paths}</g></g>`;
    studio.querySelector('p').textContent = text;
    studio.querySelector('.btn').href = `booking.html?service=${encodeURIComponent(name)}`;
    studio.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === index));
  }
  studio.querySelector('.choices').addEventListener('click', e => {
    if (e.target.dataset.i) show(Number(e.target.dataset.i));
  });
  show(0);
}

// Blink intro (once per visit), scroll progress, moving band and button ripples
if (!still) {
  let seen = false;
  try { seen = sessionStorage.getItem('blinked'); sessionStorage.setItem('blinked', '1'); } catch {}
  if (heroSection && !seen) {
    const blink = document.createElement('div');
    blink.className = 'blink';
    blink.setAttribute('aria-hidden', 'true');
    blink.innerHTML = '<i></i><i></i>';
    document.body.append(blink);
    setTimeout(() => blink.remove(), 1800);
  }
  document.addEventListener('click', e => {
    const button = e.target.closest('.btn, .choices button, .filters button');
    if (!button) return;
    const box = button.getBoundingClientRect();
    button.animate([{boxShadow: '0 0 0 0 #b8935acc'}, {boxShadow: `0 0 0 ${Math.min(box.height, 24)}px #b8935a00`}], 600);
  });
}
const progress = document.createElement('div');
progress.className = 'progress';
document.body.append(progress);
addEventListener('scroll', () => {
  progress.style.transform = `scaleX(${scrollY / Math.max(1, document.body.scrollHeight - innerHeight)})`;
}, {passive: true});
if (heroSection) {
  const band = document.createElement('div');
  band.className = 'band';
  band.setAttribute('aria-hidden', 'true');
  const words = ['Classic', 'Hybrid', 'Volume', 'Mega volume', 'Wispy', 'Wet-look', 'Lash lift'].map(w => `<span>${w}</span>`).join('');
  band.innerHTML = `<div>${words.repeat(4)}</div>`;
  heroSection.after(band);
}

// "Your visit" flip cards and a 3D tilt on the lash preview
if (heroSection) {
  const visit = document.createElement('section');
  visit.className = 'visit';
  const steps = [
    ['Consult', 'We talk about your eye shape, natural lashes and the look you want.'],
    ['Design', 'Lengths and curls are mapped to suit your eyes.'],
    ['Apply', 'You lie back and relax while your set is applied.'],
    ['Aftercare', 'You leave knowing how to keep your lashes looking good.']];
  visit.innerHTML = '<h2>Your visit</h2><p>Tap a card to turn it over.</p><div class="flips">' + steps.map(([title, text]) =>
    `<button type="button" class="flip" aria-pressed="false"><span><b>${title}</b><em>${text}</em></span></button>`).join('') + '</div>';
  visit.addEventListener('click', e => {
    const card = e.target.closest('.flip');
    if (card) card.setAttribute('aria-pressed', card.getAttribute('aria-pressed') !== 'true');
  });
  document.querySelector('.tint')?.before(visit);
  const studio = document.querySelector('.studio'), eye = studio?.querySelector('svg');
  if (eye && !still) {
    studio.addEventListener('pointermove', e => {
      const box = eye.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - .5, y = (e.clientY - box.top) / box.height - .5;
      eye.style.transform = `perspective(900px) rotateY(${x * 18}deg) rotateX(${-y * 14}deg)`;
    });
    studio.addEventListener('pointerleave', () => eye.style.transform = '');
  }
}

// Living background: curled lashes that drift and move away from the pointer
const sky = document.createElement('canvas');
sky.className = 'sky';
sky.setAttribute('aria-hidden', 'true');
document.body.prepend(sky);
const ink = sky.getContext('2d');
const drifters = Array.from({length: innerWidth < 760 ? 22 : 50}, () => ({
  x: Math.random(), y: Math.random(), size: 14 + Math.random() * 34,
  speed: .15 + Math.random() * .4, turn: Math.random() * 6.28
}));
let pointerX = -999, pointerY = -999;
addEventListener('pointermove', e => { pointerX = e.clientX; pointerY = e.clientY; }, {passive: true});
function paintSky(time) {
  if (sky.width !== innerWidth || sky.height !== innerHeight) { sky.width = innerWidth; sky.height = innerHeight; }
  ink.clearRect(0, 0, sky.width, sky.height);
  ink.lineCap = 'round';
  drifters.forEach(d => {
    if (!still) { d.y -= d.speed / 1200; if (d.y < -.05) d.y = 1.05; }
    let x = d.x * sky.width + Math.sin(time / 2400 + d.turn) * 30, y = d.y * sky.height;
    const distance = Math.hypot(x - pointerX, y - pointerY);
    if (distance < 140 && !still) { x += (x - pointerX) * (140 - distance) / 140; y += (y - pointerY) * (140 - distance) / 140; }
    ink.save();
    ink.translate(x, y);
    ink.rotate(d.turn + (still ? 0 : time / 5000 * d.speed));
    ink.strokeStyle = 'rgba(140,111,85,.38)';
    ink.lineWidth = d.size / 16;
    ink.beginPath(); ink.moveTo(-d.size / 2, 0); ink.quadraticCurveTo(0, d.size * .45, d.size / 2, -d.size * .25); ink.stroke();
    ink.restore();
  });
  if (!still) requestAnimationFrame(paintSky);
}
requestAnimationFrame(paintSky);

// "Step inside": scrolling zooms through an eye into the next lash style
if (heroSection && !still) {
  const SCENES = [
    ['Classic', 'Soft, natural definition', 38, 1, '#8a5a44'],
    ['Hybrid', 'Texture with a little more', 40, 2, '#6f7b63'],
    ['Volume', 'Full, fluffy fans', 40, 4, '#5d6f80'],
    ['Mega volume', 'Dark, dense drama', 44, 6, '#7a5534']];
  const journey = document.createElement('section');
  journey.className = 'journey';
  journey.setAttribute('aria-label', 'Scroll through lash styles');
  journey.innerHTML = '<div><canvas aria-hidden="true"></canvas><h2></h2><p></p><small>Keep scrolling to step inside</small></div>';
  heroSection.after(journey);
  const view = journey.querySelector('canvas'), g = view.getContext('2d');
  const title = journey.querySelector('h2'), line = journey.querySelector('p');
  let current = -1, waiting = false;

  function eye([, , count, fan, colour], s) {
    const almond = () => { g.beginPath(); g.moveTo(-s, 0); g.bezierCurveTo(-s * .45, -s * .62, s * .45, -s * .62, s, 0); g.bezierCurveTo(s * .45, s * .52, -s * .45, s * .52, -s, 0); };
    const disc = (r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(0, 0, r * s, 0, 7); g.fill(); };
    g.save(); almond(); g.fillStyle = '#fffaf5'; g.fill(); g.clip();
    disc(.38, colour); disc(.23, '#1d120e');
    g.restore();
    g.strokeStyle = '#33221c'; g.lineCap = 'round';
    g.lineWidth = s * .025; almond(); g.stroke();
    g.lineWidth = Math.max(.3, s * .012 / Math.sqrt(fan));
    g.beginPath();
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1), u = 1 - t;
      const x = s * (-u * u * u - 1.35 * u * u * t + 1.35 * u * t * t + t * t * t);
      const y = -s * 1.86 * u * t;
      for (let j = 0; j < fan; j++) {
        const angle = (-150 + 120 * t + (j - (fan - 1) / 2) * 3) * Math.PI / 180;
        const length = s * (.17 + .2 * Math.sin(Math.PI * t * .8));
        const dx = Math.cos(angle) * length, dy = Math.sin(angle) * length;
        g.moveTo(x, y); g.quadraticCurveTo(x + dx * .8, y + dy * .8 + s * .05, x + dx, y + dy - s * .06);
      }
    }
    g.stroke();
  }

  function render() {
    waiting = false;
    const box = journey.getBoundingClientRect(), w = view.clientWidth, h = view.clientHeight;
    if (box.bottom < 0 || box.top > innerHeight) return;
    const progress = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
    const ratio = Math.min(devicePixelRatio || 1, 2);
    view.width = w * ratio; view.height = h * ratio;
    g.setTransform(ratio, 0, 0, ratio, w / 2 * ratio, h * .45 * ratio);
    SCENES.forEach((scene, k) => {
      const zoom = Math.pow(7, progress * (SCENES.length - 1) - k);
      if (zoom < 60 && zoom > .004) eye(scene, Math.min(w * .42, h * .5) * zoom);
    });
    const index = Math.round(progress * (SCENES.length - 1));
    if (index !== current) {
      current = index;
      [title.textContent, line.textContent] = SCENES[index];
      title.animate([{opacity: 0, transform: 'translateY(40px)'}, {opacity: 1, transform: 'none'}], 600);
    }
  }
  const request = () => { if (!waiting) { waiting = true; requestAnimationFrame(render); } };
  addEventListener('scroll', request, {passive: true});
  addEventListener('resize', request);
  render(); request();

  // Words light up one by one as you read
  const about = document.querySelector('.tint p:last-of-type');
  if (about) {
    about.classList.add('reveal-words');
    about.innerHTML = about.textContent.split(' ').map(word => `<span>${word}</span>`).join(' ');
    const light = () => {
      const done = (innerHeight * .9 - about.getBoundingClientRect().top) / (innerHeight * .5);
      const words = about.querySelectorAll('span');
      words.forEach((word, i) => word.style.opacity = i / words.length < done ? 1 : .18);
    };
    addEventListener('scroll', light, {passive: true});
    light();
  }
}
