/* =========================================================
   BHUPIHSTUDIO — SHARED INTERACTIVE SCRIPT (v4 - Loud Clear Music Fix)
   1. Background Music (3 sec baad start -> 30 sec play -> band -> 3 sec baad fir chalu)
   2. Tap Sound (Har photo, logo, button & link click par)
   3. Dynamic Project Detail Loader (banner2.jpg + project preview)
   4. 3D Mouse Tilt + Mobile Menu + WhatsApp Contact Form
   ========================================================= */

// =========================================================
//   EASY CUSTOMISATION (Yahan se apna local MP3 / Timing badlein)
// =========================================================
const BACKGROUND_MUSIC_FILE  = "background.wav"; // Apna MP3 lagane ke liye "background.mp3" likhein
const CUSTOM_TAP_SOUND       = "";               // Optional: apna MP3 tap sound (jaise "click.mp3")
const MUSIC_START_DELAY_MS   = 3000;             // Website khulne ke 3 second baad start
const MUSIC_PLAY_DURATION_MS = 30000;            // 30 second tak play hoga
const MUSIC_PAUSE_GAP_MS     = 3000;             // Band hone ke 3 second baad dobara shuru
const MUSIC_MAX_VOLUME       = 0.85;             // Phone speaker ke liye crisp volume (0.1 se 1.0 tak)
const WHATSAPP_NUMBER        = "919509432692";   // Aapka WhatsApp number (91 + 9509432692)

// =========================================================
//   1. TAP SOUND SYSTEM (Built-in crisp tap + Optional MP3)
// =========================================================
let tapSoundEnabled = true;
try {
  if (localStorage.getItem('bhupih_tap_sound') === 'off') tapSoundEnabled = false;
} catch (e) {}

let tapAudioCtx = null;
let customTapAudio = null;
let lastTapTime = 0;

if (CUSTOM_TAP_SOUND) {
  customTapAudio = new Audio(CUSTOM_TAP_SOUND);
  customTapAudio.preload = 'auto';
  customTapAudio.volume = 0.65;
}

function getAudioContext() {
  if (!tapAudioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) tapAudioCtx = new AudioCtx();
  }
  if (tapAudioCtx && tapAudioCtx.state === 'suspended') {
    tapAudioCtx.resume().catch(() => {});
  }
  return tapAudioCtx;
}

function playTapSound(forcePlay = false) {
  if (!forcePlay && !tapSoundEnabled) return;
  const nowMs = Date.now();
  if (!forcePlay && nowMs - lastTapTime < 75) return;
  lastTapTime = nowMs;

  if (customTapAudio) {
    try {
      customTapAudio.currentTime = 0;
      customTapAudio.play().catch(() => {});
      return;
    } catch (e) {}
  }

  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, t);
    osc.frequency.exponentialRampToValueAtTime(190, t + 0.045);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.22, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.065);
  } catch (e) {}
}

// =========================================================
//   2. BACKGROUND MUSIC ENGINE (3s delay -> 30s play -> stop -> 3s gap -> repeat)
// =========================================================
let bgMusicEnabled = true;
try {
  if (localStorage.getItem('bhupih_bg_music') === 'off') bgMusicEnabled = false;
} catch (e) {}

const bgAudio = new Audio(BACKGROUND_MUSIC_FILE);
bgAudio.preload = 'auto';
bgAudio.loop = true; // Agar aapka song 30s se chhota ho toh 30s seamlessly poora kare
bgAudio.volume = 0;

let bgStartTimer = null;
let bgStopTimer = null;
let bgFadeTimer = null;
let bgCycleState = 'idle'; // 'idle' | 'waiting' | 'playing' | 'gap' | 'blocked' | 'missing'
let bgUnlockBound = false;

const musicBtn = document.createElement('button');
musicBtn.type = 'button';
musicBtn.className = 'music-toggle-btn';
musicBtn.setAttribute('aria-label', 'Toggle Background Music');

const soundBtn = document.createElement('button');
soundBtn.type = 'button';
soundBtn.className = 'sound-toggle-btn';
soundBtn.setAttribute('aria-label', 'Toggle Tap Sound');

