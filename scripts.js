/* ============================================================
   YOGA SHALA SHANGRI LA — scripts.js
   Gong & Peter Hess bowl recordings,
   breath circle, floating next-breath button.
   ============================================================ */
/* ============================================================
   Yoga Shala Shangri La — interactions
   ============================================================ */
/* ---------- Hero stars ---------- */
const stars = document.getElementById('stars');
for (let i = 0; i < 26; i++) {
  const s = document.createElement('i');
  s.style.left = Math.random() * 100 + '%';
  s.style.top = Math.random() * 100 + '%';
  s.style.animationDelay = (Math.random() * 6) + 's';
  s.style.animationDuration = (4 + Math.random() * 5) + 's';
  stars.appendChild(s);
}

/* ---------- Floating next-breath button ---------- */
const nextBreath = document.getElementById('nextBreath');
const ringFg = document.getElementById('ringFg');
const stops = ['#top', '#about', '#sound', '#breathe', '#schedule', '#prices', '#visit', '#contact'];

function scrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? window.scrollY / max : 0;
}
function updateRing() {
  ringFg.style.strokeDashoffset = 1 - scrollProgress();
}
function docTop(el) { return el.getBoundingClientRect().top + window.scrollY; }
nextBreath.addEventListener('click', () => {
  if (scrollProgress() > 0.98) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const y = window.scrollY + 10;
  for (const sel of stops) {
    const el = document.querySelector(sel);
    if (el && docTop(el) > y + window.innerHeight * 0.3) {
      el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
  }
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
});

/* ---------- Scroll listeners ---------- */
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
    updateRing();
    ticking = false;
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
onScroll();

document.getElementById('scrollCue').addEventListener('click', () =>
  document.getElementById('about').scrollIntoView({ behavior: 'smooth' }));

/* ============================================================
   SOUND — recordings of the shala's own gong and bowls (assets/*.mp3)
   Upper/lower case in the file names matters on the live site.
   ============================================================ */
const makeSound = (file, from = 0) => {   // from: seconds of silence to skip at the start
  const el = new Audio();
  el.preload = 'none';                 // downloaded only when the visitor gets near the sound section
  el.src = `assets/${file}`;
  el.from = from;
  return el;
};
const gongSound = makeSound('Gong.mp3');
const bathSound = makeSound('Sound-Bath-1min.mp3');

/* strike: start from the beginning; the other sounds keep ringing */
function strike(el, volume = 1) {
  clearInterval(el.fading);
  el.volume = volume;
  if (el.currentTime !== el.from) el.currentTime = el.from;
  return el.play().catch(() => {});    // e.g. sound blocked by the browser
}
/* let a sound die away softly instead of cutting it off */
function hush(el, ms = 700) {
  clearInterval(el.fading);
  if (el.paused) return;
  const step = el.volume / (ms / 50);
  let left = ms / 50;
  el.fading = setInterval(() => {
    el.volume = Math.max(0, el.volume - step);
    if (--left <= 0) { clearInterval(el.fading); el.pause(); el.currentTime = 0; }
  }, 50);
}

/* ---------- Gong interaction + ripples ---------- */
const gongEl = document.getElementById('gong');
/* All the ripples are drawn on one see-through sheet the size of the screen.
   (Separate, very large circles used too much memory on phones and made the screen flicker.) */
const ripples = { sheet: null, list: [] };
const RIPPLE_MS = 3400;
const HIT_MS = 260;   // the mallet reaches the gong this long after the touch (see malletstrike in style.css)
function drawRipples(now) {
  const { sheet } = ripples;
  const ctx = sheet.getContext('2d');
  ripples.list = ripples.list.filter(p => now - p.start < RIPPLE_MS);
  ctx.clearRect(0, 0, sheet.width, sheet.height);
  if (!ripples.list.length) { sheet.remove(); ripples.sheet = null; return; }
  for (const p of ripples.list) {
    const t = (now - p.start) / RIPPLE_MS;
    if (t < 0) continue;                // this one starts a little later
    const k = 1 - Math.pow(1 - t, 2);   // quick at first, then slower
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.05 + 0.95 * k), 0, Math.PI * 2);
    ctx.lineWidth = 0.6 + 0.9 * k;
    ctx.strokeStyle = `rgba(227,192,117,${0.5 * (1 - k)})`;
    ctx.stroke();
  }
  requestAnimationFrame(drawRipples);
}
function addRipples(x, y) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const top = nav.offsetHeight;         // the sheet starts below the menu
  const w = document.documentElement.clientWidth, h = window.innerHeight - top;
  const start = performance.now() + HIT_MS;
  for (let i = 0; i < 4; i++) {
    ripples.list.push({ x, y: y - top, size: Math.max(w, h) * 1.1, start: start + i * 260 });
  }
  if (ripples.sheet) return;            // already drawing: the new ones join in
  const sheet = ripples.sheet = document.createElement('canvas');
  const sharp = Math.min(window.devicePixelRatio || 1, 2);
  sheet.className = 'ripples';
  sheet.width = Math.round(w * sharp); sheet.height = Math.round(h * sharp);
  sheet.style.cssText = `top:${top}px;width:${w}px;height:${h}px`;
  sheet.getContext('2d').scale(sharp, sharp);
  document.body.appendChild(sheet);
  requestAnimationFrame(drawRipples);
}
function strikeGong() {
  strike(gongSound);
  gongEl.classList.remove('ringing');
  void gongEl.offsetWidth;            // restart animation
  gongEl.classList.add('ringing');
  const r = gongEl.getBoundingClientRect();
  addRipples(r.left + r.width / 2, r.top + r.height * 0.59);   // from the middle of the gong
}
gongEl.addEventListener('click', strikeGong);
gongEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); strikeGong(); } });

