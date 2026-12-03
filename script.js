"use strict";

/**
 * Aritmetika bilangan rasional (pecahan) eksak berbasis BigInt.
 * Mencegah galat presisi floating-point saat membandingkan rasio greedy dan menjumlahkan nilai.
 */
function absBigInt(n) {
  return n < 0n ? -n : n;
}

function gcdBigInt(a, b) {
  let x = absBigInt(a);
  let y = absBigInt(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

function formatIndonesianInteger(intStr) {
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

const VULGAR_FRACTIONS = {
  "1/2": "½",
  "1/3": "⅓",
  "2/3": "⅔",
  "1/4": "¼",
  "3/4": "¾",
  "1/5": "⅕",
  "2/5": "⅖",
  "3/5": "⅗",
  "4/5": "⅘",
  "1/6": "⅙",
  "5/6": "⅚",
  "1/8": "⅛",
  "3/8": "⅜",
  "5/8": "⅝",
  "7/8": "⅞"
};

class Fraction {
  /**
   * @param {bigint} num
   * @param {bigint} den
   */
  constructor(num, den = 1n) {
    if (den === 0n) {
      throw new Error("Pembagian dengan nol pada Fraction");
    }
    if (den < 0n) {
      num = -num;
      den = -den;
    }
    if (num === 0n) {
      this.num = 0n;
      this.den = 1n;
      return;
    }
    const g = gcdBigInt(num, den);
    this.num = num / g;
    this.den = den / g;
  }

  /**
   * Mem-parsing bilangan bulat, desimal (titik/koma), atau pecahan "a/b" menjadi Fraction eksak.
   * @param {string} raw
   * @returns {Fraction|null}
   */
  static parse(raw) {
    if (typeof raw !== "string") return null;
    const cleaned = raw.trim().replace(/,/g, ".");
    if (!cleaned) return null;

    if (cleaned.includes("/")) {
      const parts = cleaned.split("/");
      if (parts.length !== 2) return null;
      const top = Fraction.parseDecimal(parts[0].trim());
      const bottom = Fraction.parseDecimal(parts[1].trim());
      if (!top || !bottom || bottom.num === 0n) return null;
      return top.div(bottom);
    }

    return Fraction.parseDecimal(cleaned);
  }

  /**
   * Mem-parsing string desimal/bulat/notasi ilmiah ke Fraction eksak.
   * @param {string} str
   * @returns {Fraction|null}
   */
  static parseDecimal(str) {
    const match = /^([+-])?(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/.exec(str);
    if (!match) return null;

    const sign = match[1] === "-" ? -1n : 1n;
    const intPart = match[2] || "0";
    const fracPart = match[3] || match[4] || "";
    const exp = match[5] ? parseInt(match[5], 10) : 0;

    if (!Number.isFinite(exp) || Math.abs(exp) > 100) return null;

    const digits = BigInt(intPart + fracPart);
    const scale = exp - fracPart.length;

    if (scale >= 0) {
      return new Fraction(sign * digits * (10n ** BigInt(scale)), 1n);
    }
    return new Fraction(sign * digits, 10n ** BigInt(-scale));
  }

  add(other) {
    return new Fraction(
      this.num * other.den + other.num * this.den,
      this.den * other.den
    );
  }

  sub(other) {
    return new Fraction(
      this.num * other.den - other.num * this.den,
      this.den * other.den
    );
  }

  mul(other) {
    return new Fraction(this.num * other.num, this.den * other.den);
  }

  div(other) {
    if (other.num === 0n) {
      throw new Error("Pembagian dengan nol");
    }
    return new Fraction(this.num * other.den, this.den * other.num);
  }

  compare(other) {
    const left = this.num * other.den;
    const right = other.num * this.den;
    if (left < right) return -1;
    if (left > right) return 1;
    return 0;
  }

  gtZero() {
    return this.num > 0n;
  }

  lte(other) {
    return this.compare(other) <= 0;
  }

  eq(other) {
    return this.num === other.num && this.den === other.den;
  }

  /**
   * Format angka standar dengan titik desimal (khusus untuk CSS & atribut numerik).
   */
  formatRawDecimal(maxDecimals = 4, fixed = false) {
    const negative = this.num < 0n;
    const n = absBigInt(this.num);
    const d = this.den;
    const factor = 10n ** BigInt(maxDecimals);

    const scaled = (n * factor * 2n + d) / (2n * d);
    const intPart = scaled / factor;
    const fracPart = scaled % factor;

    const signStr = negative && scaled > 0n ? "-" : "";

    if (maxDecimals === 0) {
      return signStr + intPart.toString();
    }

    let fracStr = fracPart.toString().padStart(maxDecimals, "0");
    if (!fixed) {
      fracStr = fracStr.replace(/0+$/, "");
      if (!fracStr) return signStr + intPart.toString();
    }
    return `${signStr}${intPart.toString()}.${fracStr}`;
  }

  /**
   * Format angka sesuai konvensi Bahasa Indonesia (pemisah ribuan '.' dan desimal ',').
   */
  formatID(maxDecimals = 2, fixed = false) {
    const raw = this.formatRawDecimal(maxDecimals, fixed);
    const isNegative = raw.startsWith("-");
    const unsigned = isNegative ? raw.slice(1) : raw;
    const [intPart, fracPart] = unsigned.split(".");
    const formattedInt = formatIndonesianInteger(intPart);
    const sign = isNegative ? "-" : "";
    return fracPart ? `${sign}${formattedInt},${fracPart}` : `${sign}${formattedInt}`;
  }

  /**
   * Format rasio nilai/berat (2 desimal, atau hingga 4 desimal jika < 0,01).
   */
  formatRatio() {
    if (this.num > 0n && this.mul(new Fraction(100n, 1n)).compare(Fraction.ONE) < 0) {
      return this.formatID(4, false);
    }
    return this.formatID(2, true);
  }

  /**
   * Format persentase Indonesia (contoh: "100%", "66,7%").
   */
  formatPercent() {
    return `${this.mul(new Fraction(100n, 1n)).formatID(1, false)}%`;
  }

  /**
   * Representasi pecahan ringkas yang mudah dibaca (contoh: "⅔", "3/7", atau "37,5%").
   */
  formatPrettyFraction() {
    const key = `${this.num}/${this.den}`;
    if (VULGAR_FRACTIONS[key]) {
      return VULGAR_FRACTIONS[key];
    }
    if (this.den <= 100n) {
      return key;
    }
    return `${this.formatPercent()} (${this.formatID(3, false)})`;
  }
}

Fraction.ZERO = new Fraction(0n, 1n);
Fraction.ONE = new Fraction(1n, 1n);

/* Palet kategori berbasis kombinasi warna #16115E, #3730AA, #FF653F, #FFC85C */
const PALETTE = [
  "#3730AA",
  "#FF653F",
  "#FFC85C",
  "#16115E",
  "#635BFF",
  "#E04368",
  "#F59E0B",
  "#5A5599"
];

const PRESETS = {
  classic: {
    capacity: "50",
    items: [
      { name: "Barang A", value: "60", weight: "10" },
      { name: "Barang B", value: "100", weight: "20" },
      { name: "Barang C", value: "120", weight: "30" }
    ]
  },
  fraction: {
    capacity: "15/2",
    items: [
      { name: "Emas Bubuk", value: "45", weight: "5/2" },
      { name: "Rempah Pilihan", value: "28", weight: "7/2" },
      { name: "Kopi Arabika", value: "18", weight: "3" },
      { name: "Gula Aren", value: "12", weight: "4" }
    ]
  },
  overflow: {
    capacity: "40",
    items: [
      { name: "Laptop", value: "180", weight: "12" },
      { name: "Kamera", value: "150", weight: "15" },
      { name: "Drone", value: "160", weight: "20" },
      { name: "Headphone", value: "90", weight: "10" },
      { name: "Powerbank", value: "50", weight: "8" }
    ]
  },
  fitall: {
    capacity: "100",
    items: [
      { name: "Buku Teks", value: "80", weight: "20" },
      { name: "Tablet", value: "150", weight: "15" },
      { name: "Alat Tulis", value: "40", weight: "10" }
    ]
  }
};

const DEFAULT_HINT_HTML =
  'Barang dapat dipecah menjadi bagian lebih kecil. Nilai dan berat harus lebih dari 0. Tekan <kbd class="kbd">Enter</kbd> untuk langsung menghitung.';
const DEFAULT_TOOLTIP = "Arahkan kursor atau fokus pada segmen untuk melihat rincian tiap barang.";

const dom = {
  presetButtons: Array.from(document.querySelectorAll("[data-preset]")),
  errorSummary: document.getElementById("error-summary"),
  errorSummaryList: document.getElementById("error-summary-list"),
  capacityInput: document.getElementById("capacity-input"),
  capacityBox: document.getElementById("capacity-input-box"),
  capacityError: document.getElementById("capacity-error"),
  itemsList: document.getElementById("items-list"),
  itemsCount: document.getElementById("items-count"),
  addItemBtn: document.getElementById("add-item-btn"),
  autoCalcCheckbox: document.getElementById("auto-calc-checkbox"),
  calculateBtn: document.getElementById("calculate-btn"),
  resetBtn: document.getElementById("reset-btn"),
  formFeedback: document.getElementById("form-feedback"),
  solutionStatus: document.getElementById("solution-status"),
  solutionStatusText: document.getElementById("solution-status-text"),
  heroMetric: document.getElementById("hero-metric"),
  totalValue: document.getElementById("total-value"),
  totalValueCaption: document.getElementById("total-value-caption"),
  weightUsed: document.getElementById("weight-used"),
  itemsSelected: document.getElementById("items-selected"),
  capacityPercent: document.getElementById("capacity-percent"),
  capacityBar: document.getElementById("capacity-bar"),
  barTooltip: document.getElementById("bar-tooltip"),
  selectedItemsList: document.getElementById("selected-items-list"),
  fractionalNote: document.getElementById("fractional-note"),
  traceTableBody: document.getElementById("trace-table-body"),
  toastRegion: document.getElementById("toast-region"),
  navLinks: Array.from(document.querySelectorAll(".nav-link"))
};

let rowSequence = 0;
let toastTimer = null;

function getPaletteColor(index) {
  return PALETTE[index % PALETTE.length];
}

function nextDefaultItemName(index) {
  if (index < 26) {
    return `Barang ${String.fromCharCode(65 + index)}`;
  }
  return `Barang ${index + 1}`;
}

/* --------------------------------------------------------------------------
   Status, Feedback & Inline Error Helpers
   -------------------------------------------------------------------------- */
function setStatus(state, label) {
  dom.solutionStatus.classList.remove("status-pending", "status-error");
  if (state === "pending") {
    dom.solutionStatus.classList.add("status-pending");
  } else if (state === "error") {
    dom.solutionStatus.classList.add("status-error");
  }
  dom.solutionStatusText.textContent = label;
}

function setHint(message, isError = false) {
  dom.formFeedback.classList.toggle("is-error", isError);
  if (isError) {
    dom.formFeedback.textContent = message;
  } else {
    dom.formFeedback.innerHTML = DEFAULT_HINT_HTML;
  }
}

function setFieldError(inputEl, boxEl, errorEl, message) {
  if (message) {
    boxEl.classList.add("is-invalid");
    inputEl.setAttribute("aria-invalid", "true");
    errorEl.textContent = message;
    errorEl.hidden = false;
  } else {
    boxEl.classList.remove("is-invalid");
    inputEl.removeAttribute("aria-invalid");
    errorEl.textContent = "";
    errorEl.hidden = true;
  }
}

function hideErrorSummary() {
  dom.errorSummary.hidden = true;
  dom.errorSummaryList.innerHTML = "";
}

function showErrorSummary(errors) {
  dom.errorSummaryList.innerHTML = "";
  errors.forEach((err) => {
    const li = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${err.inputId}`;
    link.className = "error-summary-link";
    link.textContent = err.summaryText;
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const target = document.getElementById(err.inputId);
      if (target) {
        target.focus();
        target.select();
      }
    });
    li.appendChild(link);
    dom.errorSummaryList.appendChild(li);
  });

  dom.errorSummary.hidden = false;
  dom.errorSummary.focus();
}

function clearAllErrors() {
  hideErrorSummary();
  setFieldError(dom.capacityInput, dom.capacityBox, dom.capacityError, "");
  dom.itemsList.querySelectorAll(".item-row").forEach((row) => {
    const valInput = row.querySelector('[data-field="value"]');
    const valBox = valInput.closest(".input-box");
    const valErr = row.querySelector('[data-error="value"]');
    setFieldError(valInput, valBox, valErr, "");

    const wtInput = row.querySelector('[data-field="weight"]');
    const wtBox = wtInput.closest(".input-box");
    const wtErr = row.querySelector('[data-error="weight"]');
    setFieldError(wtInput, wtBox, wtErr, "");
  });
  setHint("", false);
}

function clearPresetSelection() {
  dom.presetButtons.forEach((btn) => btn.classList.remove("is-selected"));
}

function validatePositiveField(rawText) {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return "Wajib diisi dengan angka positif.";
  }
  const parsed = Fraction.parse(trimmed);
  if (!parsed) {
    return "Format tidak valid. Gunakan angka, desimal, atau pecahan (mis. 2/3).";
  }
  if (!parsed.gtZero()) {
    return "Nilainya harus lebih besar dari 0.";
  }
  return "";
}

/* --------------------------------------------------------------------------
   Item Rows Management
   -------------------------------------------------------------------------- */
function updateItemsCount() {
  const rows = dom.itemsList.querySelectorAll(".item-row");
  const count = rows.length;
  dom.itemsCount.textContent = `${count} barang`;

  rows.forEach((row, idx) => {
    const removeBtn = row.querySelector(".remove-item-btn");
    const nameInput = row.querySelector('[data-field="name"]');
    const labelName = nameInput.value.trim() || nextDefaultItemName(idx);
    if (removeBtn) {
      removeBtn.disabled = count <= 1;
      removeBtn.setAttribute("aria-label", `Hapus ${labelName}`);
      removeBtn.title = count <= 1 ? "Minimal harus ada 1 barang" : `Hapus ${labelName}`;
    }
  });
}

function computeRowRatio(row) {
  const valueInput = row.querySelector('[data-field="value"]');
  const weightInput = row.querySelector('[data-field="weight"]');
  const ratioPill = row.querySelector('[data-field="ratio"]');

  const val = Fraction.parse(valueInput.value);
  const wt = Fraction.parse(weightInput.value);

  if (val && val.gtZero() && wt && wt.gtZero()) {
    const ratio = val.div(wt);
    ratioPill.textContent = ratio.formatRatio();
    ratioPill.classList.remove("is-empty");
    ratioPill.title = `Rasio eksak: ${ratio.num}/${ratio.den}`;
  } else {
    ratioPill.textContent = "—";
    ratioPill.classList.add("is-empty");
    ratioPill.removeAttribute("title");
  }
}

function handleLiveInputChange() {
  clearPresetSelection();
  hideErrorSummary();
  setHint("", false);

  if (dom.autoCalcCheckbox.checked) {
    const silent = tryCollectValidInputs();
    if (silent) {
      const solution = solveFractionalKnapsack(silent.capacity, silent.items);
      renderSolution(silent.capacity, solution, false);
      return;
    }
  }
  setStatus("pending", "Perlu hitung ulang");
}

function createTrashSvg() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "17");
  svg.setAttribute("height", "17");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  const paths = [
    "M3 6h18",
    "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6",
    "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"
  ];
  paths.forEach((d) => {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
  });
  return svg;
}

function createItemRow(item = { name: "", value: "", weight: "" }) {
  rowSequence += 1;
  const seq = rowSequence;

  const row = document.createElement("div");
  row.className = "item-row";
  row.setAttribute("role", "listitem");
  row.dataset.rowId = String(seq);

  // 1. Nama Barang
  const nameCell = document.createElement("div");
  nameCell.className = "item-cell item-cell-name";

  const nameLabel = document.createElement("label");
  nameLabel.className = "mobile-field-label";
  nameLabel.htmlFor = `item-name-${seq}`;
  nameLabel.textContent = "Nama Barang";

  const nameBox = document.createElement("div");
  nameBox.className = "input-box";
  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.id = `item-name-${seq}`;
  nameInput.className = "text-input";
  nameInput.dataset.field = "name";
  nameInput.value = item.name;
  nameInput.placeholder = "Mis. Barang A";
  nameInput.autocomplete = "off";
  nameInput.setAttribute("aria-label", `Nama barang baris ${seq}`);
  nameBox.appendChild(nameInput);
  nameCell.append(nameLabel, nameBox);

  // 2. Nilai (Profit)
  const valueCell = document.createElement("div");
  valueCell.className = "item-cell item-cell-value";

  const valueLabel = document.createElement("label");
  valueLabel.className = "mobile-field-label";
  valueLabel.htmlFor = `item-value-${seq}`;
  valueLabel.textContent = "Nilai (Profit)";

  const valueBox = document.createElement("div");
  valueBox.className = "input-box";
  const valueInput = document.createElement("input");
  valueInput.type = "text";
  valueInput.inputMode = "decimal";
  valueInput.id = `item-value-${seq}`;
  valueInput.className = "text-input mono-num";
  valueInput.dataset.field = "value";
  valueInput.value = item.value;
  valueInput.placeholder = "0";
  valueInput.autocomplete = "off";
  valueInput.setAttribute("aria-label", `Nilai barang baris ${seq}`);
  valueInput.setAttribute("aria-describedby", `item-value-err-${seq}`);
  valueBox.appendChild(valueInput);

  const valueErr = document.createElement("p");
  valueErr.id = `item-value-err-${seq}`;
  valueErr.className = "row-field-error";
  valueErr.dataset.error = "value";
  valueErr.hidden = true;
  valueCell.append(valueLabel, valueBox, valueErr);

  // 3. Berat
  const weightCell = document.createElement("div");
  weightCell.className = "item-cell item-cell-weight";

  const weightLabel = document.createElement("label");
  weightLabel.className = "mobile-field-label";
  weightLabel.htmlFor = `item-weight-${seq}`;
  weightLabel.textContent = "Berat";

  const weightBox = document.createElement("div");
  weightBox.className = "input-box";
  const weightInput = document.createElement("input");
  weightInput.type = "text";
  weightInput.inputMode = "decimal";
  weightInput.id = `item-weight-${seq}`;
  weightInput.className = "text-input mono-num";
  weightInput.dataset.field = "weight";
  weightInput.value = item.weight;
  weightInput.placeholder = "0";
  weightInput.autocomplete = "off";
  weightInput.setAttribute("aria-label", `Berat barang baris ${seq}`);
  weightInput.setAttribute("aria-describedby", `item-weight-err-${seq}`);
  weightBox.appendChild(weightInput);

  const weightErr = document.createElement("p");
  weightErr.id = `item-weight-err-${seq}`;
  weightErr.className = "row-field-error";
  weightErr.dataset.error = "weight";
  weightErr.hidden = true;
  weightCell.append(weightLabel, weightBox, weightErr);

  // 4. Rasio (Nilai / Berat)
  const ratioCell = document.createElement("div");
  ratioCell.className = "item-cell item-cell-ratio";

  const ratioLabel = document.createElement("span");
  ratioLabel.className = "mobile-field-label";
  ratioLabel.textContent = "Rasio (Nilai / Berat)";

  const ratioWrap = document.createElement("div");
  ratioWrap.className = "ratio-cell";
  const ratioPill = document.createElement("span");
  ratioPill.className = "ratio-pill mono-num is-empty";
  ratioPill.dataset.field = "ratio";
  ratioPill.textContent = "—";
  ratioWrap.appendChild(ratioPill);
  ratioCell.append(ratioLabel, ratioWrap);

  // 5. Tombol Hapus
  const actionCell = document.createElement("div");
  actionCell.className = "item-cell item-cell-action";
  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "remove-item-btn";
  removeBtn.appendChild(createTrashSvg());
  actionCell.appendChild(removeBtn);

  row.append(nameCell, valueCell, weightCell, ratioCell, actionCell);

  // Events
  nameInput.addEventListener("input", () => {
    updateItemsCount();
    handleLiveInputChange();
  });

  valueInput.addEventListener("input", () => {
    setFieldError(valueInput, valueBox, valueErr, "");
    computeRowRatio(row);
    handleLiveInputChange();
  });

  valueInput.addEventListener("blur", () => {
    if (valueInput.value.trim() !== "") {
      const msg = validatePositiveField(valueInput.value);
      setFieldError(valueInput, valueBox, valueErr, msg);
    }
  });

  weightInput.addEventListener("input", () => {
    setFieldError(weightInput, weightBox, weightErr, "");
    computeRowRatio(row);
    handleLiveInputChange();
  });

  weightInput.addEventListener("blur", () => {
    if (weightInput.value.trim() !== "") {
      const msg = validatePositiveField(weightInput.value);
      setFieldError(weightInput, weightBox, weightErr, msg);
    }
  });

  [nameInput, valueInput, weightInput].forEach((input) => {
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        calculateAndRender(true);
      }
    });
  });

  removeBtn.addEventListener("click", () => {
    const allRows = Array.from(dom.itemsList.querySelectorAll(".item-row"));
    if (allRows.length <= 1) return;

    const removedIndex = allRows.indexOf(row);
    const snapshot = {
      name: nameInput.value,
      value: valueInput.value,
      weight: weightInput.value
    };
    const displayName = snapshot.name.trim() || nextDefaultItemName(removedIndex);

    row.remove();
    updateItemsCount();
    handleLiveInputChange();

    showUndoToast(`${displayName} dihapus.`, () => {
      const restoredRow = createItemRow(snapshot);
      const currentRows = dom.itemsList.querySelectorAll(".item-row");
      if (removedIndex < currentRows.length) {
        dom.itemsList.insertBefore(restoredRow, currentRows[removedIndex]);
      } else {
        dom.itemsList.appendChild(restoredRow);
      }
      updateItemsCount();
      handleLiveInputChange();
      restoredRow.querySelector('[data-field="name"]').focus();
    });
  });

  computeRowRatio(row);
  return row;
}

/* --------------------------------------------------------------------------
   Non-Blocking Undo Toast
   -------------------------------------------------------------------------- */
function showUndoToast(message, onUndo) {
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  dom.toastRegion.innerHTML = "";

  const toast = document.createElement("div");
  toast.className = "toast";

  const text = document.createElement("span");
  text.textContent = message;

  const undoBtn = document.createElement("button");
  undoBtn.type = "button";
  undoBtn.className = "toast-undo-btn";
  undoBtn.textContent = "Urungkan";
  undoBtn.addEventListener("click", () => {
    if (toastTimer) clearTimeout(toastTimer);
    dom.toastRegion.innerHTML = "";
    onUndo();
  });

  toast.append(text, undoBtn);
  dom.toastRegion.appendChild(toast);

  toastTimer = setTimeout(() => {
    dom.toastRegion.innerHTML = "";
    toastTimer = null;
  }, 4500);
}

/* --------------------------------------------------------------------------
   Greedy Fractional Knapsack Algorithm (Exact BigInt Fraction)
   -------------------------------------------------------------------------- */
function solveFractionalKnapsack(capacity, items) {
  const ranked = items
    .map((item, index) => ({
      ...item,
      originalIndex: index,
      ratio: item.value.div(item.weight)
    }))
    .sort((a, b) => {
      const cmp = b.ratio.compare(a.ratio);
      return cmp !== 0 ? cmp : a.originalIndex - b.originalIndex;
    });

  let remaining = capacity;
  let totalValue = Fraction.ZERO;
  let totalWeightUsed = Fraction.ZERO;
  const selections = [];
  const trace = [];
  let fractionalPick = null;

  ranked.forEach((item, rankIdx) => {
    let fraction = Fraction.ZERO;
    let weightTaken = Fraction.ZERO;
    let valueTaken = Fraction.ZERO;
    let decision = "skipped";
    let colorIndex = -1;

    if (remaining.gtZero()) {
      if (item.weight.lte(remaining)) {
        fraction = Fraction.ONE;
        weightTaken = item.weight;
        valueTaken = item.value;
        remaining = remaining.sub(weightTaken);
        decision = "full";
      } else {
        fraction = remaining.div(item.weight);
        weightTaken = remaining;
        valueTaken = item.value.mul(fraction);
        remaining = Fraction.ZERO;
        decision = "partial";
        fractionalPick = { item, fraction, weightTaken, valueTaken };
      }

      totalValue = totalValue.add(valueTaken);
      totalWeightUsed = totalWeightUsed.add(weightTaken);
      colorIndex = selections.length;

      selections.push({
        rank: rankIdx + 1,
        item,
        fraction,
        weightTaken,
        valueTaken,
        colorIndex
      });
    }

    trace.push({
      rank: rankIdx + 1,
      item,
      fraction,
      weightTaken,
      valueTaken,
      remainingAfter: remaining,
      decision,
      colorIndex
    });
  });

  return {
    totalValue,
    totalWeightUsed,
    remainingCapacity: remaining,
    selections,
    trace,
    fractionalPick,
    totalItemCount: items.length
  };
}

/* --------------------------------------------------------------------------
   Input Collection & Validation
   -------------------------------------------------------------------------- */
function tryCollectValidInputs() {
  const capacity = Fraction.parse(dom.capacityInput.value);
  if (!capacity || !capacity.gtZero()) return null;

  const rows = Array.from(dom.itemsList.querySelectorAll(".item-row"));
  if (rows.length === 0) return null;

  const parsedItems = [];
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const name = row.querySelector('[data-field="name"]').value.trim() || nextDefaultItemName(i);
    const value = Fraction.parse(row.querySelector('[data-field="value"]').value);
    const weight = Fraction.parse(row.querySelector('[data-field="weight"]').value);

    if (!value || !value.gtZero() || !weight || !weight.gtZero()) {
      return null;
    }

    parsedItems.push({
      id: row.dataset.rowId,
      name,
      value,
      weight
    });
  }

  return { capacity, items: parsedItems };
}

function validateAndCollectInputs() {
  clearAllErrors();
  const errors = [];

  const capMsg = validatePositiveField(dom.capacityInput.value);
  let capacity = null;
  if (capMsg) {
    setFieldError(dom.capacityInput, dom.capacityBox, dom.capacityError, capMsg);
    errors.push({
      inputId: dom.capacityInput.id,
      summaryText: `Kapasitas Tas: ${capMsg}`
    });
  } else {
    capacity = Fraction.parse(dom.capacityInput.value);
  }

  const rows = Array.from(dom.itemsList.querySelectorAll(".item-row"));
  const parsedItems = [];

  rows.forEach((row, index) => {
    const nameInput = row.querySelector('[data-field="name"]');
    const valueInput = row.querySelector('[data-field="value"]');
    const weightInput = row.querySelector('[data-field="weight"]');
    const valueBox = valueInput.closest(".input-box");
    const weightBox = weightInput.closest(".input-box");
    const valueErr = row.querySelector('[data-error="value"]');
    const weightErr = row.querySelector('[data-error="weight"]');

    const labelName = nameInput.value.trim() || nextDefaultItemName(index);
    const valMsg = validatePositiveField(valueInput.value);
    const wtMsg = validatePositiveField(weightInput.value);

    if (valMsg) {
      setFieldError(valueInput, valueBox, valueErr, valMsg);
      errors.push({
        inputId: valueInput.id,
        summaryText: `${labelName} (Nilai): ${valMsg}`
      });
    }

    if (wtMsg) {
      setFieldError(weightInput, weightBox, weightErr, wtMsg);
      errors.push({
        inputId: weightInput.id,
        summaryText: `${labelName} (Berat): ${wtMsg}`
      });
    }

    if (!valMsg && !wtMsg) {
      parsedItems.push({
        id: row.dataset.rowId,
        name: labelName,
        value: Fraction.parse(valueInput.value),
        weight: Fraction.parse(weightInput.value)
      });
    }
  });

  if (errors.length > 0) {
    showErrorSummary(errors);
    setHint("Mohon lengkapi kolom yang ditandai merah dengan bilangan positif (atau pecahan seperti 2/3).", true);
    setStatus("error", "Input tidak valid");
    return null;
  }

  return { capacity, items: parsedItems };
}

/* --------------------------------------------------------------------------
   Synchronized Visual Highlighting (Capacity Bar <-> Breakdown <-> Trace)
   -------------------------------------------------------------------------- */
function highlightSelection(itemId, tooltipText) {
  const active = Boolean(itemId);

  dom.capacityBar.classList.toggle("has-highlight", active);
  dom.selectedItemsList.classList.toggle("has-highlight", active);

  dom.capacityBar.querySelectorAll(".capacity-segment").forEach((el) => {
    el.classList.toggle("is-highlighted", active && el.dataset.itemId === itemId);
  });

  dom.selectedItemsList.querySelectorAll(".selected-item-row").forEach((el) => {
    el.classList.toggle("is-highlighted", active && el.dataset.itemId === itemId);
  });

  dom.traceTableBody.querySelectorAll("tr[data-item-id]").forEach((el) => {
    el.classList.toggle("is-highlighted", active && el.dataset.itemId === itemId);
  });

  if (active && tooltipText) {
    dom.barTooltip.textContent = tooltipText;
    dom.barTooltip.classList.add("is-active");
  } else {
    dom.barTooltip.textContent = DEFAULT_TOOLTIP;
    dom.barTooltip.classList.remove("is-active");
  }
}

/* --------------------------------------------------------------------------
   Solution & Greedy Trace Rendering
   -------------------------------------------------------------------------- */
function createDecisionIcon(decision) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "13");
  svg.setAttribute("height", "13");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.4");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  if (decision === "full") {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", "M20 6 9 17l-5-5");
    svg.appendChild(p);
  } else if (decision === "partial") {
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", "12");
    c.setAttribute("cy", "12");
    c.setAttribute("r", "9");
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", "M12 3v9l6 3");
    svg.append(c, p);
  } else {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", "M5 12h14");
    svg.appendChild(p);
  }
  return svg;
}

function renderTraceTable(trace) {
  dom.traceTableBody.innerHTML = "";

  if (!trace || trace.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 8;
    td.className = "trace-empty-cell";
    td.textContent = "Belum ada data perhitungan. Masukkan kapasitas dan barang lalu klik Hitung Solusi Optimal.";
    tr.appendChild(td);
    dom.traceTableBody.appendChild(tr);
    return;
  }

  trace.forEach((step) => {
    const tr = document.createElement("tr");
    tr.dataset.itemId = step.item.id;
    if (step.decision === "skipped") {
      tr.classList.add("is-skipped");
    }

    // Peringkat
    const tdRank = document.createElement("td");
    tdRank.className = "mono-num";
    tdRank.textContent = `#${step.rank}`;

    // Nama Barang + Indikator Warna
    const tdName = document.createElement("td");
    const nameWrap = document.createElement("span");
    nameWrap.className = "trace-item-cell";
    const dot = document.createElement("span");
    dot.className = "trace-dot";
    dot.style.backgroundColor =
      step.colorIndex >= 0 ? getPaletteColor(step.colorIndex) : "var(--border-strong)";
    const nameText = document.createElement("span");
    nameText.textContent = step.item.name;
    nameWrap.append(dot, nameText);
    tdName.appendChild(nameWrap);

    // Nilai
    const tdVal = document.createElement("td");
    tdVal.className = "num-col mono-num";
    tdVal.textContent = step.item.value.formatID(4, false);

    // Berat
    const tdWt = document.createElement("td");
    tdWt.className = "num-col mono-num";
    tdWt.textContent = step.item.weight.formatID(4, false);

    // Rasio
    const tdRatio = document.createElement("td");
    tdRatio.className = "num-col mono-num";
    tdRatio.textContent = step.item.ratio.formatRatio();

    // Keputusan Greedy
    const tdDecision = document.createElement("td");
    const pill = document.createElement("span");
    pill.className = `decision-pill decision-${step.decision}`;
    pill.appendChild(createDecisionIcon(step.decision));

    const decText = document.createElement("span");
    if (step.decision === "full") {
      decText.textContent = `Diambil Penuh (${step.weightTaken.formatID(4, false)})`;
    } else if (step.decision === "partial") {
      decText.textContent = `Diambil ${step.fraction.formatPrettyFraction()} (${step.weightTaken.formatID(4, false)})`;
    } else {
      decText.textContent = "Tidak Diambil (Tas penuh)";
    }
    pill.appendChild(decText);
    tdDecision.appendChild(pill);

    // Nilai Diperoleh
    const tdGain = document.createElement("td");
    tdGain.className = "num-col mono-num";
    tdGain.textContent =
      step.valueTaken.gtZero() ? `+${step.valueTaken.formatID(4, false)}` : "0";

    // Sisa Kapasitas
    const tdRemain = document.createElement("td");
    tdRemain.className = "num-col mono-num";
    tdRemain.textContent = step.remainingAfter.formatID(4, false);

    tr.append(tdRank, tdName, tdVal, tdWt, tdRatio, tdDecision, tdGain, tdRemain);

    if (step.colorIndex >= 0) {
      const tipText = `${step.item.name}: diambil ${step.weightTaken.formatID(4, false)} dari ${step.item.weight.formatID(4, false)} satuan (${step.fraction.formatPercent()}), nilai +${step.valueTaken.formatID(4, false)}`;
      tr.addEventListener("mouseenter", () => highlightSelection(step.item.id, tipText));
      tr.addEventListener("mouseleave", () => highlightSelection(null, ""));
    }

    dom.traceTableBody.appendChild(tr);
  });
}

function renderSolution(capacity, solution, animatePulse = true) {
  setStatus("calculated", "Terhitung");

  dom.totalValue.textContent = solution.totalValue.formatID(4, false);
  if (solution.totalValue.den > 1n && solution.totalValue.den <= 1000n) {
    dom.totalValueCaption.textContent = `Nilai pecahan eksak: ${solution.totalValue.num}/${solution.totalValue.den}.`;
  } else {
    dom.totalValueCaption.textContent = "Total nilai tertinggi sesuai kapasitas tas.";
  }

  if (animatePulse) {
    dom.heroMetric.classList.remove("is-pulse");
    void dom.heroMetric.offsetWidth;
    dom.heroMetric.classList.add("is-pulse");
  }

  dom.weightUsed.textContent = `${solution.totalWeightUsed.formatID(4, false)} / ${capacity.formatID(4, false)}`;
  dom.itemsSelected.textContent = `${solution.selections.length} dari ${solution.totalItemCount}`;

  const utilizationRatio = solution.totalWeightUsed.div(capacity);
  dom.capacityPercent.textContent = utilizationRatio.formatPercent();

  // Render stacked capacity utilization bar (interactive & keyboard focusable)
  dom.capacityBar.innerHTML = "";
  dom.barTooltip.textContent = DEFAULT_TOOLTIP;
  dom.barTooltip.classList.remove("is-active");

  solution.selections.forEach((entry) => {
    const color = getPaletteColor(entry.colorIndex);
    const widthPct = entry.weightTaken.div(capacity).mul(new Fraction(100n, 1n));
    const fractionInfo = entry.fraction.eq(Fraction.ONE)
      ? "100%"
      : `${entry.fraction.formatPrettyFraction()} · ${entry.fraction.formatPercent()}`;
    const tipText = `${entry.item.name}: diambil ${entry.weightTaken.formatID(4, false)} dari ${entry.item.weight.formatID(4, false)} satuan (${fractionInfo}), nilai +${entry.valueTaken.formatID(4, false)}`;

    const segment = document.createElement("button");
    segment.type = "button";
    segment.className = "capacity-segment";
    segment.dataset.itemId = entry.item.id;
    segment.style.backgroundColor = color;
    segment.style.width = `${widthPct.formatRawDecimal(4, false)}%`;
    segment.setAttribute("aria-label", tipText);
    segment.title = tipText;

    segment.addEventListener("mouseenter", () => highlightSelection(entry.item.id, tipText));
    segment.addEventListener("focus", () => highlightSelection(entry.item.id, tipText));
    segment.addEventListener("mouseleave", () => highlightSelection(null, ""));
    segment.addEventListener("blur", () => highlightSelection(null, ""));

    dom.capacityBar.appendChild(segment);
  });

  // Render selected items breakdown
  dom.selectedItemsList.innerHTML = "";
  solution.selections.forEach((entry) => {
    const color = getPaletteColor(entry.colorIndex);
    const isFractional = !entry.fraction.eq(Fraction.ONE);
    const fractionInfo = isFractional
      ? `${entry.fraction.formatPrettyFraction()} · ${entry.fraction.formatPercent()}`
      : "100%";
    const tipText = `${entry.item.name}: diambil ${entry.weightTaken.formatID(4, false)} dari ${entry.item.weight.formatID(4, false)} satuan (${fractionInfo}), nilai +${entry.valueTaken.formatID(4, false)}`;

    const row = document.createElement("div");
    row.className = "selected-item-row";
    row.setAttribute("role", "listitem");
    row.setAttribute("tabindex", "0");
    row.dataset.itemId = entry.item.id;

    const swatch = document.createElement("div");
    swatch.className = "item-swatch";
    swatch.style.backgroundColor = color;
    swatch.setAttribute("aria-hidden", "true");

    const info = document.createElement("div");
    info.className = "selected-item-info";

    const titleRow = document.createElement("div");
    titleRow.className = "selected-item-title-row";

    const rankTag = document.createElement("span");
    rankTag.className = "rank-tag";
    rankTag.textContent = `#${entry.rank}`;

    const nameEl = document.createElement("span");
    nameEl.className = "selected-item-name";
    nameEl.textContent = entry.item.name;
    nameEl.title = entry.item.name;

    titleRow.append(rankTag, nameEl);

    const detail = document.createElement("p");
    detail.className = "selected-item-detail mono-num";
    detail.textContent = `Berat ${entry.weightTaken.formatID(4, false)} · Nilai +${entry.valueTaken.formatID(4, false)} · Rasio ${entry.item.ratio.formatRatio()}`;

    info.append(titleRow, detail);

    const pctCol = document.createElement("div");
    pctCol.className = "selected-item-pct";

    const pctPill = document.createElement("span");
    pctPill.className = `pct-pill${isFractional ? " is-fractional" : ""}`;
    pctPill.textContent = isFractional
      ? `${entry.fraction.formatPrettyFraction()} (${entry.fraction.formatPercent()})`
      : "100%";
    pctCol.appendChild(pctPill);

    row.append(swatch, info, pctCol);

    row.addEventListener("mouseenter", () => highlightSelection(entry.item.id, tipText));
    row.addEventListener("focus", () => highlightSelection(entry.item.id, tipText));
    row.addEventListener("mouseleave", () => highlightSelection(null, ""));
    row.addEventListener("blur", () => highlightSelection(null, ""));

    dom.selectedItemsList.appendChild(row);
  });

  // Render fractional summary callout
  dom.fractionalNote.innerHTML = "";
  if (solution.fractionalPick) {
    const { item, fraction, weightTaken, valueTaken } = solution.fractionalPick;
    const textA = document.createTextNode("Ambil ");
    const strongFrac = document.createElement("strong");
    strongFrac.textContent = `${fraction.formatPrettyFraction()} bagian (${fraction.formatPercent()})`;
    const textB = document.createTextNode(" dari ");
    const strongName = document.createElement("strong");
    strongName.textContent = item.name;
    const textC = document.createTextNode(
      ` untuk mengisi sisa kapasitas ${weightTaken.formatID(4, false)} satuan (+${valueTaken.formatID(4, false)} nilai).`
    );
    dom.fractionalNote.append(textA, strongFrac, textB, strongName, textC);
  } else if (solution.remainingCapacity.gtZero()) {
    const textA = document.createTextNode("Semua barang masuk secara utuh dengan sisa kapasitas tas sebesar ");
    const strongRem = document.createElement("strong");
    strongRem.textContent = `${solution.remainingCapacity.formatID(4, false)} satuan`;
    const textB = document.createTextNode(".");
    dom.fractionalNote.append(textA, strongRem, textB);
  } else {
    dom.fractionalNote.textContent =
      "Semua barang terpilih masuk utuh dan kapasitas tas terisi penuh (100%).";
  }

  // Render full Greedy execution trace table
  renderTraceTable(solution.trace);
}

function renderEmptySolution() {
  setStatus("pending", "Menunggu input");
  dom.totalValue.textContent = "—";
  dom.totalValueCaption.textContent = "Masukkan kapasitas dan data barang untuk menghitung solusi optimal.";
  dom.weightUsed.textContent = "0 / 0";
  dom.itemsSelected.textContent = "0 dari 0";
  dom.capacityPercent.textContent = "0%";
  dom.capacityBar.innerHTML = "";
  dom.barTooltip.textContent = DEFAULT_TOOLTIP;
  dom.barTooltip.classList.remove("is-active");

  dom.selectedItemsList.innerHTML = "";
  const emptyMsg = document.createElement("p");
  emptyMsg.className = "empty-selection";
  emptyMsg.textContent = "Belum ada barang yang dihitung.";
  dom.selectedItemsList.appendChild(emptyMsg);

  dom.fractionalNote.textContent =
    "Tambahkan daftar barang dan kapasitas tas, lalu klik Hitung Solusi Optimal untuk menjalankan algoritma greedy.";

  renderTraceTable([]);
}

/* --------------------------------------------------------------------------
   Actions: Calculate, Load Preset, Reset
   -------------------------------------------------------------------------- */
function calculateAndRender(explicitClick = false) {
  const validated = validateAndCollectInputs();
  if (!validated) return;

  const solution = solveFractionalKnapsack(validated.capacity, validated.items);
  renderSolution(validated.capacity, solution, explicitClick);
}

function loadPreset(presetKey) {
  const data = PRESETS[presetKey] || PRESETS.classic;
  clearAllErrors();

  dom.presetButtons.forEach((btn) => {
    btn.classList.toggle("is-selected", btn.dataset.preset === presetKey);
  });

  dom.capacityInput.value = data.capacity;
  dom.itemsList.innerHTML = "";
  data.items.forEach((item) => {
    dom.itemsList.appendChild(createItemRow(item));
  });
  updateItemsCount();
  calculateAndRender(true);
}

function resetCalculator() {
  clearAllErrors();
  clearPresetSelection();
  dom.capacityInput.value = "";
  dom.itemsList.innerHTML = "";
  dom.itemsList.appendChild(createItemRow({ name: "Barang A", value: "", weight: "" }));
  updateItemsCount();
  renderEmptySolution();
  dom.capacityInput.focus();
}

/* --------------------------------------------------------------------------
   Scroll-Spy Navigation
   -------------------------------------------------------------------------- */
function setupScrollSpy() {
  const sections = [
    { id: "kalkulator", link: document.getElementById("nav-calculator") },
    { id: "langkah-greedy", link: document.getElementById("nav-trace") },
    { id: "cara-kerja", link: document.getElementById("nav-how-it-works") }
  ].filter((s) => document.getElementById(s.id) && s.link);

  function setActiveNav(activeLink) {
    dom.navLinks.forEach((link) => {
      const isActive = link === activeLink;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  sections.forEach(({ link }) => {
    link.addEventListener("click", () => setActiveNav(link));
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const match = sections.find((s) => s.id === entry.target.id);
            if (match) setActiveNav(match.link);
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0.01 }
    );

    sections.forEach(({ id }) => observer.observe(document.getElementById(id)));
  }

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        if (window.scrollY < 160 && sections[0]) {
          setActiveNav(sections[0].link);
        }
        scrollTicking = false;
      });
    },
    { passive: true }
  );
}

/* --------------------------------------------------------------------------
   Event Listeners & Bootstrap
   -------------------------------------------------------------------------- */
function setupEventListeners() {
  dom.presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => loadPreset(btn.dataset.preset));
  });

  dom.capacityInput.addEventListener("input", () => {
    setFieldError(dom.capacityInput, dom.capacityBox, dom.capacityError, "");
    handleLiveInputChange();
  });

  dom.capacityInput.addEventListener("blur", () => {
    if (dom.capacityInput.value.trim() !== "") {
      const msg = validatePositiveField(dom.capacityInput.value);
      setFieldError(dom.capacityInput, dom.capacityBox, dom.capacityError, msg);
    }
  });

  dom.capacityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      calculateAndRender(true);
    }
  });

  dom.addItemBtn.addEventListener("click", () => {
    clearPresetSelection();
    const count = dom.itemsList.querySelectorAll(".item-row").length;
    const row = createItemRow({
      name: nextDefaultItemName(count),
      value: "",
      weight: ""
    });
    dom.itemsList.appendChild(row);
    updateItemsCount();
    setStatus("pending", "Perlu hitung ulang");

    const nameField = row.querySelector('[data-field="name"]');
    nameField.focus();
    nameField.select();
  });

  dom.autoCalcCheckbox.addEventListener("change", () => {
    if (dom.autoCalcCheckbox.checked) {
      const silent = tryCollectValidInputs();
      if (silent) {
        const solution = solveFractionalKnapsack(silent.capacity, silent.items);
        renderSolution(silent.capacity, solution, true);
      }
    }
  });

  dom.calculateBtn.addEventListener("click", () => calculateAndRender(true));
  dom.resetBtn.addEventListener("click", resetCalculator);

  setupScrollSpy();
}

setupEventListeners();
loadPreset("classic");
