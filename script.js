const wishView = document.querySelector("#wishView");
const wishButton = document.querySelector("#wishButton");
const openButton = document.querySelector("#openButton");
const envelope = document.querySelector("#envelope");
const intro = document.querySelector("#intro");
const letterView = document.querySelector("#letterView");
const surpriseView = document.querySelector("#surpriseView");
const confetti = document.querySelector("#confetti");
const ribbonField = document.querySelector("#ribbonField");
const nextPhotoButton = document.querySelector("#nextPhotoButton");
const memoryView = document.querySelector("#memoryView");
const flowerBurst = document.querySelector("#flowerBurst");
const nextButton = document.querySelector("#nextButton");
const memoryIntroEl = document.getElementById("memoryIntro");
const memoryLayoutEl = document.getElementById("memoryLayout");

// =========================================
// ชุดรูปภาพและข้อความในหน้า Memory (เพิ่มรูปที่ 3, 4... ต่อท้ายในนี้ได้เลย)
// =========================================
const memories = [
  {
    image: "assets/images/aom1.jpg",
    title: "เพราะว่าออมเป็นคนเก่ง",
    paragraphs: [
      "ออมเป็นคนที่มีความสามารถและเป็นเก่งคนนึงที่เปาเคยได้รู้จัก <br>ออมอย่าคิดว่าตัวเองไม่เก่ง ไม่ว่าเรื่องอะไรที่เกิดขึ้นออมจะผ่านมันไปได้เสมอ"
    ]
  },
  {
    image: "assets/images/aom2.jpg",
    title: "เพราะว่าออมเป็นคนที่สมควรถูกรัก",
    paragraphs: [
      "คนรอบข้างออมเป็นรักออม และออมอย่าลืมรักตัวเองด้วยนะ"
    ]
  },
  {
    image: "assets/images/aom3.jpg",
    title: "เพราะว่าออมเป็นคนสวย",
    paragraphs: [
      "ออมอย่าคิดว่าตัวเองไม่สวยเลยนะะ !!"
    ]
  },
  {
    image: "assets/images/aom4.jpg",
    title: "เพราะว่าออมเป็นน่ารัก",
    paragraphs: [
      "ออมก็เป็นคนน่ารักคนนึงเหมือนกัน :)"
    ]
  },
  {
    image: "assets/images/aom5.jpg",
    title: "เพราะว่าออมเป็นคนเกรียน",
    paragraphs: [
      "ฉันล้อเล่นนะ ฉันรักคุณได้โปรดอยู่กับเราไปนานๆ T-T"
    ]
  }
];

const openSound = new Audio("assets/sounds/open.mp3");
openSound.preload = "auto";
openSound.volume = 0.3;

const bgMusic = new Audio("assets/sounds/sound.mp3");
bgMusic.preload = "auto";
bgMusic.loop = true;

let bgFadeTimer = null;
let isBgStarted = false;

function startBackgroundMusic(targetVolume = 0.1, duration = 4000) {
  if (isBgStarted) return;
  isBgStarted = true;

  bgMusic.volume = 0;
  bgMusic.play().then(() => {
    const steps = 30;
    const stepTime = duration / steps;
    const volumeStep = targetVolume / steps;

    clearInterval(bgFadeTimer);
    bgFadeTimer = setInterval(() => {
      if (bgMusic.volume + volumeStep >= targetVolume) {
        bgMusic.volume = targetVolume;
        clearInterval(bgFadeTimer);
      } else {
        bgMusic.volume += volumeStep;
      }
    }, stepTime);
  }).catch((err) => {
    isBgStarted = false;
    console.error("ไม่สามารถเล่นเพลงอัตโนมัติได้:", err);
  });
}

/* =========================================
   FLOWER ANIMATION SYSTEM
========================================= */

const flowerImages = [
  "assets/images/flower1.png",
  "assets/images/flower2.png",
  "assets/images/flower3.png",
  "assets/images/flower4.png",
  "assets/images/flower5.png"
];

const sleep = (ms) =>
  new Promise((resolve) => window.setTimeout(resolve, ms));