function syncMusicButton() {
  musicBtn.classList.toggle('is-muted', !bgMusicEnabled || bgCycleState === 'missing');
  musicBtn.classList.toggle('is-playing', bgMusicEnabled && bgCycleState === 'playing');

  if (bgCycleState === 'missing') {
    musicBtn.textContent = '⚠ Music Missing';
    musicBtn.title = `GitHub root par ${BACKGROUND_MUSIC_FILE} upload karein`;
  } else if (!bgMusicEnabled) {
    musicBtn.textContent = '🔇 Music OFF';
    musicBtn.title = 'Background music chalu karne ke liye click karein';
  } else if (bgCycleState === 'playing') {
    musicBtn.textContent = '🎵 Playing (30s)';
    musicBtn.title = 'Background music band karne ke liye click karein';
  } else if (bgCycleState === 'gap') {
    musicBtn.textContent = '⏸ Restarting...';
    musicBtn.title = '3 second mein dobara chalu hoga';
  } else if (bgCycleState === 'blocked') {
    musicBtn.textContent = '🎵 Tap for Music';
    musicBtn.title = 'Browser policy: music start karne ke liye ek baar tap karein';
  } else {
    musicBtn.textContent = '🎵 Tap / 3s Music';
    musicBtn.title = 'Abhi chalane ke liye tap karein ya 3 second rukein';
  }
}

function syncSoundButton() {
  soundBtn.textContent = tapSoundEnabled ? '🔊' : '🔇';
  soundBtn.title = tapSoundEnabled ? 'Tap Sound: ON (mute karne ke liye click karein)' : 'Tap Sound: OFF (ON karne ke liye click karein)';
  soundBtn.classList.toggle('is-muted', !tapSoundEnabled);
}

function clearBgTimers() {
  if (bgStartTimer) { clearTimeout(bgStartTimer); bgStartTimer = null; }
  if (bgStopTimer) { clearTimeout(bgStopTimer); bgStopTimer = null; }
  if (bgFadeTimer) { clearInterval(bgFadeTimer); bgFadeTimer = null; }
}

function fadeAudioTo(targetVol, durationMs, onDone) {
  if (bgFadeTimer) { clearInterval(bgFadeTimer); bgFadeTimer = null; }
  const steps = 12;
  const stepMs = Math.max(20, Math.floor(durationMs / steps));
  const startVol = bgAudio.volume;
  let current = 0;

  bgFadeTimer = setInterval(() => {
    current++;
    const progress = current / steps;
    const nextVol = startVol + (targetVol - startVol) * progress;
    try {
      bgAudio.volume = Math.max(0, Math.min(1, nextVol));
    } catch (e) {}
    if (current >= steps) {
      clearInterval(bgFadeTimer);
      bgFadeTimer = null;
      if (onDone) onDone();
    }
  }, stepMs);
}

function stopAndResetBgAudio() {
  clearBgTimers();
  try {
    bgAudio.pause();
    bgAudio.currentTime = 0;
    bgAudio.volume = 0;
  } catch (e) {}
}

function unbindAutoplayUnlock() {
  if (!bgUnlockBound) return;
  document.removeEventListener('click', unlockHandler);
  document.removeEventListener('touchend', unlockHandler);
  document.removeEventListener('keydown', unlockHandler);
  bgUnlockBound = false;
}

function unlockHandler(e) {
  if (e.target && e.target.closest && e.target.closest('.music-toggle-btn')) return;
  if (!bgMusicEnabled || bgCycleState === 'missing') return;
  unbindAutoplayUnlock();
  startBgCycle();
}

function bindAutoplayUnlock() {
  if (bgUnlockBound) return;
  bgUnlockBound = true;
  // Mobile browsers ke liye 'click' aur 'touchend' sabse reliable user-gesture events hain
  document.addEventListener('click', unlockHandler);
  document.addEventListener('touchend', unlockHandler, { passive: true });
  document.addEventListener('keydown', unlockHandler);
}

