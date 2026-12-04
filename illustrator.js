"use strict";

/* --------------------------------------------------------------------------
   Chunky Duolingo-Style Vector SVG Object Illustrations
   (Relies on Fraction, PRESETS, GREEDY_STRATEGIES, STRATEGY_ORDER,
    solveAllStrategies from knapsack-core.js)
   -------------------------------------------------------------------------- */
const ITEM_SVGS = {
  laptop: `<svg viewBox="0 0 80 80" aria-hidden="true">
    <rect x="14" y="14" width="52" height="36" rx="8" fill="#16115E"/>
    <rect x="14" y="12" width="52" height="34" rx="8" fill="#3730AA"/>
    <rect x="19" y="17" width="42" height="24" rx="4" fill="#635BFF"/>
    <path d="M24 23h16M24 29h24M24 35h12" stroke="#FFC85C" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M8 50h64l-5 12H13z" fill="#262086"/>
    <rect x="8" y="47" width="64" height="7" rx="3.5" fill="#D6D5EC"/>
  </svg>`,
  camera: `<svg viewBox="0 0 80 80" aria-hidden="true">
    <rect x="24" y="14" width="18" height="10" rx="4" fill="#D99B26"/>
    <rect x="10" y="24" width="60" height="44" rx="12" fill="#D14320"/>
    <rect x="10" y="20" width="60" height="42" rx="12" fill="#FF653F"/>
    <circle cx="42" cy="41" r="15" fill="#FFFFFF"/>
    <circle cx="42" cy="41" r="10.5" fill="#3730AA"/>
    <circle cx="45" cy="38" r="3.5" fill="#FFFFFF"/>
    <circle cx="21" cy="30" r="4" fill="#FFC85C"/>
  </svg>`,
  drone: `<svg viewBox="0 0 80 80" aria-hidden="true">
    <line x1="18" y1="26" x2="62" y2="54" stroke="#16115E" stroke-width="6" stroke-linecap="round"/>
    <line x1="62" y1="26" x2="18" y2="54" stroke="#16115E" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="16" cy="22" rx="12" ry="4.5" fill="#635BFF"/>
    <ellipse cx="64" cy="22" rx="12" ry="4.5" fill="#635BFF"/>
    <ellipse cx="16" cy="56" rx="12" ry="4.5" fill="#635BFF"/>
    <ellipse cx="64" cy="56" rx="12" ry="4.5" fill="#635BFF"/>
    <rect x="24" y="28" width="32" height="24" rx="11" fill="#D99B26"/>
    <rect x="24" y="25" width="32" height="22" rx="11" fill="#FFC85C"/>
    <circle cx="40" cy="36" r="6" fill="#FFFFFF"/>
    <circle cx="40" cy="36" r="3" fill="#16115E"/>
  </svg>`,
  headphone: `<svg viewBox="0 0 80 80" aria-hidden="true">
    <path d="M18 44 C18 20, 62 20, 62 44" fill="none" stroke="#16115E" stroke-width="9" stroke-linecap="round"/>
    <path d="M18 44 C18 23, 62 23, 62 44" fill="none" stroke="#3730AA" stroke-width="5.5" stroke-linecap="round"/>
    <rect x="10" y="38" width="15" height="26" rx="7.5" fill="#D14320"/>
    <rect x="12" y="38" width="12" height="23" rx="6" fill="#FF653F"/>
    <rect x="55" y="38" width="15" height="26" rx="7.5" fill="#D14320"/>
    <rect x="56" y="38" width="12" height="23" rx="6" fill="#FF653F"/>
  </svg>`,
  powerbank: `<svg viewBox="0 0 80 80" aria-hidden="true">
    <rect x="22" y="14" width="36" height="56" rx="11" fill="#16115E"/>
    <rect x="22" y="10" width="36" height="54" rx="11" fill="#3730AA"/>
    <rect x="31" y="6" width="18" height="6" rx="3" fill="#A7A4D4"/>
    <path d="M43 21 L31 39 H41 L37 54 L49 36 H39 Z" fill="#FFC85C" stroke="#D99B26" stroke-width="1.5" stroke-linejoin="round"/>
  </svg>`,
  gold: `<svg viewBox="0 0 80 80" aria-hidden="true">
    <path d="M14 58 C14 34, 66 34, 66 58 C66 66, 14 66, 14 58 Z" fill="#D99B26"/>
    <path d="M16 55 C16 32, 64 32, 64 55 C64 63, 16 63, 16 55 Z" fill="#FFC85C"/>
    <circle cx="32" cy="48" r="6" fill="#FFE6A3"/>
    <circle cx="46" cy="51" r="5" fill="#FFE6A3"/>
    <path d="M40 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FF653F"/>
  </svg>`,
  spice: `<svg viewBox="0 0 80 80" aria-hidden="true">
    <path d="M18 42 C22 22, 58 22, 62 42 Z" fill="#FF653F"/>
    <path d="M28 42 C32 27, 48 27, 52 42 Z" fill="#FFC85C"/>
    <path d="M12 40 H68 C66 60, 54 66, 40 66 C26 66, 14 60, 12 40 Z" fill="#262086"/>
    <rect x="10" y="37" width="60" height="7" rx="3.5" fill="#3730AA"/>
  </svg>`,
  coffee: `<svg viewBox="0 0 80 80" aria-hidden="true">
    <rect x="18" y="18" width="44" height="50" rx="14" fill="#16115E"/>
    <rect x="18" y="14" width="44" height="48" rx="14" fill="#3730AA"/>
    <ellipse cx="40" cy="38" rx="11" ry="14" fill="#262086"/>
    <path d="M40 26 C36 34, 44 42, 40 50" fill="none" stroke="#FFC85C" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
  sugar: `<svg viewBox="0 0 80 80" aria-hidden="true">
    <rect x="16" y="28" width="48" height="36" rx="10" fill="#D14320"/>
    <rect x="16" y="22" width="48" height="34" rx="10" fill="#FF653F"/>
    <ellipse cx="40" cy="24" rx="22" ry="7" fill="#FFC85C"/>
    <path d="M25 38h14" stroke="#FFE6A3" stroke-width="4" stroke-linecap="round"/>
  </svg>`,
  gemA: `<svg viewBox="0 0 80 80" aria-hidden="true">
    <polygon points="40,10 66,30 56,66 24,66 14,30" fill="#262086"/>
    <polygon points="40,10 64,28 54,62 26,62 16,28" fill="#3730AA"/>
    <polygon points="40,16 54,28 40,42 26,28" fill="#9E99FF"/>
  </svg>`,
  gemB: `<svg viewBox="0 0 80 80" aria-hidden="true">
    <rect x="31" y="10" width="18" height="10" rx="4" fill="#D99B26"/>
    <circle cx="40" cy="44" r="24" fill="#D14320"/>
    <circle cx="40" cy="41" r="22" fill="#FF653F"/>
    <path d="M28 34 C28 27, 34 24, 40 24" fill="none" stroke="#FFD0C2" stroke-width="5" stroke-linecap="round"/>
  </svg>`,
  gemC: `<svg viewBox="0 0 80 80" aria-hidden="true">
    <polygon points="10,56 22,26 58,26 70,56" fill="#D99B26"/>
    <polygon points="13,52 24,24 56,24 67,52" fill="#FFC85C"/>
    <polygon points="26,28 54,28 49,36 31,36" fill="#FFF0BF"/>
  </svg>`
};

const LAYER_COLORS = ["#3730AA", "#FF653F", "#FFC85C", "#635BFF", "#16115E"];

function buildScenarioBundle(presetKey, strategyKey) {
  const raw = PRESETS[presetKey] || PRESETS.overflow;
  const capacity = Fraction.parse(raw.capacity);
  const baseItems = raw.items.map((item, idx) => {
    const value = Fraction.parse(item.value);
    const weight = Fraction.parse(item.weight);
    return {
      id: `it-${idx + 1}`,
      name: item.name,
      icon: item.icon || "gemA",
      rawValue: item.value,
      rawWeight: item.weight,
      originalIndex: idx,
      value,
      weight,
      ratio: value.div(weight)
    };
  });

  const allSolutions = solveAllStrategies(capacity, baseItems);
  const activeSol = allSolutions[strategyKey] || allSolutions.density;

  const steps = activeSol.trace.map((t) => ({
    ...t,
    color: t.colorIndex >= 0 ? LAYER_COLORS[t.colorIndex % LAYER_COLORS.length] : ""
  }));

  return {
    capacity,
    rawCapacity: raw.capacity,
    items: baseItems,
    ranked: activeSol.ranked,
    steps,
    strategy: activeSol.strategy,
    strategyKey: activeSol.strategyKey,
    totalValue: activeSol.totalValue,
    allSolutions
  };
}

/* --------------------------------------------------------------------------
   DOM References & State
   -------------------------------------------------------------------------- */
const dom = {
  topCapacityFill: document.getElementById("top-capacity-fill"),
  topCapacityLabel: document.getElementById("top-capacity-label"),
  scorePill: document.getElementById("score-pill"),
  scoreValue: document.getElementById("score-value"),
  presetChips: Array.from(document.querySelectorAll(".preset-chip")),
  strategyButtons: Array.from(document.querySelectorAll(".duo-strategy-btn")),
  scenePills: Array.from(document.querySelectorAll(".scene-pill")),
  scenePill2: document.getElementById("scene-pill-2"),
  speechBubble: document.getElementById("speech-bubble"),
  bubbleBadge: document.getElementById("bubble-badge"),
  bubbleText: document.getElementById("bubble-text"),
  bagStage: document.getElementById("bag-stage"),
  scorePopLayer: document.getElementById("score-pop-layer"),
  bagMouthAnchor: document.getElementById("bag-mouth-anchor"),
  bagSvg: document.getElementById("bag-svg"),
  bellyLayers: document.getElementById("belly-layers"),
  bagUsedText: document.getElementById("bag-used-text"),
  bagRemText: document.getElementById("bag-rem-text"),
  bagPctText: document.getElementById("bag-pct-text"),
  sliceCard: document.getElementById("slice-card"),
  sliceTitle: document.getElementById("slice-title"),
  sliceStage: document.getElementById("slice-stage"),
  sliceObjectBox: document.getElementById("slice-object-box"),
  sliceHalfLeft: document.getElementById("slice-half-left"),
  sliceHalfRight: document.getElementById("slice-half-right"),
  sliceKeepText: document.getElementById("slice-keep-text"),
  sliceDropText: document.getElementById("slice-drop-text"),
  shelfSubtitle: document.getElementById("shelf-subtitle"),
  shelfModePill: document.getElementById("shelf-mode-pill"),
  shelfGrid: document.getElementById("shelf-grid"),
  packedCount: document.getElementById("packed-count"),
  packedList: document.getElementById("packed-list"),
  duoCompareStrip: document.getElementById("duo-compare-strip"),
  modeInteractiveBtn: document.getElementById("mode-interactive-btn"),
  modeAutoplayBtn: document.getElementById("mode-autoplay-btn"),
  btnPrev: document.getElementById("btn-prev"),
  btnPlay: document.getElementById("btn-play"),
  btnNext: document.getElementById("btn-next"),
  btnReset: document.getElementById("btn-reset"),
  iconPlay: document.getElementById("icon-play"),
  iconPause: document.getElementById("icon-pause"),
  playLabel: document.getElementById("play-label")
};

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

const state = {
  presetKey: "overflow",
  strategyKey: "density",
  mode: "interactive",
  data: null,
  tileMap: new Map(),
  currentOrder: "input",
  processedIds: new Set(),
  showRatios: true,
  showRanks: false,
  spotlightId: null,
  activeScene: 1,
  isBusy: false,
  isAutoPlaying: false,
  autoQueueIndex: 0,
  autoSequence: [],
  timers: [],
  flights: []
};

function prefersReducedMotion() {
  return reducedMotionQuery.matches;
}

function addTimer(fn, delay) {
  const id = window.setTimeout(() => {
    state.timers = state.timers.filter((t) => t !== id);
    fn();
  }, delay);
  state.timers.push(id);
  return id;
}

function clearPendingAnimations() {
  state.timers.forEach((id) => window.clearTimeout(id));
  state.timers = [];
  state.flights.forEach((anim) => {
    try {
      anim.cancel();
    } catch (_) {
      /* no-op */
    }
  });
  state.flights = [];
  Array.from(document.querySelectorAll(".flying-object")).forEach((el) => el.remove());
  state.isBusy = false;
  dom.bagSvg.classList.remove("is-mouth-open", "is-swallow", "is-shake");
}

function setBubble(tone, badge, text) {
  dom.speechBubble.dataset.tone = tone;
  dom.bubbleBadge.textContent = badge;
  dom.bubbleText.textContent = text;
}

function setMood(mood) {
  dom.bagSvg.dataset.mood = mood;
  dom.bagStage.classList.toggle("is-celebrating", mood === "full");
}

function spawnFloatingScore(gainStr) {
  const badge = document.createElement("div");
  badge.className = "floating-score";
  badge.textContent = `+${gainStr} Poin!`;
  dom.scorePopLayer.innerHTML = "";
  dom.scorePopLayer.appendChild(badge);
}

/* --------------------------------------------------------------------------
   Strategy Copy Helpers
   -------------------------------------------------------------------------- */
function getInteractiveSubtitleHtml(strategyKey) {
  if (strategyKey === "profit") {
    return "Klik benda dengan <strong>Nilai (Profit) terbesar</strong> dulu!";
  }
  if (strategyKey === "weight") {
    return "Klik benda dengan <strong>Berat paling ringan (terkecil)</strong> dulu!";
  }
  return "Klik benda dengan <strong>Rasio (Nilai ÷ Berat)</strong> tertinggi dulu!";
}

function getInteractiveReadyPrompt(strategyKey) {
  if (strategyKey === "profit") {
    return "Mode Greedy by Profit: klik benda dengan Nilai paling besar untuk dimasukkan ke kantong!";
  }
  if (strategyKey === "weight") {
    return "Mode Greedy by Weight: klik benda yang Beratnya paling ringan dulu untuk mengisi kantong!";
  }
  return "Mode Greedy by Density: klik benda dengan Rasio (Nilai ÷ Berat) tertinggi dulu!";
}

function getWrongClickHint(expectedItem, clickedItem, strategyKey) {
  if (strategyKey === "profit") {
    return {
      badge: "CEK NILAI DULU!",
      text: `Ups! Pada Greedy by Profit, pilih Nilai terbesar dulu: ${expectedItem.name} (Nilai ${expectedItem.rawValue}) lebih besar daripada ${clickedItem.name} (Nilai ${clickedItem.rawValue})!`
    };
  }
  if (strategyKey === "weight") {
    return {
      badge: "CEK BERAT DULU!",
      text: `Ups! Pada Greedy by Weight, pilih yang paling ringan dulu: ${expectedItem.name} (Berat ${expectedItem.rawWeight}) lebih ringan daripada ${clickedItem.name} (Berat ${clickedItem.rawWeight})!`
    };
  }
  return {
    badge: "CEK RASIO DULU!",
    text: `Ups! ${expectedItem.name} punya Rasio lebih tinggi (${expectedItem.ratio.formatRatio(false)}) dibanding ${clickedItem.name} (${clickedItem.ratio.formatRatio(false)}). Pilih yang paling padat nilai!`
  };
}

function getFinalCelebrationCopy() {
  const solTotal = state.data.totalValue;
  const optTotal = state.data.allSolutions.density.totalValue;
  const isOptimal = solTotal.eq(optTotal);
  const skipped = state.data.steps.filter((s) => s.decision === "skipped");
  const skippedNote =
    skipped.length > 0
      ? ` ${skipped.map((s) => s.item.name).join(", ")} dilewati karena tas sudah penuh.`
      : "";

  if (state.strategyKey === "density") {
    return {
      tone: "good",
      badge: "KANTONG PENUH · OPTIMAL!",
      text: `Misi selesai! Greedy by Density mencapai nilai maksimum ${solTotal.formatID(4, false)} poin!${skippedNote}`
    };
  }

  if (isOptimal) {
    return {
      tone: "good",
      badge: "PENUH · SAMA OPTIMAL!",
      text: `Kantong penuh! Pada skenario ini ${state.data.strategy.label} juga mencapai nilai optimal ${solTotal.formatID(4, false)} poin.${skippedNote}`
    };
  }

  const diff = optTotal.sub(solTotal).formatID(4, false);
  return {
    tone: "warn",
    badge: "PENUH · BELUM OPTIMAL",
    text: `${state.data.strategy.label} menghasilkan ${solTotal.formatID(4, false)} poin, kalah -${diff} poin dari solusi optimal Greedy by Density (${optTotal.formatID(4, false)} poin)!${skippedNote}`
  };
}

/* --------------------------------------------------------------------------
   SVG Belly Gauge, Shelf Cards & 3-Strategy Scoreboard
   -------------------------------------------------------------------------- */
function createSvgEl(tag, attrs) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

function renderBellyLayers(takenSteps) {
  dom.bellyLayers.innerHTML = "";
  const totalHeight = 102;
  let bottomY = 258;

  takenSteps.forEach((step) => {
    const ratio = step.weightTaken.div(state.data.capacity).toNumber();
    const h = Math.max(4, ratio * totalHeight);
    const y = bottomY - h;

    const rect = createSvgEl("rect", {
      x: 52,
      y: y.toFixed(2),
      width: 156,
      height: (h + 0.8).toFixed(2),
      fill: step.color
    });
    dom.bellyLayers.appendChild(rect);

    if (h >= 16) {
      const textFill = step.color === "#FFC85C" ? "#16115E" : "#FFFFFF";
      const label = createSvgEl("text", {
        x: 130,
        y: (y + h / 2 + 4).toFixed(2),
        "text-anchor": "middle",
        fill: textFill,
        "font-family": "\"IBM Plex Sans\", sans-serif",
        "font-size": "11.5",
        "font-weight": "700"
      });
      label.textContent =
        step.decision === "partial"
          ? `${step.item.name} (${step.fraction.formatAsciiFraction()})`
          : step.item.name;
      dom.bellyLayers.appendChild(label);
    }

    bottomY = y;
  });
}

function renderDuoCompareStrip() {
  dom.duoCompareStrip.innerHTML = "";
  const optVal = state.data.allSolutions.density.totalValue;

  STRATEGY_ORDER.forEach((key) => {
    const meta = GREEDY_STRATEGIES[key];
    const sol = state.data.allSolutions[key];
    const isOptimal = sol.totalValue.eq(optVal);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "duo-compare-pill";
    if (key === state.strategyKey) btn.classList.add("is-selected");

    const head = document.createElement("span");
    head.className = "duo-compare-head";
    head.textContent = meta.label;

    const scoreRow = document.createElement("div");
    scoreRow.className = "duo-compare-score-row mono-num";

    const score = document.createElement("span");
    score.className = "duo-compare-score";
    score.textContent = `${sol.totalValue.formatID(4, false)} poin`;

    const tag = document.createElement("span");
    if (isOptimal) {
      tag.className = "duo-tag-opt";
      tag.textContent = "Optimal";
    } else {
      const diff = optVal.sub(sol.totalValue).formatID(4, false);
      tag.className = "duo-tag-diff";
      tag.textContent = `-${diff}`;
    }

    scoreRow.append(score, tag);
    btn.append(head, scoreRow);
    btn.addEventListener("click", () => setStrategy(key));
    dom.duoCompareStrip.appendChild(btn);
  });
}

function buildShelfTiles() {
  dom.shelfGrid.innerHTML = "";
  state.tileMap.clear();
  state.currentOrder = "input";

  const stepById = new Map(state.data.steps.map((s) => [s.item.id, s]));

  state.data.items.forEach((item) => {
    const step = stepById.get(item.id);
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "item-tile";
    tile.dataset.itemId = item.id;

    const rankEl = document.createElement("span");
    rankEl.className = "tile-rank mono-num";
    rankEl.textContent = `#${step.rank}`;

    const stampEl = document.createElement("span");
    stampEl.className = "tile-status-stamp";
    stampEl.hidden = true;

    const artEl = document.createElement("div");
    artEl.className = "tile-art";
    artEl.innerHTML = ITEM_SVGS[item.icon] || ITEM_SVGS.gemA;

    const nameEl = document.createElement("span");
    nameEl.className = "tile-name";
    nameEl.textContent = item.name;

    const statsRow = document.createElement("div");
    statsRow.className = "tile-stats mono-num";
    const valTag = document.createElement("span");
    valTag.className = "stat-tag stat-val";
    valTag.textContent = `Nilai ${item.rawValue}`;
    const wtTag = document.createElement("span");
    wtTag.className = "stat-tag stat-wt";
    wtTag.textContent = `Berat ${item.rawWeight}`;
    statsRow.append(valTag, wtTag);

    const ratioEl = document.createElement("div");
    ratioEl.className = "tile-ratio mono-num";

    tile.append(rankEl, stampEl, artEl, nameEl, statsRow, ratioEl);
    tile.addEventListener("click", () => handleTileClick(item.id));
    dom.shelfGrid.appendChild(tile);

    state.tileMap.set(item.id, { tile, rankEl, stampEl, artEl, valTag, wtTag, ratioEl, item, step });
  });
}

