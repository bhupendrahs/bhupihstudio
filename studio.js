/* =========================================================
   BhupihStudio — Creative Photo, Invitation & Poster Studio
   Engine: Fabric.js 5.3.1 (Client-side 1080p HD Editing)
   NOTE: Secret API keys frontend mein mat rakhein.
   ========================================================= */
(function () {
  "use strict";

  const STUDIO_CONFIG = {
    aiProxyUrl: "",          // Future secure Cloudflare Worker URL for AI tools
    stockProxyUrl: "",       // Future Cloudflare Worker URL for Pexels/Pixabay search
    onlineTemplatesUrl: "",  // Optional HTTPS URL to an online templates.json file
    draftKey: "bhupihstudio_canvas_draft_v1"
  };

  if (!window.fabric) {
    alert("Canvas engine (Fabric.js) load nahi hua. Internet check karke page refresh karein.");
    return;
  }

  /* ---------- Built-in Original Editable Templates (Zero Copyright Risk) ---------- */
  const BUILT_IN_TEMPLATES = [
    {
      id: "wed-royal",
      name: "Royal Wedding Invite",
      cat: "wedding",
      width: 1080,
      height: 1350,
      previewBg: "linear-gradient(145deg, #2a0a16, #4b1224, #1b060d)",
      previewTag: "1080×1350 • Photo",
      bg: { type: "linear", colors: ["#2b0916", "#4a1122", "#1c060e"] },
      elements: [
        { type: "rect", left: 540, top: 675, width: 980, height: 1250, fill: "transparent", stroke: "#f5c542", strokeWidth: 6, rx: 28, bhName: "Gold Outer Border" },
        { type: "rect", left: 540, top: 675, width: 940, height: 1210, fill: "transparent", stroke: "rgba(245,197,66,0.45)", strokeWidth: 2, rx: 20, bhName: "Gold Inner Border" },
        { type: "text", text: "॥ शुभ विवाह ॥", left: 540, top: 155, fontSize: 48, fill: "#f5c542", fontFamily: "Noto Sans Devanagari", fontWeight: "700", bhName: "Header Blessing" },
        { type: "text", text: "WEDDING INVITATION", left: 540, top: 225, fontSize: 32, fill: "#fde68a", fontFamily: "Cinzel", fontWeight: "700", bhName: "Subheader" },
        { type: "photoFrame", shape: "circle", left: 540, top: 505, size: 360, stroke: "#f5c542", strokeWidth: 8, bhName: "Couple Photo Frame" },
        { type: "text", text: "Rahul  &  Priya", left: 540, top: 775, fontSize: 88, fill: "#ffffff", fontFamily: "Dancing Script", fontWeight: "700", bhName: "Couple Names" },
        { type: "text", text: "Aap sabhi ko hamari khushiyon mein\nsaadar aamantrit kiya jaata hai", left: 540, top: 885, fontSize: 34, fill: "#f9d8a7", fontFamily: "Poppins", bhName: "Invite Message" },
        { type: "rect", left: 540, top: 1015, width: 720, height: 4, fill: "#f5c542", bhName: "Divider Line" },
        { type: "text", text: "Sunday • 14 February 2027 • 7:00 PM", left: 540, top: 1075, fontSize: 36, fill: "#ffffff", fontFamily: "Poppins", fontWeight: "700", bhName: "Date & Time" },
        { type: "text", text: "Royal Palace Garden, Jaipur, Rajasthan", left: 540, top: 1140, fontSize: 30, fill: "#fde68a", fontFamily: "Inter", bhName: "Venue" },
        { type: "text", text: "RSVP: +91 95094 32692", left: 540, top: 1215, fontSize: 28, fill: "#f5c542", fontFamily: "Poppins", fontWeight: "600", bhName: "RSVP" }
      ]
    },
    {
      id: "wed-engage",
      name: "Modern Engagement Card",
      cat: "wedding",
      width: 1080,
      height: 1350,
      previewBg: "linear-gradient(145deg, #0b1026, #2d1247, #4a154b)",
      previewTag: "1080×1350 • Photo",
      bg: { type: "linear", colors: ["#0b1026", "#2a1242", "#12091c"] },
      elements: [
        { type: "rect", left: 540, top: 675, width: 960, height: 1230, fill: "transparent", stroke: "#ff72b6", strokeWidth: 5, rx: 32, bhName: "Neon Frame" },
        { type: "text", text: "SAVE THE DATE", left: 540, top: 145, fontSize: 34, fill: "#00d2ff", fontFamily: "Cinzel", fontWeight: "700", bhName: "Tagline" },
        { type: "text", text: "Engagement Ceremony", left: 540, top: 225, fontSize: 64, fill: "#ffffff", fontFamily: "Playfair Display", fontWeight: "700", bhName: "Main Title" },
        { type: "photoFrame", shape: "rounded", left: 540, top: 585, width: 640, height: 480, rx: 30, stroke: "#ff72b6", strokeWidth: 6, bhName: "Engagement Photo Frame" },
        { type: "text", text: "Aarav  ♥  Ananya", left: 540, top: 930, fontSize: 72, fill: "#ffd6ec", fontFamily: "Dancing Script", fontWeight: "700", bhName: "Names" },
        { type: "text", text: "22 January 2027 • 6:30 PM Onwards", left: 540, top: 1055, fontSize: 36, fill: "#00d2ff", fontFamily: "Poppins", fontWeight: "700", bhName: "Date" },
        { type: "text", text: "Grand Heritage Resort, Bharatpur", left: 540, top: 1125, fontSize: 30, fill: "#e2e8f0", fontFamily: "Inter", bhName: "Venue" }
      ]
    },
    {
      id: "bday-neon",
      name: "Neon Birthday Invite",
      cat: "birthday",
      width: 1080,
      height: 1080,
      previewBg: "linear-gradient(135deg, #0b112c, #3b0764, #be185d)",
      previewTag: "1080×1080 • Photo",
      bg: { type: "linear", colors: ["#0b112c", "#2d0b4f", "#5e113c"] },
      elements: [
        { type: "circle", left: 150, top: 160, radius: 110, fill: "rgba(0,210,255,0.22)", bhName: "Glow Blob 1" },
        { type: "circle", left: 930, top: 900, radius: 130, fill: "rgba(255,46,147,0.24)", bhName: "Glow Blob 2" },
        { type: "photoFrame", shape: "circle", left: 540, top: 375, size: 360, stroke: "#00d2ff", strokeWidth: 9, bhName: "Birthday Photo Frame" },
        { type: "text", text: "HAPPY BIRTHDAY", left: 540, top: 645, fontSize: 70, fill: "#ffffff", fontFamily: "Poppins", fontWeight: "800", bhName: "Title" },
        { type: "text", text: "Rohan Sharma", left: 540, top: 740, fontSize: 64, fill: "#fde047", fontFamily: "Dancing Script", fontWeight: "700", bhName: "Name" },
        { type: "text", text: "Join the Party • 18 March • 8:00 PM\nVenue: Sky Lounge, City Center", left: 540, top: 865, fontSize: 32, fill: "#e2e8f0", fontFamily: "Poppins", bhName: "Details" },
        { type: "text", text: "🎂  ✨  🎉", left: 540, top: 970, fontSize: 46, fill: "#fff", fontFamily: "Inter", bhName: "Icons" }
      ]
    },
    {
      id: "anniv-gold",
      name: "Happy Anniversary",
      cat: "anniversary",
      width: 1080,
      height: 1080,
      previewBg: "linear-gradient(145deg, #1b0b12, #381822, #12080d)",
      previewTag: "1080×1080 • Photo",
      bg: { type: "linear", colors: ["#1b0b12", "#34141f", "#11070b"] },
      elements: [
        { type: "rect", left: 540, top: 540, width: 980, height: 980, fill: "transparent", stroke: "#f5c542", strokeWidth: 5, rx: 24, bhName: "Gold Frame" },
        { type: "text", text: "HAPPY ANNIVERSARY", left: 540, top: 140, fontSize: 50, fill: "#f5c542", fontFamily: "Cinzel", fontWeight: "700", bhName: "Title" },
        { type: "photoFrame", shape: "rounded", left: 540, top: 495, width: 640, height: 480, rx: 28, stroke: "#f5c542", strokeWidth: 6, bhName: "Couple Photo Frame" },
        { type: "text", text: "Celebrating Years of Love & Togetherness", left: 540, top: 825, fontSize: 34, fill: "#fde68a", fontFamily: "Playfair Display", bhName: "Wish Line" },
        { type: "text", text: "With lots of love & blessings ❤️", left: 540, top: 910, fontSize: 32, fill: "#ffffff", fontFamily: "Dancing Script", fontWeight: "700", bhName: "Bottom Note" }
      ]
    },
    {
      id: "fest-diwali",
      name: "Festive Greeting Poster",
      cat: "festival",
      width: 1080,
      height: 1080,
      previewBg: "linear-gradient(145deg, #2d1203, #5c2407, #220b03)",
      previewTag: "1080×1080 • Photo",
      bg: { type: "linear", colors: ["#2b0f03", "#5a2206", "#1d0902"] },
      elements: [
        { type: "rect", left: 540, top: 540, width: 990, height: 990, fill: "transparent", stroke: "#fbbf24", strokeWidth: 6, rx: 28, bhName: "Festive Border" },
        { type: "text", text: "🪔  हार्दिक शुभकामनाएं  🪔", left: 540, top: 135, fontSize: 54, fill: "#fcd34d", fontFamily: "Noto Sans Devanagari", fontWeight: "700", bhName: "Hindi Greeting" },
        { type: "photoFrame", shape: "circle", left: 540, top: 425, size: 340, stroke: "#fbbf24", strokeWidth: 8, bhName: "Portrait Photo Frame" },
        { type: "text", text: "Happy Festive Season", left: 540, top: 690, fontSize: 66, fill: "#ffffff", fontFamily: "Playfair Display", fontWeight: "700", bhName: "Title" },
        { type: "text", text: "Aapko aur aapke parivaar ko sukh,\nshanti aur samriddhi ki dher saari badhai.", left: 540, top: 810, fontSize: 32, fill: "#fde68a", fontFamily: "Poppins", bhName: "Wishes" },
        { type: "text", text: "— BhupihStudio", left: 540, top: 945, fontSize: 34, fill: "#fb923c", fontFamily: "Poppins", fontWeight: "700", bhName: "Sender Name" }
      ]
    },
    {
      id: "biz-offer",
      name: "Business Promo Poster",
      cat: "business",
      width: 1080,
      height: 1080,
      previewBg: "linear-gradient(135deg, #071324, #0f172a, #1d1035)",
      previewTag: "1080×1080 • Promo",
      bg: { type: "linear", colors: ["#071222", "#101b38", "#200f3a"] },
      elements: [
        { type: "rect", left: 540, top: 110, width: 380, height: 68, fill: "#ff2e93", rx: 34, bhName: "Offer Pill" },
        { type: "text", text: "LIMITED OFFER", left: 540, top: 110, fontSize: 32, fill: "#ffffff", fontFamily: "Poppins", fontWeight: "800", bhName: "Offer Label" },
        { type: "text", text: "CUSTOM WEBSITE\n& POSTER DESIGN", left: 540, top: 255, fontSize: 62, fill: "#00d2ff", fontFamily: "Poppins", fontWeight: "800", bhName: "Headline" },
        { type: "photoFrame", shape: "rounded", left: 540, top: 575, width: 700, height: 390, rx: 24, stroke: "#00d2ff", strokeWidth: 5, bhName: "Product Photo Frame" },
        { type: "text", text: "Fast Delivery • Mobile Friendly • Best Price", left: 540, top: 845, fontSize: 30, fill: "#e2e8f0", fontFamily: "Inter", fontWeight: "600", bhName: "Highlights" },
        { type: "rect", left: 540, top: 950, width: 640, height: 86, fill: "#25d366", rx: 43, bhName: "WhatsApp Strip" },
        { type: "text", text: "WhatsApp: +91 95094 32692", left: 540, top: 950, fontSize: 34, fill: "#052e16", fontFamily: "Poppins", fontWeight: "800", bhName: "Contact" }
      ]
    },
    {
      id: "ig-post",
      name: "Instagram Neon Post",
      cat: "social",
      width: 1080,
      height: 1080,
      previewBg: "linear-gradient(145deg, #060918, #0f1b40, #2c0b46)",
      previewTag: "1080×1080 • Post",
      bg: { type: "linear", colors: ["#060918", "#101b3d", "#2c0b45"] },
      elements: [
        { type: "rect", left: 540, top: 540, width: 960, height: 960, fill: "transparent", stroke: "#00d2ff", strokeWidth: 5, rx: 32, bhName: "Border" },
        { type: "photoFrame", shape: "rounded", left: 540, top: 435, width: 760, height: 520, rx: 26, stroke: "#a855f7", strokeWidth: 6, bhName: "Post Photo Frame" },
        { type: "text", text: "CREATE SOMETHING BOLD", left: 540, top: 790, fontSize: 54, fill: "#ffffff", fontFamily: "Poppins", fontWeight: "800", bhName: "Caption Headline" },
        { type: "text", text: "bhupihstudio.xyz  •  @bhupihstudio", left: 540, top: 895, fontSize: 30, fill: "#00d2ff", fontFamily: "Inter", fontWeight: "700", bhName: "Handle" }
      ]
    },
    {
      id: "ig-story",
      name: "Instagram Story Card",
      cat: "social",
      width: 1080,
      height: 1920,
      previewBg: "linear-gradient(160deg, #080d22, #1b0f3b, #450b2c)",
      previewTag: "1080×1920 • Story",
      bg: { type: "linear", colors: ["#080d22", "#1a0e3a", "#3f0c29"] },
      elements: [
        { type: "text", text: "NEW UPDATE", left: 540, top: 200, fontSize: 38, fill: "#ff2e93", fontFamily: "Poppins", fontWeight: "800", bhName: "Top Tag" },
        { type: "text", text: "BIG CREATIVE DROP", left: 540, top: 300, fontSize: 72, fill: "#ffffff", fontFamily: "Poppins", fontWeight: "800", bhName: "Title" },
        { type: "photoFrame", shape: "rounded", left: 540, top: 920, width: 820, height: 960, rx: 36, stroke: "#00d2ff", strokeWidth: 8, bhName: "Story Photo Frame" },
        { type: "text", text: "Swipe / Tap Link in Bio", left: 540, top: 1560, fontSize: 40, fill: "#fde047", fontFamily: "Poppins", fontWeight: "700", bhName: "CTA Text" },
        { type: "text", text: "@bhupihstudio", left: 540, top: 1650, fontSize: 36, fill: "#00d2ff", fontFamily: "Inter", fontWeight: "700", bhName: "Handle" }
      ]
    },
    {
      id: "yt-thumb",
      name: "YouTube Neon Thumbnail",
      cat: "youtube",
      width: 1280,
      height: 720,
      previewBg: "linear-gradient(135deg, #080814, #280a3e, #591124)",
      previewTag: "1280×720 • Thumb",
      bg: { type: "linear", colors: ["#070812", "#260b3d", "#4f1022"] },
      elements: [
        { type: "rect", left: 950, top: 360, width: 520, height: 640, fill: "rgba(0,210,255,0.12)", stroke: "#00d2ff", strokeWidth: 5, rx: 24, bhName: "Photo Glow Box" },
        { type: "photoFrame", shape: "rounded", left: 950, top: 360, width: 470, height: 590, rx: 20, stroke: "#ff2e93", strokeWidth: 5, bhName: "Thumbnail Photo Frame" },
        { type: "rect", left: 320, top: 155, width: 320, height: 62, fill: "#ef4444", rx: 12, bhName: "Badge" },
        { type: "text", text: "2026 GUIDE", left: 320, top: 155, fontSize: 34, fill: "#ffffff", fontFamily: "Poppins", fontWeight: "800", bhName: "Badge Text" },
        { type: "text", text: "FREE\nPRO\nEDITING!", left: 335, top: 385, fontSize: 102, fill: "#fde047", fontFamily: "Poppins", fontWeight: "800", bhName: "Main Hook" },
        { type: "text", text: "Step by Step Hindi Tutorial", left: 335, top: 615, fontSize: 34, fill: "#00d2ff", fontFamily: "Inter", fontWeight: "700", bhName: "Subtitle" }
      ]
    },
    {
      id: "photo-neon",
      name: "Neon Portrait Frame",
      cat: "photo",
      width: 1080,
      height: 1350,
      previewBg: "linear-gradient(150deg, #060914, #102a43, #1e1033)",
      previewTag: "1080×1350 • Photo",
      bg: { type: "linear", colors: ["#060914", "#0d2538", "#1e1033"] },
      elements: [
        { type: "photoFrame", shape: "rounded", left: 540, top: 585, width: 840, height: 940, rx: 32, stroke: "#00d2ff", strokeWidth: 10, bhName: "Main Portrait Frame" },
        { type: "text", text: "BhupihStudio Edit", left: 540, top: 1175, fontSize: 56, fill: "#ffffff", fontFamily: "Poppins", fontWeight: "800", bhName: "Signature" },
        { type: "text", text: "Clean 1080p Export", left: 540, top: 1245, fontSize: 28, fill: "#00d2ff", fontFamily: "Inter", fontWeight: "600", bhName: "Tagline" }
      ]
    }
  ];

  const STICKERS = ["✨", "❤️", "🎂", "🎉", "💍", "🪔", "🌸", "👑", "🔥", "⭐", "🎁", "📸", "🎵", "💎", "🕊️", "🎊"];
  const BG_SWATCHES = ["#05060d", "#0b112c", "#2b0916", "#2b0f03", "#0b2e1e", "#1e1033", "#ffffff", "#fef3c7", "#fce7f3", "#dbeafe", "#111827", "#3f0c29"];

  let ALL_TEMPLATES = BUILT_IN_TEMPLATES.slice();

  /* ---------- DOM References ---------- */
  const dashboardEl = document.getElementById("stDashboard");
  const editorEl = document.getElementById("stEditor");
  const editorActionsEl = document.getElementById("stEditorActions");
  const toastEl = document.getElementById("stToast");

  const dashTemplateGrid = document.getElementById("stDashTemplateGrid");
  const sideTemplateList = document.getElementById("stSideTemplateList");
  const tplSearchInput = document.getElementById("stTplSearch");

  const canvasArea = document.getElementById("stCanvasArea");
  const canvasLabel = document.getElementById("stCanvasLabel");
  const selectionLabel = document.getElementById("stSelectionLabel");
  const zoomLabel = document.getElementById("stZoomLabel");

  const noSelectionEl = document.getElementById("stNoSelection");
  const selectionControlsEl = document.getElementById("stSelectionControls");
  const textControlsEl = document.getElementById("stTextControls");
  const layerListEl = document.getElementById("stLayerList");

  const undoBtn = document.getElementById("stBtnUndo");
  const redoBtn = document.getElementById("stBtnRedo");

  /* ---------- Fabric Canvas State ---------- */
  let docW = 1080;
  let docH = 1350;
  let userZoom = 1;
  let currentScale = 0.5;
  let history = [];
  let historyIdx = -1;
  let isRestoring = false;
  let cropState = null;

  const canvas = new fabric.Canvas("stCanvas", {
    preserveObjectStacking: true,
    selection: true,
    backgroundColor: "#05060d"
  });

  /* ---------- Helpers ---------- */
  let toastTimer = null;
  function showToast(msg, isError) {
    toastEl.textContent = msg;
    toastEl.classList.toggle("error", Boolean(isError));
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 3200);
  }

  function makeGradient(def, w, h) {
    if (!def || typeof def === "string") return def || "#05060d";
    const colors = Array.isArray(def.colors) && def.colors.length >= 2 ? def.colors : ["#05060d", "#1e1033"];
    const stops = colors.map(function (c, idx) {
      return { offset: idx / (colors.length - 1), color: c };
    });
    return new fabric.Gradient({
      type: "linear",
      coords: { x1: 0, y1: 0, x2: w, y2: h },
      colorStops: stops
    });
  }

  function fitCanvas() {
    const availW = Math.max(240, canvasArea.clientWidth - 36);
    const maxH = window.innerWidth <= 980 ? Math.max(300, window.innerHeight * 0.55) : Math.max(360, canvasArea.clientHeight - 76);
    const baseScale = Math.min(availW / docW, maxH / docH, 0.9);
    currentScale = Math.max(0.12, baseScale * userZoom);

    canvas.setDimensions({
      width: Math.round(docW * currentScale),
      height: Math.round(docH * currentScale)
    });
    canvas.setZoom(currentScale);
    canvas.requestRenderAll();

    canvasLabel.textContent = docW + " × " + docH + " px";
    zoomLabel.textContent = userZoom === 1 ? "Fit" : Math.round(userZoom * 100) + "%";
  }

  function setObjectLocked(obj, locked) {
    obj.bhLocked = Boolean(locked);
    obj.set({
      lockMovementX: obj.bhLocked,
      lockMovementY: obj.bhLocked,
      lockScalingX: obj.bhLocked,
      lockScalingY: obj.bhLocked,
      lockRotation: obj.bhLocked,
      hasControls: !obj.bhLocked
    });
    canvas.requestRenderAll();
  }

  function saveState() {
    if (isRestoring || cropState) return;
    const snap = JSON.stringify({
      docW: docW,
      docH: docH,
      json: canvas.toJSON(["bhName", "bhRole", "bhLocked", "bhFrameShape", "bhFrameW", "bhFrameH", "bhFrameRx", "bhFrameStroke", "bhFrameStrokeWidth"])
    });
    if (history[historyIdx] === snap) return;
    history = history.slice(0, historyIdx + 1);
    history.push(snap);
    if (history.length > 25) {
      history.shift();
    } else {
      historyIdx++;
    }
    updateUndoRedoBtns();
  }

  function updateUndoRedoBtns() {
    undoBtn.disabled = historyIdx <= 0;
    redoBtn.disabled = historyIdx >= history.length - 1;
  }

  function loadSnapshot(snapStr) {
    if (!snapStr) return;
    isRestoring = true;
    try {
      const parsed = JSON.parse(snapStr);
      docW = parsed.docW || docW;
      docH = parsed.docH || docH;
      canvas.loadFromJSON(parsed.json, function () {
        canvas.getObjects().forEach(function (o) {
          if (o.bhLocked) setObjectLocked(o, true);
        });
        fitCanvas();
        isRestoring = false;
        refreshLayers();
        syncPropertiesUI();
      });
    } catch (e) {
      isRestoring = false;
      showToast("Undo/Redo load nahi ho paaya.", true);
    }
  }

  /* ---------- Switch Between Dashboard & Editor ---------- */
  function openEditor(tabName) {
    dashboardEl.hidden = true;
    editorEl.hidden = false;
    editorActionsEl.hidden = false;
    if (tabName) activateTab(tabName);
    setTimeout(fitCanvas, 40);
  }

  function openDashboard() {
    cancelCropMode();
    editorEl.hidden = true;
    editorActionsEl.hidden = true;
    dashboardEl.hidden = false;
  }

  function activateTab(tabName) {
    document.querySelectorAll(".st-tab-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === tabName);
    });
    document.querySelectorAll("#stLeftPanel .st-pane").forEach(function (p) {
      p.classList.toggle("active", p.getAttribute("data-pane") === tabName);
    });
    syncMobileRightPanels();
  }

  function syncMobileRightPanels() {
    const mobile = window.innerWidth <= 980;
    const propsBlock = document.getElementById("stPropsBlock");
    const layersBlock = document.getElementById("stLayersBlock");
    const rightRail = document.getElementById("stRightRail");
    const mPropsHost = document.getElementById("stMobilePropsHost");
    const mLayersHost = document.getElementById("stMobileLayersHost");

    if (mobile) {
      if (propsBlock.parentElement !== mPropsHost) mPropsHost.appendChild(propsBlock);
      if (layersBlock.parentElement !== mLayersHost) mLayersHost.appendChild(layersBlock);
    } else {
      if (propsBlock.parentElement !== rightRail) rightRail.appendChild(propsBlock);
      if (layersBlock.parentElement !== rightRail) rightRail.appendChild(layersBlock);
    }
  }

  /* ---------- Render Templates ---------- */
  function renderDashTemplates(catFilter) {
    dashTemplateGrid.innerHTML = "";
    const list = ALL_TEMPLATES.filter(function (t) {
      return !catFilter || catFilter === "all" || t.cat === catFilter;
    });
    list.forEach(function (tpl) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "st-tpl-card";

      const prev = document.createElement("div");
      prev.className = "st-tpl-preview";
      prev.style.background = tpl.previewBg || "linear-gradient(135deg,#0f172a,#312e81)";
      if (tpl.bgImageUrl) {
        prev.style.backgroundImage = "linear-gradient(rgba(5,6,13,0.45), rgba(5,6,13,0.55)), url('" + tpl.bgImageUrl + "')";
        prev.style.backgroundSize = "cover";
        prev.style.backgroundPosition = "center";
      }

      const strong = document.createElement("strong");
      strong.textContent = tpl.name;
      const span = document.createElement("span");
      span.textContent = tpl.previewTag || (tpl.width + "×" + tpl.height);
      prev.appendChild(strong);
      prev.appendChild(span);

      const meta = document.createElement("div");
      meta.className = "st-tpl-meta";
      const nm = document.createElement("span");
      nm.textContent = tpl.cat.toUpperCase();
      const act = document.createElement("small");
      act.textContent = "Edit →";
      meta.appendChild(nm);
      meta.appendChild(act);

      btn.appendChild(prev);
      btn.appendChild(meta);
      btn.addEventListener("click", function () {
        applyTemplate(tpl);
        openEditor("uploads");
      });
      dashTemplateGrid.appendChild(btn);
    });
  }

  let activeSideCat = "all";
  function renderSideTemplates() {
    sideTemplateList.innerHTML = "";
    const q = (tplSearchInput.value || "").trim().toLowerCase();
    const list = ALL_TEMPLATES.filter(function (t) {
      const catOk = activeSideCat === "all" || t.cat === activeSideCat;
      if (!catOk) return false;
      if (!q) return true;
      return (t.name + " " + t.cat).toLowerCase().includes(q);
    });

    if (!list.length) {
      sideTemplateList.innerHTML = '<p class="st-help" style="grid-column:1/-1;">Koi template nahi mila.</p>';
      return;
    }

    list.forEach(function (tpl) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "st-side-tpl";

      const box = document.createElement("div");
      box.className = "mini-box";
      box.style.background = tpl.previewBg || "linear-gradient(135deg,#0f172a,#312e81)";
      box.textContent = tpl.name;

      const nm = document.createElement("span");
      nm.className = "mini-name";
      nm.textContent = tpl.width + "×" + tpl.height;

      btn.appendChild(box);
      btn.appendChild(nm);
      btn.addEventListener("click", function () {
        applyTemplate(tpl);
      });
      sideTemplateList.appendChild(btn);
    });
  }

  /* ---------- Apply Template onto Fabric Canvas ---------- */
  function createPhotoPlaceholder(el) {
    const isCircle = el.shape === "circle";
    const w = isCircle ? el.size : el.width;
    const h = isCircle ? el.size : el.height;
    const stroke = el.stroke || "#00d2ff";
    const strokeWidth = el.strokeWidth || 6;

    const frameShape = isCircle
      ? new fabric.Circle({
          radius: w / 2,
          fill: "rgba(255,255,255,0.08)",
          stroke: stroke,
          strokeWidth: strokeWidth,
          strokeDashArray: [14, 10],
          originX: "center",
          originY: "center"
        })
      : new fabric.Rect({
          width: w,
          height: h,
          rx: el.rx || 24,
          ry: el.rx || 24,
          fill: "rgba(255,255,255,0.08)",
          stroke: stroke,
          strokeWidth: strokeWidth,
          strokeDashArray: [14, 10],
          originX: "center",
          originY: "center"
        });

    const label = new fabric.Text("📷\nApni Photo Lagao\n(Uploads tab)", {
      fontSize: Math.max(22, Math.min(34, Math.round(w * 0.06))),
      fill: "#cbd5e1",
      fontFamily: "Poppins",
      fontWeight: "600",
      textAlign: "center",
      originX: "center",
      originY: "center"
    });

    const group = new fabric.Group([frameShape, label], {
      left: el.left,
      top: el.top,
      originX: "center",
      originY: "center",
      bhName: el.bhName || "Photo Frame",
      bhRole: "photoFrame",
      bhFrameShape: el.shape || "rounded",
      bhFrameW: w,
      bhFrameH: h,
      bhFrameRx: el.rx || 24,
      bhFrameStroke: stroke,
      bhFrameStrokeWidth: strokeWidth
    });
    return group;
  }

  function applyTemplate(tpl) {
    cancelCropMode();
    isRestoring = true;
    canvas.clear();

    docW = tpl.width || 1080;
    docH = tpl.height || 1080;
    userZoom = 1;
    canvas.setBackgroundColor(makeGradient(tpl.bg, docW, docH), function () {
      canvas.requestRenderAll();
    });
    canvas.setBackgroundImage(null, function () {});

    if (Array.isArray(tpl.elements)) {
      tpl.elements.forEach(function (el) {
        let obj = null;
        if (el.type === "rect") {
          obj = new fabric.Rect({
            left: el.left,
            top: el.top,
            width: el.width,
            height: el.height,
            rx: el.rx || 0,
            ry: el.rx || 0,
            fill: el.fill || "#00d2ff",
            stroke: el.stroke || null,
            strokeWidth: el.strokeWidth || 0,
            originX: "center",
            originY: "center",
            bhName: el.bhName || "Box"
          });
        } else if (el.type === "circle") {
          obj = new fabric.Circle({
            left: el.left,
            top: el.top,
            radius: el.radius || 80,
            fill: el.fill || "#00d2ff",
            stroke: el.stroke || null,
            strokeWidth: el.strokeWidth || 0,
            originX: "center",
            originY: "center",
            bhName: el.bhName || "Circle"
          });
        } else if (el.type === "text") {
          obj = new fabric.IText(el.text || "Text", {
            left: el.left,
            top: el.top,
            fontSize: el.fontSize || 44,
            fill: el.fill || "#ffffff",
            fontFamily: el.fontFamily || "Poppins",
            fontWeight: el.fontWeight || "600",
            textAlign: "center",
            originX: "center",
            originY: "center",
            bhName: el.bhName || "Text"
          });
        } else if (el.type === "photoFrame") {
          obj = createPhotoPlaceholder(el);
        }
        if (obj) canvas.add(obj);
      });
    }

    if (tpl.bgImageUrl) {
      fabric.Image.fromURL(
        tpl.bgImageUrl,
        function (img, isError) {
          if (!img || isError) {
            showToast("Online template BG load nahi hua — CORS ya link check karein.", true);
            return;
          }
          const sc = Math.max(docW / img.width, docH / img.height);
          img.set({ scaleX: sc, scaleY: sc, originX: "center", originY: "center", left: docW / 2, top: docH / 2 });
          canvas.setBackgroundImage(img, canvas.renderAll.bind(canvas));
        },
        { crossOrigin: "anonymous" }
      );
    }

    const sizePreset = document.getElementById("stSizePreset");
    const sizeKey = docW + "x" + docH;
    if (sizePreset && Array.from(sizePreset.options).some(function (o) { return o.value === sizeKey; })) {
      sizePreset.value = sizeKey;
    }

    fitCanvas();
    isRestoring = false;
    history = [];
    historyIdx = -1;
    saveState();
    refreshLayers();
    syncPropertiesUI();
    showToast(tpl.name + " load ho gaya!");
  }

  /* ---------- Image Loading (Normal & Auto-fit Into Template Frame) ---------- */
  function placeImageOnCanvas(img, fitIntoFrame) {
    const active = canvas.getActiveObject();
    let frame = null;

    if (fitIntoFrame) {
      if (active && active.bhRole === "photoFrame") {
        frame = active;
      } else {
        frame = canvas.getObjects().find(function (o) { return o.bhRole === "photoFrame"; });
      }
    }

    if (frame) {
      const fw = frame.bhFrameW || frame.getScaledWidth();
      const fh = frame.bhFrameH || frame.getScaledHeight();
      const scale = Math.max(fw / img.width, fh / img.height);
      const isCircle = frame.bhFrameShape === "circle";

      const clipPath = isCircle
        ? new fabric.Circle({
            radius: (Math.min(fw, fh) / 2) / scale,
            originX: "center",
            originY: "center"
          })
        : new fabric.Rect({
            width: fw / scale,
            height: fh / scale,
            rx: (frame.bhFrameRx || 24) / scale,
            ry: (frame.bhFrameRx || 24) / scale,
            originX: "center",
            originY: "center"
          });

      img.set({
        left: frame.left,
        top: frame.top,
        originX: "center",
        originY: "center",
        scaleX: scale,
        scaleY: scale,
        clipPath: clipPath,
        bhName: "Uploaded Photo"
      });

      const idx = canvas.getObjects().indexOf(frame);
      canvas.remove(frame);
      canvas.insertAt(img, Math.max(0, idx), false);

      // Decorative border ring on top for clean finish
      const borderRing = isCircle
        ? new fabric.Circle({
            left: frame.left,
            top: frame.top,
            radius: Math.min(fw, fh) / 2,
            fill: "transparent",
            stroke: frame.bhFrameStroke || "#00d2ff",
            strokeWidth: frame.bhFrameStrokeWidth || 6,
            originX: "center",
            originY: "center",
            selectable: false,
            evented: false,
            bhName: "Frame Border"
          })
        : new fabric.Rect({
            left: frame.left,
            top: frame.top,
            width: fw,
            height: fh,
            rx: frame.bhFrameRx || 24,
            ry: frame.bhFrameRx || 24,
            fill: "transparent",
            stroke: frame.bhFrameStroke || "#00d2ff",
            strokeWidth: frame.bhFrameStrokeWidth || 6,
            originX: "center",
            originY: "center",
            selectable: false,
            evented: false,
            bhName: "Frame Border"
          });
      canvas.insertAt(borderRing, Math.max(0, idx + 1), false);

      canvas.setActiveObject(img);
      canvas.requestRenderAll();
      saveState();
      refreshLayers();
      showToast("Photo template frame mein fit ho gayi!");
      return;
    }

    const maxW = docW * 0.72;
    const maxH = docH * 0.72;
    const scale = Math.min(maxW / img.width, maxH / img.height, 1.5);
    img.set({
      left: docW / 2,
      top: docH / 2,
      originX: "center",
      originY: "center",
      scaleX: scale,
      scaleY: scale,
      bhName: "Photo Layer"
    });
    canvas.add(img);
    canvas.setActiveObject(img);
    canvas.requestRenderAll();
    saveState();
    refreshLayers();
    showToast("Photo canvas par add ho gayi!");
  }

  function loadFileToCanvas(file, fitIntoFrame) {
    if (!file || !file.type.startsWith("image/")) {
      showToast("Sirf image file (JPG, PNG, WebP) select karein.", true);
      return;
    }
    const reader = new FileReader();
    reader.onload = function (ev) {
      fabric.Image.fromURL(ev.target.result, function (img) {
        if (!img) {
          showToast("Photo load nahi hui.", true);
          return;
        }
        placeImageOnCanvas(img, fitIntoFrame);
      });
    };
    reader.readAsDataURL(file);
  }

  /* ---------- Filters ---------- */
  function getActiveImage() {
    const o = canvas.getActiveObject();
    return o && o.type === "image" ? o : null;
  }

  function applyImageFilters(bright, contrast, sat, blur, pushHist) {
    const img = getActiveImage();
    if (!img) {
      showToast("Pehle canvas par koi photo select karein.", true);
      return;
    }
    img.filters = [
      new fabric.Image.filters.Brightness({ brightness: bright }),
      new fabric.Image.filters.Contrast({ contrast: contrast }),
      new fabric.Image.filters.Saturation({ saturation: sat }),
      new fabric.Image.filters.Blur({ blur: blur })
    ];
    img.applyFilters();
    canvas.requestRenderAll();
    if (pushHist) saveState();
  }

  function readFilterSlidersAndApply(pushHist) {
    const b = Number(document.getElementById("stFilterBright").value);
    const c = Number(document.getElementById("stFilterContrast").value);
    const s = Number(document.getElementById("stFilterSat").value);
    const bl = Number(document.getElementById("stFilterBlur").value);
    document.getElementById("stValBright").textContent = b.toFixed(2);
    document.getElementById("stValContrast").textContent = c.toFixed(2);
    document.getElementById("stValSat").textContent = s.toFixed(2);
    document.getElementById("stValBlur").textContent = bl.toFixed(2);
    applyImageFilters(b, c, s, bl, pushHist);
  }

  /* ---------- Crop Mode ---------- */
  function startCropMode() {
    const img = getActiveImage();
    if (!img) {
      showToast("Crop karne ke liye pehle koi photo select karein.", true);
      return;
    }
    if (Math.abs(img.angle || 0) > 0.5) {
      showToast("Crop se pehle photo ka angle 0° straight rakhein.", true);
      return;
    }
    cancelCropMode();

    const sw = img.getScaledWidth();
    const sh = img.getScaledHeight();
    const rect = new fabric.Rect({
      originX: "left",
      originY: "top",
      left: img.left - sw / 2 + sw * 0.1,
      top: img.top - sh / 2 + sh * 0.1,
      width: sw * 0.8,
      height: sh * 0.8,
      fill: "rgba(0, 210, 255, 0.14)",
      stroke: "#00d2ff",
      strokeWidth: 4,
      strokeDashArray: [14, 10],
      lockRotation: true,
      hasRotatingPoint: false,
      bhRole: "cropRect",
      bhName: "Crop Box"
    });
    cropState = { target: img, rect: rect };
    canvas.add(rect);
    canvas.setActiveObject(rect);
    canvas.requestRenderAll();

    document.getElementById("stStartCropBtn").hidden = true;
    document.getElementById("stApplyCropBtn").hidden = false;
    document.getElementById("stCancelCropBtn").hidden = false;
    showToast("Blue box adjust karke Apply Crop dabayein.");
  }

  function applyCropMode() {
    if (!cropState) return;
    const img = cropState.target;
    const rect = cropState.rect;
    const sx = img.scaleX;
    const sy = img.scaleY;
    const sw = img.width * sx;
    const sh = img.height * sy;
    const imgLeft = img.left - sw / 2;
    const imgTop = img.top - sh / 2;

    const rx = rect.left;
    const ry = rect.top;
    const rw = rect.getScaledWidth();
    const rh = rect.getScaledHeight();

    const ix1 = Math.max(imgLeft, rx);
    const iy1 = Math.max(imgTop, ry);
    const ix2 = Math.min(imgLeft + sw, rx + rw);
    const iy2 = Math.min(imgTop + sh, ry + rh);

    if (ix2 - ix1 < 16 || iy2 - iy1 < 16) {
      showToast("Crop area photo ke andar aur bada rakhein.", true);
      return;
    }

    const oldCX = img.cropX || 0;
    const oldCY = img.cropY || 0;
    const newCX = img.flipX ? oldCX + ((imgLeft + sw) - ix2) / sx : oldCX + (ix1 - imgLeft) / sx;
    const newCY = img.flipY ? oldCY + ((imgTop + sh) - iy2) / sy : oldCY + (iy1 - imgTop) / sy;

    canvas.remove(rect);
    cropState = null;

    img.set({
      cropX: newCX,
      cropY: newCY,
      width: (ix2 - ix1) / sx,
      height: (iy2 - iy1) / sy,
      left: (ix1 + ix2) / 2,
      top: (iy1 + iy2) / 2,
      clipPath: null
    });
    img.setCoords();
    canvas.setActiveObject(img);
    canvas.requestRenderAll();

    document.getElementById("stStartCropBtn").hidden = false;
    document.getElementById("stApplyCropBtn").hidden = true;
    document.getElementById("stCancelCropBtn").hidden = true;
    saveState();
    refreshLayers();
    showToast("Photo crop ho gayi!");
  }

  function cancelCropMode() {
    if (!cropState) return;
    canvas.remove(cropState.rect);
    cropState = null;
    document.getElementById("stStartCropBtn").hidden = false;
    document.getElementById("stApplyCropBtn").hidden = true;
    document.getElementById("stCancelCropBtn").hidden = true;
    canvas.requestRenderAll();
  }

  /* ---------- Properties & Layers UI ---------- */
  function rgbToHex(val) {
    if (!val || typeof val !== "string") return "#ffffff";
    if (val.startsWith("#")) return val.length === 7 ? val : "#ffffff";
    const m = val.match(/\d+/g);
    if (!m || m.length < 3) return "#ffffff";
    return "#" + m.slice(0, 3).map(function (x) {
      return Number(x).toString(16).padStart(2, "0");
    }).join("");
  }

  function syncPropertiesUI() {
    const obj = canvas.getActiveObject();
    if (!obj || obj.bhRole === "cropRect") {
      noSelectionEl.hidden = false;
      selectionControlsEl.hidden = true;
      textControlsEl.hidden = true;
      selectionLabel.textContent = "Ready — kisi object ko tap karein";
      return;
    }

    noSelectionEl.hidden = true;
    selectionControlsEl.hidden = false;
    selectionLabel.textContent = "Selected: " + (obj.bhName || obj.type);

    const op = typeof obj.opacity === "number" ? obj.opacity : 1;
    document.getElementById("stPropOpacity").value = op;
    document.getElementById("stValOpacity").textContent = Math.round(op * 100) + "%";
    document.getElementById("stPropFill").value = rgbToHex(obj.fill);
    document.getElementById("stPropLock").textContent = obj.bhLocked ? "🔓 Unlock" : "🔒 Lock";

    const isText = obj.type === "i-text" || obj.type === "textbox" || obj.type === "text";
    textControlsEl.hidden = !isText;
    if (isText) {
      document.getElementById("stPropFont").value = obj.fontFamily || "Poppins";
      document.getElementById("stPropFontSize").value = obj.fontSize || 48;
      document.getElementById("stValFontSize").textContent = Math.round(obj.fontSize || 48) + "px";
    }
  }

  function refreshLayers() {
    const objs = canvas.getObjects().filter(function (o) { return o.bhRole !== "cropRect"; });
    const active = canvas.getActiveObject();
    layerListEl.innerHTML = "";

    if (!objs.length) {
      layerListEl.innerHTML = '<p class="st-help">Abhi koi layer nahi hai.</p>';
      return;
    }

    objs.slice().reverse().forEach(function (obj) {
      const row = document.createElement("div");
      row.className = "st-layer-item" + (obj === active ? " active" : "");

      const name = document.createElement("span");
      name.className = "st-layer-name";
      name.textContent = (obj.bhLocked ? "🔒 " : "") + (obj.bhName || obj.type);
      name.addEventListener("click", function () {
        if (!obj.selectable) return;
        canvas.setActiveObject(obj);
        canvas.requestRenderAll();
      });

      const btns = document.createElement("div");
      btns.className = "st-layer-btns";

      const up = document.createElement("button");
      up.type = "button";
      up.textContent = "↑";
      up.title = "Bring Forward";
      up.addEventListener("click", function () {
        canvas.bringForward(obj);
        canvas.requestRenderAll();
        saveState();
        refreshLayers();
      });

      const dn = document.createElement("button");
      dn.type = "button";
      dn.textContent = "↓";
      dn.title = "Send Backward";
      dn.addEventListener("click", function () {
        canvas.sendBackwards(obj);
        canvas.requestRenderAll();
        saveState();
        refreshLayers();
      });

      const del = document.createElement("button");
      del.type = "button";
      del.textContent = "✕";
      del.title = "Delete";
      del.addEventListener("click", function () {
        canvas.remove(obj);
        canvas.requestRenderAll();
        saveState();
        refreshLayers();
        syncPropertiesUI();
      });

      btns.appendChild(up);
      btns.appendChild(dn);
      btns.appendChild(del);
      row.appendChild(name);
      row.appendChild(btns);
      layerListEl.appendChild(row);
    });
  }

  /* ---------- Full 1080p Export Helper ---------- */
  function renderExportDataUrl(format) {
    cancelCropMode();
    canvas.discardActiveObject();
    const prevW = canvas.getWidth();
    const prevH = canvas.getHeight();
    const prevZoom = canvas.getZoom();
    try {
      canvas.setZoom(1);
      canvas.setDimensions({ width: docW, height: docH });
      canvas.renderAll();
      return canvas.toDataURL({
        format: format,
        quality: 0.92,
        multiplier: 1
      });
    } finally {
      canvas.setZoom(prevZoom);
      canvas.setDimensions({ width: prevW, height: prevH });
      canvas.renderAll();
    }
  }

  /* ---------- Wire Up UI Events ---------- */
  document.getElementById("stBtnDashboard").addEventListener("click", openDashboard);

  document.getElementById("stOpenBlankEditor").addEventListener("click", function () {
    applyTemplate({
      id: "blank",
      name: "Blank Canvas",
      cat: "photo",
      width: 1080,
      height: 1080,
      bg: "#0a0d1a",
      elements: []
    });
    openEditor("uploads");
  });

  document.getElementById("stOpenAiDirect").addEventListener("click", function () {
    openEditor("ai");
  });

  document.getElementById("stOpenSavedDraft").addEventListener("click", function () {
    const raw = localStorage.getItem(STUDIO_CONFIG.draftKey);
    if (!raw) {
      showToast("Koi saved draft nahi mila. Pehle design banakar Save dabayein.", true);
      return;
    }
    openEditor("uploads");
    loadSnapshot(raw);
    showToast("Saved draft load ho gaya!");
  });

  document.querySelectorAll(".st-cat-card").forEach(function (card) {
    card.addEventListener("click", function () {
      const target = card.getAttribute("data-launch");
      if (target === "ai") {
        openEditor("ai");
        return;
      }
      if (target === "photo") {
        applyTemplate(BUILT_IN_TEMPLATES.find(function (t) { return t.id === "photo-neon"; }));
        openEditor("uploads");
        return;
      }
      if (target === "social-post") {
        applyTemplate(BUILT_IN_TEMPLATES.find(function (t) { return t.id === "ig-post"; }));
        openEditor("uploads");
        return;
      }
      if (target === "social-story") {
        applyTemplate(BUILT_IN_TEMPLATES.find(function (t) { return t.id === "ig-story"; }));
        openEditor("uploads");
        return;
      }
      const match = ALL_TEMPLATES.find(function (t) { return t.cat === target; });
      if (match) applyTemplate(match);
      openEditor("templates");
    });
  });

  document.querySelectorAll("#stDashFilters .st-chip").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("#stDashFilters .st-chip").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      renderDashTemplates(btn.getAttribute("data-dcat"));
    });
  });

  document.querySelectorAll("#stTplFilters .st-chip").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("#stTplFilters .st-chip").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      activeSideCat = btn.getAttribute("data-tcat") || "all";
      renderSideTemplates();
    });
  });

  tplSearchInput.addEventListener("input", renderSideTemplates);

  document.querySelectorAll(".st-tab-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      activateTab(btn.getAttribute("data-tab"));
    });
  });

  /* Canvas Size Preset */
  document.getElementById("stApplySizeBtn").addEventListener("click", function () {
    const val = document.getElementById("stSizePreset").value.split("x");
    docW = Number(val[0]) || 1080;
    docH = Number(val[1]) || 1080;
    userZoom = 1;
    fitCanvas();
    saveState();
    showToast("Canvas size " + docW + "×" + docH + " set ho gaya.");
  });

  /* Undo / Redo / Zoom */
  undoBtn.addEventListener("click", function () {
    if (historyIdx <= 0) return;
    historyIdx--;
    loadSnapshot(history[historyIdx]);
    updateUndoRedoBtns();
  });

  redoBtn.addEventListener("click", function () {
    if (historyIdx >= history.length - 1) return;
    historyIdx++;
    loadSnapshot(history[historyIdx]);
    updateUndoRedoBtns();
  });

  document.getElementById("stBtnZoomIn").addEventListener("click", function () {
    userZoom = Math.min(2.2, Number((userZoom + 0.15).toFixed(2)));
    fitCanvas();
  });

  document.getElementById("stBtnZoomOut").addEventListener("click", function () {
    userZoom = Math.max(0.45, Number((userZoom - 0.15).toFixed(2)));
    fitCanvas();
  });

  /* Save Draft / Preview / Download */
  document.getElementById("stBtnSaveDraft").addEventListener("click", function () {
    try {
      const snap = JSON.stringify({
        docW: docW,
        docH: docH,
        json: canvas.toJSON(["bhName", "bhRole", "bhLocked", "bhFrameShape", "bhFrameW", "bhFrameH", "bhFrameRx", "bhFrameStroke", "bhFrameStrokeWidth"])
      });
      localStorage.setItem(STUDIO_CONFIG.draftKey, snap);
      showToast("Draft is browser mein save ho gaya!");
    } catch (e) {
      showToast("Draft bahut bada hai — .json Export button use karein.", true);
    }
  });

  document.getElementById("stBtnPreview").addEventListener("click", function () {
    try {
      document.getElementById("stPreviewImg").src = renderExportDataUrl("png");
      document.getElementById("stPreviewModal").hidden = false;
    } catch (e) {
      showToast("External image CORS block ki wajah se preview nahi bana.", true);
    }
  });

  document.getElementById("stClosePreview").addEventListener("click", function () {
    document.getElementById("stPreviewModal").hidden = true;
  });

  document.getElementById("stBtnDownload").addEventListener("click", function () {
    const fmt = document.getElementById("stExportFormat").value || "png";
    const ext = fmt === "jpeg" ? "jpg" : fmt;
    try {
      const dataUrl = renderExportDataUrl(fmt);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "bhupihstudio-" + docW + "x" + docH + "." + ext;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast("Full " + docW + "×" + docH + " " + ext.toUpperCase() + " download shuru hua!");
    } catch (e) {
      showToast("Export fail — external online image CORS block kar rahi hai. Photo download karke Uploads tab se lagao.", true);
    }
  });

  /* Upload & Drag-Drop */
  document.getElementById("stFileInput").addEventListener("change", function (e) {
    loadFileToCanvas(e.target.files[0], false);
    e.target.value = "";
  });

  document.getElementById("stFramePhotoInput").addEventListener("change", function (e) {
    loadFileToCanvas(e.target.files[0], true);
    e.target.value = "";
  });

  const dropZone = document.getElementById("stCanvasDropZone");
  dropZone.addEventListener("dragover", function (e) {
    e.preventDefault();
    dropZone.classList.add("drag-over");
  });
  dropZone.addEventListener("dragleave", function () {
    dropZone.classList.remove("drag-over");
  });
  dropZone.addEventListener("drop", function (e) {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) loadFileToCanvas(file, false);
  });

  /* Export / Import Editable JSON Project */
  document.getElementById("stExportJsonBtn").addEventListener("click", function () {
    const snap = JSON.stringify({
      docW: docW,
      docH: docH,
      json: canvas.toJSON(["bhName", "bhRole", "bhLocked", "bhFrameShape", "bhFrameW", "bhFrameH", "bhFrameRx", "bhFrameStroke", "bhFrameStrokeWidth"])
    }, null, 2);
    const blob = new Blob([snap], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bhupihstudio-project.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Editable .json project download ho gaya.");
  });

  document.getElementById("stImportJsonInput").addEventListener("change", function (e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
      loadSnapshot(ev.target.result);
      showToast("Project load ho gaya!");
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  /* Add Text */
  function addText(txt, opts) {
    const obj = new fabric.IText(txt, Object.assign({
      left: docW / 2,
      top: docH / 2,
      originX: "center",
      originY: "center",
      fill: "#ffffff",
      fontFamily: "Poppins",
      fontSize: 56,
      fontWeight: "700",
      textAlign: "center",
      bhName: "Text"
    }, opts));
    canvas.add(obj);
    canvas.setActiveObject(obj);
    canvas.requestRenderAll();
    saveState();
    refreshLayers();
  }

  document.getElementById("stAddHeading").addEventListener("click", function () {
    addText("Double-tap to edit", { fontSize: 78, bhName: "Heading" });
  });
  document.getElementById("stAddSubheading").addEventListener("click", function () {
    addText("Your Subheading", { fontSize: 48, fontWeight: "600", fill: "#00d2ff", bhName: "Subheading" });
  });
  document.getElementById("stAddBody").addEventListener("click", function () {
    addText("Date • Time • Venue", { fontSize: 34, fontWeight: "400", bhName: "Body Text" });
  });
  document.getElementById("stAddHindiText").addEventListener("click", function () {
    addText("आपका स्वागत है", { fontSize: 64, fontFamily: "Noto Sans Devanagari", fill: "#fde047", bhName: "Hindi Text" });
  });

  /* Shapes & Stickers */
  document.querySelectorAll("[data-shape]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const sh = btn.getAttribute("data-shape");
      let obj = null;
      const common = { left: docW / 2, top: docH / 2, originX: "center", originY: "center", fill: "#00d2ff" };
      if (sh === "rect") obj = new fabric.Rect(Object.assign(common, { width: 280, height: 180, bhName: "Box" }));
      if (sh === "rounded") obj = new fabric.Rect(Object.assign(common, { width: 320, height: 200, rx: 32, ry: 32, fill: "#a855f7", bhName: "Rounded Box" }));
      if (sh === "circle") obj = new fabric.Circle(Object.assign(common, { radius: 110, fill: "#ff2e93", bhName: "Circle" }));
      if (sh === "triangle") obj = new fabric.Triangle(Object.assign(common, { width: 240, height: 220, fill: "#fb923c", bhName: "Triangle" }));
      if (sh === "line") obj = new fabric.Rect(Object.assign(common, { width: 420, height: 8, fill: "#f5c542", bhName: "Divider" }));
      if (sh === "badge") obj = new fabric.Rect(Object.assign(common, { width: 340, height: 88, rx: 44, ry: 44, fill: "#ef4444", bhName: "Pill Badge" }));
      if (obj) {
        canvas.add(obj);
        canvas.setActiveObject(obj);
        canvas.requestRenderAll();
        saveState();
        refreshLayers();
      }
    });
  });

  const stickerGrid = document.getElementById("stStickerGrid");
  STICKERS.forEach(function (emoji) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "st-sticker-btn";
    b.textContent = emoji;
    b.addEventListener("click", function () {
      addText(emoji, { fontSize: 120, bhName: "Sticker " + emoji });
    });
    stickerGrid.appendChild(b);
  });

  /* Background Swatches & Online Image/JSON Loader */
  const swatchGrid = document.getElementById("stBgSwatches");
  BG_SWATCHES.forEach(function (col) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "st-swatch";
    b.style.background = col;
    b.title = col;
    b.addEventListener("click", function () {
      canvas.setBackgroundImage(null, function () {});
      canvas.setBackgroundColor(col, canvas.renderAll.bind(canvas));
      saveState();
    });
    swatchGrid.appendChild(b);
  });

  document.getElementById("stApplyBgColor").addEventListener("click", function () {
    const col = document.getElementById("stBgColorPicker").value;
    canvas.setBackgroundImage(null, function () {});
    canvas.setBackgroundColor(col, canvas.renderAll.bind(canvas));
    saveState();
  });

  function loadOnlineImage(url, asBg) {
    const clean = (url || "").trim();
    if (!/^https?:\/\//i.test(clean)) {
      showToast("Sahi HTTPS image URL paste karein.", true);
      return;
    }
    fabric.Image.fromURL(
      clean,
      function (img, isError) {
        if (!img || isError) {
          showToast("Image load nahi hui (invalid URL ya CORS block).", true);
          return;
        }
        if (asBg) {
          const sc = Math.max(docW / img.width, docH / img.height);
          img.set({ scaleX: sc, scaleY: sc, originX: "center", originY: "center", left: docW / 2, top: docH / 2 });
          canvas.setBackgroundImage(img, function () {
            canvas.renderAll();
            saveState();
            showToast("Online background set ho gaya!");
          });
        } else {
          placeImageOnCanvas(img, false);
        }
      },
      { crossOrigin: "anonymous" }
    );
  }

  document.getElementById("stAddOnlineBg").addEventListener("click", function () {
    loadOnlineImage(document.getElementById("stOnlineImgUrl").value, true);
  });
  document.getElementById("stAddOnlineImg").addEventListener("click", function () {
    loadOnlineImage(document.getElementById("stOnlineImgUrl").value, false);
  });

  async function loadOnlineTemplateFeed(url) {
    const clean = (url || "").trim();
    if (!/^https?:\/\//i.test(clean)) {
      showToast("Sahi HTTPS templates.json URL daalein.", true);
      return;
    }
    try {
      const res = await fetch(clean);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error("JSON array hona chahiye.");
      ALL_TEMPLATES = BUILT_IN_TEMPLATES.concat(data);
      renderDashTemplates("all");
      renderSideTemplates();
      showToast(data.length + " online templates add ho gaye!");
    } catch (err) {
      showToast("Template feed load nahi hua: " + err.message, true);
    }
  }

  document.getElementById("stLoadJsonFeedBtn").addEventListener("click", function () {
    loadOnlineTemplateFeed(document.getElementById("stOnlineJsonUrl").value);
  });

  /* Optional Stock Search Proxy */
  document.getElementById("stStockSearchBtn").addEventListener("click", async function () {
    const q = (document.getElementById("stStockQuery").value || "").trim();
    const out = document.getElementById("stStockResults");
    if (!STUDIO_CONFIG.stockProxyUrl) {
      out.innerHTML = '<p class="st-help" style="grid-column:1/-1;color:#fde68a;">Live search proxy connected nahi hai. Upar Pexels / Unsplash / Pixabay khol kar direct image link copy karein.</p>';
      return;
    }
    if (!q) return;
    out.innerHTML = '<p class="st-help" style="grid-column:1/-1;">Searching...</p>';
    try {
      const res = await fetch(STUDIO_CONFIG.stockProxyUrl + "?q=" + encodeURIComponent(q));
      const data = await res.json();
      const photos = Array.isArray(data.photos) ? data.photos : [];
      out.innerHTML = "";
      photos.slice(0, 12).forEach(function (p) {
        const b = document.createElement("button");
        b.type = "button";
        b.style.cssText = "border:1px solid rgba(255,255,255,0.2);border-radius:8px;overflow:hidden;padding:0;background:#000;cursor:pointer;height:74px;";
        const im = document.createElement("img");
        im.src = p.thumb || p.url;
        im.alt = p.alt || "Stock photo";
        im.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
        b.appendChild(im);
        b.addEventListener("click", function () {
          loadOnlineImage(p.url, true);
        });
        out.appendChild(b);
      });
      if (!photos.length) out.innerHTML = '<p class="st-help" style="grid-column:1/-1;">Koi result nahi mila.</p>';
    } catch (e) {
      out.innerHTML = '<p class="st-help" style="grid-column:1/-1;color:#fca5a5;">Search API error aaya.</p>';
    }
  });

  /* Filter Sliders & Presets */
  ["stFilterBright", "stFilterContrast", "stFilterSat", "stFilterBlur"].forEach(function (id) {
    const el = document.getElementById(id);
    el.addEventListener("input", function () { readFilterSlidersAndApply(false); });
    el.addEventListener("change", function () { readFilterSlidersAndApply(true); });
  });

  const PRESETS = {
    normal: [0, 0, 0, 0],
    vivid: [0.05, 0.2, 0.35, 0],
    warm: [0.08, 0.1, 0.25, 0],
    bw: [0, 0.15, -1, 0],
    moody: [-0.15, 0.25, -0.25, 0],
    glow: [0.1, 0.05, 0.1, 0.06]
  };

  document.querySelectorAll("[data-preset]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const vals = PRESETS[btn.getAttribute("data-preset")] || [0, 0, 0, 0];
      document.getElementById("stFilterBright").value = vals[0];
      document.getElementById("stFilterContrast").value = vals[1];
      document.getElementById("stFilterSat").value = vals[2];
      document.getElementById("stFilterBlur").value = vals[3];
      readFilterSlidersAndApply(true);
    });
  });

  document.getElementById("stResetCropBtn").addEventListener("click", function () {
    const img = getActiveImage();
    if (!img) return;
    document.getElementById("stFilterBright").value = 0;
    document.getElementById("stFilterContrast").value = 0;
    document.getElementById("stFilterSat").value = 0;
    document.getElementById("stFilterBlur").value = 0;
    readFilterSlidersAndApply(true);
  });

  document.getElementById("stStartCropBtn").addEventListener("click", startCropMode);
  document.getElementById("stApplyCropBtn").addEventListener("click", applyCropMode);
  document.getElementById("stCancelCropBtn").addEventListener("click", cancelCropMode);

  /* Properties Controls */
  function withActive(fn) {
    const obj = canvas.getActiveObject();
    if (!obj || obj.bhRole === "cropRect") return;
    fn(obj);
    obj.setCoords();
    canvas.requestRenderAll();
    saveState();
    syncPropertiesUI();
    refreshLayers();
  }

  document.getElementById("stFlipX").addEventListener("click", function () { withActive(function (o) { o.set("flipX", !o.flipX); }); });
  document.getElementById("stFlipY").addEventListener("click", function () { withActive(function (o) { o.set("flipY", !o.flipY); }); });
  document.getElementById("stRotateLeft").addEventListener("click", function () { withActive(function (o) { o.set("angle", (o.angle || 0) - 15); }); });
  document.getElementById("stRotateRight").addEventListener("click", function () { withActive(function (o) { o.set("angle", (o.angle || 0) + 15); }); });
  document.getElementById("stCenterObj").addEventListener("click", function () { withActive(function (o) { o.set({ left: docW / 2, top: docH / 2 }); }); });

  document.getElementById("stDuplicateObj").addEventListener("click", function () {
    const obj = canvas.getActiveObject();
    if (!obj) return;
    obj.clone(function (cloned) {
      cloned.set({ left: (obj.left || 0) + 30, top: (obj.top || 0) + 30, bhName: (obj.bhName || "Layer") + " Copy" });
      canvas.add(cloned);
      canvas.setActiveObject(cloned);
      canvas.requestRenderAll();
      saveState();
      refreshLayers();
    }, ["bhName", "bhRole", "bhLocked"]);
  });

  const opacityEl = document.getElementById("stPropOpacity");
  opacityEl.addEventListener("input", function () {
    const o = canvas.getActiveObject();
    if (!o) return;
    o.set("opacity", Number(opacityEl.value));
    document.getElementById("stValOpacity").textContent = Math.round(Number(opacityEl.value) * 100) + "%";
    canvas.requestRenderAll();
  });
  opacityEl.addEventListener("change", saveState);

  document.getElementById("stPropFill").addEventListener("input", function (e) {
    const o = canvas.getActiveObject();
    if (!o) return;
    o.set("fill", e.target.value);
    canvas.requestRenderAll();
  });
  document.getElementById("stPropFill").addEventListener("change", saveState);

  document.getElementById("stPropFont").addEventListener("change", function (e) {
    withActive(function (o) { o.set("fontFamily", e.target.value); });
  });

  const fontSizeEl = document.getElementById("stPropFontSize");
  fontSizeEl.addEventListener("input", function () {
    const o = canvas.getActiveObject();
    if (!o) return;
    o.set("fontSize", Number(fontSizeEl.value));
    document.getElementById("stValFontSize").textContent = fontSizeEl.value + "px";
    canvas.requestRenderAll();
  });
  fontSizeEl.addEventListener("change", saveState);

  document.getElementById("stTextBold").addEventListener("click", function () {
    withActive(function (o) { o.set("fontWeight", o.fontWeight === "700" || o.fontWeight === "bold" ? "400" : "700"); });
  });
  document.getElementById("stTextItalic").addEventListener("click", function () {
    withActive(function (o) { o.set("fontStyle", o.fontStyle === "italic" ? "normal" : "italic"); });
  });
  document.getElementById("stAlignLeft").addEventListener("click", function () { withActive(function (o) { o.set("textAlign", "left"); }); });
  document.getElementById("stAlignCenter").addEventListener("click", function () { withActive(function (o) { o.set("textAlign", "center"); }); });
  document.getElementById("stAlignRight").addEventListener("click", function () { withActive(function (o) { o.set("textAlign", "right"); }); });
  document.getElementById("stTextGlow").addEventListener("click", function () {
    withActive(function (o) {
      if (o.shadow) {
        o.set("shadow", null);
      } else {
        o.set("shadow", new fabric.Shadow({ color: "#00d2ff", blur: 24, offsetX: 0, offsetY: 0 }));
      }
    });
  });

  document.getElementById("stPropLock").addEventListener("click", function () {
    withActive(function (o) { setObjectLocked(o, !o.bhLocked); });
  });

  document.getElementById("stPropDelete").addEventListener("click", function () {
    const o = canvas.getActiveObject();
    if (!o) return;
    canvas.remove(o);
    canvas.requestRenderAll();
    saveState();
    refreshLayers();
    syncPropertiesUI();
  });

  /* AI Tools (Honest Setup Check — No Fake Output) */
  if (STUDIO_CONFIG.aiProxyUrl) {
    const stBox = document.getElementById("stAiStatusBox");
    stBox.classList.add("connected");
    stBox.innerHTML = "<strong>Backend API Connected: YES</strong><p>Secure backend proxy active hai.</p>";
  }

  document.getElementById("stAiRunBtn").addEventListener("click", async function () {
    const tool = document.getElementById("stAiToolSelect").value;
    const prompt = (document.getElementById("stAiPrompt").value || "").trim();
    const out = document.getElementById("stAiOutput");

    if (!STUDIO_CONFIG.aiProxyUrl) {
      out.innerHTML = '<div style="padding:10px;border-radius:10px;border:1px solid rgba(251,146,60,0.45);background:rgba(251,146,60,0.08);color:#fed7aa;">API abhi configure nahi hai. Free Cloudflare Worker banakar uska HTTPS URL <code>studio.js</code> ke <code>STUDIO_CONFIG.aiProxyUrl</code> mein paste karein — ismein koi fake AI demo nahi chalaya jaata.</div>';
      return;
    }

    out.textContent = "Processing via secure backend...";
    try {
      const payload = { tool: tool, prompt: prompt };
      const img = getActiveImage();
      if (img) payload.imageDataUrl = img.toDataURL({ format: "png" });

      const res = await fetch(STUDIO_CONFIG.aiProxyUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "API error");
      if (data.imageUrl) {
        loadOnlineImage(data.imageUrl, false);
        out.textContent = "AI output canvas par add ho gaya!";
      } else {
        out.textContent = data.message || "Request complete.";
      }
    } catch (err) {
      out.textContent = "AI Error: " + err.message;
    }
  });

  /* Canvas Events */
  canvas.on("selection:created", function () { syncPropertiesUI(); refreshLayers(); });
  canvas.on("selection:updated", function () { syncPropertiesUI(); refreshLayers(); });
  canvas.on("selection:cleared", function () { syncPropertiesUI(); refreshLayers(); });
  canvas.on("object:modified", function () { saveState(); syncPropertiesUI(); refreshLayers(); });

  window.addEventListener("resize", function () {
    syncMobileRightPanels();
    if (!editorEl.hidden) fitCanvas();
  });

  /* Init */
  renderDashTemplates("all");
  renderSideTemplates();
  syncMobileRightPanels();

  if (STUDIO_CONFIG.onlineTemplatesUrl) {
    loadOnlineTemplateFeed(STUDIO_CONFIG.onlineTemplatesUrl);
  }
})();