function startBgCycle() {
  if (!bgMusicEnabled || bgCycleState === 'missing') return;
  clearBgTimers();

  try {
    bgAudio.currentTime = 0;
    bgAudio.volume = 0.08;
  } catch (e) {}

  const playPromise = bgAudio.play();
  if (playPromise && typeof playPromise.then === 'function') {
    playPromise.then(() => {
      unbindAutoplayUnlock();
      bgCycleState = 'playing';
      syncMusicButton();
      fadeAudioTo(MUSIC_MAX_VOLUME, 600);

      // 30 second baad band karein, 3 second rukein, fir dobara chalu karein
      bgStopTimer = setTimeout(() => {
        if (!bgMusicEnabled) return;
        fadeAudioTo(0, 750, () => {
          try {
            bgAudio.pause();
            bgAudio.currentTime = 0;
          } catch (e) {}
          if (!bgMusicEnabled) return;
          bgCycleState = 'gap';
          syncMusicButton();
          bgStartTimer = setTimeout(() => {
            if (bgMusicEnabled) startBgCycle();
          }, MUSIC_PAUSE_GAP_MS);
        });
      }, MUSIC_PLAY_DURATION_MS);
    }).catch(() => {
      // Autoplay blocked -> next click/touchend par turant chalu hoga
      bgCycleState = 'blocked';
      syncMusicButton();
      bindAutoplayUnlock();
    });
  }
}

bgAudio.addEventListener('error', () => {
  clearBgTimers();
  unbindAutoplayUnlock();
  bgCycleState = 'missing';
  syncMusicButton();
});

musicBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  playTapSound(true);

  if (bgCycleState === 'missing') {
    // Dobara check try karein agar file abhi upload hui ho
    bgCycleState = 'idle';
    bgAudio.load();
    bgMusicEnabled = true;
    startBgCycle();
    return;
  }

  // Sirf jab music actually chal raha ho (ya 3s restart gap mein ho), tabhi OFF karein.
  // 'waiting', 'blocked' ya 'idle' mein tap karne par turant START hoga!
  if (bgMusicEnabled && (bgCycleState === 'playing' || bgCycleState === 'gap')) {
    bgMusicEnabled = false;
    try { localStorage.setItem('bhupih_bg_music', 'off'); } catch (err) {}
    unbindAutoplayUnlock();
    stopAndResetBgAudio();
    bgCycleState = 'idle';
    syncMusicButton();
  } else {
    bgMusicEnabled = true;
    try { localStorage.setItem('bhupih_bg_music', 'on'); } catch (err) {}
    startBgCycle();
  }
});

soundBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  tapSoundEnabled = !tapSoundEnabled;
  try { localStorage.setItem('bhupih_tap_sound', tapSoundEnabled ? 'on' : 'off'); } catch (err) {}
  syncSoundButton();
  if (tapSoundEnabled) playTapSound(true);
});

syncMusicButton();
syncSoundButton();
if (document.body) {
  document.body.appendChild(musicBtn);
  document.body.appendChild(soundBtn);
}

// Website khulne ke 3 second baad background music start attempt
if (bgMusicEnabled) {
  bgCycleState = 'waiting';
  syncMusicButton();
  bgStartTimer = setTimeout(() => {
    if (bgMusicEnabled && bgCycleState === 'waiting') startBgCycle();
  }, MUSIC_START_DELAY_MS);
}

// Kisi bhi photo, card, logo, button ya link par click/tap par tap sound + pulse
const INTERACTIVE_SELECTOR = [
  '.img-slot',
  'img',
  '.brand-logo-wrap',
  '.image-stage',
  '.detail-banner-frame',
  '.project-card',
  '.gallery-card',
  '.side-mini-card',
  '.note-card',
  '.banner-feature-card',
  '.gif-spotlight-wrap',
  '.service-item',
  'a',
  'button'
].join(',');

document.addEventListener('pointerdown', (e) => {
  if (e.target.closest('.sound-toggle-btn') || e.target.closest('.music-toggle-btn')) return;
  const hit = e.target.closest(INTERACTIVE_SELECTOR);
  if (!hit) return;
  playTapSound();

  const pulseTarget = e.target.closest('.img-slot, .gallery-card, .side-mini-card, .project-card, .detail-banner-frame, .brand-logo-wrap');
  if (pulseTarget) {
    pulseTarget.classList.remove('is-tapped');
    void pulseTarget.offsetWidth;
    pulseTarget.classList.add('is-tapped');
    setTimeout(() => pulseTarget.classList.remove('is-tapped'), 180);
  }
}, { passive: true });

