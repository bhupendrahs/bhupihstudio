/* =========================================================
   BHUPIHSTUDIO — SHARED INTERACTIVE SCRIPT
   (Includes Tap Sound + Project Detail Loader + 3D Tilt)
   ========================================================= */

// ---- OPTIONAL CUSTOM TAP SOUND FILE ----
// Agar aap apna khud ka MP3 tap sound (jaise click.mp3) GitHub par upload karna chahein,
// toh niche "" ke beech file naam likhein:  const CUSTOM_TAP_SOUND = "click.mp3";
// Khali "" rehne par built-in crisp tap sound bina kisi extra file ke apne aap bajega!
const CUSTOM_TAP_SOUND = "";

// 0. Tap / Click Sound System (Built-in Web Audio API + Optional MP3)
let tapSoundEnabled = true;
try {
  const savedSoundPref = localStorage.getItem('bhupih_tap_sound');
  if (savedSoundPref === 'off') tapSoundEnabled = false;
} catch (e) {
  tapSoundEnabled = true;
}

let audioCtx = null;
let customTapAudio = null;
let lastTapTime = 0;

if (CUSTOM_TAP_SOUND) {
  customTapAudio = new Audio(CUSTOM_TAP_SOUND);
  customTapAudio.preload = 'auto';
  customTapAudio.volume = 0.65;
}

function ensureAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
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
    } catch (e) {
      // Fallback to built-in Web Audio tap below
    }
  }

  try {
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Soft modern mobile-app tap sound (short crisp drop)
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, t);
    osc.frequency.exponentialRampToValueAtTime(190, t + 0.045);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.24, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.065);
  } catch (e) {
    // Ignore if browser blocks audio
  }
}

// Floating Sound ON/OFF Toggle Button (Har page par apne aap dikhega)
const soundBtn = document.createElement('button');
soundBtn.type = 'button';
soundBtn.className = 'sound-toggle-btn';
soundBtn.setAttribute('aria-label', 'Toggle Tap Sound');

function syncSoundButton() {
  soundBtn.textContent = tapSoundEnabled ? '🔊' : '🔇';
  soundBtn.title = tapSoundEnabled ? 'Tap Sound: ON (click to mute)' : 'Tap Sound: OFF (click to unmute)';
  soundBtn.classList.toggle('is-muted', !tapSoundEnabled);
}

soundBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  tapSoundEnabled = !tapSoundEnabled;
  try {
    localStorage.setItem('bhupih_tap_sound', tapSoundEnabled ? 'on' : 'off');
  } catch (err) {}
  syncSoundButton();
  if (tapSoundEnabled) playTapSound(true);
});

syncSoundButton();
if (document.body) {
  document.body.appendChild(soundBtn);
}

// Kisi bhi photo, card, button ya navbar link par tap/click hone par sound + subtle pulse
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
  if (e.target.closest('.sound-toggle-btn')) return;
  const hit = e.target.closest(INTERACTIVE_SELECTOR);
  if (!hit) return;

  playTapSound();

  // Visual tap pulse on photo slots / cards
  const pulseTarget = e.target.closest('.img-slot, .gallery-card, .side-mini-card, .project-card, .detail-banner-frame, .brand-logo-wrap');
  if (pulseTarget) {
    pulseTarget.classList.remove('is-tapped');
    void pulseTarget.offsetWidth;
    pulseTarget.classList.add('is-tapped');
    setTimeout(() => pulseTarget.classList.remove('is-tapped'), 180);
  }
}, { passive: true });

// Fallback click trigger for keyboard navigation (Enter/Space)
document.addEventListener('click', (e) => {
  if (e.target.closest('.sound-toggle-btn')) return;
  if (e.target.closest(INTERACTIVE_SELECTOR)) {
    playTapSound();
  }
});

// 1. Mobile Menu Toggle (Sabhi pages par kaam karega)
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
}

// 2. Helper: Missing image par clean filename placeholder dikhana
function markEmptySlot(img) {
  const parent = img.closest('.img-slot, .brand-logo-wrap');
  if (parent) {
    parent.classList.add('is-empty');
  }
}