function reorderShelf(targetOrder, animateFlip) {
  if (state.currentOrder === targetOrder) return;
  const list = targetOrder === "ranked" ? state.data.ranked : state.data.items;

  const firstRects = new Map();
  if (animateFlip && !prefersReducedMotion()) {
    state.tileMap.forEach(({ tile }, id) => {
      firstRects.set(id, tile.getBoundingClientRect());
    });
  }

  list.forEach((it) => {
    const entry = state.tileMap.get(it.id);
    if (entry) dom.shelfGrid.appendChild(entry.tile);
  });
  state.currentOrder = targetOrder;

  if (!animateFlip || prefersReducedMotion()) return;

  state.tileMap.forEach(({ tile }, id) => {
    const prev = firstRects.get(id);
    const next = tile.getBoundingClientRect();
    if (!prev) return;
    const dx = prev.left - next.left;
    const dy = prev.top - next.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    tile.style.transition = "none";
    tile.style.transform = `translate(${dx}px, ${dy}px)`;
  });

  void dom.shelfGrid.offsetHeight;

  window.requestAnimationFrame(() => {
    state.tileMap.forEach(({ tile }) => {
      tile.style.transition = "";
      tile.style.transform = "";
    });
  });
}

function syncAllVisuals() {
  const processedSteps = state.data.steps.filter((s) => state.processedIds.has(s.item.id));
  const takenSteps = processedSteps.filter((s) => s.decision !== "skipped");

  let totalValue = Fraction.ZERO;
  let totalWeight = Fraction.ZERO;
  takenSteps.forEach((s) => {
    totalValue = totalValue.add(s.valueTaken);
    totalWeight = totalWeight.add(s.weightTaken);
  });
  const remaining = state.data.capacity.sub(totalWeight);
  const pct = totalWeight.div(state.data.capacity);
  const pctNum = Math.min(100, pct.toNumber() * 100);

  const capLabel = state.data.capacity.formatID(4, false);
  const usedLabel = totalWeight.formatID(4, false);

  dom.topCapacityFill.style.width = `${pctNum.toFixed(2)}%`;
  dom.topCapacityLabel.textContent = `${usedLabel} / ${capLabel}`;
  dom.scoreValue.textContent = totalValue.formatID(4, false);
  dom.bagUsedText.textContent = `${usedLabel} / ${capLabel}`;
  dom.bagRemText.textContent = remaining.formatID(4, false);
  dom.bagPctText.textContent = pct.formatPercent();

  if (dom.scenePill2) {
    dom.scenePill2.textContent =
      state.strategyKey === "profit"
        ? "2. Profit"
        : state.strategyKey === "weight"
          ? "2. Berat"
          : "2. Rasio";
  }

  dom.strategyButtons.forEach((btn) => {
    const isSel = btn.dataset.strategy === state.strategyKey;
    btn.classList.toggle("is-active", isSel);
    btn.setAttribute("aria-selected", String(isSel));
  });

  renderBellyLayers(takenSteps);
  renderDuoCompareStrip();

  // Update each item tile
  state.tileMap.forEach(({ tile, rankEl, stampEl, valTag, wtTag, ratioEl, item, step }) => {
    const isProcessed = state.processedIds.has(item.id);
    tile.classList.remove("is-packed", "is-packed-partial", "is-skipped", "is-spotlight", "is-wrong");

    const showThisRank = state.showRanks || (isProcessed && step.decision !== "skipped");
    rankEl.classList.toggle("is-visible", showThisRank);

    valTag.classList.toggle("is-criterion", state.strategyKey === "profit");
    wtTag.classList.toggle("is-criterion", state.strategyKey === "weight");

    if (state.showRatios) {
      ratioEl.textContent = `Rasio: ${item.ratio.formatRatio(false)}`;
      ratioEl.classList.add("is-lit");
      ratioEl.classList.toggle("is-criterion", state.strategyKey === "density");
    } else {
      ratioEl.textContent = "Rasio: ?";
      ratioEl.classList.remove("is-lit", "is-criterion");
    }

    if (state.spotlightId === item.id) {
      tile.classList.add("is-spotlight");
    }

    if (isProcessed) {
      stampEl.hidden = false;
      if (step.decision === "full") {
        tile.classList.add("is-packed");
        stampEl.className = "tile-status-stamp stamp-full";
        stampEl.textContent = "100% Masuk";
      } else if (step.decision === "partial") {
        tile.classList.add("is-packed-partial");
        stampEl.className = "tile-status-stamp stamp-partial";
        stampEl.textContent = `${step.fraction.formatAsciiFraction()} Masuk`;
      } else {
        tile.classList.add("is-skipped");
        stampEl.className = "tile-status-stamp stamp-skip";
        stampEl.textContent = "Tas Penuh";
      }
    } else {
      stampEl.hidden = true;
    }
  });

  // Update Packed Chips strip
  dom.packedCount.textContent = `${takenSteps.length} benda`;
  dom.packedList.innerHTML = "";
  if (takenSteps.length === 0) {
    const empty = document.createElement("span");
    empty.className = "packed-empty";
    empty.textContent = "Kantong masih kosong. Pilih atau putar animasi untuk mengisi!";
    dom.packedList.appendChild(empty);
  } else {
    takenSteps.forEach((step) => {
      const chip = document.createElement("div");
      chip.className = "packed-chip";
      chip.setAttribute("role", "listitem");

      const icon = document.createElement("span");
      icon.className = "packed-chip-icon";
      icon.innerHTML = ITEM_SVGS[step.item.icon] || ITEM_SVGS.gemA;

      const label = document.createElement("span");
      const amt = step.decision === "partial" ? step.fraction.formatAsciiFraction() : "100%";
      label.textContent = `${step.item.name} (${amt})`;

      const gain = document.createElement("span");
      gain.className = "packed-chip-gain mono-num";
      gain.textContent = `+${step.valueTaken.formatID(4, false)}`;

      chip.append(icon, label, gain);
      dom.packedList.appendChild(chip);
    });
  }

  dom.scenePills.forEach((pill) => {
    const s = Number(pill.dataset.scene);
    pill.classList.toggle("is-active", s === state.activeScene);
    pill.classList.toggle("is-done", s < state.activeScene);
    pill.setAttribute("aria-selected", String(s === state.activeScene));
  });

  updateDockControls();
}

