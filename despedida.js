const MAX_ANIMATED = 2;
const SCORE = { src: "/despedida-trilha.mp3", volume: 0.38 };
const FIREWORK_SFX = {
  rise: "/fogos-subida.mp3",
  boom: "/fogos-explosao.mp3",
  riseVolume: 0.55,
  boomVolume: 0.72,
};
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const localHost = location.port === "8080" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
const apiOrigin = localHost ? "https://sticker.catevil.com" : "";

const slides = [...document.querySelectorAll(".slide")];
const particles = document.getElementById("particles");
const scoreEl = document.getElementById("score");
const soundUnlock = document.getElementById("sound-unlock");
const shareBtn = document.getElementById("share");
const shareStatus = document.getElementById("share-status");
const startBtn = document.getElementById("start-show");

const OPEN_SPOTS = [
  { x: 12, y: 18, s: 64 }, { x: 86, y: 16, s: 58 }, { x: 10, y: 78, s: 54 },
  { x: 88, y: 76, s: 62 }, { x: 22, y: 48, s: 42 }, { x: 78, y: 46, s: 46 },
];

const OPEN_SPOTS_MOBILE = [
  { x: 14, y: 12, s: 48 }, { x: 86, y: 12, s: 48 },
  { x: 14, y: 86, s: 46 }, { x: 86, y: 86, s: 46 },
];

const JOURNEY_SPOTS = [
  { x: 14, y: 22, s: 92 }, { x: 82, y: 18, s: 78 }, { x: 8, y: 58, s: 70 },
  { x: 90, y: 52, s: 96 }, { x: 22, y: 74, s: 64 }, { x: 74, y: 76, s: 84 },
  { x: 38, y: 14, s: 58 }, { x: 62, y: 78, s: 68 }, { x: 48, y: 12, s: 52 },
  { x: 18, y: 40, s: 60 },
];

const JOURNEY_SPOTS_MOBILE = [
  { x: 16, y: 12, s: 56 }, { x: 50, y: 9, s: 48 }, { x: 84, y: 14, s: 58 },
  { x: 12, y: 26, s: 46 }, { x: 88, y: 28, s: 48 },
  { x: 14, y: 74, s: 54 }, { x: 36, y: 80, s: 48 }, { x: 62, y: 78, s: 52 },
  { x: 86, y: 74, s: 56 }, { x: 50, y: 84, s: 44 },
];

const FLOAT_SPOTS = [
  { x: 12, y: 18, s: 118, d: 1 }, { x: 78, y: 14, s: 86, d: 0.7 },
  { x: 90, y: 38, s: 132, d: 1 }, { x: 8, y: 46, s: 74, d: 0.55 },
  { x: 24, y: 72, s: 104, d: 0.85 }, { x: 70, y: 76, s: 92, d: 0.8 },
  { x: 48, y: 10, s: 64, d: 0.45 }, { x: 86, y: 68, s: 70, d: 0.5 },
  { x: 16, y: 78, s: 58, d: 0.4 }, { x: 58, y: 80, s: 80, d: 0.65 },
  { x: 34, y: 24, s: 54, d: 0.35 }, { x: 66, y: 28, s: 60, d: 0.4 },
  { x: 6, y: 28, s: 48, d: 0.3 }, { x: 94, y: 22, s: 52, d: 0.32 },
  { x: 40, y: 80, s: 50, d: 0.28 }, { x: 76, y: 50, s: 46, d: 0.25 },
  { x: 28, y: 12, s: 72, d: 0.6 }, { x: 62, y: 12, s: 68, d: 0.55 },
  { x: 4, y: 62, s: 64, d: 0.5 }, { x: 96, y: 58, s: 70, d: 0.55 },
  { x: 32, y: 88, s: 60, d: 0.42 }, { x: 68, y: 88, s: 58, d: 0.4 },
  { x: 20, y: 34, s: 44, d: 0.22 }, { x: 80, y: 32, s: 42, d: 0.2 },
  { x: 44, y: 70, s: 40, d: 0.18 }, { x: 54, y: 22, s: 38, d: 0.16 },
];

