/**
 * Wedding Invitation — script.js
 * Mahmoud & Rawnaa · 2026
 * ─────────────────────────────────
 * Sections:
 *  1. Config
 *  2. Hero Names Cinematic Entrance
 *  3. Intro Screen
 *  4. Music Controller
 *  5. Countdown Timer
 *  6. Scroll Reveal
 *  7. Messages Wall
 *  8. RSVP Form
 *  9. Misc UI
 * 10. Init
 */


/* ══════════════════════════════════════════
   1. CONFIG
══════════════════════════════════════════ */
const CONFIG = {
  weddingDate: new Date('2026-08-15T19:00:00'),   // Wedding date/time
  storageKey:  'mnr_wedding_messages_v1',          // localStorage key for messages
  rsvpKey:     'mnr_rsvp_v1',                      // localStorage key for RSVP
};

/* Default seed messages (shown until guests add real ones) */
// const SEED_MESSAGES = [
//   {
//     name: 'سارة وأحمد',
//     text: 'نتمنى لكما حياة مليئة بالفرح والمحبة والسعادة. أسعد الله أوقاتكم وبارك في زواجكم.',
//   },
//   {
//     name: 'عائلة الحسن',
//     text: 'ألف مبروك! قصة حبكم تلهمنا جميعاً. عساكم تكونوا نعم الرفيق لبعضكم على طول العمر.',
//   },
// ];


/* ══════════════════════════════════════════
   2. HERO NAMES CINEMATIC ENTRANCE
   The hero video plays immediately on load.
   After ~2.7 s we add .hero-names--revealed,
   triggering the CSS drop + fade + blur-clear
   transition defined in style.css.
   hero-names carries NO reveal-* class so the
   IntersectionObserver never interferes with it.
══════════════════════════════════════════ */

(function initHeroNamesEntrance() {
  const heroNames = document.getElementById('hero-names');
  if (!heroNames) return;

  const revealHeroNames = () => {
    heroNames.classList.add('hero-names--revealed');
  };

  const heroTimer = setTimeout(revealHeroNames, 8000);

  window.addEventListener('beforeunload', () => clearTimeout(heroTimer), { once: true });
})();

/* ══════════════════════════════════════════
   3. INTRO SCREEN
══════════════════════════════════════════ */
const introScreen = document.getElementById('intro-screen');
const mainPage    = document.getElementById('main-page');

/**
 * Transition from intro to main page.
 * Called after intro video ends or on direct click (no video).
 */
function enterMainPage() {
  introScreen.classList.add('hidden');
  mainPage.setAttribute('aria-hidden', 'false');
  mainPage.classList.add('visible');

  // Start music after intro ends
  startMusic();

  // Re-trigger hero content animation after reveal
  const heroContent = document.getElementById('hero-content');
  if (heroContent) {
    heroContent.querySelectorAll('.reveal-fade, .reveal-up').forEach((el, i) => {
      el.style.transitionDelay = `${0.3 + i * 0.2}s`;
      el.classList.add('in-view');
    });
  }

  // After intro is fully gone, remove from DOM
  introScreen.addEventListener('transitionend', () => {
    introScreen.style.display = 'none';
  }, { once: true });
}
/**
 * Handle intro screen interaction (click / keyboard).
 */
function handleIntroClick() {
  const introVideo = document.getElementById('intro-video');
  const hasSrc     = introVideo && introVideo.querySelector('source');

  if (hasSrc) {
    // Video exists — play it, enter main page on end
    introScreen.classList.add('playing');
    introVideo.style.display = 'block';
    introVideo.muted = false;
    introVideo.play().catch(() => {
      // Autoplay with sound blocked — play muted
      introVideo.muted = true;
      introVideo.play();
    });

    introVideo.addEventListener('ended', enterMainPage, { once: true });
  } else {
    // No video — cinematic fade directly into main page
    introScreen.style.transition = 'opacity 2s cubic-bezier(0.25,0.1,0.1,1)';
    introScreen.style.opacity    = '0';
    setTimeout(enterMainPage, 1000);
  }
}

introScreen.addEventListener('click', handleIntroClick);
introScreen.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') handleIntroClick();
});


/* ══════════════════════════════════════════
   4. MUSIC CONTROLLER
══════════════════════════════════════════ */
const bgMusic     = document.getElementById('bg-music');
const musicBtn    = document.getElementById('music-btn');
const iconOn      = document.getElementById('music-icon-on');
const iconOff     = document.getElementById('music-icon-off');

let musicPlaying  = false;
let musicUnlocked = false;

/**
 * Attempt to start background music.
 * Browsers require a user interaction before audio can play.
 */
function startMusic() {
  if (!bgMusic.querySelector('source')) return; // No audio file connected yet

  bgMusic.volume = 0;
  bgMusic.play()
    .then(() => {
      musicUnlocked  = true;
      musicPlaying   = true;
      fadeInMusic();
      updateMusicUI();
    })
    .catch(() => {
      // Autoplay blocked — music will only start when user clicks the button
    });
}