document.addEventListener('click', (e) => {
  if (e.target.closest('.sound-toggle-btn') || e.target.closest('.music-toggle-btn')) return;
  if (e.target.closest(INTERACTIVE_SELECTOR)) playTapSound();
});

// =========================================================
//   3. MOBILE MENU TOGGLE
// =========================================================
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    navLinks.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (navLinks.classList.contains('open') && !e.target.closest('#navLinks') && !e.target.closest('#menuToggle')) {
      navLinks.classList.remove('open');
    }
  });
}

// =========================================================
//   4. IMAGE FALLBACK HELPER
// =========================================================
function markEmptySlot(img) {
  const parent = img.closest('.img-slot, .brand-logo-wrap');
  if (parent) parent.classList.add('is-empty');
}

// =========================================================
//   5. PROJECTS DATA (Exact uploaded filenames synced)
// =========================================================
const PROJECTS_DATA = {
  "1": {
    cat: "Digital Invitations",
    title: "Royal Digital Wedding Invite",
    src: "wadding%20bridel.jpg",
    label: "wadding bridel.jpg",
    contain: false,
    client: "Wedding Event Showcase",
    duration: "3 Days",
    year: "2026",
    tags: ["Wedding Card", "Envelope Animation", "Countdown", "RSVP"],
    p1: "Traditional paper card ki jagah yeh interactive wedding invitation website WhatsApp par ek link ke roop mein bheji ja sakti hai.",
    p2: "Link kholte hi royal opening envelope animation chalta hai, phir Haldi, Sangeet aur Wedding function cards, live countdown timer, bridal gallery aur Google Map location dikhai deti hai.",
    p3: "Background music button aur RSVP confirmation ke saath mehman ek tap mein apni details bhej sakte hain."
  },
  "2": {
    cat: "Portfolio & Branding",
    title: "BhupihStudio Animated Neon Portfolio",
    src: "animate77.gif",
    label: "animate77.gif",
    contain: true,
    client: "Personal Brand",
    duration: "4 Days",
    year: "2026",
    tags: ["Neon UI", "3D Tilt", "Animated GIF", "Background Music"],
    p1: "BhupihStudio ke is flagship portfolio mein deep black canvas ke saath electric blue, pink, orange aur red neon glow ka combination use kiya gaya hai.",
    p2: "Home page par 3D rotating hero card, animated multi-color navbar underline, animated services GIF banner, background music cycle aur tap sound diya gaya hai.",
    p3: "Pure HTML, CSS aur Vanilla JavaScript hone ki wajah se yeh website free GitHub Pages par super-fast chalti hai."
  },
  "3": {
    cat: "Photography & Media",
    title: "DSLR Photography & Visual Portfolio",
    src: "photography.jpg",
    label: "photography.jpg",
    contain: false,
    client: "Creative Shoot Showcase",
    duration: "3 Days",
    year: "2026",
    tags: ["Photography", "Portrait Gallery", "Responsive UI"],
    p1: "Photographers, vloggers aur creative studios ke liye ek clean gallery website jisme vertical aur horizontal dono photos bina face crop kiye sundar dikhti hain.",
    p2: "Light & dark visual contrast, tap pulse feedback aur fast loading thumbnails ke zariye clients apna sample portfolio WhatsApp par seedha share kar sakte hain.",
    p3: "Booking CTA aur Google Maps pin se local clients turant sampark kar pate hain."
  },
  "4": {
    cat: "Graphic Design",
    title: "Brand Logo & Identity Pack",
    src: "logo.jpg",
    label: "logo.jpg",
    contain: true,
    client: "BhupihStudio Branding",
    duration: "2 Days",
    year: "2026",
    tags: ["Logo Design", "Circular DP", "Neon Ring", "Social Assets"],
    p1: "Naye shops, creators aur startups ke liye ek clean circular brand identity pack jo Instagram DP, WhatsApp Business, website header aur browser tab icon par crisp dikhta hai.",
    p2: "Neon blue-purple rim glow aur bold white typography se logo dark aur light dono backgrounds par alag chamakta hai.",
    p3: "Client ko PNG, JPG aur social-ready square ratios mein final files di jati hain."
  },
  "5": {
    cat: "YouTube Branding",
    title: "YouTube & Creator Neon Banner Pack",
    src: "scroll-banner.jpg",
    label: "scroll-banner.jpg",
    contain: true,
    client: "Content Creators",
    duration: "1-2 Days",
    year: "2026",
    tags: ["YouTube Banner", "Thumbnails", "Smoke FX", "Signature Style"],
    p1: "Vlogs, gaming, tech aur storytelling channels ke liye eye-catching YouTube thumbnails aur neon rim-light banners jo scroll karte waqt turant dhyan kheenchen.",
    p2: "Har design mobile aur desktop dono size par test karke banaya jata hai taaki text aur face bilkul saaf dikhein.",
    p3: "Single banner ya monthly thumbnail pack — dono options WhatsApp par order kiye ja sakte hain."
  },
  "6": {
    cat: "Web Development",
    title: "Lifestyle & Local Business Website",
    src: "housedinner.jpg",
    label: "housedinner.jpg",
    contain: false,
    client: "Local Business Package",
    duration: "5 Days",
    year: "2026",
    tags: ["Business Website", "WhatsApp Order", "Google Maps", "Mobile First"],
    p1: "Cafes, home-kitchens, cab/auto booking aur local businesses ke liye modern website jisme services gallery, direct WhatsApp inquiry aur Google Map location shamil hoti hai.",
    p2: "Clean responsive cards aur instant call/message buttons ki wajah se mobile visitors aasani se client ban sakte hain.",
    p3: "Is template ko aap kabhi bhi apne naye client ki photos aur details daal kar turant live kar sakte hain."
  }
};

