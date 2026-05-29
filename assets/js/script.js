/* ============================================
   THEME
   ============================================ */
const html        = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeIcon   = document.getElementById('themeIcon');

const saved = localStorage.getItem('theme') || 'dark';
html.setAttribute('data-theme', saved);
setIcon(saved);

themeToggle.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  setIcon(next);
});

function setIcon(t) {
  themeIcon.className = t === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

/* ============================================
   REDUCE MOTION — respect OS preference
   ============================================ */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================
   MOBILE DETECTION
   ============================================ */
const isMobile = () => window.innerWidth <= 860;

/* ============================================
   MOBILE MENU
   ============================================ */
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const closeBtn   = document.getElementById('closeMenu');

function openMenu() {
  mobileMenu.classList.add('open');
  document.body.style.overflow = 'hidden';
  const spans = hamburger.querySelectorAll('span');
  spans[0].style.transform = 'translateY(6.5px) rotate(45deg)';
  spans[1].style.opacity   = '0';
  spans[2].style.transform = 'translateY(-6.5px) rotate(-45deg)';
}

function closeMenu() {
  mobileMenu.classList.remove('open');
  document.body.style.overflow = '';
  const spans = hamburger.querySelectorAll('span');
  spans[0].style.transform = '';
  spans[1].style.opacity   = '';
  spans[2].style.transform = '';
}

hamburger.addEventListener('click', openMenu);
closeBtn.addEventListener('click', closeMenu);

document.querySelectorAll('.mobile-link').forEach(l => {
  l.addEventListener('click', closeMenu);
});

mobileMenu.addEventListener('click', e => {
  if (e.target === mobileMenu) closeMenu();
});

/* ============================================
   TYPING ANIMATION
   — disabled on reduced motion
   — slower on mobile to reduce CPU usage
   ============================================ */
const words = [
  'automation enthusiast',
  'frontend developer',
  'ai workflow explorer',
  'future software engineer'
];

let wi = 0, ci = 0, deleting = false, paused = false, typingTimer = null;

function type() {
  if (paused) return;
  const el = document.getElementById('typing');
  if (!el) return;

  const word = words[wi];

  if (!deleting) {
    el.textContent = word.slice(0, ++ci);
    if (ci === word.length) {
      deleting = true;
      typingTimer = setTimeout(type, prefersReducedMotion ? 3000 : 2400);
      return;
    }
  } else {
    el.textContent = word.slice(0, --ci);
    if (ci === 0) {
      deleting = false;
      wi = (wi + 1) % words.length;
    }
  }

  // slower on mobile = less CPU drain
  const baseDelete = isMobile() ? 65  : 48;
  const baseType   = isMobile() ? 110 : 88;
  typingTimer = setTimeout(type, deleting ? baseDelete : baseType);
}

if (!prefersReducedMotion) {
  type();
} else {
  // just show static text if reduced motion preferred
  const el = document.getElementById('typing');
  if (el) el.textContent = words[0];
}

// pause when tab hidden — saves battery
document.addEventListener('visibilitychange', () => {
  paused = document.hidden;
  if (!paused && !prefersReducedMotion) {
    // clear any pending timer before restarting to avoid double-fire
    if (typingTimer) clearTimeout(typingTimer);
    type();
  }
});

/* ============================================
   SCROLL REVEAL
   — simpler on reduced motion (just fade, no translate)
   ============================================ */
if (prefersReducedMotion) {
  // skip animation entirely, just show everything
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('active'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px'
  });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ============================================
   NAV ACTIVE LINK
   — IntersectionObserver (no scroll listener = no jank)
   ============================================ */
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('nav ul li a');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navLinks.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + id);
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

/* ============================================
   NAV SHADOW ON SCROLL
   — throttled with requestAnimationFrame
   ============================================ */
const nav = document.querySelector('nav');
let ticking = false;

window.addEventListener('scroll', () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(() => {
      nav.style.boxShadow = window.scrollY > 10
        ? '0 1px 24px rgba(0,0,0,0.18)'
        : 'none';
      ticking = false;
    });
  }
}, { passive: true });

/* ============================================
   OWNER CV UPLOAD
   ============================================ */
const PASS = 'agam2026'; // ← change this

const ownerToggle = document.getElementById('ownerToggle');
const ownerGate   = document.getElementById('ownerGate');
const ownerPassEl = document.getElementById('ownerPassword');
const ownerLogin  = document.getElementById('ownerLogin');
const ownerError  = document.getElementById('ownerError');
const uploadPanel = document.getElementById('uploadPanel');
const ownerLogout = document.getElementById('ownerLogout');
const cvUpload    = document.getElementById('cvUpload');

ownerToggle.addEventListener('click', () => {
  const isHidden = ownerGate.classList.contains('hidden');
  ownerGate.classList.toggle('hidden', !isHidden);
  if (isHidden) {
    ownerPassEl.value = '';
    ownerError.classList.add('hidden');
    setTimeout(() => ownerPassEl.focus(), 50);
  }
});

ownerLogin.addEventListener('click', tryLogin);
ownerPassEl.addEventListener('keydown', e => {
  if (e.key === 'Enter') tryLogin();
});

function tryLogin() {
  if (ownerPassEl.value === PASS) {
    ownerGate.classList.add('hidden');
    ownerToggle.classList.add('hidden');
    uploadPanel.classList.remove('hidden');
    ownerPassEl.value = '';
  } else {
    ownerError.classList.remove('hidden');
    ownerPassEl.value = '';
    ownerPassEl.focus();
    // shake — skip on reduced motion
    if (!prefersReducedMotion) {
      ownerGate.animate([
        { transform: 'translateX(0)' },
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(6px)' },
        { transform: 'translateX(-4px)' },
        { transform: 'translateX(0)' }
      ], { duration: 320, easing: 'ease-out' });
    }
  }
}

ownerLogout.addEventListener('click', () => {
  uploadPanel.classList.add('hidden');
  ownerToggle.classList.remove('hidden');
  document.getElementById('uploadStatus').textContent = '';
});

if (cvUpload) {
  cvUpload.addEventListener('change', function () {
    const f = this.files[0];
    const status = document.getElementById('uploadStatus');
    if (f && status) status.textContent = '✓ ' + f.name;
  });
}

/* ============================================
   HERO WIDGET — live mini clock
   ============================================ */
const WIDGET_DAYS  = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const WIDGET_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function updateWidget() {
  const now = new Date();
  const h   = String(now.getHours()).padStart(2,'0');
  const m   = String(now.getMinutes()).padStart(2,'0');
  const day = WIDGET_DAYS[now.getDay()];
  const date = String(now.getDate()).padStart(2,'0');
  const mon  = WIDGET_MONTHS[now.getMonth()];

  const wt = document.getElementById('widgetTime');
  const wd = document.getElementById('widgetDate');
  if (wt) wt.textContent = h + ':' + m;
  if (wd) wd.textContent = day + ', ' + date + ' ' + mon;
}

updateWidget();
setInterval(updateWidget, 10000); // update every 10s — lightweight
