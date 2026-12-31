/* =========================================================
   BHUPIHSTUDIO — 3D ANIME AI CHATBOT (ai-assistant.js)
   - Lazy-loads Three.js + GLTFLoader only when AI is clicked
   - Dual 3D models: girl.glb (Female) & boy.glb (Male)
   - Quick ♀ F / ♂ M button switches BOTH model + voice
   - "Change ▾" panel lets you customize Name, Model, Voice,
     3D View, Theme & Speak independently
   ========================================================= */
(function () {
  "use strict";

  const CONFIG = {
    models: {
      female: "girl.glb",
      male: "boy.glb"
    },
    storageKey: "bhupih_ai_prefs_v2",
    whatsapp: "919509432692",
    phoneDisplay: "+91 95094 32692",
    email: "bhupendra.officialx@gmail.com",
    location: "Rajasthan, India"
  };

  const DEFAULT_PREFS = {
    name: "Bhupi AI",
    model: "female",   // "female" | "male"
    voice: "female",   // "female" | "male"
    view: "portrait",  // "portrait" | "full"
    theme: "cyan",     // "cyan" | "pink" | "gold"
    autoSpeak: true
  };

  let prefs = Object.assign({}, DEFAULT_PREFS);
  try {
    const saved = JSON.parse(localStorage.getItem(CONFIG.storageKey) || "null");
    if (saved && typeof saved === "object") {
      prefs = Object.assign({}, DEFAULT_PREFS, saved);
    }
  } catch (e) {}

  function savePrefs() {
    try {
      localStorage.setItem(CONFIG.storageKey, JSON.stringify(prefs));
    } catch (e) {}
  }

  /* ---------------- Build Widget DOM ---------------- */
  const fab = document.createElement("button");
  fab.type = "button";
  fab.id = "bhAiFab";
  fab.className = "bh-ai-fab";
  fab.setAttribute("aria-label", "Open 3D AI Assistant");
  fab.innerHTML =
    '<span class="bh-ai-fab-icon" aria-hidden="true">✦</span>' +
    '<span class="bh-ai-fab-label">AI Help</span>';

  const panel = document.createElement("section");
  panel.id = "bhAiPanel";
  panel.className = "bh-ai-panel";
  panel.setAttribute("data-theme", prefs.theme);
  panel.setAttribute("aria-label", "BhupihStudio 3D AI Assistant");
  panel.innerHTML =
    '<div class="bh-ai-head">' +
      '<div class="bh-ai-title-wrap">' +
        '<span class="bh-ai-dot" aria-hidden="true"></span>' +
        '<div class="bh-ai-title-text">' +
          '<strong id="bhAiTitle"></strong>' +
          '<span id="bhAiVoiceTag"></span>' +
        '</div>' +
      '</div>' +
      '<div class="bh-ai-head-actions">' +
        '<button type="button" id="bhAiVoiceBtn" class="bh-ai-pill-btn" title="Model + Voice switch karein (Female/Male)"></button>' +
        '<button type="button" id="bhAiChangeBtn" class="bh-ai-pill-btn bh-ai-change-btn" aria-expanded="false">Change ▾</button>' +
        '<button type="button" id="bhAiCloseBtn" class="bh-ai-close-btn" aria-label="Close AI">✕</button>' +
      '</div>' +
    '</div>' +

    '<div id="bhAiDrawer" class="bh-ai-drawer">' +
      '<div class="bh-ai-opt-row">' +
        '<span>Name</span>' +
        '<div class="bh-ai-opt-group">' +
          '<input id="bhAiNameInput" class="bh-ai-name-input" type="text" maxlength="20" placeholder="Bhupi AI">' +
          '<button type="button" id="bhAiNameSave" class="bh-ai-opt-chip active">Save</button>' +
        '</div>' +
      '</div>' +
      '<div class="bh-ai-opt-row">' +
        '<span>3D Model</span>' +
        '<div class="bh-ai-opt-group">' +
          '<button type="button" class="bh-ai-opt-chip" data-set-model="female">♀ Girl</button>' +
          '<button type="button" class="bh-ai-opt-chip" data-set-model="male">♂ Boy</button>' +
        '</div>' +
      '</div>' +
      '<div class="bh-ai-opt-row">' +
        '<span>Voice</span>' +
        '<div class="bh-ai-opt-group">' +
          '<button type="button" class="bh-ai-opt-chip" data-set-voice="female">♀ Female</button>' +
          '<button type="button" class="bh-ai-opt-chip" data-set-voice="male">♂ Male</button>' +
        '</div>' +
      '</div>' +
      '<div class="bh-ai-opt-row">' +
        '<span>3D View</span>' +
        '<div class="bh-ai-opt-group">' +
          '<button type="button" class="bh-ai-opt-chip" data-set-view="portrait">Face</button>' +
          '<button type="button" class="bh-ai-opt-chip" data-set-view="full">Full</button>' +
        '</div>' +
      '</div>' +
      '<div class="bh-ai-opt-row">' +
        '<span>Theme</span>' +
        '<div class="bh-ai-opt-group">' +
          '<button type="button" class="bh-ai-opt-chip" data-set-theme="cyan">Cyan</button>' +
          '<button type="button" class="bh-ai-opt-chip" data-set-theme="pink">Pink</button>' +
          '<button type="button" class="bh-ai-opt-chip" data-set-theme="gold">Gold</button>' +
        '</div>' +
      '</div>' +
      '<div class="bh-ai-opt-row">' +
        '<span>Speak</span>' +
        '<div class="bh-ai-opt-group">' +
          '<button type="button" class="bh-ai-opt-chip" data-set-speak="on">ON</button>' +
          '<button type="button" class="bh-ai-opt-chip" data-set-speak="off">OFF</button>' +
          '<button type="button" id="bhAiResetBtn" class="bh-ai-opt-chip">Reset</button>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div id="bhAiStage" class="bh-ai-stage">' +
      '<canvas id="bhAiCanvas"></canvas>' +
      '<div id="bhAiWave" class="bh-ai-wave" aria-hidden="true"><span></span><span></span><span></span><span></span></div>' +
      '<div id="bhAiStageStatus" class="bh-ai-stage-status"><strong>3D Assistant</strong><span>Model load karne ke liye ready...</span></div>' +
      '<span id="bhAiModelNote" class="bh-ai-model-note">Drag to rotate</span>' +
      '<button type="button" id="bhAiSpeakToggle" class="bh-ai-speak-btn" title="Mute / Unmute Voice"></button>' +
    '</div>' +

    '<div id="bhAiMessages" class="bh-ai-messages"></div>' +

    '<div class="bh-ai-chips">' +
      '<button type="button" class="bh-ai-chip" data-quick="Services kya hain?">Services</button>' +
      '<button type="button" class="bh-ai-chip" data-quick="Website banwani hai">Website</button>' +
      '<button type="button" class="bh-ai-chip" data-quick="Wedding invitation card">Wedding Card</button>' +
      '<button type="button" class="bh-ai-chip" data-quick="Price kitna hai?">Price</button>' +
      '<button type="button" class="bh-ai-chip" data-quick="Contact aur WhatsApp number">Contact</button>' +
    '</div>' +

    '<form id="bhAiForm" class="bh-ai-input-bar">' +
      '<input id="bhAiInput" class="bh-ai-input" type="text" placeholder="Kuch bhi poochhein..." autocomplete="off">' +
      '<button type="button" id="bhAiMicBtn" class="bh-ai-mic-btn" title="Voice se poochhein">🎤</button>' +
      '<button type="submit" id="bhAiSendBtn" class="bh-ai-send-btn" aria-label="Send">➤</button>' +
    '</form>';

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  /* ---------------- Refs ---------------- */
  const titleEl = document.getElementById("bhAiTitle");
  const voiceTagEl = document.getElementById("bhAiVoiceTag");
  const voiceBtn = document.getElementById("bhAiVoiceBtn");
  const changeBtn = document.getElementById("bhAiChangeBtn");
  const closeBtn = document.getElementById("bhAiCloseBtn");
  const drawerEl = document.getElementById("bhAiDrawer");
  const nameInput = document.getElementById("bhAiNameInput");
  const nameSaveBtn = document.getElementById("bhAiNameSave");
  const resetBtn = document.getElementById("bhAiResetBtn");
  const stageEl = document.getElementById("bhAiStage");
  const canvasEl = document.getElementById("bhAiCanvas");
  const stageStatusEl = document.getElementById("bhAiStageStatus");
  const modelNoteEl = document.getElementById("bhAiModelNote");
  const waveEl = document.getElementById("bhAiWave");
  const speakToggleBtn = document.getElementById("bhAiSpeakToggle");
  const messagesEl = document.getElementById("bhAiMessages");
  const formEl = document.getElementById("bhAiForm");
  const inputEl = document.getElementById("bhAiInput");
  const micBtn = document.getElementById("bhAiMicBtn");

  /* ---------------- Voice Engine (Web Speech API) ---------------- */
  let isSpeaking = false;
  let cachedVoices = [];

  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    cachedVoices = window.speechSynthesis.getVoices() || [];
  }
  if ("speechSynthesis" in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function pickVoice(gender) {
    if (!cachedVoices.length) loadVoices();
    const list = cachedVoices;
    const isFemale = gender === "female";

    const femaleRx = /female|woman|zira|samantha|victoria|karen|tessa|moira|fiona|heera|kalpana|swara|lekha|neerja|priya|ananya|aria|jenny|sonia|sara/i;
    const maleRx = /\bmale\b|\bman\b|david|mark|george|ravi|hemant|madhur|prabhat|rishi|daniel|alex|fred|thomas|guy|ryan|andrew/i;
    const targetRx = isFemale ? femaleRx : maleRx;

    const hiVoices = list.filter((v) => /^hi(-|_|$)/i.test(v.lang));
    const inVoices = list.filter((v) => /-IN$/i.test(v.lang));
    const enVoices = list.filter((v) => /^en(-|_|$)/i.test(v.lang));

    const match =
      hiVoices.find((v) => targetRx.test(v.name)) ||
      inVoices.find((v) => targetRx.test(v.name)) ||
      enVoices.find((v) => targetRx.test(v.name)) ||
      hiVoices[0] ||
      inVoices[0] ||
      enVoices[0] ||
      list[0] ||
      null;

    return {
      voice: match,
      pitch: isFemale ? 1.14 : 0.78,
      rate: isFemale ? 1.02 : 0.98
    };
  }

  function cleanForSpeech(text) {
    return String(text || "")
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stopSpeaking() {
    isSpeaking = false;
    waveEl.classList.remove("active");
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
  }

  function speakText(text) {
    if (!prefs.autoSpeak || !("speechSynthesis" in window)) return;
    const clean = cleanForSpeech(text);
    if (!clean) return;
    stopSpeaking();

    const utt = new SpeechSynthesisUtterance(clean);
    const chosen = pickVoice(prefs.voice);
    if (chosen.voice) {
      utt.voice = chosen.voice;
      utt.lang = chosen.voice.lang || "hi-IN";
    } else {
      utt.lang = "hi-IN";
    }
    utt.pitch = chosen.pitch;
    utt.rate = chosen.rate;
    utt.volume = 1;

    utt.onstart = function () {
      isSpeaking = true;
      waveEl.classList.add("active");
    };
    utt.onend = function () {
      isSpeaking = false;
      waveEl.classList.remove("active");
    };
    utt.onerror = function () {
      isSpeaking = false;
      waveEl.classList.remove("active");
    };

    try {
      window.speechSynthesis.speak(utt);
    } catch (e) {
      isSpeaking = false;
      waveEl.classList.remove("active");
    }
  }

  /* ---------------- UI Sync ---------------- */
  function syncUI() {
    panel.setAttribute("data-theme", prefs.theme);
    titleEl.textContent = prefs.name || DEFAULT_PREFS.name;
    nameInput.value = prefs.name || DEFAULT_PREFS.name;

    const mLabel = prefs.model === "male" ? "Boy" : "Girl";
    const vLabel = prefs.voice === "male" ? "Male Voice" : "Female Voice";
    voiceTagEl.textContent = mLabel + " • " + vLabel;
    voiceBtn.textContent = prefs.voice === "female" ? "♀ F" : "♂ M";
    speakToggleBtn.textContent = prefs.autoSpeak ? "🔊" : "🔇";

    panel.querySelectorAll("[data-set-model]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-set-model") === prefs.model);
    });
    panel.querySelectorAll("[data-set-voice]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-set-voice") === prefs.voice);
    });
    panel.querySelectorAll("[data-set-view]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-set-view") === prefs.view);
    });
    panel.querySelectorAll("[data-set-theme]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-set-theme") === prefs.theme);
    });
    panel.querySelectorAll("[data-set-speak]").forEach((b) => {
      const wantOn = b.getAttribute("data-set-speak") === "on";
      b.classList.toggle("active", wantOn === prefs.autoSpeak);
    });
  }

  /* ---------------- Chat Helpers ---------------- */
  function addMessage(sender, text, link) {
    const bubble = document.createElement("div");
    bubble.className = "bh-ai-msg " + sender;

    const p = document.createElement("span");
    p.textContent = text;
    bubble.appendChild(p);

    if (link && link.href && link.label) {
      const br = document.createElement("br");
      const a = document.createElement("a");
      a.className = "bh-ai-msg-link";
      a.href = link.href;
      a.textContent = link.label;
      if (/^https?:\/\//i.test(link.href)) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      bubble.appendChild(br);
      bubble.appendChild(a);
    }

    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function getReply(rawText) {
    const q = (rawText || "").toLowerCase().trim();

    if (/male voice|ladka|boy voice|man voice|boy model|male mode/.test(q)) {
      setGenderMode("male");
      return { text: "Boy 3D model aur Male voice on kar di hai! Ab bataiye kya help chahiye?" };
    }
    if (/female voice|ladki|girl voice|woman voice|girl model|female mode/.test(q)) {
      setGenderMode("female");
      return { text: "Girl 3D model aur Female voice on kar di hai! Ab bataiye kya madad karoon?" };
    }
    if (/awaaz badlo|voice change|change voice|model change|change model/.test(q)) {
      const next = prefs.voice === "female" ? "male" : "female";
      setGenderMode(next);
      return {
        text: "Switch ho gaya — ab " + (next === "female" ? "Girl model aur Female" : "Boy model aur Male") + " voice active hai."
      };
    }

    if (/^(hi|hello|hey|namaste|namaskar|hlo|yo|kaise ho|kya haal)/.test(q)) {
      return {
        text: "Namaste! Main " + prefs.name + " hoon, BhupihStudio ki assistant. Website, wedding invitation, logo, thumbnail ya contact — jo chahiye poochhein."
      };
    }
    if (/wedding|shadi|shaadi|invite|invitation|card|engagement|video invite/.test(q)) {
      return {
        text: "BhupihStudio par Royal digital wedding invitations, engagement websites aur video invites bante hain — countdown, gallery aur RSVP ke saath.",
        link: { href: "project-detail.html?id=1", label: "Wedding Project Dekhein →" }
      };
    }
    if (/website|site|portfolio|business|cab|booking|web/.test(q)) {
      return {
        text: "Mobile-friendly neon portfolio aur business websites (WhatsApp order + Google Maps ke saath) yahan design ki jaati hain.",
        link: { href: "projects.html", label: "Projects Dekhein →" }
      };
    }
    if (/logo|poster|flyer|banner|graphic/.test(q)) {
      return {
        text: "Brand circular logo, social media posters, flyers aur Instagram identity packs WhatsApp par discuss karke order kar sakte hain.",
        link: { href: "project-detail.html?id=4", label: "Logo Work Dekhein →" }
      };
    }
    if (/youtube|thumbnail|thumb/.test(q)) {
      return {
        text: "High-contrast YouTube thumbnails aur creator banners mobile aur desktop dono par clear dikhne ke liye design kiye jaate hain.",
        link: { href: "project-detail.html?id=5", label: "Thumbnail Pack Dekhein →" }
      };
    }
    if (/price|rate|cost|kitna|kitne|paise|charge|fee|budget/.test(q)) {
      return {
        text: "Har project ka rate design aur requirements par depend karta hai. Apni detail bhejein, seedhe WhatsApp par sahi quote mil jayega.",
        link: {
          href: "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent("Namaste Bhupendra ji! Mujhe project rate / quote jaanna hai."),
          label: "WhatsApp par Quote Lein →"
        }
      };
    }
    if (/service|kaam|kya banate|offer|help/.test(q)) {
      return {
        text: "Yahan Website Design, Digital Wedding Invitations, Video Invites, Logo & Posters, aur YouTube Thumbnails ki service available hai.",
        link: { href: "about.html", label: "About & Skills →" }
      };
    }
    if (/contact|whatsapp|number|phone|call|email|gmail|instagram|insta|location|kahan|rajasthan/.test(q)) {
      return {
        text:
          "WhatsApp/Call: " + CONFIG.phoneDisplay +
          " | Email: " + CONFIG.email +
          " | Location: " + CONFIG.location + ".",
        link: { href: "contact.html", label: "Contact Page Kholen →" }
      };
    }
    if (/project|work|sample|demo/.test(q)) {
      return {
        text: "BhupihStudio ke saare sample projects Projects page par mil jayenge.",
        link: { href: "projects.html", label: "Projects Page →" }
      };
    }
    if (/other|creative/.test(q)) {
      return {
        text: "Creative Corner aur extra design highlights Other page par hain.",
        link: { href: "other.html", label: "Other Page →" }
      };
    }
    if (/theme|color|colour|name|naam|size|view|full|face/.test(q)) {
      drawerEl.classList.add("open");
      changeBtn.setAttribute("aria-expanded", "true");
      return {
        text: "Upar Change menu khol diya hai — yahan se aap Name, 3D Model, Voice, 3D View, Theme aur Sound apne hisaab se badal sakte hain."
      };
    }

    return {
      text: "Acha sawaal hai! Abhi main BhupihStudio ki assistant hoon — Website, Wedding Card, Logo, Thumbnail, Price ya Contact ke baare mein poochhein, ya seedha WhatsApp par message karein.",
      link: {
        href: "https://wa.me/" + CONFIG.whatsapp,
        label: "WhatsApp Chat →"
      }
    };
  }

  function handleUserMessage(text) {
    const clean = (text || "").trim();
    if (!clean) return;
    addMessage("user", clean);
    inputEl.value = "";
    const reply = getReply(clean);
    setTimeout(function () {
      addMessage("bot", reply.text, reply.link);
      speakText(reply.text);
    }, 240);
  }

  /* ---------------- 3D Engine (Lazy-loaded Three.js + GLTFLoader) ---------------- */
  let THREE = null;
  let GLTFLoader = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let activeModelGroup = null;
  let activeMixer = null;
  let clock = null;
  let initPromise = null;
  let rafId = null;
  let isOpen = false;
  let loadReqId = 0;

  const modelCache = { female: null, male: null };
  let activeModelKey = null;

  let userYaw = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragBaseYaw = 0;
  let resizeObs = null;

  let mouthTargets = [];
  let blinkTargets = [];
  let nextBlinkAt = 2.5;
  let blinkPhase = 0;

  function setStageStatus(title, msg, hidden) {
    stageStatusEl.classList.toggle("hidden", Boolean(hidden));
    stageStatusEl.innerHTML = "";
    if (!hidden) {
      const s = document.createElement("strong");
      s.textContent = title;
      const p = document.createElement("span");
      p.textContent = msg;
      stageStatusEl.appendChild(s);
      stageStatusEl.appendChild(p);
    }
  }

  function updateModelNote(key) {
    const tag = key === "male" ? "boy.glb" : "girl.glb";
    modelNoteEl.textContent = tag + " • Drag to rotate";
  }

  function updateCameraView() {
    if (!camera) return;
    if (prefs.view === "full") {
      camera.position.set(0, 1.02, 3.76);
      camera.lookAt(0, 1.02, 0);
    } else {
      camera.position.set(0, 1.56, 1.72);
      camera.lookAt(0, 1.56, 0);
    }
  }

  function collectMorphTargets(root) {
    mouthTargets = [];
    blinkTargets = [];
    root.traverse((obj) => {
      if (!obj.isMesh || !obj.morphTargetDictionary || !obj.morphTargetInfluences) return;
      const dict = obj.morphTargetDictionary;
      Object.keys(dict).forEach((key) => {
        const idx = dict[key];
        if (/blink|eye.*close|eyesclosed/i.test(key)) {
          blinkTargets.push({ mesh: obj, idx: idx });
        } else if (
          /mouth.*open|jaw.*open|viseme_aa|\baa\b|talk|lip.*open/i.test(key) &&
          !/close|smile|frown|sad|angry|brow|blink/i.test(key)
        ) {
          mouthTargets.push({ mesh: obj, idx: idx });
        }
      });
    });
  }

  function normalizeModel(gltf) {
    const root = gltf.scene;
    root.traverse((obj) => {
      if (obj.isMesh || obj.isSkinnedMesh) {
        obj.frustumCulled = false;
      }
    });
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const safeH = Math.max(size.y, 0.001);
    const scale = 2.0 / safeH;

    const wrapper = new THREE.Group();
    wrapper.add(root);
    wrapper.scale.setScalar(scale);
    wrapper.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

    const pivot = new THREE.Group();
    pivot.add(wrapper);

    let mixer = null;
    if (Array.isArray(gltf.animations) && gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(root);
      const action = mixer.clipAction(gltf.animations[0]);
      action.play();
    }

    return { pivot: pivot, mixer: mixer };
  }

  function attachModel(key) {
    const entry = modelCache[key];
    if (!entry || !scene) return;
    if (activeModelGroup) scene.remove(activeModelGroup);
    activeModelGroup = entry.pivot;
    activeMixer = entry.mixer;
    activeModelKey = key;
    scene.add(activeModelGroup);
    collectMorphTargets(activeModelGroup);
    updateCameraView();
    setStageStatus("", "", true);
    updateModelNote(key);
  }

  function loadModelFile(key, url, reqId) {
    return new Promise((resolve, reject) => {
      const loader = new GLTFLoader();
      if (reqId === loadReqId) {
        setStageStatus("Model load ho raha hai...", url + " tayyar ho rahi hai", false);
      }
      loader.load(
        url,
        (gltf) => {
          const built = normalizeModel(gltf);
          modelCache[key] = built;
          resolve(built);
        },
        (evt) => {
          if (reqId === loadReqId && evt && evt.total > 0) {
            const pct = Math.min(100, Math.round((evt.loaded / evt.total) * 100));
            setStageStatus("3D Model Loading " + pct + "%", url, false);
          }
        },
        (err) => reject(err)
      );
    });
  }

  async function ensureThreeInit() {
    if (initPromise) return initPromise;
    initPromise = (async function () {
      setStageStatus("3D Engine load ho raha hai...", "Pehli baar thoda samay lag sakta hai", false);
      THREE = await import("three");
      const loaderMod = await import("three/addons/loaders/GLTFLoader.js");
      GLTFLoader = loaderMod.GLTFLoader;

      scene = new THREE.Scene();
      clock = new THREE.Clock();

      const w = Math.max(stageEl.clientWidth, 240);
      const h = Math.max(stageEl.clientHeight, 150);

      camera = new THREE.PerspectiveCamera(34, w / h, 0.05, 40);
      updateCameraView();

      renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        antialias: true,
        alpha: true,
        powerPreference: "low-power"
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      // Balanced studio + neon rim lighting for anime models
      const hemi = new THREE.HemisphereLight(0xffffff, 0x3b2d54, 1.35);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfff5ec, 1.65);
      keyLight.position.set(1.8, 3.2, 2.8);
      scene.add(keyLight);

      const rimBlue = new THREE.DirectionalLight(0x00d2ff, 0.85);
      rimBlue.position.set(-2.5, 2.0, -1.5);
      scene.add(rimBlue);

      const rimPink = new THREE.DirectionalLight(0xff2e93, 0.7);
      rimPink.position.set(2.5, 1.6, -1.8);
      scene.add(rimPink);

      if ("ResizeObserver" in window) {
        resizeObs = new ResizeObserver(() => {
          if (!renderer || !camera) return;
          const nw = Math.max(stageEl.clientWidth, 200);
          const nh = Math.max(stageEl.clientHeight, 140);
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh, false);
        });
        resizeObs.observe(stageEl);
      }

      // Pointer drag rotation
      canvasEl.addEventListener("pointerdown", (e) => {
        dragging = true;
        dragStartX = e.clientX;
        dragBaseYaw = userYaw;
        try {
          canvasEl.setPointerCapture(e.pointerId);
        } catch (err) {}
      });
      canvasEl.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - dragStartX;
        userYaw = dragBaseYaw + dx * 0.012;
      });
      const endDrag = () => {
        dragging = false;
      };
      canvasEl.addEventListener("pointerup", endDrag);
      canvasEl.addEventListener("pointercancel", endDrag);

      await loadDesiredModel();
    })().catch(() => {
      initPromise = null;
      setStageStatus(
        "3D model load nahi hua",
        "Internet check karein aur GitHub root mein girl.glb / boy.glb confirm karein.",
        false
      );
    });
    return initPromise;
  }

  async function loadDesiredModel() {
    if (!THREE || !GLTFLoader) return;
    const targetKey = prefs.model === "male" ? "male" : "female";
    const reqId = ++loadReqId;

    if (activeModelKey === targetKey && modelCache[targetKey]) {
      setStageStatus("", "", true);
      updateModelNote(targetKey);
      return;
    }

    if (modelCache[targetKey]) {
      attachModel(targetKey);
      return;
    }

    try {
      await loadModelFile(targetKey, CONFIG.models[targetKey], reqId);
      if (reqId === loadReqId) attachModel(targetKey);
    } catch (e) {
      if (reqId !== loadReqId) return;
      const fallbackKey = targetKey === "male" ? "female" : "male";
      if (modelCache[fallbackKey]) {
        attachModel(fallbackKey);
        modelNoteEl.textContent = CONFIG.models[targetKey] + " load nahi hua";
        return;
      }
      setStageStatus(
        CONFIG.models[targetKey] + " load nahi hui",
        "GitHub root mein exact '" + CONFIG.models[targetKey] + "' naam check karein.",
        false
      );
    }
  }

  function renderFrame() {
    if (!isOpen || !renderer || !scene || !camera) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(renderFrame);

    const delta = clock ? Math.min(clock.getDelta(), 0.05) : 0.016;
    const t = clock ? clock.elapsedTime : 0;

    if (activeMixer) activeMixer.update(delta);

    if (activeModelGroup) {
      const reduceMotion =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const idleBob = reduceMotion ? 0 : Math.sin(t * 2.1) * 0.018;
      const talkBob = isSpeaking ? Math.abs(Math.sin(t * 14)) * 0.016 : 0;
      const sway = reduceMotion || dragging ? 0 : Math.sin(t * 0.9) * 0.09;

      activeModelGroup.position.y = idleBob + talkBob;
      activeModelGroup.rotation.y = userYaw + sway;
      activeModelGroup.rotation.x = isSpeaking ? Math.sin(t * 9) * 0.035 : 0;

      if (mouthTargets.length) {
        const val = isSpeaking ? 0.25 + Math.abs(Math.sin(t * 16)) * 0.6 : 0;
        for (let i = 0; i < mouthTargets.length; i++) {
          mouthTargets[i].mesh.morphTargetInfluences[mouthTargets[i].idx] = val;
        }
      }

      if (blinkTargets.length && !reduceMotion) {
        if (t >= nextBlinkAt) {
          blinkPhase = 1;
          nextBlinkAt = t + 3 + Math.random() * 2.8;
        }
        let bVal = 0;
        if (blinkPhase > 0) {
          blinkPhase -= delta * 7;
          bVal = Math.max(0, Math.sin(Math.max(0, blinkPhase) * Math.PI));
        }
        for (let i = 0; i < blinkTargets.length; i++) {
          blinkTargets[i].mesh.morphTargetInfluences[blinkTargets[i].idx] = bVal;
        }
      }
    }

    renderer.render(scene, camera);
  }

  function startLoop() {
    if (rafId === null && isOpen) {
      if (clock) clock.getDelta();
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  /* ---------------- Actions & Events ---------------- */
  function setGenderMode(next) {
    const mode = next === "male" ? "male" : "female";
    prefs.model = mode;
    prefs.voice = mode;
    savePrefs();
    stopSpeaking();
    syncUI();
    if (THREE && GLTFLoader) loadDesiredModel();
  }

  function setModelOnly(nextModel) {
    prefs.model = nextModel === "male" ? "male" : "female";
    savePrefs();
    syncUI();
    if (THREE && GLTFLoader) loadDesiredModel();
  }

  function setVoiceOnly(nextVoice) {
    prefs.voice = nextVoice === "male" ? "male" : "female";
    savePrefs();
    stopSpeaking();
    syncUI();
  }

  let greeted = false;
  function openWidget() {
    isOpen = true;
    panel.classList.add("open");
    fab.classList.add("is-hidden");
    syncUI();

    if (!greeted) {
      greeted = true;
      const hi =
        "Namaste! Main " +
        prefs.name +
        " hoon. Upar ♀ F / ♂ M se Girl/Boy model aur voice badlein, ya Change menu khol kar sab customize karein.";
      addMessage("bot", hi);
    }

    ensureThreeInit().then(() => {
      startLoop();
    });
  }

  function closeWidget() {
    isOpen = false;
    stopSpeaking();
    panel.classList.remove("open");
    fab.classList.remove("is-hidden");
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  fab.addEventListener("click", openWidget);
  closeBtn.addEventListener("click", closeWidget);

  voiceBtn.addEventListener("click", () => {
    setGenderMode(prefs.voice === "female" ? "male" : "female");
  });

  changeBtn.addEventListener("click", () => {
    const nowOpen = drawerEl.classList.toggle("open");
    changeBtn.setAttribute("aria-expanded", String(nowOpen));
  });

  nameSaveBtn.addEventListener("click", () => {
    const v = (nameInput.value || "").trim().slice(0, 20);
    prefs.name = v || DEFAULT_PREFS.name;
    savePrefs();
    syncUI();
  });

  panel.querySelectorAll("[data-set-model]").forEach((btn) => {
    btn.addEventListener("click", () => setModelOnly(btn.getAttribute("data-set-model")));
  });

  panel.querySelectorAll("[data-set-voice]").forEach((btn) => {
    btn.addEventListener("click", () => setVoiceOnly(btn.getAttribute("data-set-voice")));
  });

  panel.querySelectorAll("[data-set-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      prefs.view = btn.getAttribute("data-set-view") === "full" ? "full" : "portrait";
      savePrefs();
      syncUI();
      updateCameraView();
    });
  });

  panel.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const th = btn.getAttribute("data-set-theme");
      prefs.theme = th === "pink" || th === "gold" ? th : "cyan";
      savePrefs();
      syncUI();
    });
  });

  panel.querySelectorAll("[data-set-speak]").forEach((btn) => {
    btn.addEventListener("click", () => {
      prefs.autoSpeak = btn.getAttribute("data-set-speak") === "on";
      if (!prefs.autoSpeak) stopSpeaking();
      savePrefs();
      syncUI();
    });
  });

  resetBtn.addEventListener("click", () => {
    prefs = Object.assign({}, DEFAULT_PREFS);
    userYaw = 0;
    savePrefs();
    stopSpeaking();
    syncUI();
    updateCameraView();
    if (THREE && GLTFLoader) loadDesiredModel();
  });

  speakToggleBtn.addEventListener("click", () => {
    prefs.autoSpeak = !prefs.autoSpeak;
    if (!prefs.autoSpeak) stopSpeaking();
    savePrefs();
    syncUI();
  });

  panel.querySelectorAll("[data-quick]").forEach((btn) => {
    btn.addEventListener("click", () => handleUserMessage(btn.getAttribute("data-quick")));
  });

  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
    handleUserMessage(inputEl.value);
  });

  /* Optional Voice Input (Browser Speech Recognition) */
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    micBtn.style.display = "none";
  } else {
    let recognition = null;
    micBtn.addEventListener("click", () => {
      if (recognition) {
        try {
          recognition.stop();
        } catch (e) {}
        return;
      }
      stopSpeaking();
      recognition = new SpeechRec();
      recognition.lang = "hi-IN";
      recognition.interimResults = false;
      micBtn.classList.add("listening");

      recognition.onresult = (e) => {
        const transcript = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : "";
        if (transcript) handleUserMessage(transcript);
      };
      recognition.onerror = () => {
        micBtn.classList.remove("listening");
        recognition = null;
      };
      recognition.onend = () => {
        micBtn.classList.remove("listening");
        recognition = null;
      };
      try {
        recognition.start();
      } catch (e) {
        micBtn.classList.remove("listening");
        recognition = null;
      }
    });
  }

  syncUI();
})();