/**
 * Fade music in smoothly.
 */
function fadeInMusic(targetVol = 0.35, step = 0.01, interval = 80) {
  const timer = setInterval(() => {
    if (bgMusic.volume < targetVol - step) {
      bgMusic.volume = Math.min(bgMusic.volume + step, targetVol);
    } else {
      bgMusic.volume = targetVol;
      clearInterval(timer);
    }
  }, interval);
}

/**
 * Fade music out smoothly.
 */
function fadeOutMusic(step = 0.02, interval = 60) {
  const timer = setInterval(() => {
    if (bgMusic.volume > step) {
      bgMusic.volume = Math.max(0, bgMusic.volume - step);
    } else {
      bgMusic.volume = 0;
      bgMusic.pause();
      clearInterval(timer);
    }
  }, interval);
}

function updateMusicUI() {
  if (musicPlaying) {
    musicBtn.classList.add('playing');
    iconOn.style.display  = 'block';
    iconOff.style.display = 'none';
  } else {
    musicBtn.classList.remove('playing');
    iconOn.style.display  = 'none';
    iconOff.style.display = 'block';
  }
}

musicBtn.addEventListener('click', () => {
  if (!musicUnlocked || bgMusic.paused) {
    bgMusic.play()
      .then(() => {
        musicUnlocked = true;
        musicPlaying  = true;
        fadeInMusic();
        updateMusicUI();
      })
      .catch(() => {});
  } else {
    musicPlaying = false;
    fadeOutMusic();
    updateMusicUI();
  }
});

// Try starting music after user enters main page
document.addEventListener('click', () => {
  if (!musicUnlocked && mainPage.classList.contains('visible')) {
    startMusic();
  }
}, { once: true });


/* ══════════════════════════════════════════
   5. COUNTDOWN TIMER
══════════════════════════════════════════ */
const elDays  = document.getElementById('cd-days');
const elHours = document.getElementById('cd-hours');
const elMins  = document.getElementById('cd-mins');
const elSecs  = document.getElementById('cd-secs');

/**
 * Pad number to 2 digits.
 */
function pad(n) {
  return String(n).padStart(2, '0');
}

/**
 * Animate a number element if its value changed.
 */
function tickEl(el, newVal) {
  const formatted = pad(newVal);
  if (el.textContent !== formatted) {
    el.textContent = formatted;
    el.classList.remove('tick');
    void el.offsetWidth; // force reflow
    el.classList.add('tick');
  }
}

/**
 * Update countdown every second.
 */
function updateCountdown() {
  const now  = Date.now();
  const diff = CONFIG.weddingDate.getTime() - now;

  if (diff <= 0) {
    [elDays, elHours, elMins, elSecs].forEach(el => (el.textContent = '00'));
    return;
  }

  const d = Math.floor(diff / 86_400_000);
  const h = Math.floor((diff % 86_400_000) / 3_600_000);
  const m = Math.floor((diff % 3_600_000)  /    60_000);
  const s = Math.floor((diff % 60_000)     /     1_000);

  tickEl(elDays,  d);
  tickEl(elHours, h);
  tickEl(elMins,  m);
  tickEl(elSecs,  s);
}

updateCountdown();
setInterval(updateCountdown, 1000);


/* ══════════════════════════════════════════
   6. SCROLL REVEAL
══════════════════════════════════════════ */
const revealTargets = document.querySelectorAll(
  '.reveal-fade, .reveal-up, .reveal-side, .detail-card, .timeline-item'
);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const el    = entry.target;
        const delay = parseFloat(el.dataset.revealDelay || 0);
        setTimeout(() => el.classList.add('in-view'), delay * 1000);
        revealObserver.unobserve(el);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

// Stagger sibling reveals
revealTargets.forEach((el, i) => {
  // Find siblings in same parent and stagger them
  const siblings = el.parentElement
    ? Array.from(el.parentElement.querySelectorAll('.reveal-fade, .reveal-up, .reveal-side'))
    : [];
  const sibIdx = siblings.indexOf(el);
  if (sibIdx > 0 && !el.dataset.revealDelay) {
    el.dataset.revealDelay = (sibIdx * 0.12).toFixed(2);
  }
  revealObserver.observe(el);
});


/* ══════════════════════════════════════════
   7. MESSAGES WALL
══════════════════════════════════════════ */
const messagesWall = document.getElementById('messages-wall');
const msgNameInput = document.getElementById('msg-name');
const msgTextInput = document.getElementById('msg-text');
const sendMsgBtn   = document.getElementById('send-msg-btn');

/**
 * Escape HTML to prevent injection.
 */
function escHtml(str) {
  return str
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#39;');
}

/**
 * Load messages from localStorage, falling back to empty array.
 */
function loadMessages() {
  try {
    const stored = localStorage.getItem(CONFIG.storageKey);
    if (stored) return JSON.parse(stored);
  } catch (_) {}
  return [];
}