const FLOAT_SPOTS_MOBILE = [
  { x: 14, y: 12, s: 70, d: 1 }, { x: 50, y: 8, s: 54, d: 0.55 }, { x: 86, y: 13, s: 74, d: 1 },
  { x: 10, y: 26, s: 50, d: 0.45 }, { x: 90, y: 27, s: 52, d: 0.5 },
  { x: 16, y: 72, s: 68, d: 0.9 }, { x: 40, y: 78, s: 56, d: 0.7 }, { x: 64, y: 74, s: 62, d: 0.8 },
  { x: 86, y: 72, s: 66, d: 0.85 }, { x: 28, y: 84, s: 46, d: 0.35 }, { x: 74, y: 84, s: 48, d: 0.35 },
  { x: 52, y: 86, s: 42, d: 0.28 }, { x: 8, y: 40, s: 40, d: 0.22 }, { x: 92, y: 42, s: 40, d: 0.22 },
  { x: 30, y: 18, s: 38, d: 0.2 }, { x: 70, y: 18, s: 38, d: 0.2 },
];

function isMobile() { return innerWidth < 800; }

const state = {
  index: 0,
  paused: false,
  startedAt: 0,
  elapsed: 0,
  timer: 0,
  items: [],
  stats: null,
  touchX: 0,
  touchY: 0,
  particleTint: "232, 215, 168",
  fireworks: null,
  clickFireworks: null,
  clickBurstTimer: 0,
  finaleTimers: [],
  soundReady: false,
  begun: false,
  donors: [],
};

