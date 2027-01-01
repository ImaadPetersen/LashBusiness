// Frontend demonstration: bookings are stored only in this browser
const KEY = 'lashDemoBookings';
const HOURS = { weekday: ['09:00','11:30','14:00'], saturday: ['09:00','11:00'] }; // editable
const form = document.querySelector('#form'), f = form.elements;
const review = document.querySelector('#review'), error = document.querySelector('#error');
let draft;

const escapeHtml = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pad = n => String(n).padStart(2, '0');
const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const store = list => { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch { return false; } };

f.service.innerHTML = '<option value="">Choose a service</option>' +
  SERVICES.map(s => `<option>${s.name}</option>`).join('');
f.service.value = new URLSearchParams(location.search).get('service') || '';
if (f.service.selectedIndex < 0) f.service.value = '';
f.date.min = isoDate(new Date());

function showInfo() {
  const s = SERVICES.find(x => x.name === f.service.value);
  document.querySelector('#info').textContent = s ? `R${s.price} (example price), about ${s.minutes} minutes` : '';
}
function showTimes() {
  const day = f.date.value ? new Date(f.date.value + 'T00:00').getDay() : null;
  let times = day === null || day < 2 ? [] : day === 6 ? HOURS.saturday : HOURS.weekday;
  const now = new Date();
  if (f.date.value === isoDate(now)) times = times.filter(t => t > `${pad(now.getHours())}:${pad(now.getMinutes())}`);
  const hint = !f.date.value ? 'Choose a date first' : times.length ? 'Choose a time' : 'No times, try another date';
  f.time.innerHTML = `<option value="">${hint}</option>` + times.map(t => `<option>${t}</option>`).join('');
}
const details = b => [['Service', b.service], ['Price', `R${b.price}`], ['Duration', `${b.minutes} min`],
  ['Date', b.date], ['Time', b.time], ['Name', b.name], ['Email', b.email], ['Phone', b.phone], ['Notes', b.notes || 'None']]
  .map(([k, v]) => `<dt>${k}</dt><dd>${escapeHtml(v)}</dd>`).join('');

function showSaved() {
  const list = load();
  document.querySelector('#saved').innerHTML = list.length
    ? list.map(b => `<details><summary>${escapeHtml(b.date)} ${escapeHtml(b.time)}: ${escapeHtml(b.service)} (${escapeHtml(b.ref)})</summary><dl>${details(b)}</dl></details>`).join('') +
      '<button class="link" id="clear">Delete saved demo bookings</button>'
    : '<p>No demo bookings yet.</p>';
  document.querySelector('#clear')?.addEventListener('click', () => {
    if (confirm('Delete all demo bookings from this browser?')) { store([]); showSaved(); }
  });
}

f.service.addEventListener('change', showInfo);
f.date.addEventListener('change', showTimes);
form.addEventListener('submit', e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  for (const key in data) data[key] = data[key].trim();
  showError('');
  const missing = ['service','date','time','name','email','phone'].find(k => !data[k]);
  if (missing) return showError(`Please complete the ${missing === 'phone' ? 'contact number' : missing} field.`, missing);
  if (data.date < isoDate(new Date())) return showError('Choose today or a later date.', 'date');
  if (!f.email.validity.valid) return showError('Enter a valid email address.', 'email');
  if (!/^\+?[\d\s()-]{9,16}$/.test(data.phone)) return showError('Enter a valid contact number.', 'phone');
  const s = SERVICES.find(x => x.name === data.service);
  draft = { ...data, price: s.price, minutes: s.minutes };
  review.querySelector('dl').innerHTML = details(draft);
  review.showModal();
});
function showError(message, field) { error.textContent = message; if (field) f[field].focus(); }

document.querySelector('#edit').addEventListener('click', () => review.close());
document.querySelector('#confirm').addEventListener('click', () => {
  const booking = { ...draft, ref: 'DEMO-' + Date.now().toString(36).toUpperCase() };
  const saved = store([...load(), booking]);
  review.close();
  if (!saved) return showError('Your browser blocked saving. Turn off private browsing and try again.');
  form.reset(); showInfo(); showTimes(); showSaved();
  error.textContent = '';
  const done = document.querySelector('#info');
  done.textContent = `Demo booking ${booking.ref} saved below. No real appointment has been reserved.`;
  done.scrollIntoView({ block: 'center' });
});
showInfo(); showTimes(); showSaved();