// 3. Projects Data — Exact uploaded filenames ke saath set
const PROJECTS_DATA = {
  "1": {
    cat: "Web Development",
    title: "Local Cab & Auto Booking Website",
    image: "72809.jpg",
    contain: false,
    client: "Local Travel Client",
    duration: "5 Days",
    year: "2026",
    tags: ["HTML5", "CSS3", "JavaScript", "Responsive UI"],
    p1: "Yeh website local auto, taxi aur cab business ke liye banayi gayi hai jisme customer sidhe apne mobile se pickup aur drop location chun kar ride request kar sakta hai.",
    p2: "Isme gadi select karne ka section (Auto, Mini, Sedan, SUV), approx fare estimator aur ek click mein WhatsApp ya Call booking ka feature rakha gaya hai taaki booking fast ho sake.",
    p3: "Design ko mobile-first aur clean banaya gaya hai jisse 4G network par bhi page turant khule aur clients ko bharosa mile."
  },
  "2": {
    cat: "Portfolio & Branding",
    title: "BhupihStudio Animated Neon Portfolio",
    image: "72801.gif",
    contain: true,
    client: "Personal Brand",
    duration: "4 Days",
    year: "2026",
    tags: ["Neon UI", "3D Tilt", "Animated GIF", "GitHub Pages"],
    p1: "BhupihStudio ke is flagship portfolio mein deep black canvas ke saath electric blue, pink, orange aur red neon glow ka combination use kiya gaya hai.",
    p2: "Home page par 3D rotating hero card, animated multi-color navbar underline, animated services GIF banner aur alag-alag pages (Projects, About, Contact) diye gaye hain.",
    p3: "Pure HTML, CSS aur Vanilla JavaScript hone ki wajah se yeh website free static hosting jaise GitHub Pages par tez chalti hai."
  },
  "3": {
    cat: "Digital Invitations",
    title: "Royal Digital Wedding Invite",
    image: "72811.jpg",
    contain: false,
    client: "Wedding Event Showcase",
    duration: "3 Days",
    year: "2026",
    tags: ["Envelope Animation", "Countdown", "Gallery", "RSVP"],
    p1: "Traditional paper card ki jagah yeh interactive wedding invitation website WhatsApp par ek link ke roop mein bheji ja sakti hai.",
    p2: "Link kholte hi royal opening envelope animation chalta hai, phir Haldi, Sangeet aur Wedding function cards, live countdown timer, gallery aur map location dikhai deti hai.",
    p3: "Background music button aur RSVP form ke saath guest ek tap mein apni confirmation bhej sakte hain."
  },
  "4": {
    cat: "Graphic Design",
    title: "Brand Logo & Identity Pack",
    image: "72795.png",
    contain: true,
    client: "BhupihStudio Branding",
    duration: "2 Days",
    year: "2026",
    tags: ["Logo Design", "Circular DP", "Neon Ring", "Social Assets"],
    p1: "Naye shops, creators aur startups ke liye ek clean circular brand identity pack jo Instagram DP, WhatsApp Business, website header aur favicon par perfect dikhta hai.",
    p2: "Neon blue-purple rim glow aur crisp white bold typography se logo dark aur light dono backgrounds par alag nazar aata hai.",
    p3: "Client ko PNG, JPG aur social-ready ratios mein final files delivery di jati hain."
  },
  "5": {
    cat: "YouTube Branding",
    title: "High-CTR YouTube Thumbnail Pack",
    image: "72802.png",
    contain: true,
    client: "Content Creators",
    duration: "1-2 Days",
    year: "2026",
    tags: ["Thumbnail Design", "Neon Rim Light", "Smoke FX", "Typography"],
    p1: "Vlogs, gaming, tech aur storytelling channels ke liye eye-catching YouTube thumbnails jinka focus saaf expression, rim lighting aur bold signature style par hota hai.",
    p2: "Har thumbnail chhoti mobile screen par check karke banaya jata hai taaki scroll karte waqt turant dhyan kheenche.",
    p3: "Aap chahein toh single thumbnail ya monthly bundle ke roop mein order kar sakte hain."
  },
  "6": {
    cat: "Portrait & Edit Showcase",
    title: "Creative Portrait & Event Page",
    image: "72807.jpg",
    contain: false,
    client: "Showcase Collection",
    duration: "3 Days",
    year: "2026",
    tags: ["Photo Gallery", "Responsive Cards", "Clean Crop"],
    p1: "Personal events, creators aur engagement websites ke liye responsive portrait aur gallery layouts jo mobile aur laptop dono par balance banaye rakhte hain.",
    p2: "Isme face-safe framing use ki gayi hai taaki alag-alag size ki photos mein chehra kabhi upar se cut na ho.",
    p3: "Aap yahan apne naye client screenshot ya favourite event photo ko kabhi bhi file naam update karke badal sakte hain."
  }
};

// 4. Project Detail Page Loader (src pehle set hoga, taaki fallback check sahi chale)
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
    if (elPreviewImg.getAttribute('src') !== data.image) {
      elPreviewImg.src = data.image;
    }
    elPreviewImg.alt = data.title;
    if (elPreviewFile) elPreviewFile.textContent = data.image;
  }

  // Lightbox Zoom on 72796.png banner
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

// 5. Image fallback check (src set hone ke baad sabhi images check hongi)
document.querySelectorAll('img').forEach((img) => {
  if (img.id === 'lightboxImg') return;
  img.addEventListener('error', () => markEmptySlot(img));
  if (img.complete && img.naturalWidth === 0) {
    markEmptySlot(img);
  }
});

// 6. Interactive 3D Mouse Tilt on Front Hero Image (13799.png)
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

// 7. Contact Form Demo Handler (contact.html par)
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

if (contactForm && formStatus) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('cName').value.trim();
    const service = document.getElementById('cService').value;
    formStatus.textContent = `Dhanyavaad ${name || 'ji'}! Aapka "${service}" message preview mode mein receive hua hai. Live inquiries ke liye contact.html mein apna WhatsApp/Email link jodein.`;
    contactForm.reset();
  });
}