/* ---------- Bowls: from the largest (deepest) to the smallest (highest) ---------- */
const bowls = [
  // names and notes are in translations.js, e.g. 'bowl.root.name'
  { id: 'root',      size: 98, file: '1_SingingBowls_PelvicLarge.mp3' },
  { id: 'belly',     size: 89, file: '2_SingingBowls_Universal.mp3' },
  { id: 'solar',     size: 80, file: '3_SingingBowls_Solarplexus.mp3' },
  { id: 'heart',     size: 71, file: '4_SingingBowls_HeartLarge.mp3' },
  { id: 'throat',    size: 62, file: '5_SingingBowls_Throat.mp3' },
  { id: 'brow',      size: 53, file: '6_SingingBowls_Head.mp3' },
  { id: 'crown',     size: 44, file: '7_SingingBowls_Zen.mp3', from: 0.38 },
];
bowls.forEach(b => { b.sound = makeSound(b.file, b.from); });
/* the drawing: a brass bowl on its round mat of cream felt balls, after the photo at the top of the page */
const feltBalls = [[29, 7.2, 18], [40, 10, 25]].map(([rx, ry, count]) =>     // inner circle, then outer circle
  Array.from({ length: count }, (_, i) => {
    const a = Math.PI * 2 * i / count + Math.PI / 2;
    return { x: 50 + rx * Math.cos(a), y: 57 + ry * Math.sin(a), tone: ['#EADBC4', '#E4D2B8', '#EFE2CE'][i % 3] };
  }).filter(b => b.y > 52)             // the ones at the back are hidden by the bowl
    .sort((a, b) => a.y - b.y)
    .map(b => `<ellipse cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" rx="5.4" ry="4.9" fill="#CDB797"/>` +
              `<ellipse cx="${(b.x - 0.3).toFixed(1)}" cy="${(b.y - 0.6).toFixed(1)}" rx="4.9" ry="4.3" fill="${b.tone}"/>`)
    .join('')).join('');