const randomBetween = (min, max) =>
  min + Math.random() * (max - min);

let loadedFlowerImages = [];

const flowerImagesReady = Promise.all(
  flowerImages.map((src) => {
    return new Promise((resolve) => {
      const image = new Image();
      image.decoding = "async";

      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);

      image.src = src;
    });
  })
).then((results) => {
  loadedFlowerImages = results.filter(Boolean);
  return loadedFlowerImages.length > 0;
});

// คำนวณความโค้งแอนิเมชันให้เหมือน cubic-bezier(0.2, 0.7, 0.25, 1) ใน CSS
function cubicBezierEase(t) {
  const p1x = 0.2, p1y = 0.7, p2x = 0.25, p2y = 1.0;
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;

  let u = t;
  for (let i = 0; i < 4; i += 1) {
    const x = ((ax * u + bx) * u + cx) * u - t;
    const dx = (3 * ax * u + 2 * bx) * u + cx;
    if (Math.abs(dx) < 1e-6) break;
    u -= x / dx;
  }
  u = Math.max(0, Math.min(1, u));
  return ((ay * u + by) * u + cy) * u;
}

if (openButton) {
  openButton.addEventListener("click", async () => {
    if (openButton.disabled) return;
    openButton.disabled = true;

    startBackgroundMusic();

    openSound.currentTime = 0;
    openSound.play().catch((err) => {
      console.error("ไม่สามารถเล่นเสียงได้:", err);
    });

    // Open envelope
    envelope.classList.add("open");

    // Wait for envelope animation
    await sleep(350);

    // Wait for flower images
    const imagesReady = await flowerImagesReady;

    if (!imagesReady || !flowerBurst) {
      intro.hidden = true;
      document.body.classList.add("letter-open");
      letterView.hidden = false;
      return;
    }

    document.body.classList.add("flowers-playing");

    // Prepare flower layer
    flowerBurst.replaceChildren();
    flowerBurst.classList.remove("is-fading");
    flowerBurst.classList.add("is-active");

    // Create flower curtain directly
    const curtainDuration = createFlowerCurtain();

    // Wait until flowers cover the screen
    await sleep(curtainDuration + 150);

    // Keep the full-screen flowers briefly
    await sleep(450);

    // Show birthday letter behind flowers
    intro.hidden = true;
    document.body.classList.add("letter-open");
    showViewWithTransition(letterView, "is-opening");

    // Fade out flowers
    flowerBurst.classList.add("is-fading");

    await sleep(900);

    // Clean up
    flowerBurst.replaceChildren();
    flowerBurst.classList.remove("is-active", "is-fading");
    document.body.classList.remove("flowers-playing");
  });
}