// =========================================================
//   6. PROJECT DETAIL PAGE LOADER (project-detail.html)
// =========================================================
const detailRoot = document.getElementById('projectDetailRoot');
if (detailRoot) {
  const params = new URLSearchParams(window.location.search);
  const projectId = params.get('id') || '1';
  const data = PROJECTS_DATA[projectId] || PROJECTS_DATA['1'];

  document.title = `${data.title} | BhupihStudio`;
  const elCat = document.getElementById('dCat');
  const elTitle = document.getElementById('dTitle');
  const elP1 = document.getElementById('dP1');
  const elP2 = document.getElementById('dP2');
  const elP3 = document.getElementById('dP3');
  const elClient = document.getElementById('dClient');
  const elDuration = document.getElementById('dDuration');
  const elYear = document.getElementById('dYear');
  const elTags = document.getElementById('dTags');
  const elPreviewImg = document.getElementById('dPreviewImg');
  const elPreviewFile = document.getElementById('dPreviewFile');

  if (elCat) elCat.textContent = data.cat;
  if (elTitle) elTitle.textContent = data.title;
  if (elP1) elP1.textContent = data.p1;
  if (elP2) elP2.textContent = data.p2;
  if (elP3) elP3.textContent = data.p3;
  if (elClient) elClient.textContent = data.client;
  if (elDuration) elDuration.textContent = data.duration;
  if (elYear) elYear.textContent = data.year;

  if (elTags) {
    elTags.innerHTML = data.tags.map((t) => `<span class="tech-tag">${t}</span>`).join('');
  }

  if (elPreviewImg) {
    const slot = elPreviewImg.closest('.img-slot');
    if (slot) {
      slot.classList.remove('is-empty');
      slot.classList.toggle('contain-fixed', Boolean(data.contain));
      slot.classList.toggle('face-top', !data.contain);
    }
    if (elPreviewImg.getAttribute('src') !== data.src) {
      elPreviewImg.src = data.src;
    }
    elPreviewImg.alt = data.title;
    if (elPreviewFile) elPreviewFile.textContent = data.label;
  }

  // Lightbox Zoom on banner2.jpg
  const bannerFrame = document.getElementById('bannerZoomTrigger');
  const lightbox = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');

  if (bannerFrame && lightbox && lightboxImg) {
    bannerFrame.addEventListener('click', () => {
      const innerImg = bannerFrame.querySelector('img');
      if (innerImg && innerImg.naturalWidth > 0) {
        lightboxImg.src = innerImg.src;
        lightbox.classList.add('open');
      }
    });
  }
  if (lightboxClose && lightbox) {
    lightboxClose.addEventListener('click', () => lightbox.classList.remove('open'));
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.classList.remove('open');
    });
  }
}