/* --------------------------------------------------------------------------
   Parabolic Object Flight & Scissors Fractional Cut Choreography
   -------------------------------------------------------------------------- */
function flyElement(fromEl, toEl, svgHtml, durationMs, onFinish) {
  if (prefersReducedMotion() || typeof document.body.animate !== "function") {
    onFinish();
    return;
  }

  const start = fromEl.getBoundingClientRect();
  const end = toEl.getBoundingClientRect();

  const flyer = document.createElement("div");
  flyer.className = "flying-object";
  flyer.innerHTML = svgHtml;
  flyer.style.left = "0px";
  flyer.style.top = "0px";
  document.body.appendChild(flyer);

  const sx = start.left + start.width / 2 - 38;
  const sy = start.top + start.height / 2 - 38;
  const ex = end.left + end.width / 2 - 38;
  const ey = end.top + end.height / 2 - 38;
  const midX = (sx + ex) / 2;
  const midY = Math.min(sy, ey) - 72;

  const anim = flyer.animate(
    [
      { transform: `translate(${sx}px, ${sy}px) scale(1) rotate(0deg)`, opacity: 1 },
      { transform: `translate(${midX}px, ${midY}px) scale(1.16) rotate(-8deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${ex}px, ${ey}px) scale(0.42) rotate(6deg)`, opacity: 0.9 }
    ],
    { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
  );

  state.flights.push(anim);
  anim.onfinish = () => {
    state.flights = state.flights.filter((a) => a !== anim);
    flyer.remove();
    onFinish();
  };
}

function triggerBagSwallow(step) {
  dom.bagSvg.classList.remove("is-mouth-open", "is-swallow");
  void dom.bagSvg.offsetWidth;
  dom.bagSvg.classList.add("is-swallow");
  setMood("eating");

  dom.scorePill.classList.remove("is-pop");
  void dom.scorePill.offsetWidth;
  dom.scorePill.classList.add("is-pop");

  spawnFloatingScore(step.valueTaken.formatID(4, false));
}

function finalizeIfBagFull() {
  const nextSelectable = getNextExpectedStep();
  if (nextSelectable) return false;

  const skipped = state.data.steps.filter((s) => s.decision === "skipped");
  skipped.forEach((s) => state.processedIds.add(s.item.id));
  state.activeScene = 6;
  setMood("full");

  const finalCopy = getFinalCelebrationCopy();
  setBubble(finalCopy.tone, finalCopy.badge, finalCopy.text);
  syncAllVisuals();
  return true;
}

function animatePackStep(step, onComplete) {
  const entry = state.tileMap.get(step.item.id);
  if (!entry) {
    if (onComplete) onComplete();
    return;
  }

  state.isBusy = true;
  state.spotlightId = step.item.id;
  syncAllVisuals();

  const svgMarkup = ITEM_SVGS[step.item.icon] || ITEM_SVGS.gemA;

  if (step.decision === "full") {
    state.activeScene = 4;
    dom.sliceCard.hidden = true;
    dom.bagSvg.classList.add("is-mouth-open");
    setBubble(
      "good",
      `AMBIL UTUH #${step.rank}`,
      `${step.item.name} (berat ${step.item.weight.formatID(4, false)}) muat di sisa ruang ${step.remainingBefore.formatID(4, false)}! Masuk 100%!`
    );

    flyElement(entry.artEl, dom.bagMouthAnchor, svgMarkup, 540, () => {
      state.processedIds.add(step.item.id);
      state.spotlightId = null;
      triggerBagSwallow(step);
      syncAllVisuals();

      addTimer(() => {
        const done = finalizeIfBagFull();
        if (!done) setMood("idle");
        state.isBusy = false;
        if (onComplete) onComplete();
      }, 480);
    });
    return;
  }

  // Partial item: fly to Scissors Slice Stage, cut SVG in two, then fly kept slice into bag
  state.activeScene = 5;
  const keepPctNum = step.fraction.toNumber() * 100;
  const visualCutPct = Math.max(28, Math.min(72, keepPctNum));
  const dropFrac = Fraction.ONE.sub(step.fraction);

  dom.sliceCard.hidden = false;
  dom.sliceStage.classList.remove("is-sliced", "is-launched");
  dom.sliceObjectBox.style.setProperty("--cut-pct", `${visualCutPct}%`);
  dom.sliceTitle.textContent = `${step.item.name} · Diambil ${step.fraction.formatAsciiFraction()} (${step.fraction.formatPercent()})`;
  dom.sliceHalfLeft.innerHTML = svgMarkup;
  dom.sliceHalfRight.innerHTML = svgMarkup;
  dom.sliceKeepText.textContent = `Masuk tas: ${step.fraction.formatAsciiFraction()} (+${step.valueTaken.formatID(4, false)} poin)`;
  dom.sliceDropText.textContent = `Sisa tertinggal: ${dropFrac.formatAsciiFraction()}`;

  setMood("slicing");
  setBubble(
    "warn",
    "POTONG PECAHAN!",
    `Berat ${step.item.name} (${step.item.weight.formatID(4, false)}) melebihi sisa ruang (${step.remainingBefore.formatID(4, false)})! Kita gunting ${step.fraction.formatAsciiFraction()} bagian saja!`
  );

  flyElement(entry.artEl, dom.sliceObjectBox, svgMarkup, 400, () => {
    addTimer(() => {
      dom.sliceStage.classList.add("is-sliced");

      addTimer(() => {
        dom.bagSvg.classList.add("is-mouth-open");
        const clippedSvg = `<div style="width:100%;height:100%;clip-path:inset(0 ${(100 - visualCutPct).toFixed(1)}% 0 0)">${svgMarkup}</div>`;
        dom.sliceStage.classList.add("is-launched");

        flyElement(dom.sliceObjectBox, dom.bagMouthAnchor, clippedSvg, 480, () => {
          state.processedIds.add(step.item.id);
          state.spotlightId = null;
          triggerBagSwallow(step);
          syncAllVisuals();

          addTimer(() => {
            finalizeIfBagFull();
            state.isBusy = false;
            if (onComplete) onComplete();
          }, 520);
        });
      }, prefersReducedMotion() ? 40 : 680);
    }, prefersReducedMotion() ? 20 : 220);
  });
}

/* --------------------------------------------------------------------------
   Interactive Game Mode (Grades Clicks Against Active Greedy Strategy)
   -------------------------------------------------------------------------- */
function getNextExpectedStep() {
  if (!state.data) return null;
  return state.data.steps.find(
    (s) => !state.processedIds.has(s.item.id) && s.decision !== "skipped"
  );
}

function handleTileClick(itemId) {
  if (state.isBusy) return;

  if (state.isAutoPlaying) {
    stopAutoPlay();
    setMode("interactive", false);
  }

  if (state.processedIds.has(itemId)) return;

  state.showRatios = true;
  const expected = getNextExpectedStep();
  if (!expected) return;

  const clickedEntry = state.tileMap.get(itemId);
  if (!clickedEntry) return;

  // Reject if expected strictly outranks clicked under active strategy
  if (state.data.strategy.compareItems(expected.item, clickedEntry.item) < 0) {
    clickedEntry.tile.classList.remove("is-wrong");
    void clickedEntry.tile.offsetWidth;
    clickedEntry.tile.classList.add("is-wrong");

    dom.bagSvg.classList.remove("is-shake");
    void dom.bagSvg.offsetWidth;
    dom.bagSvg.classList.add("is-shake");
    setMood("wrong");

    const hint = getWrongClickHint(expected.item, clickedEntry.item, state.strategyKey);
    setBubble("error", hint.badge, hint.text);

    addTimer(() => {
      if (!state.isBusy) setMood("idle");
    }, 1100);
    return;
  }

  animatePackStep(clickedEntry.step);
}

/* --------------------------------------------------------------------------
   Auto-Play 6-Scene Storyboard Engine & Step Navigation
   -------------------------------------------------------------------------- */
function buildAutoSequence() {
  const seq = [];
  const capStr = state.data.rawCapacity.includes("/")
    ? `${state.data.rawCapacity} (${state.data.capacity.formatID(4, false)})`
    : state.data.capacity.formatID(4, false);
  const strat = state.data.strategy;

  // Step 0: Adegan 1 - Intro
  seq.push({
    scene: 1,
    type: "snapshot",
    order: "input",
    showRatios: state.strategyKey !== "density",
    showRanks: false,
    processedCount: 0,
    hideSlice: true,
    mood: "idle",
    tone: "info",
    badge: `ADEGAN 1 · ${strat.label.toUpperCase()}`,
    text: `Kapasitas kantong ${capStr} satuan. Kita akan mengujinya dengan strategi ${strat.label} (${strat.sub})!`,
    delayAfter: 2300
  });

  // Step 1: Adegan 2 - Criterion Check
  const scene2Text =
    state.strategyKey === "profit"
      ? "Pada Greedy by Profit, program fokus mencari benda dengan Nilai terbesar lebih dulu tanpa memedulikan beratnya."
      : state.strategyKey === "weight"
        ? "Pada Greedy by Weight, program fokus memilih benda yang Beratnya paling ringan lebih dulu agar muat banyak."
        : "Pada Greedy by Density, program menghitung Rasio Nilai ÷ Berat eksak (BigInt) untuk mencari benda paling padat nilai!";

  seq.push({
    scene: 2,
    type: "snapshot",
    order: "input",
    showRatios: true,
    showRanks: false,
    processedCount: 0,
    hideSlice: true,
    mood: "idle",
    tone: "info",
    badge: `ADEGAN 2 · CEK ${strat.sub.toUpperCase()}`,
    text: scene2Text,
    delayAfter: 2500
  });

  // Step 2: Adegan 3 - Sort FLIP
  seq.push({
    scene: 3,
    type: "snapshot",
    order: "ranked",
    flip: true,
    showRatios: true,
    showRanks: true,
    processedCount: 0,
    hideSlice: true,
    mood: "idle",
    tone: "good",
    badge: "ADEGAN 3 · URUTKAN PRIORITAS",
    text: `${strat.selectionNote}. Sekarang benda tersusun dari #1 sampai #${state.data.items.length}!`,
    delayAfter: 2400
  });

  // Steps for packing each non-skipped item (Adegan 4 & 5)
  state.data.steps.forEach((step, idx) => {
    if (step.decision === "skipped") return;
    seq.push({
      scene: step.decision === "full" ? 4 : 5,
      type: "pack",
      step,
      processedBeforeCount: idx,
      delayAfter: 900
    });
  });

  // Final Celebration / Comparison Snapshot (Adegan 6)
  const finalCopy = getFinalCelebrationCopy();
  seq.push({
    scene: 6,
    type: "snapshot",
    order: "ranked",
    showRatios: true,
    showRanks: true,
    processedCount: state.data.steps.length,
    hideSlice: false,
    mood: "full",
    tone: finalCopy.tone,
    badge: finalCopy.badge,
    text: finalCopy.text,
    delayAfter: 1800
  });

  return seq;
}

function applySnapshotStep(entry, animateFlip = false) {
  clearPendingAnimations();
  reorderShelf(entry.order, Boolean(entry.flip && animateFlip));
  state.showRatios = entry.showRatios;
  state.showRanks = entry.showRanks;
  state.spotlightId = null;
  state.activeScene = entry.scene;

  state.processedIds.clear();
  state.data.steps.slice(0, entry.processedCount).forEach((s) => state.processedIds.add(s.item.id));

  if (entry.hideSlice) {
    dom.sliceCard.hidden = true;
  } else {
    const partial = state.data.steps
      .slice(0, entry.processedCount)
      .find((s) => s.decision === "partial");
    if (partial) {
      const keepPctNum = partial.fraction.toNumber() * 100;
      const visualCutPct = Math.max(28, Math.min(72, keepPctNum));
      const dropFrac = Fraction.ONE.sub(partial.fraction);
      const svgMarkup = ITEM_SVGS[partial.item.icon] || ITEM_SVGS.gemA;
      dom.sliceCard.hidden = false;
      dom.sliceStage.classList.add("is-sliced", "is-launched");
      dom.sliceObjectBox.style.setProperty("--cut-pct", `${visualCutPct}%`);
      dom.sliceTitle.textContent = `${partial.item.name} · Diambil ${partial.fraction.formatAsciiFraction()} (${partial.fraction.formatPercent()})`;
      dom.sliceHalfLeft.innerHTML = svgMarkup;
      dom.sliceHalfRight.innerHTML = svgMarkup;
      dom.sliceKeepText.textContent = `Masuk tas: ${partial.fraction.formatAsciiFraction()} (+${partial.valueTaken.formatID(4, false)} poin)`;
      dom.sliceDropText.textContent = `Sisa tertinggal: ${dropFrac.formatAsciiFraction()}`;
    } else {
      dom.sliceCard.hidden = true;
    }
  }

  setMood(entry.mood);
  setBubble(entry.tone, entry.badge, entry.text);
  syncAllVisuals();
}

function runAutoStep(index) {
  if (!state.isAutoPlaying) return;
  if (index >= state.autoSequence.length) {
    state.isAutoPlaying = false;
    updateDockControls();
    return;
  }

  state.autoQueueIndex = index;
  const item = state.autoSequence[index];

  if (item.type === "snapshot") {
    applySnapshotStep(item, true);
    addTimer(() => runAutoStep(index + 1), prefersReducedMotion() ? 700 : item.delayAfter);
  } else if (item.type === "pack") {
    reorderShelf("ranked", false);
    state.showRatios = true;
    state.showRanks = true;
    state.processedIds.clear();
    state.data.steps.slice(0, item.processedBeforeCount).forEach((s) => state.processedIds.add(s.item.id));
    syncAllVisuals();

    animatePackStep(item.step, () => {
      if (!state.isAutoPlaying) return;
      addTimer(() => runAutoStep(index + 1), prefersReducedMotion() ? 400 : item.delayAfter);
    });
  }
}

function startAutoPlay(fromStart = false) {
  setMode("autoplay", false);
  clearPendingAnimations();
  if (fromStart || state.autoQueueIndex >= state.autoSequence.length - 1) {
    state.autoQueueIndex = 0;
  }
  state.isAutoPlaying = true;
  updateDockControls();
  runAutoStep(state.autoQueueIndex);
}

function stopAutoPlay() {
  state.isAutoPlaying = false;
  clearPendingAnimations();
  updateDockControls();
}

function jumpToScene(sceneNum) {
  stopAutoPlay();
  const idx = state.autoSequence.findIndex((s) => s.scene === sceneNum);
  if (idx === -1) return;
  state.autoQueueIndex = idx;
  const target = state.autoSequence[idx];

  if (target.type === "snapshot") {
    applySnapshotStep(target, true);
  } else {
    reorderShelf("ranked", true);
    state.showRatios = true;
    state.showRanks = true;
    state.processedIds.clear();
    state.data.steps.slice(0, target.processedBeforeCount).forEach((s) => state.processedIds.add(s.item.id));
    syncAllVisuals();
    animatePackStep(target.step);
  }
}

function stepForward() {
  if (state.isBusy) return;
  if (state.isAutoPlaying) stopAutoPlay();

  if (state.mode === "interactive") {
    const next = getNextExpectedStep();
    if (next) animatePackStep(next);
    return;
  }

  const nextIdx = Math.min(state.autoSequence.length - 1, state.autoQueueIndex + 1);
  state.autoQueueIndex = nextIdx;
  const target = state.autoSequence[nextIdx];
  if (target.type === "snapshot") {
    applySnapshotStep(target, true);
  } else {
    reorderShelf("ranked", false);
    state.showRatios = true;
    state.showRanks = true;
    state.processedIds.clear();
    state.data.steps.slice(0, target.processedBeforeCount).forEach((s) => state.processedIds.add(s.item.id));
    syncAllVisuals();
    animatePackStep(target.step);
  }
}

function stepBackward() {
  stopAutoPlay();

  if (state.mode === "interactive") {
    const packedInRankOrder = state.data.steps.filter(
      (s) => state.processedIds.has(s.item.id) && s.decision !== "skipped"
    );
    if (packedInRankOrder.length === 0) return;
    state.data.steps
      .filter((s) => s.decision === "skipped")
      .forEach((s) => state.processedIds.delete(s.item.id));
    const lastPacked = packedInRankOrder[packedInRankOrder.length - 1];
    state.processedIds.delete(lastPacked.item.id);
    dom.sliceCard.hidden = true;
    state.activeScene = packedInRankOrder.length <= 1 ? 2 : 4;
    setMood("idle");
    setBubble("info", "LANGKAH DIBATALKAN", `${lastPacked.item.name} dikeluarkan kembali ke rak.`);
    syncAllVisuals();
    return;
  }

  const prevIdx = Math.max(0, state.autoQueueIndex - 1);
  state.autoQueueIndex = prevIdx;
  const target = state.autoSequence[prevIdx];
  if (target.type === "snapshot") {
    applySnapshotStep(target, true);
  } else {
    applySnapshotStep(
      {
        scene: target.scene,
        order: "ranked",
        showRatios: true,
        showRanks: true,
        processedCount: target.processedBeforeCount + 1,
        hideSlice: target.step.decision !== "partial",
        mood: "idle",
        tone: "good",
        badge: `LANGKAH #${target.step.rank}`,
        text: `${target.step.item.name} masuk ke kantong (+${target.step.valueTaken.formatID(4, false)} poin).`
      },
      false
    );
  }
}

function updateDockControls() {
  dom.modeInteractiveBtn.classList.toggle("is-active", state.mode === "interactive");
  dom.modeAutoplayBtn.classList.toggle("is-active", state.mode === "autoplay");
  dom.shelfModePill.textContent = state.mode === "interactive" ? "Mode Main" : "Auto-Play";
  dom.shelfSubtitle.innerHTML =
    state.mode === "interactive"
      ? getInteractiveSubtitleHtml(state.strategyKey)
      : `Tonton urutan otomatis ${GREEDY_STRATEGIES[state.strategyKey].label}!`;

  dom.iconPlay.hidden = state.isAutoPlaying;
  dom.iconPause.hidden = !state.isAutoPlaying;
  dom.playLabel.textContent = state.isAutoPlaying ? "Jeda" : "Tonton Animasi";

  if (state.mode === "interactive") {
    const anyPacked = state.processedIds.size > 0;
    const hasNext = Boolean(getNextExpectedStep());
    dom.btnPrev.disabled = !anyPacked;
    dom.btnNext.disabled = !hasNext;
  } else {
    dom.btnPrev.disabled = state.autoQueueIndex <= 0;
    dom.btnNext.disabled = state.autoQueueIndex >= state.autoSequence.length - 1;
  }
}

function setMode(mode, resetStage = true) {
  state.mode = mode;
  if (!resetStage) {
    updateDockControls();
    return;
  }
  stopAutoPlay();

  if (mode === "interactive") {
    reorderShelf("input", true);
    state.processedIds.clear();
    state.showRatios = true;
    state.showRanks = false;
    state.spotlightId = null;
    state.activeScene = 2;
    dom.sliceCard.hidden = true;
    setMood("idle");
    setBubble("info", "GILIRANMU!", getInteractiveReadyPrompt(state.strategyKey));
    syncAllVisuals();
  } else {
    startAutoPlay(true);
  }
}

function rebuildDataAndStage() {
  stopAutoPlay();
  state.data = buildScenarioBundle(state.presetKey, state.strategyKey);
  state.autoSequence = buildAutoSequence();
  state.autoQueueIndex = 0;
  state.processedIds.clear();
  state.spotlightId = null;
  dom.sliceCard.hidden = true;

  dom.presetChips.forEach((chip) => {
    chip.classList.toggle("is-active", chip.dataset.preset === state.presetKey);
  });

  buildShelfTiles();

  if (state.mode === "autoplay") {
    startAutoPlay(true);
  } else {
    state.showRatios = true;
    state.showRanks = false;
    state.activeScene = 2;
    setMood("idle");
    setBubble("info", "SIAP DIISI!", getInteractiveReadyPrompt(state.strategyKey));
    syncAllVisuals();
  }
}

function loadScenario(presetKey) {
  state.presetKey = presetKey;
  rebuildDataAndStage();
}

function setStrategy(strategyKey) {
  if (!GREEDY_STRATEGIES[strategyKey]) return;
  state.strategyKey = strategyKey;
  rebuildDataAndStage();
}

/* --------------------------------------------------------------------------
   Event Listeners & Bootstrap
   -------------------------------------------------------------------------- */
dom.presetChips.forEach((chip) => {
  chip.addEventListener("click", () => loadScenario(chip.dataset.preset));
});

dom.strategyButtons.forEach((btn) => {
  btn.addEventListener("click", () => setStrategy(btn.dataset.strategy));
});

dom.scenePills.forEach((pill) => {
  pill.addEventListener("click", () => {
    state.mode = "autoplay";
    jumpToScene(Number(pill.dataset.scene));
  });
});

dom.modeInteractiveBtn.addEventListener("click", () => setMode("interactive", true));
dom.modeAutoplayBtn.addEventListener("click", () => setMode("autoplay", true));

dom.btnPlay.addEventListener("click", () => {
  if (state.isAutoPlaying) {
    stopAutoPlay();
  } else {
    startAutoPlay(state.mode !== "autoplay");
  }
});

dom.btnPrev.addEventListener("click", stepBackward);
dom.btnNext.addEventListener("click", stepForward);

dom.btnReset.addEventListener("click", () => {
  if (state.mode === "autoplay") {
    startAutoPlay(true);
  } else {
    setMode("interactive", true);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.target.tagName === "BUTTON" && event.key === " ") return;
  if (event.key === " ") {
    event.preventDefault();
    dom.btnPlay.click();
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    stepForward();
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    stepBackward();
  }
});

rebuildDataAndStage();