function createFlowerCurtain() {
  if (loadedFlowerImages.length === 0) return 0;

  const screenW = window.innerWidth;
  const screenH = window.innerHeight;
  const isMobile = screenW < 600;

  const scaleFactor = 0.80;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(screenW * scaleFactor);
  canvas.height = Math.round(screenH * scaleFactor);
  canvas.style.cssText = "display: block; width: 100%; height: 100%;";

  const ctx = canvas.getContext("2d");

  const baseSize = isMobile ? 280 : 400;
  const targetCount = isMobile ? 32 : 64;

  const columns = Math.max(2, Math.round(Math.sqrt(targetCount * (screenW / screenH))));
  const rows = Math.max(2, Math.round(targetCount / columns));

  const stepX = screenW / (columns - 1);
  const stepY = screenH / (rows - 1);

  const DEG_TO_RAD = Math.PI / 180;
  const flowers = [];
  let longestAnimation = 0;

  for (let row = 0; row < rows; row += 1) {
    const staggerX = (row % 2 === 0 ? -0.12 : 0.12) * stepX;

    for (let col = 0; col < columns; col += 1) {
      const img = loadedFlowerImages[
        Math.floor(Math.random() * loadedFlowerImages.length)
      ];

      const targetX = col * stepX + staggerX + randomBetween(-0.22, 0.22) * stepX;
      const targetY = row * stepY + randomBetween(-0.22, 0.22) * stepY;

      const imgRatio = (img.naturalWidth || 1) / (img.naturalHeight || 1);
      const drawW = imgRatio >= 1 ? baseSize : baseSize * imgRatio;
      const drawH = imgRatio >= 1 ? baseSize / imgRatio : baseSize;

      const startOffsetY = -targetY - baseSize;
      const delayMs = (
        Math.max(0, targetY / screenH) * 1 +
        randomBetween(0, 0.1)
      ) * 1000;
      const durationMs = randomBetween(2, 2.2) * 1000;

      flowers.push({
        img,
        drawW,
        drawH,
        halfW: -drawW / 2,
        halfH: -drawH / 2,
        startX: targetX + randomBetween(-25, 25),
        endX: targetX + randomBetween(-15, 15),
        startY: targetY + startOffsetY,
        endY: targetY,
        startRot: randomBetween(-18, 18) * DEG_TO_RAD,
        endRot: randomBetween(-30, 30) * DEG_TO_RAD,
        delayMs,
        durationMs
      });

      longestAnimation = Math.max(longestAnimation, delayMs + durationMs);
    }
  }

  for (let i = flowers.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [flowers[i], flowers[j]] = [flowers[j], flowers[i]];
  }

  flowerBurst.replaceChildren(canvas);

  const startTime = performance.now();

  function renderFrame(now) {
    if (!canvas.isConnected) return;

    const elapsed = now - startTime;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let allFinished = true;

    for (let i = 0; i < flowers.length; i += 1) {
      const f = flowers[i];
      if (elapsed < f.delayMs) {
        allFinished = false;
        continue;
      }

      const rawProgress = Math.min(1, (elapsed - f.delayMs) / f.durationMs);
      if (rawProgress < 1) {
        allFinished = false;
      }

      const eased = cubicBezierEase(rawProgress);

      const opacity = rawProgress < 0.15 ? rawProgress / 0.15 : 1;
      const scale = 0.78 + 0.22 * eased;
      const x = f.startX + (f.endX - f.startX) * eased;
      const y = f.startY + (f.endY - f.startY) * eased;
      const rot = f.startRot + (f.endRot - f.startRot) * eased;

      const cos = Math.cos(rot) * scale * scaleFactor;
      const sin = Math.sin(rot) * scale * scaleFactor;

      ctx.globalAlpha = opacity;
      ctx.setTransform(cos, sin, -sin, cos, x * scaleFactor, y * scaleFactor);
      ctx.drawImage(f.img, f.halfW, f.halfH, f.drawW, f.drawH);
    }

    if (!allFinished) {
      requestAnimationFrame(renderFrame);
    }
  }

  requestAnimationFrame(renderFrame);

  return longestAnimation;
}

function showViewWithTransition(viewElement, activeClass) {
  viewElement.hidden = false;
  viewElement.classList.remove(activeClass);

  window.scrollTo({
    top: 0,
    behavior: "auto"
  });

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      viewElement.classList.add(activeClass);
    });
  });
}

// =========================================
// PAGE NAVIGATION
// =========================================