// =========================================================
//   7. IMAGE FALLBACK CHECK (src set hone ke baad check hoga)
// =========================================================
document.querySelectorAll('img').forEach((img) => {
  if (img.id === 'lightboxImg') return;
  img.addEventListener('error', () => markEmptySlot(img));
  if (img.complete && img.naturalWidth === 0) {
    markEmptySlot(img);
  }
});

// =========================================================
//   8. 3D MOUSE TILT ON HERO CARD (amrican portrait.jpg)
// =========================================================
const heroSection = document.querySelector('.hero');
const tiltCard = document.getElementById('tiltCard');

if (heroSection && tiltCard) {
  heroSection.addEventListener('mousemove', (e) => {
    const x = (window.innerWidth / 2 - e.pageX) / 26;
    const y = (window.innerHeight / 2 - e.pageY) / 26;
    tiltCard.style.animation = 'none';
    tiltCard.style.transform = `rotateY(${-x}deg) rotateX(${y}deg)`;
  });

  heroSection.addEventListener('mouseleave', () => {
    tiltCard.style.transform = '';
    tiltCard.style.animation = 'floatRotate3D 7s ease-in-out infinite';
  });
}

// =========================================================
//   9. CONTACT FORM -> DIRECT WHATSAPP MESSAGE (9509432692)
// =========================================================
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

