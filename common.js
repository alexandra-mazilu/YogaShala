/* ============================================================
   YOGA SHALA SHANGRI LA — common.js
   Shared by index.html and about-us.html:
   the RO / EN switch and the menu. Load it after translations.js.
   ============================================================ */
/* ---------- Language (texts live in the .html pages + translations.js) ---------- */
const I18N_ATTRS = ['content', 'aria-label', 'title', 'alt', 'href'];   // data-i18n-<attr>="key"
const langButtons = document.querySelectorAll('.lang-switch button');
let lang = 'ro';

// the page holds the Romanian texts: remember them before translating
document.querySelectorAll('[data-i18n]').forEach(el => { RO[el.dataset.i18n] = el.innerHTML; });
I18N_ATTRS.forEach(attr => document.querySelectorAll(`[data-i18n-${attr}]`).forEach(el => {
  RO[el.getAttribute(`data-i18n-${attr}`)] = el.getAttribute(attr);
}));

function tr(key) { return (lang === 'en' && EN[key]) || RO[key] || ''; }
function setText(el, key) { el.dataset.i18n = key; el.innerHTML = tr(key); }

function applyLanguage(next) {
  lang = next;
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = tr(el.dataset.i18n); });
  I18N_ATTRS.forEach(attr => document.querySelectorAll(`[data-i18n-${attr}]`).forEach(el => {
    el.setAttribute(attr, tr(el.getAttribute(`data-i18n-${attr}`)));
  }));
  langButtons.forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
}

langButtons.forEach(b => b.addEventListener('click', () => {
  applyLanguage(b.dataset.lang);
  try { localStorage.setItem('lang', lang); } catch (e) { /* private mode: just don't remember */ }
  window.dispatchEvent(new Event('resize'));   // text length changed, so refresh what depends on it
}));

// Romanian by default, unless the visitor picked English on an earlier visit
function initialLanguage() {
  try { return localStorage.getItem('lang') === 'en' ? 'en' : 'ro'; } catch (e) { return 'ro'; }
}

/* ---------- Mouse / finger or keyboard? (for the gold line around the buttons, see :focus-visible in style.css) ---------- */
addEventListener('pointerdown', () => document.documentElement.classList.add('by-pointer'), true);
addEventListener('keydown', e => { if (e.key === 'Tab') document.documentElement.classList.remove('by-pointer'); }, true);

/* ---------- Nav ---------- */
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', open);
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('open');
  navToggle.setAttribute('aria-expanded', false);
}));