// Show wish view
if (nextButton) {
  nextButton.addEventListener("click", () => {
    letterView.hidden = true;
    wishView.hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Show Birthday Cake
if (wishButton) {
  wishButton.addEventListener("click", () => {
    wishView.hidden = true;
    surpriseView.hidden = false;

    makeConfetti();
    makeRibbons();

    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Move from Cake to Photo and Message
if (nextPhotoButton) {
  nextPhotoButton.addEventListener("click", () => {
    if (nextPhotoButton.disabled) return;
    nextPhotoButton.disabled = true;

    surpriseView.classList.add("is-fading-out");

    window.setTimeout(() => {
      surpriseView.hidden = true;
      surpriseView.classList.remove("is-fading-out");
      confetti.replaceChildren();
      ribbonField.replaceChildren();

      showViewWithTransition(memoryView, "is-visible");
    }, 1000);
  });
}

// Create confetti
function makeConfetti() {
  confetti.replaceChildren();

  const colors = [
    "#873e35",
    "#c49a6c",
    "#e4cda8",
    "#74805b",
    "#b77b68"
  ];

  const frag = document.createDocumentFragment();
  for (let i = 0; i < 64; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";

    piece.style.setProperty("--left", `${Math.random() * 100}%`);
    piece.style.setProperty("--piece-color", colors[i % colors.length]);
    piece.style.setProperty("--piece-width", `${4 + Math.random() * 7}px`);
    piece.style.setProperty("--piece-height", `${8 + Math.random() * 13}px`);
    piece.style.setProperty("--fall-time", `${4 + Math.random() * 4}s`);
    piece.style.setProperty("--drift", `${-150 + Math.random() * 300}px`);
    piece.style.setProperty("--spin", `${360 + Math.random() * 900}deg`);
    piece.style.setProperty("--delay", `${Math.random() * 2.2}s`);

    frag.append(piece);
  }
  confetti.append(frag);
}

// Create ribbons across the whole screen
function makeRibbons() {
  ribbonField.replaceChildren();

  const ribbonColors = [
    ["#873E35", "#E8BBA7"],
    ["#C49A62", "#F4D8A8"],
    ["#71805C", "#D2D9A5"],
    ["#A95F70", "#E8B4C1"],
    ["#C58C82", "#F5E7CD"]
  ];

  const frag = document.createDocumentFragment();
  for (let i = 0; i < 32; i += 1) {
    const ribbon = document.createElement("span");
    const palette =
      ribbonColors[Math.floor(Math.random() * ribbonColors.length)];

    ribbon.className = "ribbon";
    ribbon.style.setProperty("--left", `${Math.random() * 97}%`);
    ribbon.style.setProperty("--ribbon-color", palette[0]);
    ribbon.style.setProperty("--ribbon-highlight", palette[1]);
    ribbon.style.setProperty("--tilt", `${-30 + Math.random() * 60}deg`);
    ribbon.style.setProperty("--spin", `${360 + Math.random() * 360}deg`);
    ribbon.style.setProperty("--drift", `${-100 + Math.random() * 200}px`);
    ribbon.style.setProperty("--duration", `${6 + Math.random() * 3}s`);
    ribbon.style.setProperty("--delay", `${Math.random() * 2}s`);

    frag.append(ribbon);
  }
  ribbonField.append(frag);
}

/* =========================================
   INTERACTIVE BIRTHDAY CAKE SETUP
========================================= */
function initInteractiveCake() {
  const stage = document.getElementById("cake-stage");
  const doily = document.getElementById("lace-doily");
  if (!stage || !doily) return;

  // 1. สร้างกลีบลูกไม้รอบแผ่นรองเค้ก (36 กลีบ)
  const doilyFrag = document.createDocumentFragment();
  const scallopCount = 36;
  for (let i = 0; i < scallopCount; i++) {
    const angle = (i / scallopCount) * Math.PI * 2;
    const x = 163 + Math.cos(angle) * 155;
    const y = 66 + Math.sin(angle) * 59;

    const s = document.createElement("div");
    s.className = "doily-scallop";
    s.style.left = `${x - 11}px`;
    s.style.top = `${y - 7}px`;
    s.style.transform = `rotate(${(angle * 180 / Math.PI) + 90}deg)`;
    doilyFrag.appendChild(s);
  }
  doily.appendChild(doilyFrag);

  // 2. สร้างวิปครีมขอบฐานและมงกุฎสตรอว์เบอร์รีผ่าน DocumentFragment
  const stageFrag = document.createDocumentFragment();

  const shellCount = 21;
  for (let i = 0; i <= shellCount; i++) {
    const angle = (i / shellCount) * Math.PI;
    const x = 230 + Math.cos(angle) * 136;
    const y = 268 + Math.sin(angle) * 55;

    const shell = document.createElement("div");
    shell.className = "cream-shell";
    shell.style.left = `${x}px`;
    shell.style.top = `${y}px`;
    shell.style.zIndex = Math.round(y);
    stageFrag.appendChild(shell);
  }

  const crownItems = [];
  const totalCrown = 14;
  for (let i = 0; i < totalCrown; i++) {
    const angle = (i / totalCrown) * Math.PI * 2 - Math.PI / 2;
    const x = 230 + Math.cos(angle) * 112;
    const y = 184 + Math.sin(angle) * 43;
    crownItems.push({ x, y, isStrawberry: i % 2 === 1 });
  }

  crownItems.sort((a, b) => a.y - b.y).forEach((item) => {
    const el = document.createElement("div");
    el.className = item.isStrawberry ? "top-strawberry" : "top-rosette";
    if (item.isStrawberry) {
      const calyx = document.createElement("div");
      calyx.className = "strawberry-calyx";
      el.appendChild(calyx);
    }
    el.style.left = `${item.x}px`;
    el.style.top = `${item.y}px`;
    el.style.zIndex = item.y > 190 ? 22 : 16;
    stageFrag.appendChild(el);
  });

  const pearls = [
    { x: 146, y: 172 }, { x: 312, y: 172 }, { x: 158, y: 202 },
    { x: 300, y: 202 }, { x: 228, y: 214 }, { x: 188, y: 150 },
    { x: 270, y: 150 }
  ];
  pearls.forEach((p) => {
    const dot = document.createElement("div");
    dot.className = "sugar-pearl";
    dot.style.left = `${p.x}px`;
    dot.style.top = `${p.y}px`;
    stageFrag.appendChild(dot);
  });

  const golds = [
    { x: 152, y: 188, rot: 22 },
    { x: 304, y: 186, rot: -26 },
    { x: 198, y: 211, rot: 38 },
    { x: 258, y: 210, rot: -18 }
  ];
  golds.forEach((g) => {
    const flake = document.createElement("div");
    flake.className = "gold-flake";
    flake.style.left = `${g.x}px`;
    flake.style.top = `${g.y}px`;
    flake.style.transform = `rotate(${g.rot}deg)`;
    stageFrag.appendChild(flake);
  });

  stage.appendChild(stageFrag);

  // 3. กลไกเป่าเทียน: กดแล้วดับพร้อมกันทันทีและดับไปเลย (ไม่จุดใหม่)
  const candles = Array.from(stage.querySelectorAll(".candle"));
  let isOut = false;

  function blowCandles() {
    if (isOut) return;
    isOut = true;

    candles.forEach((candle) => {
      candle.classList.remove("breeze");
      candle.classList.add("extinguished");

      candle.classList.remove("smoking");
      void candle.offsetWidth;
      candle.classList.add("smoking");
    });

    stage.style.setProperty("--lit", "0");
    stage.style.cursor = "default";
    stage.removeAttribute("role");
    stage.removeAttribute("tabindex");
    surpriseView?.classList.add("candles-out");
  }

  stage.addEventListener("click", blowCandles);
  stage.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      blowCandles();
    }
  });
}

initInteractiveCake();

/* =========================================
   MEMORY GALLERY SEQUENCE & CLICK CYCLING
========================================= */

const preloadedMemoryImages = new Map();
let memoryIntroTimer = null;
let memorySwapTimer = null;
let memorySwitchTimer = null;
let currentMemoryIndex = 0;
let isMemorySwitching = false;

function preloadMemoryImage(src) {
  if (!src) return null;
  if (preloadedMemoryImages.has(src)) {
    return preloadedMemoryImages.get(src);
  }
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  preloadedMemoryImages.set(src, img);
  return img;
}

function renderMemorySlide(index) {
  const slide = memories[index];
  if (!slide || !memoryLayoutEl) return;

  const photoEl = memoryLayoutEl.querySelector(".memory-photo");
  const textEl = memoryLayoutEl.querySelector(".memory-text");

  if (photoEl) {
    photoEl.src = slide.image;
    photoEl.alt = slide.title || `ความทรงจำที่ ${index + 1}`;
  }

  if (textEl) {
    const headingHTML = slide.title ? `<h2>${slide.title}</h2>` : "";
    const paragraphsHTML = (slide.paragraphs || [])
      .map((line) => `<p>${line}</p>`)
      .join("");
    textEl.innerHTML = headingHTML + paragraphsHTML;
  }
}

function goToMemorySlide(targetIndex) {
  if (
    isMemorySwitching ||
    targetIndex < 0 ||
    targetIndex >= memories.length ||
    targetIndex === currentMemoryIndex
  ) {
    return;
  }

  isMemorySwitching = true;
  currentMemoryIndex = targetIndex;

  // เฟดชุดปัจจุบันออก
  memoryLayoutEl.classList.remove("is-showing");

  memorySwitchTimer = setTimeout(() => {
    const nextSlide = memories[currentMemoryIndex];
    const preload = preloadMemoryImage(nextSlide.image);

    const showNextSlide = () => {
      renderMemorySlide(currentMemoryIndex);

      if (memories[currentMemoryIndex + 1]) {
        preloadMemoryImage(memories[currentMemoryIndex + 1].image);
      }
      if (memories[currentMemoryIndex - 1]) {
        preloadMemoryImage(memories[currentMemoryIndex - 1].image);
      }

      requestAnimationFrame(() => {
        memoryLayoutEl.classList.add("is-showing");
        isMemorySwitching = false;
      });
    };

    if (!preload || preload.complete) {
      showNextSlide();
    } else {
      preload.onload = showNextSlide;
      preload.onerror = showNextSlide;
    }
  }, 900);
}

function startMemorySequence() {
  if (!memoryIntroEl || !memoryLayoutEl) return;

  clearTimeout(memoryIntroTimer);
  clearTimeout(memorySwapTimer);
  clearTimeout(memorySwitchTimer);

  currentMemoryIndex = 0;
  isMemorySwitching = false;
  renderMemorySlide(0);

  if (memories[1]) {
    preloadMemoryImage(memories[1].image);
  }

  // รีเซ็ตสถานะเริ่มต้นให้แสดงข้อความตรงกลางก่อน
  memoryIntroEl.hidden = false;
  memoryIntroEl.classList.remove("is-fading-out");
  memoryLayoutEl.hidden = true;
  memoryLayoutEl.classList.remove("is-showing");

  requestAnimationFrame(() => {
    memoryIntroEl.classList.add("is-showing");
  });

  // ครบ 5 วินาที -> ค่อยๆ ซ่อนข้อความตรงกลาง แล้วเปิดรูปกับข้อความชุดแรก
  memoryIntroTimer = setTimeout(() => {
    memoryIntroEl.classList.remove("is-showing");
    memoryIntroEl.classList.add("is-fading-out");

    memorySwapTimer = setTimeout(() => {
      memoryIntroEl.hidden = true;
      memoryLayoutEl.hidden = false;

      requestAnimationFrame(() => {
        memoryLayoutEl.classList.add("is-showing");
      });
    }, 850);
  }, 3000);
}

// แตะ/คลิกฝั่งซ้ายของจอ = ย้อนกลับ 1 ชุด | แตะ/คลิกฝั่งขวาของจอ = ไปข้างหน้า 1 ชุด
if (memoryView) {
  memoryView.addEventListener("click", (e) => {
    if (!memoryLayoutEl || memoryLayoutEl.hidden || isMemorySwitching) return;

    const isLeftSide = e.clientX < window.innerWidth / 2;
    if (isLeftSide) {
      goToMemorySlide(currentMemoryIndex - 1);
    } else {
      goToMemorySlide(currentMemoryIndex + 1);
    }
  });

  memoryView.addEventListener("mousemove", (e) => {
    if (!memoryLayoutEl || memoryLayoutEl.hidden || isMemorySwitching) {
      memoryView.style.cursor = "default";
      return;
    }

    const isLeftSide = e.clientX < window.innerWidth / 2;
    const canMove = isLeftSide
      ? currentMemoryIndex > 0
      : currentMemoryIndex < memories.length - 1;

    memoryView.style.cursor = canMove ? "pointer" : "default";
  });

  const observer = new MutationObserver(() => {
    if (!memoryView.hidden) {
      startMemorySequence();
    } else {
      clearTimeout(memoryIntroTimer);
      clearTimeout(memorySwapTimer);
      clearTimeout(memorySwitchTimer);
    }
  });

  observer.observe(memoryView, {
    attributes: true,
    attributeFilter: ["hidden"]
  });
}