if (contactForm && formStatus) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('cName').value.trim();
    const phone = document.getElementById('cPhone').value.trim();
    const service = document.getElementById('cService').value;
    const msg = document.getElementById('cMsg').value.trim();

    const text = `Namaste Bhupendra ji!%0ANaam: ${encodeURIComponent(name)}%0APhone: ${encodeURIComponent(phone)}%0AService: ${encodeURIComponent(service)}%0ADetails: ${encodeURIComponent(msg || 'Mujhe iska quote / info chahiye.')}`;
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;

    formStatus.textContent = `Dhanyavaad ${name || 'ji'}! WhatsApp (+91 95094 32692) par aapka "${service}" message khul raha hai.`;
    window.open(waUrl, '_blank', 'noopener');
    contactForm.reset();
  });
}
/* === BhupihStudio YouTube Player === */
(function () {
  const input = document.getElementById("bh-yt-input");
  const playBtn = document.getElementById("bh-yt-play-btn");
  const clearBtn = document.getElementById("bh-yt-clear-btn");
  const frame = document.getElementById("bh-yt-frame");
  const placeholder = document.getElementById("bh-yt-placeholder");
  const msg = document.getElementById("bh-yt-msg");

  if (!input || !playBtn || !frame) return;

  function getEmbedUrl(rawText) {
    if (!rawText) return "";
    let text = rawText.trim();
    if (!text) return "";

    if (/^[a-zA-Z0-9_-]{11}$/.test(text)) {
      return "https://www.youtube.com/embed/" + text + "?autoplay=1&rel=0";
    }

    const urlMatch = text.match(/https?:\/\/\S+/i);
    if (urlMatch) {
      text = urlMatch[0];
    } else if (!/^https?:\/\//i.test(text)) {
      text = "https://" + text;
    }

    let videoId = "";
    let listId = "";

    try {
      const url = new URL(text);
      const host = url.hostname.toLowerCase().replace(/^www\./, "");

      if (host === "youtu.be") {
        videoId = url.pathname.split("/").filter(Boolean)[0] || "";
      } else if (
        host === "youtube.com" ||
        host === "m.youtube.com" ||
        host === "music.youtube.com" ||
        host === "youtube-nocookie.com"
      ) {
        if (url.searchParams.get("v")) {
          videoId = url.searchParams.get("v");
        } else {
          const parts = url.pathname.split("/").filter(Boolean);
          if (
            parts.length >= 2 &&
            (parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live" || parts[0] === "v")
          ) {
            videoId = parts[1];
          }
        }
        listId = url.searchParams.get("list") || "";
      }
    } catch (e) {
      return "";
    }

    if (videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return "https://www.youtube.com/embed/" + videoId + "?autoplay=1&rel=0";
    }

    if (listId && /^[a-zA-Z0-9_-]+$/.test(listId)) {
      return "https://www.youtube.com/embed/videoseries?list=" + encodeURIComponent(listId) + "&autoplay=1&rel=0";
    }

    return "";
  }

  function showMessage(text, isError) {
    if (!msg) return;
    msg.textContent = text;
    msg.classList.toggle("bh-yt-error", Boolean(isError));
  }

  function loadYouTube() {
    const embedUrl = getEmbedUrl(input.value);
    if (!embedUrl) {
      showMessage(
        "Sahi YouTube link paste karo (youtube.com/watch?v=..., youtu.be/..., Shorts ya Playlist link).",
        true
      );
      return;
    }

    frame.src = embedUrl;
    frame.style.display = "block";
    if (placeholder) placeholder.style.display = "none";
    showMessage(
      "Video load ho gaya. Agar turant play na ho to beech wale YouTube Play button par tap karo.",
      false
    );
  }

  function clearPlayer() {
    input.value = "";
    frame.removeAttribute("src");
    frame.style.display = "none";
    if (placeholder) placeholder.style.display = "flex";
    showMessage(
      "YouTube app mein Share > Copy link karke upar paste karo aur Play dabao.",
      false
    );
  }

  playBtn.addEventListener("click", loadYouTube);
  if (clearBtn) clearBtn.addEventListener("click", clearPlayer);

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      loadYouTube();
    }
  });
})();
/* === BhupihStudio Winter Snowfall Effect (No Image) === */
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  function initWinterSnow() {
    if (document.getElementById("bh-winter-snow")) return;

    const canvas = document.createElement("canvas");
    canvas.id = "bh-winter-snow";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.position = "fixed";
    canvas.style.top = "0";
    canvas.style.left = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "50";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let lastWidth = 0;
    let flakes = [];
    let rafId = null;

    const colors = [
      "rgba(255, 255, 255, 0.78)",
      "rgba(186, 230, 253, 0.7)",
      "rgba(103, 232, 249, 0.55)"
    ];

    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    }

    function createFlake(startTop) {
      return {
        x: Math.random() * width,
        y: startTop ? -10 - Math.random() * 20 : Math.random() * height,
        r: Math.random() * 2.2 + 1.0,
        speedY: Math.random() * 1.05 + 0.45,
        speedX: (Math.random() - 0.5) * 0.45,
        drift: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    }

    function initFlakes() {
      const count = width < 600 ? 30 : 52;
      flakes = [];
      for (let i = 0; i < count; i++) {
        flakes.push(createFlake(false));
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.drift += 0.015;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.drift) * 0.32;

        if (f.y > height + 10) {
          flakes[i] = createFlake(true);
          continue;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        if (f.r > 2.2) {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 2.1, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.color;
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    }

    function stopAnimation() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function startAnimation() {
      if (rafId === null) {
        rafId = requestAnimationFrame(draw);
      }
    }

    resizeCanvas();
    lastWidth = width;
    initFlakes();
    startAnimation();

    let resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        const widthChanged = Math.abs(window.innerWidth - lastWidth) > 30;
        resizeCanvas();
        if (widthChanged) {
          lastWidth = window.innerWidth;
          initFlakes();
        }
      }, 200);
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopAnimation();
      } else {
        startAnimation();
      }
    });
  }

  if (document.body) {
    initWinterSnow();
  } else {
    document.addEventListener("DOMContentLoaded", initWinterSnow);
  }
})();