const bowlDrawing = `
      <ellipse cx="50" cy="57" rx="38" ry="9" fill="#CDB797"/>${feltBalls}
      <path fill="#CB9540" d="M3 13C2.5 33 11 48 27 54Q50 60 73 54C89 48 97.5 33 97 13Z"/>
      <path fill="#A8702A" opacity=".6" d="M97 13C97.5 33 89 48 73 54Q62 57 50 57C71 52 85 38 86 19Z"/>
      <path fill="#E0B25E" opacity=".75" d="M14 18C15 34 22 47 34 55.6L42 56.7C32 47 27 35 26 20Z"/>
      <ellipse cx="50" cy="13" rx="47" ry="10.5" fill="#C48D3A"/>
      <ellipse cx="50" cy="13" rx="45" ry="9.1" fill="#96652A"/>
      <path fill="#B98238" opacity=".75" d="M58 4.1C78 4.9 94 8.5 95 13C94 16.6 86 19.2 76 20.5C76 14 70 8 58 4.1Z"/>`;
const bowlsRow = document.getElementById('bowlsRow');
bowls.forEach((b, i) => {
  const btn = document.createElement('button');
  btn.className = 'bowl';
  btn.setAttribute('data-i18n-aria-label', `bowl.${b.id}.label`);
  const w = b.size, h = b.size * 0.73;
  btn.innerHTML = `
    <svg width="${w}" height="${h}" viewBox="0 0 100 73" aria-hidden="true">${bowlDrawing}
    </svg>
    <div class="b-name" data-i18n="bowl.${b.id}.name"></div>
    <div class="b-note" data-i18n="bowl.${b.id}.note"></div>`;
  btn.addEventListener('click', () => strike(b.sound));
  bowlsRow.appendChild(btn);
});
applyLanguage(initialLanguage());     // everything translatable is on the page now

/* get the gong and bowls ready shortly before they come into view */
new IntersectionObserver((entries, watcher) => {
  if (!entries.some(e => e.isIntersecting)) return;
  watcher.disconnect();
  [gongSound, ...bowls.map(b => b.sound)].forEach(el => { if (el.paused) el.preload = 'auto'; });
}, { rootMargin: '600px' }).observe(document.getElementById('sound'));

/* ---------- Mini sound bath: one recording, start / stop ---------- */
const bathBtn = document.getElementById('bathBtn');
let bathOn = false;
function endBath() {
  bathOn = false;
  setText(bathBtn, 'bath.start');
}
bathBtn.addEventListener('click', () => {
  if (bathOn) { hush(bathSound); endBath(); return; }
  [gongSound, ...bowls.map(b => b.sound)].forEach(el => hush(el));   // the bath starts in silence
  bathOn = true;
  setText(bathBtn, 'bath.stop');
  strike(bathSound);
});
bathSound.addEventListener('ended', endBath);
bathSound.addEventListener('error', endBath);

/* ---------- Breath circle ---------- */
const breathCircle = document.getElementById('breathCircle');
let breathing = false;
breathCircle.addEventListener('click', () => {
  if (breathing) return;
  breathing = true;
  // quiet for the breath: the gong, the other bowls and the mini sound bath die away
  [gongSound, bathSound, ...bowls.map(b => b.sound)].forEach(el => { if (el !== bowls[1].sound) hush(el); });
  if (bathOn) endBath();
  setText(breathCircle, 'breath.inhale');
  breathCircle.classList.add('inhale');
  strike(bowls[1].sound, 0.4);      // the Belly bowl, softly
  setTimeout(() => {
    setText(breathCircle, 'breath.hold');
  }, 4000);
  setTimeout(() => {
    setText(breathCircle, 'breath.exhale');
    breathCircle.classList.remove('inhale');
    breathCircle.classList.add('exhale');
  }, 5500);
  setTimeout(() => {
    setText(breathCircle, 'breath.again');
    breathCircle.classList.remove('exhale');
    breathing = false;
  }, 10500);
});
