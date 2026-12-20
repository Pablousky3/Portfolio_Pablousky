/*
 * ÍNDICE DE LÓGICA
 * 01 Arranque y marca · 02 Utilidades · 03 Ficha de proyecto
 * 04 Documentos · 05 Scroll y Sobre mí · 06 Traducción y modales
 * 07 Habilidades · 08 Proyectos · 09 Navegación e idioma
 * 10 Física · 11 Progreso y premios · 12 Extras · 13 Experiencia/contacto
 * 14 Reconocimientos · 15 Renderizadores finales
 *
 * Regla: los datos editables viven en datos.js e idiomas.js, no aquí.
 */

// 00. MEDIOS: evita iconos rotos si un recurso local no está disponible.
// La capa conserva el espacio reservado y muestra un estado legible en lugar
// de dejar una imagen rota o un vídeo vacío en mitad del portfolio.
const mediaFallbackLabel = (element) => {
  const value = element?.getAttribute("alt") || element?.getAttribute("src") || "Recurso visual";
  return String(value).split("/").pop().replace(/\.[a-z0-9]+(?:[?#].*)?$/i, "");
};
const replaceMissingMedia = (element) => {
  if (!element || element.dataset.mediaFallback === "1") return;
  // La foto personal tiene su propio selector y no debe convertirse en una
  // etiqueta de fallback como "Foto de Pablo" antes de inicializarse.
  if (element.classList?.contains("cs-photo")) return;
  element.dataset.mediaFallback = "1";
  const fallback = document.createElement("span");
  fallback.className = "media-fallback";
  fallback.setAttribute("role", "img");
  fallback.setAttribute("aria-label", `Vista previa no disponible: ${mediaFallbackLabel(element)}`);
  fallback.textContent = mediaFallbackLabel(element);
  element.replaceWith(fallback);
};
document.addEventListener("error", (event) => {
  const element = event.target;
  if (element instanceof HTMLImageElement || element instanceof HTMLVideoElement) replaceMissingMedia(element);
}, true);
document.querySelectorAll("img, video").forEach((element) => {
  if (element instanceof HTMLImageElement && element.complete && element.naturalWidth === 0) replaceMissingMedia(element);
});

// 01. INICIO: decide qué vista montar y conecta controles comunes.
document.addEventListener("DOMContentLoaded", () => {
  const isProjectPage = document.body.dataset.page === "project";
  if (isProjectPage) {
    applyStaticLanguage();
    renderProjectPage();
  } else {
    renderProjects();
    window.renderSkills?.();
    renderDocuments();
    applyStaticLanguage();
    setupDocumentFilters();
    setupScrollAnimations();
        setupFloatingPhysics();
  }
  setupNavigation();
  $("#modal-close")?.addEventListener("click", closeModal);
  modalBackdrop?.addEventListener("click", (event) => {
    if (event.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (modalBackdrop && !modalBackdrop.hidden) {
      closeModal();
      return;
    }
    if (isProjectPage) window.location.href = "index.html#projects";
  });
});

// 02. MARCA: alterna la imagen estática y animada del personaje (cambia según el enfoque de "Sobre mí").
const MASCOTS = {
  // naranja (Narrativa): la mascota original
  narrative: {
    still: "Imagenes/personaje-estatico.png",
    idle: "Imagenes/personaje.gif",
    favicon: "Imagenes/Cabezas/Cabeza toxby .gif",
    pawnIdle: "Imagenes/recorrido-parado.gif",
    pawnRun: "Imagenes/recorrido-correr.gif",
  },
  // verde (Sistemas)
  systems: {
    still: "Imagenes/mascota-verde-estatico.png",
    idle: "Imagenes/mascota-verde-idle.gif",
    favicon: "Imagenes/Cabezas/Cabeza Slummyt.gif",
    pawnIdle: "Imagenes/mascota-verde-idle.gif",
    pawnRun: "Imagenes/mascota-verde-correr.gif",
  },
  // azul (Prototipo)
  prototype: {
    still: "Imagenes/mascota-azul-estatico.png",
    idle: "Imagenes/mascota-azul-idle.gif",
    favicon: "Imagenes/Cabezas/Cabeza Frocip.gif",
    pawnIdle: "Imagenes/mascota-azul-idle.gif",
    pawnRun: "Imagenes/mascota-azul-correr.gif",
  },
};
const FOCUS_ACCENTS = {
  narrative: "#ff6b4a",
  systems: "#b8d96b",
  prototype: "#7cc7ff",
};
let savedMascotFocus = "narrative";
try {
  savedMascotFocus = localStorage.getItem("pmm:selected-focus") || savedMascotFocus;
} catch {
  /* El navegador puede bloquear el almacenamiento en modo privado. */
}
let currentMascot = MASCOTS[savedMascotFocus] || MASCOTS.narrative;
const updateFavicon = (mascot = currentMascot) => {
  const favicon = document.querySelector("#site-favicon");
  if (!favicon || !(mascot?.favicon || mascot?.idle)) return;
  if (document.documentElement.classList.contains("modo-calma") && mascot?.still) { favicon.type = "image/png"; favicon.href = mascot.still; return; } // modo-calma: favicon sin animar
  favicon.type = "image/gif";
  favicon.href = mascot.favicon || mascot.idle;
};
const applyPersistedFocusTheme = (focusId = savedMascotFocus) => {
  const accent = FOCUS_ACCENTS[focusId] || FOCUS_ACCENTS.narrative;
  document.documentElement.style.setProperty("--coral", accent);
  document.documentElement.style.setProperty("--pmm-accent", accent);
};
applyPersistedFocusTheme();
updateFavicon();
window.pmmMascot = () => currentMascot;

// Precarga para que el cambio de color/hover no parpadee.
Object.values(MASCOTS).forEach((m) =>
  Object.values(m).forEach((src) => { new Image().src = src; }),
);

const character = document.querySelector(".brand-character");
let characterHovered = false;

if (character) {
  character.dataset.gif = currentMascot.idle;
  character.src = currentMascot.still;
  character.addEventListener("mouseenter", () => {
    characterHovered = true;
    if (document.documentElement.classList.contains("modo-calma")) return; // modo-calma: logo estático
    character.src = currentMascot.idle;
  });
  character.addEventListener("mouseleave", () => {
    characterHovered = false;
    character.src = currentMascot.still;
  });
}

// Cambia la mascota del nav y del recorrido de niveles según el enfoque activo.
window.pmmSetMascot = (focusId) => {
  currentMascot = MASCOTS[focusId] || MASCOTS.narrative;
  applyPersistedFocusTheme(focusId);
  updateFavicon();
  try {
    localStorage.setItem("pmm:selected-focus", focusId);
  } catch {
    /* La mascota sigue funcionando aunque no haya almacenamiento disponible. */
  }
  if (character) {
    character.dataset.gif = currentMascot.idle;
    character.src = characterHovered ? currentMascot.idle : currentMascot.still;
  }
  document.querySelectorAll(".pmm-pawn .pmm-idle").forEach((img) => { img.src = currentMascot.pawnIdle; });
  document.querySelectorAll(".pmm-pawn .pmm-run").forEach((img) => { img.src = currentMascot.pawnRun; });
  window.dispatchEvent(new CustomEvent("pmm:mascot-changed"));
};

// 03. UTILIDADES: normalización de listas y registro de eventos.
const arr = (value) => (Array.isArray(value) ? value : []);

const onAll = (selector, event, callback, root = document) =>
  root
    .querySelectorAll(selector)
    .forEach((element) => element.addEventListener(event, callback));

// 03.1 AUDIO DE INTERFAZ: feedback breve y contextual sin archivos externos.
// El AudioContext solo se crea después de una acción del usuario, como exige el navegador.
const pmmSound = (() => {
  let context = null;
  let master = null;
  let enabled = true;
  let volume = 0.5; // 0–1 · 0,5 equivale al nivel original; 1 = el doble
  const baseGain = () => (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? 0.018 : 0.035);
  const gainScale = () => volume * 2;
  const lastPlayed = new Map();
  const prefersQuiet = () => window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const themedSectionSelectors = {
    bounce: ["#floating-physics-container"], starHit: ["#floating-physics-container"], starBurst: ["#floating-physics-container"], record: ["#floating-physics-container"], starWarning: ["#floating-physics-container"], wallBounce: ["#floating-physics-container"], pieceBounce: ["#floating-physics-container"],
    cartPush: ["#projects-list"], cartInsert: ["#projects-list"], cartEject: ["#projects-list"],
    punch: ["#about"], punchHeavy: ["#about"], combo: ["#about"], ko: ["#about"], versus: ["#about"], fight: ["#about"], refill: ["#about"],
    portal: ["#process"], tile: ["#process"], pass: ["#process"], fail: ["#process"],
    menuTick: ["#skills-list"], menuClose: ["#skills-list"], rupee: ["#skills-list"],
    paper: ["#documents-grid"], shiftWin: ["#documents-grid"], shiftWarn: ["#documents-grid"],
    tetrisPick: ["#shelf-stage"], tetrisLock: ["#shelf-stage"], lineClear: ["#shelf-stage"],
    mcoin: ["#experience-map", '.uw-bar[data-world="experience"]'], brickBreak: ['.uw-bar[data-world="experience"]'], brickBack: ['.uw-bar[data-world="experience"]'], stageClear: ["#experience-map"], powerUp: ["#experience-map"],
    ember: ["#contact"], emberSurge: ["#contact"], bonfire: ["#contact"],
  };
  const isVisible = (selectors) => selectors.some((selector) => {
    const element = document.querySelector(selector);
    if (!element || element.hidden) return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.right > 0
      && rect.top < window.innerHeight && rect.left < window.innerWidth;
  });

  try { enabled = localStorage.getItem("pmm-sound") !== "0"; } catch { /* modo privado */ }
  try {
    const savedVolume = parseFloat(localStorage.getItem("pmm-volume"));
    if (Number.isFinite(savedVolume)) volume = Math.min(1, Math.max(0, savedVolume));
  } catch { /* modo privado */ }

  const ensure = () => {
    if (!enabled) return null;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!context) {
      context = new AudioCtor();
      master = context.createGain();
      master.gain.value = baseGain() * gainScale();
      master.connect(context.destination);
    }
    if (context.state === "suspended") context.resume();
    return context;
  };

  /* --- Primitivas: tono con barrido, ruido filtrado y arpegio --- */
  let unlocked = false;
  ["pointerdown", "keydown", "touchstart"].forEach((name) =>
    window.addEventListener(name, () => { unlocked = true; }, { capture: true, passive: true }),
  );

  // Refuerzo exclusivo para los efectos temáticos nuevos; los clics de interfaz mantienen su volumen.
  const THEMATIC_VOLUME = 1.8;

  const tone = (audio, from, to, dur, type = "sine", vol = 0.5, delay = 0) => {
    const start = audio.currentTime + 0.001 + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), start + dur);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.min(1, vol * THEMATIC_VOLUME), start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  };

  let noiseBuffer = null;
  const noise = (audio, dur, vol = 0.4, freq = 1500, delay = 0, filter = "lowpass") => {
    if (!noiseBuffer) {
      noiseBuffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    }
    const start = audio.currentTime + 0.001 + delay;
    const src = audio.createBufferSource();
    const biquad = audio.createBiquadFilter();
    const gain = audio.createGain();
    src.buffer = noiseBuffer;
    biquad.type = filter;
    biquad.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.min(1, vol * THEMATIC_VOLUME), start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(biquad).connect(gain).connect(master);
    src.start(start, Math.random() * 0.5);
    src.stop(start + dur + 0.02);
  };

  const arp = (audio, freqs, step, dur, type, vol, delay = 0) =>
    freqs.forEach((f, i) => tone(audio, f, f, dur, type, vol, delay + i * step));

  /* --- Efectos temáticos: cada sección imita el sonido de su juego --- */
  const FX = {
    /* Portada · físicas arcade */
    bounce: (a) => tone(a, 210, 480, 0.1, "sine", 0.55),
    starHit: (a) => arp(a, [1319, 1568, 2093], 0.04, 0.09, "square", 0.22),
    starBurst: (a) => { arp(a, [523, 659, 784, 1047, 1319], 0.065, 0.14, "square", 0.28); noise(a, 0.25, 0.3, 3000, 0, "highpass"); },
    record: (a) => arp(a, [392, 523, 659, 784, 1047], 0.1, 0.2, "square", 0.3),
    starWarning: (a) => { tone(a, 740, 420, 0.16, "sawtooth", 0.34); tone(a, 740, 420, 0.16, "sawtooth", 0.34, 0.2); tone(a, 740, 300, 0.22, "sawtooth", 0.38, 0.4); },
    wallBounce: (a) => tone(a, 150, 75, 0.075, "triangle", 0.34),
    pieceBounce: (a) => { tone(a, 260, 150, 0.065, "square", 0.28); noise(a, 0.035, 0.16, 900, 0, "bandpass"); },

    /* Proyectos · cartucho en la consola */
    cartPush: (a) => { noise(a, 0.1, 0.5, 700); tone(a, 160, 70, 0.12, "triangle", 0.6, 0.04); },
    cartInsert: (a) => {
      noise(a, 0.28, 0.22, 1400, 0, "bandpass");
      tone(a, 150, 70, 0.1, "triangle", 0.6, 0.3);
      tone(a, 1047, 1047, 0.09, "square", 0.22, 0.42);
      tone(a, 2093, 2093, 0.3, "square", 0.2, 0.51);
    },
    cartEject: (a) => { noise(a, 0.18, 0.2, 1600, 0, "bandpass"); tone(a, 420, 260, 0.07, "square", 0.2, 0.18); },

    /* Sobre mí · juego de lucha */
    punch: (a) => { noise(a, 0.07, 0.8, 1800); tone(a, 170, 55, 0.12, "sawtooth", 0.45); },
    punchHeavy: (a) => { noise(a, 0.14, 1, 1200); tone(a, 120, 40, 0.22, "sawtooth", 0.6); },
    combo: (a) => { tone(a, 880, 880, 0.07, "square", 0.26); tone(a, 1320, 1320, 0.12, "square", 0.26, 0.07); },
    ko: (a) => { noise(a, 0.5, 0.5, 900); tone(a, 330, 50, 0.7, "sawtooth", 0.45); tone(a, 110, 40, 0.8, "triangle", 0.5, 0.1); },
    versus: (a) => arp(a, [196, 262, 392], 0.08, 0.16, "sawtooth", 0.28),
    fight: (a) => { arp(a, [330, 330, 494, 659], 0.09, 0.14, "square", 0.3); noise(a, 0.2, 0.3, 2500, 0.3, "highpass"); },
    refill: (a) => tone(a, 300, 1200, 0.9, "square", 0.18),

    /* Proceso · cámara de pruebas */
    portal: (a) => { tone(a, 240, 900, 0.22, "sine", 0.5); tone(a, 900, 260, 0.26, "sine", 0.45, 0.2); tone(a, 480, 480, 0.4, "triangle", 0.12, 0.1); },
    tile: (a) => tone(a, 640, 960, 0.045, "square", 0.2),
    pass: (a) => arp(a, [659, 880, 1175], 0.09, 0.2, "sine", 0.5),
    fail: (a) => { tone(a, 200, 110, 0.2, "sawtooth", 0.35); tone(a, 180, 95, 0.28, "sawtooth", 0.35, 0.22); },

    /* Habilidades · menú de aventura */
    menuTick: (a) => tone(a, 1250, 1050, 0.04, "triangle", 0.4),
    menuClose: (a) => tone(a, 700, 420, 0.07, "triangle", 0.4),
    rupee: (a) => arp(a, [1319, 1760], 0.07, 0.16, "triangle", 0.5),

    /* Investigación · ventanilla de inspección */
    paper: (a) => { noise(a, 0.16, 0.35, 3200, 0, "highpass"); noise(a, 0.1, 0.25, 2400, 0.09, "highpass"); },
    shiftWin: (a) => arp(a, [392, 523, 659, 784, 659, 784], 0.12, 0.2, "square", 0.3),
    shiftWarn: (a) => { tone(a, 150, 100, 0.3, "square", 0.35); tone(a, 150, 100, 0.4, "square", 0.35, 0.35); },

    /* Reconocimientos · bloques que caen */
    tetrisPick: (a) => tone(a, 440, 660, 0.05, "square", 0.22),
    tetrisLock: (a) => { tone(a, 160, 80, 0.1, "square", 0.45); noise(a, 0.04, 0.4, 500); },
    lineClear: (a) => arp(a, [523, 659, 784, 1047, 1319, 1568, 2093], 0.055, 0.13, "square", 0.28),

    /* Experiencia · mundo de plataformas */
    mcoin: (a) => { tone(a, 988, 988, 0.07, "square", 0.25); tone(a, 1319, 1319, 0.4, "square", 0.25, 0.07); },
    brickBreak: (a) => { noise(a, 0.14, 0.9, 1500); tone(a, 220, 70, 0.14, "square", 0.4); },
    brickBack: (a) => tone(a, 300, 520, 0.09, "square", 0.22),
    stageClear: (a) => arp(a, [523, 659, 784, 1047, 784, 1047], 0.1, 0.14, "square", 0.3),
    powerUp: (a) => arp(a, [392, 494, 587, 784, 988, 1175, 1568], 0.05, 0.1, "square", 0.28),

    /* Contacto · hoguera */
    ember: (a) => { for (let i = 0; i < 4; i += 1) noise(a, 0.02, 0.5, 2600 + Math.random() * 1500, i * 0.05 + Math.random() * 0.04, "bandpass"); },
    emberSurge: (a) => { noise(a, 0.5, 0.3, 300); for (let i = 0; i < 7; i += 1) noise(a, 0.02, 0.5, 2400 + Math.random() * 2000, i * 0.06 + Math.random() * 0.05, "bandpass"); },
    bonfire: (a) => {
      tone(a, 82, 82, 1.6, "sine", 0.6);
      tone(a, 164, 164, 1.3, "sine", 0.28, 0.02);
      noise(a, 0.9, 0.2, 450);
      arp(a, [392, 494, 587, 784], 0.14, 0.9, "sine", 0.22, 0.25);
    },

    /* Logros y transiciones de navegación */
    trophy: (a) => arp(a, [523, 659, 784, 1047, 1319], 0.09, 0.26, "triangle", 0.5),
    wipeBars: (a) => { noise(a, 0.3, 0.3, 700, 0, "bandpass"); tone(a, 140, 900, 0.3, "sawtooth", 0.16); },
    wipeIris: (a) => tone(a, 900, 140, 0.33, "triangle", 0.4),
    wipePixels: (a) => arp(a, [262, 330, 392, 523, 330, 392, 523, 659], 0.035, 0.06, "square", 0.22),
    wipeReveal: (a) => tone(a, 300, 760, 0.3, "triangle", 0.3),
  };
  const THEMED = new Set(Object.keys(FX));
  /* En el modo sin distracciones solo suenan los clics sobrios de interfaz. */
  const FALLBACK = { cartPush: "card", menuTick: "select", menuClose: "close", rupee: "click", paper: "card" };
  const GAP = { bounce: 90, punch: 50, tile: 60, menuTick: 50, brickBreak: 40, brickBack: 60, ember: 120, wallBounce: 70, pieceBounce: 70, starWarning: 420 };

  const play = (kind = "click") => {
    if (!unlocked) return;
    if (themedSectionSelectors[kind] && !isVisible(themedSectionSelectors[kind])) return;
    if (THEMED.has(kind) && document.documentElement.classList.contains("modo-calma")) {
      kind = FALLBACK[kind];
      if (!kind) return;
    }
    const now = performance.now();
    if (now - (lastPlayed.get(kind) || 0) < (GAP[kind] || 38)) return;
    lastPlayed.set(kind, now);
    const audio = ensure();
    if (!audio || !master) return;
    if (FX[kind]) { FX[kind](audio); return; }

    const sounds = {
      click: [520, 720, 0.055, "sine", 0.65],
      nav: [240, 430, 0.095, "triangle", 0.72],
      select: [330, 520, 0.075, "sine", 0.62],
      language: [392, 523, 0.13, "sine", 0.65],
      open: [260, 620, 0.16, "sine", 0.72],
      close: [580, 280, 0.12, "triangle", 0.62],
      card: [300, 460, 0.105, "triangle", 0.58],
      submit: [280, 430, 0.11, "sine", 0.62],
      success: [440, 660, 0.22, "sine", 0.72],
      error: [190, 125, 0.16, "sawtooth", 0.42],
      coin: [880, 1320, 0.11, "square", 0.34],
      game: [180, 300, 0.1, "triangle", 0.52],
      drag: [170, 250, 0.07, "sine", 0.34],
      drop: [120, 82, 0.11, "triangle", 0.42],
    };
    const [from, to, duration, type, volume] = sounds[kind] || sounds.click;
    const start = audio.currentTime + 0.001;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, to), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.015);
  };

  return {
    play,
    setEnabled(value) {
      enabled = Boolean(value);
      try { localStorage.setItem("pmm-sound", enabled ? "1" : "0"); } catch { /* opcional */ }
    },
    get enabled() { return enabled; },
    setVolume(value) {
      volume = Math.min(1, Math.max(0, Number(value) || 0));
      try { localStorage.setItem("pmm-volume", String(volume)); } catch { /* opcional */ }
      if (master && context) master.gain.setTargetAtTime(baseGain() * gainScale(), context.currentTime, 0.01);
    },
    get volume() { return volume; },
    get gainScale() { return gainScale(); },
  };
})();
window.pmmSound = pmmSound;

// Delegación única: cubre también controles que se generan dinámicamente (proyectos,
// HUD y tienda) sin duplicar listeners en cada renderizado.
document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target.closest("a, button, summary, [role=button], .crt-unit, .calm-award") : null;
  if (!target) return;
  /* Sonidos temáticos por sección (el modo sin distracciones los sustituye por clics sobrios). */
  if (target.matches(".crt-unit")) return pmmSound.play("cartPush");
  if (target.matches(".pp-stamp-btn, .pp-next")) return; /* ya suenan en su propio bloque */
  if (target.matches(".gx-tab, .gx-toggle-all, .sx2-tab")) return pmmSound.play("menuTick");
  if (target.matches(".gx-skill-btn, .sx2-skill-btn")) return pmmSound.play(target.getAttribute("aria-expanded") === "true" ? "menuClose" : "rupee");
  if (target.matches(".dx-item")) return pmmSound.play("paper");
  if (target.matches(".tw-block")) return; /* recoger y soltar suenan al arrastrar */
  if (target.matches(".ov-goal-coin")) return pmmSound.play("powerUp");
  if (target.matches(".main-nav a") && document.body.dataset.page !== "project") return; /* suena la transición */
  if (target.matches("[data-language]")) return pmmSound.play("language");
  if (target.matches(".main-nav a, .brand, .hero-actions a, .footer a")) return pmmSound.play("nav");
  if (target.matches("#modal-close, #sp-again, .pmm-shop-close, .arcade-close-btn")) return pmmSound.play("close");
  if (target.matches("#calm-toggle, #physics-freeze-btn, #arcade-toggle-btn")) return pmmSound.play("game");
  if (target.matches("#sp-submit")) return pmmSound.play("submit");
  if (target.matches(".pmm-shop-toggle, .pmm-trophy-btn, #reset-record-btn")) return pmmSound.play("coin");
  if (target.matches(".crt-unit, .calm-award, .dx-item, .ov-card, .project-page a, .pp-page a, .pp-page .pp-btn")) return pmmSound.play("card");
  if (target.matches(".dx-filter, .dx-clear, .gx-tab, .sx2-tool, .sx2-skill-btn, .cs-focus-btn, .ed-tool, [data-action], .shelf-reset")) return pmmSound.play("select");
  if (target.matches("summary")) return pmmSound.play(target.parentElement?.open ? "open" : "close");
  if (target.matches("[href], button, [role=button]")) pmmSound.play("click");
}, true);

document.addEventListener("pointerdown", (event) => {
  const target = event.target instanceof Element ? event.target.closest(".physics-item:not(.star-bonus-item)") : null;
  if (target) pmmSound.play("drag");
});
document.addEventListener("pointerup", (event) => {
  const target = event.target instanceof Element ? event.target.closest(".physics-item:not(.star-bonus-item)") : null;
  if (target) pmmSound.play("drop");
});

document.addEventListener("focusin", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (target?.matches("input, textarea, select")) pmmSound.play("select");
});

/* En modo normal suena la hoguera (observador de #contact); en modo sobrio, el aviso simple. */
document.addEventListener("pmm:form-sent", () => {
  if (document.documentElement.classList.contains("modo-calma")) pmmSound.play("success");
});
document.addEventListener("pmm:form-error", () => pmmSound.play("error"));

// 12. HELPERS DE PROYECTO: búsqueda y variables de tema.
const projectText = (value) => tr(value);

const projectBySlug = (slug) => {
  const normalizedSlug = String(slug || "").trim();
  return (
    projects.find(
      (project) =>
        project.published !== false && project.slug.trim() === normalizedSlug,
    ) || null
  );
};

const projectThemeStyle = (project) =>
  Object.entries(project.theme || {})
    .map(([name, value]) => `--project-${name}:${value}`)
    .join(";");

// 13. RENDER — FICHA DE PROYECTO: expediente con identidad propia, datos clave y navegación guiada.
/* Identidad por tipo de caso (caseStyle). Edita aquí el lema de cada estilo,
   o añade `tagline: { es: "...", en: "..." }` directamente en un proyecto de datos.js. */
const PP_STYLES = {
  noir: { es: "Investigación, tensión y decisiones", en: "Investigation, tension and choices" },
  hotel: { es: "Terror que se escapa de la pantalla", en: "Horror that escapes the screen" },
  arena: { es: "Diseño pensado para jugar en equipo", en: "Design made to be played as a team" },
  cards: { es: "Reglas que cambian cada ronda", en: "Rules that change every round" },
  generic: { es: "Caso de estudio", en: "Case study" },
};

function renderProjectPage() {
  const target = $("#project-page");
  if (!target) return;

  const L = (es, en) => (language === "en" ? en : es);
  const esc = (v) =>
    String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const isPlaceholder = (v) =>
    /^(añadir|add |explica |explain |presenta |introduce |contenido por completar|content to complete|nombre del|member name|puesto del|member role)/i.test(
      String(v ?? "").trim(),
    );
  const clean = (v) => {
    const s = projectText(v);
    return s && !isPlaceholder(s) ? String(s) : "";
  };
  const safeUrl = (u) => (/^https?:\/\//i.test(String(u || "").trim()) ? String(u).trim() : "");
  const isVideoFile = (src) => /\.(mp4|webm)(\?.*)?$/i.test(String(src || ""));
  const onColor = (hex) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
    if (!m) return "#0b0f14";
    const n = parseInt(m[1], 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 0.4 ? "#0b0f14" : "#ffffff";
  };

  target.className = "pp-page";

  const params = new URLSearchParams(window.location.search);
  const project = projectBySlug(params.get("project"));
  if (!project) {
    const notFoundTitle = tr("Proyecto no encontrado");
    document.title = `${notFoundTitle} · Pablo`;
    target.removeAttribute("data-case");
    target.innerHTML = `
      <div class="pp-wrap">
        <article class="pp-notfound">
          <h1>${notFoundTitle}</h1>
          <p>${tr("La ficha solicitada no está disponible. Vuelve al portfolio para explorar los casos publicados.")}</p>
          <a class="pp-btn pp-btn--main" href="index.html#projects">${tr("Volver a proyectos")}</a>
        </article>
      </div>`;
    return;
  }

  /* ---------- Identidad (tema + estilo del caso) ---------- */
  const caseKey = PP_STYLES[project.caseStyle] ? project.caseStyle : "generic";
  target.setAttribute("data-case", caseKey);
  Object.entries(project.theme || {}).forEach(([name, value]) => target.style.setProperty(`--project-${name}`, value));
  target.style.setProperty("--pp-on-accent", onColor(project.theme?.accent));

  const list = projects.filter((p) => p.published !== false);
  const pos = Math.max(0, list.indexOf(project));
  const title = projectText(project.title);
  const typeText = clean(project.type);
  const mark = String(title).split(/[\s-]+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0)).join("").toUpperCase();
  const counter = `${String(pos + 1).padStart(2, "0")}/${String(list.length).padStart(2, "0")}`;
  const tagline = clean(project.tagline) || tr(PP_STYLES[caseKey]);
  const hrefOf = (p) => `project.html?project=${encodeURIComponent(p.slug.trim())}`;

  /* ---------- Datos ---------- */
  const status = clean(project.status);
  const isLive = /proceso|desarrollo|progress|development/i.test(status);
  const description = clean(project.description);
  const roleText = clean(project.role);
  const toolsText = clean(project.tools);
  const teamMembers = arr(project.team?.members).filter((m) => m && clean(m.name));
  const teamName = clean(project.team?.name);

  const detailRows = arr(project.summary?.details)
    .filter((d) => d && clean(d.value))
    .filter((d) => !/^(equipo|estudio \/ equipo|team|studio \/ team|estado|status)$/i.test(projectText(d.label)))
    .map((d) => [projectText(d.label), clean(d.value)]);
  const sameText = (a, b) => String(a).toLowerCase().includes(String(b).toLowerCase()) || String(b).toLowerCase().includes(String(a).toLowerCase());
  const toolsDuplicated = toolsText && detailRows.some(([, v]) => sameText(v, toolsText));

  const facts = [
    [L("Formato", "Format"), typeText],
    [L("Año", "Year"), clean(project.date)],
    [L("Estado", "Status"), status],
    ...detailRows,
    [L("Herramientas", "Tools"), toolsDuplicated ? "" : toolsText],
    [L("Equipo", "Team"), teamMembers.length ? `${teamName ? teamName + " · " : ""}${teamMembers.length} ${teamMembers.length === 1 ? L("persona", "person") : L("personas", "people")}` : ""],
  ].filter(([, v]) => v);

  const factsMarkup = facts.length
    ? `<dl class="pp-facts" aria-label="${L("Ficha técnica", "Key facts")}">${facts
        .map(([k, v]) => `<div class="pp-fact"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
        .join("")}</dl>`
    : "";

  const roleCard = roleText
    ? `<div class="pp-role"><span>${L("Mi rol en el proyecto", "My role in the project")}</span><strong>${esc(roleText)}</strong></div>`
    : "";

  /* ---------- Contenido ---------- */
  const paragraphs = arr(project.summary?.paragraphs).map(clean).filter(Boolean);
  const gallery = arr(project.gallery).filter((i) => i && (i.src || i.image));
  const processItems = arr(project.process).filter((i) => i && (clean(i.title) || clean(i.text)));
  const contributionItems = arr(project.contributions).filter((i) => i && (clean(i.title) || clean(i.text)));
  const learnedPoints = arr(project.learned?.points).filter((p) => clean(p));
  const learnedText = clean(project.learned?.text);
  const hasSummary = paragraphs.length > 0 || teamMembers.length > 0;
  const hasLearned = Boolean(learnedText || learnedPoints.length);
  const isStub = !hasSummary && !gallery.length && !contributionItems.length && !hasLearned && !processItems.length;
  const moreProjects = list.filter((p) => p !== project);

  /* ---------- Portada ---------- */
  const quiet =
    document.documentElement.classList.contains("reduce-motion") ||
    document.documentElement.classList.contains("modo-calma");
  const poster = project.cardImage && !isVideoFile(project.cardImage) ? `poster="${esc(project.cardImage)}"` : "";
  const heroMedia = project.image
    ? `<img class="pp-cover-media" src="${esc(project.image)}" alt="${esc(title)}">`
    : project.video
      ? `<video class="pp-cover-media" controls ${quiet ? "" : "autoplay"} muted loop playsinline preload="metadata" ${poster} src="${esc(project.video)}"></video>`
      : project.cardImage
        ? `<img class="pp-cover-media" src="${esc(project.cardImage)}" alt="${esc(title)}">`
        : "";
  const heroCover = heroMedia
    ? `<div class="pp-cover">${heroMedia}</div>`
    : `<div class="pp-cover is-empty"><div class="pp-cover-fallback"><b>${esc(mark)}</b><span>${L("Material visual en preparación", "Visual material in progress")}</span></div></div>`;

  /* ---------- Acciones ---------- */
  const gamepadIcon = `<svg class="pp-ico" viewBox="0 0 64 48" aria-hidden="true" focusable="false"><path d="M14.5 8h35c6.2 0 10.7 4.2 12.1 10.3l2.2 9.8c1.6 7.1-2.1 11.5-6.9 11.5-3.1 0-5.5-1.8-7.8-5l-2.5-3.5H17.4l-2.5 3.5c-2.3 3.2-4.7 5-7.8 5-4.8 0-8.5-4.4-6.9-11.5l2.2-9.8C3.7 12.2 8.3 8 14.5 8Z"/><path d="M16 17v10M11 22h10M44 19h.01M51 25h.01"/></svg>`;
  const gameUrl = project.website?.enabled !== false ? safeUrl(project.website?.url) : "";
  const gameLabel = projectText(project.website?.label || "Visitar la página del juego");
  const extraLinks = arr(project.links)
    .map((l) => ({ label: projectText(l?.label), url: safeUrl(l?.url) }))
    .filter((l) => l.label && l.url);

  /* ---------- Capítulos (índice de la barra de navegación) ---------- */
  const chapters = [];
  if (hasSummary) chapters.push(["pp-summary", L("Resumen", "Summary")]);
  if (processItems.length) chapters.push(["pp-process", L("Proceso", "Process")]);
  if (gallery.length) chapters.push(["pp-gallery", L("Galería", "Gallery")]);
  if (contributionItems.length) chapters.push(["pp-work", L("Mis contribuciones", "My contributions")]);
  if (hasLearned) chapters.push(["pp-learned", L("Lo aprendido", "What I learned")]);
  if (moreProjects.length) chapters.push(["pp-more", L("Más proyectos", "More projects")]);

  const heading = (id, h2, intro) =>
    `<div class="pp-heading"><h2 id="${id}-title">${h2}</h2>${intro ? `<p>${esc(intro)}</p>` : ""}</div>`;

  /* ---------- Resumen + equipo ---------- */
  const isMe = (name) => /pablo\s+men[eé]ndez/i.test(name);
  const teamCard = teamMembers.length
    ? `<aside class="pp-team" aria-label="${L("Equipo", "Team")}">
        <h3>${L("Equipo", "Team")}${teamName ? ` <span>${esc(teamName)}</span>` : ""}</h3>
        <ul>${teamMembers
          .map((m) => {
            const name = projectText(m.name);
            const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0)).join("").toUpperCase();
            return `<li class="${isMe(name) ? "is-me" : ""}">
              <i aria-hidden="true">${esc(initials)}</i>
              <div><b>${esc(name)}${isMe(name) ? ` <em>${L("yo", "me")}</em>` : ""}</b><span>${esc(clean(m.role))}</span></div>
            </li>`;
          })
          .join("")}</ul>
      </aside>`
    : "";
  const summarySection = hasSummary
    ? `<section class="pp-section" id="pp-summary" aria-labelledby="pp-summary-title">
        ${heading("pp-summary", L("De qué va el proyecto", "What the project is about"), L("Contexto, objetivo de diseño y personas que lo hicieron posible.", "Context, design goal and the people behind it."))}
        <div class="pp-summary-grid${teamCard ? "" : " is-single"}">
          <div class="pp-prose">${paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
          ${teamCard}
        </div>
      </section>`
    : "";

  /* ---------- Proceso (opcional: project.process = [{title, text}]) ---------- */
  const processSection = processItems.length
    ? `<section class="pp-section" id="pp-process" aria-labelledby="pp-process-title">
        ${heading("pp-process", L("Cómo lo construimos", "How we built it"), clean(project.processIntro))}
        <ol class="pp-steps">${processItems
          .map((s) => `<li><h3>${esc(clean(s.title))}</h3><p>${esc(clean(s.text))}</p></li>`)
          .join("")}</ol>
      </section>`
    : "";

  /* ---------- Galería ---------- */
  let zoomIndex = -1;
  const gallerySection = gallery.length
    ? `<section class="pp-section" id="pp-gallery" aria-labelledby="pp-gallery-title">
        ${heading("pp-gallery", L("Galería del proyecto", "Project gallery"), clean(project.galleryIntro) || L("Capturas y escenas del juego. Pulsa una imagen para ampliarla.", "Captures and scenes from the game. Select an image to enlarge it."))}
        <div class="pp-gallery">${gallery
          .map((item, i) => {
            const src = item.src || item.image;
            const alt = projectText(item.alt) || `${title} ${i + 1}`;
            const caption = projectText(item.caption || "");
            if (isVideoFile(src)) {
              return `<figure class="pp-shot"><video src="${esc(src)}" ${quiet ? "" : "autoplay"} muted loop playsinline controls preload="metadata" aria-label="${esc(alt)}"></video>${caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}</figure>`;
            }
            zoomIndex += 1;
            return `<figure class="pp-shot is-zoom" data-pp-zoom="${zoomIndex}" tabindex="0" role="button" aria-label="${esc(L("Ampliar imagen", "Enlarge image"))}: ${esc(caption || alt)}">
              <img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" data-caption="${esc(caption)}">
              ${caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}
              <span class="pp-zoom-ico" aria-hidden="true">⤢</span>
            </figure>`;
          })
          .join("")}</div>
      </section>`
    : "";

  /* ---------- Contribuciones ---------- */
  const contributionSection = contributionItems.length
    ? `<section class="pp-section" id="pp-work" aria-labelledby="pp-work-title">
        ${heading("pp-work", L("Mis contribuciones", "My contributions"), L("Qué hice yo y qué decisiones tomé dentro del equipo.", "What I did and which decisions I made within the team."))}
        <div class="pp-work">${contributionItems
          .map((item) => {
            const media = item.image
              ? `<figure class="pp-work-media"><img src="${esc(item.image)}" alt="${esc(projectText(item.imageAlt) || projectText(item.title))}" loading="lazy" decoding="async"></figure>`
              : "";
            return `<article class="pp-work-item${media ? "" : " is-text"}">
              <div class="pp-work-copy"><h3>${esc(clean(item.title))}</h3><p>${esc(clean(item.text))}</p></div>
              ${media}
            </article>`;
          })
          .join("")}</div>
      </section>`
    : "";

  /* ---------- Aprendizaje ---------- */
  const learnedSection = hasLearned
    ? `<section class="pp-section" id="pp-learned" aria-labelledby="pp-learned-title">
        ${heading("pp-learned", L("Lo aprendido", "What I learned"), L("Lo que me llevo para el próximo proyecto.", "What I take away for the next project."))}
        ${learnedText ? `<blockquote class="pp-quote">${esc(learnedText)}</blockquote>` : ""}
        ${learnedPoints.length ? `<ul class="pp-takeaways">${learnedPoints.map((p) => `<li>${esc(projectText(p))}</li>`).join("")}</ul>` : ""}
      </section>`
    : "";

  const stubSection = isStub
    ? `<section class="pp-section pp-soon" aria-labelledby="pp-soon-title">
        <h2 id="pp-soon-title">${L("Esta ficha se está terminando", "This case study is being finished")}</h2>
        <p>${L("Estoy preparando el contexto, las decisiones de diseño y mi aportación. Vuelve pronto o echa un vistazo al resto de proyectos.", "I am preparing the context, design decisions and my contribution. Check back soon or explore the other projects.")}</p>
      </section>`
    : "";

  /* ---------- Más proyectos + contacto ---------- */
  const prev = list[(pos - 1 + list.length) % list.length];
  const next = list[(pos + 1) % list.length];
  const moreSection = moreProjects.length
    ? `<section class="pp-section" id="pp-more" aria-labelledby="pp-more-title">
        ${heading("pp-more", L("Más proyectos", "More projects"), L("Otros casos del portfolio.", "Other case studies in the portfolio."))}
        <div class="pp-more">${moreProjects
          .map((p) => {
            const thumb = p.cardImage || p.image;
            const pm = String(projectText(p.title)).split(/[\s-]+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0)).join("").toUpperCase();
            const dir = p === prev && p !== next ? L("Anterior", "Previous") : p === next && p !== prev ? L("Siguiente", "Next") : "";
            return `<a class="pp-card" style="${esc(projectThemeStyle(p))}" href="${hrefOf(p)}">
              <span class="pp-card-thumb">${thumb && !isVideoFile(thumb) ? `<img src="${esc(thumb)}" alt="" loading="lazy" decoding="async">` : `<b>${esc(pm)}</b>`}</span>
              <span class="pp-card-body">
                ${dir ? `<small>${dir}</small>` : ""}
                <strong>${esc(projectText(p.title))}</strong>
                <span>${esc(clean(p.type))}${clean(p.status) ? ` · ${esc(clean(p.status))}` : ""}</span>
              </span>
            </a>`;
          })
          .join("")}</div>
      </section>`
    : "";

  const contactBand = `<section class="pp-contact" aria-label="${L("Contacto", "Contact")}">
      <div>
        <h2>${L("¿Quieres saber más de este proyecto?", "Want to know more about this project?")}</h2>
        <p>${L("Cuéntame qué te interesa y te respondo con más detalle.", "Tell me what interests you and I will reply in more detail.")}</p>
      </div>
      <a class="pp-btn pp-btn--main" href="index.html#contact">${L("Ir a contacto", "Get in touch")}</a>
    </section>`;

  /* ---------- Barra de navegación fija ---------- */
  const stepLink = (p, dir) =>
    `<a class="pp-step" href="${hrefOf(p)}" aria-label="${dir === "prev" ? L("Proyecto anterior", "Previous project") : L("Proyecto siguiente", "Next project")}: ${esc(projectText(p.title))}" title="${esc(projectText(p.title))}">${dir === "prev" ? "‹" : "›"}</a>`;
  const subnav = `<div class="pp-subnav">
      <div class="pp-progress" aria-hidden="true"><i></i></div>
      <div class="pp-wrap pp-subnav-in">
        <a class="pp-sub-back" href="index.html#projects"><span aria-hidden="true">←</span> ${tr("Volver a proyectos")}</a>
        ${chapters.length > 1 ? `<nav class="pp-chapters" aria-label="${L("Secciones de la ficha", "Case study sections")}">${chapters
          .map(([id, label]) => `<a href="#${id}" data-pp-ch="${id}">${esc(label)}</a>`)
          .join("")}</nav>` : `<span class="pp-sub-title">${esc(title)}</span>`}
        ${list.length > 1 ? `<div class="pp-steps-nav" role="group" aria-label="${L("Cambiar de proyecto", "Switch project")}">${stepLink(prev, "prev")}<span class="pp-count" aria-hidden="true">${counter}</span>${stepLink(next, "next")}</div>` : ""}
      </div>
    </div>`;

  /* ---------- Montaje ---------- */
  document.title = `${title} · Pablo`;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", description || `${title} — ${L("proyecto del portfolio de Pablo Menéndez-Morán.", "project from Pablo Menéndez-Morán's portfolio.")}`);

  target.innerHTML = `
    ${subnav}
    <article class="pp-article" aria-labelledby="pp-title">
      <header class="pp-hero" id="pp-top">
        <div class="pp-wrap pp-hero-grid">
          <div class="pp-hero-copy">
            <nav class="pp-crumbs" aria-label="${L("Ruta", "Breadcrumb")}">
              <a href="index.html#top">${L("Inicio", "Home")}</a><span aria-hidden="true">/</span>
              <a href="index.html#projects">${L("Proyectos", "Projects")}</a><span aria-hidden="true">/</span>
              <span aria-current="page">${esc(title)}</span>
            </nav>
            <p class="pp-file"><span class="pp-file-no">${L("Caso", "Case")} ${counter}</span>${status ? `<span class="pp-chip${isLive ? " is-live" : ""}">${esc(status)}</span>` : ""}</p>
            <h1 id="pp-title" class="pp-title">${esc(title)}</h1>
            <p class="pp-tagline">${esc(tagline)}</p>
            ${description ? `<p class="pp-lede">${esc(description)}</p>` : ""}
            ${roleCard}
            <div class="pp-actions">
              ${gameUrl ? `<a class="pp-btn pp-btn--main" href="${esc(gameUrl)}" target="_blank" rel="noopener noreferrer">${gamepadIcon}<span>${esc(gameLabel)}</span><span class="pp-sr"> (${L("se abre en otra pestaña", "opens in a new tab")})</span></a>` : ""}
              ${extraLinks.map((l) => `<a class="pp-btn pp-btn--ghost" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}<span class="pp-sr"> (${L("se abre en otra pestaña", "opens in a new tab")})</span></a>`).join("")}
              ${chapters.length ? `<a class="pp-btn pp-btn--ghost" href="#${chapters[0][0]}" data-pp-ch-jump>${L("Leer el caso", "Read the case")} <span aria-hidden="true">↓</span></a>` : ""}
            </div>
          </div>
          ${heroCover}
        </div>
        <div class="pp-wrap">${factsMarkup}</div>
      </header>
      <div class="pp-wrap pp-body">
        ${summarySection}
        ${processSection}
        ${gallerySection}
        ${contributionSection}
        ${learnedSection}
        ${stubSection}
        ${moreSection}
        ${contactBand}
      </div>
    </article>
    <div class="pp-lightbox" hidden role="dialog" aria-modal="true" aria-label="${L("Visor de imágenes", "Image viewer")}">
      <button type="button" class="pp-lb-btn pp-lb-close" aria-label="${L("Cerrar", "Close")}">×</button>
      <button type="button" class="pp-lb-btn pp-lb-prev" aria-label="${L("Anterior", "Previous")}">‹</button>
      <figure><img alt=""><figcaption></figcaption></figure>
      <button type="button" class="pp-lb-btn pp-lb-next" aria-label="${L("Siguiente", "Next")}">›</button>
    </div>`;

  setupProjectPageExtras(target);
}

/* Extras de la ficha: medidas de la cabecera, saltos suaves, visor de imágenes, progreso y sección activa. */
function setupProjectPageExtras(target) {
  const reduced = () =>
    document.documentElement.classList.contains("reduce-motion") ||
    document.documentElement.classList.contains("modo-calma") ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* Altura de la cabecera del sitio y de la barra de la ficha */
  const layout = () => {
    const root = document.querySelector("#project-page");
    if (!root) return;
    const topbar = document.querySelector(".topbar");
    const h = topbar ? Math.round(topbar.getBoundingClientRect().height) : 0;
    root.style.setProperty("--pp-top", `${h}px`);
    const sub = root.querySelector(".pp-subnav");
    root.style.setProperty("--pp-sub", `${sub ? Math.round(sub.getBoundingClientRect().height) : 0}px`);
  };
  layout();

  /* Saltos a secciones */
  target.querySelectorAll('a[href^="#pp-"]').forEach((a) => {
    a.addEventListener("click", (event) => {
      const dest = document.getElementById(a.getAttribute("href").slice(1));
      if (!dest) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      dest.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
      try { history.replaceState(null, "", `#${dest.id}`); } catch (e) {}
    });
  });

  /* Visor de imágenes */
  const lb = target.querySelector(".pp-lightbox");
  const figs = [...target.querySelectorAll("[data-pp-zoom]")];
  let current = -1;
  let opener = null;
  const show = (i) => {
    if (!lb || !figs.length) return;
    current = (i + figs.length) % figs.length;
    const img = figs[current].querySelector("img");
    lb.querySelector("img").src = img.currentSrc || img.src;
    lb.querySelector("img").alt = img.alt;
    lb.querySelector("figcaption").textContent = img.dataset.caption || "";
    lb.classList.toggle("is-single", figs.length < 2);
  };
  const open = (i, from) => {
    opener = from;
    lb.hidden = false;
    document.body.classList.add("pp-lb-open");
    show(i);
    lb.querySelector(".pp-lb-close").focus();
  };
  const close = () => {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    current = -1;
    document.body.classList.remove("pp-lb-open");
    opener?.focus?.();
  };
  figs.forEach((fig, i) => {
    fig.addEventListener("click", () => open(i, fig));
    fig.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i, fig); }
    });
  });
  lb?.querySelector(".pp-lb-close").addEventListener("click", close);
  lb?.querySelector(".pp-lb-prev").addEventListener("click", () => show(current - 1));
  lb?.querySelector(".pp-lb-next").addEventListener("click", () => show(current + 1));
  lb?.addEventListener("click", (e) => { if (e.target === lb) close(); });

  /* Teclado del visor (una sola vez): en captura para que Esc no vuelva a la lista de proyectos */
  if (!window.__ppKeys) {
    window.__ppKeys = true;
    window.addEventListener("keydown", (e) => {
      const box = document.querySelector(".pp-lightbox");
      if (!box || box.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); box.querySelector(".pp-lb-close").click(); }
      else if (e.key === "ArrowLeft") box.querySelector(".pp-lb-prev").click();
      else if (e.key === "ArrowRight") box.querySelector(".pp-lb-next").click();
    }, true);
  }

  /* Progreso de lectura + sección activa (una sola vez) */
  let lastActive = null;
  const update = () => {
    const root = document.querySelector("#project-page");
    const bar = root?.querySelector(".pp-progress i");
    if (!bar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    const links = [...root.querySelectorAll(".pp-chapters a")];
    const sub = root.querySelector(".pp-subnav");
    const line = (sub ? sub.getBoundingClientRect().bottom : 0) + window.innerHeight * 0.18;
    let active = null;
    links.forEach((a) => {
      const sec = document.getElementById(a.dataset.ppCh);
      if (sec && sec.getBoundingClientRect().top <= line) active = a;
    });
    links.forEach((a) => {
      const on = a === active;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    if (active && active !== lastActive) {
      const nav = active.parentElement;
      if (nav && nav.scrollWidth > nav.clientWidth) {
        nav.scrollTo({ left: active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2, behavior: reduced() ? "auto" : "smooth" });
      }
    }
    lastActive = active;
  };
  if (!window.__ppScroll) {
    window.__ppScroll = true;
    let tick = false;
    window.addEventListener("scroll", () => {
      if (tick) return;
      tick = true;
      requestAnimationFrame(() => { tick = false; update(); });
    }, { passive: true });
    window.addEventListener("resize", () => { layout(); update(); });
  }
  update();
  window.addEventListener("load", () => { layout(); update(); }, { once: true });
}
// 14. DOCUMENTACIÓN: archivo de casos (índice de expedientes, documento abierto y ficha de análisis).
let activeDocumentFilter = "all";
let documentQuery = "";
let selectedDocumentIndex = null;
const openedDocuments = new Set();
const missingDocumentPreviews = new Set();

/* Campos de análisis opcionales: solo se muestran si existen en el dato (string o {es, en}). */
const DOCUMENT_ANALYSIS_FIELDS = ["source", "question", "method", "finding", "application"];

const documentCopy = {
  es: {
    indexTitle: "Índice de expedientes",
    indexLabel: "Lista de expedientes",
    sheetLabel: "Documento abierto",
    analysisTitle: "Ficha de análisis",
    searchLabel: "Buscar expediente",
    searchPlaceholder: "Título, proyecto, formato…",
    filterLabel: "Categoría",
    clear: "Limpiar filtros",
    toolbarLabel: "Buscar y filtrar expedientes",
    code: "Código",
    category: "Categoría",
    project: "Proyecto relacionado",
    format: "Formato",
    year: "Año",
    languages: "Idiomas",
    status: "Estado",
    linked: "Enlace disponible",
    unpublished: "Documento por publicar",
    analysis: "Análisis",
    undocumented: "No documentado",
    fields: {
      source: "Fuente",
      question: "Pregunta",
      method: "Método",
      finding: "Hallazgo",
      application: "Aplicación al diseño",
    },
    observations: "Observaciones",
    formTitle: "Formulario de expediente",
    stampLinked: "DOCUMENTO DISPONIBLE",
    stampPending: "POR PUBLICAR",
    previewMissing: "VISTA PREVIA NO DISPONIBLE",
    previewAlt: (title) => `Vista previa de ${title}`,
    viewDocument: "Ver documento",
    noResults: "Ningún expediente coincide con la búsqueda o el filtro.",
    emptySheetTitle: "Sin expediente abierto",
    emptySheet: "Ajusta la búsqueda o limpia los filtros para volver a ver los expedientes.",
    emptyAnalysis: "La ficha se completará cuando haya un expediente abierto.",
    results: (n, total) => `${n} de ${total} expedientes visibles.`,
    opened: (code, title) => `${code} abierto: ${title}.`,
  },
  en: {
    indexTitle: "Case file index",
    indexLabel: "Case file list",
    sheetLabel: "Open document",
    analysisTitle: "Analysis sheet",
    searchLabel: "Search case files",
    searchPlaceholder: "Title, project, format…",
    filterLabel: "Category",
    clear: "Clear filters",
    toolbarLabel: "Search and filter case files",
    code: "Code",
    category: "Category",
    project: "Related project",
    format: "Format",
    year: "Year",
    languages: "Languages",
    status: "Status",
    linked: "Link available",
    unpublished: "Document to be published",
    analysis: "Analysis",
    undocumented: "Not documented",
    fields: {
      source: "Source",
      question: "Question",
      method: "Method",
      finding: "Finding",
      application: "Design application",
    },
    observations: "Remarks",
    formTitle: "Case file form",
    stampLinked: "DOCUMENT AVAILABLE",
    stampPending: "TO BE PUBLISHED",
    previewMissing: "PREVIEW NOT AVAILABLE",
    previewAlt: (title) => `Preview of ${title}`,
    viewDocument: "View document",
    noResults: "No case file matches the search or the filter.",
    emptySheetTitle: "No file open",
    emptySheet: "Adjust the search or clear the filters to see the case files again.",
    emptyAnalysis: "The sheet will be filled in once a case file is open.",
    results: (n, total) => `${n} of ${total} case files visible.`,
    opened: (code, title) => `${code} opened: ${title}.`,
  },
};

const dxText = () => documentCopy[language === "en" ? "en" : "es"];
const dxPad = (value) => String(value).padStart(2, "0");
const dxCode = (index) => `EXP-${dxPad(index + 1)}`;
const dxEsc = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const dxNormalize = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const dxValue = (value) => (value == null || value === "" ? "" : String(tr(value) ?? "").trim());

function getVisibleDocuments() {
  const words = dxNormalize(documentQuery).trim().split(/\s+/).filter(Boolean);
  return documents
    .map((item, index) => ({ item, index }))
    .filter(({ item, index }) => {
      if (activeDocumentFilter !== "all" && item.category !== activeDocumentFilter) return false;
      if (!words.length) return true;
      const haystack = dxNormalize(
        [dxCode(index), tr(item.title), tr(item.project), tr(item.label), tr(item.description), item.format, item.year, item.languages].join(" "),
      );
      return words.every((word) => haystack.includes(word));
    });
}

function announceDocuments(message) {
  const live = $("#documents-status");
  if (!live) return;
  live.textContent = "";
  window.setTimeout(() => {
    live.textContent = message;
  }, 30);
}

function updateDocumentToolbar() {
  const c = dxText();
  const label = $("#documents-search-label");
  const search = $("#documents-search");
  const filterLabel = $("#documents-filter-label");
  const clear = $("#documents-clear");
  const toolbar = $("#documents-toolbar");
  if (label) label.textContent = c.searchLabel;
  if (search) search.placeholder = c.searchPlaceholder;
  if (filterLabel) filterLabel.textContent = c.filterLabel;
  if (toolbar) toolbar.setAttribute("aria-label", c.toolbarLabel);
  if (clear) {
    clear.textContent = c.clear;
    clear.disabled = activeDocumentFilter === "all" && !documentQuery.trim();
  }
}

function renderDocuments(options = {}) {
  const target = $("#documents-grid");
  if (!target) return;
  const c = dxText();
  const visible = getVisibleDocuments();
  const count = $("#documents-count");
  if (count) count.textContent = dxPad(documents.length);

  if (!visible.some((entry) => entry.index === selectedDocumentIndex)) {
    selectedDocumentIndex = visible.length ? visible[0].index : null;
  }
  updateDocumentToolbar();

  const items = visible
    .map(({ item, index }) => {
      const selected = index === selectedDocumentIndex;
      return `<li class="dx-item${selected ? " is-active" : ""}" role="option" id="dx-option-${index}" data-dx-index="${index}" aria-selected="${selected}" tabindex="${selected ? 0 : -1}">
        <span class="dx-item-code">${dxCode(index)}</span>
        <span class="dx-item-main">
          <span class="dx-item-title">${dxEsc(tr(item.title))}</span>
          <span class="dx-item-cat">${dxEsc(tr(item.label))} · ${dxEsc(item.year)}</span>
        </span>
        <span class="dx-item-mark" aria-hidden="true">▶</span>
      </li>`;
    })
    .join("");
  const list = visible.length
    ? `<ul class="dx-list" id="dx-list" role="listbox" aria-orientation="vertical" aria-label="${dxEsc(c.indexLabel)}">${items}</ul>`
    : `<div class="dx-empty"><p>${dxEsc(c.noResults)}</p></div>`;

  target.innerHTML = `
    <div class="dx-desk">
      <section class="dx-panel dx-index" aria-labelledby="dx-index-title">
        <header class="dx-panel-head">
          <span class="dx-panel-no" aria-hidden="true">01</span>
          <h3 id="dx-index-title">${dxEsc(c.indexTitle)}</h3>
          <span class="dx-panel-meta">${dxPad(visible.length)} / ${dxPad(documents.length)}</span>
        </header>
        ${list}
      </section>
      <section class="dx-sheet" id="dx-sheet" aria-label="${dxEsc(c.sheetLabel)}"></section>
      <aside class="dx-panel dx-analysis" id="dx-analysis" aria-label="${dxEsc(c.analysisTitle)}"></aside>
    </div>`;

  renderDocumentSheet(false);
  renderDocumentAnalysis();

  const listNode = $("#dx-list");
  if (listNode) {
    listNode.addEventListener("click", (event) => {
      const option = event.target.closest(".dx-item");
      if (option) selectDocument(Number(option.dataset.dxIndex), { user: true, scroll: event.detail > 0 });
    });
    listNode.addEventListener("keydown", (event) => {
      const option = event.target.closest(".dx-item");
      if (!option) return;
      const options = [...listNode.querySelectorAll(".dx-item")];
      const position = options.indexOf(option);
      let next = null;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") next = options[Math.min(options.length - 1, position + 1)];
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = options[Math.max(0, position - 1)];
      else if (event.key === "Home") next = options[0];
      else if (event.key === "End") next = options[options.length - 1];
      if (next) {
        event.preventDefault();
        options.forEach((node) => { node.tabIndex = node === next ? 0 : -1; });
        next.focus();
        return;
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectDocument(Number(option.dataset.dxIndex), { user: true });
      }
    });
  }

  if (options.announce) announceDocuments(c.results(visible.length, documents.length));
}

function selectDocument(index, { user = false, scroll = false } = {}) {
  if (!documents[index]) return;
  selectedDocumentIndex = index;
  document.querySelectorAll("#dx-list .dx-item").forEach((option) => {
    const active = Number(option.dataset.dxIndex) === index;
    option.setAttribute("aria-selected", String(active));
    option.classList.toggle("is-active", active);
    option.tabIndex = active ? 0 : -1;
  });
  renderDocumentSheet(user);
  renderDocumentAnalysis();
  if (!user) return;

  const c = dxText();
  announceDocuments(c.opened(dxCode(index), tr(documents[index].title)));
  claimDocumentProgress(index);
  if (scroll && window.matchMedia("(max-width: 1000px)").matches) {
    const sheet = $("#dx-sheet");
    const top = sheet ? sheet.getBoundingClientRect().top : 0;
    if (sheet && (top > window.innerHeight * 0.7 || top < 0)) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      sheet.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    }
  }
}

/* Recompensas existentes (mismas claves que el antiguo mapa): idempotentes, no se duplican al reabrir. */
function claimDocumentProgress(index) {
  const game = window.pmmGame;
  if (!game) return;
  openedDocuments.add(index);
  game.claim("room:" + index, 2);
  if (openedDocuments.size >= documents.length) {
    game.claim("map_all", 10);
  }
}

function renderDocumentSheet(animate) {
  const host = $("#dx-sheet");
  if (!host) return;
  const c = dxText();
  const index = selectedDocumentIndex;
  const item = documents[index];

  if (!item) {
    host.innerHTML = `<div class="dx-empty dx-empty--sheet">
      <b>${dxEsc(c.emptySheetTitle)}</b>
      <p>${dxEsc(c.emptySheet)}</p>
      <button type="button" class="dx-btn dx-btn--ink" data-dx-clear>${dxEsc(c.clear)}</button>
    </div>`;
    return;
  }

  const title = tr(item.title);
  const linked = Boolean(item.url);
  const action = linked
    ? `<a class="dx-btn dx-btn--doc" href="${dxEsc(item.url)}" target="_blank" rel="noopener noreferrer">${dxEsc(c.viewDocument)} ↗</a>`
    : `<button type="button" class="dx-btn dx-btn--doc" disabled aria-disabled="true">${dxEsc(c.viewDocument)}</button><p class="dx-pending">${dxEsc(tr("Documento por publicar"))}</p>`;
  host.innerHTML = `<article class="dx-paper${animate ? " is-opening" : ""}" aria-labelledby="dx-sheet-title">
    <header class="dx-tab"><span class="dx-tab-code">${dxCode(index)}</span><span class="dx-tab-cat">${dxEsc(tr(item.label))}</span></header>
    <span class="dx-corner" aria-hidden="true"></span>
    <span class="dx-clip" aria-hidden="true"></span>
    <div class="dx-formhead">
      <span class="dx-formtitle">${dxEsc(c.formTitle)}</span>
      <span class="dx-barcode" aria-hidden="true"></span>
      <span class="dx-formno">Nº ${dxPad(index + 1)}</span>
    </div>
    <span class="dx-stamp${linked ? "" : " is-pending"}" aria-hidden="true">${dxEsc(linked ? c.stampLinked : c.stampPending)}</span>
    <p class="dx-kicker">${dxEsc(tr(item.label))} · ${dxEsc(item.year)}</p>
    <h3 id="dx-sheet-title">${dxEsc(title)}</h3>
    <figure class="dx-photo${missingDocumentPreviews.has(index) ? " has-no-preview" : ""}">
      <img src="${dxEsc(item.image)}" alt="${dxEsc(c.previewAlt(title))}" loading="lazy" decoding="async">
      <span class="dx-photo-empty" aria-hidden="true">${dxEsc(c.previewMissing)}</span>
      <figcaption>${dxEsc(item.format)}</figcaption>
    </figure>
    <p class="dx-body">${dxEsc(tr(item.description))}</p>
    <div class="dx-actions">
      ${action}
    </div>
  </article>`;

  const image = host.querySelector(".dx-photo img");
  if (image) {
    const markMissing = () => {
      image.closest(".dx-photo")?.classList.add("has-no-preview");
      if (!missingDocumentPreviews.has(index)) {
        missingDocumentPreviews.add(index);
        if (selectedDocumentIndex === index) renderDocumentAnalysis();
      }
    };
    image.addEventListener("error", markMissing, { once: true });
    if (image.complete && !image.naturalWidth) markMissing();
  }
}

function renderDocumentAnalysis() {
  const host = $("#dx-analysis");
  if (!host) return;
  const c = dxText();
  const index = selectedDocumentIndex;
  const item = documents[index];
  const head = `<header class="dx-panel-head">
    <span class="dx-panel-no" aria-hidden="true">03</span>
    <h3>${dxEsc(c.analysisTitle)}</h3>
  </header>`;

  if (!item) {
    host.innerHTML = `${head}<div class="dx-empty dx-empty--soft"><p>${dxEsc(c.emptyAnalysis)}</p></div>`;
    return;
  }

  const row = (label, value, muted) =>
    `<div class="dx-row"><dt>${dxEsc(label)}</dt><dd${muted ? ' class="is-muted"' : ""}>${dxEsc(value || c.undocumented)}</dd></div>`;
  const status = item.url
    ? `<span class="dx-chip dx-chip--ok">↗ ${dxEsc(c.linked)}</span>`
    : `<span class="dx-chip">○ ${dxEsc(tr("Documento por publicar"))}</span>`;
  const extra = DOCUMENT_ANALYSIS_FIELDS
    .map((key) => ({ key, value: dxValue(item[key]) }))
    .filter((entry) => entry.value);
  const analysisRows = extra.length
    ? extra.map((entry) => row(c.fields[entry.key], entry.value)).join("")
    : row(c.analysis, c.undocumented, true);
  const remarks = [];

  host.innerHTML = `${head}
    <dl class="dx-rows">
      ${row(c.code, dxCode(index))}
      ${row(c.category, dxValue(item.label))}
      ${row(c.project, dxValue(item.project))}
      ${row(c.format, item.format)}
      ${row(c.year, item.year)}
      ${row(c.languages, item.languages)}
      <div class="dx-row"><dt>${dxEsc(c.status)}</dt><dd>${status}</dd></div>
    </dl>
    <p class="dx-subhead">${dxEsc(c.analysis)}</p>
    <dl class="dx-rows">${analysisRows}</dl>
    ${remarks.length ? `<div class="dx-obs"><p class="dx-obs-title">${dxEsc(c.observations)}</p><ul>${remarks.map((text) => `<li>${dxEsc(text)}</li>`).join("")}</ul></div>` : ""}`;
}

function setupDocumentFilters() {
  if (setupDocumentFilters.bound) return;
  setupDocumentFilters.bound = true;
  const filters = [...document.querySelectorAll("[data-document-filter]")];
  const search = $("#documents-search");
  const clear = $("#documents-clear");
  const archive = $("#documents-grid");

  const syncButtons = () =>
    filters.forEach((button) => {
      const active = button.dataset.documentFilter === activeDocumentFilter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  syncButtons();

  filters.forEach((button) =>
    button.addEventListener("click", () => {
      activeDocumentFilter = button.dataset.documentFilter;
      syncButtons();
      renderDocuments({ announce: true });
    }),
  );
  search?.addEventListener("input", () => {
    documentQuery = search.value;
    renderDocuments({ announce: true });
  });
  clear?.addEventListener("click", () => {
    activeDocumentFilter = "all";
    documentQuery = "";
    if (search) search.value = "";
    syncButtons();
    renderDocuments({ announce: true });
    search?.focus();
  });
  archive?.addEventListener("click", (event) => {
    if (event.target.closest("[data-dx-clear]")) {
      clear?.click();
    }
  });
}

// 15. MOVIMIENTO AL DESPLAZAR: observadores y estadísticas.
function setupScrollAnimations() {
  setupMobileScrollHover();
  const statsTarget = $("#about-stats");
  if (statsTarget && "IntersectionObserver" in window) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateStatsCounter();
          statsObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.3 },
    );
    statsObserver.observe(statsTarget);
  } else if (statsTarget) {
    animateStatsCounter();
  }
  const aboutRevealItems = document.querySelectorAll(".cs-reveal");
  if (aboutRevealItems.length && "IntersectionObserver" in window) {
    const aboutObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.18 },
    );
    aboutRevealItems.forEach((item) => aboutObserver.observe(item));
  } else {
    aboutRevealItems.forEach((item) => item.classList.add("is-visible"));
  }

}

// 16. TARJETAS TÁCTILES: activa feedback visual en móvil.
function setupMobileScrollHover() {
  setupMobileScrollHover.observer?.disconnect();

  if (
    !window.matchMedia("(max-width: 800px)").matches ||
    !("IntersectionObserver" in window)
  ) {
    return;
  }

  const cards = document.querySelectorAll(
    ".crt-unit, .document-card",
  );
  if (!cards.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-scroll-active", entry.isIntersecting);
      });
    },
    {
      rootMargin: "-38% 0px -38% 0px",
      threshold: 0,
    },
  );

  cards.forEach((card) => observer.observe(card));
  setupMobileScrollHover.observer = observer;
}

// 17. SOBRE MÍ: selector de enfoque y contadores.
const aboutState = {
  focus: MASCOTS[savedMascotFocus] ? savedMascotFocus : "narrative",
  bound: false,
  statsDone: false,
};

const padAboutNumber = (value) => String(value).padStart(2, "0");

const aboutFocusIcons = {
  story: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M8 7h8M8 11h6"/></svg>`,
  systems: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><circle cx="6" cy="6" r="2.3"/><circle cx="18" cy="7" r="2.3"/><circle cx="12" cy="18" r="2.3"/><path d="M8.2 6.6 15.7 7M7.4 8l3.4 7.7M16.6 9.2l-3.3 6.5"/></svg>`,
  prototype: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="1"/><path d="M10 8.5 16 12l-6 3.5z"/></svg>`,
};

const aboutPassiveIcons = {
  loop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M20 11a8 8 0 0 0-13.7-5.6L4 7.6"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 13.7 5.6L20 16.4"/><path d="M20 20v-4h-4"/></svg>`,
  hybrid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" focusable="false"><circle cx="9" cy="12" r="5.2"/><circle cx="15" cy="12" r="5.2"/></svg>`,
  team: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><circle cx="9" cy="8" r="3"/><path d="M3.5 20c0-3 2.5-5.4 5.5-5.4s5.5 2.4 5.5 5.4"/><circle cx="17" cy="9" r="2.2"/><path d="M16 14.2c2.6.2 4.5 2.3 4.5 4.8"/></svg>`,
};

const aboutStatIcons = {
  projects: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M12 3 3.5 7.5 12 12l8.5-4.5z"/><path d="m3.5 12 8.5 4.5 8.5-4.5"/><path d="m3.5 16.5 8.5 4.5 8.5-4.5"/></svg>`,
  awards: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M8 3h8v6a4 4 0 0 1-8 0z"/><path d="M8 5H4v2a4 4 0 0 0 4 4M16 5h4v2a4 4 0 0 1-4 4"/><path d="M12 13v4M8 21h8M9 17h6v4H9z"/></svg>`,
  languages: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.7 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.7-3.8-9S9.5 5.5 12 3z"/></svg>`,
};

function getAboutFocus(id) {
  const focuses = siteCopy.about.character.focuses;
  return focuses.find((focus) => focus.id === id) || focuses[0];
}

function renderAboutStats() {
  const target = $("#about-stats");
  if (!target) return;
  const stats = [
    { key: "projects", value: projects.filter((project) => project.published !== false).length, href: "#projects", icon: "projects" },
    { key: "awards", value: awards.length, href: "#awards", icon: "awards" },
    { key: "languages", value: "ES/EN", icon: "languages" },
  ];

  target.innerHTML = stats
    .map((stat) => {
      const copy = siteCopy.about.stats[stat.key];
      const isCount = typeof stat.value === "number";
      const finalValue = isCount ? padAboutNumber(stat.value) : stat.value;
      const displayValue = isCount && !aboutState.statsDone ? "00" : finalValue;
      const tag = stat.href ? "a" : "div";
      const href = stat.href ? ` href="${stat.href}"` : "";
      return `
        <${tag} class="cs-stat${isCount ? "" : " cs-stat--lang"}"${href}>
          <span class="cs-stat-head">
            <span class="cs-stat-icon" aria-hidden="true">${aboutStatIcons[stat.icon]}</span>
            <span class="cs-stat-label">${tr(copy.label)}</span>
            ${stat.href ? '<span class="cs-stat-arrow" aria-hidden="true">↗</span>' : ""}
          </span>
          <strong class="cs-stat-value"${isCount ? ` data-count="${stat.value}"` : ""}>${displayValue}</strong>
          <span class="cs-stat-detail">${tr(copy.detail)}</span>
        </${tag}>`;
    })
    .join("");
}

function setAboutStatsFinal() {
  document.querySelectorAll(".cs-stat-value[data-count]").forEach((node) => {
    node.textContent = padAboutNumber(Number(node.dataset.count));
  });
}

function renderAboutCharacter() {
  const focusTarget = $("#about-focus");
  const attributesTarget = $("#about-attributes");
  const passivesTarget = $("#about-passives");
  if (!focusTarget) return;
  const characterCopy = siteCopy.about.character;

  focusTarget.innerHTML = characterCopy.focuses
    .map(
      (focus) => `
        <button
          type="button"
          class="cs-focus-btn"
          role="radio"
          aria-checked="false"
          tabindex="-1"
          data-focus="${focus.id}"
          style="--focus-accent:${focus.accent};--focus-soft:${focus.soft}"
        >
          <span class="cs-focus-mascot" aria-hidden="true">
            <img src="${MASCOTS[focus.id]?.still || ""}" alt="" width="64" height="64" draggable="false" decoding="async" />
          </span>
          <span class="cs-focus-icon" aria-hidden="true">${aboutFocusIcons[focus.icon] || ""}</span>
          <span class="cs-focus-name">${tr(focus.name)}</span>
        </button>`,
    )
    .join("");

  if (attributesTarget) attributesTarget.innerHTML = characterCopy.attributes
    .map(
      (attribute) => `
        <div class="cs-attr" data-attribute="${attribute.id}">
          <div class="cs-attr-head">
            <span class="cs-attr-name">${tr(attribute.name)}</span>
            <span class="cs-attr-value"><span data-attr-value>00</span><span class="sr-only"> / 10</span></span>
          </div>
          <div class="cs-attr-pips" aria-hidden="true">
            ${Array.from({ length: 10 }, (_, index) => `<i style="--i:${index}"></i>`).join("")}
          </div>
          <span class="cs-attr-detail">${tr(attribute.detail)}</span>
        </div>`,
    )
    .join("");

  if (passivesTarget) passivesTarget.innerHTML = characterCopy.passives
    .map(
      (passive) => `
        <article class="cs-passive">
          <span class="cs-passive-icon" aria-hidden="true">${aboutPassiveIcons[passive.icon] || ""}</span>
          <div class="cs-passive-copy">
            <strong>${tr(passive.title)}</strong>
            <p>${tr(passive.text)}</p>
          </div>
        </article>`,
    )
    .join("");

  if (!aboutState.bound) setupAboutCharacter();
  setAboutFocus(aboutState.focus, { initial: true });
}

// Mascotas de las tarjetas de enfoque: la activa (o la que tiene el ratón encima) se anima; el resto queda estática.
function syncFocusMascots(hoverButton = null) {
  document.querySelectorAll(".cs-focus-btn").forEach((button) => {
    const img = button.querySelector(".cs-focus-mascot img");
    const mascot = MASCOTS[button.dataset.focus];
    if (!img || !mascot) return;
    const animated = !document.documentElement.classList.contains("modo-calma") && (button.getAttribute("aria-checked") === "true" || button === hoverButton); // modo-calma: mascotas quietas
    const wanted = animated ? mascot.idle : mascot.still;
    if (img.getAttribute("src") !== wanted) img.setAttribute("src", wanted);
  });
}

function setAboutFocus(id, options = {}) {
  const focus = getAboutFocus(id);
  aboutState.focus = focus.id;

  const section = $("#about");
  if (section) section.dataset.focus = focus.id;

  window.pmmSetMascot?.(focus.id);

  document.querySelectorAll(".cs-focus-btn").forEach((button) => {
    const isActive = button.dataset.focus === focus.id;
    button.setAttribute("aria-checked", String(isActive));
    button.tabIndex = isActive ? 0 : -1;
  });
  syncFocusMascots();

  const description = $("#about-focus-desc");
  if (description) {
    description.innerHTML = `<strong>${tr(focus.tagline)}.</strong> ${tr(focus.text)}`;
    if (!options.initial) {
      description.classList.remove("is-changing");
      void description.offsetWidth;
      description.classList.add("is-changing");
    }
  }

  document.querySelectorAll(".cs-attr").forEach((row) => {
    const attributeId = row.dataset.attribute;
    const value = focus.affinity[attributeId] ?? 0;
    const isCore = focus.core.includes(attributeId);
    row.classList.toggle("is-core", isCore);

    const valueNode = row.querySelector("[data-attr-value]");
    if (valueNode) valueNode.textContent = padAboutNumber(value);

    row.querySelectorAll(".cs-attr-pips i").forEach((pip, index) => {
      pip.classList.toggle("is-on", index < value);
    });
  });
}

function animateStatsCounter() {
  if (aboutState.statsDone) {
    setAboutStatsFinal();
    return;
  }

  const nodes = document.querySelectorAll(".cs-stat-value[data-count]");
  if (!nodes.length) return;

  if (document.documentElement.classList.contains("modo-calma") /* modo-calma: contadores directamente en su valor final */) {
    setAboutStatsFinal();
    aboutState.statsDone = true;
    return;
  }

  let pending = nodes.length;
  nodes.forEach((node, index) => {
    const target = Number(node.dataset.count);
    if (!Number.isFinite(target)) {
      pending -= 1;
      return;
    }
    const duration = 1100;
    const start = performance.now() + index * 130;
    const tick = (now) => {
      const progress = Math.max(0, Math.min(1, (now - start) / duration));
      const eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = padAboutNumber(Math.round(target * eased));
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        node.textContent = padAboutNumber(target);
        pending -= 1;
        if (pending <= 0) aboutState.statsDone = true;
      }
    };
    requestAnimationFrame(tick);
  });
}

function setupAboutCharacter() {
  const section = $("#about");
  const focusTarget = $("#about-focus");
  if (!section || !focusTarget) return;
  aboutState.bound = true;

  focusTarget.addEventListener("click", (event) => {
    const button = event.target.closest(".cs-focus-btn");
    if (!button) return;
    setAboutFocus(button.dataset.focus);
  });

  focusTarget.addEventListener("pointerover", (event) => {
    const button = event.target.closest(".cs-focus-btn");
    if (button) syncFocusMascots(button);
  });
  focusTarget.addEventListener("pointerleave", () => syncFocusMascots());
  focusTarget.addEventListener("focusin", (event) => {
    const button = event.target.closest(".cs-focus-btn");
    if (button) syncFocusMascots(button);
  });
  focusTarget.addEventListener("focusout", () => syncFocusMascots());

  focusTarget.addEventListener("keydown", (event) => {
    const buttons = [...focusTarget.querySelectorAll(".cs-focus-btn")];
    if (!buttons.length) return;
    const currentIndex = Math.max(
      0,
      buttons.findIndex((button) => button.dataset.focus === aboutState.focus),
    );
    let nextIndex = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % buttons.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = buttons.length - 1;
    }
    if (nextIndex === null || !buttons[nextIndex]) return;
    event.preventDefault();
    setAboutFocus(buttons[nextIndex].dataset.focus);
    buttons[nextIndex].focus();
  });

  const portrait = $("#cs-portrait");
  const portraitImage = $(".cs-portrait-img");
  if (portrait && portraitImage) {
    const showFallback = () => portrait.classList.add("is-missing");
    const showPortrait = () => portrait.classList.remove("is-missing");
    portraitImage.addEventListener("error", showFallback);
    portraitImage.addEventListener("load", showPortrait);
    if (portraitImage.getAttribute("src")) {
      if (portraitImage.complete && portraitImage.naturalWidth === 0) showFallback();
      if (portraitImage.complete && portraitImage.naturalWidth > 0) showPortrait();
    }
  }

  const reducedMotion = false /* animaciones siempre activas, aunque el sistema pida reducir movimiento */;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  if (reducedMotion || !finePointer) return;

  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;
  let spotX = 0;
  let spotY = 0;
  section.addEventListener("pointermove", (event) => {
    const rect = section.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX = (event.clientX - rect.left) / rect.width - 0.5;
    pointerY = (event.clientY - rect.top) / rect.height - 0.5;
    spotX = event.clientX - rect.left;
    spotY = event.clientY - rect.top;
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      section.style.setProperty("--mx", pointerX.toFixed(3));
      section.style.setProperty("--my", pointerY.toFixed(3));
      section.style.setProperty("--spot-x", `${spotX.toFixed(0)}px`);
      section.style.setProperty("--spot-y", `${spotY.toFixed(0)}px`);
    });
  });
  section.addEventListener("pointerleave", () => {
    const rect = section.getBoundingClientRect();
    section.style.setProperty("--mx", "0");
    section.style.setProperty("--my", "0");
    section.style.setProperty("--spot-x", `${Math.round(rect.width / 2)}px`);
    section.style.setProperty("--spot-y", `${Math.round(rect.height * 0.35)}px`);
  });
}

// 18. TRADUCCIÓN: aplica textos, metadatos y atributos accesibles.
const gameCopy = {
  score: { es: "Puntos de Rebote", en: "Bounce points" },
  freeze: { es: "⏸️ Congelar física", en: "⏸️ Freeze physics" },
  resume: { es: "▶️ Reanudar física", en: "▶️ Resume physics" },
  play: { es: "🕹️ Jugar con físicas", en: "🕹️ Play with physics" },
  exit: { es: "✕ Salir", en: "✕ Exit" },
  record: { es: "Récord", en: "High score" },
  resetTitle: { es: "Reiniciar récord", en: "Reset high score" },
  resetConfirm: { es: "¿Deseas reiniciar tu récord a 0?", en: "Do you want to reset your high score to 0?" },
};

function updatePhysicsLanguage() {
  const english = language === "en";
  const scoreLabel = document.querySelector(".score-label");
  const freeze = document.querySelector("#physics-freeze-btn");
  const arcade = document.querySelector("#arcade-toggle-btn");
  const close = document.querySelector("#arcade-close-btn");
  const highScore = document.querySelector("#physics-highscore-wrapper");
  const resetRecord = document.querySelector("#reset-record-btn");
  const multiplier = document.querySelector("#physics-multiplier-badge");
  if (scoreLabel) scoreLabel.textContent = gameCopy.score[language];
  if (freeze) freeze.textContent = freeze.classList.contains("is-frozen") ? gameCopy.resume[language] : gameCopy.freeze[language];
  if (arcade) arcade.textContent = gameCopy.play[language];
  if (close) close.textContent = gameCopy.exit[language];
  if (resetRecord) resetRecord.title = gameCopy.resetTitle[language];
  if (multiplier) multiplier.textContent = english ? "x2 ACTIVE" : "x2 ACTIVO";
  if (highScore) {
    highScore.firstChild.textContent = `${gameCopy.record[language]}: `;
    const valueElement = document.querySelector("#high-score-display");
    if (valueElement) valueElement.title = english ? "Double-click to reset the high score" : "Haz doble clic para reiniciar el récord";
  }
}

function applyStaticLanguage() {
  const set = (selector, value) => {
    const node = $(selector);
    if (node && value != null) node.innerHTML = tr(value);
  };
  const c = siteCopy;
  const english = language === "en";
  updatePhysicsLanguage();
  document.documentElement.lang = language;
  document.title = "Pablo · Game Design / Dev";
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute("content", tr(c.metaDescription));
  set('.main-nav a[href$="#about"]', c.nav.about);
  set('.main-nav a[href$="#skills"]', c.nav.skills);
  set('.main-nav a[href$="#projects"]', c.nav.projects);
  set('.main-nav a[href$="#documents"]', c.nav.documents);
  set('.main-nav a[href$="#awards"]', c.nav.awards);
  set('.main-nav a[href$="#experience"]', c.nav.experience);
  set('.main-nav a[href$="#contact"]', c.nav.contact);
  set(".hero-section .eyebrow", c.hero.eyebrow);
  set(".hero-section h1", c.hero.title);
  set(".hero-lede", c.hero.lede);
  set(".hero-copy .button", c.hero.button);
  set("#about .eyebrow", c.about.eyebrow);
  set(".cs-quote", c.about.title);
  set(".about-status-copy", c.about.character.status);
  set(".about-character-role-copy", c.about.character.role);
  const aboutBio = document.querySelectorAll(".about-bio-copy");
  if (aboutBio[0]) aboutBio[0].innerHTML = tr(c.about.character.profile);
  if (aboutBio[1]) aboutBio[1].innerHTML = tr(c.about.character.profileTwo);
  set(".cs-focus-head .cs-label", c.about.character.focusLabel);
  set(".about-attributes-label", c.about.character.attributesLabel);
  set(".about-passives-label", c.about.character.passivesLabel);
  renderAboutCharacter();
  renderAboutStats();
  $("#about-focus")?.setAttribute(
    "aria-label",
    english ? "Design focus" : "Enfoque de diseño",
  );
  $("#about-attributes")?.setAttribute(
    "aria-label",
    english ? "Core attributes" : "Atributos principales",
  );
  set("#skills .eyebrow", c.skills.eyebrow);
  set("#skills h2", c.skills.title);
  set("#skills .section-intro", c.skills.intro);
  set("#projects .eyebrow", c.projects.eyebrow);
  set("#projects h2", c.projects.title);
  set("#projects .section-intro", c.projects.intro);
  set("#documents .eyebrow", c.documents.eyebrow);
  set("#documents h2", c.documents.title);
  set("#documents .section-intro > p", c.documents.intro);
  set(".documents-definition", c.documents.definition);
  document.querySelectorAll("[data-document-filter]").forEach((button) => {
    const key = button.dataset.documentFilter;
    if (c.documents.filters[key])
      button.textContent = tr(c.documents.filters[key]);
  });
  set("#awards .eyebrow", c.awards.eyebrow);
  set("#awards h2", c.awards.title);
  set("#awards .section-intro", c.awards.intro);
  set("#experience .eyebrow", c.experience.eyebrow);
  set("#experience h2", c.experience.title);
  set("#experience .section-intro", c.experience.intro);
  set("#contact .eyebrow", c.contact.eyebrow);
  set("#contact h2", c.contact.title);
  set("#contact p:not(.eyebrow)", c.contact.body);
  set("#contact .button", c.contact.button);
  set(".contact-links a", "✉ Email");
  set(".contact-links .contact-pending:nth-child(2)", c.contact.github);
  set(".contact-links .contact-pending:nth-child(3)", c.contact.cv);
  set(".footer span:nth-child(2)", c.footer.description);
  set(".footer a", c.footer.back);
  $(".brand")?.setAttribute("aria-label", english ? "Go to home" : "Ir al inicio");
  $(".language-switcher")?.setAttribute("aria-label", english ? "Change language" : "Cambiar idioma");
  $(".main-nav")?.setAttribute("aria-label", english ? "Main navigation" : "Navegación principal");
  $(".hero-visual")?.setAttribute("aria-label", english ? "Dark grid of a video game level" : "Cuadrícula oscura de un nivel de videojuego");
  $(".physics-freeze-btn")?.setAttribute("aria-label", english ? "Freeze floating cards" : "Pausar movimiento de recuadros");
  $(".cs-portrait-img")?.setAttribute(
    "alt",
    english ? "Portrait of Pablo Menéndez-Morán" : "Retrato de Pablo Menéndez-Morán",
  );
  $(".brand-character")?.setAttribute("alt", english ? "Pablo's character" : "Personaje de Pablo");
  const physicsAlt = english
    ? ["Programming", "Design", "Experience", "Video games", "Bonus star"]
    : ["Programación", "Diseño", "Experiencia", "Videojuegos", "Estrella Bonus"];
  document.querySelectorAll(".physics-item").forEach((item, index) => {
    if (physicsAlt[index]) item.setAttribute("alt", physicsAlt[index]);
  });
  $(".documents-stats")?.setAttribute("aria-label", english ? "Archive summary" : "Resumen del archivo");
  $(".documents-stats span:nth-child(1) small")?.replaceChildren(document.createTextNode(english ? "files" : "expedientes"));
  $(".documents-stats span:nth-child(2) small")?.replaceChildren(document.createTextNode(english ? "archive" : "archivo"));
  $(".documents-stats span:nth-child(3) small")?.replaceChildren(document.createTextNode(english ? "languages" : "idiomas"));
  const closeButton = $("#modal-close");
  if (closeButton)
    closeButton.setAttribute(
      "aria-label",
      english ? "Close window" : "Cerrar ventana",
    );
  const mobileToggle = $(".mobile-toggle");
  if (mobileToggle)
    mobileToggle.setAttribute(
      "aria-label",
      english ? "Open navigation" : "Abrir navegación",
    );
}

// 19. MODALES: selectores compartidos y apertura/cierre.
const $ = (selector) => document.querySelector(selector);

const modalBackdrop = $("#modal-backdrop");

const modalContent = $("#modal-content");

let modalScrollLockState = null;

function lockPageScrollForModal() {
  if (modalScrollLockState) return;

  const root = document.documentElement;
  const body = document.body;
  const scrollY = window.scrollY;
  const scrollbarWidth = window.innerWidth - root.clientWidth;
  const currentPaddingRight =
    Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;

  modalScrollLockState = {
    scrollY,
    rootOverflow: root.style.overflow,
    bodyOverflow: body.style.overflow,
    bodyPosition: body.style.position,
    bodyTop: body.style.top,
    bodyLeft: body.style.left,
    bodyRight: body.style.right,
    bodyWidth: body.style.width,
    bodyPaddingRight: body.style.paddingRight,
  };

  root.style.overflow = "hidden";
  body.style.overflow = "hidden";
  body.style.position = "fixed";
  body.style.top = `-${scrollY}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  if (scrollbarWidth > 0) {
    body.style.paddingRight = `${currentPaddingRight + scrollbarWidth}px`;
  }
}

function unlockPageScrollForModal() {
  if (!modalScrollLockState) return;

  const state = modalScrollLockState;
  modalScrollLockState = null;

  const root = document.documentElement;
  const body = document.body;
  root.style.overflow = state.rootOverflow;
  body.style.overflow = state.bodyOverflow;
  body.style.position = state.bodyPosition;
  body.style.top = state.bodyTop;
  body.style.left = state.bodyLeft;
  body.style.right = state.bodyRight;
  body.style.width = state.bodyWidth;
  body.style.paddingRight = state.bodyPaddingRight;
  window.scrollTo(0, state.scrollY);
}

function closeModal() {
  if (!modalBackdrop || !modalContent) return;
  modalBackdrop.hidden = true;
  modalContent.innerHTML = "";
  unlockPageScrollForModal();
  pmmSound.play("close");
}

function openModal(content) {
  if (!modalBackdrop || !modalContent) return;
  modalContent.innerHTML = content;
  modalBackdrop.hidden = false;
  lockPageScrollForModal();
  $("#modal-close").focus();
  pmmSound.play("open");
}

// Masonry responsive para mantener las tarjetas pegadas sin huecos entre filas.
let projectMasonryObserver = null;
let projectMasonryFrame = 0;

function layoutProjectMasonry() {
  const list = $("#projects-list");
  if (!list) return;

  /* casilleros vacíos para completar la última fila de la estantería */
  list.querySelectorAll(".gbc-empty").forEach((e) => e.remove());
  const shelfCols = window.matchMedia("(min-width: 801px)").matches ? 3 : 1;
  const shelfCount = list.querySelectorAll(".game-box-card").length;
  for (let i = 0; shelfCount && i < (shelfCols - (shelfCount % shelfCols)) % shelfCols; i++) {
    const slot = document.createElement("div");
    slot.className = "gbc-empty"; slot.setAttribute("aria-hidden", "true");
    slot.dataset.label = language === "en" ? "COMING SOON" : "PRÓXIMAMENTE";
    slot.innerHTML = '<span class="gbc-plank"></span>';
    list.appendChild(slot);
  }
  const cards = [...list.querySelectorAll(".game-box-card")];
  const listStyles = getComputedStyle(list);
  const useMasonry = window.matchMedia("(min-width: 801px)").matches && listStyles.display === "grid";

  cards.forEach((card) => card.style.removeProperty("grid-row-end"));
  if (!useMasonry) return;

  const rowHeight = Number.parseFloat(listStyles.gridAutoRows) || 1;
  const spans = cards.map((card) => {
    const marginBottom = Number.parseFloat(getComputedStyle(card).marginBottom) || 0;
    return Math.max(
      1,
      Math.ceil((card.getBoundingClientRect().height + marginBottom) / rowHeight),
    );
  });

  cards.forEach((card, index) => {
    card.style.gridRowEnd = `span ${spans[index]}`;
  });
}

function scheduleProjectMasonry() {
  if (projectMasonryFrame) cancelAnimationFrame(projectMasonryFrame);
  projectMasonryFrame = requestAnimationFrame(() => {
    projectMasonryFrame = 0;
    layoutProjectMasonry();
  });
}

window.addEventListener("resize", scheduleProjectMasonry, { passive: true });

// 21. RENDER — PROYECTOS: cartuchos retro para videojuegos y cajas con barra de iconos para juegos de mesa/cartas.
function renderProjects() {
  const target = $("#projects-list");
  if (!target) return;
  target.classList.remove("projects-list");
  target.classList.add("crt-shelf");

  const L = (es, en) => (language === "en" ? en : es);
  const esc = (value) =>
    String(value ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const isPlaceholder = (value) =>
    /^(añadir|add |explica |explain |presenta |introduce |contenido por completar|content to complete)/i.test(
      (value || "").trim(),
    );
  const isTouch = window.matchMedia("(hover: none)").matches;
  const hint = `<p class="crt-hint">${
    isTouch
      ? L("Desliza: el cartucho que queda en el centro se inserta solo.", "Scroll: the cartridge in the middle slots in by itself.")
      : L("Pasa el cursor por un cartucho para insertarlo en la consola.", "Hover a cartridge to slot it into the console.")
  }</p>`;

  /* Iconos (trazo fino) para la barra lateral de las cajas de juegos de mesa */
  const RULE_ICONS = {
    role: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.4"/><path d="M5 20c0-4 3-6.4 7-6.4s7 2.4 7 6.4"/></svg>',
    Estado: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 5h11l-2.5 3.5L17 12H6"/></svg>',
    Año: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="1.5"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
    Herramientas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5a4 4 0 0 0 4.9 4.9L10 20.8a2.1 2.1 0 0 1-3-3z"/><path d="M14.5 6.5 17 4l3 3-2.5 2.5"/></svg>',
    Género: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12V5h7l9 9-7 7z"/><circle cx="8.2" cy="8.7" r="1.2"/></svg>',
    Equipo: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 20c0-3 2.5-5.4 5.5-5.4s5.5 2.4 5.5 5.4"/><circle cx="17" cy="9" r="2.2"/><path d="M16 14.2c2.6.2 4.5 2.3 4.5 4.8"/></svg>',
  };
  const isBoardGame = (project) =>
    project.kind === "board" ||
    /juego de (mesa|cartas)|board game|card game|tabletop/i.test(
      `${projectText(project.type)} ${project.type?.es || ""} ${project.type?.en || ""}`,
    );

  const visibleProjects = projects.filter((project) => project.published !== false);

  const cartridges = visibleProjects
    .map((project) => {
      const title = projectText(project.title);
      const type = projectText(project.type);
      const cardImage = project.cardImage || project.image;
      const requestedPreview = project.cardVideo || project.video;
      const isVideo = (value) => /\.(mp4|webm|ogg|mov)(?:[?#]|$)/i.test(value || "");
      const isGif = (value) => /\.gif(?:[?#]|$)/i.test(value || "");
      const videoPreview = isVideo(requestedPreview) ? requestedPreview : isVideo(project.video) ? project.video : "";
      const gifPreview = isGif(requestedPreview) ? requestedPreview : isGif(cardImage) ? cardImage : "";
      const media = gifPreview
        ? `<img class="crt-media" src="${gifPreview}" alt="" loading="lazy" decoding="async">`
        : videoPreview
          ? `<video class="crt-media" src="${videoPreview}" ${cardImage ? `poster="${cardImage}"` : ""} muted loop autoplay playsinline aria-hidden="true"></video>`
          : cardImage
            ? `<img class="crt-media" src="${cardImage}" alt="" loading="lazy" decoding="async">`
            : "";

      const statusText = projectText(project.status);
      const roleText = projectText(project.role);
      const role = roleText && !isPlaceholder(roleText)
        ? `<p class="crt-s-role">${tr("Mi rol")}: ${roleText}</p>`
        : "";
      const descriptionText = projectText(project.description);
      const description = descriptionText && !isPlaceholder(descriptionText)
        ? `<p class="crt-s-desc">${descriptionText}</p>`
        : "";
      const genreDetail = (project.summary?.details || []).find((detail) =>
        /^(género|genre)$/i.test(projectText(detail.label)),
      );
      const factList = [
        ["Estado", statusText],
        ["Año", projectText(project.date)],
        ["Herramientas", projectText(project.tools)],
        ["Género", projectText(genreDetail?.value)],
        ["Equipo", projectText(project.team?.name)],
      ]
        .filter(([, value]) => value && !isPlaceholder(value))
        .slice(0, 3);
      const facts = factList
        .map(([label, value]) => `<li><i>${tr(label)}</i><b>${value}</b></li>`)
        .join("");

      const mark = title
        .split(/[\s-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase();
      const seal = project.featured
        ? `<span class="crt-seal" title="${esc(tr("Caso destacado"))}" aria-hidden="true">★</span>`
        : "";
      const href = `project.html?project=${encodeURIComponent(project.slug.trim())}`;

            /* ---------- Juego de mesa / cartas: caja cerrada con tapa que se abre ---------- */
      if (isBoardGame(project)) {
        const rows = [];
        if (roleText && !isPlaceholder(roleText)) rows.push(["role", tr("Mi rol"), roleText]);
        factList.forEach(([label, value]) => rows.push([label, tr(label), value]));
        const slots = rows.slice(0, 4);
        while (slots.length < 4) slots.push(null);
        const rules = slots
          .map((row) =>
            row
              ? `<li><span class="bgx-ico">${RULE_ICONS[row[0]] || ""}</span><span class="bgx-txt"><i>${row[1]}</i><b>${row[2]}</b></span></li>`
              : `<li class="is-empty"><span class="bgx-ico">${RULE_ICONS.role}</span><span class="bgx-txt"><i>—</i><b>—</b></span></li>`,
          )
          .join("");
        return `
        <a class="crt-unit bgx-unit case-${project.caseStyle || "generic"}${project.featured ? " is-featured" : ""}" style="${projectThemeStyle(project)}" href="${href}" aria-label="${esc(tr("Ver proyecto"))}: ${esc(title)}">
          <span class="bgx-box">
            <span class="bgx-tray">
              <span class="bgx-tray-head"><em>${type}</em><strong>${title}</strong></span>
              <ul class="bgx-rules" aria-label="${esc(L("Datos del proyecto", "Project details"))}">${rules}</ul>
              ${description ? `<span class="bgx-desc">${descriptionText}</span>` : ""}
            </span>
            <span class="bgx-lid">
              <span class="bgx-lid-front">
                <span class="bgx-art">
                  <span class="crt-label-fallback"><b>${mark}</b></span>
                  ${media}
                </span>
                <span class="bgx-band"><em>${type}</em><strong>${title}</strong></span>
                ${seal}
              </span>
              <span class="bgx-lid-back" aria-hidden="true"></span>
            </span>
          </span>
        </a>`;
      }

      /* ---------- Videojuego: cartucho + consola ---------- */
      return `
        <a class="crt-unit case-${project.caseStyle || "generic"}${project.featured ? " is-featured" : ""}" style="${projectThemeStyle(project)}" href="${href}" aria-label="${esc(tr("Ver proyecto"))}: ${esc(title)}">
          <span class="crt-cart-wrap" aria-hidden="true">
            <span class="crt-cart">
              <span class="crt-shell">
                <span class="crt-grip"></span>
                <span class="crt-label">
                  <span class="crt-label-name">${title}</span>
                  <span class="crt-label-art">
                    <span class="crt-label-fallback"><b>${mark}</b></span>
                    ${media}
                  </span>
                </span>
                <span class="crt-pins"></span>
              </span>
              ${seal}
            </span>
          </span>
          <span class="crt-console">
            <span class="crt-slot" aria-hidden="true"></span>
            <span class="crt-bezel">
              <span class="crt-bezel-top" aria-hidden="true"><i class="crt-led"></i><em>${L("Batería", "Battery")}</em><em class="crt-bezel-type">${type}</em></span>
              <span class="crt-screen">
                <span class="crt-screen-idle" aria-hidden="true">${L("INSERTA", "INSERT")}<br>${L("CARTUCHO", "CARTRIDGE")}<br>▾</span>
                <span class="crt-screen-on">
                  <span class="crt-s-type">${type}</span>
                  <strong class="crt-s-title">${title}</strong>
                  ${role}
                  ${facts ? `<ul class="crt-s-facts">${facts}</ul>` : ""}
                  ${description}
                </span>
              </span>
            </span>
            <span class="crt-controls" aria-hidden="true">
              <i class="crt-dpad"></i>
              <b class="crt-start">START</b>
              <i class="crt-ab"><u></u><u></u></i>
            </span>
          </span>
        </a>`;
    })
    .join("");

  target.innerHTML = hint + cartridges;

  /* si una portada no carga, se queda la inicial del proyecto en la etiqueta */
  target.querySelectorAll(".crt-media").forEach((media) => {
    const drop = () => media.remove();
    media.addEventListener("error", drop, { once: true });
    if (media instanceof HTMLImageElement && media.complete && !media.naturalWidth) drop();
  });

  /* el cartucho se adapta a la proporción real de la imagen para que encaje perfecto */
  target.querySelectorAll(".crt-unit:not(.bgx-unit)").forEach((unit) => {
    const media = unit.querySelector(".crt-media");
    if (!media) return;
    const fit = () => {
      const w = media.naturalWidth || media.videoWidth;
      const h = media.naturalHeight || media.videoHeight;
      if (!w || !h) return;
      const ratio = Math.min(2.2, Math.max(0.7, w / h));
      unit.style.setProperty("--art-ar", ratio.toFixed(4));
    };
    if (media instanceof HTMLVideoElement) media.addEventListener("loadedmetadata", fit, { once: true });
    else media.addEventListener("load", fit, { once: true });
    fit();
  });

  /* distancia de bajada = hueco real hasta la consola + 42 % de la altura del cartucho (lo que se mete) */
  const setDrop = (unit) => {
    const wrap = unit.querySelector(".crt-cart-wrap");
    const cart = unit.querySelector(".crt-cart");
    const consoleEl = unit.querySelector(".crt-console");
    if (!wrap || !cart || !consoleEl) return;
    const gap = Math.max(0, consoleEl.offsetTop - (wrap.offsetTop + wrap.offsetHeight));
    unit.style.setProperty("--drop", `${Math.round(gap + cart.offsetHeight * 0.42)}px`);
  };
  const dropObserver = "ResizeObserver" in window ? new ResizeObserver((entries) => entries.forEach((e) => setDrop(e.target))) : null;
  target.querySelectorAll(".crt-unit:not(.bgx-unit)").forEach((unit) => {
    setDrop(unit);
    if (dropObserver) dropObserver.observe(unit);
  });
  window.addEventListener("load", () => target.querySelectorAll(".crt-unit:not(.bgx-unit)").forEach(setDrop));
}

// 22. NAVEGACIÓN: anclas, sección activa, menú móvil y progreso.
function setupNavigation() {
  const navLinks = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  const setActiveSection = (id) => {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      {
        rootMargin: "-30% 0px -55% 0px",
        threshold: [0, 0.2, 0.5, 1],
      },
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }
  const mainNav = $(".main-nav");
  const mobileToggle = $(".mobile-toggle");
  onAll('a[href^="#"]', "click", (event) => {
    const link = event.currentTarget;
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    if (link.closest(".main-nav")) setActiveSection(target.id);
    target.scrollIntoView({
      behavior: "auto",
      block: "start",
    });
    mainNav?.classList.remove("is-open");
    mobileToggle?.setAttribute("aria-expanded", "false");
  });
  mobileToggle?.addEventListener("click", () => {
    const nav = mainNav;
    if (!nav) return;
    const isOpen = nav.classList.toggle("is-open");
    mobileToggle.setAttribute("aria-expanded", String(isOpen));
    mobileToggle.setAttribute(
      "aria-label",
      isOpen ? tr("Cerrar navegación") : tr("Abrir navegación"),
    );
  });
  const ctaButton = document.querySelector(".main-nav .nav-cta");
  if (ctaButton) {
    ctaButton.addEventListener("mousemove", (e) => {
      const rect = ctaButton.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const x = (e.clientX - centerX) * 0.35;
      const y = (e.clientY - centerY) * 0.35;
      ctaButton.style.transition = "none";
      ctaButton.style.transform = `translate(${x}px, ${y}px) scale(1.06)`;
    });
    ctaButton.addEventListener("mouseleave", () => {
      ctaButton.style.transition =
        "transform 400ms cubic-bezier(0.175, 0.885, 0.32, 1.275)";
      ctaButton.style.transform = "translate(0px, 0px) scale(1)";
    });
  }
}

// 23. SELECTOR DE IDIOMA: actualiza y vuelve a renderizar la vista.
onAll("[data-language]", "click", (event) => {
  const button = event.currentTarget;
  language = button.dataset.language;
  document
    .querySelectorAll("[data-language]")
    .forEach((item) =>
      item.classList.toggle("is-active", item.dataset.language === language),
    );
  if (document.body.dataset.page === "project") {
    applyStaticLanguage();
    renderProjectPage();
  } else {
    renderProjects();
    window.renderSkills?.();
    renderDocuments();
    applyStaticLanguage();
    setupScrollAnimations();
      }
});

// 24. MINIJUEGO FÍSICO: pausa, arcade, colisiones y puntuación.
/* Trofeo "Cazaestrellas": cada estrella bonus destruida (5 golpes) suma; con 3 se desbloquea. */
function registerStarBurst() {
  const G = window.pmmGame;
  if (!G) return;
  const n = (G.store.get("star_bursts", 0) || 0) + 1;
  G.store.set("star_bursts", n);
  if (n >= 3) G.unlock("star3");
  else G.toast(G.t(`⭐ Estrella destruida (${n}/3 para trofeo)`, `⭐ Star destroyed (${n}/3 for trophy)`));
}

function setupFloatingPhysics() {
  const container = document.getElementById("floating-physics-container");
  if (!container) return;
  const items = container.querySelectorAll(".physics-item:not(.star-bonus-item)");
  const starEl = container.querySelector(".star-bonus-item");
  if (!items.length || !starEl) return;

  let starInnerEl = starEl.querySelector(".star-inner");
  if (!starInnerEl) {
    starInnerEl = document.createElement("div");
    starInnerEl.className = "star-inner";
    starInnerEl.innerHTML = starEl.innerHTML;
    starEl.innerHTML = "";
    starEl.appendChild(starInnerEl);
  }

  const arcadeToggleBtn = document.getElementById("arcade-toggle-btn");
  const arcadeCloseBtn = document.getElementById("arcade-close-btn");
  const freezeBtn = document.getElementById("physics-freeze-btn");
  const scoreDisplay = document.getElementById("score-display");
  const scoreCounterWrapper = document.getElementById("physics-score-counter");

  let highScoreDisplay = document.getElementById("high-score-display");
  let highScoreWrapper = document.getElementById("physics-highscore-wrapper");

  if (!highScoreDisplay && scoreCounterWrapper) {
    highScoreWrapper = document.createElement("div");
    highScoreWrapper.id = "physics-highscore-wrapper";
    highScoreWrapper.className = "physics-highscore-wrapper";
    highScoreWrapper.style.cssText = "font-size: 0.75rem; opacity: 0.9; margin-top: 3px; font-family: var(--mono); color: #e2e8f0; display: flex; align-items: center; justify-content: center; gap: 6px; pointer-events: auto;";
    highScoreWrapper.innerHTML = `${gameCopy.record[language]}: <span id="high-score-display" style="color: #ffcc00; font-weight: bold; text-shadow: 0 0 8px rgba(255, 204, 0, 0.6); cursor: pointer; pointer-events: auto;" title="${gameCopy.resetTitle[language]}">0</span>`;
    scoreCounterWrapper.appendChild(highScoreWrapper);
    highScoreDisplay = document.getElementById("high-score-display");
  }

  let highScore = parseInt(localStorage.getItem("physics_arcade_highscore")) || 0;
  if (highScoreDisplay) {
    highScoreDisplay.textContent = highScore;
  }

  if (highScoreDisplay && !highScoreDisplay.dataset.resetInitialized) {
    highScoreDisplay.dataset.resetInitialized = "true";
    highScoreDisplay.addEventListener("dblclick", () => {
      if (confirm(gameCopy.resetConfirm[language])) {
        highScore = 0;
        localStorage.removeItem("physics_arcade_highscore");
        highScoreDisplay.textContent = highScore;
        highScoreDisplay.classList.remove("is-record-glowing-loop");
      }
    });
  }

  let resetRecordBtn = document.getElementById("reset-record-btn");
  if (!resetRecordBtn && highScoreWrapper) {
    resetRecordBtn = document.createElement("button");
    resetRecordBtn.id = "reset-record-btn";
    resetRecordBtn.textContent = "🔄";
    resetRecordBtn.title = gameCopy.resetTitle[language];
    resetRecordBtn.style.cssText = "background: none; border: none; cursor: pointer; font-size: 0.7rem; padding: 0; pointer-events: auto;";
    resetRecordBtn.addEventListener("click", () => {
      if (confirm(gameCopy.resetConfirm[language])) {
        highScore = 0;
        localStorage.removeItem("physics_arcade_highscore");
        if (highScoreDisplay) {
          highScoreDisplay.textContent = highScore;
          highScoreDisplay.classList.remove("is-record-glowing-loop");
        }
      }
    });
    highScoreWrapper.appendChild(resetRecordBtn);
  }
  window.addEventListener("pmm:progress-reset", () => {
    highScore = 0;
    if (highScoreDisplay) {
      highScoreDisplay.textContent = "0";
      highScoreDisplay.classList.remove("is-record-glowing-loop");
    }
  });

  let multiplierBadge = document.getElementById("physics-multiplier-badge");
  if (!multiplierBadge && scoreCounterWrapper) {
    multiplierBadge = document.createElement("div");
    multiplierBadge.id = "physics-multiplier-badge";
    multiplierBadge.className = "physics-multiplier-badge";
    multiplierBadge.textContent = language === "en" ? "x2 ACTIVE" : "x2 ACTIVO";
    scoreCounterWrapper.appendChild(multiplierBadge);
  }

  let totalScore = 0;
  let newRecordCelebrated = false;
  let comboTimer = null;
  let warningTimer = null;
  let multiplierActive = false;
  let multiplierTimer = null;
  let multiplierBlinkTimer = null;
  let lastStarHitTime = 0;
  // En modo sin distracciones la portada conserva su composición, pero no
  // ejecuta la simulación ni permite arrastrar sus elementos.
  let isFrozen = document.documentElement.classList.contains("modo-calma");

  const bodies = [];
  let isArcadeActive = false;

  const unfreezePhysics = () => {
    isFrozen = false;
    if (freezeBtn) {
      freezeBtn.classList.remove("is-frozen");
      freezeBtn.textContent = gameCopy.freeze[language];
    }
    bodies.forEach((b) => {
      if (b.isStar) return;
      b.vx = (Math.random() - 0.5) * 3;
      b.vy = (Math.random() - 0.5) * 3;
      b.el.classList.remove("is-static-column");
    });
  };

  if (arcadeToggleBtn && arcadeCloseBtn) {
    const launchArcade = (e) => {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      isArcadeActive = true;
      container.classList.add("is-arcade-active");
      arcadeCloseBtn.hidden = false;
      arcadeToggleBtn.style.display = "none";

      document.body.style.overflow = "hidden";
      document.body.style.position = "fixed";
      document.body.style.width = "100%";
      document.body.style.height = "100%";

      if (isFrozen) { unfreezePhysics(); }
    };

    const closeArcade = (e) => {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      isArcadeActive = false;
      container.classList.remove("is-arcade-active");
      arcadeCloseBtn.hidden = true;
      arcadeToggleBtn.style.display = "";

      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.width = "";
      document.body.style.height = "";
    };

    arcadeToggleBtn.addEventListener("click", launchArcade);
    arcadeToggleBtn.addEventListener("touchstart", launchArcade, { passive: false });
    arcadeCloseBtn.addEventListener("click", closeArcade);
    arcadeCloseBtn.addEventListener("touchstart", closeArcade, { passive: false });
  }

  if (freezeBtn) {
    freezeBtn.addEventListener("click", () => {
      isFrozen = !isFrozen;
      freezeBtn.classList.toggle("is-frozen", isFrozen);
      freezeBtn.textContent = isFrozen ? gameCopy.resume[language] : gameCopy.freeze[language];

      if (isFrozen) {
        if (starBody.active) deactivateStar();

        const cRect = container.getBoundingClientRect();
        const isMobile = window.innerWidth <= 800;
        const boundW = isArcadeActive && isMobile ? window.innerWidth : (cRect.width || container.offsetWidth || 800);
        const startX = boundW - 140;
        const startY = 140;
        const gapY = 120;

        let currentItemIndex = 0;
        bodies.forEach((b) => {
          if (b.isStar) return;
          b.vx = 0;
          b.vy = 0;
          b.x = startX;
          b.y = startY + (currentItemIndex * gapY);
          b.scale = 1;
          currentItemIndex++;
          b.el.classList.add("is-static-column");
        });
      } else {
        unfreezePhysics();
      }
    });
  }

  items.forEach((el) => {
    const size = el.offsetWidth || 100;
    const cRect = container.getBoundingClientRect();
    const initialWidth = window.innerWidth <= 800 ? window.innerWidth : (cRect.width || container.offsetWidth || 800);
    const initialHeight = window.innerWidth <= 800 ? window.innerHeight : (cRect.height || container.offsetHeight || 600);

    const minX = initialWidth * 0.45;
    const x = minX + Math.random() * (initialWidth - minX - size - 50);
    const y = Math.random() * (initialHeight - size - 100) + 50;

    bodies.push({
      el,
      x,
      y,
      vx: (Math.random() - 0.5) * 3.5,
      vy: (Math.random() - 0.5) * 3.5,
      radius: size / 2,
      isDragging: false,
      scale: 1,
      isStar: false
    });
  });

  const starSize = starEl.offsetWidth || 75;
  const starBody = {
    el: starEl,
    x: 0,
    y: 0,
    vx: 2,
    vy: 2,
    radius: starSize / 2,
    isDragging: false,
    scale: 1,
    isStar: true,
    active: false,
    hits: 0,
    timer: null,
    warningTimer: null
  };
  bodies.push(starBody);

  let activeBody = null;
  let mouseX = 0;
  let mouseY = 0;
  let lastMouseX = 0;
  let lastMouseY = 0;
  let mouseVx = 0;
  let mouseVy = 0;
  let totalReboundsCount = 0;

  const spawnPopupText = (text, x, y, color = "#b8d96b") => {
    const popup = document.createElement("div");
    popup.className = "physics-popup-text";
    popup.textContent = text;
    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;
    popup.style.color = color;
    container.appendChild(popup);
    setTimeout(() => popup.remove(), 700);
  };

  const triggerScreenShake = (intensity = 1) => {
    if (!multiplierActive) return;

    const shakeX = Math.min(10, Math.max(3, intensity * 2.5));
    const shakeY = Math.min(8, Math.max(2, intensity * 2));

    container.style.setProperty("--shake-x", `${shakeX}px`);
    container.style.setProperty("--shake-y", `${shakeY}px`);

    container.classList.remove("is-shaking");
    void container.offsetWidth;
    container.classList.add("is-shaking");

    setTimeout(() => container.classList.remove("is-shaking"), 180);
  };

  const spawnFairyDust = (centerX, centerY) => {
    for (let i = 0; i < 12; i++) {
      const dust = document.createElement("div");
      dust.className = "fairy-dust-particle";
      dust.style.left = `${centerX}px`;
      dust.style.top = `${centerY}px`;

      const angle = Math.random() * Math.PI * 2;
      const distance = 25 + Math.random() * 55;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;

      dust.style.setProperty("--tx", `${tx}px`);
      dust.style.setProperty("--ty", `${ty}px`);
      dust.style.animationDelay = `${Math.random() * 0.05}s`;

      container.appendChild(dust);
      setTimeout(() => dust.remove(), 650);
    }
  };

  const showCenterRecordBanner = (scoreValue) => {
    const banner = document.createElement("div");
    banner.className = "physics-center-banner";
    banner.innerHTML = `<h2>NEW RECORD!</h2><p>${gameCopy.score[language].replace("Bounce points", "Score").replace("Puntos de Rebote", "Puntuación")}: ${scoreValue}</p>`;
    container.appendChild(banner);
    setTimeout(() => banner.remove(), 1600);
  };

  const triggerStarExplosion = (centerX, centerY) => {
    for (let i = 0; i < 16; i++) {
      const particle = document.createElement("div");
      particle.className = "star-explosion-particle";
      particle.style.left = `${centerX}px`;
      particle.style.top = `${centerY}px`;

      const angle = (Math.PI * 2 / 16) * i;
      const distance = 80 + Math.random() * 70;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;

      particle.style.setProperty("--tx", `${tx}px`);
      particle.style.setProperty("--ty", `${ty}px`);

      container.appendChild(particle);
      setTimeout(() => particle.remove(), 600);
    }
  };

  const resetCombo = () => {
    totalScore = 0;
    newRecordCelebrated = false;
    if (scoreDisplay) scoreDisplay.textContent = totalScore;

    if (highScoreDisplay) {
      highScoreDisplay.classList.remove("is-record-glowing-loop");
    }

    container.classList.remove("is-urgent-warning");
    if (scoreCounterWrapper) {
      scoreCounterWrapper.classList.remove("is-urgent");
      scoreCounterWrapper.style.opacity = "0.4";
      setTimeout(() => { if (scoreCounterWrapper) scoreCounterWrapper.style.opacity = "1"; }, 300);
    }
  };

  const addScore = (points, x, y, color) => {
    const finalPoints = multiplierActive ? points * 2 : points;
    totalScore += finalPoints;
    totalReboundsCount++;
    if (scoreDisplay) scoreDisplay.textContent = totalScore;

    if (totalScore > highScore) {
      highScore = totalScore;
      localStorage.setItem("physics_arcade_highscore", highScore);
      if (highScoreDisplay) {
        highScoreDisplay.textContent = highScore;
        highScoreDisplay.classList.add("is-record-glowing-loop");
      }

      if (!newRecordCelebrated) {
        newRecordCelebrated = true;
        showCenterRecordBanner(highScore);
      }
    }

    if (scoreCounterWrapper) {
      scoreCounterWrapper.classList.remove("is-urgent");
      container.classList.remove("is-urgent-warning");
      scoreCounterWrapper.classList.add("is-bump");
      setTimeout(() => scoreCounterWrapper.classList.remove("is-bump"), 150);
    }

    spawnPopupText(multiplierActive ? `+${finalPoints} (x2)` : `+${finalPoints}`, x, y, color);

    if (comboTimer) clearTimeout(comboTimer);
    if (warningTimer) clearTimeout(warningTimer);

    warningTimer = setTimeout(() => {
      if (scoreCounterWrapper && totalScore > 0) {
        scoreCounterWrapper.classList.add("is-urgent");
        container.classList.add("is-urgent-warning");
      }
    }, 1500);

    comboTimer = setTimeout(resetCombo, 3000);

    if (!starBody.active && totalReboundsCount > 4 && Math.random() < 0.15) {
      activateStar();
    }
  };

  const activateMultiplierX2 = () => {
    multiplierActive = true;
    container.classList.add("is-multiplier-active");
    container.classList.remove("is-multiplier-ending");

    if (multiplierBadge) {
      multiplierBadge.classList.add("is-active");
      multiplierBadge.classList.remove("is-blinking");
    }

    if (multiplierTimer) clearTimeout(multiplierTimer);
    if (multiplierBlinkTimer) clearTimeout(multiplierBlinkTimer);

    multiplierBlinkTimer = setTimeout(() => {
      if (multiplierActive) {
        container.classList.add("is-multiplier-ending");
        if (multiplierBadge) multiplierBadge.classList.add("is-blinking");
      }
    }, 4500);

    multiplierTimer = setTimeout(() => {
      multiplierActive = false;
      container.classList.remove("is-multiplier-active", "is-multiplier-ending");
      if (multiplierBadge) {
        multiplierBadge.classList.remove("is-active", "is-blinking");
      }
    }, 6500);
  };

  const activateStar = () => {
    starBody.active = true;
    starBody.hits = 0;
    starBody.scale = 1;
    starEl.classList.remove("hit-level-1", "hit-level-2", "hit-level-3", "hit-level-4");
    if (starInnerEl) starInnerEl.style.transform = `scale(1)`;
    lastStarHitTime = 0;

    const cRect = container.getBoundingClientRect();
    const isMobile = window.innerWidth <= 800;
    const boundW = isMobile ? window.innerWidth : (cRect.width || container.offsetWidth || 800);
    const boundH = isMobile ? window.innerHeight : (cRect.height || container.offsetHeight || 600);

    starBody.x = (boundW * 0.45) + Math.random() * (boundW * 0.5 - starSize);
    starBody.y = Math.random() * (boundH - starSize - 100) + 50;
    starBody.vx = (Math.random() - 0.5) * 4.5;
    starBody.vy = (Math.random() - 0.5) * 4.5;
    starEl.style.display = "block";
    starEl.classList.add("star-spawning");
    starEl.classList.remove("is-disappearing");

    if (starBody.timer) clearTimeout(starBody.timer);
    if (starBody.warningTimer) clearTimeout(starBody.warningTimer);

    starBody.warningTimer = setTimeout(() => {
      if (starBody.active) {
        starEl.classList.add("is-disappearing");
        pmmSound.play("starWarning");
      }
    }, 8500);

    starBody.timer = setTimeout(() => { deactivateStar(); }, 12000);
  };

  const deactivateStar = () => {
    starBody.active = false;
    starEl.style.display = "none";
    starEl.classList.remove("is-disappearing", "hit-level-1", "hit-level-2", "hit-level-3", "hit-level-4");
    if (starBody.timer) clearTimeout(starBody.timer);
    if (starBody.warningTimer) clearTimeout(starBody.warningTimer);
  };

  bodies.forEach((body) => {
    const onStart = (clientX, clientY) => {
      if (isFrozen) return;
      const isMobile = window.innerWidth <= 800;
      if (isMobile && !isArcadeActive) return;

      body.isDragging = true;
      activeBody = body;
      body.el.classList.add("is-dragging");
      const cRect = container.getBoundingClientRect();
      mouseX = isArcadeActive && isMobile ? clientX : clientX - cRect.left;
      mouseY = isArcadeActive && isMobile ? clientY : clientY - cRect.top;
      lastMouseX = mouseX;
      lastMouseY = mouseY;
    };

    body.el.addEventListener("mousedown", (e) => {
      e.preventDefault();
      onStart(e.clientX, e.clientY);
    });
    body.el.addEventListener("touchstart", (e) => {
      if (e.touches.length > 0) onStart(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
  });

  const onMove = (clientX, clientY) => {
    if (!activeBody || isFrozen) return;
    const isMobile = window.innerWidth <= 800;
    const cRect = container.getBoundingClientRect();
    const newX = isArcadeActive && isMobile ? clientX : clientX - cRect.left;
    const newY = isArcadeActive && isMobile ? clientY : clientY - cRect.top;

    mouseVx = newX - lastMouseX;
    mouseVy = newY - lastMouseY;
    lastMouseX = newX;
    lastMouseY = newY;
    mouseX = newX;
    mouseY = newY;
  };

  window.addEventListener("mousemove", (e) => onMove(e.clientX, e.clientY));
  window.addEventListener("touchmove", (e) => {
    if (e.touches.length > 0) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  const onEnd = () => {
    if (activeBody) {
      activeBody.isDragging = false;
      activeBody.vx = mouseVx * 0.8;
      activeBody.vy = mouseVy * 0.8;
      activeBody.el.classList.remove("is-dragging");
      activeBody = null;
    }
  };

  window.addEventListener("mouseup", onEnd);
  window.addEventListener("touchend", onEnd);

  const renderFrozenPhysics = () => {
    const cRect = container.getBoundingClientRect();
    const boundW = cRect.width || container.offsetWidth || 800;
    const boundH = cRect.height || container.offsetHeight || 600;
    let index = 0;
    bodies.forEach((b) => {
      if (b.isStar) {
        b.active = false;
        b.el.style.display = "none";
        return;
      }
      // Posición estable y ordenada: sigue siendo un detalle visual de marca,
      // no un juego que solicite atención o interacción.
      b.vx = 0;
      b.vy = 0;
      b.x = Math.max(boundW * 0.58, boundW - 160);
      b.y = Math.min(120 + index * 112, Math.max(120, boundH - 110));
      b.scale = 1;
      b.el.classList.add("is-static-column");
      b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) scale(1)`;
      index += 1;
    });
  };

  // El controlador del modo calma vive en otro bloque; este evento evita que
  // la física quede dormida al cambiar de modo sin recargar la página.
  document.addEventListener("pmm:calm", (event) => {
    if (event.detail?.on) {
      isFrozen = true;
      renderFrozenPhysics();
    } else {
      isFrozen = false;
      bodies.forEach((b) => b.el.classList.remove("is-static-column"));
      requestAnimationFrame(updatePhysics);
    }
  });

  const updatePhysics = () => {
    if (document.documentElement.classList.contains("modo-calma")) {
      renderFrozenPhysics();
      return;
    } // modo-calma: composición fija, sin bucle de simulación
    const isMobile = window.innerWidth <= 800;
    if (isMobile && !isArcadeActive) {
      requestAnimationFrame(updatePhysics);
      return;
    }

    if (isFrozen) {
      bodies.forEach((b) => {
        if (!b.isStar) {
          b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0px) scale(1)`;
        } else {
          b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0px)`;
        }
      });
      requestAnimationFrame(updatePhysics);
      return;
    }

    const cRect = container.getBoundingClientRect();
    const width = isArcadeActive && isMobile ? window.innerWidth : (cRect.width || container.offsetWidth || 800);
    const height = isArcadeActive && isMobile ? window.innerHeight : (cRect.height || container.offsetHeight || 600);

    let obstacleBoxes = [];
    if (!isMobile || !isArcadeActive) {
      const copyElements = document.querySelectorAll(
        ".hero-copy h1, .hero-copy .hero-lede, .hero-copy .eyebrow, .hero-copy .button",
      );
      if (copyElements.length > 0) {
        let minLeft = Infinity, minTop = Infinity, maxRight = -Infinity, maxBottom = -Infinity;
        copyElements.forEach(el => {
          const eRect = el.getBoundingClientRect();
          minLeft = Math.min(minLeft, eRect.left - cRect.left - 10);
          minTop = Math.min(minTop, eRect.top - cRect.top - 10);
          maxRight = Math.max(maxRight, eRect.right - cRect.left + 10);
          maxBottom = Math.max(maxBottom, eRect.bottom - cRect.top + 10);
        });
        obstacleBoxes.push({ left: minLeft, right: maxRight, top: minTop, bottom: maxBottom });
      }
    }

    for (let i = 0; i < bodies.length; i++) {
      let b = bodies[i];
      if (b.isStar && !b.active) continue;

      let diameter = b.radius * 2;

      if (!b.isStar) {
        b.scale += (1 - b.scale) * 0.1;
      }

      if (b === activeBody) {
        const targetX = mouseX - b.radius;
        const targetY = mouseY - b.radius;
        b.vx = (targetX - b.x) * 0.3;
        b.vy = (targetY - b.y) * 0.3;
        b.x += b.vx;
        b.y += b.vy;
      } else {
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.99;
        b.vy *= 0.99;
        b.vx += (Math.random() - 0.5) * 0.05;
        b.vy += (Math.random() - 0.5) * 0.05;

        let hitWall = false;
        if (b.x < 0) { b.x = 0; b.vx *= -0.8; hitWall = true; }
        if (b.x > width - diameter) { b.x = width - diameter; b.vx *= -0.8; hitWall = true; }
        if (b.y < 0) { b.y = 0; b.vy *= -0.8; hitWall = true; }
        if (b.y > height - diameter) { b.y = height - diameter; b.vy *= -0.8; hitWall = true; }

        if (hitWall && (Math.abs(b.vx) > 1.5 || Math.abs(b.vy) > 1.5) && !b.isStar) {
          const impactSpeed = Math.hypot(b.vx, b.vy);
          if (impactSpeed > 2.8) {
            triggerScreenShake(impactSpeed * 0.6);
          }
          if (b !== activeBody) { addScore(10, b.x + b.radius, b.y, "#ff6b4a"); }
          b.scale = 1.15;
          if (starBody.active) pmmSound.play("wallBounce");
          b.el.classList.add("is-impacted");
          setTimeout(() => b.el.classList.remove("is-impacted"), 150);
        }
      }

      obstacleBoxes.forEach(box => {
        let bCenterX = b.x + b.radius;
        let bCenterY = b.y + b.radius;

        if (bCenterX > box.left && bCenterX < box.right && bCenterY > box.top && bCenterY < box.bottom) {
          let dLeft = Math.abs(bCenterX - box.left);
          let dRight = Math.abs(box.right - bCenterX);
          let dTop = Math.abs(bCenterY - box.top);
          let dBottom = Math.abs(box.bottom - bCenterY);
          let minD = Math.min(dLeft, dRight, dTop, dBottom);

          if (minD === dLeft) { b.x = box.left - diameter; b.vx *= -0.8; }
          else if (minD === dRight) { b.x = box.right; b.vx *= -0.8; }
          else if (minD === dTop) { b.y = box.top - diameter; b.vy *= -0.8; }
          else if (minD === dBottom) { b.y = box.bottom; b.vy *= -0.8; }

          if (!b.isStar && b !== activeBody) {
            const impactSpeed = Math.hypot(b.vx, b.vy);
            if (impactSpeed > 2.8) {
              triggerScreenShake(impactSpeed * 0.6);
            }
            addScore(15, bCenterX, bCenterY, "#ff6b4a");
            b.scale = 1.2;
            b.el.classList.add("is-impacted");
            setTimeout(() => b.el.classList.remove("is-impacted"), 150);
          }
        }
      });

      for (let j = i + 1; j < bodies.length; j++) {
        let b2 = bodies[j];
        if (b2.isStar && !b2.active) continue;

        let dx = (b2.x + b2.radius) - (b.x + b.radius);
        let dy = (b2.y + b2.radius) - (b.y + b.radius);
        let dist = Math.sqrt(dx * dx + dy * dy);
        let minDist = b.radius + b2.radius;

        if (dist < minDist) {
          let overlap = minDist - dist;
          let nx = dx / (dist || 1);
          let ny = dy / (dist || 1);

          if (b !== activeBody && b2 !== activeBody) {
            b.x -= nx * overlap * 0.5;
            b.y -= ny * overlap * 0.5;
            b2.x += nx * overlap * 0.5;
            b2.y += ny * overlap * 0.5;
          } else if (b === activeBody) {
            b2.x += nx * overlap;
            b2.y += ny * overlap;
          } else {
            b.x -= nx * overlap;
            b.y -= ny * overlap;
          }

          let kx = b.vx - b2.vx;
          let ky = b.vy - b2.vy;
          let p = (2 * (nx * kx + ny * ky)) / 2;

          let impactSpeed = Math.abs(p);
          if (impactSpeed > 0.8) {
            let midX = (b.x + b2.x) / 2 + b.radius;
            let midY = (b.y + b2.y) / 2 + b.radius;

            if (b.isStar || b2.isStar) {
              let starObj = b.isStar ? b : b2;

              const now = Date.now();
              if (!starObj.isDragging && now - lastStarHitTime > 350) {
                lastStarHitTime = now;
                starObj.hits++;

                starObj.scale = 1 + (starObj.hits * 0.4);

                if (starObj.hits > 0 && starObj.hits < 5) {
                  starEl.classList.add(`hit-level-${starObj.hits}`);
                }

                spawnFairyDust(midX, midY);

                starEl.classList.add("star-hit-glow");
                setTimeout(() => starEl.classList.remove("star-hit-glow"), 180);

                addScore(50, midX, midY, "#ffcc00");
                spawnPopupText(`${language === "en" ? "STAR HIT" : "¡HIT ESTRELLA!"} (${starObj.hits}/5)`, midX, midY, "#ffcc00");

                if (starObj.hits >= 5) {
                  registerStarBurst();
                  triggerStarExplosion(starObj.x + starObj.radius, starObj.y + starObj.radius);
                  activateMultiplierX2();
                  spawnPopupText(language === "en" ? "STAR BURST x2!" : "¡EXPLOSIÓN ESTELAR x2!", midX, midY - 20, "#ffcc00");
                  deactivateStar();
                }
              }
            } else if (b !== activeBody && b2 !== activeBody) {
              if (starBody.active) pmmSound.play("pieceBounce");
              if (impactSpeed > 2.2) {
                triggerScreenShake(impactSpeed);
              }
              let pointsEarned = Math.round(impactSpeed * 25) + 25;
              addScore(pointsEarned, midX, midY, "#b8d96b");
              b.scale = 1.25;
              b2.scale = 1.25;
              b.el.classList.add("is-impacted");
              b2.el.classList.add("is-impacted");
              setTimeout(() => {
                b.el.classList.remove("is-impacted");
                b2.el.classList.remove("is-impacted");
              }, 150);
            }
          }

          if (b !== activeBody) { b.vx -= p * nx * 0.8; b.vy -= p * ny * 0.8; }
          if (b2 !== activeBody) { b2.vx += p * nx * 0.8; b2.vy += p * ny * 0.8; }
        }
      }

      if (b.isStar) {
        b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0px)`;
        if (starInnerEl) {
          starInnerEl.style.transform = `scale(${b.scale})`;
        }
      } else {
        b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0px) scale(${b.scale})`;
      }
    }

    requestAnimationFrame(updatePhysics);
  };

  if (isFrozen) renderFrozenPhysics();
  else requestAnimationFrame(updatePhysics);
}

// 25. MONEDAS, TROFEOS Y CONFETI: HUD, desbloqueos y efectos de celebración.

/* Mantiene el HUD de monedas/trofeos, el retrato interactivo, el código Konami
   y el trofeo por superar el récord tres veces. */
(() => {
  "use strict";
  if (document.body.dataset.page === "project") return;

  const L = () => (typeof language !== "undefined" ? language : "es");
  const t = (es, en) => (L() === "en" ? en : es);
  const q = (s, r = document) => r.querySelector(s);
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem("pmm:" + k);
        return v === null ? d : JSON.parse(v);
      } catch {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem("pmm:" + k, JSON.stringify(v));
      } catch {
        /* sin almacenamiento */
      }
    },
  };

  /* El progreso visual de la partida vive solo durante la visita actual.
     Si la página se recarga, las banderas vuelven a estar sin plantar; al
     navegar a una ficha y regresar, se conservan en el mismo contexto. */
  const sessionStore = {
    get(k, d) {
      try {
        const v = sessionStorage.getItem("pmm:session:" + k);
        return v === null ? d : JSON.parse(v);
      } catch {
        return d;
      }
    },
    set(k, v) {
      try {
        sessionStorage.setItem("pmm:session:" + k, JSON.stringify(v));
      } catch {
        /* sin almacenamiento de sesión */
      }
    },
    remove(k) {
      try {
        sessionStorage.removeItem("pmm:session:" + k);
      } catch {
        /* sin almacenamiento de sesión */
      }
    },
  };

  try {
    const navigation = performance.getEntriesByType?.("navigation")[0];
    if (navigation?.type === "reload") sessionStore.remove("experience-flags");
  } catch {
    /* Si no hay Navigation Timing, no se borra el estado entre páginas. */
  }

  /* ---------- Estado global: monedas y trofeos (uno por minijuego) ---------- */
  const TROPHIES = {
    star3: ["Cazaestrellas x3", "Star hunter x3"],          /* Portada: destruir la estrella bonus del juego de físicas */
    ko: ["K.O. al retrato", "Portrait K.O."],               /* Sobre mí: combate con el retrato */
    playtest: ["Probador de niveles", "Level tester"],      /* Proceso: editor de playtest */
    inspector: ["Inspector impecable", "Flawless inspector"], /* Investigación: puesto de inspección sin citaciones */
    tower: ["Torre de la fama", "Tower of fame"],           /* Reconocimientos: torre de premios */
    goal: ["Meta alcanzada", "Finish line"],                /* Experiencia: mapa hasta la meta */
    bricks: ["Rompeladrillos", "Brick breaker"],            /* Experiencia: separador de ladrillos */
  };
  const BRICK_GOAL = 25; /* debe coincidir con BRICK_GOAL del separador de ladrillos */

  let coins = store.get("coins", 0);
  let won = store.get("trophies", {});
  let recordBeats = store.get("physics_record_beats", 0);
  const hudListeners = [];
  let earnedRevealTimer = 0;
  const earnedTypes = new Set();

  // Migración: el antiguo trofeo del retrato ("pet") equivale al nuevo "ko"
  if (won.pet && !won.ko) won.ko = true;
  // Limpia trofeos antiguos que ya no existan en TROPHIES
  const validKeys = Object.keys(TROPHIES);
  const cleanedWon = Object.fromEntries(
    Object.entries(won).filter(([k, val]) => val && validKeys.includes(k))
  );
  if (Object.keys(cleanedWon).length !== Object.keys(won).length) {
    won = cleanedWon;
    store.set("trophies", won);
  }

  const allTrophiesUnlocked = () => {
    const keys = Object.keys(TROPHIES);
    return keys.length > 0 && keys.every((k) => Boolean(won[k]));
  };

  const hud = document.createElement("aside");
  hud.className = "pmm-hud";
  hud.setAttribute("aria-label", "Progreso");
  document.body.appendChild(hud);

    /* ---------- Pistas del siguiente trofeo ---------- */
  const TROPHY_ORDER = ["star3", "ko", "playtest", "inspector", "tower", "goal", "bricks"];
  const trophyHint = () => {
    const next = TROPHY_ORDER.find((k) => !won[k]);
    if (!next) return "";
    const docsTotal = typeof documents !== "undefined" ? documents.length : 7;
    const docsSeen = typeof openedDocuments !== "undefined" ? openedDocuments.size : 0;
    const hints = {
      star3: t(
        `Portada: pulsa «Jugar con físicas» y destruye la estrella bonus 3 veces: golpéala 5 veces con los recuadros (${Math.min(store.get("star_bursts", 0), 3)}/3).`,
        `Cover: tap “Play with physics” and destroy the bonus star 3 times: hit it 5 times with the cards (${Math.min(store.get("star_bursts", 0), 3)}/3).`
      ),
      ko: t(
        "Sobre mí: golpea el retrato de Pablo hasta vaciar su barra de vida y dejarlo K.O.",
        "About me: hit Pablo's portrait until its health bar runs out and it's K.O."
      ),
      playtest: t(
        "Proceso: en el paso «Playtest», encuentra dónde se atasca el cubo y corrige los 3 niveles.",
        "Process: in the “Playtest” step, find where the cube gets stuck and fix all 3 levels."
      ),
      inspector: t(
        "Investigación: en el puesto de inspección, sella todos los expedientes según la norma del día sin una sola citación.",
        "Research: at the inspection booth, stamp every file by the rule of the day without a single citation."
      ),
      tower: t(
        "Reconocimientos: mueve los premios hasta copiar la figura de la torre.",
        "Recognition: move the awards until the tower copies the figure."
      ),
      goal: t(
        "Experiencia: baja por el mapa hasta la meta y recoge la moneda final.",
        "Experience: scroll the map down to the finish line and collect the final coin."
      ),
      bricks: t(
        `Experiencia: rompe ladrillos en el separador de la sección (${Math.min(store.get("bricks_broken", 0), BRICK_GOAL)}/${BRICK_GOAL}).`,
        `Experience: smash the bricks on the section divider (${Math.min(store.get("bricks_broken", 0), BRICK_GOAL)}/${BRICK_GOAL}).`
      ),
    };
    return `🏆 ${t("Siguiente trofeo", "Next trophy")} · ${TROPHIES[next][L() === "en" ? 1 : 0]}: ${hints[next]}`;
  };

  const drawHud = (bump, earned = false) => {
    queueMicrotask(() => hudListeners.forEach((fn) => fn()));
    const total = Object.keys(TROPHIES).length;
    const n = Object.keys(won).length;
    const unlockedNames =
      Object.keys(TROPHIES)
        .filter((k) => won[k])
        .map((k) => TROPHIES[k][L() === "en" ? 1 : 0])
        .join(", ") || t("Aún sin trofeos", "No trophies yet");
    const complete = allTrophiesUnlocked();

    if (earned && (bump === "c" || bump === "t")) earnedTypes.add(bump);
    const shopExpanded = q("#pmm-shop-panel")?.hidden === false;
    const shopClasses = ["pmm-chip", "pmm-shop-toggle", bump === "c" ? "is-bump" : "", earnedTypes.has("c") ? "is-earned" : ""].filter(Boolean).join(" ");
    const trophyClasses = ["pmm-chip", "pmm-trophy-btn", complete ? "is-complete" : "", bump === "t" ? "is-bump" : "", earnedTypes.has("t") ? "is-earned" : ""].filter(Boolean).join(" ");
    /* El botón existe siempre, pero el CSS solo lo muestra en móvil. */
    const trophyMarkup = `<button type="button" class="${trophyClasses}" aria-label="${
      complete
        ? t(`Trofeos: ${n} de ${total}. Pulsa para celebrar.`, `Trophies: ${n} of ${total}. Activate to celebrate.`)
        : t(`Trofeos: ${n} de ${total}. Pulsa para ver una pista.`, `Trophies: ${n} of ${total}. Activate for a hint.`)
    }" title="${unlockedNames}">🏆 ${n}/${total}</button>`;

    hud.innerHTML =
      `<button type="button" id="pmm-shop-toggle" class="${shopClasses}" title="${t("Abrir tienda", "Open shop")}" aria-label="${t("Abrir tienda. Monedas:", "Open shop. Coins:")} ${coins}" aria-controls="pmm-shop-panel" aria-expanded="${shopExpanded}"><svg class="pmm-shop-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v10h16V10M3 10l2-6h14l2 6M3 10c0 1.4 1 2.5 2.2 2.5S7.5 11.4 7.5 10c0-1.4.9-2.5 2.25-2.5S12 11.4 12 10c0 1.4.9 2.5 2.25 2.5S16.5 11.4 16.5 10c0 1.4.9 2.5 2.2-2.5S21 11.4 21 10M8 20v-5h5v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="pmm-coins-value" aria-live="polite">${coins}</span></button>` +
      trophyMarkup +
      `<button type="button" class="pmm-secret-reset" id="pmm-secret-reset" hidden aria-label="${t("Reiniciar progreso", "Reset progress")}" title="${t("Reiniciar trofeos, monedas y cursores", "Reset trophies, coins and cursors")}">↺</button>`;

    q(".pmm-shop-toggle", hud)?.addEventListener("click", () => {
      window.dispatchEvent(new Event("pmm:open-shop"));
    });
    const trophyButton = q(".pmm-trophy-btn", hud);
    const secretReset = q("#pmm-secret-reset", hud);
    trophyButton?.addEventListener("click", () => {
      if (allTrophiesUnlocked()) {
        confetti(45); /* confeti solo con todos los trofeos */
        toast(t("🎉 ¡Todos los trofeos desbloqueados!", "🎉 All trophies unlocked!"));
      } else {
        toast(trophyHint());
      }
    });
    trophyButton?.addEventListener("dblclick", () => {
      if (!secretReset) return;
      secretReset.hidden = !secretReset.hidden;
      toast(secretReset.hidden
        ? t("Reinicio secreto oculto.", "Secret reset hidden.")
        : t("Reinicio secreto desbloqueado.", "Secret reset unlocked."));
      if (!secretReset.hidden) secretReset.focus();
    });
    secretReset?.addEventListener("click", () => window.pmmResetProgress?.());

    if (earned) {
      clearTimeout(earnedRevealTimer);
      earnedRevealTimer = window.setTimeout(() => {
        earnedTypes.clear();
        hud.querySelectorAll(".is-earned").forEach((chip) => chip.classList.remove("is-earned"));
      }, 2600);
    }
  };

  /* Monedas estilo Super Mario que saltan desde el botón de la tienda */
  const coinPop = (amount) => {
    const btn = q("#pmm-shop-toggle");
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const count = Math.min(amount, 4);
    for (let i = 0; i < count; i++) {
      const coin = document.createElement("span");
      coin.className = "pmm-coin-pop";
      coin.style.left = `${r.left + r.width / 2 + (i - (count - 1) / 2) * 16}px`;
      coin.style.top = `${r.top + 4}px`;
      coin.style.animationDelay = `${i * 90}ms`;
      coin.innerHTML = "<i></i>" + (i === 0 ? `<b>+${amount}</b>` : "");
      document.body.appendChild(coin);
      setTimeout(() => coin.remove(), 900 + i * 90);
    }
  };

  const toast = (msg) => {
    q(".pmm-toast")?.remove();
    const el = document.createElement("div");
    el.className = "pmm-toast";
    el.setAttribute("role", "status");
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3300);
  };

    const addCoins = (n) => {
    if (n <= 0) return;
    coins += n;
    store.set("coins", coins);
    drawHud("c", true);
    coinPop(n);
  };

  const unlock = (id) => {
    if (!TROPHIES[id] || won[id]) return;
    won[id] = true;
    store.set("trophies", won);
    drawHud("t", true);
    toast(`🏆 ${t("Trofeo", "Trophy")}: ${TROPHIES[id][L() === "en" ? 1 : 0]}`);
    confetti(24);
  };

  function confetti(n = 40) {
    if (!allTrophiesUnlocked()) return;
    const bag = ["⭐", "🎉", "🪙", "✨", "🎈"];
    const reducedMotion = false /* animaciones siempre activas, aunque el sistema pida reducir movimiento */;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "pmm-conf";
      s.textContent = bag[rnd(0, bag.length - 1)];
      s.style.left = rnd(0, 96) + "vw";
      const duration = reducedMotion ? 0.9 : rnd(16, 30) / 10;
      const delay = reducedMotion ? 0 : rnd(0, 6) / 10;
      s.style.animationDuration = `${duration}s`;
      s.style.animationDelay = `${delay}s`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), (duration + delay + 0.2) * 1000);
    }
  }

  window.pmmConfetti = confetti;

  /* ---------- Recompensas de un solo uso (persisten al recargar) ---------- */
  const claimed = store.get("claimed", {});
  const claim = (key, n, msg) => {
    if (claimed[key]) return false;
    claimed[key] = true;
    store.set("claimed", claimed);
    addCoins(n);
    if (msg) toast(msg);
    return true;
  };
  const spend = (n) => {
    if (n < 0 || coins < n) return false;
    coins -= n;
    store.set("coins", coins);
    drawHud("c");
    return true;
  };
  window.pmmGame = {
    claim,
    spend,
    addCoins,
    unlock,
    toast,
    confetti,
    store,
    t,
    L,
    has: (key) => Boolean(claimed[key]),
    getCoins: () => coins,
    onHud: (fn) => hudListeners.push(fn),
    resetProgress: () => window.pmmResetProgress?.(),
  };


  /* ---------- Trofeo por superar el récord en el juego de físicas 3 veces ---------- */
  // Guarda el primer récord detectado como base inicial si aún no existe uno propio
  let trackedBest = store.get("physics_tracked_best", null);
  let lastSeenScore = 0;
  let beatInCurrentRun = false;

  const parseScore = (el) => {
    if (!el) return null;
    const raw = (el.textContent || "").replace(/[^\d.-]/g, "");
    const num = Number(raw);
    return Number.isFinite(num) ? num : null;
  };

  const registerRecordBeat = () => {
    if (beatInCurrentRun) return;
    beatInCurrentRun = true;
    recordBeats++;
    store.set("physics_record_beats", recordBeats);
    addCoins(10);

    toast(t("⚡ ¡Récord superado! +10 monedas", "⚡ Record beaten! +10 coins"));
  };

  const syncPhysicsScore = () => {
    const scoreEl = q("#score-display");
    const current = parseScore(scoreEl);
    if (current === null) return;

    // Al empezar una nueva partida (el marcador vuelve a 0 tras haber tenido puntos)
    if (current === 0 && lastSeenScore > 0) {
      beatInCurrentRun = false;
    }

    if (trackedBest === null) {
      if (current > 0) {
        trackedBest = current;
        store.set("physics_tracked_best", trackedBest);
      }
    } else if (current > trackedBest) {
      trackedBest = current;
      store.set("physics_tracked_best", trackedBest);
      registerRecordBeat();
    }

    lastSeenScore = current;
  };

  const scoreTarget = q("#score-display");
  if (scoreTarget) {
    const observer = new MutationObserver(syncPhysicsScore);
    observer.observe(scoreTarget, { childList: true, characterData: true, subtree: true });
    syncPhysicsScore();
  }

  /* ---------- Retrato interactivo ---------- */
  let pokes = store.get("pokes", 0);
  window.addEventListener("pmm:progress-reset", () => {
    coins = 0;
    won = {};
    Object.keys(claimed).forEach((key) => delete claimed[key]);
    recordBeats = 0;
    pokes = 0;
    trackedBest = null;
    beatInCurrentRun = false;
    lastSeenScore = parseScore(q("#score-display")) || 0;
    drawHud();
  });
  let bubbleTimer = 0;
  const lines = [
    ["¡Hadouken! Ese golpe tenía buen game feel.", "Hadouken! That hit had great game feel."],
    ["Cada golpe necesita su feedback.", "Every hit needs its feedback."],
    ["¿Y si probamos con 3 frames menos de recovery?", "What if we try 3 fewer frames of recovery?"],
    ["Un buen combo se diseña, no se improvisa.", "A good combo is designed, not improvised."],
    ["Playtest, playtest, playtest.", "Playtest, playtest, playtest."],
    ["Hitbox generosa, dificultad justa.", "Generous hitbox, fair difficulty."],
    ["Shoryuken… y a iterar.", "Shoryuken… and iterate."],
    ["Parche de balance: tu último golpe ha sido nerfeado.", "Balance patch: your last hit got nerfed."],
  ];

  document.addEventListener("click", (e) => {
    const p = e.target.closest?.(".cs-portrait");
    if (!p) return;
    pokes++;
    store.set("pokes", pokes);
    if (pokes <= 10) addCoins(1);
    p.classList.remove("is-poked");
    void p.offsetWidth;
    p.classList.add("is-poked");
    // La frase sale FUERA del retrato (al lado en escritorio, debajo en móvil)
    // para no tapar la animación del personaje.
    const stage = p.closest(".cs-stage") || p.parentElement;
    const col = p.closest(".cs-portrait-col") || p;
    stage.querySelector(".pmm-bubble")?.remove();
    clearTimeout(bubbleTimer);
    const b = document.createElement("span");
    b.className = "pmm-bubble pmm-bubble--out";
    b.textContent = lines[rnd(0, lines.length - 1)][L() === "en" ? 1 : 0];
    stage.appendChild(b);
    const sr = stage.getBoundingClientRect();
    const cr = col.getBoundingClientRect();
    const dossier = stage.querySelector(".cs-dossier");
    const sideBySide = dossier ? dossier.getBoundingClientRect().left >= cr.right - 4 : false;
    if (sideBySide) {
      // Junto al personaje, a la derecha del marco
      b.dataset.side = "right";
      b.style.left = `${Math.round(cr.right - sr.left + 18)}px`;
      b.style.top = `${Math.round(cr.top - sr.top + Math.min(120, cr.height * 0.18))}px`;
    } else {
      // Apilado (móvil/tablet): debajo del marco del retrato
      b.dataset.side = "below";
      const w = b.offsetWidth;
      const left = Math.max(8, Math.min(sr.width - w - 8, cr.left - sr.left + (cr.width - w) / 2));
      b.style.left = `${Math.round(left)}px`;
      b.style.top = `${Math.round(cr.bottom - sr.top + 16)}px`;
    }
    bubbleTimer = setTimeout(() => b.remove(), 2000);
  });

  /* ---------- Código Konami ---------- */
  const code = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let ki = 0;
  document.addEventListener("keydown", (e) => {
    ki = e.key === code[ki] || e.key.toLowerCase() === code[ki] ? ki + 1 : 0;
    if (ki === code.length) {
      ki = 0;
      claim("konami", 100);
      confetti(60);
    }
  });

  /* ---------- Arranque y cambio de idioma ---------- */
  drawHud();
  document.querySelectorAll("[data-language]").forEach((b) =>
    b.addEventListener("click", () =>
      setTimeout(drawHud, 60)
    )
  );
})();

// 26. EXTRAS DE JUEGO: acento por enfoque, cartuchos, mapa con peón, banderas y tienda de punteros.

/* Usa la API window.pmmGame del bloque 29 (HUD).
   Cada recompensa se cobra una sola vez y queda guardada, así que recargar no da monedas de nuevo. */
(() => {
  "use strict";
  const G = window.pmmGame;
  if (!G) return;
  const { claim, unlock, toast, confetti, t, store } = G;
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = () => false /* animaciones siempre activas, aunque el sistema pida reducir movimiento */;

  /* ================= SOBRE MÍ: el enfoque tiñe la web ================= */
  function initAbout() {
    const about = q("#about");
    if (!about) return;
    const root = document.documentElement;
    const bounce = () => qa(".cs-attr", about).forEach((row, i) => {
      row.style.setProperty("--d", i * 90 + "ms");
      row.classList.remove("pmm-bounce");
      void row.offsetWidth;
      row.classList.add("pmm-bounce");
    });
    const apply = (replay) => {
      const btn = q('.cs-focus-btn[aria-checked="true"]', about);
      const accent = btn && getComputedStyle(btn).getPropertyValue("--focus-accent").trim();
      if (accent) {
        root.style.setProperty("--coral", accent);
        root.style.setProperty("--pmm-accent", accent);
      }
      if (replay) bounce();
    };
    new MutationObserver(() => apply(true)).observe(about, { attributes: true, attributeFilter: ["data-focus"] });
    const bars = q("#about-attributes");
    if (bars && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { bounce(); io.disconnect(); }
      }, { threshold: 0.4 });
      io.observe(bars);
    }
    apply(false);
  }

  /* ================= PROYECTOS: cartucho y sello "jugado" ================= */
  function initProjects() {
    const list = q("#projects-list");
    if (!list) return;
    const slugOf = (a) => new URL(a.href, location.href).searchParams.get("project") || "";
    const played = () => store.get("played", []);
    /* Proyecto ya visitado: la pantalla de la consola, en reposo, muestra una corona en 8 bits */
    const CROWN = ["#....#....#", "##..###..##", "###.###.###", "###########", "##.##.##.##", "###########"];
    const crownSvg = () => {
      let d = "";
      CROWN.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === "#") d += `M${x} ${y}h1v1h-1z`; }));
      return `<svg class="crt-crown" viewBox="0 0 11 6" shape-rendering="crispEdges" aria-hidden="true" focusable="false"><path d="${d}" fill="currentColor"/></svg>`;
    };
    const stamp = () => {
      const p = played();
      qa(".crt-unit", list).forEach((a) => {
        if (!p.includes(slugOf(a))) return;
        a.classList.add("is-played");
        const idle = q(".crt-screen-idle", a);
        if (idle && !q(".crt-crown", idle)) idle.insertAdjacentHTML("beforeend", crownSvg());
      });
    };
    new MutationObserver(stamp).observe(list, { childList: true });
    stamp();
    list.addEventListener("click", (e) => {
      const a = e.target.closest(".crt-unit");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.classList.contains("is-inserting")) { e.preventDefault(); return; }
      const slug = slugOf(a), p = played();
      if (!p.includes(slug)) { store.set("played", [...p, slug]); claim("proj:" + slug, 2); }
      if (reduce()) return;
      e.preventDefault();
      a.classList.add("is-inserting");
      setTimeout(() => { location.href = a.href; }, 800);
    });
  }

  /* ================= CONTACTO: tienda de punteros ================= */
  const INK = "#12062e";
  /* Colección original: guiños a géneros conocidos, sin copiar personajes ni assets. */
  const SKINS = [
    { id: "classic", price: 0, rarity: ["Base", "Base"], name: ["Clásico", "Classic"], hint: ["La lectura más limpia", "The cleanest read"], hot: [0, 0], inner: `<path d="M5 3v21l6-5 4 9 4-2-4-9h8z" fill="#fff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` },
    { id: "arrow", price: 15, rarity: ["Común", "Common"], name: ["Flecha 8 bits", "8-bit arrow"], hint: ["Arcade: estela de píxeles", "Arcade: pixel trail"], hot: [3, 2], inner: `<path d="M3 2h4v3h3v3h3v3h3v3h3v3h3v3h3v4h-8v3h3v6h-6v-5h-3v3H8v3H3z" fill="#7bdc4b" stroke="${INK}" stroke-width="2" shape-rendering="crispEdges"/><path d="M5 6h2v16H5zM7 8h2v2H7zM10 11h2v2h-2z" fill="#eaffd9"/>` },
    { id: "wand", price: 30, rarity: ["Rara", "Rare"], name: ["Varita de estrella", "Star wand"], hint: ["Magia: estrellitas y destellos", "Magic: tiny stars and twinkles"], hot: [7, 7], inner: `<path d="M12 12l15 15" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M12 12l15 15" stroke="#c98a4b" stroke-width="2" stroke-linecap="round"/><g class="pmm-wand-tip"><path d="M9 1L11.12 6.09L16.61 6.53L12.42 10.11L13.7 15.47L9 12.6L4.3 15.47L5.58 10.11L1.39 6.53L6.88 6.09Z" fill="#ffd23f" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 1L11.12 6.09L16.61 6.53L12.42 10.11L13.7 15.47L9 12.6L4.3 15.47L5.58 10.11L1.39 6.53L6.88 6.09Z" fill="#fff3a6" transform="translate(9 9) scale(.42) translate(-9 -9)"/></g>` },
    { id: "glove", price: 45, rarity: ["Épica", "Epic"], name: ["Mira de plasma", "Plasma sight"], hint: ["Shooter: anillos y fijado", "Shooter: rings and lock-on"], hot: [16, 16], inner: `<circle cx="16" cy="16" r="10" fill="rgba(61,214,245,.16)" stroke="${INK}" stroke-width="5.5"/><circle cx="16" cy="16" r="10" fill="none" stroke="#3dd6f5" stroke-width="2.6"/><path d="M16 1v9M16 22v9M1 16h9M22 16h9" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M16 2v7M16 23v7M2 16h7M23 16h7" stroke="#e9fcff" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="16" r="2.6" fill="#ff4f7b" stroke="${INK}" stroke-width="1.4"/>` },
    { id: "sword", price: 60, rarity: ["Legendaria", "Legendary"], name: ["Filo del fénix", "Phoenix blade"], hint: ["Fantasía: brasas y tajos de fuego", "Fantasy: embers and fire slashes"], hot: [2, 2], inner: `<path d="M2 2l10 2.5 12 13-6.5 6.5-13-12z" fill="#ffb13d" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M2 2l9.5 3 10 11.5z" fill="#fff0a8"/><path d="M5 5l15 15" stroke="#e8452c" stroke-width="2" stroke-linecap="round"/><path d="M13 27q4-9 14-14l2 4q-9 2-12 12z" fill="#ff5a2a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M22 22l6 6" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M22 22l6 6" stroke="#8b3fa0" stroke-width="2.6" stroke-linecap="round"/><circle cx="28.5" cy="28.5" r="2.8" fill="#3dd6f5" stroke="${INK}" stroke-width="1.6"/>` },
  ];
  /* Tamaño real del cursor en pantalla (un cursor normal ronda los 24 px); los dibujos están en una rejilla de 32 */
  const CUR_PX = 24, CUR_K = CUR_PX / 32;
  const svg = (s, pointer) => `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${s.inner}${pointer ? `<circle cx="27" cy="27" r="4" fill="#b8d96b" stroke="${INK}" stroke-width="2"/>` : ""}</svg>`;
  const cursorCss = () => `@media (hover:hover){html.pmm-cursor-ready:not(.modo-calma),html.pmm-cursor-ready:not(.modo-calma) *{cursor:none!important}}`;
  function initShop() {
    const style = document.createElement("style");
    style.id = "pmm-cursor";
    document.head.appendChild(style);
    const fxLayer = document.createElement("div");
    fxLayer.className = "pmm-cursor-fx-layer";
    fxLayer.setAttribute("aria-hidden", "true");
    const cursorLive = document.createElement("div");
    cursorLive.className = "pmm-cursor-live";
    fxLayer.appendChild(cursorLive);
    document.body.appendChild(fxLayer);

    let activeCursor = { ...SKINS[0], hot: [0, 0] }, lastPointer = null, lastMove = null, lastTrailAt = 0;
    let touchHoverNodes = [], touchHoverTimer = 0;
    const positionCursor = (x, y, tilt = 0, scale = 1) => {
      cursorLive.style.left = `${x - activeCursor.hot[0]}px`;
      cursorLive.style.top = `${y - activeCursor.hot[1]}px`;
      cursorLive.style.setProperty("--cursor-hot-x", `${activeCursor.hot[0]}px`);
      cursorLive.style.setProperty("--cursor-hot-y", `${activeCursor.hot[1]}px`);
      cursorLive.style.setProperty("--cursor-tilt", `${tilt.toFixed(1)}deg`);
      cursorLive.style.setProperty("--cursor-scale", scale.toFixed(3));
      cursorLive.style.opacity = "1";
      document.documentElement.classList.add("pmm-cursor-ready");
    };
    const calmMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const spawnFx = (className, x, y, tier, life) => {
      const node = document.createElement("span");
      node.className = className;
      node.dataset.tier = String(tier);
      node.dataset.skin = activeCursor.id;
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
      fxLayer.appendChild(node);
      window.setTimeout(() => node.remove(), life);
      return node;
    };
    const emitParticle = (x, y, tier, burst = false) => {
      const angle = Math.random() * Math.PI * 2;
      const distance = burst ? 8 + tier * 4 + Math.random() * 8 : 3 + tier * 2 + Math.random() * 4;
      const life = 300 + tier * 70;
      const node = spawnFx("pmm-cursor-particle", x, y, tier, life);
      node.style.animationDuration = `${life}ms`;
      if (activeCursor.id === "wand") node.style.color = ["#ffd23f", "#fff3a6", "#d9c2ff"][Math.floor(Math.random() * 3)];
      node.style.setProperty("--particle-x", `${Math.cos(angle) * distance}px`);
      /* las brasas del nivel 4 suben, como fuego */
      node.style.setProperty("--particle-y", `${Math.sin(angle) * distance - (tier === 4 && !burst ? 10 : 0)}px`);
    };
    const emitClick = (event) => {
      if (activeCursor.id === "classic" || calmMotion.matches) return;
      const tier = Math.floor(activeCursor.price / 15);
      const { clientX: x, clientY: y } = event;
      spawnFx("pmm-cursor-pulse", x, y, tier, 500);
      if (tier === 3) spawnFx("pmm-cursor-lock", x, y, tier, 450);
      if (tier === 4) spawnFx("pmm-cursor-slash", x, y, tier, 380);
      for (let i = 0; i < 1 + tier * 2; i++) emitParticle(x, y, tier, true);
      cursorLive.classList.remove("is-clicking");
      void cursorLive.offsetWidth;
      cursorLive.classList.add("is-clicking");
      window.setTimeout(() => cursorLive.classList.remove("is-clicking"), 220);
    };
    const installTouchHoverStyles = () => {
      const mirroredRules = [];
      const visit = (rules, wrappers = []) => {
        for (const rule of rules) {
          if (rule.selectorText && rule.style && /:hover\b/.test(rule.selectorText)) {
            const selector = rule.selectorText.replace(/:hover\b/g, ".is-touch-hover");
            mirroredRules.push(`${wrappers.map((wrapper) => `${wrapper}{`).join("")}${selector}{${rule.style.cssText}}${"}".repeat(wrappers.length)}`);
          } else if (rule.cssRules && rule.cssText.startsWith("@") && !/^@(?:-webkit-)?keyframes\b/i.test(rule.cssText)) {
            const brace = rule.cssText.indexOf("{");
            if (brace > 0) visit(rule.cssRules, [...wrappers, rule.cssText.slice(0, brace).trim()]);
          }
        }
      };
      for (const sheet of document.styleSheets) {
        try { visit(sheet.cssRules); } catch { /* Omitimos hojas externas sin acceso CSSOM. */ }
      }
      if (!mirroredRules.length) return;
      const touchStyles = document.createElement("style");
      touchStyles.id = "pmm-touch-hover-styles";
      touchStyles.textContent = mirroredRules.join("\n");
      document.head.appendChild(touchStyles);
    };
    const setTouchHoverPath = (target) => {
      const next = [];
      for (let node = target; node && node !== document.body; node = node.parentElement) next.push(node);
      touchHoverNodes.forEach((node) => { if (!next.includes(node)) node.classList.remove("is-touch-hover"); });
      next.forEach((node) => node.classList.add("is-touch-hover"));
      touchHoverNodes = next;
    };
    const clearTouchHover = () => {
      clearTimeout(touchHoverTimer);
      touchHoverNodes.forEach((node) => node.classList.remove("is-touch-hover"));
      touchHoverNodes = [];
    };
    installTouchHoverStyles();

    document.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") {
        if (event.buttons) setTouchHoverPath(event.target);
        return;
      }
      const now = performance.now();
      const previous = lastMove;
      const dx = previous ? event.clientX - previous.x : 0;
      const dy = previous ? event.clientY - previous.y : 0;
      const dt = previous ? Math.max(8, now - previous.time) : 16;
      const speed = Math.hypot(dx, dy) / dt;
      lastMove = { x: event.clientX, y: event.clientY, time: now };
      lastPointer = { x: event.clientX, y: event.clientY, pointerType: event.pointerType };
      if (activeCursor.id === "classic") return;
      const tilt = Math.max(-14, Math.min(14, (dx / dt) * 8));
      const tier = Math.floor(activeCursor.price / 15);
      const over = event.target instanceof Element ? event.target : null;
      const clickable = over?.closest("a, button, summary, [role=button]");
      const typing = over?.closest("input, textarea");
      cursorLive.classList.toggle("is-hover", Boolean(clickable));
      positionCursor(event.clientX, event.clientY, tilt, (clickable ? 1.18 : 1) + Math.min(0.06, speed * 0.04));
      /* sin estela al escribir o con movimiento reducido, para no molestar */
      const gap = [999, 110, 90, 75, 60][tier];
      if (!typing && !calmMotion.matches && speed > 0.25 && now - lastTrailAt > gap) {
        lastTrailAt = now;
        const x = event.clientX + (CUR_PX / 2 - activeCursor.hot[0]) * 0.7;
        const y = event.clientY + (CUR_PX / 2 - activeCursor.hot[1]) * 0.7;
        emitParticle(x, y, tier);
      }
    }, { capture: true, passive: true });
    document.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch" && event.isPrimary) {
        clearTimeout(touchHoverTimer);
        setTouchHoverPath(event.target);
      }
      if (event.isPrimary) emitClick(event);
    }, { capture: true, passive: true });
    const endTouch = (event, delay) => {
      if (event.pointerType !== "touch") return;
      clearTimeout(touchHoverTimer);
      touchHoverTimer = window.setTimeout(clearTouchHover, delay);
    };
    document.addEventListener("pointerup", (event) => endTouch(event, 720), true);
    document.addEventListener("pointercancel", (event) => endTouch(event, 180), true);
    const hideCursor = () => { cursorLive.style.opacity = "0"; lastMove = null; document.documentElement.classList.remove("pmm-cursor-ready"); };
    document.addEventListener("mouseleave", hideCursor);
    window.addEventListener("blur", hideCursor);

    const apply = (id) => {
      const s = SKINS.find((x) => x.id === id) || SKINS[0];
      activeCursor = { ...s, hot: s.hot.map((v) => v * CUR_K) };
      cursorLive.dataset.skin = s.id;
      cursorLive.dataset.tier = String(Math.floor(s.price / 15));
      document.documentElement.classList.toggle("pmm-cur", s.id !== "classic");
      style.textContent = s.id === "classic" ? "" : cursorCss();
      cursorLive.innerHTML = s.id === "classic" ? "" : svg(s, false);
      cursorLive.style.transformOrigin = `${activeCursor.hot[0]}px ${activeCursor.hot[1]}px`;
      if (s.id !== "classic" && lastPointer && lastPointer.pointerType !== "touch") positionCursor(lastPointer.x, lastPointer.y);
      else { cursorLive.style.opacity = "0"; document.documentElement.classList.remove("pmm-cursor-ready"); }
    };
    const backdrop = document.createElement("button");
    backdrop.type = "button";
    backdrop.id = "pmm-shop-backdrop";
    backdrop.className = "pmm-shop-backdrop";
    backdrop.hidden = true;
    backdrop.setAttribute("aria-label", t("Cerrar tienda", "Close shop"));
    const panel = document.createElement("aside");
    panel.id = "pmm-shop-panel";
    panel.className = "pmm-shop-panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "pmm-shop-title");
    panel.setAttribute("tabindex", "-1");
    panel.innerHTML = `<div class="pmm-shop-panel-head"><span class="pmm-shop-panel-kicker">${t("MONEDAS · TIENDA", "COINS · SHOP")}</span><button type="button" class="pmm-shop-close" aria-label="${t("Cerrar tienda", "Close shop")}">×</button></div>`;
    const host = document.createElement("div");
    host.className = "pmm-shop";
    panel.appendChild(host);
    document.body.append(backdrop, panel);

    let closeTimer = 0;
    const shopToggle = () => q("#pmm-shop-toggle");
    const closePanel = () => {
      if (panel.hidden) return;
      panel.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        panel.hidden = true;
        backdrop.hidden = true;
        document.body.classList.remove("pmm-shop-open");
        shopToggle()?.setAttribute("aria-expanded", "false");
        shopToggle()?.focus();
      }, 240);
    };
    const openPanel = () => {
      clearTimeout(closeTimer);
      panel.hidden = false;
      backdrop.hidden = false;
      document.body.classList.add("pmm-shop-open");
      shopToggle()?.setAttribute("aria-expanded", "true");
      requestAnimationFrame(() => {
        panel.classList.add("is-open");
        backdrop.classList.add("is-open");
      });
      panel.querySelector(".pmm-shop-close")?.focus();
    };
    panel.querySelector(".pmm-shop-close")?.addEventListener("click", closePanel);
    backdrop.addEventListener("click", closePanel);
    window.addEventListener("pmm:open-shop", openPanel);
    document.addEventListener("click", (event) => {
      if (event.target.closest("#pmm-shop-toggle")) openPanel();
    });
    document.addEventListener("keydown", (event) => {
      if (panel.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = [...panel.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) {
        event.preventDefault();
        panel.focus();
      } else if (event.shiftKey && document.activeElement === focusable[0]) {
        event.preventDefault();
        focusable[focusable.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
        event.preventDefault();
        focusable[0].focus();
      }
    });

    const render = () => {
      const owned = store.get("cur_owned", ["classic"]), eq = store.get("cur_eq", "classic"), coins = G.getCoins();
      panel.querySelector(".pmm-shop-panel-kicker").textContent = t("MONEDAS · TIENDA", "COINS · SHOP");
      panel.querySelector(".pmm-shop-close").setAttribute("aria-label", t("Cerrar tienda", "Close shop"));
      backdrop.setAttribute("aria-label", t("Cerrar tienda", "Close shop"));
      host.innerHTML = `<div class="pmm-shop-intro"><span class="pmm-shop-intro-mark" aria-hidden="true">✦</span><div><h3 id="pmm-shop-title">${t("Tienda de punteros", "Cursor shop")}</h3><p>${t("Colecciona punteros con personalidad. Cuanto más raro, más vivo será su efecto.", "Collect cursors with personality. The rarer they are, the livelier their effect.")}</p></div></div><div class="pmm-shop-wallet"><span>${t("Tu saldo", "Your balance")}</span><strong>🪙 ${coins}</strong></div><div class="pmm-skins">` +
        SKINS.map((s) => {
          const has = owned.includes(s.id);
          const locale = G.L() === "en" ? 1 : 0;
          const status = eq === s.id ? t("Equipado", "Equipped") : has ? t("Equipar", "Equip") : `🪙 ${s.price}`;
          const price = s.price ? `${s.price} ${t("monedas", "coins")}` : t("Gratis", "Free");
          const locked = !has && coins < s.price;
          return `<button type="button" class="pmm-skin${eq === s.id ? " is-equipped" : ""}${locked ? " is-locked" : ""}" data-skin="${s.id}" data-tier="${Math.floor(s.price / 15)}" data-price="${s.price}" aria-pressed="${eq === s.id}" title="${s.hint[locale]}"><span class="pmm-skin-prev">${svg(s, false)}</span><span class="pmm-skin-copy"><b>${s.name[locale]}</b><em>${s.rarity[locale]}</em></span><small class="pmm-skin-price">${price}</small><small class="pmm-skin-status">${status}</small></button>`;
        }).join("") + "</div>";
    };
    host.addEventListener("click", (e) => {
      const b = e.target.closest(".pmm-skin");
      if (!b) return;
      const s = SKINS.find((x) => x.id === b.dataset.skin), owned = store.get("cur_owned", ["classic"]);
      if (!owned.includes(s.id)) {
        if (!G.spend(s.price)) {
          const miss = s.price - G.getCoins();
          toast(t(`Te faltan ${miss} 🪙`, `You need ${miss} more 🪙`));
          return;
        }
        owned.push(s.id); store.set("cur_owned", owned);
        toast(t(`¡Comprado: ${s.name[0]}!`, `Bought: ${s.name[1]}!`));
      }
      store.set("cur_eq", s.id); apply(s.id); render();
      requestAnimationFrame(() => {
        const equippedButton = [...host.querySelectorAll(".pmm-skin")].find((item) => item.dataset.skin === s.id);
        if (!equippedButton) return;
        equippedButton.focus({ preventScroll: true });
        equippedButton.classList.add("is-activating");
        window.setTimeout(() => equippedButton.classList.remove("is-activating"), 850);
      });
    });
    G.onHud(render);
    window.addEventListener("pmm:progress-reset", () => {
      apply("classic");
      render();
    });
    apply(store.get("cur_eq", "classic"));
    render();
  }

  const run = () => {
    [initAbout, initProjects, initShop].forEach((initializer) => {
      try { initializer(); } catch (error) { console.error("Portfolio interaction failed:", error); }
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();

/* TEMA EDITOR: menú de jerarquía (móvil), barra de XP en la cabecera y textos ES/EN de la sección Proceso. */
(function () {
  var onProject = document.body.getAttribute("data-page") === "project";
  var base = onProject ? "index.html" : "";
  var T = {
    es: {
      root: "▾ Portfolio", hier: "JERARQUÍA", nav: "Jerarquía del portfolio",
      items: { top: "Portada", about: "Sobre mí", process: "Proceso", projects: "Proyectos", skills: "Habilidades", documents: "Investigación", awards: "Reconocimientos", experience: "Experiencia", contact: "Contacto" },
      eyebrow: "Proceso", title: "Cómo diseño,<br /><em>paso a paso.</em>",
      intro: "Cada cámara de pruebas muestra una parte de mi proceso con una animación simple. Son esquemas ilustrativos, no un proyecto concreto.",
      w1: "1 · Pregunta", w1tag: "hipótesis", w1d: "Empiezo por una pregunta concreta: qué quiero que haga o sienta el jugador.", w1Alt: "Animación: se escribe una pregunta y aparecen posibles respuestas",
      w2: "2 · Prototipo", w2tag: "cámara de pruebas", w2d: "Construyo lo mínimo para poder tocar la idea: bloques grises y reglas básicas.", w2Alt: "Animación: aparecen paneles grises y un Cubo de Compañía los cruza saltando",
      w3: "3 · Playtest", w3tag: "sujeto de pruebas", w3d: "Lo prueba otra persona y observo dónde se atasca, sin explicarle nada.", w3Alt: "Animación: un cubo recorre el nivel y se atasca en un obstáculo mientras alguien observa",
      w4: "4 · Ajuste", w4tag: "calibración", w4d: "Cambio un valor según lo observado y vuelvo a probar.", w4Alt: "Animación: un control deslizante estrecha el hueco entre dos plataformas",
      w5: "Diseño de niveles", w5tag: "plano", w5d: "Primero el espacio y el ritmo, sin arte: dónde empieza el jugador, dónde descansa y dónde se pone a prueba (la curva de abajo).", w5Alt: "Plano de un nivel que se traza de inicio a torreta con su curva de ritmo",
      w6: "Narrativa", w6tag: "ramas", w6d: "Cada decisión abre ramas con consecuencias: lo escribo como grafo antes de escribir una sola línea.", w6Alt: "Grafo de diálogo que se ilumina de la decisión a los dos finales",
      start: "Inicio", check: "Checkpoint", key: "Llave", boss: "Torreta",
      n0: "Inicio", n1: "¿Confiar en él?", n2: "Sí", n3: "No", n4: "Final A", n5: "Final B"
    },
    en: {
      root: "▾ Portfolio", hier: "HIERARCHY", nav: "Portfolio hierarchy",
      items: { top: "Cover", about: "About me", process: "Process", projects: "Projects", skills: "Skills", documents: "Research", awards: "Recognition", experience: "Experience", contact: "Contact" },
      eyebrow: "Process", title: "How I design,<br /><em>step by step.</em>",
      intro: "Each test chamber shows one part of my process with a simple animation. They are illustrative diagrams, not a specific project.",
      w1: "1 · Question", w1tag: "hypothesis", w1d: "I start with a concrete question: what do I want the player to do or feel.", w1Alt: "Animation: a question is typed and possible answers appear",
      w2: "2 · Prototype", w2tag: "test chamber", w2d: "I build the minimum to touch the idea: grey panels and basic rules.", w2Alt: "Animation: grey panels appear and a Companion Cube hops across them",
      w3: "3 · Playtest", w3tag: "test subject", w3d: "Someone else plays it and I watch where they get stuck, without explaining anything.", w3Alt: "Animation: a cube runs the level and gets stuck at an obstacle while someone watches",
      w4: "4 · Adjust", w4tag: "calibration", w4d: "I change one value based on what I saw and test again.", w4Alt: "Animation: a slider narrows the gap between two platforms",
      w5: "Level design", w5tag: "blueprint", w5d: "Space and pacing first, no art: where the player starts, rests and gets tested (the curve below).", w5Alt: "Level blueprint traced from start to turret with its pacing curve",
      w6: "Narrative", w6tag: "branches", w6d: "Each choice opens branches with consequences: I write it as a graph before writing a single line.", w6Alt: "Dialogue graph lighting up from the decision to both endings",
      start: "Start", check: "Checkpoint", key: "Key", boss: "Turret",
      n0: "Start", n1: "Trust him?", n2: "Yes", n3: "No", n4: "Ending A", n5: "Ending B"
    }
  };
  var ids = ["top", "about", "process", "projects", "skills", "documents", "awards", "experience", "contact"];
  function L() { return document.documentElement.lang === "en" ? T.en : T.es; }
  function $(s, r) { return (r || document).querySelector(s); }
  var shell = $(".site-shell");

  /* Jerarquía = menú desplegable del móvil */
  var nav = document.createElement("nav");
  nav.className = "ed-hierarchy"; nav.id = "ed-hierarchy";
  nav.innerHTML = '<h2></h2><div class="ed-root"></div><ul></ul>';
  var ul = $("ul", nav);
  ids.forEach(function (id, i) {
    var li = document.createElement("li"), a = document.createElement("a");
    li.style.setProperty("--i", i);
    a.href = base + "#" + id; a.setAttribute("data-ed", id);
    li.appendChild(a); ul.appendChild(li);
  });
  shell.appendChild(nav);
  var toggle = $(".mobile-toggle"), mainNav = $(".main-nav");
  if (toggle) toggle.setAttribute("aria-controls", "ed-hierarchy");
  function sync() {
    var open = !!(mainNav && mainNav.classList.contains("is-open"));
    nav.classList.toggle("is-open", open);
    if (toggle) toggle.textContent = open ? "✕" : "☰";
  }
  function closeMenu() {
    if (mainNav) mainNav.classList.remove("is-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    sync();
  }
  if (mainNav) new MutationObserver(sync).observe(mainNav, { attributes: true, attributeFilter: ["class"] });
  nav.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-ed]");
    if (!a) return;
    if (!onProject) {
      var el = document.getElementById(a.getAttribute("data-ed"));
      if (el) { e.preventDefault(); el.scrollIntoView({ behavior: "auto", block: "start" }); }
    }
    closeMenu();
  });
  document.addEventListener("click", function (e) {
    if (nav.classList.contains("is-open") && !nav.contains(e.target) && !(toggle && toggle.contains(e.target))) closeMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { closeMenu(); if (toggle) toggle.focus(); }
  });

  /* Barra de XP en la cabecera */
  var xp = document.createElement("div");
  xp.className = "ed-xp"; xp.setAttribute("aria-hidden", "true");
  xp.innerHTML = '<b>XP</b><span class="ed-xp-track"><i></i></span><span class="ed-xp-pct">0%</span>';
  var brand = $(".topbar .brand");
  if (brand) brand.insertAdjacentElement("afterend", xp);

  function render() {
    var t = L();
    $("h2", nav).textContent = t.hier;
    $(".ed-root", nav).textContent = t.root;
    nav.setAttribute("aria-label", t.nav);
    nav.querySelectorAll("a[data-ed]").forEach(function (a) { a.textContent = t.items[a.getAttribute("data-ed")]; });
    var p = $("#process");
    if (p) {
      p.querySelectorAll("[data-t]").forEach(function (n) {
        var v = t[n.getAttribute("data-t")];
        if (v == null) return;
        if (n instanceof SVGElement) n.textContent = v; else n.innerHTML = v;
      });
      p.querySelectorAll("[data-alt]").forEach(function (n) { n.setAttribute("aria-label", t[n.getAttribute("data-alt") + "Alt"]); });
    }
  }

  function update() {
    var y = window.scrollY + window.innerHeight * 0.35, cur = "top";
    ids.forEach(function (id) {
      var el = id === "top" ? $(".hero-section") : document.getElementById(id);
      if (el && el.getBoundingClientRect().top + window.scrollY <= y) cur = id;
    });
    nav.querySelectorAll("a[data-ed]").forEach(function (a) {
      if (a.getAttribute("data-ed") === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0;
    $(".ed-xp-track i", xp).style.width = pct + "%";
    $(".ed-xp-pct", xp).textContent = pct + "%";
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }, { passive: true });
  window.addEventListener("resize", update);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  render(); update();
})();


/* PROCESO · guiño al editor de niveles.
   Cada ventana tiene ▶/⏸ (pausar la animación) y ↻ (reiniciar). El "modo edición" (interruptor o tecla E)
   congela las animaciones y activa una mini interacción por ventana. Al salir, los cambios se restablecen. */
(function () {
  var section = document.getElementById("process");
  if (!section) return;
  var NS = "http://www.w3.org/2000/svg", CELL = 20;
  var TXT = {
    es: {
      mode: "Modo edición", modeTitle: "Activar o desactivar el modo edición (tecla E)",
      pause: "Pausar animación", play: "Reproducir animación", restart: "Reiniciar animación",
      reset: "Restablecer los cambios de esta ventana", lockedPlay: "Sal del modo edición para reproducir la animación",
      hints: [
        "Haz clic en una respuesta para elegirla.",
        "Clic para colocar o borrar paneles (también en el suelo). El cubo lo prueba solo.",
        "Observa al cubo y anota dónde se atasca; luego arréglalo y vuelve a probar.",
        "Arrastra el deslizador: ¿llega el cubo a saltar el hueco?",
        "Elige una pieza y haz clic en el plano. Arrastra para moverla; clic sobre una pieza para borrarla.",
        "Haz clic en «Sí» o «No» para seguir esa rama."
      ],
      pieces: { start: "Inicio", check: "Checkpoint", boss: "Torreta" },
      p3: {
        find: "Observa al cubo: va a atascarse con algo del nivel.",
        stuck: "¡Atascado! Haz clic en el muro naranja para anotar el problema.",
        wait: "Espera un momento: el cubo todavía está corriendo.",
        miss: "Haz clic sobre el muro naranja, que es lo que lo bloquea.",
        found: "Anotado. Ahora haz clic otra vez en el muro para bajarlo.",
        foundHint: "Haz clic en el muro naranja para bajarlo y poder saltarlo.",
        retest: "Arreglado. Vuelve a probar…",
        fixed: "¡Funciona! Nueva cámara, nueva prueba.",
        complete: "¡Playtest completo! Has encontrado y arreglado todos los atascos.",
        score: "Arreglados",
        reward: "Playtest superado: +3 monedas",
        names: { wall: "Muro", gap: "Salto", boss: "Torreta" },
        gap: {
          find: "Observa al cubo: va a intentar saltar un hueco.",
          stuck: "¡Se cae! Salta un instante tarde, justo al dejar el borde, y no llega. Haz clic en el hueco para anotar el problema.",
          miss: "Haz clic sobre el hueco, ahí es donde cae.",
          found: "Anotado. Haz clic otra vez en el hueco para añadir coyote jump (unos milisegundos de margen para saltar tras dejar el borde).",
          foundHint: "Haz clic en el hueco para añadir coyote jump y que el salto tardío cuente.",
          retest: "Coyote jump añadido (zona verde). Vuelve a probar…",
          label: "COYOTE 0,15 s",
          pop: "¡COYOTE!"
        },
        boss: {
          find: "Observa al cubo: va a cruzar el campo de visión de una torreta.",
          stuck: "¡La torreta lo abate! Haz clic en la torreta para anotar el problema.",
          miss: "Haz clic sobre la torreta, es lo que lo abate.",
          found: "Anotado. Haz clic otra vez en la torreta para reducirle la vida y frenar su cadencia.",
          foundHint: "Haz clic en la torreta para reducirle la vida y frenar su cadencia.",
          retest: "Torreta ajustada. Vuelve a probar…"
        }
      },
      p5: {
        tension: "TENSIÓN →", clear: "Limpiar",
        empty: "Coloca primero el Inicio del nivel.",
        noStart: "Falta el Inicio: marca dónde empieza el jugador.",
        noBoss: "Falta la Torreta: es el final del recorrido.",
        order: "La Torreta debe ir a la derecha del Inicio.",
        ok: "¡Nivel listo! Añade Checkpoints y mira cómo cambia la curva."
      }
    },
    en: {
      mode: "Edit mode", modeTitle: "Turn edit mode on or off (E key)",
      pause: "Pause animation", play: "Play animation", restart: "Restart animation",
      reset: "Reset this window's changes", lockedPlay: "Leave edit mode to play the animation",
      hints: [
        "Click an answer to pick it.",
        "Click to place or erase panels (ground too). The cube tests it on its own.",
        "Watch the cube and note where it gets stuck; then fix it and retest.",
        "Drag the slider: can the cube clear the gap?",
        "Pick a piece and click the plan. Drag to move it; click a piece to delete it.",
        "Click “Yes” or “No” to follow that branch."
      ],
      pieces: { start: "Start", check: "Checkpoint", boss: "Turret" },
      p3: {
        find: "Watch the cube: it's going to get stuck on something.",
        stuck: "Stuck! Click the orange wall to note the problem.",
        wait: "Hold on: the cube is still running.",
        miss: "Click the orange wall, that's what blocks it.",
        found: "Noted. Now click the wall again to lower it.",
        foundHint: "Click the orange wall to lower it so it can be jumped.",
        retest: "Fixed. Retesting…",
        fixed: "It works! New chamber, new test.",
        complete: "Playtest complete! You found and fixed every blocker.",
        score: "Fixed",
        reward: "Playtest cleared: +3 coins",
        names: { wall: "Wall", gap: "Jump", boss: "Turret" },
        gap: {
          find: "Watch the cube: it's going to try to jump a gap.",
          stuck: "It falls! It jumps a moment late, right after leaving the ledge, and doesn't make it. Click the gap to note the problem.",
          miss: "Click the gap, that's where it falls.",
          found: "Noted. Click the gap again to add coyote jump (a few milliseconds of grace to jump after leaving the ledge).",
          foundHint: "Click the gap to add coyote jump so the late jump still counts.",
          retest: "Coyote jump added (green zone). Retesting…",
          label: "COYOTE 0.15 s",
          pop: "COYOTE!"
        },
        boss: {
          find: "Watch the cube: it's about to cross a turret's line of sight.",
          stuck: "The turret shoots it down! Click the turret to note the problem.",
          miss: "Click the turret, that's what shoots it down.",
          found: "Noted. Click the turret again to lower its health and slow its fire rate.",
          foundHint: "Click the turret to lower its health and slow its fire rate.",
          retest: "Turret tuned. Retesting…"
        }
      },
      p5: {
        tension: "TENSION →", clear: "Clear",
        empty: "Place the level Start first.",
        noStart: "Start is missing: mark where the player begins.",
        noBoss: "Turret is missing: it's the end of the route.",
        order: "The Turret must be to the right of the Start.",
        ok: "Level ready! Add Checkpoints and watch the curve change."
      }
    }
  };
  function T() { return TXT[document.documentElement.lang === "en" ? "en" : "es"]; }
  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function ptOf(svg, ev) {
    var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    var m = svg.getScreenCTM();
    return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function box(n) { return { x: +n.getAttribute("x"), y: +n.getAttribute("y"), w: +n.getAttribute("width"), h: +n.getAttribute("height") }; }
  function inBox(p, b) { return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }
  var MONO = "IBM Plex Mono, monospace";

  var wins = [].slice.call(section.querySelectorAll(".ed-win"));
  var editing = false, mods = [], hintEls = [];

  /* sello CLEAR / FAIL */
  function makeStamp(svg, x, y) {
    var g = el("g", { class: "ed-stamp", transform: "translate(" + x + "," + y + ") rotate(-6)" }, svg);
    var inner = el("g", { class: "ed-keep ed-stamp-in" }, g);
    var r = el("rect", { x: -30, y: -12, width: 60, height: 17, rx: 2, fill: "#111820", "fill-opacity": ".88", "stroke-width": "1.5" }, inner);
    var t = el("text", { "text-anchor": "middle", y: 1, "font-size": 11, "font-weight": 700, "font-family": MONO, "letter-spacing": 1 }, inner);
    g.style.display = "none";
    return {
      node: g,
      show: function (ok) {
        var c = ok ? "#b8d96b" : "#ff6b4a";
        t.textContent = ok ? "PASSED" : "FAILED"; t.setAttribute("fill", c); r.setAttribute("stroke", c);
        g.style.display = "";
        inner.style.animation = "none"; void inner.getBoundingClientRect(); inner.style.animation = "";
      },
      hide: function () { g.style.display = "none"; }
    };
  }

  /* mini simulación: un cubo que corre, salta huecos y paredes bajas, y reaparece */
  function makeSim(o) {
    var S = 16, SPEED = 70, G = 600, JV = -190;
    var cube = el("rect", { class: "ed-cube", width: S, height: S, fill: o.color, stroke: "#111820", "stroke-width": 1 }, o.svg);
    var st = { x: 0, y: 0, vy: 0, ground: false, maxX: 0, stuck: 0, wait: 0, run: false, air: 0, jumped: false };
    function hit(x, y, list) {
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (x < s.x + s.w && x + S > s.x && y < s.y + s.h && y + S > s.y + 0.001) return s;
      }
      return null;
    }
    function solidAt(px, py, list) {
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (px >= s.x && px < s.x + s.w && py >= s.y && py < s.y + s.h) return true;
      }
      return false;
    }
    function draw() { cube.setAttribute("x", st.x.toFixed(2)); cube.setAttribute("y", st.y.toFixed(2)); }
    function finish(ok) { st.run = false; st.wait = o.repeat ? 1.1 : Infinity; o.onEnd(ok); }
    var api = {
      node: cube,
      reset: function () {
        st.x = o.spawn.x; st.y = o.spawn.y; st.vy = 0; st.ground = false; st.maxX = st.x; st.stuck = 0; st.run = true; st.air = 0; st.jumped = false;
        cube.style.display = ""; draw(); o.onStart();
      },
      step: function (dt) {
        if (!st.run) {
          if (!o.repeat || (o.hold && o.hold())) return;
          st.wait -= dt;
          if (st.wait <= 0) api.reset();
          return;
        }
        var list = o.getSolids(), blocked = false, late = o.lateJump ? o.lateJump() : null;
        var nx = st.x + SPEED * dt;
        if (hit(nx, st.y, list)) blocked = true; else st.x = nx;
        var wasGround = st.ground;
        if (st.ground && (blocked || (!late && !solidAt(st.x + S + 2, st.y + S + 2, list)))) { st.vy = JV; st.ground = false; }
        /* Salto tardío (como un jugador real): pulsa justo DESPUÉS de dejar el borde.
           Solo cuenta si hay coyote time (margen de gracia tras pisar el borde). */
        if (late) {
          st.air = wasGround ? 0 : st.air + dt;
          if (!st.jumped && st.x >= late.pressX && (wasGround || st.air <= late.coyote)) {
            st.vy = JV; st.ground = false; st.jumped = true;
            if (!wasGround && late.onCoyote) late.onCoyote(st.x);
          }
        }
        st.vy += G * dt;
        var ny = st.y + st.vy * dt, s = hit(st.x, ny, list);
        if (s) {
          if (st.vy > 0) { st.y = s.y - S; st.ground = true; } else { st.y = s.y + s.h; st.ground = false; }
          st.vy = 0;
        } else { st.y = ny; st.ground = false; }
        if (st.x > st.maxX + 0.5) { st.maxX = st.x; st.stuck = 0; } else st.stuck += dt;
        draw();
        if (st.y > o.vbH + 12 || st.stuck > 1.6) return finish(false);
        if (st.ground && st.x >= o.goalX) return finish(true);
      }
    };
    return api;
  }

  /* 1 · Pregunta: elegir una respuesta */
  function mod1(win, svg) {
    var chips = [].slice.call(svg.querySelectorAll(".q-chip")), qmark = svg.querySelector(".q-mark");
    var orig = chips.map(function (c) { return { fill: c.getAttribute("fill"), stroke: c.getAttribute("stroke") }; });
    var sel = -1, mark = null;
    function paint() {
      chips.forEach(function (c, i) {
        var on = i === sel;
        c.setAttribute("fill", on ? "rgba(184,217,107,.22)" : orig[i].fill);
        c.setAttribute("stroke", on ? "#b8d96b" : orig[i].stroke);
      });
      if (mark) { mark.remove(); mark = null; }
      if (sel >= 0) {
        var b = box(chips[sel]);
        mark = el("text", { class: "ed-keep ed-pop", x: b.x + b.w / 2, y: b.y + 18, "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: "#b8d96b", "font-family": MONO }, svg);
        mark.textContent = "✓";
      }
      if (qmark) { qmark.textContent = sel >= 0 ? "✓" : "?"; qmark.setAttribute("fill", sel >= 0 ? "#b8d96b" : "#ff6b4a"); }
    }
    svg.addEventListener("click", function (e) {
      if (!editing) return;
      var p = ptOf(svg, e), i = -1;
      chips.forEach(function (c, k) { if (inBox(p, box(c))) i = k; });
      if (i < 0) return;
      sel = sel === i ? -1 : i; paint();
    });
    function reset() { sel = -1; paint(); }
    return { enter: reset, exit: reset, reset: reset };
  }

  /* 2 · Prototipo: bloques y suelo editables; el cubo los prueba */
  function mod2(win, svg) {
    var OY = 8, COLS = 15, GROUND = 5, PROT = 3;
    var cells = {}, ghost = null, stamp = null, sim = null;
    var start = [1, 2, 3, 4, 5, 7, 8, 9, 11, 12, 13];
    function solids() {
      var out = [];
      for (var k in cells) out.push({ x: cells[k].cx * CELL, y: OY + cells[k].cy * CELL, w: CELL, h: CELL });
      return out;
    }
    function put(cx, cy, pop) {
      var r = el("rect", { class: "ed-keep p-floor" + (pop ? " ed-pop" : ""), x: cx * CELL + 0.5, y: OY + cy * CELL + 0.5, width: CELL - 1, height: CELL - 1, fill: "#f7f8f4", stroke: "#111820", "stroke-width": 1 });
      svg.insertBefore(r, ghost);
      cells[cx + "," + cy] = { cx: cx, cy: cy, el: r };
    }
    function clearCells() { for (var k in cells) cells[k].el.remove(); cells = {}; }
    function build() {
      clearCells();
      start.forEach(function (cx) { put(cx, GROUND, false); });
      // Estado inicial deliberadamente bloqueado: el usuario debe retirar el muro para superar la prueba.
      put(9, 3, false); put(9, 4, false);
    }
    function cellOf(e) {
      var p = ptOf(svg, e), cx = Math.floor(p.x / CELL), cy = Math.floor((p.y - OY) / CELL);
      if (cx < PROT || cx >= COLS || cy < 0 || cy > GROUND) return null;
      return { cx: cx, cy: cy };
    }
    svg.addEventListener("pointermove", function (e) {
      if (!editing || !ghost) return;
      var c = cellOf(e);
      if (!c) { ghost.style.display = "none"; return; }
      ghost.setAttribute("x", c.cx * CELL + 0.5); ghost.setAttribute("y", OY + c.cy * CELL + 0.5);
      ghost.style.display = "";
    });
    svg.addEventListener("pointerleave", function () { if (ghost) ghost.style.display = "none"; });
    svg.addEventListener("click", function (e) {
      if (!editing || !sim) return;
      var c = cellOf(e); if (!c) return;
      var k = c.cx + "," + c.cy;
      if (cells[k]) { cells[k].el.remove(); delete cells[k]; } else put(c.cx, c.cy, true);
      sim.reset();
    });
    return {
      enter: function () {
        ghost = el("rect", { class: "ed-ghost", width: CELL - 1, height: CELL - 1, fill: "none", stroke: "#b8d96b", "stroke-dasharray": "3 2" }, svg);
        ghost.style.display = "none";
        stamp = makeStamp(svg, 150, 28);
        sim = makeSim({ svg: svg, color: "#ff6b4a", spawn: { x: 26, y: 92 }, goalX: 248, vbH: 150, getSolids: solids,
          onStart: function () { stamp.hide(); }, onEnd: function (ok) {
            stamp.show(ok);
            if (!ok) pmmSound.play("fail");
          } });
        build(); sim.reset();
      },
      exit: function () {
        clearCells();
        [ghost, stamp && stamp.node, sim && sim.node].forEach(function (n) { if (n) n.remove(); });
        ghost = stamp = sim = null;
      },
      reset: function () { build(); if (sim) sim.reset(); },
      tick: function (dt) { if (sim) sim.step(dt); }
    };
  }

  /* 3 · Playtest: tres situaciones (muro, salto que no llega, jefe difícil). El cubo falla, tú lo anotas, lo arreglas y repites la prueba */
  function mod3(win, svg, inEl) {
    var GY = 108, WW = 18, GOAL = 250, NEED = 3, SCENES = ["wall", "gap", "boss"], HEARTS = 3;
    var wallEl = null, gA = null, gB = null, bossEl = null, bossBg = null, bossFill = null, hearts = [], parts = [];
    var stamp = null, sim = null, simOpts = null, pupil = null, status = null, pin = null, nextLevelTimer = null;
    var hidden = [], state = "run", msg = "find", fixedCount = 0, rewarded = false, scene = "wall";
    var wallX = 150, wallH = 40, gapX = 120, gapW = 54;
    var coyote = false, coyEl = null, coyTxt = null, COY = 0.15, COY_PX = COY * 70; /* 70 = velocidad del cubo */
    var bossX = 236, bossS = 34, bossMax = 100, bossHp = 100, bossCd = 0.9, fight = null, shots = [];
    function put(n, x, y, w, h) { n.setAttribute("x", x); n.setAttribute("y", y); n.setAttribute("width", w); n.setAttribute("height", h); }
    function showN(n, on) { n.style.display = on ? "" : "none"; }
    function mk(attrs) { var n = el("rect", attrs, svg); n.classList.add("ed-keep"); parts.push(n); return n; }
    function solids() {
      if (scene === "gap") return [{ x: 20, y: GY, w: gapX - 20, h: 22 }, { x: gapX + gapW, y: GY, w: 280 - gapX - gapW, h: 22 }];
      var l = [{ x: 20, y: GY, w: 260, h: 22 }];
      if (scene === "wall") l.push({ x: wallX, y: GY - wallH, w: WW, h: wallH });
      return l;
    }
    function drawScene() {
      var gap = scene === "gap", boss = scene === "boss";
      if (gap) { put(gA, 20, GY, gapX - 20, 22); put(gB, gapX + gapW, GY, 280 - gapX - gapW, 22); } else put(gA, 20, GY, 260, 22);
      showN(gB, gap); showN(wallEl, scene === "wall");
      /* Coyote jump visible: zona verde discontinua que prolonga el borde + etiqueta bajo el hueco */
      if (coyEl) {
        var cOn = gap && coyote;
        showN(coyEl, cOn); showN(coyTxt, cOn);
        if (cOn) {
          put(coyEl, gapX, GY, COY_PX, 22);
          coyTxt.setAttribute("x", gapX + gapW / 2);
          coyTxt.textContent = T().p3.gap.label;
        }
      }
      if (scene === "wall") put(wallEl, wallX, GY - wallH, WW, wallH);
      showN(bossEl, boss); showN(bossBg, boss); showN(bossFill, boss);
      if (boss) {
        put(bossEl, bossX, GY - bossS, bossS, bossS);
        put(bossBg, bossX, GY - bossS - 10, bossS, 4);
        put(bossFill, bossX, GY - bossS - 10, bossS * Math.max(bossHp, 0) / bossMax, 4);
      }
      hearts.forEach(function (h, i) { showN(h, boss); h.setAttribute("fill", fight && i >= fight.hp ? "#33414d" : "#b8d96b"); });
    }
    function pinXY() {
      if (scene === "gap") return [gapX + gapW / 2, GY - 24];
      if (scene === "boss") return [bossX - 14, GY - bossS + 2];
      return [wallX + WW / 2, GY - wallH - 22];
    }
    function near(p, m) {
      var b = scene === "gap" ? { x: gapX, y: GY - 18, w: gapW, h: 40 } : scene === "boss" ? { x: bossX, y: GY - bossS, w: bossS, h: bossS } : { x: wallX, y: GY - wallH, w: WW, h: wallH };
      return p.x >= b.x - m && p.x <= b.x + b.w + m && p.y >= b.y - m - 12 && p.y <= b.y + b.h + 4;
    }
    function clearPin() { if (pin) { pin.remove(); pin = null; } }
    function addPin() {
      clearPin();
      var xy = pinXY();
      pin = el("g", { class: "ed-pin is-hit", transform: "translate(" + xy[0] + "," + xy[1] + ")" }, svg);
      var i = el("g", { class: "ed-keep ed-pop" }, pin);
      el("circle", { class: "ed-heat", r: 19, fill: "#b8d96b", "fill-opacity": ".16" }, i);
      el("circle", { class: "ed-core", r: 7, fill: "#b8d96b", stroke: "#111820", "stroke-width": 1.5 }, i);
      var t = el("text", { y: 3.5, "text-anchor": "middle", "font-size": 10, "font-weight": 700, fill: "#111820", "font-family": "Space Grotesk, sans-serif" }, i);
      t.textContent = "!";
    }
    /* jefe: combate sencillo (el cubo dispara, el jefe dispara) */
    function endFight() { shots.forEach(function (q) { q.n.remove(); }); shots = []; fight = null; }
    function startFight() { endFight(); fight = { hp: HEARTS, pT: 0, bT: 0, done: false }; bossHp = bossMax; drawScene(); }
    function spawn(x0, x1, y, color, atBoss) {
      var n = el("rect", { class: "ed-keep", x: x0, y: y, width: 6, height: 6, fill: color }, svg);
      shots.push({ n: n, x: x0, to: x1, dir: x1 > x0 ? 1 : -1, boss: atBoss });
    }
    function stepFight(dt) {
      var cx = +sim.node.getAttribute("x") || 176;
      fight.pT += dt; fight.bT += dt;
      if (fight.pT >= 0.6) { fight.pT -= 0.6; spawn(cx + 16, bossX, GY - 12, "#b8d96b", true); }
      if (fight.bT >= bossCd) { fight.bT -= bossCd; spawn(bossX - 6, cx + 16, GY - 8, "#ff6b4a", false); }
      for (var i = shots.length - 1; i >= 0; i--) {
        var q = shots[i]; q.x += q.dir * 170 * dt; q.n.setAttribute("x", q.x.toFixed(1));
        if ((q.dir > 0 && q.x >= q.to) || (q.dir < 0 && q.x <= q.to)) {
          q.n.remove(); shots.splice(i, 1);
          if (q.boss) bossHp -= 10; else fight.hp--;
        }
      }
      drawScene();
      if (bossHp <= 0 || fight.hp <= 0) {
        var win = bossHp <= 0;
        shots.forEach(function (q) { q.n.remove(); }); shots = []; fight.done = true;
        settle(win);
      }
    }
    function applyFix() {
      if (scene === "gap") coyote = true; /* en vez de acortar el hueco: se añade coyote jump */
      else if (scene === "boss") { bossS = 26; bossMax = 60; bossHp = 60; bossCd = 2.0; }
      else wallH = 20;
      drawScene();
    }
    function newLevel() {
      scene = SCENES[fixedCount % SCENES.length];
      wallX = 100 + Math.round(Math.random() * 89); wallH = 38 + Math.round(Math.random() * 9);
      gapX = 110 + Math.round(Math.random() * 30); gapW = 50 + Math.round(Math.random() * 8); coyote = false;
      bossS = 34; bossMax = 100; bossHp = 100; bossCd = 0.9;
      if (simOpts) simOpts.goalX = scene === "boss" ? 176 : GOAL;
      endFight(); drawScene(); clearPin(); state = "run"; msg = "find";
    }
    function popCoyote(x) {
      var tx = el("text", { class: "ed-keep ed-pop", x: x + 8, y: GY - 30, "text-anchor": "middle", "font-size": 9, "font-weight": 700, fill: "#b8d96b", "font-family": MONO }, svg);
      tx.textContent = T().p3.gap.pop;
      setTimeout(function () { tx.remove(); }, 900);
    }
    function render() {
      if (!status) return;
      var t = T(), p = t.p3, own = p[scene] || {};
      var line = own[msg] != null ? own[msg] : p[msg];
      status.textContent = p.names[scene] + ": " + line + " · " + p.score + " " + fixedCount + "/" + NEED;
      status.classList.toggle("is-ok", msg === "fixed" || msg === "complete");
    }
    function reward() {
      if (rewarded) return;
      rewarded = true;
      if (window.pmmGame) {
        window.pmmGame.claim("playtest", 3, T().p3.reward);
        window.pmmGame.unlock("playtest");
        if (window.pmmGame.confetti) window.pmmGame.confetti(24);
      }
    }
    function settle(ok) {
      if (!ok) {
        if (state === "run") { state = "stuck"; msg = "stuck"; }
        else if (state === "fixed") { state = "found"; msg = "foundHint"; }
        stamp.show(false);
      } else if (state === "fixed") {
        state = "done"; fixedCount++; stamp.show(true);
        msg = fixedCount >= NEED ? "complete" : "fixed";
        if (fixedCount >= NEED) reward();
        else {
          clearTimeout(nextLevelTimer);
          nextLevelTimer = setTimeout(function () {
            if (state === "done" && fixedCount < NEED && sim) sim.reset();
          }, 1100);
        }
      } else stamp.show(true);
      render();
    }
    svg.addEventListener("click", function (e) {
      if (!editing || !sim) return;
      var p = ptOf(svg, e);
      if (state === "run" || state === "fixed") { msg = state === "run" ? "wait" : "retest"; return render(); }
      if (state === "stuck") {
        if (near(p, 30)) { addPin(); state = "found"; msg = "found"; } else msg = "miss";
        render();
      } else if (state === "found") {
        if (near(p, 16)) { applyFix(); clearPin(); state = "fixed"; msg = "retest"; render(); sim.reset(); }
        else { msg = "foundHint"; render(); }
      }
    });
    return {
      enter: function () {
        [].forEach.call(svg.querySelectorAll('rect[x="190"][y="84"], rect[x="20"][y="108"][width="260"], .t-run, .t-warn'), function (n) {
          hidden.push({ n: n, d: n.style.display }); n.style.display = "none";
        });
        pupil = svg.querySelector(".t-pupil");
        parts = []; hearts = [];
        gA = mk({ class: "p-floor", fill: "#f7f8f4", stroke: "#111820", "stroke-width": 1 }); gB = mk({ class: "p-floor", fill: "#f7f8f4", stroke: "#111820", "stroke-width": 1 });
        wallEl = mk({ fill: "#ff6b4a" });
        coyEl = mk({ fill: "rgba(184,217,107,.28)", stroke: "#b8d96b", "stroke-width": 1, "stroke-dasharray": "2 2" });
        coyTxt = el("text", { y: GY + 36, "text-anchor": "middle", "font-size": 8, "font-weight": 700, fill: "#b8d96b", "font-family": MONO }, svg);
        coyTxt.classList.add("ed-keep"); parts.push(coyTxt);
        bossEl = mk({ class: "pt-turret", fill: "#ff6b4a" });
        bossBg = mk({ fill: "#33414d" }); bossFill = mk({ fill: "#ff6b4a" });
        for (var h = 0; h < HEARTS; h++) hearts.push(mk({ x: 26 + h * 14, y: 66, width: 10, height: 6, fill: "#b8d96b" }));
        stamp = makeStamp(svg, 150, 64);
        status = document.createElement("p"); status.className = "ed-status"; inEl.appendChild(status);
        fixedCount = 0; rewarded = false;
        simOpts = { svg: svg, color: "#b8d96b", spawn: { x: 26, y: 92 }, goalX: GOAL, vbH: 150, getSolids: solids,
          lateJump: function () { return scene === "gap" ? { pressX: gapX + 5, coyote: coyote ? COY : 0, onCoyote: popCoyote } : null; },
          hold: function () { return state === "stuck" || state === "found" || !!(fight && !fight.done); },
          onStart: function () {
            stamp.hide(); endFight(); bossHp = bossMax; drawScene();
            if (state === "done") { newLevel(); render(); }
          },
          onEnd: function (ok) {
            if (ok && scene === "boss") { startFight(); return; }
            settle(ok);
          } };
        newLevel();
        sim = makeSim(simOpts);
        render(); sim.reset();
      },
      exit: function () {
        clearTimeout(nextLevelTimer); nextLevelTimer = null;
        hidden.forEach(function (h) { h.n.style.display = h.d; }); hidden = [];
        endFight(); clearPin();
        parts.forEach(function (n) { n.remove(); }); parts = []; hearts = [];
        [stamp && stamp.node, sim && sim.node, status].forEach(function (n) { if (n) n.remove(); });
        if (pupil) pupil.setAttribute("cx", 50);
        wallEl = gA = gB = bossEl = bossBg = bossFill = coyEl = coyTxt = stamp = sim = simOpts = status = pupil = null;
      },
      reset: function () {
        if (!sim) return;
        clearTimeout(nextLevelTimer); nextLevelTimer = null;
        fixedCount = 0; newLevel(); render(); sim.reset();
      },
      tick: function (dt) {
        if (!sim) return;
        sim.step(dt);
        if (fight && !fight.done) stepFight(dt);
        if (pupil) {
          var cx = +sim.node.getAttribute("x") || 26;
          pupil.setAttribute("cx", (50 + clamp((cx - 150) / 150, -1, 1) * 9).toFixed(1));
        }
      },
      relabel: render
    };
  }

  /* 4 · Ajuste: arrastrar el deslizador cambia el hueco; el cubo lo prueba y sella CLEAR / FAIL */
  function mod4(win, svg) {
    var knob = svg.querySelector(".a-knob"), right = svg.querySelector(".a-right");
    var cubeOrig = svg.querySelector('rect[x="40"][y="88"]');
    if (cubeOrig) cubeOrig.classList.add("ed-orig-cube");
    var o = { cx: knob.getAttribute("cx"), x: right.getAttribute("x"), w: right.getAttribute("width") };
    var sim = null, stamp = null, label = null, rx = 170, dragging = false, T0 = 0.15;
    function setT(t) {
      t = clamp(t, 0, 1);
      var gap = 100 - 90 * t; rx = 130 + gap;
      knob.setAttribute("cx", 50 + 200 * t);
      right.setAttribute("x", rx); right.setAttribute("width", 280 - rx);
      if (label) label.textContent = "gap " + Math.round(gap);
      if (sim) sim.reset();
    }
    svg.addEventListener("pointerdown", function (e) {
      if (!editing) return;
      var p = ptOf(svg, e);
      if (p.y > 64) return;
      dragging = true; svg.setPointerCapture(e.pointerId);
      setT((p.x - 50) / 200);
    });
    svg.addEventListener("pointermove", function (e) { if (dragging) setT((ptOf(svg, e).x - 50) / 200); });
    function stop() { dragging = false; }
    svg.addEventListener("pointerup", stop); svg.addEventListener("pointercancel", stop);
    return {
      enter: function () {
        label = el("text", { x: 260, y: 62, "text-anchor": "end", "font-size": 9, fill: "#b8d96b", "font-family": MONO }, svg);
        stamp = makeStamp(svg, 232, 84);
        sim = makeSim({ svg: svg, color: "#b8d96b", spawn: { x: 40, y: 88 }, goalX: 250, vbH: 150,
          getSolids: function () { return [{ x: 20, y: 104, w: 110, h: 22 }, { x: rx, y: 104, w: 280 - rx, h: 22 }]; },
          onStart: function () { stamp.hide(); }, onEnd: function (ok) { stamp.show(ok); } });
        setT(T0);
      },
      exit: function () {
        dragging = false;
        [label, stamp && stamp.node, sim && sim.node].forEach(function (n) { if (n) n.remove(); });
        label = stamp = sim = null;
        knob.setAttribute("cx", o.cx); right.setAttribute("x", o.x); right.setAttribute("width", o.w);
      },
      reset: function () { setT(T0); },
      tick: function (dt) { if (sim) sim.step(dt); }
    };
  }

  /* 5 · Diseño de niveles: blockout sencillo (inicio, checkpoint, jefe); la curva de ritmo reacciona */
  function mod5(win, svg, inEl) {
    var curve = svg.querySelector("polyline.draw");
    var origPts = curve.getAttribute("points");
    var base = origPts.trim().split(/\s+/).map(function (s) { var a = s.split(","); return [+a[0], +a[1]]; });
    var xs = []; for (var x = 10; x <= 370; x += 10) xs.push(x);
    var KINDS = ["start", "check", "boss"];
    var AMP = { start: 8, check: 14, boss: -34 };
    var LIMIT = { start: 1, check: 3, boss: 2 };
    var items = [], piece = "start", tween = 0, drag = null, route = null, axis = null, statusKey = "empty";
    function baseY(x) {
      for (var i = 0; i < base.length - 1; i++) {
        if (x >= base[i][0] && x <= base[i + 1][0]) return base[i][1] + (base[i + 1][1] - base[i][1]) * (x - base[i][0]) / (base[i + 1][0] - base[i][0]);
      }
      return base[base.length - 1][1];
    }
    function target() {
      return xs.map(function (x) {
        var y = baseY(x);
        items.forEach(function (it) { var d = (x - it.x) / 26; y += AMP[it.kind] * Math.exp(-d * d); });
        return clamp(y, 172, 226);
      });
    }
    var cur = xs.map(baseY);
    var grad = svg.querySelector("#ed-diff-grad");
    function setHeat(a) { /* verde -> rojo según la altura de la curva: la zona pico se vuelve roja */
      if (!grad) return;
      var lo = Math.min.apply(null, a), hi = Math.max.apply(null, a), rg = Math.max(hi - lo, 12), out = "";
      a.forEach(function (y, i) {
        var k = clamp(1 - (y - lo) / rg / 0.4, 0, 1); k = k * k * (3 - 2 * k);
        var c = [0, 1, 2].map(function (j) { var g = [255, 226, 122][j], r = [247, 3, 3][j]; return Math.round(g + (r - g) * k); });
        out += '<stop offset="' + ((xs[i] - 10) / 360).toFixed(4) + '" stop-color="rgb(' + c.join(",") + ')"/>';
      });
      grad.innerHTML = out;
    }
    setHeat(cur);
    function write(a) { setHeat(a); curve.setAttribute("points", xs.map(function (x, i) { return x + "," + a[i].toFixed(1); }).join(" ")); }
    function animate() {
      cancelAnimationFrame(tween);
      var from = cur.slice(), to = target(), t0 = null;
      function f(ts) {
        if (t0 === null) t0 = ts;
        var k = clamp((ts - t0) / 280, 0, 1); k = 1 - Math.pow(1 - k, 3);
        cur = from.map(function (v, i) { return v + (to[i] - v) * k; }); write(cur);
        if (k < 1) tween = requestAnimationFrame(f);
      }
      tween = requestAnimationFrame(f);
    }

    var pal = document.createElement("div");
    pal.className = "ed-palette"; pal.setAttribute("role", "group");
    pal.innerHTML = KINDS.map(function (k) {
      return '<button type="button" class="ed-piece" data-piece="' + k + '" aria-pressed="' + (k === piece) + '"><i></i><span></span></button>';
    }).join("") + '<button type="button" class="ed-piece ed-action" data-action="clear"><span></span></button>';
    var status = document.createElement("p"); status.className = "ed-status";
    inEl.appendChild(pal); inEl.appendChild(status);
    pal.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.getAttribute("data-action") === "clear") { wipe(); animate(); refresh(); return; }
      piece = b.getAttribute("data-piece");
      [].forEach.call(pal.querySelectorAll("[data-piece]"), function (n) { n.setAttribute("aria-pressed", String(n === b)); });
    });

    function xOf(k) { for (var i = 0; i < items.length; i++) if (items[i].kind === k) return items[i].x; return null; }
    function analyse() {
      if (!items.length) return "empty";
      var s = xOf("start"), b = xOf("boss");
      if (s === null) return "noStart";
      if (b === null) return "noBoss";
      if (b <= s) return "order";
      return "ok";
    }
    function labelsNow() {
      var t = T();
      [].forEach.call(inEl.querySelectorAll("[data-action]"), function (b) { b.querySelector("span").textContent = t.p5[b.getAttribute("data-action")]; });
      items.forEach(function (it) { it.label.textContent = t.pieces[it.kind]; });
      if (axis) axis.textContent = t.p5.tension;
      status.textContent = t.p5[statusKey];
    }
    function drawRoute() {
      if (route) { route.remove(); route = null; }
      var pts = items.slice().sort(function (a, b) { return a.x - b.x; });
      if (pts.length < 2) return;
      route = el("polyline", { class: "ed-keep", points: pts.map(function (it) { return it.x + "," + it.y; }).join(" "), fill: "none", stroke: "#f7f3ec", "stroke-width": 1.2, "stroke-dasharray": "4 3", "stroke-opacity": ".7" }, svg);
      svg.insertBefore(route, svg.querySelector(".ed-pc"));
    }
    function refresh() {
      statusKey = analyse();
      status.classList.toggle("is-ok", statusKey === "ok");
      drawRoute(); labelsNow();
    }
    function draw(kind, x, y) {
      var g = el("g", { class: "ed-pc", transform: "translate(" + x + "," + y + ")" }, svg);
      var i = el("g", { class: "ed-keep ed-pop" }, g);
      var lab = el("text", { y: -12, "text-anchor": "middle", "font-size": 8, "font-family": MONO, fill: "#f7f3ec" }, i);
      if (kind === "boss") el("rect", { class: "pt-turret", x: -8, y: -8, width: 16, height: 16, fill: "#ff6b4a" }, i);
      else el("circle", { r: 7, fill: kind === "start" ? "#b8d96b" : "#ff6b4a", stroke: kind === "start" ? "#f7f3ec" : "#b8d96b", "stroke-width": 1.5 }, i);
      return { g: g, label: lab };
    }
    function place(kind, x, y) {
      var n = 0, pc = draw(kind, x, y);
      items.push({ kind: kind, x: x, y: y, g: pc.g, label: pc.label });
      items.forEach(function (it) { if (it.kind === kind) n++; });
      if (n > LIMIT[kind]) {
        for (var i = 0; i < items.length; i++) if (items[i].kind === kind) { items.splice(i, 1)[0].g.remove(); break; }
      }
      animate(); refresh();
    }
    function wipe() { items.forEach(function (it) { it.g.remove(); }); items = []; }
    function hitItem(p) {
      for (var i = 0; i < items.length; i++) {
        if (Math.sqrt(Math.pow(p.x - items[i].x, 2) + Math.pow(p.y - items[i].y, 2)) < 12) return items[i];
      }
      return null;
    }
    function snap(p) { return { x: clamp(Math.round(p.x / 10) * 10, 10, 370), y: clamp(Math.round(p.y / 10) * 10, 14, 170) }; }

    svg.addEventListener("pointerdown", function (e) {
      if (!editing) return;
      var p = ptOf(svg, e), it = hitItem(p);
      if (it) { drag = { it: it, sx: p.x, sy: p.y, moved: false }; try { svg.setPointerCapture(e.pointerId); } catch (x) {} return; }
      if (p.y < 8 || p.y > 172) return;
      var s = snap(p); place(piece, s.x, s.y);
    });
    svg.addEventListener("pointermove", function (e) {
      if (!editing || !drag) return;
      var p = ptOf(svg, e);
      if (!drag.moved && Math.sqrt(Math.pow(p.x - drag.sx, 2) + Math.pow(p.y - drag.sy, 2)) < 4) return;
      drag.moved = true;
      var s = snap(p); drag.it.x = s.x; drag.it.y = s.y;
      drag.it.g.setAttribute("transform", "translate(" + s.x + "," + s.y + ")");
      cancelAnimationFrame(tween); cur = target(); write(cur); drawRoute();
    });
    svg.addEventListener("pointerup", function () {
      if (!editing || !drag) return;
      var d = drag; drag = null;
      if (!d.moved) { var i = items.indexOf(d.it); if (i >= 0) items.splice(i, 1)[0].g.remove(); animate(); }
      refresh();
    });
    svg.addEventListener("pointercancel", function () { drag = null; });

    function restore() { cancelAnimationFrame(tween); cur = xs.map(baseY); curve.setAttribute("points", origPts); setHeat(cur); }
    return {
      enter: function () {
        axis = el("text", { class: "ed-keep", x: 10, y: 184, "font-size": 8, "font-family": MONO, fill: "#b9b8b3" }, svg);
        wipe(); restore(); refresh();
      },
      exit: function () {
        wipe(); drag = null; restore();
        if (route) { route.remove(); route = null; }
        if (axis) { axis.remove(); axis = null; }
        statusKey = "empty"; refresh();
      },
      reset: function () { wipe(); animate(); refresh(); },
      relabel: labelsNow
    };
  }

  /* 6 · Narrativa: elegir una rama ilumina su camino */
  function mod6(win, svg) {
    var rects = [].slice.call(svg.querySelectorAll("rect.g-node"));
    var texts = rects.map(function (r) { return r.nextElementSibling; });
    /* cada rama es una cadena: bloque -> tramo -> bloque ... (índices de rects y trazo de cada tramo) */
    var CHAIN = {
      yes: { nodes: [0, 1, 2, 4], links: ["M190 40V70", "M190 100L95 135", "M95 165V200"], off: [3, 5] },
      no: { nodes: [0, 1, 3, 5], links: ["M190 40V70", "M190 100L285 135", "M285 165V200"], off: [2, 4] }
    };
    var choice = null, extras = [];
    var NODE_MS = 420, LINK_MS = 300;
    function clearExtras() { extras.forEach(function (n) { n.remove(); }); extras = []; }
    function paint() {
      clearExtras();
      rects.forEach(function (r, i) { r.classList.remove("ed-node-on", "ed-node-dim"); if (texts[i]) texts[i].classList.remove("ed-node-dim"); });
      if (!choice) return;
      var c = CHAIN[choice], t = 0;
      c.off.forEach(function (i) { rects[i].classList.add("ed-node-dim"); if (texts[i]) texts[i].classList.add("ed-node-dim"); });
      c.nodes.forEach(function (ni, k) {
        var b = box(rects[ni]);
        var ov = el("rect", { class: "ed-keep ed-node-fill", x: b.x + 1, y: b.y + 1, width: b.w - 2, height: b.h - 2, rx: 3, fill: "#34502a" });
        ov.style.animationDelay = t + "ms";
        rects[ni].parentNode.insertBefore(ov, rects[ni].nextSibling); /* justo debajo del texto del bloque */
        extras.push(ov); t += NODE_MS;
        if (k < c.links.length) {
          var ln = el("path", { class: "ed-keep ed-route", d: c.links[k], pathLength: 1, fill: "none", stroke: "#b8d96b", "stroke-width": 2.5, "stroke-linecap": "round" }, svg);
          ln.style.animationDuration = LINK_MS + "ms"; ln.style.animationDelay = t + "ms"; ln.style.animationFillMode = "both";
          extras.push(ln); t += LINK_MS;
        }
      });
    }
    svg.addEventListener("click", function (e) {
      if (!editing) return;
      var p = ptOf(svg, e), pick = null;
      if (inBox(p, box(rects[2])) || inBox(p, box(rects[4]))) pick = "yes";
      else if (inBox(p, box(rects[3])) || inBox(p, box(rects[5]))) pick = "no";
      if (!pick) return;
      choice = choice === pick ? null : pick; paint();
    });
    function reset() { choice = null; paint(); }
    return { enter: reset, exit: reset, reset: reset };
  }

  /* interruptor del modo edición (junto al título) */
  var toggle = document.createElement("button");
  toggle.type = "button"; toggle.className = "ed-edit-toggle";
  toggle.setAttribute("role", "switch"); toggle.setAttribute("aria-checked", "false");
  toggle.innerHTML = '<span class="ed-sw" aria-hidden="true"><i></i></span><span class="ed-edit-label"></span><kbd aria-hidden="true">E</kbd>';
  (section.querySelector(".section-heading > div") || section).appendChild(toggle);

  function restart(win) { win.classList.add("is-restarting"); void win.offsetWidth; win.classList.remove("is-restarting"); }

  function syncTools() {
    var t = T();
    wins.forEach(function (w) {
      var b = w.querySelector('[data-act="toggle"]'), r = w.querySelector('[data-act="restart"]');
      if (!b || !r) return;
      var paused = w.classList.contains("is-paused");
      b.setAttribute("data-state", paused ? "play" : "pause"); b.disabled = editing;
      var lab = editing ? t.lockedPlay : (paused ? t.play : t.pause);
      b.title = lab; b.setAttribute("aria-label", lab);
      var rl = editing ? t.reset : t.restart;
      r.title = rl; r.setAttribute("aria-label", rl);
    });
  }
  function labels() {
    var t = T();
    toggle.querySelector(".ed-edit-label").textContent = t.mode; toggle.title = t.modeTitle;
    hintEls.forEach(function (h, i) { h.textContent = t.hints[i] || ""; });
    [].forEach.call(section.querySelectorAll(".ed-piece[data-piece]"), function (b) { b.querySelector("span").textContent = t.pieces[b.getAttribute("data-piece")]; });
    mods.forEach(function (m) { if (m && m.relabel) m.relabel(); });
    syncTools();
  }

  var factories = [mod1, mod2, mod3, mod4, mod5, mod6];
  wins.forEach(function (win, n) {
    var svg = win.querySelector(".ed-win-body svg"), bar = win.querySelector(".ed-win-bar");
    if (!svg || !bar) return;
    win.setAttribute("data-ed", n + 1);
    var vb = svg.viewBox.baseVal, oy = n === 1 ? 8 : 0;

    /* cuadrícula de tiles */
    var pid = "ed-grid-" + n;
    var defs = el("defs", {});
    var pat = el("pattern", { id: pid, width: CELL, height: CELL, y: oy, patternUnits: "userSpaceOnUse" }, defs);
    el("path", { d: "M" + CELL + " 0H0V" + CELL, fill: "none", stroke: "#b8d96b", "stroke-width": "1" }, pat);
    svg.insertBefore(el("rect", { class: "ed-grid", x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: "url(#" + pid + ")" }), svg.firstChild);
    svg.insertBefore(defs, svg.firstChild);

    /* botones ▶/⏸ y ↻ (sustituyen a los puntos de la barra) */
    var tools = document.createElement("span");
    tools.className = "ed-tools";
    tools.innerHTML = '<button type="button" class="ed-tool" data-act="toggle" data-state="pause"></button><button type="button" class="ed-tool" data-act="restart"></button>';
    var dots = win.querySelector(".ed-dots");
    if (dots) dots.replaceWith(tools); else bar.insertBefore(tools, bar.firstChild);

    /* fila de ayuda que solo aparece en modo edición */
    var row = document.createElement("div");
    row.className = "ed-edit-row";
    row.innerHTML = '<div class="ed-edit-clip"><div class="ed-edit-in"><span class="ed-hint"></span></div></div>';
    svg.insertAdjacentElement("afterend", row);
    hintEls[n] = row.querySelector(".ed-hint");

    var mod = factories[n] ? factories[n](win, svg, row.querySelector(".ed-edit-in")) : null;
    mods[n] = mod;

    tools.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-act]");
      if (!b || b.disabled) return;
      if (b.getAttribute("data-act") === "toggle") win.classList.toggle("is-paused");
      else if (editing) { if (mod) mod.reset(); }
      else { win.classList.remove("is-paused"); restart(win); }
      syncTools();
    });
  });

  /* bucle de la simulación (solo en modo edición y con la ventana visible) */
  var raf = 0, last = 0;
  function loop(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    mods.forEach(function (m, i) {
      if (!m || !m.tick) return;
      var r = wins[i].getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      m.tick(dt);
    });
    raf = requestAnimationFrame(loop);
  }

  function setEditing(on) {
    if (on === editing) return;
    editing = on;
    section.classList.toggle("is-editing", on);
    toggle.setAttribute("aria-checked", String(on));
    wins.forEach(function (w) { if (on) w.classList.remove("is-paused"); });
    mods.forEach(function (m) { if (m) (on ? m.enter : m.exit)(); });
    cancelAnimationFrame(raf); last = 0;
    if (on) raf = requestAnimationFrame(loop);
    syncTools();
  }
  toggle.addEventListener("click", function () { setEditing(!editing); });

  /* selección de ventana al estilo editor */
  function clearSel() { var any = false; wins.forEach(function (w) { if (w.classList.contains("is-selected")) any = true; w.classList.remove("is-selected"); }); return any; }
  section.addEventListener("click", function (e) {
    var win = e.target.closest(".ed-win");
    if (!win || e.target.closest("button")) return;
    if (editing && e.target.closest("svg")) return;
    var was = win.classList.contains("is-selected");
    clearSel();
    if (!was) win.classList.add("is-selected");
  });
  document.addEventListener("click", function (e) { if (!e.target.closest("#process .ed-win")) clearSel(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (!clearSel() && editing) setEditing(false); return; }
    if ((e.key === "e" || e.key === "E") && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (document.documentElement.classList.contains("modo-calma")) return; // modo-calma: sin modo edición
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      var r = section.getBoundingClientRect();
      if (r.bottom < 80 || r.top > window.innerHeight - 80) return;
      setEditing(!editing);
    }
  });

  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  labels();
})();


// 31. RECONOCIMIENTOS · Torre de premios (columnas con gravedad; ratón, dedo y teclado).
/* Reto: cada partida muestra una silueta por columnas. Los 8 premios se distribuyen
   en columnas; arrastra cualquiera a cualquier otra columna y los premios superiores
   bajan por gravedad. Sin física imprecisa: es jugable con el dedo en móvil. */

(() => {
  "use strict";

  if (typeof awards === "undefined") return;

  const COUNT = Math.min(8, awards.length);
  const columnsForViewport = () => window.matchMedia("(max-width: 760px)").matches ? 4 : 10;
  let COLS = columnsForViewport(); // 10 columnas en escritorio; 4 en móvil
  const ROWS = 5;      // filas visibles del tablero
  const MAXH = ROWS;   // una columna puede llenarse hasta el borde superior
  const FLOOR = 18;    // grosor del suelo
  const DRAG_PX = 6;   // umbral clic / arrastre

  /* Siluetas = altura de cada columna (suman 8, sin voladizos). */
  const SHAPES = [
    { id: "stairs", name: { es: "Escalera", en: "Staircase" }, h: [3, 2, 2, 1] },
    { id: "pyramid", name: { es: "Pirámide", en: "Pyramid" }, h: [1, 2, 3, 2] },
    { id: "towers", name: { es: "Dos torres", en: "Two towers" }, h: [3, 1, 1, 3] },
    { id: "pagoda", name: { es: "Pagoda", en: "Pagoda" }, h: [1, 3, 3, 1] },
    { id: "wall", name: { es: "Muro", en: "Wall" }, h: [2, 2, 2, 2] },
    { id: "tower", name: { es: "Torre", en: "Tower" }, h: [0, 4, 4, 0] },
    { id: "ramp", name: { es: "Rampa", en: "Ramp" }, h: [4, 2, 1, 1] },
  ];

  const COPY = {
    es: {
      title: "Torre<br><em>de premios.</em>",
      intro: "Cada partida te propone una figura: mira la silueta del fondo y mueve los 8 premios entre columnas hasta que la pila la copie. Pulsa un premio para ver su ficha.",
      hintMouse: "Arrastra un premio a cualquier columna: se apila encima · pulsa sin arrastrar para ver su ficha",
      hintTouch: "Arrastra un premio con el dedo a cualquier columna · toca sin arrastrar para ver su ficha",
      hintKey: "Teclado: flechas eligen el premio más próximo · Enter abre la ficha · Espacio agarra/suelta; al agarrar, ← → cambian de columna · Esc cancela",
      floors: "Cubos en su sitio", reset: "Nueva partida",
      kicker: "Reconocimiento", link: "Visitar página externa", close: "Cerrar ficha",
      stage: "Zona de juego: mueve los premios a cualquier columna para copiar la figura",
      done: "¡FIGURA COMPLETA!",
      reward: "🏗️ Figura completa: +10 monedas",
      faceLabel: (t) => `${t}. Pulsa para ver la ficha; arrastra a cualquier columna; Espacio para agarrarlo con el teclado.`,
      floorsMsg: (n) => `Figura «${shapeName()}»: ${n} de ${goal()} cubos en su sitio.`,
      grabbed: (t) => `${t} agarrado. Flechas ← → para elegir columna, Espacio para soltar.`,
      dropped: (t) => `${t} soltado.`,
      restarted: () => `Nueva figura: «${shapeName()}».`,
    },
    en: {
      title: "Tower<br><em>of awards.</em>",
      intro: "Each round gives you a figure: check the silhouette in the background and move the 8 awards between columns until the stack copies it. Click an award to read its card.",
      hintMouse: "Drag an award to any column: it stacks on top · click without dragging to see its card",
      hintTouch: "Drag an award with your finger to any column · tap without dragging to see its card",
      hintKey: "Keyboard: arrows select the nearest award in that direction · Enter opens its card · Space grabs/drops; while held, ← → change columns · Esc cancels",
      floors: "Blocks in place", reset: "New game",
      kicker: "Recognition", link: "Visit external page", close: "Close card",
      stage: "Play area: move awards to any column to copy the figure",
      done: "FIGURE COMPLETE!",
      reward: "🏗️ Figure complete: +10 coins",
      faceLabel: (t) => `${t}. Press to see the card; drag to any column; Space to grab it with the keyboard.`,
      floorsMsg: (n) => `Figure “${shapeName()}”: ${n} of ${goal()} blocks in place.`,
      grabbed: (t) => `${t} grabbed. Use ← → to pick a column, Space to drop.`,
      dropped: (t) => `${t} dropped.`,
      restarted: () => `New figure: “${shapeName()}”.`,
    },
  };

  const byId = (id) => document.getElementById(id);
  const root = byId("awards");
  const stage = byId("shelf-stage");
  const resetBtn = byId("shelf-reset");
  const countEl = byId("tw-count");
  const pipsEl = byId("tw-pips");
  const msgEl = byId("tw-msg");
  const cabinet = byId("shelf-cabinet");
  if (!root || !stage || !resetBtn || !countEl || !pipsEl || !msgEl || !cabinet) return;

  const lang = () => (document.documentElement.lang === "en" ? "en" : "es");
  const C = () => COPY[lang()];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const T = (text) => (lang() === "en" ? (translations[text] || text) : text);
  const descOf = (a) => (lang() === "en" ? (awardDescriptions[a.title] || a.description) : a.description);
  const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const reduced = () => !!(mq && mq.matches);
  const mk = (tag, cls) => { const n = document.createElement(tag); if (cls) n.className = cls; return n; };
  const game = () => window.pmmGame;

  /* ---------- Estado ---------- */
  let shape = null, target = Array(COLS).fill(0);
  let blocks = [];
  let stacks = Array.from({ length: COLS }, () => []);
  let colEls = [];
  let floorEl = null, ghost = null, detail = null;
  let openIdx = -1;
  let W = 0, H = 0, S = 0, x0 = 0, floorY = 0;
  let ready = false, won = false, zTop = 10;
  let drag = null, kb = null;

  const goal = () => target.reduce((a, b) => a + b, 0);
  const shapeName = () => (shape ? shape.name[lang()] : "");

  /* ---------- DOM ---------- */
  function buildDom() {
    floorEl = mk("div", "tw-floor");
    floorEl.setAttribute("aria-hidden", "true");
    ghost = mk("div", "tw-ghost");
    ghost.setAttribute("role", "img");
    colEls = Array.from({ length: COLS }, () => {
      const col = mk("div", "tw-col");
      col.setAttribute("aria-hidden", "true");
      return col;
    });
    blocks = awards.slice(0, COUNT).map((data, i) => {
      const el = mk("button", "tw-block");
      el.type = "button";
      el.dataset.i = String(i);
      el.dataset.tone = String(i % 8);
      el.innerHTML =
        `<span class="tw-inner">` +
          `<span class="tw-pic"><img src="${esc(data.image)}" alt="" draggable="false" decoding="async"></span>` +
          `<span class="tw-cap"><span class="tw-title"></span></span>` +
        `</span>`;
      return {
        i, el, data,
        titleEl: el.querySelector(".tw-title"),
        x: 0, y: -999, col: 0, row: 0, origCol: 0, dragging: false,
      };
    });
    stage.replaceChildren(floorEl, ...colEls, ghost, ...blocks.map((b) => b.el));

    detail = byId("tw-detail");
    if (!detail) {
      detail = mk("section", "tw-detail");
      detail.id = "tw-detail";
      cabinet.insertAdjacentElement("afterend", detail);
    }
    detail.hidden = true;
    detail.tabIndex = -1;
    detail.setAttribute("aria-live", "polite");
  }

  function paintBlock(b) {
    const c = C(), t = T(b.data.title);
    b.titleEl.textContent = t;
    b.el.setAttribute("aria-label", c.faceLabel(t));
  }

  /* ---------- Geometría ---------- */
  function measure() {
    const w = stage.clientWidth;
    if (!w) return false;
    const vh = window.innerHeight || 800;
    S = clamp(Math.min(Math.floor(w / COLS), Math.floor((vh * 0.96 - FLOOR) / ROWS)), 62, 220);
    W = w;
    x0 = Math.round((w - COLS * S) / 2);
    floorY = ROWS * S;
    H = floorY + FLOOR;
    stage.style.setProperty("--S", S + "px");
    stage.style.setProperty("--gx", x0 + "px");
    stage.style.setProperty("--gy", "0px");
    stage.style.height = H + "px";
    colEls.forEach((col, i) => {
      col.style.left = x0 + i * S + "px";
      col.style.width = S + "px";
      col.style.height = floorY + "px";
    });
    renderGhost();
    return true;
  }

  function renderGhost() {
    if (!ghost) return;
    ghost.replaceChildren();
    target.forEach((h, c) => {
      for (let r = 0; r < h; r++) {
        const d = mk("i");
        d.dataset.c = String(c);
        d.dataset.r = String(r);
        d.style.cssText = `left:${x0 + c * S}px;top:${floorY - (r + 1) * S}px;width:${S}px;height:${S}px`;
        ghost.appendChild(d);
      }
    });
    ghost.setAttribute("aria-label", (lang() === "en" ? "Target figure: " : "Figura objetivo: ") + shapeName());
    paintGhost();
  }

  function paintGhost() {
    ghost.querySelectorAll("i").forEach((d) => {
      const c = Number(d.dataset.c), r = Number(d.dataset.r);
      d.classList.toggle("is-ok", r < stacks[c].length);
    });
  }

  function setPos(b, x, y) {
    b.x = x; b.y = y;
    b.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
  }

  function layout() {
    stacks.forEach((stack, c) => stack.forEach((b, r) => {
      b.col = c; b.row = r;
      if (b.dragging) return;
      setPos(b, x0 + c * S, floorY - (r + 1) * S);
    }));
  }

  function layoutInstant() {
    stage.classList.add("is-instant");
    layout();
    void stage.offsetWidth;
    stage.classList.remove("is-instant");
  }

  /* ---------- Reglas ---------- */
  const filled = () => target.reduce((n, height, col) => n + Math.min(height, stacks[col].length), 0);
  const isSolved = () => target.every((height, col) => stacks[col].length === height);

  function pickShape() {
    const pool = SHAPES.filter((s) => !shape || s.id !== shape.id);
    shape = pool[Math.floor(Math.random() * pool.length)];
    const flip = Math.random() < 0.5;
    const heights = flip ? [...shape.h].reverse() : [...shape.h];
    target = Array(COLS).fill(0);
    const start = Math.floor((COLS - heights.length) / 2);
    heights.forEach((height, i) => { target[start + i] = height; });
  }

  function distribute() {
    do {
      stacks = Array.from({ length: COLS }, () => []);
      const order = [...blocks].sort(() => Math.random() - 0.5);
      order.forEach((b) => {
        const free = stacks.map((stack, col) => (stack.length < MAXH ? col : -1)).filter((col) => col >= 0);
        stacks[free[Math.floor(Math.random() * free.length)]].push(b);
      });
    } while (isSolved());
  }

  function spawn() {
    closeDetail({ back: false });
    pickShape();
    distribute();
    measure();
    won = false;
    root.classList.remove("is-complete");
    stage.classList.remove("is-complete");
    blocks.forEach((b) => { b.dragging = false; b.el.classList.remove("is-dragging", "is-grabbed"); });
    drag = null; kb = null;
    clearTargets();

    /* caen desde arriba, escalonados */
    stage.classList.add("is-instant");
    stacks.forEach((stack, col) => stack.forEach((b) => setPos(b, x0 + col * S, -S * (1.5 + b.i * 0.5))));
    void stage.offsetWidth;
    stage.classList.remove("is-instant");
    blocks.forEach((b) => { b.el.style.transitionDelay = reduced() ? "0ms" : b.i * 70 + "ms"; });
    layout();
    setTimeout(() => blocks.forEach((b) => { b.el.style.transitionDelay = ""; }), 1100);

    updateHud();
    msgEl.textContent = C().floorsMsg(filled());
  }

  function updateHud() {
    const f = filled();
    countEl.textContent = String(f);
    [...pipsEl.children].forEach((p, k) => p.classList.toggle("is-on", k < f));
    paintGhost();
    if (won && f < goal()) {
      won = false;
      root.classList.remove("is-complete");
      stage.classList.remove("is-complete");
    }
    return f;
  }

  function win() {
    won = true;
    const c = C();
    root.classList.add("is-complete");
    stage.classList.add("is-complete");
    msgEl.textContent = c.done;
    const G = game();
    if (G) {
      if (G.claim("tower", 10, c.reward)) G.confetti(40);
      G.unlock("tower");
    }
  }

  function afterMove() {
    const f = updateHud();
    if (f >= goal() && !won) win();
    else if (!won) msgEl.textContent = C().floorsMsg(f);
  }

  /* ---------- Acciones: coger y soltar ---------- */
  function clearTargets() { colEls.forEach((col) => col.classList.remove("is-target")); }
  function markTarget(col) { colEls.forEach((element, i) => element.classList.toggle("is-target", i === col)); }
  const colFromX = (cx) => clamp(Math.floor((cx - x0) / S), 0, COLS - 1);

  function lift(b) {
    b.origCol = b.col;
    stacks[b.col] = stacks[b.col].filter((item) => item !== b);
    b.dragging = true;
    b.el.style.zIndex = String(++zTop);
    layout(); // gravity pulls down the blocks above
  }

  function dropAt(b, col) {
    let dest = clamp(col, 0, COLS - 1);
    if (stacks[dest].length >= MAXH) {
      for (let distance = 1; distance < COLS; distance++) {
        if (dest - distance >= 0 && stacks[dest - distance].length < MAXH) { dest -= distance; break; }
        if (dest + distance < COLS && stacks[dest + distance].length < MAXH) { dest += distance; break; }
      }
    }
    b.dragging = false;
    stacks[dest].push(b);
    b.el.classList.remove("is-dragging", "is-grabbed");
    clearTargets();
    layout();
    msgEl.textContent = C().dropped(T(b.data.title));
    afterMove();
  }

  /* ---------- Ficha debajo del juego ---------- */
  function renderDetail(b) {
    const a = b.data, c = C();
    detail.innerHTML =
      `<button type="button" class="tw-detail-close" aria-label="${esc(c.close)}">×</button>` +
      `<div class="tw-detail-pic" data-tone="${b.i % 8}"><img src="${esc(a.image)}" alt=""></div>` +
      `<div class="tw-detail-copy">` +
        `<p class="tw-detail-kicker">${esc(c.kicker)} · ${String(b.i + 1).padStart(2, "0")}/${String(COUNT).padStart(2, "0")}</p>` +
        `<h3 class="tw-detail-title">${esc(T(a.title))}</h3>` +
        `<p class="tw-detail-cat">${esc(T(a.category))}</p>` +
        `<p class="tw-detail-desc">${esc(descOf(a))}</p>` +
        `<a class="button button-primary" href="${esc(a.url)}" target="_blank" rel="noreferrer">${esc(c.link)} ↗</a>` +
      `</div>`;
  }

  function openAward(b, { scroll = true } = {}) {
    if (!detail) return;
    openIdx = b.i;
    renderDetail(b);
    detail.hidden = false;
    detail.classList.remove("is-in");
    void detail.offsetWidth;
    detail.classList.add("is-in");
    blocks.forEach((x) => x.el.classList.toggle("is-selected", x === b));
    if (scroll) {
      requestAnimationFrame(() => {
        detail.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
      });
    }
  }

  function closeDetail({ back = true } = {}) {
    if (!detail || detail.hidden) return;
    const b = blocks[openIdx];
    detail.hidden = true;
    openIdx = -1;
    blocks.forEach((x) => x.el.classList.remove("is-selected"));
    if (back) {
      cabinet.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "end" });
      if (b) b.el.focus({ preventScroll: true });
    }
  }

  document.addEventListener("click", (e) => {
    if (detail && e.target.closest(".tw-detail-close") && detail.contains(e.target)) closeDetail();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && detail && !detail.hidden && !kb) closeDetail();
  });

  /* ---------- Puntero (ratón y táctil) ---------- */
  const local = (e) => {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left - stage.clientLeft, y: e.clientY - r.top - stage.clientTop };
  };

  stage.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const el = e.target.closest(".tw-block");
    if (!el || drag || kb) return;
    const b = blocks[Number(el.dataset.i)];
    const p = local(e);
    drag = { b, id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: p.x - b.x, oy: p.y - b.y, started: false };
    try { stage.setPointerCapture(e.pointerId); } catch { /* sin captura */ }
  });

  stage.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.started) {
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < DRAG_PX) return;
      drag.started = true;
      lift(drag.b);
      drag.b.el.classList.add("is-dragging");
      stage.classList.add("is-dragging");
    }
    const p = local(e), b = drag.b;
    const nx = clamp(p.x - drag.ox, 0, W - S);
    const ny = clamp(p.y - drag.oy, 0, floorY - S);
    setPos(b, nx, ny);
    markTarget(colFromX(nx + S / 2));
  });

  function endPress(e, cancelled) {
    if (!drag || e.pointerId !== drag.id) return;
    try { stage.releasePointerCapture(e.pointerId); } catch { /* sin captura */ }
    const d = drag;
    drag = null;
    stage.classList.remove("is-dragging");
    if (d.started) {
      dropAt(d.b, cancelled ? d.b.origCol : colFromX(d.b.x + S / 2));
    } else if (!cancelled && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < DRAG_PX) {
      openAward(d.b);
    }
  }
  stage.addEventListener("pointerup", (e) => endPress(e, false));
  stage.addEventListener("pointercancel", (e) => endPress(e, true));
  stage.addEventListener("contextmenu", (e) => { if (e.target.closest(".tw-block")) e.preventDefault(); });

  /* ---------- Teclado ---------- */
  function kbPlace() {
    setPos(kb.b, x0 + kb.col * S, 0);
    markTarget(kb.col);
  }
  function kbDrop(cancel) {
    if (!kb) return;
    const b = kb.b, col = cancel ? b.origCol : kb.col;
    kb = null;
    dropAt(b, col);
  }

  function focusNearestBlock(b, key) {
    const direction = {
      ArrowLeft: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 },
      ArrowUp: { x: 0, y: 1 },
      ArrowDown: { x: 0, y: -1 },
    }[key];
    if (!direction) return;

    const candidates = blocks.map((candidate) => {
      const dx = candidate.col - b.col;
      const dy = candidate.row - b.row;
      const forward = dx * direction.x + dy * direction.y;
      const lateral = Math.abs(dx * direction.y - dy * direction.x);
      return { candidate, forward, score: forward + lateral * 1.5 + lateral * lateral / (forward + 0.25) };
    }).filter((item) => item.candidate !== b && item.forward > 0)
      .sort((a, b2) => a.score - b2.score);

    if (candidates[0]) candidates[0].candidate.el.focus();
  }

  stage.addEventListener("keydown", (e) => {
    const el = e.target.closest(".tw-block");
    if (!el) return;
    const b = blocks[Number(el.dataset.i)];
    if (e.key === "Enter") {
      e.preventDefault();
      if (kb) kbDrop(false); else openAward(b);
    } else if (e.key === " ") {
      e.preventDefault();
      if (kb) kbDrop(false);
      else if (!drag) {
        kb = { b, col: b.col };
        lift(b);
        b.el.classList.add("is-grabbed");
        kbPlace();
        msgEl.textContent = C().grabbed(T(b.data.title));
      }
    } else if (e.key === "Escape" && kb) {
      e.preventDefault();
      e.stopPropagation();
      kbDrop(true);
    } else if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      if (kb && kb.b === b) {
        if (e.key === "ArrowLeft") kb.col = clamp(kb.col - 1, 0, COLS - 1);
        else if (e.key === "ArrowRight") kb.col = clamp(kb.col + 1, 0, COLS - 1);
        kbPlace();
      } else if (!kb) {
        focusNearestBlock(b, e.key);
      }
    }
  });
  stage.addEventListener("keyup", (e) => { if (e.key === " ") e.preventDefault(); });

  /* ---------- Textos ---------- */
  function applyCopy() {
    const c = C();
    const h2 = root.querySelector("h2");
    const intro = root.querySelector(".section-intro");
    if (h2) h2.innerHTML = c.title;
    if (intro) intro.textContent = c.intro;
    const hm = root.querySelector(".shelf-hint-mouse");
    const ht = root.querySelector(".shelf-hint-touch");
    const hk = root.querySelector(".tw-hint-key");
    if (hm) hm.textContent = c.hintMouse;
    if (ht) ht.textContent = c.hintTouch;
    if (hk) hk.textContent = c.hintKey;
    root.querySelectorAll("[data-tw]").forEach((n) => { n.textContent = c[n.dataset.tw] || n.textContent; });
    resetBtn.textContent = c.reset;
    stage.setAttribute("aria-label", c.stage);
    if (ghost) ghost.setAttribute("aria-label", (lang() === "en" ? "Target figure: " : "Figura objetivo: ") + shapeName());
    blocks.forEach(paintBlock);
    if (openIdx >= 0 && blocks[openIdx]) renderDetail(blocks[openIdx]);
    if (ready) msgEl.textContent = won ? c.done : c.floorsMsg(filled());
  }

  function onResize() {
    const w = stage.clientWidth;
    if (!w) return;
    const nextCols = columnsForViewport();
    if (ready && nextCols !== COLS) {
      if (drag) { drag.b.dragging = false; drag = null; }
      if (kb) { kb.b.dragging = false; kb = null; }
      stage.classList.remove("is-dragging");
      COLS = nextCols;
      stacks = Array.from({ length: COLS }, () => []);
      colEls = Array.from({ length: COLS }, () => {
        const col = mk("div", "tw-col");
        col.setAttribute("aria-hidden", "true");
        return col;
      });
      stage.replaceChildren(floorEl, ...colEls, ghost, ...blocks.map((b) => b.el));
      shape = null;
      spawn();
      return;
    }
    if (ready && w === W) return;
    if (!ready) {
      ready = true;
      spawn();
      return;
    }
    if (drag && drag.started) { dropAt(drag.b, drag.b.origCol); drag = null; stage.classList.remove("is-dragging"); }
    if (kb) kbDrop(true);
    measure();
    layoutInstant();
  }

  function init() {
    buildDom();
    applyCopy();
    updateHud();

    resetBtn.addEventListener("click", () => {
      if (!ready) return;
      spawn();
      msgEl.textContent = C().restarted();
    });

    if ("ResizeObserver" in window) new ResizeObserver(onResize).observe(stage);
    window.addEventListener("resize", onResize);
    onResize();

    new MutationObserver(applyCopy).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* EXPERIENCIA · Overworld con progreso de scroll y sellos "Stage Clear!". */
(() => {
  "use strict";
  const root = document.getElementById("experience-map");
  if (!root) return;

  /* Los informes recuperan los datos completos del bloque experiences. */
  const STAGES = [
    {
      act: "ACT I",
      status: "done",
      experience: experiences[0],
      kind: "course",
      lede: {
        es: "Estudios en Diseño y Desarrollo de Videojuegos con especialización en la rama de Diseño: de la idea inicial al proyecto completo y jugable.",
        en: "Game Design and Development studies specialising in the Design pathway: from the first idea to a complete, playable project.",
      },
      type: { es: "Formación", en: "Education" },
      flow: {
        es: ["Idea", "Prototipo", "Prueba", "Iteración"],
        en: ["Idea", "Prototype", "Playtest", "Iterate"],
      },
      example: {
        es: "Una mecánica de salto se monta primero con bloques grises. Si los testers fallan siempre el mismo hueco, se ajusta la distancia o el margen de error y se vuelve a probar antes de pensar en el arte.",
        en: "A jump mechanic is first built with grey blocks. If testers keep failing the same gap, the distance or the margin for error is adjusted and tested again before any art is considered.",
      },
      role: { es: "Diseño y Desarrollo de Videojuegos y Entornos Virtuales", en: "Game Design and Virtual Environments" },
      org: "UDIT",
      dates: "2022 — 2026",
      points: {
        es: [
          "Diseño de mecánicas, sistemas y niveles.",
          "Prototipos y pruebas de gameplay con Unity y Unreal.",
          "Proyectos completos en equipos multidisciplinares.",
        ],
        en: [
          "Mechanics, systems and level design.",
          "Prototypes and gameplay tests with Unity and Unreal.",
          "Full projects in multidisciplinary teams.",
        ],
      },
      challenge: {
        es: "Convertir ideas abstractas en prototipos jugables y justificar cada decisión de diseño con pruebas.",
        en: "Turning abstract ideas into playable prototypes and supporting each design decision with testing.",
      },
      result: {
        es: "Una base sólida para diseñar experiencias jugables y trabajar con perfiles de programación y arte.",
        en: "A strong foundation for designing playable experiences and working with programming and art profiles.",
      },
    },
    {
      act: "ACT II",
      status: "done",
      experience: experiences[3],
      kind: "work",
      lede: {
        es: "Prácticas diseñando escape rooms para grupos de jugadores reales: retos, recorridos, pistas y pruebas con público.",
        en: "Internship designing escape rooms for real groups of players: challenges, flows, clues and playtests with an audience.",
      },
      type: { es: "Prácticas", en: "Internship" },
      flow: {
        es: ["Reto", "Prueba con un grupo", "Observación", "Ajuste"],
        en: ["Challenge", "Group playtest", "Observation", "Adjustment"],
      },
      example: {
        es: "Si un grupo tarda demasiado en encontrar una pista, no se le explica nada: se observa por dónde busca, se cambia la pista de sitio o se hace más visible, y se prueba con el siguiente grupo.",
        en: "If a group takes too long to find a clue, nothing is explained to them: you watch where they search, move the clue or make it more visible, and test it with the next group.",
      },
      role: { es: "Prácticas diseñando Escape Rooms", en: "Escape Room Design Internship" },
      org: "Icarus Escape",
      dates: "2024 — 2025",
      points: {
        es: [
          "Diseño de retos, puzles físicos y recorridos.",
          "Pistas y sistemas de descubrimiento.",
          "Pruebas con grupos de jugadores reales.",
        ],
        en: [
          "Challenge, physical puzzle and flow design.",
          "Clues and discovery systems.",
          "Playtesting with real groups of players.",
        ],
      },
      challenge: {
        es: "Equilibrar dificultad y ritmo para grupos muy distintos, sin explicar nada a los jugadores.",
        en: "Balancing difficulty and pacing for very different groups, without explaining anything to players.",
      },
      result: {
        es: "Aprendí a observar cómo interpretan las pistas y a convertir ese feedback en mejoras concretas.",
        en: "I learned to observe how people read clues and to turn that feedback into concrete improvements.",
      },
    },
    {
      act: "ACT III",
      status: "done",
      experience: experiences[1],
      kind: "course",
      lede: {
        es: "Primer contacto con la IA aplicada: qué puede y qué no puede hacer cada herramienta, y cómo usarla con criterio en procesos creativos.",
        en: "First contact with applied AI: what each tool can and cannot do, and how to use it with judgement in creative processes.",
      },
      type: { es: "Curso", en: "Course" },
      flow: {
        es: ["Pregunta", "Prompt", "Respuesta", "Revisión"],
        en: ["Question", "Prompt", "Answer", "Review"],
      },
      example: {
        es: "Un buen prompt aporta contexto, límites y formato, y la respuesta siempre se revisa antes de usarla.",
        en: "A good prompt provides context, limits and format, and the answer is always reviewed before it is used.",
      },
      compare: {
        bad: { es: "Dame ideas para un juego.", en: "Give me ideas for a game." },
        good: {
          es: "Propón 5 mecánicas de puzle cooperativo para 2 jugadores, partidas de 10 minutos y sin texto en pantalla. Resume cada una en dos líneas.",
          en: "Suggest 5 co-op puzzle mechanics for 2 players, 10-minute sessions and no on-screen text. Summarise each in two lines.",
        },
      },
      role: { es: "Curso básico de IA Aplicada", en: "Basic Applied AI Course" },
      org: "UDIT",
      dates: "2024 — 2025",
      points: {
        es: [
          "Fundamentos de IA y Machine Learning.",
          "Diseño y optimización de prompts.",
          "Uso responsable y evaluación crítica de resultados.",
        ],
        en: [
          "AI and Machine Learning fundamentals.",
          "Prompt design and optimisation.",
          "Responsible use and critical evaluation of results.",
        ],
      },
      challenge: {
        es: "Entender qué puede y qué no puede hacer cada herramienta antes de integrarla en un proceso creativo.",
        en: "Understanding what each tool can and cannot do before bringing it into a creative process.",
      },
      result: {
        es: "La IA como herramienta de apoyo que necesita criterio, revisión y una intención clara.",
        en: "AI as a support tool that needs judgement, review and a clear intention.",
      },
    },
    {
      act: "ACT IV",
      status: "done",
      experience: experiences[2],
      kind: "course",
      lede: {
        es: "Uso práctico de la IA para analizar información, automatizar tareas y apoyar decisiones sin perder el control humano del proyecto.",
        en: "Practical use of AI to analyse information, automate tasks and support decisions without losing human control of the project.",
      },
      type: { es: "Curso", en: "Course" },
      flow: {
        es: ["Tarea repetitiva", "Automatizar", "Validar", "Decidir"],
        en: ["Repetitive task", "Automate", "Validate", "Decide"],
      },
      example: {
        es: "Clasificar con ayuda de IA los comentarios de unos playtests por tema (controles, dificultad, claridad). Antes de usar las conclusiones se revisa a mano una muestra, y la decisión final la toma la persona.",
        en: "Using AI to sort playtest comments by topic (controls, difficulty, clarity). Before using the conclusions, a sample is checked by hand, and the final decision is made by a person.",
      },
      role: { es: "Curso intermedio de IA Aplicada", en: "Intermediate Applied AI Course" },
      org: "UDIT",
      dates: "2025 — 2026",
      points: {
        es: [
          "Flujos de trabajo asistidos por IA.",
          "Automatización y análisis de datos.",
          "Detección de errores, sesgos y limitaciones.",
        ],
        en: [
          "AI-assisted workflows.",
          "Automation and data analysis.",
          "Spotting errors, bias and limitations.",
        ],
      },
      challenge: {
        es: "Automatizar y analizar sin perder la intención humana ni el control de las decisiones del proyecto.",
        en: "Automating and analysing without losing human intent or control over project decisions.",
      },
      result: {
        es: "Combinar automatización y análisis validando siempre los resultados antes de incorporarlos.",
        en: "Combining automation and analysis while always validating results before using them.",
      },
    },
  ];

  const TX = {
    es: { clear: "STAGE CLEAR!", goal: "Meta",
          contentCourse: "Contenido", contentWork: "Qué hice",
          descTitle: "Descripción", areasSub: "Qué se trabaja", doTitle: "Tareas en detalle", howTitle: "Cómo lo hice",
          challenge: "Reto principal", result: "Resultado",
          crTitle: "Reto y resultado", example: "Ejemplo práctico", flowLabel: "Cómo se trabaja",
          exampleNote: "Ejemplo ilustrativo del tipo de trabajo realizado en esta etapa.",
          bad: "Antes · prompt vago", good: "Después · prompt preciso",
          learned: "Lo que aprendí",
          imageMissing: "Imagen no disponible",
          goalHint: "Recorre todas las etapas para activar la moneda", goalDone: "Nivel completado",
          coin: "Recoger la moneda de meta", label: "Mapa de experiencia" },
    en: { clear: "STAGE CLEAR!", goal: "Finish line",
          contentCourse: "Content", contentWork: "What I did",
          descTitle: "Description", areasSub: "What is covered", doTitle: "Tasks in detail", howTitle: "How I did it",
          challenge: "Main challenge", result: "Result",
          crTitle: "Challenge and result", example: "Practical example", flowLabel: "How the work flows",
          exampleNote: "Illustrative example of the kind of work done in this stage.",
          bad: "Before · vague prompt", good: "After · precise prompt",
          learned: "What I learned",
          imageMissing: "Image unavailable",
          goalHint: "Explore every stage to activate the coin", goalDone: "Level complete",
          coin: "Collect the finish coin", label: "Experience map" },
  };

  /* Desplegable de la ficha (cerrado por defecto; recuerda si el usuario lo abrió). */
  const fold = (i, key, label, inner) =>
    `<details class="ov-fold ov-fold--${key}" data-fold="${i}:${key}"${opened.has(i + ":" + key) ? " open" : ""}>
       <summary><span class="ov-fold-title">${label}</span><i aria-hidden="true"></i></summary>
       <div class="ov-fold-body">${inner}</div>
     </details>`;

  const lang = () => (document.documentElement.lang === "en" ? "en" : "es");
  const pick = (v) => (v && typeof v === "object" ? (v[lang()] ?? v.es) : v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const mascotSrc = (moving = false) => {
    const mascot = window.pmmMascot?.();
    if (!mascot) return "";
    if (reducedMotion?.matches) return mascot.still;
    return moving ? mascot.pawnRun : mascot.pawnIdle;
  };

  const reached = new Set();
  const opened = new Set();
  let ov, fill, line, pawn, pawnImg, goalEl, goalCoin, nodes = [], stageEls = [], ys = [], ro = null;
  let lastPawnY = null, moving = false, stopTimer = 0;

  function syncMascot() {
    if (!pawnImg) return;
    const src = mascotSrc(moving);
    if (src && pawnImg.getAttribute("src") !== src) pawnImg.src = src;
    pawn.dataset.motion = moving ? "running" : "idle";
  }

  function setMoving(value) {
    moving = value;
    syncMascot();
  }

  function render() {
    const t = TX[lang()];
    const G = window.pmmGame;
    const goalDone = !!(G && G.has("goal"));

    const stages = STAGES.map((s, i) => {
      const experience = s.experience;
      const cls = ["ov-stage", reached.has(i) ? "is-cleared is-instant" : ""].join(" ").trim();
      const title = pick(experience.title);
      const li = (arr) => (arr || []).map((p) => `<li>${esc(p)}</li>`).join("");
      const points = li(pick(s.points));
      const learnedPoints = li(pick(experience.learnedPoints));
      const flow = (pick(s.flow) || []).map((p, k) => `<li><b>${k + 1}</b><span>${esc(p)}</span></li>`).join("");
      const compare = s.compare
        ? `<div class="ov-compare">
             <div class="ov-compare-item ov-compare-item--bad"><span>${t.bad}</span><p>${esc(pick(s.compare.bad))}</p></div>
             <div class="ov-compare-item ov-compare-item--good"><span>${t.good}</span><p>${esc(pick(s.compare.good))}</p></div>
           </div>`
        : "";

      const areas = li(pick(experience.areas).map((p) => String(p).replace(/\.$/, "")));
      const isWork = s.kind === "work";
      const exampleInner = `
          ${isWork ? "" : `<p class="ov-flow-label">${t.flowLabel}</p>`}
          <ol class="ov-flow">${flow}</ol>
          <p>${esc(pick(s.example))}</p>
          ${compare}
          <p class="ov-note">${t.exampleNote}</p>`;
      const crInner = `
          <div class="ov-duo">
            <div class="ov-mini ov-mini--challenge"><h5>${t.challenge}</h5><p>${esc(pick(s.challenge))}</p></div>
            <div class="ov-mini ov-mini--result"><h5>${t.result}</h5><p>${esc(pick(s.result))}</p></div>
          </div>`;
      const learnedInner = `<p>${esc(pick(experience.learned))}</p><ul class="ov-items ov-checks">${learnedPoints}</ul>`;

      /* Prácticas / trabajo: qué hice y cómo. Cursos y formación: descripción y lo aprendido. */
      const folds = (isWork
        ? [
            fold(i, "do", t.doTitle, `<ul class="ov-items">${areas}</ul>`),
            fold(i, "how", t.howTitle, exampleInner),
            fold(i, "cr", t.crTitle, crInner),
            fold(i, "le", t.learned, learnedInner),
          ]
        : [
            fold(i, "de", t.descTitle, `<p>${esc(pick(experience.description))}</p><p class="ov-sub">${t.areasSub}</p><ul class="ov-items">${areas}</ul>`),
            fold(i, "le", t.learned, learnedInner),
            fold(i, "ex", t.example, exampleInner),
          ]
      ).join("");

      return `
        <li class="${cls}" data-stage="${i}" data-kind="${isWork ? "work" : "course"}">
          <span class="ov-node" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
          <article class="ov-card">
            <header class="ov-card-head">
              <span class="ov-act">${esc(s.act)}</span>
              <span class="ov-type">${esc(pick(s.type))}</span>
              <span class="ov-stamp">${t.clear}</span>
            </header>
            <div class="ov-top">
              <figure class="ov-cover">
                <img src="${esc(experience.image)}" alt="${esc(title)}" loading="lazy" decoding="async">
                <span class="ov-cover-fallback" hidden>${t.imageMissing}</span>
              </figure>
              <div class="ov-top-info">
                <h3 class="ov-role">${esc(title)}</h3>
                <p class="ov-meta"><span class="ov-org">${esc(experience.organization)}</span><time>${esc(experience.date)}</time></p>
                <p class="ov-lede">${esc(pick(s.lede))}</p>
                <p class="ov-kicker">${isWork ? t.contentWork : t.contentCourse}</p>
                <ul class="ov-points">${points}</ul>
              </div>
            </div>
            <div class="ov-folds">${folds}</div>
          </article>
        </li>`;
    }).join("");

    root.innerHTML = `
      <div class="ov" role="group" aria-label="${esc(t.label)}">
        <div class="ov-track" aria-hidden="true">
          <span class="ov-line"></span><span class="ov-fill"></span>
        </div>
        <span class="ov-pawn" aria-hidden="true"><img alt="" src="${esc(mascotSrc())}"></span>
        <ol class="ov-list">
          ${stages}
          <li class="ov-goal">
            <span class="ov-node" aria-hidden="true">🏁</span>
            <div class="ov-goal-box">
              <div><b>${t.goal}</b><small>${goalDone ? t.goalDone : t.goalHint}</small></div>
              <button type="button" class="ov-goal-coin" disabled aria-label="${esc(t.coin)}">🪙</button>
            </div>
          </li>
        </ol>
      </div>`;

    ov = root.querySelector(".ov");
    line = ov.querySelector(".ov-line");
    fill = ov.querySelector(".ov-fill");
    pawn = ov.querySelector(".ov-pawn");
    pawnImg = pawn.querySelector("img");
    goalEl = ov.querySelector(".ov-goal");
    goalCoin = ov.querySelector(".ov-goal-coin");
    nodes = [...ov.querySelectorAll(".ov-node")];
    stageEls = [...ov.querySelectorAll(".ov-stage")];
    clearTimeout(stopTimer);
    lastPawnY = null;
    const currentPawn = pawn;
    const currentPawnImg = pawnImg;
    currentPawnImg.addEventListener("error", () => {
      currentPawnImg.hidden = true;
      currentPawn.classList.add("is-missing");
    });
    currentPawnImg.addEventListener("load", () => {
      currentPawnImg.hidden = false;
      currentPawn.classList.remove("is-missing");
    });
    setMoving(false);
    ov.querySelectorAll(".ov-cover img").forEach((img) => {
      img.addEventListener("error", () => {
        img.hidden = true;
        img.nextElementSibling.hidden = false;
      }, { once: true });
    });

    ro?.disconnect();
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(() => { measure(); schedule(); });
      ro.observe(ov);
    }
    measure();
    update(true);
  }

  /* Posición vertical de cada nodo (centro) respecto al contenedor */
  function measure() {
    if (!ov) return;
    const r = ov.getBoundingClientRect();
    ys = nodes.map((n) => {
      const b = n.getBoundingClientRect();
      return b.top - r.top + b.height / 2;
    });
    const y0 = ys[0], yN = ys[ys.length - 1];
    line.style.top = y0 + "px";
    line.style.height = yN - y0 + "px";
    fill.style.top = y0 + "px";
  }

  /* El relleno y el peón siguen el scroll; nodos y sellos se "ganan" una vez */
  function update(instant = false) {
    if (!ov || !ys.length) return;
    const r = ov.getBoundingClientRect();
    const lineY = window.innerHeight * 0.62 - r.top;
    const y0 = ys[0], yN = ys[ys.length - 1];
    const f = clamp(lineY - y0, 0, yN - y0);

    fill.style.height = f + "px";
    const nextPawnY = y0 + f;
    pawn.style.top = nextPawnY + "px";
    if (!instant && lastPawnY !== null && Math.abs(nextPawnY - lastPawnY) > 0.5) {
      setMoving(true);
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => setMoving(false), reducedMotion?.matches ? 0 : 280);
    }
    lastPawnY = nextPawnY;

    stageEls.forEach((li, i) => {
      if (reached.has(i) || lineY < ys[i]) return;
      reached.add(i);
      if (instant) li.classList.add("is-instant");
      li.classList.add("is-cleared");
      window.pmmGame?.claim("flag:" + i, 2);
    });

    const ready = lineY >= yN && reached.size === STAGES.length;
    goalEl.classList.toggle("is-ready", ready);
    goalCoin.disabled = !ready || !!window.pmmGame?.has("goal");
    goalEl.classList.toggle("is-collected", !!window.pmmGame?.has("goal"));

    syncMascot();
  }

  let frame = 0;
  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; update(); });
  }

  /* Moneda de meta (delegación: sobrevive a los re-render) */
  root.addEventListener("click", (e) => {
    if (e.target.closest(".ov-goal-coin")) {
      const G = window.pmmGame;
      if (!G || G.has("goal") || !goalEl.classList.contains("is-ready")) return;
      G.claim("goal", 10);
      G.unlock("goal");
      G.confetti(40);
      render();
    }
  });

  /* Recordar qué desplegables están abiertos (sobreviven al cambio de idioma) */
  root.addEventListener("toggle", (e) => {
    const d = e.target;
    if (!d.matches || !d.matches("details.ov-fold")) return;
    if (d.open) opened.add(d.dataset.fold); else opened.delete(d.dataset.fold);
    measure(); schedule();
  }, true);

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", () => { measure(); schedule(); });
  window.addEventListener("load", () => { measure(); update(); });
  window.addEventListener("pmm:mascot-changed", syncMascot);
  reducedMotion?.addEventListener?.("change", syncMascot);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  render();
})();


/* CONTACTO · HOGUERA (formulario seguro, sin almacenar datos personales) */
(() => {
  'use strict';
  const section = document.getElementById('contact');
  if (!section || !section.classList.contains('savepoint')) return;

  /* ===== CONFIGURACIÓN ===== */
  // El correo se monta en JS para que los scrapers simples no lo lean del HTML.
  const EMAIL = ['p.menendezmoran', 'gmail.com'].join('@');
  // FormSubmit: tras la activación, sustituye EMAIL por el alias aleatorio que te den.
  const ENDPOINT = 'https://formsubmit.co/ajax/' + EMAIL;
  const LIMITS = {
    cooldownMs: 10 * 60 * 1000,   // mínimo entre dos envíos
    maxPerDay: 3,                 // máximo en 24 h
    windowMs: 24 * 60 * 60 * 1000,
    minFillMs: 3000,              // tiempo mínimo desde que se toca el formulario
    timeoutMs: 12000,
    maxLinks: 2,
  };
  const STORE_KEY = 'pmm:sp-sends'; // solo marcas de tiempo, nunca nombre, correo ni mensaje

  const COPY = {
    es: {
      tag: 'HOGUERA', bannerWide: 'Hoguera encendida',
      lead: 'Has llegado a la última hoguera del recorrido. Si tienes una idea, un prototipo a medias o un problema de diseño, acércate al fuego y empecemos una nueva misión en cooperativo.',
      mailLabel: 'Correo directo', copied: '✓ ¡Correo copiado!',
      linksLabel: 'Otros caminos', pending: 'pendiente',
      formTitle: 'Deja tu mensaje junto al fuego', fName: 'Nombre', fEmail: 'Correo', fMessage: 'Mensaje',
      submit: 'Descansar en la hoguera', sending: 'Guardando partida…',
      sIdle: 'Las brasas aguardan', sActive: 'Preparando conexión...',
      sSending: 'Guardando partida...', sSaved: 'Hoguera encendida', sError: 'Señal perdida. Inténtalo de nuevo.',
      privacy: 'Esta web no guarda tu mensaje: viaja por HTTPS directo a mi correo y el formulario se vacía al terminar.',
      errName: 'Escribe tu nombre (mínimo 2 caracteres).',
      errEmail: 'Revisa el correo: no parece válido.',
      errMsg: 'El mensaje es demasiado corto (mínimo 10 caracteres).',
      errLinks: 'Demasiados enlaces en el mensaje. Deja como máximo 2.',
      errWait: 'Espera unos segundos y vuelve a pulsar.',
      rateWait: (m) => `Ya enviaste un mensaje hace poco. Podrás enviar otro en ${m} min.`,
      rateDay: 'Has alcanzado el límite de mensajes de hoy. Inténtalo mañana o escribe directamente al correo.',
      errNetwork: (e) => `No se pudo enviar. Prueba de nuevo o escríbeme a ${e}.`,
      cvPrompt: 'El CV se abrirá en otra pestaña. ¿Quieres continuar?',
      doneTitle: 'Partida guardada', doneSub: 'Hoguera encendida',
      doneText: 'Mensaje enviado. Te responderé lo antes posible.',
      doneAgain: 'Escribir otro mensaje',
    },
    en: {
      tag: 'BONFIRE', bannerWide: 'Bonfire lit',
      lead: 'You have reached the last bonfire of the route. If you have an idea, a half-finished prototype or a design problem, come closer to the fire and let us start a new co-op quest.',
      mailLabel: 'Direct email', copied: '✓ Email copied!',
      linksLabel: 'Other paths', pending: 'pending',
      formTitle: 'Leave your message by the fire', fName: 'Name', fEmail: 'Email', fMessage: 'Message',
      submit: 'Rest at the bonfire', sending: 'Saving game…',
      sIdle: 'The embers wait', sActive: 'Preparing connection...',
      sSending: 'Saving game...', sSaved: 'Bonfire lit', sError: 'Signal lost. Please try again.',
      privacy: 'This site does not store your message: it travels over HTTPS straight to my inbox and the form is cleared afterwards.',
      errName: 'Enter your name (at least 2 characters).',
      errEmail: 'Check the email: it does not look valid.',
      errMsg: 'The message is too short (at least 10 characters).',
      errLinks: 'Too many links in the message. Keep it to 2 at most.',
      errWait: 'Wait a few seconds and press again.',
      rateWait: (m) => `You sent a message recently. You can send another in ${m} min.`,
      rateDay: 'You have reached the daily message limit. Try again tomorrow or write to the email directly.',
      errNetwork: (e) => `Could not send. Try again or write to me at ${e}.`,
      cvPrompt: 'The CV will open in another tab. Do you want to continue?',
      doneTitle: 'Game saved', doneSub: 'Bonfire lit',
      doneText: 'Message sent. I will get back to you as soon as I can.',
      doneAgain: 'Write another message',
    },
  };

  const q = (s) => section.querySelector(s);
  const form = q('#sp-form'), done = q('#sp-done'), errorBox = q('#sp-error');
  const submitBtn = q('#sp-submit'), statusText = q('#sp-status-text');
  const copyFeedback = q('#sp-copy-feedback');
  const mailLink = q('#sp-mail-addr'), cvLink = q('[data-cv-link]'), wideBanner = q('#sp-banner-wide');
  const fName = q('#sp-name'), fEmail = q('#sp-email'), fMsg = q('#sp-message'), fHoney = q('.sp-hp');

  const STATE_KEY = { idle: 'sIdle', active: 'sActive', sending: 'sSending', saved: 'sSaved', error: 'sError' };
  let state = 'idle', copied = false, sending = false, copyTimer = 0, bannerTimer = 0, startedAt = 0;
  let err = null; // { key, arg }
  const memorySends = [];

  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
  const COPY_CALM = {
    es: { lead: 'Si tienes una idea, un prototipo a medias o un problema de diseño, escríbeme y lo vemos juntos.', formTitle: 'Envíame un mensaje', submit: 'Enviar mensaje', sending: 'Enviando…', linksLabel: 'Otros canales', doneTitle: 'Mensaje enviado', doneSub: 'Gracias por escribir' },
    en: { lead: 'If you have an idea, a half-finished prototype or a design problem, write to me and let’s talk it through.', formTitle: 'Send me a message', submit: 'Send message', sending: 'Sending…', linksLabel: 'Other channels', doneTitle: 'Message sent', doneSub: 'Thanks for getting in touch' },
  }; // modo-calma: textos neutros
  const t = () => (document.documentElement.classList.contains("modo-calma") ? Object.assign({}, COPY[lang()], COPY_CALM[lang()]) : COPY[lang()]);
  const pickText = (v, arg) => (typeof v === 'function' ? v(arg) : v);

  /* ===== Textos (siempre con textContent: nada del usuario entra como HTML) ===== */
  function render() {
    const c = t();
    section.querySelectorAll('[data-i18n]').forEach((n) => { if (c[n.dataset.i18n] != null) n.textContent = c[n.dataset.i18n]; });
    statusText.textContent = c[STATE_KEY[state]];
    copyFeedback.textContent = copied ? c.copied : '';
    submitBtn.textContent = sending ? c.sending : c.submit;
    if (err) errorBox.textContent = pickText(c[err.key], err.arg);
  }
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  function setState(next) {
    state = next;
    section.dataset.state = next;
    statusText.textContent = t()[STATE_KEY[next]];
  }
  function showError(key, arg, field) {
    err = { key, arg };
    errorBox.hidden = false;
    errorBox.textContent = pickText(t()[key], arg);
    pmmSound.play('error');
    [fName, fEmail, fMsg].forEach((f) => f.removeAttribute('aria-invalid'));
    if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
  }
  function clearError() {
    err = null;
    errorBox.hidden = true;
    [fName, fEmail, fMsg].forEach((f) => f.removeAttribute('aria-invalid'));
  }

  /* ===== Correo visible y copiar ===== */
  mailLink.href = 'mailto:' + EMAIL;
  mailLink.textContent = EMAIL;

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = EMAIL;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch { /* sin portapapeles */ }
      ta.remove();
    }
    copied = true;
    copyFeedback.classList.add('is-visible');
    render();
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { copied = false; copyFeedback.classList.remove('is-visible'); render(); }, 2000);
  }
  mailLink.addEventListener('click', (event) => {
    event.preventDefault();
    copyEmail();
  });

  cvLink?.addEventListener('click', (event) => {
    if (!window.confirm(t().cvPrompt)) event.preventDefault();
  });

  section.querySelectorAll('.sp-links a[aria-disabled="true"]').forEach((a) =>
    a.addEventListener('click', (e) => e.preventDefault())
  );

  /* ===== Límite de envíos (solo marcas de tiempo, sin datos personales) ===== */
  function readSends() {
    const now = Date.now();
    let stored = [];
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
      if (Array.isArray(raw)) stored = raw;
    } catch { /* almacenamiento bloqueado o corrupto */ }
    return [...stored, ...memorySends]
      .filter((n) => Number.isFinite(n) && n > now - LIMITS.windowMs && n <= now + 60000)
      .slice(-20);
  }
  function recordSend() {
    const now = Date.now();
    memorySends.push(now);
    try { localStorage.setItem(STORE_KEY, JSON.stringify([...readSends(), now].slice(-20))); } catch { /* ok */ }
  }
  function checkRate() {
    const sends = readSends();
    if (!sends.length) return null;
    const wait = Math.max(...sends) + LIMITS.cooldownMs - Date.now();
    if (wait > 0) return { key: 'rateWait', arg: Math.ceil(wait / 60000) };
    if (sends.length >= LIMITS.maxPerDay) return { key: 'rateDay' };
    return null;
  }

  /* ===== La hoguera reacciona al escribir ===== */
  form.addEventListener('focusin', () => {
    if (!startedAt) startedAt = Date.now();
    if (state === 'idle' || state === 'error') setState('active');
  });
  form.addEventListener('focusout', (e) => {
    if (form.contains(e.relatedTarget)) return;
    if (state === 'active') setState('idle');
  });

  /* ===== Saneado y validación ===== */
  const clean = (s) => String(s)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    .trim();
  const EMAIL_RE = /^[^\s@<>()[\]\\,;:]{1,64}@[^\s@<>()[\]\\,;:]{1,190}\.[^\s@<>()[\]\\,;:]{2,}$/;

  function validate() {
    const name = clean(fName.value).replace(/[\r\n]+/g, ' ').slice(0, 80);
    const email = clean(fEmail.value).slice(0, 120);
    const message = clean(fMsg.value).slice(0, 2000);
    if (name.length < 2) return { error: ['errName', null, fName] };
    if (!EMAIL_RE.test(email)) return { error: ['errEmail', null, fEmail] };
    if (message.length < 10) return { error: ['errMsg', null, fMsg] };
    if ((message.match(/https?:\/\/|www\./gi) || []).length > LIMITS.maxLinks) return { error: ['errLinks', null, fMsg] };
    return { name, email, message };
  }

  /* ===== Envío ===== */
  function showDone() {
    form.hidden = true;
    done.hidden = false;
    setState('saved');
    render();
    // Banner grande sobre la sección
    wideBanner.classList.remove('is-on');
    void wideBanner.offsetWidth;
    wideBanner.classList.add('is-on');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => wideBanner.classList.remove('is-on'), 4400);
    q('#sp-done-title').focus({ preventScroll: true });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;

    // Trampa anti-bots: aparenta éxito pero no envía nada.
    if (fHoney.value) { form.reset(); showDone(); return; }

    // Un humano tarda más de unos segundos en rellenar el formulario.
    if (!startedAt || Date.now() - startedAt < LIMITS.minFillMs) { showError('errWait'); return; }

    const rate = checkRate();
    if (rate) { showError(rate.key, rate.arg); return; }

    const v = validate();
    if (v.error) { showError(...v.error); return; }

    clearError();
    sending = true;
    submitBtn.disabled = true;
    submitBtn.setAttribute('aria-busy', 'true');
    setState('sending');
    render();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), LIMITS.timeoutMs);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: v.name,
          email: v.email,
          message: v.message,
          _subject: 'Portfolio · ' + v.name.slice(0, 40),
          _template: 'box',
          _captcha: 'false',
          _honey: '',
        }),
        credentials: 'omit',
        referrerPolicy: 'strict-origin-when-cross-origin', // FormSubmit necesita el Referer
        cache: 'no-store',
        signal: controller.signal,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || String(data.success) !== 'true') throw new Error('send-failed');

      recordSend();
      form.reset();          // el formulario se vacía: no queda nada en pantalla
      startedAt = 0;
      showDone();
      document.dispatchEvent(new CustomEvent('pmm:form-sent'));
    } catch {
      showError('errNetwork', EMAIL);
      setState('error');
    } finally {
      clearTimeout(timer);
      sending = false;
      submitBtn.disabled = false;
      submitBtn.removeAttribute('aria-busy');
      render();
    }
  });

  /* ===== Escribir otro mensaje ===== */
  q('#sp-again').addEventListener('click', () => {
    form.reset();
    clearError();
    startedAt = 0;
    done.hidden = true;
    form.hidden = false;
    setState('idle');
    fName.focus();
  });

  render();
})();

/* Ajustes de idioma y fallback del retrato. */
(function () {
  "use strict";

  /* 1) Idioma */
  function applyLang() {
    var en = (document.documentElement.lang || "es").toLowerCase().indexOf("en") === 0;
    document.querySelectorAll("[data-es][data-en]").forEach(function (el) {
      var text = en ? el.getAttribute("data-en") : el.getAttribute("data-es");
      if (el.textContent !== text) el.textContent = text;
    });
  }
  applyLang();
  window.addEventListener("load", applyLang);
  new MutationObserver(function () { setTimeout(applyLang, 150); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  /* 2) Retrato */
  var img = document.querySelector(".cs-portrait-img");
  if (img && !img.getAttribute("src")) {
    var candidates = ["Imagenes/retrato.jpg", "Imagenes/retrato.webp", "Imagenes/retrato.png"];
    (function tryNext(i) {
      if (i >= candidates.length) return;
      var probe = new Image();
      probe.onload = function () { img.src = candidates[i]; }; // script.js quita "is-missing" al cargar
      probe.onerror = function () { tryNext(i + 1); };
      probe.src = candidates[i];
    })(0);
  }
})();

/* SOBRE MÍ · STREET FIGHTER: selector de enfoque y contador de golpes. */
(() => {
  "use strict";

  const section = document.getElementById("about");
  if (!section || !section.classList.contains("vs-select")) return;

  const q = (selector, root = section) => root.querySelector(selector);
  const qa = (selector, root = section) => [...root.querySelectorAll(selector)];
  const lang = () => (document.documentElement.lang === "en" ? "en" : "es");
  const pick = (items) => items[Math.floor(Math.random() * items.length)];

  const COPY = {
    es: {
      headline: "Diseño juegos donde la <em>historia</em> y las <em>reglas</em> se explican entre sí.",
      bio: "Me muevo entre {diseño}, {arte} y {código}: una buena idea no se entiende hasta que se puede tocar. Construyo algo pequeño, lo {pruebo} y lo ajusto con {feedback}.",
      meta: "1P START · 3 estilos",
      p1: "P1 · Pablo",
      hits: "GOLPES",
    },
    en: {
      headline: "I design games where <em>story</em> and <em>rules</em> explain each other.",
      bio: "I move between {design}, {art} and {code}: a good idea isn't understood until it can be touched. I build something small, {test} it and refine it with {feedback}.",
      meta: "1P START · 3 styles",
      p1: "P1 · Pablo",
      hits: "HITS",
    },
  };

  const HIT_WORDS = ["HIT!", "GREAT!", "COMBO!", "PERFECT!"];
  const highlight = (text) => text.replace(/\{(.+?)\}/g, '<mark class="vs-key">$1</mark>');

  /* ---------- Contador de golpes (se inyecta en el retrato) ---------- */
  const portrait = q("#cs-portrait");
  if (portrait && !q(".sf-combo", portrait)) {
    const badge = document.createElement("span");
    badge.className = "sf-combo";
    badge.setAttribute("aria-hidden", "true");
    portrait.appendChild(badge);
  }

  /* ---------- Textos ES/EN ---------- */
  function renderText() {
    const c = COPY[lang()];
    qa("[data-vs]").forEach((node) => {
      const value = c[node.dataset.vs];
      if (value == null) return;
      if (node.dataset.vs === "bio") node.innerHTML = highlight(value);
      else if (node.dataset.vs === "headline") node.innerHTML = value;
      else node.textContent = value;
    });
    const p1 = q(".vs-flash-p1");
    if (p1) p1.textContent = c.p1;
  }

  /* ---------- Cursor 1P sobre el estilo activo ---------- */
  const roster = q(".vs-roster");
  const cursor = q(".vs-cursor");
  const list = q("#about-focus");

  function placeCursor() {
    if (!roster || !cursor || !list) return;
    const active = list.querySelector('.cs-focus-btn[aria-checked="true"]');
    if (!active || !roster.offsetWidth || !active.offsetWidth) {
      cursor.classList.remove("is-ready");
      return;
    }
    const pad = 4;
    cursor.style.setProperty("--x", `${active.offsetLeft - pad}px`);
    cursor.style.setProperty("--y", `${active.offsetTop - pad}px`);
    cursor.style.setProperty("--w", `${active.offsetWidth + pad * 2}px`);
    cursor.style.setProperty("--h", `${active.offsetHeight + pad * 2}px`);
    if (!cursor.classList.contains("is-ready")) {
      cursor.style.transition = "none";
      void cursor.offsetWidth;
      cursor.classList.add("is-ready");
      requestAnimationFrame(() => { cursor.style.transition = ""; });
    }
  }

  if (list) {
    new MutationObserver(placeCursor).observe(list, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-checked"],
    });
  }
  if (roster && "ResizeObserver" in window) new ResizeObserver(placeCursor).observe(roster);
  window.addEventListener("resize", placeCursor, { passive: true });
  window.addEventListener("load", placeCursor);
  if (document.fonts?.ready) document.fonts.ready.then(placeCursor);

  /* ---------- Aviso al cambiar de estilo ---------- */
  const flash = q(".vs-flash");
  const flashName = q(".vs-flash-name");
  const portraitCol = q(".cs-portrait-col");
  let lastFocus = section.dataset.focus;
  let flashTimer = 0;

  function playFlash() {
    if (!flash || !flashName) return;
    const active = list?.querySelector('.cs-focus-btn[aria-checked="true"] .cs-focus-name');
    flashName.textContent = active ? active.textContent.trim() : section.dataset.focus;
    flash.classList.remove("is-on");
    void flash.offsetWidth;
    flash.classList.add("is-on");
    if (portraitCol) {
      portraitCol.classList.remove("sf-struck");
      void portraitCol.offsetWidth;
      portraitCol.classList.add("sf-struck");
    }
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
      flash.classList.remove("is-on");
      portraitCol?.classList.remove("sf-struck");
    }, 1200);
  }

  new MutationObserver(() => {
    if (section.dataset.focus === lastFocus) return;
    lastFocus = section.dataset.focus;
    playFlash();
  }).observe(section, { attributes: true, attributeFilter: ["data-focus"] });

  /* ---------- Barra de vida, temporizador y golpes ---------- */
  const hud = portrait ? q(".sf-hud", portrait) : null;
  const timerEl = hud ? q(".sf-hud-timer", hud) : null;
  let hp = 100;
  let busy = false;
  let secs = 99;
  let tickId = 0;
  let combo = 0;
  let comboTimer = 0;
  let hitTimer = 0;

  const setHp = (value) => {
    hp = Math.max(0, Math.min(100, value));
    hud?.style.setProperty("--hpn", (hp / 100).toFixed(3));
  };
  const drawTimer = () => {
    if (timerEl) timerEl.textContent = String(secs).padStart(2, "0");
  };
  const startTimer = () => {
    if (tickId || !timerEl || document.documentElement.classList.contains("modo-calma")) return; // modo-calma: sin HUD de combate
    tickId = setInterval(() => {
      secs = secs <= 0 ? 99 : secs - 1;
      drawTimer();
    }, 1000);
  };
  const stopTimer = () => {
    clearInterval(tickId);
    tickId = 0;
  };
  if (portrait && timerEl) {
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) =>
        entries.forEach((entry) => (entry.isIntersecting ? startTimer() : stopTimer())),
      ).observe(portrait);
    } else startTimer();
  }

  /* K.O.: la barra llega a 0 y se rellena con animación */
  function knockOut(target) {
    busy = true;
    window.pmmGame?.unlock?.("ko");
    const ko = document.createElement("span");
    ko.className = "sf-ko";
    ko.setAttribute("aria-hidden", "true");
    ko.textContent = "K.O.";
    target.appendChild(ko);
    target.classList.add("is-ko");
    setTimeout(() => {
      ko.remove();
      target.classList.remove("is-ko");
      hud?.classList.add("is-refilling");
      setHp(100);
      secs = 99;
      drawTimer();
      setTimeout(() => {
        hud?.classList.remove("is-refilling");
        busy = false;
        combo = 0;
      }, 1500);
    }, 1500);
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest?.(".cs-portrait");
    if (!target || !section.contains(target) || busy) return;

    const rect = target.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    combo += 1;
    const badge = q(".sf-combo", target);
    clearTimeout(comboTimer);
    comboTimer = setTimeout(() => {
      combo = 0;
      badge?.classList.remove("is-on");
    }, 1300);

    setHp(hp - (8 + Math.floor(Math.random() * 7)));
    const dead = hp <= 0;

    const fx = document.createElement("span");
    fx.className = "sf-hit";
    fx.style.setProperty("--x", `${x}px`);
    fx.style.setProperty("--y", `${y}px`);
    fx.textContent = dead ? "K.O.!" : pick(HIT_WORDS);
    target.appendChild(fx);
    setTimeout(() => fx.remove(), 600);

    target.classList.add("sf-hitflash");
    clearTimeout(hitTimer);
    hitTimer = setTimeout(() => target.classList.remove("sf-hitflash"), 110);

    if (badge && combo >= 2) {
      badge.textContent = `${combo} ${COPY[lang()].hits}`;
      badge.classList.add("is-on");
    }
    if (dead) knockOut(target);
  });

  /* ---------- Atajos 1 / 2 / 3 (solo con la sección en pantalla) ---------- */
  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (!/^[1-3]$/.test(event.key)) return;
    const target = event.target;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    const rect = section.getBoundingClientRect();
    if (rect.bottom < 120 || rect.top > window.innerHeight - 120) return;
    const button = qa(".cs-focus-btn", list)[Number(event.key) - 1];
    if (button) button.click();
  });

  /* ---------- Arranque y cambio de idioma ---------- */
  const init = () => {
    lastFocus = section.dataset.focus;
    renderText();
    placeCursor();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  new MutationObserver(() => {
    renderText();
    placeCursor();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();

/* ============================================================================
   RETRATO ANIMADO · SOBRE MÍ  (versión corregida)
   Correcciones respecto a la versión anterior:
     1. Ya no depende de "prefers-reduced-motion": el resto de la web fuerza las
        animaciones siempre activas y este bloque las dejaba congeladas.
     2. Cada frame se convierte a una celda lógica de 72x128 y se dibuja con
        escala entera: los píxeles quedan nítidos y todos del mismo tamaño.
     3. El centrado ya no usa la caja completa de la pose (eso desplazaba el
        cuerpo hacia el lado contrario al golpe): se ancla a los pies y se limita.
     4. El lienzo tiene margen lateral, así los brazos extendidos no se recortan.
     5. Si el navegador bloquea getImageData (abriendo la web con file://), la
        animación sigue funcionando en lugar de caer al marcador de posición.
   ============================================================================ */
(() => {
  "use strict";

  const section = document.getElementById("about");
  const portrait = document.getElementById("cs-portrait");
  const canvas = portrait?.querySelector(".cs-sprite");
  if (!section || !portrait || !canvas) return;
  const ctx = canvas.getContext("2d");

  /* ---------- Datos de las hojas ---------- */
  const CELL_W = 72;
  const CELL_H = 128;
  const COLS = 4;
  const MAX_FRAMES = 12;
  const PAD = 16;          // margen lateral lógico para brazos/golpes
  const BASE = 127;        // línea de suelo
  const SHEETS = {
    idle: { src: "Imagenes/sprites/idle.png", frames: null },
    hit: { src: "Imagenes/sprites/hit.png", frames: null },
    hit2: { src: "Imagenes/sprites/Hit 2.png", frames: null },
    hit3: { src: "Imagenes/sprites/Hit 3.png", frames: null },
    defeat: { src: "Imagenes/sprites/defeat.png", frames: null },
  };

  /* ---------- Secuencias: [hoja, frame, milisegundos] ---------- */
  const seq = (sheet, ms) => ms.map((t, i) => [sheet, i, t]);
  const IDLE = seq("idle", [110, 110, 120, 120, 130, 130, 120, 120, 130, 130, 120, 120]);
  const HIT_TIMINGS = [70, 70, 80, 80, 85, 85, 90, 90, 90, 90, 100, 110];
  const HIT_SHEETS = ["hit", "hit2", "hit3"];
  const hitSequence = (sheet) => seq(sheet, HIT_TIMINGS);

  let hitBag = [];
  let lastHitSheet = "";
  const refillHitBag = () => {
    hitBag = [...HIT_SHEETS];
    for (let i = hitBag.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [hitBag[i], hitBag[j]] = [hitBag[j], hitBag[i]];
    }
    if (hitBag.length > 1 && hitBag[0] === lastHitSheet) {
      [hitBag[0], hitBag[1]] = [hitBag[1], hitBag[0]];
    }
  };
  const nextHitSheet = () => {
    if (!hitBag.length) refillHitBag();
    lastHitSheet = hitBag.shift();
    return lastHitSheet;
  };

  const DEFEAT = seq("defeat", [80, 85, 90, 95, 100, 105, 105, 105, 105, 105, 110, 130]);
  const BREATH = [["defeat", 10, 380], ["defeat", 11, 380]];
  const RISE = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map((i) => ["defeat", i, 80]);

  /* El resto de la web fuerza las animaciones siempre activas. */
  const isReduced = () => false;

  /* ---------- Reproductor ---------- */
  let mode = "idle";   // idle | hit | defeat | rise
  let steps = IDLE;
  let loop = true;
  let step = 0;
  let elapsed = 0;
  let last = 0;
  let rafId = 0;
  let scale = 3;
  let ready = false;

  function play(nextMode, nextSteps, { loopIt = false, from = 0 } = {}) {
    mode = nextMode;
    steps = nextSteps;
    loop = loopIt;
    step = from;
    elapsed = 0;
    draw();
    kick();
  }

  function goIdle() {
    play("idle", IDLE, { loopIt: true });
  }

  function advance() {
    step += 1;
    if (step < steps.length) return;
    if (mode === "hit" || mode === "rise") return goIdle();
    if (mode === "defeat") return play("defeat", BREATH, { loopIt: true });
    step = 0; // idle / respiración: bucle
  }

  function frame(now) {
    rafId = 0;
    if (document.hidden || document.documentElement.classList.contains("modo-calma")) { last = 0; return; } // modo-calma: sprite en pausa
    if (!last) last = now;
    elapsed += Math.min(now - last, 100);
    last = now;
    let guard = 0;
    while (elapsed >= steps[step][2] && guard++ < 8) {
      elapsed -= steps[step][2];
      advance();
    }
    draw();
    kick();
  }

  function kick() {
    if (!rafId && ready && !document.hidden) rafId = requestAnimationFrame(frame);
  }

  /* ---------- Dibujo ---------- */
  function draw() {
    if (!ready) return;
    const [sheetName, index] = steps[Math.min(step, steps.length - 1)];
    const f = SHEETS[sheetName]?.frames?.[index];
    if (!f) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Sombra en el suelo, en píxeles lógicos.
    ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
    const cx = PAD + CELL_W / 2;
    [[-26, 52], [-31, 62], [-26, 52]].forEach(([dx, w], i) => {
      ctx.fillRect((cx + dx) * scale, (BASE - 1 + i) * scale, w * scale, scale);
    });

    // Se dibuja desde la resolución original de la hoja (sin reducirla antes).
    // Con ratio entero (p. ej. 1:1) no se suaviza; si no, se suaviza para no
    // generar píxeles desiguales.
    const ratio = (CELL_W * scale) / f.canvas.width;
    ctx.imageSmoothingEnabled = !Number.isInteger(Math.round(ratio * 1000) / 1000);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      f.canvas,
      0, 0, f.canvas.width, f.canvas.height,
      PAD * scale, 0, CELL_W * scale, CELL_H * scale,
    );
  }

  /* ---------- Tamaño: escala entera ---------- */
  const caption = portrait.querySelector(".cs-id");

  function resize() {
    const box = portrait.getBoundingClientRect();
    if (!box.height) return;
    const capH = caption ? caption.getBoundingClientRect().height : 0;
    const bottom = Math.round(capH * 0.5);
    const room = box.height - bottom - 8;
    const next = Math.max(
      2,
      Math.min(6, Math.floor(room / CELL_H), Math.floor(box.width / (CELL_W + PAD * 2))),
    );
    portrait.style.setProperty("--sprite-bottom", `${bottom}px`);
    const w = (CELL_W + PAD * 2) * next;
    const h = CELL_H * next;
    if (next !== scale || canvas.width !== w || canvas.height !== h) {
      scale = next;
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
    draw();
  }

  /* ---------- Carga y preparación de frames ---------- */
  const loadImage = (src) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  function buildFrames(img) {
    // Detecta el factor de exportación real (3x, 1x…) de la hoja.
    const ss = img.naturalWidth / (COLS * CELL_W);
    const cw = Math.round(CELL_W * ss);
    const ch = Math.round(CELL_H * ss);
    const rows = Math.max(1, Math.floor(img.naturalHeight / ch));
    const total = Math.min(MAX_FRAMES, rows * COLS);
    const out = [];
    for (let i = 0; i < total; i += 1) {
      const c = document.createElement("canvas");
      c.width = cw;
      c.height = ch;
      const x = c.getContext("2d");
      x.imageSmoothingEnabled = false;
      x.drawImage(img, (i % COLS) * cw, Math.floor(i / COLS) * ch, cw, ch, 0, 0, cw, ch);
      out.push({ canvas: c });
    }
    return out;
  }

  Promise.all(
    Object.values(SHEETS).map((s) =>
      loadImage(s.src).then((img) => { s.frames = buildFrames(img); }),
    ),
  )
    .then(() => {
      ready = true;
      portrait.classList.remove("is-missing");
      portrait.classList.add("has-sprite");
      portrait.closest(".cs-portrait-col")?.classList.add("is-visible");
      resize();
      goIdle();
    })
    .catch(() => {
      portrait.classList.add("is-missing");
      canvas.hidden = true;
    });

  /* ---------- Reacciones ---------- */
  document.addEventListener("click", (event) => {
    const target = event.target.closest?.(".cs-portrait");
    if (target !== portrait || !ready) return;
    if (mode === "defeat" || mode === "rise") return;
    if (portrait.classList.contains("is-ko")) return;
    const hitSheet = nextHitSheet();
    // En cadena: salta la guardia inicial para que el combo se sienta seguido.
    play("hit", hitSequence(hitSheet), { from: mode === "hit" ? 1 : 0 });
  });

  // K.O.: script.js añade .is-ko al llegar la vida a 0 y lo quita al terminar.
  new MutationObserver(() => {
    const ko = portrait.classList.contains("is-ko");
    if (!ready) return;
    if (ko && mode !== "defeat") play("defeat", DEFEAT);
    else if (!ko && mode === "defeat") play("rise", RISE);
  }).observe(portrait, { attributes: true, attributeFilter: ["class"] });

  /* ---------- Rendimiento y accesibilidad ---------- */
  document.addEventListener("visibilitychange", () => { last = 0; kick(); });
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(resize);
    ro.observe(portrait);
    if (caption) ro.observe(caption);
  } else window.addEventListener("resize", resize);

  const setLabel = () =>
    canvas.setAttribute(
      "aria-label",
      document.documentElement.lang === "en"
        ? "Animated pixel-art portrait of Pablo. Click it to hit him."
        : "Retrato animado en pixel art de Pablo. Haz clic para golpearlo.",
    );
  setLabel();
  new MutationObserver(setLabel).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();


/* INVESTIGACIÓN · PUESTO DE INSPECCIÓN (guiño a Paper, Please)
   Observa el DOM que genera renderDocuments() y le añade cartel de cabina,
   sellos APROBADO / DENEGADO, citaciones y el botón ¡Siguiente!. */
(() => {
  "use strict";

  const section = document.getElementById("documents");
  const grid = document.getElementById("documents-grid");
  const toolbar = document.getElementById("documents-toolbar");
  if (!section || !grid || !toolbar) return;

  const lang = () => (document.documentElement.lang === "en" ? "en" : "es");

  const COPY = {
    es: {
      sign: "DOCUMENTOS, POR FAVOR",
      sub: "Puesto de inspección · Investigación",
      date: "23.11.1982",
      day: "DÍA 1",
      reviewed: "REVISADOS",
      citations: "CITACIONES",
      ruleTag: "NORMA DEL DÍA",
      ruleText: (r) => `Sella <span class="pp-ok">APROBADO</span> si <strong>${r}</strong>; <span class="pp-no">DENEGADO</span> si no.`,
      ruleReminder: "NORMA",
      flag: "REVISAR",
      winTitle: "★ ¡JORNADA COMPLETADA! ★",
      winText: "Todos los expedientes sellados sin una sola citación. Buen trabajo, inspector. ¡Gloria a Pablousky!",
      warnTitle: "JORNADA TERMINADA CON CITACIONES",
      warnText: (n) => `Has revisado todos los expedientes, pero ${n === 1 ? "hay 1 sello incorrecto" : `hay ${n} sellos incorrectos`}. Revisa tus sellos y vuelve a sellar los que no cumplan la norma del día.`,
      next: "¡SIGUIENTE!",
      done: "FIN DE LA JORNADA · GLORIA A PABLOUSKY",
      stampLabel: "SELLAR EXPEDIENTE",
      ok: "APROBADO",
      no: "DENEGADO",
      markSub: "ADMISIÓN · 23.11.82",
      coins: "🛂 Jornada completada: +5 monedas",
    },
    en: {
      sign: "DOCUMENTS, PLEASE",
      sub: "Inspection booth · Research",
      date: "23.11.1982",
      day: "DAY 1",
      reviewed: "REVIEWED",
      citations: "CITATIONS",
      ruleTag: "RULE OF THE DAY",
      ruleText: (r) => `Stamp <span class="pp-ok">APPROVED</span> if <strong>${r}</strong>; <span class="pp-no">DENIED</span> if not.`,
      ruleReminder: "RULE",
      flag: "CHECK",
      winTitle: "★ SHIFT COMPLETE! ★",
      winText: "Every file stamped without a single citation. Great work, inspector. Glory to Pablousky!",
      warnTitle: "SHIFT ENDED WITH CITATIONS",
      warnText: (n) => `You have reviewed every file, but ${n === 1 ? "1 stamp is wrong" : `${n} stamps are wrong`}. Check your stamps and stamp again the files that do not meet the rule of the day.`,
      next: "NEXT!",
      done: "END OF SHIFT · GLORY TO PABLOUSKY",
      stampLabel: "STAMP FILE",
      ok: "APPROVED",
      no: "DENIED",
      markSub: "ADMISSIONS · 23.11.82",
      coins: "🛂 Shift complete: +5 coins",
    },
  };
  const t = () => COPY[lang()];

  const marks = new Map(); // índice de expediente -> { v, x, y, r, ok }
  const rand = (a, b) => a + Math.random() * (b - a);
  const total = () => parseInt(document.getElementById("documents-count")?.textContent, 10) || 7;

  /* Sonido breve de sello (solo tras un clic del usuario) */
  let audio = null;
  function thunk() {
    const vs = window.pmmSound?.enabled === false ? 0 : (window.pmmSound?.gainScale ?? 1);
    if (!(vs > 0)) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.12);
      gain.gain.setValueAtTime(0.16 * vs, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain).connect(audio.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      /* sin audio */
    }
  }

  /* Campanilla de ventanilla para ¡Siguiente! */
  function bell() {
    const vs = window.pmmSound?.enabled === false ? 0 : (window.pmmSound?.gainScale ?? 1);
    if (!(vs > 0)) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      const now = audio.currentTime;
      [[1318.5, 0.13], [1975.5, 0.07]].forEach(([freq, vol], i) => {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(vol * vs, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5 + i * 0.12);
        osc.connect(gain).connect(audio.destination);
        osc.start(now);
        osc.stop(now + 0.7);
      });
    } catch {
      /* sin audio */
    }
  }

  /* NORMA DEL DÍA: se elige al azar al cargar la página entre las normas que dejan
     al menos un expediente aprobado y otro denegado con los datos actuales. */
  const RULES = [
    { id: "pdf", field: "format", test: (d) => /pdf/i.test(d.format || ""),
      es: "el formato incluye PDF", en: "the format includes PDF" },
    { id: "nopdf", field: "format", test: (d) => !/pdf/i.test(d.format || ""),
      es: "el formato NO incluye PDF", en: "the format does NOT include PDF" },
    { id: "gif", field: "format", test: (d) => /gif/i.test(d.format || ""),
      es: "el formato incluye GIF", en: "the format includes GIF" },
    { id: "multi", field: "format", test: (d) => String(d.format || "").includes("/"),
      es: "combina dos formatos (el formato contiene «/»)", en: "combines two formats (the format contains “/”)" },
    { id: "single", field: "format", test: (d) => !String(d.format || "").includes("/"),
      es: "usa un único formato (el formato no contiene «/»)", en: "uses a single format (the format has no “/”)" },
    { id: "research", field: "category", test: (d) => d.category === "research",
      es: "su categoría es Experimentos", en: "its category is Experiments" },
    { id: "noresearch", field: "category", test: (d) => d.category !== "research",
      es: "su categoría NO es Experimentos", en: "its category is NOT Experiments" },
    { id: "design", field: "category", test: (d) => d.category === "gameplay" || d.category === "systems",
      es: "su categoría es Gameplay o Sistemas", en: "its category is Gameplay or Systems" },
    { id: "even", field: "code", test: (d, i) => (i + 1) % 2 === 0,
      es: "su código es PAR", en: "its code is EVEN" },
    { id: "odd", field: "code", test: (d, i) => (i + 1) % 2 === 1,
      es: "su código es IMPAR", en: "its code is ODD" },
  ];

  function pickRule() {
    const n = typeof documents !== "undefined" ? documents.length : 0;
    const usable = RULES.filter((r) => {
      const pass = documents.filter((d, i) => r.test(d, i)).length;
      return pass >= 1 && pass < n;
    });
    const pool = usable.length ? usable : RULES;
    let last = "";
    try { last = sessionStorage.getItem("pp-last-rule") || ""; } catch { /* sin almacenamiento */ }
    const fresh = pool.filter((r) => r.id !== last);
    const chosen = (fresh.length ? fresh : pool)[Math.floor(Math.random() * (fresh.length ? fresh.length : pool.length))];
    try { sessionStorage.setItem("pp-last-rule", chosen.id); } catch { /* sin almacenamiento */ }
    return chosen;
  }
  const rule = pickRule();
  const meets = (idx) => Boolean(documents[idx] && rule.test(documents[idx], idx));

  /* Cartel de la cabina */
  const booth = document.createElement("div");
  booth.className = "pp-booth";
  booth.setAttribute("role", "region");
  toolbar.insertAdjacentElement("beforebegin", booth);

  const EMBLEM = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M32 4 56 14v18c0 14-10 24-24 28C18 56 8 46 8 32V14z" fill="#b3261e" stroke="#14150f" stroke-width="3"/><path d="M32 4 56 14v18c0 14-10 24-24 28z" fill="#2f7d3a" opacity=".55"/><path d="m32 18 4.4 9 9.9 1.4-7.2 7 1.7 9.8L32 40.5l-8.8 4.7 1.7-9.8-7.2-7 9.9-1.4z" fill="#c9a84a" stroke="#14150f" stroke-width="2" stroke-linejoin="round"/></svg>`;

  function renderBooth() {
    const c = t();
    booth.setAttribute("aria-label", c.sign);
    booth.innerHTML =
      `<div class="pp-emblem">${EMBLEM}</div>` +
      `<div class="pp-sign"><b>${c.sign}</b><span>${c.sub}</span></div>` +
      `<div class="pp-stats" aria-live="polite">` +
        `<span>${c.date}</span><span>${c.day}</span>` +
        `<span>${c.reviewed} <b class="pp-rev">0/0</b></span>` +
        `<span class="pp-cit">${c.citations} <b class="pp-citn">0</b></span>` +
      `</div>` +
      `<div class="pp-rule" role="note">` +
        `<span class="pp-rule-tag">${c.ruleTag}</span>` +
        `<p class="pp-rule-text">${c.ruleText(rule[lang()])}</p>` +
      `</div>`;
    updateBooth();
  }

  let rewarded = false;
  function updateBooth() {
    const c = t();
    const done = marks.size;
    const cit = [...marks.values()].filter((m) => !m.ok).length;
    const tot = total();
    const rev = booth.querySelector(".pp-rev");
    const citn = booth.querySelector(".pp-citn");
    if (rev && rev.textContent !== `${done}/${tot}`) rev.textContent = `${done}/${tot}`;
    if (citn && citn.textContent !== String(cit)) citn.textContent = String(cit);
    const finished = done >= tot && tot > 0;
    booth.classList.toggle("is-done", finished);

    /* Mensaje de fin de jornada, justo encima del botón ¡Siguiente! */
    const note = grid.querySelector(".pp-nextbar .pp-done");
    if (note) {
      const state = !finished ? "" : cit === 0 ? "win" : "warn";
      const key = `${state}|${cit}|${lang()}`;
      if (note.dataset.key !== key) {
        note.dataset.key = key;
        note.className = "pp-done" + (state ? ` pp-done--${state}` : "");
        note.hidden = !state;
        note.innerHTML =
          state === "win" ? `<b>${c.winTitle}</b><span>${c.winText}</span>`
          : state === "warn" ? `<b>${c.warnTitle}</b><span>${c.warnText(cit)}</span>`
          : "";
      }
    }
    const signB = booth.querySelector(".pp-sign b");
    const want = finished ? c.done : c.sign;
    if (signB && signB.textContent !== want) signB.textContent = want;
    if (finished && !rewarded) {
      rewarded = true;
      window.pmmGame?.claim?.("pp_day", 5, c.coins);
    }
    if (finished && cit === 0) window.pmmGame?.unlock?.("inspector");
  }

  /* Expediente abierto: barra de sellos y marca */
  function currentIndex(paper) {
    const code = paper.querySelector(".dx-tab-code")?.textContent || "";
    const n = parseInt(code.replace(/\D/g, ""), 10);
    return Number.isFinite(n) ? n - 1 : -1;
  }

  function buildMark(m) {
    const c = t();
    const el = document.createElement("div");
    el.className = `pp-mark pp-mark--${m.v}`;
    el.dataset.v = m.v;
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--x", `${m.x}%`);
    el.style.setProperty("--y", `${m.y}%`);
    el.style.setProperty("--r", `${m.r}deg`);
    el.innerHTML = `<b>${m.v === "ok" ? c.ok : c.no}</b><small>${c.markSub}</small>`;
    return el;
  }

  function enhanceSheet() {
    const paper = grid.querySelector("#dx-sheet .dx-paper");
    if (!paper) return;
    const idx = currentIndex(paper);
    if (idx < 0) return;
    const c = t();

    /* ¡Siguiente!: justo debajo del documento que está abierto */
    const host = paper.parentElement;
    let nextbar = host.querySelector(".pp-nextbar");
    if (!nextbar) {
      nextbar = document.createElement("div");
      nextbar.className = "pp-nextbar";
      nextbar.innerHTML = `<p class="pp-done" role="status" hidden></p><button type="button" class="pp-next" data-pp-next></button>`;
      paper.insertAdjacentElement("afterend", nextbar);
    }
    const nextBtn = nextbar.querySelector(".pp-next");
    if (nextBtn.textContent !== c.next) nextBtn.textContent = c.next;

    if (!paper.querySelector(".pp-stampbar")) {
      const bar = document.createElement("div");
      bar.className = "pp-stampbar";
      bar.innerHTML =
        `<p class="pp-stampbar-rule"><b>${c.ruleReminder}:</b> ${c.ruleText(rule[lang()])}</p>` +
        `<span class="pp-stampbar-label">${c.stampLabel}</span>` +
        `<button type="button" class="pp-stamp-btn" data-v="ok">${c.ok}</button>` +
        `<button type="button" class="pp-stamp-btn" data-v="no">${c.no}</button>`;
      paper.appendChild(bar);
    }

    const m = marks.get(idx);
    const existing = paper.querySelector(".pp-mark");
    if (!m) {
      existing?.remove();
      return;
    }
    if (!existing || existing.dataset.v !== m.v) {
      existing?.remove();
      paper.appendChild(buildMark(m));
    }
  }

  function tagItems() {
    const c = t();
    /* Con todos los expedientes sellados, se marca en el índice cuáles tienen el sello erróneo */
    const finished = marks.size >= total() && total() > 0;
    grid.querySelectorAll(".dx-item").forEach((item) => {
      const idx = Number(item.dataset.dxIndex);
      const m = marks.get(idx);
      const mark = item.querySelector(".dx-item-mark");
      const want = m ? m.v : "";
      if ((item.dataset.pp || "") !== want) {
        if (want) item.dataset.pp = want;
        else delete item.dataset.pp;
      }
      if (mark) {
        const sym = m ? (m.v === "ok" ? "✔" : "✖") : "▶";
        if (mark.textContent !== sym) mark.textContent = sym;
      }

      const wrong = Boolean(finished && m && !m.ok);
      let flag = item.querySelector(".pp-flag");
      if (wrong) {
        if (!flag) {
          flag = document.createElement("span");
          flag.className = "pp-flag";
          item.appendChild(flag);
        }
        if (flag.textContent !== c.flag) flag.textContent = c.flag;
        if (item.dataset.ppWrong !== "1") item.dataset.ppWrong = "1";
      } else {
        flag?.remove();
        if (item.dataset.ppWrong) delete item.dataset.ppWrong;
      }
    });
  }

  let queued = false;
  function refresh() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      enhanceSheet();
      tagItems();
      updateBooth();
    });
  }

  /* Sellar */
  grid.addEventListener("click", (event) => {
    const btn = event.target.closest(".pp-stamp-btn");
    if (!btn) return;
    const paper = btn.closest(".dx-paper");
    if (!paper) return;
    const idx = currentIndex(paper);
    if (idx < 0) return;
    const v = btn.dataset.v;
    marks.set(idx, {
      v,
      x: rand(6, 34),
      y: rand(32, 58),
      r: rand(-14, 12).toFixed(1),
      ok: (v === "ok") === meets(idx),
    });
    paper.querySelector(".pp-mark")?.remove();
    enhanceSheet();
    paper.querySelector(".pp-mark")?.classList.add("is-fresh");
    paper.classList.remove("pp-shake");
    void paper.offsetWidth;
    paper.classList.add("pp-shake");
    setTimeout(() => paper.classList.remove("pp-shake"), 240);
    thunk();
    tagItems();
    updateBooth();
  });

  /* ¡Siguiente! (el botón vive debajo del documento abierto) */
  grid.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-pp-next]");
    if (!btn) return;
    bell();
    const hadFocus = document.activeElement === btn;
    const items = [...grid.querySelectorAll(".dx-item")];
    if (items.length) {
      const current = items.findIndex((i) => i.getAttribute("aria-selected") === "true");
      const ordered = [...items.slice(current + 1), ...items.slice(0, current + 1)];
      const target = ordered.find((i) => !i.dataset.pp) || ordered[0];
      if (target && target !== items[current]) {
        target.click();
        enhanceSheet(); /* el documento se repinta: reponemos el botón */
        updateBooth();
      }
    }
    /* El botón nuevo es otro elemento: la campanada se anima sobre él */
    const fresh = grid.querySelector("[data-pp-next]") || btn;
    fresh.classList.remove("is-ringing");
    void fresh.offsetWidth;
    fresh.classList.add("is-ringing");
    if (hadFocus) fresh.focus({ preventScroll: true });
  });

  /* Observadores */
  new MutationObserver(refresh).observe(grid, { childList: true, subtree: true });

  new MutationObserver(() => {
    renderBooth();
    grid.querySelectorAll(".pp-stampbar, .pp-mark, .pp-nextbar").forEach((n) => n.remove());
    refresh();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  renderBooth();
  refresh();
})();


/* IDIOMA · desplegable con banderas (la lógica de cambio de idioma sigue en la sección 23) */
(() => {
  "use strict";
  const box = document.querySelector(".lang-dropdown");
  if (!box) return;
  const cur = box.querySelector(".lang-current");
  const menu = box.querySelector(".lang-menu");
  const flag = cur.querySelector(".lang-flag");
  const NAMES = { es: "Español", en: "English" };

  const setOpen = (open, focusBack) => {
    menu.hidden = !open;
    cur.setAttribute("aria-expanded", String(open));
    if (open) (menu.querySelector(".is-active") || menu.querySelector("button"))?.focus();
    else if (focusBack) cur.focus();
  };
  const sync = (code) => {
    flag.className = "lang-flag lang-flag--" + code;
    cur.setAttribute("aria-label", (code === "en" ? "Language: " : "Idioma: ") + NAMES[code]);
    menu.querySelectorAll("[data-language]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.language === code)));
  };

  cur.addEventListener("click", () => setOpen(menu.hidden));
  menu.addEventListener("click", (e) => {
    const b = e.target.closest("[data-language]");
    if (!b) return;
    sync(b.dataset.language);
    setOpen(false, true);
  });
  menu.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const items = [...menu.querySelectorAll("button")];
    const i = items.indexOf(document.activeElement);
    e.preventDefault();
    items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
  });
  document.addEventListener("click", (e) => { if (!menu.hidden && !box.contains(e.target)) setOpen(false); });
  /* En captura para que Escape no dispare además la salida de la ficha de proyecto */
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || menu.hidden) return;
    e.preventDefault();
    e.stopPropagation();
    setOpen(false, true);
  }, true);
  sync(document.documentElement.lang === "en" ? "en" : "es");
})();

/* AJUSTES · botón de la cabecera: modo sin distracciones, volumen y silencio.
   El modo sin distracciones lo sigue gestionando su propio bloque (#calm-toggle);
   aquí solo se abre el panel y se conecta el audio con pmmSound. */
(() => {
  "use strict";
  const box = document.getElementById("settings-menu");
  if (!box) return;
  const btn = document.getElementById("settings-toggle");
  const panel = document.getElementById("settings-panel");
  const mute = document.getElementById("settings-mute");
  const slider = document.getElementById("settings-volume");
  const out = document.getElementById("settings-volume-out");
  if (!btn || !panel || !mute || !slider || !out) return;

  const COPY = {
    es: { settings: "Ajustes", sound: "Sonido", volume: "Volumen", mute: "Silenciar", unmute: "Activar sonido", accessibility: "Accesibilidad", reduceMotion: "Reducir movimiento", highContrast: "Alto contraste", crtEffect: "Efecto CRT", resetProgress: "Restablecer progreso" },
    en: { settings: "Settings", sound: "Sound", volume: "Volume", mute: "Mute", unmute: "Unmute", accessibility: "Accessibility", reduceMotion: "Reduce motion", highContrast: "High contrast", crtEffect: "CRT effect", resetProgress: "Reset progress" },
  };
  const html = document.documentElement;
  const copy = () => COPY[html.lang === "en" ? "en" : "es"];

  const setOpen = (open, focusBack) => {
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    if (open) (panel.querySelector("#calm-toggle") || mute).focus();
    else if (focusBack) btn.focus();
  };

  const render = () => {
    const c = copy();
    const sound = window.pmmSound;
    const muted = sound ? !sound.enabled : false;
    const pct = Math.round((sound ? sound.volume : 0.5) * 100);
    slider.value = String(pct);
    slider.style.setProperty("--fill", pct + "%");
    slider.setAttribute("aria-valuetext", pct + "%");
    out.textContent = pct + "%";
    mute.setAttribute("aria-pressed", String(muted));
    mute.setAttribute("aria-label", muted ? c.unmute : c.mute);
    mute.title = muted ? c.unmute : c.mute;
    slider.setAttribute("aria-label", c.volume);
    btn.setAttribute("aria-label", c.settings);
    btn.title = c.settings;
    panel.setAttribute("aria-label", c.settings);
    panel.classList.toggle("is-muted", muted);
    panel.querySelectorAll("[data-set]").forEach((el) => { el.textContent = c[el.dataset.set] || el.textContent; });
  };

  btn.addEventListener("click", () => setOpen(panel.hidden));

  const resetButton = panel.querySelector("#settings-reset-progress");
  resetButton?.addEventListener("click", () => {
    const resetProgress = window.pmmGame?.resetProgress || window.pmmResetProgress;
    if (typeof resetProgress === "function") resetProgress();
  });

  mute.addEventListener("click", () => {
    const sound = window.pmmSound;
    if (!sound) return;
    sound.setEnabled(!sound.enabled);
    // Si estaba en 0 %, al activar el sonido se recupera un volumen audible.
    if (sound.enabled && sound.volume === 0) sound.setVolume(0.5);
    render();
    if (sound.enabled) sound.play("select");
  });

  slider.addEventListener("input", () => {
    const sound = window.pmmSound;
    if (!sound) return;
    const value = Number(slider.value) / 100;
    sound.setVolume(value);
    if (value > 0 && !sound.enabled) sound.setEnabled(true); // mover el volumen reactiva el sonido
    render();
  });
  slider.addEventListener("change", () => window.pmmSound?.play("select"));

  document.addEventListener("click", (e) => { if (!panel.hidden && !box.contains(e.target)) setOpen(false); });
  /* En captura para que Escape no dispare además la salida de la ficha de proyecto */
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || panel.hidden) return;
    e.preventDefault();
    e.stopPropagation();
    setOpen(false, true);
  }, true);

  new MutationObserver(render).observe(html, { attributes: true, attributeFilter: ["lang"] });
  render();
})();

/* NAVEGACIÓN · transición estilo RPG/Pokémon (3 variantes que rotan en cada clic)
   Solo en el índice: en las fichas los enlaces cargan index.html, así que navegan normal. */
(() => {
  "use strict";
  if (document.body.dataset.page === "project") return;

  const FX = ["bars", "iris", "pixels"];
  const COVER = 330, HOLD = 170, REVEAL = 330;
  let step = 0, busy = false, root = null, kicker = null, nameEl = null;

  function build() {
    root = document.createElement("div");
    root.className = "rpg-trans";
    root.setAttribute("aria-hidden", "true");
    let bars = "", cells = "";
    for (let i = 0; i < 8; i++) bars += `<i style="--i:${i}"></i>`;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) cells += `<i style="--d:${(r + c) * 9}ms"></i>`;
    root.innerHTML =
      `<div class="rpg-fx rpg-bars">${bars}</div>` +
      `<div class="rpg-fx rpg-iris"><i></i></div>` +
      `<div class="rpg-fx rpg-pixels">${cells}</div>` +
      `<div class="rpg-label"><span class="rpg-kicker"></span><b class="rpg-name"></b></div>`;
    document.body.appendChild(root);
    kicker = root.querySelector(".rpg-kicker");
    nameEl = root.querySelector(".rpg-name");
  }

  function jump(link, target) {
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto"; /* salto instantáneo aunque el CSS tenga scroll suave */
    target.scrollIntoView({ block: "start" });
    html.style.scrollBehavior = prev;
    const href = link.getAttribute("href");
    document.querySelectorAll('.main-nav a[href^="#"]').forEach((l) => {
      const on = l.getAttribute("href") === href;
      l.classList.toggle("is-active", on);
      if (on) l.setAttribute("aria-current", "location"); else l.removeAttribute("aria-current");
    });
  }

  function go(link, target) {
    busy = true;
    if (!root) build();
    const en = document.documentElement.lang === "en";
    kicker.textContent = en ? "NEW AREA" : "NUEVA ZONA";
    nameEl.textContent = link.textContent.replace(/[↗→▸]/g, "").replace(/\s+/g, " ").trim();
    root.dataset.fx = FX[step++ % FX.length];

    /* cierra el menú móvil / jerarquía */
    document.querySelector(".main-nav")?.classList.remove("is-open");
    document.querySelector(".mobile-toggle")?.setAttribute("aria-expanded", "false");

    root.classList.remove("is-out", "is-label");
    root.classList.add("is-active");
    void root.offsetWidth;
    root.classList.add("is-in");

    setTimeout(() => { jump(link, target); root.classList.add("is-label"); }, COVER);
    setTimeout(() => {
      root.classList.remove("is-label", "is-in");
      root.classList.add("is-out");
    }, COVER + HOLD);
    setTimeout(() => {
      root.classList.remove("is-active", "is-out");
      busy = false;
    }, COVER + HOLD + REVEAL + 40);
  }

  /* En captura: sustituye al scroll directo de los manejadores anteriores */
  document.addEventListener("click", (e) => {
    const link = e.target.closest('.main-nav a[href^="#"], .ed-hierarchy a[href^="#"]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    if (document.documentElement.classList.contains("modo-calma")) {
      // modo-calma: sin transición de pantalla; desplazamiento directo
      document.querySelector(".main-nav")?.classList.remove("is-open");
      document.querySelector(".mobile-toggle")?.setAttribute("aria-expanded", "false");
      const calmQuiet = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: calmQuiet ? "auto" : "smooth", block: "start" });
      const href = link.getAttribute("href");
      document.querySelectorAll('.main-nav a[href^="#"]').forEach((l) => {
        const on = l.getAttribute("href") === href;
        l.classList.toggle("is-active", on);
        if (on) l.setAttribute("aria-current", "location"); else l.removeAttribute("aria-current");
      });
      return;
    }
    if (!busy) go(link, target);
  }, true);
})();

/* =====================================================================
   unify.js · BARRAS DE NIVEL
   - Inserta una barra de nivel antes de cada sección (mismo componente),
     con una franja que representa la estética de esa sección.
   - Actualiza el color del "mundo" actual según el scroll.
   Los colores viven en la capa unify (--w-*); aquí solo se referencian.
   ===================================================================== */
(() => {
  "use strict";
  if (document.body.dataset.page === "project") return;
  const main = document.querySelector("main");
  if (!main) return;

  /* Orden real de la página (el mismo que el menú). */
  const WORLDS = [
    { id: "projects",   name: { es: "Proyectos",       en: "Projects" },    cart: { es: "Sala retro",            en: "Retro arcade" } },
    { id: "about",      name: { es: "Sobre mí",        en: "About me" },    cart: { es: "Arcade de lucha",       en: "Fighting arcade" } },
    { id: "experience", name: { es: "Experiencia",     en: "Experience" },  cart: { es: "Mundo 1-1",             en: "World 1-1" } },
    { id: "skills",     name: { es: "Habilidades",     en: "Skills" },      cart: { es: "Santuario",             en: "Shrine" } },
    { id: "process",    name: { es: "Proceso",         en: "Process" },     cart: { es: "Cámara de pruebas",     en: "Test chamber" } },
    { id: "documents",  name: { es: "Investigación",   en: "Research" },    cart: { es: "Ventanilla de admisión", en: "Admissions booth" } },
    { id: "awards",     name: { es: "Reconocimientos", en: "Recognition" }, cart: { es: "Bloques que caen",      en: "Falling blocks" } },
    { id: "contact",    name: { es: "Contacto",        en: "Contact" },     cart: { es: "Hoguera",               en: "Bonfire" } },
  ];
  const HERO = { id: "hero", name: { es: "Inicio", en: "Start" } };
  const TX = {
    es: { level: "Nivel", cart: "Cartucho" },
    en: { level: "Level", cart: "Cartridge" },
  };

  const lang = () => (document.documentElement.lang === "en" ? "en" : "es");
  const pad = (n) => String(n).padStart(2, "0");

  /* ---------- Barras de nivel ---------- */
  const bars = [];
  WORLDS.forEach((world, index) => {
    const section = document.getElementById(world.id);
    if (!section || !section.parentNode) return;

    const prev = index === 0 ? HERO.id : WORLDS[index - 1].id;
    const bar = document.createElement("div");
    bar.className = "uw-bar";
    bar.setAttribute("aria-hidden", "true");
    bar.dataset.world = world.id;
    bar.style.setProperty("--from", `var(--w-${prev})`);
    bar.style.setProperty("--to", `var(--w-${world.id})`);

    const pips = WORLDS.map((_, j) => `<i class="${j < index ? "is-done" : j === index ? "is-now" : ""}"></i>`).join("");
    bar.innerHTML =
      '<div class="uw-bar-in">' +
        '<span class="uw-chip"></span>' +
        '<b class="uw-name"></b>' +
        '<span class="uw-cart"></span>' +
        `<span class="uw-pips">${pips}</span>` +
      "</div>" +
      '<div class="uw-art"></div>';

    section.parentNode.insertBefore(bar, section);
    bars.push({ bar, world, index, section });
  });

  /* Zonas que se vigilan: portada + cada sección (empieza en su barra) */
  const tracked = [];
  const hero = document.querySelector(".hero-section");
  if (hero) tracked.push({ id: HERO.id, start: hero });
  bars.forEach(({ bar, world }) => tracked.push({ id: world.id, start: bar }));

  let current = "";

  function paintBars() {
    const t = TX[lang()];
    bars.forEach(({ bar, world, index }) => {
      bar.querySelector(".uw-chip").textContent = `${t.level} ${pad(index + 1)}`;
      bar.querySelector(".uw-name").textContent = world.name[lang()];
      bar.querySelector(".uw-cart").textContent = `${t.cart} · ${world.cart[lang()]}`;
    });
  }

  function update() {
    if (!tracked.length) return;
    const line = window.innerHeight * 0.4;
    let active = tracked[0];
    for (const entry of tracked) {
      if (entry.start.getBoundingClientRect().top <= line) active = entry;
    }
    if (active.id === current) return;
    current = active.id;
    document.documentElement.dataset.world = current;
  }

  let ticking = false;
  const schedule = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      update();
    });
  };

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  new MutationObserver(paintBars).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  paintBars();
  update();
})();

/* =====================================================================
   separadores.js · integrado en script.js
   Separador de Experiencia: ladrillos destruibles y reaparición.
   ===================================================================== */
(() => {
  "use strict";
  if (document.body.dataset.page === "project") return;

  const art = document.querySelector('.uw-bar[data-world="experience"] .uw-art');
  if (!art) return;

  const SIZE = 30;
  const RESPAWN_MS = 8000;
  const BRICK_GOAL = 25; /* debe coincidir con BRICK_GOAL del bloque de trofeos */
  function countBrick() {
    const G = window.pmmGame;
    if (!G) return;
    const n = (G.store.get("bricks_broken", 0) || 0) + 1;
    G.store.set("bricks_broken", n);
    if (n >= BRICK_GOAL) {
      G.claim("bricks", 5, G.t("🧱 Ladrillos rotos: +5 monedas", "🧱 Bricks smashed: +5 coins"));
      G.unlock("bricks");
    }
  }
  const reduce = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  function fill() {
    const width = art.getBoundingClientRect().width || window.innerWidth;
    const count = Math.ceil(width / SIZE) + 1;
    art.replaceChildren();
    for (let i = 0; i < count; i++) {
      const brick = document.createElement("span");
      brick.className = "uw-brick";
      art.appendChild(brick);
    }
  }

  function breakBrick(brick) {
    if (!brick || brick.classList.contains("is-broken")) return;
    brick.classList.add("is-broken");
    brick.classList.remove("is-back");
    countBrick();

    if (!reduce()) {
      [[-14, -26, -120], [14, -34, 140], [-8, -16, -60], [8, -20, 90]].forEach(([dx, up, r], i) => {
        const frag = document.createElement("i");
        frag.className = "uw-frag";
        frag.style.setProperty("--dx", `${dx + (i % 2 ? 6 : -6)}px`);
        frag.style.setProperty("--up", `${up}px`);
        frag.style.setProperty("--r", `${r}deg`);
        frag.style.left = i < 2 ? "3px" : "17px";
        frag.style.top = i % 2 ? "17px" : "3px";
        brick.appendChild(frag);
        setTimeout(() => frag.remove(), 800);
      });
    }

    setTimeout(() => {
      brick.classList.remove("is-broken");
      brick.classList.add("is-back");
      setTimeout(() => brick.classList.remove("is-back"), 400);
    }, RESPAWN_MS);
  }

  art.addEventListener("pointerdown", (event) => {
    const brick = event.target.closest(".uw-brick");
    if (brick) breakBrick(brick);
  });

  /* Arrastrar con el botón o el dedo pulsado rompe varios seguidos */
  art.addEventListener("pointermove", (event) => {
    if (!event.buttons) return;
    const el = document.elementFromPoint(event.clientX, event.clientY);
    const brick = el && el.closest ? el.closest(".uw-brick") : null;
    if (brick && art.contains(brick)) breakBrick(brick);
  });

  let lastWidth = 0;
  const refill = () => {
    const w = Math.round(art.getBoundingClientRect().width);
    if (w === lastWidth) return;
    lastWidth = w;
    fill();
  };
  window.addEventListener("resize", refill, { passive: true });
  window.addEventListener("load", refill);
  refill();
})();

/* ============================================================================
   RETRATO · FOTO REAL  (selector de personaje: pixel art <-> foto)
   - Busca la foto en Imagenes/ (foto-pablo.jpg / .jpeg / .webp / .png; también
     acepta retrato.jpg / .webp / .png). Si no existe, el botón no se muestra.
   - En modo foto se oculta el sprite y los clics en el retrato no golpean.
   - Al recargar la página siempre vuelve a pixel art (no se guarda la elección).
   ============================================================================ */
(() => {
  "use strict";

  const portrait = document.getElementById("cs-portrait");
  const photo = portrait?.querySelector(".cs-photo");
  const buttons = portrait ? [...portrait.querySelectorAll(".cs-photo-toggle")] : [];
  const photoButton = portrait?.querySelector('[data-photo-mode="photo"]');
  const gameButton = portrait?.querySelector('[data-photo-mode="game"]');
  if (!portrait || !photo || !photoButton || !gameButton) return;

  const CANDIDATES = ["Imagenes/foto-pablo.jpeg"];

  const isEn = () => document.documentElement.lang === "en";
  const LABELS = {
    es: { toPhoto: "Ver foto real", toPixel: "Volver al juego", alt: "Fotografía personal" },
    en: { toPhoto: "Show real photo", toPixel: "Return to game", alt: "Personal photograph" },
  };

  let found = false;
  let swapTimer = 0;

  // La foto vive en un hueco propio: debajo del botón/rótulos y encima de la placa del nombre.
  const caption = portrait.querySelector(".cs-id");
  function layout() {
    if (!portrait.getBoundingClientRect().height) return;
    const controls = portrait.querySelector(".cs-photo-controls");
    const top = (controls?.offsetTop || 64) + (controls?.offsetHeight || 28) + 12;
    const bottom = (caption ? caption.getBoundingClientRect().height : 0) + 12;
    portrait.style.setProperty("--photo-top", `${Math.round(top)}px`);
    portrait.style.setProperty("--photo-bottom", `${Math.round(bottom)}px`);
  }

  function paint() {
    const on = portrait.classList.contains("is-photo");
    const copy = LABELS[isEn() ? "en" : "es"];
    const photoText = photoButton.querySelector(".cs-photo-toggle-text");
    const gameText = gameButton.querySelector(".cs-photo-toggle-text");
    if (photoText) photoText.textContent = copy.toPhoto;
    if (gameText) gameText.textContent = copy.toPixel;
    photoButton.hidden = on;
    gameButton.hidden = !on;
    buttons.forEach((item) => item.setAttribute("aria-pressed", String(item === gameButton && on)));
    photoButton.setAttribute("aria-label", isEn() ? "Show real photo" : "Mostrar foto real");
    gameButton.setAttribute("aria-label", isEn() ? "Return to the punch game" : "Volver al juego de golpes");
    photo.alt = copy.alt;
    photo.hidden = !on;
    layout();
  }

  function setMode(on, { save = true, animate = true } = {}) {
    if (on && !found) return;
    portrait.classList.toggle("is-photo", on);
    if (animate) {
      portrait.classList.remove("is-swapping");
      void portrait.offsetWidth;
      portrait.classList.add("is-swapping");
      clearTimeout(swapTimer);
      swapTimer = setTimeout(() => portrait.classList.remove("is-swapping"), 520);
    }
    paint();
  }

  buttons.forEach((button) => button.addEventListener("click", (event) => {
    event.stopPropagation(); // no cuenta como golpe al personaje
    if (portrait.classList.contains("is-ko")) return;
    setMode(button.dataset.photoMode === "photo");
  }));

  // En modo foto, el retrato no recibe golpes (frena el clic antes de los manejadores del documento).
  portrait.addEventListener("click", (event) => {
    if (portrait.classList.contains("is-photo")) event.stopPropagation();
  });

  new MutationObserver(paint).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(layout);
    ro.observe(portrait);
    if (caption) ro.observe(caption);
  } else {
    window.addEventListener("resize", layout);
  }
  if (document.fonts?.ready) document.fonts.ready.then(layout);

  // La ruta es fija: el botón no depende de una precarga que pueda fallar
  // antes de que el navegador haya montado la sección.
  found = true;
  photo.src = CANDIDATES[0];
  photoButton.hidden = false;
  gameButton.hidden = true;
  paint(); // siempre arranca en el juego de golpes

  paint();
})();

/* ==========================================================================
   HABILIDADES · COMPONENTE INTEGRADO
   La lógica vive en main.js para evitar una dependencia JavaScript separada.
   ========================================================================== */
/* ==========================================================================
   HABILIDADES · versión simple y visual (prefijo sx2-)
   Se carga DESPUÉS de main.js y sustituye a window.renderSkills.
   Estructura: 4 áreas (tarjetas con imagen) → lista de habilidades → ficha.
   Extras: misión secundaria aleatoria y tiradas con crítico natural.
   ========================================================================== */
(() => {
  "use strict";

  const IMG = "Imagenes/Habilidades/Aplicaciones/";
  const COVER = "Imagenes/Habilidades/";

  const UI = {
    es: {
      steps: ["Elige una clase", "Escoge una habilidad", "Lee su ficha"],
      cls: "Clase", lvl: "Nv", mod: "mod", roll: "Tirar d20", rollTip: "Prueba de habilidad: d20 + modificador", crit: "¡Crítico!", fumble: "Pifia",
      tabs: "Áreas de habilidades",
      main: "Clase principal",
      skills: "habilidades",
      avg: "Nivel medio",
      pick: "Habilidades de esta clase",
      levelsHint: "El modificador y las gemas indican el nivel, de 1 a 5.",
      what: "Qué es",
      how: "Cómo la aplico",
      toolsUsed: "Herramientas que uso",
      noTools: "No necesita una herramienta fija: es criterio y conocimiento.",
      tools: "Inventario de esta clase",
      toolsHint: "Pulsa un objeto para ver qué habilidades lo usan.",
      showing: "Mostrando habilidades con",
      clear: "Quitar filtro",
      uses: (n) => (n === 1 ? "1 habilidad" : `${n} habilidades`),
      levels: ["", "Aprendiz", "Básico", "Competente", "Avanzado", "Experto"],
      questBtn: "Misión secundaria", questAgain: "Otra misión", questLabel: "Misión secundaria",
      questIntro: "¿Aburrido? Te asigno una habilidad al azar y un reto tonto de una línea.",
      questYour: "Tu misión: ",
      verdicts: {
        low: ["Lo has intentado con mucho estilo.", "El dado dice «casi». El dado miente poco.", "Eso se arregla con otra iteración y un café."],
        mid: ["Resultado sólido: nada épico, nada roto.", "Aprobado con la cabeza bien alta.", "Funciona. Y funcionar ya es bastante."],
        high: ["Ejecución limpia. Se oyen aplausos lejanos.", "Eso sí que es oficio.", "El equipo te mira con respeto sospechoso."],
        fumble: [
          "Tu prototipo se desmonta en directo mientras alguien grita «¿quién ha tocado el build?».",
          "Borras la carpeta equivocada y el silencio dura exactamente tres segundos.",
          "El playtest termina cuando el tester pregunta «¿esto es el menú o el juego?».",
        ],
        crit: [
          "Un coro de checkpoints canta a tu paso y el café se rellena solo.",
          "Todo compila a la primera. Sospechoso, pero glorioso.",
          "El jugador sonríe sin saber por qué. Eso es game feel.",
        ],
        titles: ["Archimago del Pixel", "Leyenda del Playtest", "Señor de las Mecánicas", "Maestro del Game Feel"],
      },
    },
    en: {
      steps: ["Pick a class", "Choose a skill", "Read its sheet"],
      cls: "Class", lvl: "Lv", mod: "mod", roll: "Roll d20", rollTip: "Skill check: d20 + modifier", crit: "Critical!", fumble: "Fumble",
      tabs: "Skill areas",
      main: "Main class",
      skills: "skills",
      avg: "Average level",
      pick: "Skills in this class",
      levelsHint: "The modifier and gems show the level, from 1 to 5.",
      what: "What it is",
      how: "How I apply it",
      toolsUsed: "Tools I use",
      noTools: "No fixed tool needed: it is judgement and knowledge.",
      tools: "Inventory of this class",
      toolsHint: "Press an item to see which skills use it.",
      showing: "Showing skills that use",
      clear: "Clear filter",
      uses: (n) => (n === 1 ? "1 skill" : `${n} skills`),
      levels: ["", "Apprentice", "Basic", "Proficient", "Advanced", "Expert"],
      questBtn: "Side quest", questAgain: "Another quest", questLabel: "Side quest",
      questIntro: "Bored? I'll assign a random skill and a silly one-line challenge.",
      questYour: "Your quest: ",
      verdicts: {
        low: ["You tried it with great style.", "The die says “almost”. The die rarely lies.", "Nothing another iteration and a coffee can't fix."],
        mid: ["Solid result: nothing epic, nothing broken.", "Passed with your head held high.", "It works. And working is already plenty."],
        high: ["Clean execution. Distant applause is heard.", "That is what craft looks like.", "The team looks at you with suspicious respect."],
        fumble: [
          "Your prototype falls apart live while someone shouts “who touched the build?”.",
          "You delete the wrong folder and the silence lasts exactly three seconds.",
          "The playtest ends when the tester asks “is this the menu or the game?”.",
        ],
        crit: [
          "A choir of checkpoints sings as you pass and your coffee refills itself.",
          "Everything compiles first try. Suspicious, but glorious.",
          "The player smiles without knowing why. That is game feel.",
        ],
        titles: ["Pixel Archmage", "Playtest Legend", "Lord of Mechanics", "Game Feel Master"],
      },
    },
  };

  const ICON = {
    design: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3 3 8l9 5 9-5-9-5z"/><path d="m3 13 9 5 9-5"/><path d="m3 17.5 9 5 9-5" opacity=".55"/></svg>',
    ai: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 16.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
    code: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="m14 4-4 16"/></svg>',
    art: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3a9 9 0 1 0 0 18c1.6 0 2.2-1.1 1.7-2.2-.5-1.1.1-2.6 1.6-2.6H17a4 4 0 0 0 4-4c0-5-4-9.2-9-9.2z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/></svg>',
  };

  const D20 = '<svg class="sx2-d20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5 20.5 7.5v9L12 21.5 3.5 16.5v-9z"/><path d="M12 2.5 7.8 14.2h8.4zM3.5 7.5l4.3 6.7M20.5 7.5l-4.3 6.7M7.8 14.2 12 21.5l4.2-7.3"/></svg>';

  /* n: nombre · l: nivel 1-5 · d: qué es · h: cómo la aplico · t: herramientas · q: misión tonta */
  const AREAS = [
    {
      id: "design", color: "#e3b95c", main: true, icon: ICON.design,
      cover: COVER + "Diseño de videojuegos.gif",
      name: ["Diseño y prototipado", "Design and prototyping"],
      text: [
        "Mi base. Pienso las reglas como el idioma del juego: claras, pero con espacio para que el jugador las interprete y se sorprenda.",
        "My foundation. I see rules as the language of a game: clear, yet leaving room for the player to interpret them and be surprised.",
      ],
      skills: [
        { n: ["Diseño de narrativa", "Narrative design"], l: 5,
          d: ["Crear y estructurar historia, personajes, universo y diálogos, integrándolos con las mecánicas y la experiencia del jugador.", "Creating and structuring story, characters, world and dialogue, woven into the mechanics and the player experience."],
          h: ["Parto de la mecánica central y construyo la historia alrededor para que ambas se refuercen, no que compitan.", "I start from the core mechanic and build the story around it so both reinforce each other instead of competing."],
          t: ["Notion", "Miro"],
          q: ["Cuenta tu desayuno con tres giros de guion y un villano: la tostadora.", "Tell the story of your breakfast with three plot twists and a villain: the toaster."] },
        { n: ["Level design", "Level design"], l: 5,
          d: ["Diseñar espacios jugables, recorridos, retos, objetivos y ritmo para una experiencia equilibrada y atractiva.", "Designing playable spaces, routes, challenges, goals and pacing for a balanced, engaging experience."],
          h: ["Esbozo el recorrido, marco los picos de dificultad y de calma, y lo pruebo en graybox antes de pulir.", "I sketch the route, mark the peaks of challenge and calm, and test it in graybox before polishing."],
          t: ["Unity", "Unreal", "Miro"],
          q: ["Diseña el camino de tu cama al baño de madrugada, con jefe final: el escalón suelto.", "Design the route from bed to bathroom at night, with a final boss: the loose step."] },
        { n: ["Diseño de sistemas", "Systems design"], l: 5,
          d: ["Definir reglas, mecánicas, progresión, recursos y las relaciones entre los sistemas que forman el juego.", "Defining rules, mechanics, progression, resources and how the systems of a game relate to each other."],
          h: ["Modelo los bucles de juego, equilibro números en hojas y valido con prototipos jugables.", "I model the game loops, balance numbers in sheets and validate with playable prototypes."],
          t: ["Notion", "Miro", "Construct"],
          q: ["Convierte tu semana en un bucle de juego con XP por fregar los platos.", "Turn your week into a game loop with XP for doing the dishes."] },
        { n: ["UX/UI", "UX/UI"], l: 5,
          d: ["Diseñar y optimizar la experiencia de usuario para que interfaces, sistemas y mecánicas sean claros, intuitivos y accesibles.", "Designing and optimizing the user experience so interfaces, systems and mechanics are clear, intuitive and accessible."],
          h: ["Hago wireframes y prototipos navegables, los pruebo con personas reales y simplifico lo que genera dudas.", "I build wireframes and clickable prototypes, test them with real people and simplify whatever causes doubt."],
          t: ["Figma", "Miro"],
          q: ["Rediseña el botón de posponer alarma para que sea imposible pulsarlo «sin querer».", "Redesign the snooze button so it can't be pressed “by accident”."] },
        { n: ["Prototipado y testeo", "Prototyping and testing"], l: 5,
          d: ["Crear prototipos para validar mecánicas, sistemas e ideas, detectar problemas e iterar antes de la implementación final.", "Building prototypes to validate mechanics, systems and ideas, spot problems and iterate before final implementation."],
          h: ["Prototipo lo mínimo para responder una pregunta concreta, observo cómo se juega y ajusto en ciclos cortos.", "I prototype the minimum needed to answer one specific question, watch how it is played and adjust in short cycles."],
          t: ["Unity", "Unreal", "Construct", "Figma"],
          q: ["Monta una mecánica con tres objetos de tu mesa y pruébala con alguien que no sepa nada.", "Build a mechanic with three objects on your desk and test it on someone who knows nothing."] },
        { n: ["Documentación", "Documentation"], l: 4,
          d: ["Estructurar y mantener la documentación del proyecto: mecánicas, sistemas, niveles y procesos.", "Structuring and maintaining project documentation: mechanics, systems, levels and processes."],
          h: ["Redacto GDD y esquemas vivos, cortos y fáciles de consultar para que todo el equipo vaya a una.", "I write living GDDs and diagrams, short and easy to consult, so the whole team stays aligned."],
          t: ["Notion", "Miro"],
          q: ["Documenta en una página cómo funciona una tortilla de patatas, sin ambigüedades.", "Document in one page how a Spanish omelette works, with zero ambiguity."] },
        { n: ["Gamificación", "Gamification"], l: 4,
          d: ["Aplicar principios y mecánicas de diseño de juegos a experiencias que no son juegos para fomentar participación y motivación.", "Applying game design principles and mechanics to non-game experiences to foster participation and motivation."],
          h: ["Identifico el objetivo real de la persona y diseño recompensas y progreso que lo apoyen sin forzarlo.", "I identify the person's real goal and design rewards and progress that support it without forcing it."],
          t: ["Figma", "Notion"],
          q: ["Inventa un sistema de puntos para beber agua. Los logros secretos son obligatorios.", "Invent a points system for drinking water. Secret achievements are mandatory."] },
      ],
      tools: [
        ["Unity", IMG + "unity-logo.png"],
        ["Unreal", IMG + "Unreal.png"],
        ["Construct", IMG + "construct-logo-DF244B4ECA-seeklogo.com.png"],
        ["Figma", IMG + "Figma-logo.svg.png"],
        ["Miro", IMG + "Miro.png"],
        ["Notion", IMG + "Notion-logo.svg.png"],
      ],
    },
    {
      id: "ai", color: "#b79cff", icon: ICON.ai,
      cover: COVER + "Inteligencia Artificial.png",
      name: ["Inteligencia artificial", "Artificial intelligence"],
      text: [
        "La uso para explorar y automatizar, nunca para decidir por mí. Siempre reviso y adapto el resultado.",
        "I use it to explore and automate, never to decide for me. I always review and adapt the output.",
      ],
      skills: [
        { n: ["Fundamentos de IA y ML", "AI and ML fundamentals"], l: 3,
          d: ["Conceptos base de inteligencia artificial y Machine Learning.", "Core concepts of artificial intelligence and Machine Learning."],
          h: ["Los uso para entender qué puede y qué no puede hacer una herramienta antes de integrarla en un proceso.", "I use them to understand what a tool can and cannot do before integrating it into a process."],
          t: ["ChatGPT", "Claude"],
          q: ["Explica qué es un modelo de IA a alguien de 8 años sin decir «neurona».", "Explain what an AI model is to an 8-year-old without saying “neuron”."] },
        { n: ["Prompting", "Prompting"], l: 4,
          d: ["Redactar instrucciones precisas para obtener resultados útiles a la primera.", "Writing precise instructions to get useful results first time."],
          h: ["Doy contexto, formato esperado y ejemplos, e itero el prompt igual que itero un prototipo.", "I give context, expected format and examples, and iterate the prompt the way I iterate a prototype."],
          t: ["ChatGPT", "Claude", "Gemini", "Copilot"],
          q: ["Escribe un prompt tan claro que hasta tu yo del lunes lo entendería.", "Write a prompt so clear that even your Monday self would understand it."] },
        { n: ["Herramientas de IA", "AI tools"], l: 3,
          d: ["Generar contenido y automatizar tareas repetitivas.", "Generating content and automating repetitive tasks."],
          h: ["Las uso para borradores, ideas y tareas de apoyo; el criterio final y la revisión son siempre míos.", "I use them for drafts, ideas and support tasks; final judgement and review are always mine."],
          t: ["Copilot", "ChatGPT", "Claude", "Gemini"],
          q: ["Delega una tarea aburrida a una IA y revisa el resultado como un inspector de aduanas.", "Delegate a boring task to an AI and review the result like a customs inspector."] },
        { n: ["Análisis de datos", "Data analysis"], l: 3,
          d: ["Ordenar e interpretar feedback y datos de pruebas con ayuda de IA.", "Sorting and interpreting feedback and playtest data with AI support."],
          h: ["Agrupo comentarios de testeo por temas y busco patrones, contrastándolos después con lo observado.", "I group playtest comments by theme and look for patterns, then check them against what I observed."],
          t: ["ChatGPT", "Claude", "Gemini"],
          q: ["Encuentra un patrón en tus últimas diez compras sin que nadie salga ofendido.", "Find a pattern in your last ten purchases without offending anyone."] },
        { n: ["Selección de herramientas", "Tool selection"], l: 2,
          d: ["Elegir la herramienta que encaja con cada proyecto y necesidad.", "Choosing the tool that fits each project and need."],
          h: ["Comparo opciones según el objetivo, el coste y lo que aportan al flujo de trabajo real.", "I compare options by goal, cost and what they add to the real workflow."],
          t: ["Copilot", "ChatGPT", "Claude", "Gemini"],
          q: ["Elige entre dos herramientas con una tabla de pros y contras y defiéndela en 30 segundos.", "Choose between two tools with a pros-and-cons table and defend it in 30 seconds."] },
      ],
      tools: [
        ["Copilot", IMG + "IAs/microsoft-copilot.png"],
        ["ChatGPT", IMG + "IAs/chatgpt-logo-png_seeklogo-465219.png"],
        ["Claude", IMG + "IAs/claude-logo-png_seeklogo-554534.png"],
        ["Gemini", IMG + "IAs/Gemini-icon.png"],
      ],
    },
    {
      id: "code", color: "#f0784a", icon: ICON.code,
      cover: COVER + "Programacion.jpg",
      name: ["Programación", "Programming"],
      text: [
        "Lo justo para que una idea se pueda jugar: prototipar mecánicas y comunicarme bien con el equipo técnico.",
        "Just enough to make an idea playable: prototyping mechanics and communicating well with the technical team.",
      ],
      skills: [
        { n: ["C# (Unity)", "C# (Unity)"], l: 4,
          d: ["Programar mecánicas, sistemas e interacciones en Unity.", "Programming mechanics, systems and interactions in Unity."],
          h: ["Implemento prototipos jugables de mecánicas y sistemas para probarlos cuanto antes.", "I implement playable prototypes of mechanics and systems to test them as early as possible."],
          t: ["C#"],
          q: ["Haz saltar un cubo con cinco líneas de script. Si son seis, repite.", "Make a cube jump with a five-line script. If it takes six, start over."] },
        { n: ["Blueprints (Unreal)", "Blueprints (Unreal)"], l: 3,
          d: ["Lógica de puzles, eventos e interacciones con scripting visual en Unreal Engine.", "Puzzle, event and interaction logic with visual scripting in Unreal Engine."],
          h: ["Monto la lógica de un nivel o puzle sin escribir código para validar el diseño rápidamente.", "I wire up the logic of a level or puzzle without writing code to validate the design quickly."],
          t: ["Unreal Blueprint"],
          q: ["Abre una puerta conectando nodos, sin una sola línea de código y sin llorar.", "Open a door by connecting nodes, with no code at all and no crying."] },
        { n: ["HTML, CSS y JS", "HTML, CSS and JS"], l: 3,
          d: ["Crear páginas web con diseño y funcionalidad.", "Building web pages with design and functionality."],
          h: ["Construyo mi portfolio y pequeñas herramientas interactivas, cuidando la accesibilidad y la claridad.", "I build my portfolio and small interactive tools, taking care of accessibility and clarity."],
          t: ["HTML", "CSS", "JavaScript"],
          q: ["Alinea tres cosas con flexbox sin invocar fuerzas oscuras.", "Align three things with flexbox without summoning dark forces."] },
        { n: ["C++ (aprendiendo)", "C++ (learning)"], l: 1,
          d: ["Lenguaje base de Unreal Engine, en aprendizaje.", "Core language of Unreal Engine, currently learning."],
          h: ["Lo estudio para ampliar mi base técnica y entender mejor cómo funciona un motor por dentro.", "I study it to widen my technical base and better understand how an engine works inside."],
          t: [],
          q: ["Compila un «Hola, mundo» y celébralo como un lanzamiento en Steam.", "Compile a “Hello, world” and celebrate it like a Steam launch."] },
      ],
      tools: [
        ["C#", IMG + "Programación/c sharp.png"],
        ["Unreal Blueprint", IMG + "Programación/Unreal blueprint.png"],
        ["HTML", IMG + "Programación/Html.png"],
        ["CSS", IMG + "Programación/Css.png"],
        ["JavaScript", IMG + "Programación/Js.png"],
      ],
    },
    {
      id: "art", color: "#4fc4a0", icon: ICON.art,
      cover: COVER + "Arte.gif",
      name: ["Arte", "Art"],
      text: [
        "Me ayuda a pensar con claridad y a dar identidad propia a una idea, sin depender de nadie para enseñarla.",
        "It helps me think clearly and give an idea its own identity, without depending on anyone to show it.",
      ],
      skills: [
        { n: ["Pixel art", "Pixel art"], l: 4,
          d: ["Crear sprites y pequeños elementos visuales con una paleta limitada.", "Creating sprites and small visual elements with a limited palette."],
          h: ["Doy aspecto a prototipos con sprites propios para que la idea se entienda de un vistazo.", "I give prototypes a look with my own sprites so the idea is understood at a glance."],
          t: ["Aseprite", "Photoshop"],
          q: ["Dibuja un personaje de 16×16 que exprese «lunes» con solo ocho colores.", "Draw a 16×16 character that expresses “Monday” using only eight colours."] },
        { n: ["Bocetado", "Sketching"], l: 3,
          d: ["Hacer bocetos rápidos para desarrollar y comunicar ideas.", "Making quick sketches to develop and communicate ideas."],
          h: ["Dibujo antes de construir: personajes, pantallas y espacios en pocos trazos.", "I draw before building: characters, screens and spaces in a few strokes."],
          t: ["Photoshop", "Illustrator"],
          q: ["Boceta tu mesa en tres minutos con un monstruo escondido en algún sitio.", "Sketch your desk in three minutes with a monster hiding somewhere."] },
        { n: ["Diseño de mapas", "Map design"], l: 3,
          d: ["Diseñar mapas y niveles sobre cuadrícula.", "Designing grid-based maps and levels."],
          h: ["Planteo el flujo de un nivel en mapa antes de llevarlo al motor.", "I lay out a level's flow on a map before taking it to the engine."],
          t: ["Aseprite", "Illustrator"],
          q: ["Traza tu portal como una mazmorra, con trampa incluida en el ascensor.", "Map your building entrance as a dungeon, with a trap in the elevator."] },
        { n: ["Documentación visual", "Visual documentation"], l: 3,
          d: ["Crear esquemas y dibujos que expliquen mecánicas y sistemas.", "Creating diagrams and drawings that explain mechanics and systems."],
          h: ["Acompaño los documentos con esquemas claros para que se entiendan sin leer páginas.", "I accompany documents with clear diagrams so they can be understood without reading pages."],
          t: ["Illustrator", "Photoshop"],
          q: ["Explica cómo se hace un café con un esquema sin una sola palabra.", "Explain how to make coffee with a diagram and not a single word."] },
      ],
      tools: [
        ["Aseprite", IMG + "Dibujo/Logo_Aseprite.svg.png"],
        ["Photoshop", IMG + "Dibujo/Adobe_Photoshop_CC_icon.svg.png"],
        ["Illustrator", IMG + "Dibujo/Adobe_Illustrator_CC_icon.svg.png"],
      ],
    },
  ];

  /* ---------- Estado y utilidades ---------- */
  const state = { c: 0, s: AREAS.map(() => 0), tool: null, roll: null, quest: null };
  let target = null;
  let rollTimer = 0;

  const isEn = () => typeof language !== "undefined" && language === "en";
  const U = () => UI[isEn() ? "en" : "es"];
  const tx = (pair) => pair[isEn() ? 1 : 0];
  const esc = (v) =>
    String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const avg = (area) => area.skills.reduce((sum, sk) => sum + sk.l, 0) / area.skills.length;
  const initials = (name) => name.replace(/[^a-z0-9#+]/gi, "").slice(0, 2).toUpperCase();
  const pips = (n) =>
    `<span class="sx2-pips" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ""}></i>`).join("")}</span>`;
  const quiet = () =>
    document.documentElement.classList.contains("reduce-motion") ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function toolImg(area, name) {
    const found = area.tools.find((t) => t[0] === name);
    if (!found) return `<b class="sx2-initials" aria-hidden="true">${esc(initials(name))}</b>`;
    return `<img src="${esc(found[1])}" alt="" loading="lazy" data-media-fallback="1" data-sx-img="${esc(name)}">`;
  }

  /* Si una imagen falla: el logo pasa a iniciales y la portada simplemente se oculta. */
  function fixImages(scope) {
    scope.querySelectorAll("img[data-sx-img], img[data-sx-cover]").forEach((img) => {
      const fallback = () => {
        if (img.hasAttribute("data-sx-cover")) {
          img.hidden = true;
          return;
        }
        const badge = document.createElement("b");
        badge.className = "sx2-initials";
        badge.setAttribute("aria-hidden", "true");
        badge.textContent = initials(img.dataset.sxImg || "");
        img.replaceWith(badge);
      };
      img.addEventListener("error", fallback, { once: true });
      if (img.complete && !img.naturalWidth) fallback();
    });
  }

  /* ---------- Plantillas ---------- */
  function stepsHTML(u) {
    return `<ol class="sx2-steps">${u.steps.map((s, i) => `<li><b>${i + 1}</b><span>${esc(s)}</span></li>`).join("")}</ol>`;
  }

  /* Misión secundaria: franja compacta, siempre opcional */
  function questHTML() {
    const u = U();
    const q = state.quest;
    if (!q) {
      return `<span class="sx2-quest-intro">${esc(u.questIntro)}</span>
        <button type="button" class="sx2-quest-btn" data-sx-quest>${D20}<span>${esc(u.questBtn)}</span></button>`;
    }
    const area = AREAS[q.c];
    const sk = area.skills[q.s];
    return `<p class="sx2-quest-text" style="--c:${area.color}">
          <b>${esc(u.questLabel)} · ${esc(tx(sk.n))}</b>
          <span>${esc(u.questYour)}${esc(tx(sk.q))}</span>
        </p>
        <button type="button" class="sx2-quest-btn" data-sx-quest>${D20}<span>${esc(u.questAgain)}</span></button>`;
  }

  function paintQuest(animate) {
    const box = target && target.querySelector("[data-sx-questbox]");
    if (!box) return;
    box.innerHTML = questHTML();
    if (animate && !quiet()) {
      box.classList.remove("is-in");
      void box.offsetWidth;
      box.classList.add("is-in");
    }
  }

  function newQuest() {
    const all = [];
    AREAS.forEach((a, c) => a.skills.forEach((_, s) => all.push({ c, s })));
    const pool = all.filter((e) => !(state.quest && state.quest.c === e.c && state.quest.s === e.s));
    state.quest = pool[Math.floor(Math.random() * pool.length)];
    window.pmmSound?.play?.("select");
    go(state.quest.c, { skill: state.quest.s });
    paintQuest(true);
  }

  function tabsHTML(u) {
    return AREAS.map((area, i) => {
      const on = i === state.c;
      const a = avg(area);
      return `
        <button type="button" role="tab" class="sx2-tab${area.main ? " is-main" : ""}" id="sx2-tab-${i}"
          aria-selected="${on}" aria-controls="sx2-panel" tabindex="${on ? 0 : -1}" data-sx-tab="${i}" style="--c:${area.color}">
          <span class="sx2-tab-cover" aria-hidden="true">
            <img src="${esc(area.cover)}" alt="" loading="lazy" data-media-fallback="1" data-sx-cover>
            <span class="sx2-tab-ico">${area.icon}</span>
            <span class="sx2-tab-lvl">${esc(u.lvl)} ${Math.round(a)}</span>
            ${area.main ? `<span class="sx2-badge">${esc(u.main)}</span>` : ""}
          </span>
          <span class="sx2-tab-body">
            <span class="sx2-class">${esc(u.cls)}</span>
            <span class="sx2-tab-name">${esc(tx(area.name))}</span>
            <span class="sx2-tab-meta">${area.skills.length} ${esc(u.skills)} · ${esc(u.avg)} ${a.toFixed(1)}/5</span>
            <span class="sx2-bar" aria-hidden="true"><i style="width:${(a / 5) * 100}%"></i></span>
          </span>
        </button>`;
    }).join("");
  }

  /* Veredicto: depende del total; 1 y 20 naturales tienen frase y título propios. */
  function rollOutHTML(r, sk) {
    const u = U();
    const total = r.nat + sk.l;
    const V = u.verdicts;
    const pickLine = (list) => list[r.k % list.length];
    let cls = "", tag = "", line = "", title = "";
    if (r.nat === 20) {
      cls = " is-crit";
      tag = `<em class="sx2-roll-tag">${esc(u.crit)}</em>`;
      line = pickLine(V.crit);
      title = `<strong class="sx2-title">★ ${esc(V.titles[r.k % V.titles.length])} ★</strong>`;
    } else if (r.nat === 1) {
      cls = " is-fumble";
      tag = `<em class="sx2-roll-tag">${esc(u.fumble)}</em>`;
      line = pickLine(V.fumble);
    } else {
      line = pickLine(total >= 14 ? V.high : total >= 8 ? V.mid : V.low);
    }
    return `<span class="sx2-roll-eq${cls}">d20 <b>${r.nat}</b> + ${sk.l} = <strong>${total}</strong></span>${tag}${title}<span class="sx2-verdict">${esc(line)}</span>`;
  }

  function rollHTML(ci, si) {
    const u = U();
    const r = state.roll && state.roll.c === ci && state.roll.s === si ? state.roll : null;
    return `<div class="sx2-roll">
          <button type="button" class="sx2-roll-btn" data-sx-roll title="${esc(u.rollTip)}">${D20}<span>${esc(u.roll)}</span></button>
          <p class="sx2-roll-out" aria-live="polite">${r ? rollOutHTML(r, AREAS[ci].skills[si]) : ""}</p>
        </div>`;
  }

  /* Efecto de crítico / pifia: sacudida o destello con chispas, sin mover la página. */
  function rollFx(panel, nat) {
    if (nat !== 20 && nat !== 1) return;
    const cls = nat === 20 ? "is-crit-fx" : "is-fumble-fx";
    panel.querySelectorAll(".sx2-detail").forEach((detail) => {
      detail.classList.remove("is-crit-fx", "is-fumble-fx");
      void detail.offsetWidth;
      detail.classList.add(cls);
      setTimeout(() => detail.classList.remove(cls), 1500);
      if (nat === 20 && !quiet()) {
        const host = detail.querySelector(".sx2-roll");
        if (!host) return;
        for (let i = 0; i < 14; i += 1) {
          const spark = document.createElement("i");
          spark.className = "sx2-spark";
          const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
          const dist = 40 + Math.random() * 50;
          spark.style.setProperty("--dx", `${Math.cos(ang) * dist}px`);
          spark.style.setProperty("--dy", `${Math.sin(ang) * dist}px`);
          host.appendChild(spark);
          setTimeout(() => spark.remove(), 900);
        }
      }
    });
  }

  /* Tirada opcional dentro de la ficha: no abre nada ni mueve la página. */
  function doRoll() {
    const ci = state.c;
    const si = state.s[ci];
    const sk = AREAS[ci].skills[si];
    const nat = 1 + Math.floor(Math.random() * 20);
    const panel = target.querySelector(".sx2-panel");
    if (!panel) return;
    const outs = panel.querySelectorAll(".sx2-roll-out");
    window.pmmSound?.play?.("select");
    panel.querySelectorAll(".sx2-d20").forEach((icon) => {
      icon.classList.remove("is-rolling");
      void icon.getBoundingClientRect();
      icon.classList.add("is-rolling");
    });
    clearInterval(rollTimer);
    const settle = () => {
      state.roll = { c: ci, s: si, nat, k: Math.floor(Math.random() * 1000) };
      outs.forEach((out) => { out.innerHTML = rollOutHTML(state.roll, sk); });
      rollFx(panel, nat);
    };
    if (quiet()) return settle();
    let n = 0;
    rollTimer = setInterval(() => {
      n += 1;
      const face = 1 + Math.floor(Math.random() * 20);
      outs.forEach((out) => { out.innerHTML = `<span class="sx2-roll-eq">d20 <b>${face}</b></span>`; });
      if (n >= 7) { clearInterval(rollTimer); settle(); }
    }, 60);
  }

  function detailHTML(ci, si) {
    const u = U();
    const area = AREAS[ci];
    const sk = area.skills[si];
    const tools = sk.t.length
      ? `<ul class="sx2-chips">${sk.t.map((n) => `<li class="sx2-chip">${toolImg(area, n)}<span>${esc(n)}</span></li>`).join("")}</ul>`
      : `<p class="sx2-empty">${esc(u.noTools)}</p>`;
    return `
      <article class="sx2-detail" style="--c:${area.color}">
        <header class="sx2-detail-head">
          <span class="sx2-ring" style="--p:${(sk.l / 5) * 100}" aria-hidden="true"><b>${sk.l}</b><small>/5</small></span>
          <div>
            <p class="sx2-kind">${esc(tx(area.name))}</p>
            <h4>${esc(tx(sk.n))}</h4>
            <p class="sx2-level-word">${esc(u.levels[sk.l])} ${pips(sk.l)} <span class="sx2-mod">${esc(u.mod)} +${sk.l}</span></p>
          </div>
        </header>
        ${rollHTML(ci, si)}
        <section class="sx2-block"><h5>${esc(u.what)}</h5><p>${esc(tx(sk.d))}</p></section>
        <section class="sx2-block"><h5>${esc(u.how)}</h5><p>${esc(tx(sk.h))}</p></section>
        <section class="sx2-block"><h5>${esc(u.toolsUsed)}</h5>${tools}</section>
      </article>`;
  }

  function panelHTML() {
    const u = U();
    const ci = state.c;
    const area = AREAS[ci];
    const si = state.s[ci];

    const items = area.skills
      .map((sk, i) => {
        const sel = i === si;
        const dim = state.tool && !sk.t.includes(state.tool);
        const hit = state.tool && !dim;
        return `
          <li class="sx2-skill${sel ? " is-sel" : ""}${dim ? " is-dim" : ""}${hit ? " is-hit" : ""}">
            <button type="button" class="sx2-skill-btn" data-sx-skill="${i}" aria-pressed="${sel}">
              <span class="sx2-lv" aria-hidden="true">+${sk.l}</span>
              <span class="sx2-skill-txt"><b>${esc(tx(sk.n))}</b><small>${esc(u.levels[sk.l])}</small></span>
              ${pips(sk.l)}
            </button>
            ${sel ? `<div class="sx2-inline">${detailHTML(ci, i)}</div>` : ""}
          </li>`;
      })
      .join("");

    const toolButtons = area.tools
      .map(([name]) => {
        const n = area.skills.filter((s) => s.t.includes(name)).length;
        const on = state.tool === name;
        return `<li><button type="button" class="sx2-tool${on ? " is-on" : ""}" data-sx-tool="${esc(name)}" aria-pressed="${on}" title="${esc(u.uses(n))}">
          ${toolImg(area, name)}<span>${esc(name)}</span><em>${n}</em></button></li>`;
      })
      .join("");

    const filter = state.tool
      ? `<div class="sx2-filter" role="status"><span>${esc(u.showing)} <b>${esc(state.tool)}</b></span>
           <button type="button" data-sx-clear>${esc(u.clear)} ✕</button></div>`
      : "";

    return `
      <header class="sx2-panel-head">
        <span class="sx2-panel-ico" aria-hidden="true">${area.icon}</span>
        <div>
          <h3>${esc(tx(area.name))}</h3>
          <p>${esc(tx(area.text))}</p>
        </div>
      </header>
      <div class="sx2-grid">
        <div class="sx2-list">
          <p class="sx2-list-title">${esc(u.pick)} <span>(${area.skills.length})</span></p>
          <ul class="sx2-skills">${items}</ul>
          <p class="sx2-levels-hint">${esc(u.levelsHint)}</p>
        </div>
        <aside class="sx2-aside" aria-live="polite">${detailHTML(ci, si)}</aside>
      </div>
      <div class="sx2-tools">
        <p class="sx2-list-title">${esc(u.tools)} <span>${esc(u.toolsHint)}</span></p>
        ${filter}
        <ul class="sx2-tool-row">${toolButtons}</ul>
      </div>`;
  }

  /* ---------- Pintado ---------- */
  function paintPanel(animate) {
    clearInterval(rollTimer);
    const panel = target && target.querySelector(".sx2-panel");
    if (!panel) return;
    const area = AREAS[state.c];
    panel.style.setProperty("--c", area.color);
    panel.setAttribute("aria-labelledby", `sx2-tab-${state.c}`);
    panel.innerHTML = panelHTML();
    fixImages(panel);
    if (animate) {
      panel.classList.remove("is-in");
      void panel.offsetWidth;
      panel.classList.add("is-in");
    }
  }

  function go(c, opts = {}) {
    const count = AREAS.length;
    const next = ((c % count) + count) % count;
    const changed = next !== state.c;
    state.c = next;
    if (changed) state.tool = null;
    if (opts.skill != null) {
      const max = AREAS[next].skills.length - 1;
      state.s[next] = Math.max(0, Math.min(max, opts.skill));
    }

    target.querySelectorAll("[data-sx-tab]").forEach((tab, i) => {
      const on = i === next;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    paintPanel(changed);

    const panel = target.querySelector(".sx2-panel");
    if (opts.focus === "tab") target.querySelector(`#sx2-tab-${next}`)?.focus({ preventScroll: true });
    if (opts.focus === "skill") panel?.querySelector(`[data-sx-skill="${state.s[next]}"]`)?.focus({ preventScroll: true });
    if (opts.focus === "tool" && opts.toolName) {
      panel?.querySelector(`[data-sx-tool="${CSS.escape(opts.toolName)}"]`)?.focus({ preventScroll: true });
    }

    /* En pantallas pequeñas, al elegir un área se lleva la vista hasta su panel. */
    if (opts.user && changed && panel && panel.getBoundingClientRect().top > window.innerHeight * 0.65) {
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ---------- Eventos (una sola vez, delegados) ---------- */
  function bind() {
    if (target.dataset.sx2Bound) return;
    target.dataset.sx2Bound = "1";

    target.addEventListener("click", (event) => {
      if (event.target.closest("[data-sx-quest]")) return newQuest();
      if (event.target.closest("[data-sx-roll]")) return doRoll();

      const tab = event.target.closest("[data-sx-tab]");
      if (tab) return go(Number(tab.dataset.sxTab), { user: true });

      const skill = event.target.closest("[data-sx-skill]");
      if (skill) return go(state.c, { skill: Number(skill.dataset.sxSkill), focus: "skill" });

      const tool = event.target.closest("[data-sx-tool]");
      if (tool) {
        const name = tool.dataset.sxTool;
        state.tool = state.tool === name ? null : name;
        if (state.tool) {
          const area = AREAS[state.c];
          const current = area.skills[state.s[state.c]];
          if (!current.t.includes(name)) {
            const first = area.skills.findIndex((s) => s.t.includes(name));
            if (first >= 0) state.s[state.c] = first;
          }
        }
        return go(state.c, { focus: "tool", toolName: name });
      }

      if (event.target.closest("[data-sx-clear]")) {
        state.tool = null;
        go(state.c);
      }
    });

    target.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const tab = event.target.closest("[data-sx-tab]");
      if (tab) {
        const i = Number(tab.dataset.sxTab);
        let n = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") n = i + 1;
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp") n = i - 1;
        else if (event.key === "Home") n = 0;
        else if (event.key === "End") n = AREAS.length - 1;
        if (n === null) return;
        event.preventDefault();
        go(n, { focus: "tab" });
        return;
      }

      const skill = event.target.closest("[data-sx-skill]");
      if (skill) {
        const i = Number(skill.dataset.sxSkill);
        const max = AREAS[state.c].skills.length - 1;
        let n = null;
        if (event.key === "ArrowDown") n = Math.min(max, i + 1);
        else if (event.key === "ArrowUp") n = Math.max(0, i - 1);
        else if (event.key === "Home") n = 0;
        else if (event.key === "End") n = max;
        if (n === null) return;
        event.preventDefault();
        go(state.c, { skill: n, focus: "skill" });
      }
    });
  }

  /* ---------- Arranque ---------- */
  function renderSkills() {
    target = document.querySelector("#skills-list");
    if (!target) return;
    const section = document.getElementById("skills");
    section?.classList.add("sx2-on");

    const u = U();
    target.innerHTML = `
      <div class="sx2">
        ${stepsHTML(u)}
        <div class="sx2-quest" data-sx-questbox></div>
        <div class="sx2-tabs" role="tablist" aria-label="${esc(u.tabs)}">${tabsHTML(u)}</div>
        <section class="sx2-panel" id="sx2-panel" role="tabpanel"></section>
      </div>`;
    fixImages(target);
    paintQuest(false);
    paintPanel(true);
    bind();
  }

  window.renderSkills = renderSkills;
  if (document.readyState !== "loading") renderSkills();
  else document.addEventListener("DOMContentLoaded", renderSkills);
})();

/* ============================================================================
   40. MODO SIN DISTRACCIONES
   La web se ve igual que la normal, pero sin juegos ni interacciones de juego y con
   las animaciones decorativas reducidas (las de la sección Proceso se conservan).
   - Añade la clase "modo-calma" en <html> (los estilos están al final de overrides.css).
   - Se recuerda entre visitas (localStorage) y se aplica antes de pintar (script del <head>).
   - Los bucles pesados (física, sprite) se detienen mediante la propia clase; ver los
     parches marcados con "modo-calma" en otros bloques.
   - Sustituye la torre de premios (juego) por una lista estática con los mismos datos.
   ========================================================================== */
(function () {
  "use strict";

  const KEY = "pmm-calm";
  const html = document.documentElement;
  const TXT = {
    es: {
      off: "Sin distracciones",
      on: "Volver al modo juego",
      titleOff: "La misma web, sin juegos ni animaciones excesivas",
      titleOn: "Volver a la vista interactiva",
      awardsEyebrow: "Reconocimientos",
      awardsTitle: "Premios y <em>retos.</em>",
      awardsIntro: "Premios, retos y hackatones en los que he participado.",
      more: "Ver más",
    },
    en: {
      off: "Distraction-free",
      on: "Back to game mode",
      titleOff: "The same site, without games or excessive animation",
      titleOn: "Return to the interactive view",
      awardsEyebrow: "Awards",
      awardsTitle: "Awards &amp; <em>challenges.</em>",
      awardsIntro: "Prizes, challenges and hackathons I have taken part in.",
      more: "Read more",
    },
  };
  const lang = () => (html.lang === "en" ? "en" : "es");
  const tx = () => TXT[lang()];
  const isOn = () => html.classList.contains("modo-calma");
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let portraitToggled = false;

  /* ---------- Botón ---------- */
  function syncButton() {
    const button = document.getElementById("calm-toggle");
    if (!button) return;
    const on = isOn();
    const t = tx();
    button.setAttribute("aria-pressed", String(on));
    button.title = on ? t.titleOn : t.titleOff;
    const label = button.querySelector(".calm-toggle-text");
    if (label) label.textContent = on ? t.on : t.off;
  }

  /* ---------- Premios: lista estática en lugar de la torre ---------- */
  function renderAwards() {
    const section = document.getElementById("awards");
    if (!section || typeof awards === "undefined") return;
    let box = document.getElementById("calm-awards");
    if (!box) {
      box = document.createElement("div");
      box.id = "calm-awards";
      box.className = "calm-awards";
      const heading = section.querySelector(".section-heading");
      (heading || section).insertAdjacentElement(heading ? "afterend" : "beforeend", box);
    }
    const en = lang() === "en";
    const t = tx();
    const tr2 = (text) => (en && typeof translations !== "undefined" ? translations[text] || text : text);
    const desc = (a) =>
      en && typeof awardDescriptions !== "undefined" ? awardDescriptions[a.title] || a.description : a.description;
    box.innerHTML =
      '<div class="section-heading"><div><p class="eyebrow">' + esc(t.awardsEyebrow) + "</p><h2>" + t.awardsTitle +
      '</h2></div><p class="section-intro">' + esc(t.awardsIntro) + "</p></div>" +
      '<ul class="calm-awards-list">' +
      awards
        .map(
          (a) =>
            '<li class="calm-award">' +
            (a.image
              ? '<div class="calm-award-media"><img class="calm-award-img" src="' + esc(a.image) + '" alt="" loading="lazy" decoding="async" onerror="this.parentNode.remove()" /></div>'
              : "") +
            '<div class="calm-award-body">' +
            '<p class="calm-award-cat">' + esc(tr2(a.category || "")) + "</p>" +
            '<h3 class="calm-award-title">' + esc(a.title) + "</h3>" +
            '<p class="calm-award-desc">' + esc(desc(a) || "") + "</p>" +
            (a.url
              ? '<a class="calm-award-link" href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">' + esc(t.more) + " ↗</a>"
              : "") +
            "</div></li>"
        )
        .join("") +
      "</ul>";
  }

  /* ---------- Retrato: en modo calma se prefiere la foto real si existe ---------- */
  function syncPortrait() {
    const figure = document.getElementById("cs-portrait");
    const toggle = figure && figure.querySelector(".cs-photo-toggle");
    if (!figure || !toggle) return;
    if (isOn()) {
      if (!toggle.hidden && !figure.classList.contains("is-photo")) {
        toggle.click();
        portraitToggled = true;
      }
    } else if (portraitToggled) {
      if (figure.classList.contains("is-photo")) toggle.click();
      portraitToggled = false;
    }
  }

  /* ---------- Activar / desactivar ---------- */
  function currentSection() {
    const y = window.innerHeight * 0.3;
    return Array.from(document.querySelectorAll("main > section")).find((s) => {
      const r = s.getBoundingClientRect();
      return r.top <= y && r.bottom > y;
    });
  }

  function set(on, options) {
    const opts = options || {};
    on = !!on;
    if (on === isOn() && !opts.force) return;
    const keep = opts.keepScroll === false ? null : currentSection();
    html.classList.toggle("modo-calma", on);
    try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) {}
    syncButton();
    renderAwards();
    syncPortrait();
    if (typeof updateFavicon === "function") updateFavicon(); // favicon quieto en modo calma
    if (typeof syncFocusMascots === "function") syncFocusMascots(); // mascotas quietas en modo calma
    if (!on) document.dispatchEvent(new Event("visibilitychange")); // reanuda el sprite
    html.setAttribute("lang", html.getAttribute("lang") || "es"); // vuelve a pintar los textos que dependen del modo
    window.dispatchEvent(new Event("resize")); // recoloca el layout de las tarjetas
    if (keep) keep.scrollIntoView({ behavior: "instant", block: "start" });
    document.dispatchEvent(new CustomEvent("pmm:calm", { detail: { on } }));
  }

  function init() {
    let saved = false;
    try { saved = localStorage.getItem(KEY) === "1"; } catch (e) {}
    if (saved) html.classList.add("modo-calma");
    renderAwards();
    syncButton();
    const button = document.getElementById("calm-toggle");
    if (button) button.addEventListener("click", () => set(!isOn()));

    // Idioma: reetiqueta el botón y vuelve a pintar la lista de premios.
    new MutationObserver(() => { syncButton(); renderAwards(); })
      .observe(html, { attributes: true, attributeFilter: ["lang"] });

    // La foto real se detecta de forma asíncrona: si aparece con el modo activo, se muestra.
    const toggle = document.querySelector("#cs-portrait .cs-photo-toggle");
    if (toggle) {
      new MutationObserver(syncPortrait).observe(toggle, { attributes: true, attributeFilter: ["hidden"] });
    }
    syncPortrait();
    if (saved) {
      html.setAttribute("lang", html.getAttribute("lang") || "es");
      if (typeof syncFocusMascots === "function") syncFocusMascots();
    }
  }

  window.pmmCalm = { set: (on) => set(on), get: isOn };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* ============================================================================
   41. SONIDOS TEMÁTICOS POR SECCIÓN
   Cada sección imita el audio del juego en el que se inspira:
   portada (arcade de físicas), proyectos (cartucho y consola), sobre mí (lucha),
   proceso (cámara de pruebas), habilidades (menú de aventura), investigación
   (ventanilla de inspección), reconocimientos (bloques que caen), experiencia
   (mundo de plataformas), contacto (hoguera) y las transiciones de navegación.
   Se apoya en pmmSound.play(); no toca la lógica de ninguna sección: solo observa el DOM.
   ============================================================================ */
(() => {
  "use strict";
  const play = (kind) => window.pmmSound?.play(kind);
  const q = (selector) => document.querySelector(selector);
  const hasClass = (value, name) => String(value || "").split(/\s+/).includes(name);
  const watch = (target, options, callback) => {
    if (target) new MutationObserver(callback).observe(target, options);
  };
  const attrs = { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true };

  /* PORTADA · físicas: rebotes, estrella, multiplicador y récord */
  watch(q("#floating-physics-container"), { childList: true }, (records) =>
    records.forEach((record) => record.addedNodes.forEach((node) => {
      if (!(node instanceof Element)) return;
      if (node.classList.contains("physics-popup-text")) {
        const text = node.textContent;
        if (/EXPLOSI|BURST/i.test(text)) play("starBurst");
        else if (/STAR|ESTRELLA/i.test(text)) play("starHit");
        else play("bounce");
      } else if (node.classList.contains("physics-center-banner")) {
        play("record");
      }
    })),
  );

  /* PROYECTOS · el cartucho entra y sale de la consola */
  const shelf = q("#projects-list");
  if (shelf) {
    const unitOf = (event) => event.target.closest?.(".crt-unit");
    shelf.addEventListener("pointerover", (event) => {
      const unit = unitOf(event);
      if (event.pointerType === "mouse" && unit && !unit.contains(event.relatedTarget)) play("cartInsert");
    });
    shelf.addEventListener("pointerout", (event) => {
      const unit = unitOf(event);
      if (event.pointerType === "mouse" && unit && !unit.contains(event.relatedTarget)) play("cartEject");
    });
    shelf.addEventListener("focusin", (event) => {
      if (unitOf(event) && event.target.matches(":focus-visible")) play("cartInsert");
    });
    watch(shelf, attrs, (records) => records.forEach((record) => {
      if (!record.target.classList?.contains("crt-unit")) return;
      const was = hasClass(record.oldValue, "is-scroll-active");
      const now = record.target.classList.contains("is-scroll-active");
      if (now && !was) play("cartInsert");
      else if (!now && was) play("cartEject");
    }));
  }

  /* SOBRE MÍ · lucha: golpes, combo, K.O., versus y "FIGHT!" */
  const portrait = q("#cs-portrait");
  if (portrait) {
    watch(portrait, { childList: true, ...attrs }, (records) => records.forEach((record) => {
      if (record.type === "childList") {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.classList.contains("sf-hit")) play(/K\.O/i.test(node.textContent) ? "punchHeavy" : "punch");
          else if (node.classList.contains("sf-ko")) play("ko");
        });
        return;
      }
      const target = record.target;
      const gained = (name) => target.classList.contains(name) && !hasClass(record.oldValue, name);
      if (target.classList.contains("sf-combo") && gained("is-on")) play("combo");
      else if (target.classList.contains("vs-flash") && gained("is-on")) play("versus");
      else if (target.classList.contains("sf-hud") && gained("is-refilling")) play("refill");
    }));
  }
  watch(q("#about .vs-hero"), { attributes: true, attributeFilter: ["class"], attributeOldValue: true }, (records) =>
    records.forEach((record) => {
      if (record.target.classList.contains("is-visible") && !hasClass(record.oldValue, "is-visible")) play("fight");
    }),
  );

  /* PROCESO · cámara de pruebas: portal al editar, bloques y sello PASSED / FAILED */
  const process = q("#process");
  if (process) {
    let lastEdit = 0;
    ["pointerdown", "pointerup"].forEach((name) =>
      process.addEventListener(name, () => { lastEdit = performance.now(); }, true),
    );
    watch(process, { childList: true, characterData: true, ...attrs }, (records) => records.forEach((record) => {
      if (record.type === "attributes") {
        if (record.target === process) {
          const was = hasClass(record.oldValue, "is-editing");
          if (was !== process.classList.contains("is-editing")) play("portal");
        }
        return;
      }
      const target = record.target instanceof Element ? record.target : record.target.parentElement;
      if (!target) return;
      const stamp = target.closest(".ed-stamp");
      if (stamp) {
        /* Las simulaciones se repiten solas: solo suenan las del playtest o tras una acción reciente. */
        const win = stamp.closest(".ed-win");
        const recent = performance.now() - lastEdit < 3500;
        if (win?.dataset.ed !== "3" && !recent) return;
        const text = target.textContent;
        if (/PASSED/.test(text)) play("pass");
        else if (/FAILED/.test(text)) play("fail");
        return;
      }
      record.addedNodes.forEach((node) => {
        if (node instanceof Element && node.classList.contains("ed-pop")) play("tile");
      });
    }));
  }

  /* INVESTIGACIÓN · fin de jornada del inspector */
  watch(q("#documents-grid"), attrs, (records) => records.forEach((record) => {
    const target = record.target;
    if (!target.classList?.contains("pp-done")) return;
    if (target.classList.contains("pp-done--win") && !hasClass(record.oldValue, "pp-done--win")) play("shiftWin");
    else if (target.classList.contains("pp-done--warn") && !hasClass(record.oldValue, "pp-done--warn")) play("shiftWarn");
  }));

  /* RECONOCIMIENTOS · bloques: coger, encajar y línea completa */
  const stage = q("#shelf-stage");
  watch(stage, attrs, (records) => records.forEach((record) => {
    const target = record.target;
    if (target.classList.contains("tw-block")) {
      const was = /is-dragging|is-grabbed/.test(record.oldValue || "");
      const now = target.matches(".is-dragging, .is-grabbed");
      if (now && !was) play("tetrisPick");
      else if (!now && was) play("tetrisLock");
    } else if (target === stage && target.classList.contains("is-complete") && !hasClass(record.oldValue, "is-complete")) {
      play("lineClear");
    }
  }));

  /* EXPERIENCIA · nivel superado y ladrillos del separador */
  watch(q("#experience-map"), attrs, (records) => records.forEach((record) => {
    const target = record.target;
    if (!target.classList?.contains("ov-stage")) return;
    if (target.classList.contains("is-cleared") && !hasClass(record.oldValue, "is-cleared") && !target.classList.contains("is-instant")) {
      play("stageClear");
    }
  }));
  watch(q('.uw-bar[data-world="experience"] .uw-art'), attrs, (records) => records.forEach((record) => {
    const target = record.target;
    if (!target.classList?.contains("uw-brick")) return;
    if (target.classList.contains("is-broken") && !hasClass(record.oldValue, "is-broken")) play("brickBreak");
    else if (target.classList.contains("is-back") && !hasClass(record.oldValue, "is-back")) play("brickBack");
  }));

  /* CONTACTO · hoguera: brasas al escribir, avivarse al enviar y encenderse al guardar */
  const contact = q("#contact");
  watch(contact, { attributes: true, attributeFilter: ["data-state"], attributeOldValue: true }, (records) =>
    records.forEach((record) => {
      const next = contact.dataset.state;
      if (next === record.oldValue) return;
      if (next === "active") play("ember");
      else if (next === "sending") play("emberSurge");
      else if (next === "saved") play("bonfire");
    }),
  );

  /* TRANSICIONES DE NAVEGACIÓN (persianas, iris, mosaico) */
  const watchTransition = (el) => {
    const start = () => play({ bars: "wipeBars", iris: "wipeIris", pixels: "wipePixels" }[el.dataset.fx] || "wipeBars");
    if (el.classList.contains("is-in")) start(); /* la primera vez ya está en marcha al crearse */
    watch(el, { attributes: true, attributeFilter: ["class"], attributeOldValue: true }, (records) =>
      records.forEach((record) => {
        if (el.classList.contains("is-in") && !hasClass(record.oldValue, "is-in")) start();
        else if (el.classList.contains("is-out") && !hasClass(record.oldValue, "is-out")) play("wipeReveal");
      }),
    );
  };

  /* LOGROS: monedas que saltan y avisos de trofeo (el elemento se crea al vuelo) */
  watch(document.body, { childList: true }, (records) => records.forEach((record) => record.addedNodes.forEach((node) => {
    if (!(node instanceof Element)) return;
    if (node.classList.contains("pmm-coin-pop")) play("mcoin");
    else if (node.classList.contains("pmm-toast") && /🏆\s*(Trofeo|Trophy):/.test(node.textContent)) play("trophy");
    else if (node.classList.contains("rpg-trans")) watchTransition(node);
  })));
})();/* ==========================================================================
   Accesibilidad · apoyo integrado para movimiento reducido
   Integrado en main.js. Responde a html.reduce-motion y al evento
   pmm:reduce-motion que emiten los controles del panel compartido.
   ========================================================================== */
(() => {
  "use strict";

  const html = document.documentElement;
  const isReduced = () => html.classList.contains("reduce-motion");
  const isCalm = () => html.classList.contains("modo-calma");

  /* ---------- 1. Vídeos con autoplay: se pausan (el póster queda como imagen fija) ---------- */
  const syncVideos = () => {
    document.querySelectorAll("video").forEach((video) => {
      if (isReduced()) {
        if (!video.paused && !video.dataset.rmPaused) {
          video.dataset.rmPaused = "1";
          video.pause();
        }
      } else if (video.dataset.rmPaused) {
        delete video.dataset.rmPaused;
        const playing = video.play();
        if (playing && playing.catch) playing.catch(() => {});
      }
    });
  };

  let videoFrame = 0;
  const scheduleVideos = () => {
    if (!isReduced() || videoFrame) return;
    videoFrame = requestAnimationFrame(() => {
      videoFrame = 0;
      syncVideos();
    });
  };
  // Las tarjetas y fichas se renderizan por JS (también al cambiar de idioma).
  if (document.body) {
    new MutationObserver(scheduleVideos).observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- 2. Física de la portada: arranca congelada, sin quitar el juego ---------- */
  let autoFrozen = false;
  const syncPhysics = () => {
    const button = document.getElementById("physics-freeze-btn");
    const container = document.getElementById("floating-physics-container");
    if (!button || !container || isCalm() || container.classList.contains("is-arcade-active")) return;
    const frozen = button.classList.contains("is-frozen");
    if (isReduced() && !frozen) {
      button.click(); // congela y ordena las piezas en columna
      autoFrozen = true;
    } else if (!isReduced() && frozen && autoFrozen) {
      button.click(); // solo reanuda si la había congelado este script
      autoFrozen = false;
    } else if (!isReduced()) {
      autoFrozen = false;
    }
  };

  /* ---------- 3. Confeti: sin caída, aparece en pantalla y se desvanece ---------- */
  if (document.body) {
    new MutationObserver((records) => {
      if (!isReduced()) return;
      records.forEach((record) =>
        record.addedNodes.forEach((node) => {
          if (node.classList && node.classList.contains("pmm-conf")) {
            node.style.top = `${8 + Math.random() * 60}vh`;
          }
        }),
      );
    }).observe(document.body, { childList: true });
  }

  /* ---------- 4. Mascotas: quietas (logo, tarjetas de enfoque y peón del mapa) ---------- */
  const syncMascots = () => {
    try {
      const brand = document.querySelector(".brand-character");
      if (brand && typeof currentMascot !== "undefined" && isReduced()) brand.src = currentMascot.still;
      if (typeof syncFocusMascots === "function") syncFocusMascots();
    } catch {
      /* la mascota sigue funcionando aunque falle el refresco */
    }
    window.dispatchEvent(new CustomEvent("pmm:mascot-changed")); // el mapa de experiencia reevalúa el peón
  };

  /* ---------- Arranque y cambios en caliente ---------- */
  const apply = () => {
    syncVideos();
    syncPhysics();
    syncMascots();
  };

  document.addEventListener("pmm:reduce-motion", apply);
  document.addEventListener("pmm:calm", (event) => {
    if (event.detail && event.detail.on) autoFrozen = false;
    else apply(); // al salir del modo calma, vuelve a aplicar la preferencia manual
  });

  const init = () => {
    // main.js monta la física en DOMContentLoaded; este listener se registra después y corre después.
    apply();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.addEventListener("load", syncVideos);
})();

/* AJUSTES DE ACCESIBILIDAD · preferencias manuales compartidas entre páginas.
   Las clases se aplican temprano desde el <head>; aquí se sincronizan los controles
   y se notifica al módulo de movimiento reducido para pausar lo que corresponda. */
(() => {
  "use strict";
  const html = document.documentElement;
  const settings = {
    "reduce-motion": { className: "reduce-motion", storageKey: "pmm-reduce-motion" },
    "high-contrast": { className: "high-contrast", storageKey: "pmm-high-contrast" },
    "crt-enabled": { className: "crt-enabled", storageKey: "pmm-crt-enabled" },
  };
  const controls = [...document.querySelectorAll("[data-access-setting]")];
  if (!controls.length) return;

  const sync = () => controls.forEach((control) => {
    const setting = settings[control.dataset.accessSetting];
    if (setting) control.setAttribute("aria-pressed", String(html.classList.contains(setting.className)));
  });

  controls.forEach((control) => {
    const name = control.dataset.accessSetting;
    const setting = settings[name];
    if (!setting) return;
    control.addEventListener("click", () => {
      const enabled = !html.classList.contains(setting.className);
      html.classList.toggle(setting.className, enabled);
      try { localStorage.setItem(setting.storageKey, enabled ? "1" : "0"); } catch (e) {}
      sync();
      if (name === "reduce-motion") {
        document.dispatchEvent(new CustomEvent("pmm:reduce-motion", { detail: { on: enabled } }));
      }
    });
  });

  sync();
})();

/* RESTABLECIMIENTO GLOBAL · conserva las preferencias de interfaz del visitante. */
window.pmmResetProgress = () => {
  const english = document.documentElement.lang === "en";
  const confirmed = window.confirm(english
    ? "Deletes coins, trophies, purchased cursors and records. This action cannot be undone."
    : "Borra monedas, trofeos, punteros comprados y récords. Esta acción no se puede deshacer.");
  if (!confirmed) return false;

  const keys = [
    "pmm:coins", "pmm:trophies", "pmm:claimed", "pmm:cur_owned", "pmm:cur_eq",
    "pmm:pokes", "pmm:physics_record_beats", "pmm:physics_tracked_best",
    "pmm:played", "pmm:bricks_broken", "pmm:star_bursts", "physics_arcade_highscore",
  ];
  keys.forEach((key) => {
    try { localStorage.removeItem(key); } catch (e) { /* almacenamiento bloqueado */ }
  });
  try { sessionStorage.removeItem("pmm:session:experience-flags"); } catch (e) { /* almacenamiento bloqueado */ }
  window.dispatchEvent(new Event("pmm:progress-reset"));
  return true;
};