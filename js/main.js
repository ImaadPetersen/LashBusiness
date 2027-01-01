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

// Photos: Pexels. Replace with your own client photos (for example 'assets/images/one.jpg')
const pexels = id => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`;
if (art) art.src = pexels(5128233);

// "Step inside": scrolling pushes through full-screen photos
if (heroSection && !still) {
  const SCENES = [[5128268, 'Consult'], [5128235, 'Design'], [5128225, 'Apply'], [5128219, 'Relax']];
  const journey = document.createElement('section');
  journey.className = 'journey';
  journey.setAttribute('aria-label', 'Your visit in pictures');
  journey.innerHTML = '<div>' + SCENES.map(([id]) => `<img src="${pexels(id)}" alt="">`).join('') + '<h2></h2></div>';
  heroSection.after(journey);
  const photos = journey.querySelectorAll('img'), title = journey.querySelector('h2');
  const move = () => {
    const box = journey.getBoundingClientRect();
    const at = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight))) * (SCENES.length - 1);
    photos.forEach((img, i) => {
      img.style.opacity = Math.min(1, Math.max(0, (at - i + .65) * 3));
      img.style.transform = `scale(${1 + Math.max(0, at - i + .65) * .25})`;
    });
    title.textContent = SCENES[Math.round(at)][1];
  };
  addEventListener('scroll', move, {passive: true});
  move();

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