/**
 * Save messages list to localStorage.
 */
function saveMessages(list) {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(list));
  } catch (_) {}
}

/**
 * Render a single message card.
 */
function createMessageCard(msg) {
  const card = document.createElement('div');
  card.className = 'message-card';
  card.innerHTML = `
    <span class="message-author">${escHtml(msg.name)}</span>
    <p class="message-text">"${escHtml(msg.text)}"</p>
  `;
  return card;
}

/**
 * Render all messages into the wall.
 */
function renderMessages() {
  if (!messagesWall) return;
  const list = loadMessages();
  messagesWall.innerHTML = '';
  list.forEach(msg => messagesWall.appendChild(createMessageCard(msg)));
}

/**
 * Submit a new message.
 */
function submitMessage() {
  const name = msgNameInput.value.trim();
  const text = msgTextInput.value.trim();

  if (!name) { shake(msgNameInput); return; }
  if (!text)  { shake(msgTextInput); return; }

  const list = loadMessages();
  list.unshift({ name, text });
  saveMessages(list);

  msgNameInput.value = '';
  msgTextInput.value = '';

  if (messagesWall) {
    // Prepend new card with animation
    const card = createMessageCard({ name, text });
    messagesWall.prepend(card);
    messagesWall.scrollTop = 0;
  }
}

if (sendMsgBtn) {
  sendMsgBtn.addEventListener('click', submitMessage);
}

// Allow Ctrl+Enter in textarea to submit
if (msgTextInput) {
  msgTextInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submitMessage();
  });
}

renderMessages();


/* ══════════════════════════════════════════
   8. RSVP FORM
══════════════════════════════════════════ */
const rsvpForm      = document.getElementById('rsvp-form');
const rsvpSuccess   = document.getElementById('rsvp-success');
const rsvpSubmitBtn = document.getElementById('rsvp-submit-btn');
const attendBtns    = document.querySelectorAll('.attend-btn');

let attendanceChoice = null;

attendBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    attendBtns.forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    attendanceChoice = btn.dataset.val;
  });
});

/**
 * Submit RSVP — validate, save, show success.
 */
function submitRSVP() {
  const nameEl    = document.getElementById('rsvp-name');
  const emailEl   = document.getElementById('rsvp-email');
  const guestsEl  = document.getElementById('rsvp-guests');
  const dietaryEl = document.getElementById('rsvp-dietary');

  const name  = nameEl.value.trim();
  const email = emailEl.value.trim();

  if (!name)             { shake(nameEl);  return; }
  if (!email)            { shake(emailEl); return; }
  if (!attendanceChoice) {
    attendBtns.forEach(b => shake(b));
    return;
  }

  const rsvpData = {
    name,
    email,
    guests:   guestsEl.value  || '1',
    dietary:  dietaryEl.value || '',
    attending: attendanceChoice,
    timestamp: new Date().toISOString(),
  };

  try { localStorage.setItem(CONFIG.rsvpKey, JSON.stringify(rsvpData)); } catch (_) {}

  rsvpForm.style.display    = 'none';
  rsvpSuccess.classList.add('visible');
}

if (rsvpSubmitBtn) {
  if (rsvpSubmitBtn) rsvpSubmitBtn.addEventListener('click', submitRSVP);
}


/* ══════════════════════════════════════════
   9. MISC UI HELPERS
══════════════════════════════════════════ */

/**
 * Shake an element to indicate a validation error.
 */
function shake(el) {
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = 'shakeInput 0.45s ease';
  el.addEventListener('animationend', () => (el.style.animation = ''), { once: true });
}

// Inject the shake keyframe dynamically
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shakeInput {
    0%, 100% { transform: translateX(0); }
    20%       { transform: translateX(-6px); }
    40%       { transform: translateX(6px); }
    60%       { transform: translateX(-4px); }
    80%       { transform: translateX(4px); }
  }
`;
document.head.appendChild(shakeStyle);

/**
 * Navbar shadow on scroll — subtle fade-in.
 * (No nav bar in design, but keep scroll position state for potential use.)
 */
let lastScrollY = 0;
window.addEventListener(
  'scroll',
  () => { lastScrollY = window.scrollY; },
  { passive: true }
);

/**
 * Preload hero videos as soon as main page is visible
 * (so they start quickly after intro).
 */
function preloadHeroVideo() {
  const heroVid = document.getElementById('hero-video');
  if (heroVid && heroVid.querySelector('source')) {
    heroVid.load();
  }
}

// Preload after a short idle moment
if ('requestIdleCallback' in window) {
  requestIdleCallback(preloadHeroVideo);
} else {
  setTimeout(preloadHeroVideo, 800);
}


/* ══════════════════════════════════════════
   10. INIT
══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Nothing async needed — all set up inline above.
  // This is here for any future initialization hooks.
  console.info('✦ Mahmoud & Rawnaa Wedding Invitation — loaded');
});
