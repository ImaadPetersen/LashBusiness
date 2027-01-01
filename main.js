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