function api(path) { return `${apiOrigin}${path}`; }
function thumbUrl(item) {
  return `/despedida-amostra/${item.id}.gif`;
}
function formatCount(value, decimals) {
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
function formatBRL(value) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function current() { return slides[state.index]; }
function duration() { return Number(current().dataset.duration) || 4000; }

function updateChrome() {
  document.body.dataset.scene = current().dataset.slide;
  state.particleTint = current().dataset.slide === "finale" ? "232, 215, 168" : "201, 212, 204";
}

function animateCount(slide) {
  slide.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || "";
    if (reduceMotion) {
      el.textContent = `${formatCount(target, decimals)}${suffix}`;
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 700);
      const eased = 1 - (1 - t) ** 3;
      el.textContent = `${formatCount(target * eased, decimals)}${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

function makeThumb(item, className) {
  const img = document.createElement("img");
  if (className) img.className = className;
  img.src = thumbUrl(item);
  img.alt = "";
  img.width = 160;
  img.height = 160;
  img.decoding = "async";
  img.addEventListener("error", () => {
    if (!img.dataset.fallback) {
      img.dataset.fallback = "1";
      img.src = `/despedida-gifs/${item.id}.gif`;
      return;
    }
    img.style.visibility = "hidden";
  });
  return img;
}

function placeSpots(host, items, spots, className) {
  if (!host) return;
  host.replaceChildren();
  items.slice(0, spots.length).forEach((item, index) => {
    const spot = spots[index];
    const img = makeThumb(item, className);
    img.loading = index < 10 ? "eager" : "lazy";
    img.style.left = `${spot.x}%`;
    img.style.top = `${spot.y}%`;
    img.style.width = `${spot.s}px`;
    img.style.height = `${spot.s}px`;
    img.style.transform = "translate(-50%, -50%)";
    if (spot.d != null) {
      img.style.opacity = String(0.4 + spot.d * 0.6);
      img.style.zIndex = String(Math.round(spot.d * 10));
      if (spot.d < 0.35) img.style.filter = "blur(1.1px) drop-shadow(0 10px 16px rgba(0,0,0,.3))";
    }
    if (!reduceMotion) {
      img.style.animation = `drift ${4.6 + (index % 5) * 0.4}s ease-in-out ${index * 0.08}s infinite`;
    }
    host.append(img);
  });
}

function placeOpen(items) {
  placeSpots(document.getElementById("open-orbit"), items, isMobile() ? OPEN_SPOTS_MOBILE : OPEN_SPOTS);
}
function placeJourney(items) {
  placeSpots(document.getElementById("orbit"), items, isMobile() ? JOURNEY_SPOTS_MOBILE : JOURNEY_SPOTS);
}
function placeFloat(items) {
  placeSpots(document.getElementById("float-field"), items, isMobile() ? FLOAT_SPOTS_MOBILE : FLOAT_SPOTS, "float-sticker");
}
function placeHero(item) {
  const host = document.getElementById("hero-sticker");
  host.replaceChildren();
  if (item) host.append(makeThumb(item));
}

function sparkline(values, peakIndex) {
  const w = 320;
  const h = 72;
  const max = Math.max(...values, 1);
  const pts = values.map((value, index) => {
    const x = (index / Math.max(values.length - 1, 1)) * w;
    const y = h - 6 - (value / max) * (h - 14);
    return [x, y];
  });
  const line = pts.map((pt) => pt.join(",")).join(" ");
  const area = `0,${h} ${line} ${w},${h}`;
  const peak = pts[peakIndex] || pts[0];
  return `<svg viewBox="0 0 ${w} ${h}"><polygon class="area" points="${area}"></polygon><polyline points="${line}"></polyline><circle cx="${peak[0]}" cy="${peak[1]}" r="3.2" fill="#e8d7a8"></circle></svg>`;
}

function bars(values, peakIndex) {
  const w = 320;
  const h = 72;
  const max = Math.max(...values, 1);
  const gap = 2;
  const bw = (w - gap * (values.length - 1)) / values.length;
  const rects = values.map((value, index) => {
    const bh = Math.max(2, (value / max) * (h - 8));
    const x = index * (bw + gap);
    const y = h - bh;
    return `<rect class="${index === peakIndex ? "is-peak" : ""}" x="${x}" y="${y}" width="${bw}" height="${bh}"></rect>`;
  }).join("");
  return `<svg viewBox="0 0 ${w} ${h}">${rects}</svg>`;
}

function renderCharts() {
  if (!state.stats) return;
  const days = state.stats.days || [];
  const hours = state.stats.hours || [];
  const peakDay = days.findIndex((day) => day.date === "2026-11-26");
  const peakHour = hours.findIndex((hour) => hour.slot === "2026-12-25T00:00:00Z");
  const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
  set("chart-uniques", sparkline(days.map((day) => day.uniques), peakDay));
  set("chart-requests", bars(days.map((day) => day.requests), peakDay));
  set("chart-views", sparkline(days.map((day) => day.pageViews), peakDay));
  set("chart-peak", sparkline(days.map((day) => day.uniques), peakDay));
  set("chart-hours", bars(hours.map((hour) => hour.uniques), peakHour));
}

function buildFestive() {
  const host = document.getElementById("festive");
  host.replaceChildren();
  for (let i = 0; i < 18; i += 1) {
    const dot = document.createElement("i");
    dot.style.left = `${6 + (i * 5.2) % 90}%`;
    dot.style.background = i % 3 === 0 ? "#22c55e" : "#e8d7a8";
    dot.style.animationDuration = `${7 + (i % 5)}s`;
    dot.style.animationDelay = `${(i % 6) * 0.4}s`;
    host.append(dot);
  }
}

function fireworksCtor() {
  return window.Fireworks?.Fireworks || window.Fireworks?.default || window.Fireworks;
}

function ensureClickFireworks() {
  const host = document.getElementById("click-fogos");
  const Ctor = fireworksCtor();
  if (!host || !Ctor || reduceMotion) return null;
  if (!state.clickFireworks) {
    state.clickFireworks = new Ctor(host, {
      hue: { min: 88, max: 150 },
      rocketsPoint: { min: 28, max: 72 },
      intensity: 8,
      explosion: 5.5,
      particles: 42,
      traceSpeed: 17,
      traceLength: 3,
      opacity: 0.52,
      gravity: 1.1,
      friction: 0.96,
      decay: { min: 0.012, max: 0.022 },
      lineWidth: { explosion: { min: 2, max: 4 }, trace: { min: 1.5, max: 3 } },
      delay: { min: 999, max: 999 },
      brightness: { min: 58, max: 84 },
      mouse: { click: false, move: false, max: 1 },
      sound: { enabled: false },
    });
  }
  return state.clickFireworks;
}

function createClip(src, volume) {
  const audio = new Audio(src);
  audio.preload = "auto";
  audio.volume = volume;
  return audio;
}

function playClip(audio) {
  if (!audio) return;
  try {
    audio.currentTime = 0;
  } catch {
    /* ignore seek before metadata */
  }
  audio.play().catch(() => {});
}

function playFireworkSounds(fw, shotTrace) {
  const rise = createClip(FIREWORK_SFX.rise, FIREWORK_SFX.riseVolume);
  const boom = createClip(FIREWORK_SFX.boom, FIREWORK_SFX.boomVolume);
  playClip(rise);
  const started = performance.now();
  let boomed = false;
  const watch = () => {
    const traces = fw.traces || [];
    const exploded = shotTrace ? !traces.includes(shotTrace) : false;
    if (!boomed && (exploded || performance.now() - started > 2200)) {
      boomed = true;
      rise.pause();
      playClip(boom);
      return;
    }
    if (!boomed) requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
}

function burstClick(clientX, clientY) {
  const fw = ensureClickFireworks();
  const host = document.getElementById("click-fogos");
  if (!fw || !host || !fw.mouse) return;
  const rect = host.getBoundingClientRect();
  fw.mouse.x = clientX - rect.left;
  fw.mouse.y = clientY - rect.top;
  fw.mouse.active = true;
  const knownTraces = new Set(fw.traces || []);
  fw.launch(1);
  const shotTrace = (fw.traces || []).find((trace) => !knownTraces.has(trace)) || null;
  playFireworkSounds(fw, shotTrace);
  window.clearTimeout(state.clickBurstTimer);
  state.clickBurstTimer = window.setTimeout(() => {
    if (state.clickFireworks?.mouse) state.clickFireworks.mouse.active = false;
  }, 150);
  window.setTimeout(() => state.clickFireworks?.waitStop(), 1200);
}

function startFireworks() {
  const host = document.getElementById("fogos");
  const Ctor = fireworksCtor();
  if (!host || !Ctor || reduceMotion) return;
  if (!state.fireworks) {
    state.fireworks = new Ctor(host, {
      hue: { min: 95, max: 145 },
      rocketsPoint: { min: 20, max: 80 },
      intensity: 22,
      explosion: 6,
      particles: 42,
      traceSpeed: 8,
      delay: { min: 18, max: 36 },
      brightness: { min: 55, max: 82 },
      mouse: { click: false, move: false, max: 1 },
      sound: { enabled: false },
    });
  }
  state.fireworks.start();
  state.fireworks.launch(4);
  window.setTimeout(() => state.fireworks?.launch(3), 700);
  window.setTimeout(() => state.fireworks?.launch(3), 1500);
  window.setTimeout(() => state.fireworks?.waitStop(), 4200);
}

function stopFireworks() {
  state.fireworks?.stop(false);
}

function clearFinaleTimers() {
  state.finaleTimers.forEach((id) => window.clearTimeout(id));
  state.finaleTimers = [];
}

function showFinaleEnd() {
  const slide = document.querySelector(".slide-finale");
  slide.classList.add("is-ready");
  document.getElementById("year-last").textContent = "7";
}

function runFinale() {
  const slide = document.querySelector(".slide-finale");
  const last = document.getElementById("year-last");
  clearFinaleTimers();
  slide.classList.remove("is-ready");
  last.textContent = "6";
  last.classList.remove("is-out", "is-in");
  if (reduceMotion) {
    showFinaleEnd();
    return;
  }
  state.finaleTimers.push(window.setTimeout(() => {
    last.classList.add("is-out");
  }, 1400));
  state.finaleTimers.push(window.setTimeout(() => {
    last.textContent = "7";
    last.classList.remove("is-out");
    last.classList.add("is-in");
    startFireworks();
  }, 1900));
  state.finaleTimers.push(window.setTimeout(() => {
    slide.classList.add("is-ready");
  }, 3400));
}

function go(index) {
  const nextIndex = Math.max(0, Math.min(slides.length - 1, index));
  if (nextIndex === state.index) return;
  const prev = current();
  prev.classList.remove("is-active");
  prev.classList.add("is-leaving");
  window.setTimeout(() => prev.classList.remove("is-leaving"), 420);
  if (prev.dataset.slide === "finale") {
    clearFinaleTimers();
    stopFireworks();
  }
  state.index = nextIndex;
  current().classList.add("is-active");
  updateChrome();
  animateCount(current());
  restartClock();
  if (current().dataset.slide === "finale") runFinale();
}

function next() {
  if (state.index >= slides.length - 1) {
    showFinaleEnd();
    return;
  }
  go(state.index + 1);
}
function prev() { go(state.index - 1); }

function restartClock() {
  state.startedAt = performance.now();
  state.elapsed = 0;
}

function tick(now) {
  if (!state.begun) {
    state.timer = requestAnimationFrame(tick);
    return;
  }
  if (!state.paused && state.index < slides.length - 1) {
    const spent = state.elapsed + (now - state.startedAt);
    if (spent >= duration()) next();
  } else if (!state.paused && state.index === slides.length - 1) {
    const spent = state.elapsed + (now - state.startedAt);
    if (spent >= duration()) showFinaleEnd();
  }
  state.timer = requestAnimationFrame(tick);
}

function beginShow(advance) {
  if (!state.begun) {
    state.begun = true;
    if (startBtn) startBtn.hidden = true;
    unlockScore();
    restartClock();
  }
  if (advance) next();
}

function setPaused(paused) {
  if (paused === state.paused) return;
  if (paused) state.elapsed += performance.now() - state.startedAt;
  else state.startedAt = performance.now();
  state.paused = paused;
  if (state.soundReady) {
    if (paused) scoreEl.pause();
    else scoreEl.play().catch(() => {});
  }
}

function startParticles() {
  if (!particles || reduceMotion) return;
  const ctx = particles.getContext("2d");
  const dots = Array.from({ length: 46 }, () => ({
    x: Math.random(), y: Math.random(), r: 0.5 + Math.random() * 1.4, s: 0.0001 + Math.random() * 0.00028,
  }));
  const resize = () => { particles.width = innerWidth; particles.height = innerHeight; };
  resize();
  addEventListener("resize", resize);
  const draw = () => {
    ctx.clearRect(0, 0, particles.width, particles.height);
    ctx.fillStyle = `rgba(${state.particleTint}, 0.42)`;
    dots.forEach((dot) => {
      dot.y -= dot.s;
      if (dot.y < -0.02) dot.y = 1.02;
      ctx.beginPath();
      ctx.arc(dot.x * particles.width, dot.y * particles.height, dot.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  };
  draw();
}

async function readSnapshot() {
  const snap = await fetch("/despedida-acervo.json");
  const data = await snap.json();
  return { items: data.items || [], total: data.total };
}

async function loadCatalog() {
  try { return await readSnapshot(); } catch (_) {}
  try {
    const res = await fetch(api("/api/acervo?limit=32&sort=downloads&offset=0"));
    if (res.ok) return await res.json();
  } catch (_) {}
  return { items: [], total: 0 };
}

async function loadStats() {
  const res = await fetch("/despedida-stats.json");
  if (!res.ok) return null;
  return res.json();
}

async function loadDonors() {
  try {
    const snap = await fetch("/despedida-doadores.json");
    if (snap.ok) {
      const data = await snap.json();
      if (Array.isArray(data.items) && data.items.length) return data.items;
    }
  } catch (_) {}
  return [];
}

function donorPhoto(item) {
  return item.photo || item.avatar || item.photoUrl || item.image || "";
}

function renderDonors(items) {
  const host = document.getElementById("donor-row");
  const note = document.getElementById("donor-note");
  if (!host || !note) return;
  host.replaceChildren();
  const list = (items || []).slice(0, 8);
  if (!list.length) {
    note.textContent = "Obrigado a cada pessoa que apoiou o Estúdio de Figurinhas.";
    return;
  }
  note.textContent = "Zod 666 é o maior doador de todo o projeto. Obrigado, de coração, a cada um que ajudou o Estúdio a continuar.";
  list.forEach((item) => {
    const name = item.donorName || "Anônimo";
    const figure = document.createElement("figure");
    figure.className = item.top ? "donor is-top" : "donor";
    if (item.top) {
      const rank = document.createElement("span");
      rank.className = "donor-rank";
      rank.textContent = "Maior doador";
      figure.append(rank);
    }
    const avatar = document.createElement("span");
    avatar.className = "donor-avatar";
    const photo = donorPhoto(item);
    const initial = name === "Anônimo" ? "♥" : (name.trim().charAt(0) || "A").toUpperCase();
    if (photo) {
      const img = document.createElement("img");
      img.src = photo;
      img.alt = "";
      img.addEventListener("error", () => {
        img.remove();
        avatar.textContent = initial;
      });
      avatar.append(img);
    } else {
      avatar.textContent = initial;
    }
    const caption = document.createElement("figcaption");
    const strong = document.createElement("strong");
    strong.textContent = name;
    const amount = document.createElement("span");
    amount.textContent = item.stickers
      ? `${formatBRL(item.amount)} · ${item.stickers} figurinhas`
      : formatBRL(item.amount);
    caption.append(strong, amount);
    if (item.message) {
      const msg = document.createElement("span");
      msg.className = "donor-msg";
      msg.textContent = `“${item.message}”`;
      caption.append(msg);
    }
    figure.append(avatar, caption);
    host.append(figure);
  });
}

function prepareScore() {
  if (!SCORE.src) return;
  scoreEl.src = SCORE.src;
  scoreEl.volume = SCORE.volume;
}

async function unlockScore() {
  if (!SCORE.src) return;
  try {
    await scoreEl.play();
    state.soundReady = true;
    soundUnlock.hidden = true;
  } catch (_) {}
}

async function shareIconFile() {
  const image = new Image();
  image.src = "/icon.svg";
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0, 512, 512);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return null;
  return new File([blob], "sticker.png", { type: "image/png" });
}

async function shareShow() {
  const url = location.href.split("#")[0];
  const payload = {
    title: "Retrospectiva do Sticker",
    text: "Retrospectiva do Sticker. Obrigado por fazer parte dessa história.",
    url,
  };
  try {
    if (navigator.share) {
      let file = null;
      try { file = await shareIconFile(); } catch (_) {}
      const attempts = [];
      if (file && navigator.canShare?.({ files: [file] })) {
        attempts.push({ ...payload, files: [file] });
        attempts.push({ title: payload.title, text: payload.text, files: [file] });
      }
      attempts.push(payload);
      let shared = false;
      for (const attempt of attempts) {
        try {
          await navigator.share(attempt);
          shared = true;
          break;
        } catch (error) {
          if (error && error.name === "AbortError") return;
        }
      }
      if (shared) {
        shareStatus.hidden = false;
        shareStatus.textContent = "Obrigado por compartilhar essa lembrança.";
        return;
      }
    }
  } catch (error) {
    if (error && error.name === "AbortError") return;
  }
  try {
    await navigator.clipboard.writeText(`${payload.title}. ${payload.text} ${url}`);
    shareStatus.hidden = false;
    shareStatus.textContent = "Link copiado. Obrigado por compartilhar essa lembrança.";
  } catch (_) {
    shareStatus.hidden = false;
    shareStatus.textContent = url;
  }
}

function isInteractive(target) {
  return Boolean(target.closest("button, a, input, textarea, select, audio"));
}

async function boot() {
  updateChrome();
  startParticles();
  buildFestive();
  prepareScore();
  soundUnlock.addEventListener("click", (event) => {
    event.stopPropagation();
    unlockScore();
  });
  shareBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    shareShow();
  });
  startBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    burstClick(event.clientX, event.clientY);
    beginShow(false);
  });

  addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      if (!state.begun) beginShow(true);
      else next();
    }
    if (event.key === "ArrowLeft") prev();
    if (event.key === " ") {
      event.preventDefault();
      setPaused(!state.paused);
    }
  });

  const stage = document.getElementById("stage");
  stage.addEventListener("pointerdown", (event) => {
    state.touchX = event.clientX;
    state.touchY = event.clientY;
  });
  stage.addEventListener("pointerup", (event) => {
    if (isInteractive(event.target)) return;
    const dx = event.clientX - state.touchX;
    const dy = event.clientY - state.touchY;
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      burstClick(event.clientX, event.clientY);
      if (!state.begun) beginShow(false);
    }
  });

  try {
    const [catalog, stats, donors] = await Promise.all([loadCatalog(), loadStats(), loadDonors()]);
    state.items = catalog.items || [];
    state.stats = stats;
    state.donors = donors;
    renderDonors(state.donors);
    if (catalog.total) {
      document.getElementById("journey-total").textContent = Number(catalog.total).toLocaleString("pt-BR");
    }
    placeOpen(state.items);
    placeJourney(state.items);
    placeFloat(state.items);
    placeHero(state.items[0]);
    renderCharts();
    addEventListener("resize", () => {
      placeOpen(state.items);
      placeJourney(state.items);
      placeFloat(state.items);
      renderDonors(state.donors);
    });
    state.items.slice(0, 26).forEach((item) => { const img = new Image(); img.src = thumbUrl(item); });
  } catch (_) {}

  animateCount(current());
  restartClock();
  state.timer = requestAnimationFrame(tick);
}

// Only static thumbs are shown, so active sticker animations stay at 0, below MAX_ANIMATED.
boot();
