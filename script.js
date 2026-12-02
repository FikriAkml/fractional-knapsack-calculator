"use strict";

/**
 * Exact rational number (fractional) arithmetic using BigInt.
 * Prevents floating-point precision drift in greedy ratio comparisons and totals.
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
      throw new Error("Division by zero in Fraction");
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
   * Parse decimal, integer, or "a/b" fractional text into an exact Fraction.
   * Supports both '.' and ',' as decimal separator.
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
   * Parse a plain decimal/integer/scientific string into an exact Fraction.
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
      throw new Error("Division by zero");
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
   * Format exact rational value as rounded decimal string using BigInt arithmetic.
   * @param {number} maxDecimals
   * @param {boolean} fixed
   * @returns {string}
   */
  formatDecimal(maxDecimals = 2, fixed = false) {
    const negative = this.num < 0n;
    const n = absBigInt(this.num);
    const d = this.den;
    const factor = 10n ** BigInt(maxDecimals);

    // Half-up rounding: floor((n * factor * 2 + d) / (2 * d))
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
   * Format fraction for ratio display (keeps up to 2 decimals, or more if < 0.01).
   * @returns {string}
   */
  formatRatio() {
    if (this.num > 0n && this.mul(new Fraction(100n, 1n)).compare(Fraction.ONE) < 0) {
      return this.formatDecimal(4, false);
    }
    return this.formatDecimal(2, true);
  }

  /**
   * Format as percentage string (e.g. "100%", "66.7%").
   * @returns {string}
   */
  formatPercent() {
    return `${this.mul(new Fraction(100n, 1n)).formatDecimal(1, false)}%`;
  }

  /**
   * Pretty fractional representation for callout text (e.g., "⅔", "3/7", or "37.5%").
   * @returns {string}
   */
  formatPrettyFraction() {
    const key = `${this.num}/${this.den}`;
    if (VULGAR_FRACTIONS[key]) {
      return VULGAR_FRACTIONS[key];
    }
    if (this.den <= 100n) {
      return key;
    }
    return `${this.formatPercent()} (${this.formatDecimal(3, false)})`;
  }
}

Fraction.ZERO = new Fraction(0n, 1n);
Fraction.ONE = new Fraction(1n, 1n);

const PALETTE = [
  "#087f73",
  "#42ad9c",
  "#b9dfd4",
  "#065f56",
  "#2c9687",
  "#6fc5b6",
  "#93d4c8",
  "#cde8e0"
];

const EXAMPLE_DATA = {
  capacity: "50",
  items: [
    { name: "Item A", value: "60", weight: "10" },
    { name: "Item B", value: "100", weight: "20" },
    { name: "Item C", value: "120", weight: "30" }
  ]
};

const DEFAULT_FEEDBACK = "Items can be divided. Values and weights must be greater than 0.";

const dom = {
  capacityInput: document.getElementById("capacity-input"),
  capacityBox: document.getElementById("capacity-input-box"),
  itemsList: document.getElementById("items-list"),
  itemsCount: document.getElementById("items-count"),
  addItemBtn: document.getElementById("add-item-btn"),
  loadExampleBtn: document.getElementById("load-example-btn"),
  calculateBtn: document.getElementById("calculate-btn"),
  resetBtn: document.getElementById("reset-btn"),
  formFeedback: document.getElementById("form-feedback"),
  solutionStatus: document.getElementById("solution-status"),
  solutionStatusText: document.getElementById("solution-status-text"),
  totalValue: document.getElementById("total-value"),
  totalValueCaption: document.getElementById("total-value-caption"),
  weightUsed: document.getElementById("weight-used"),
  itemsSelected: document.getElementById("items-selected"),
  capacityPercent: document.getElementById("capacity-percent"),
  capacityBar: document.getElementById("capacity-bar"),
  selectedItemsList: document.getElementById("selected-items-list"),
  fractionalNote: document.getElementById("fractional-note"),
  navCalculator: document.getElementById("nav-calculator"),
  navHowItWorks: document.getElementById("nav-how-it-works")
};

let rowSequence = 0;

function nextDefaultItemName(index) {
  if (index < 26) {
    return `Item ${String.fromCharCode(65 + index)}`;
  }
  return `Item ${index + 1}`;
}

function updateItemsCount() {
  const rows = dom.itemsList.querySelectorAll(".div-4");
  const count = rows.length;
  dom.itemsCount.textContent = `${count} ${count === 1 ? "item" : "items"}`;

  rows.forEach((row) => {
    const removeBtn = row.querySelector(".remove-item-btn");
    if (removeBtn) {
      removeBtn.disabled = count <= 1;
    }
  });
}

function computeRowRatio(row) {
  const valueInput = row.querySelector('[data-field="value"]');
  const weightInput = row.querySelector('[data-field="weight"]');
  const ratioDisplay = row.querySelector('[data-field="ratio"]');

  const val = Fraction.parse(valueInput.value);
  const wt = Fraction.parse(weightInput.value);

  if (val && val.gtZero() && wt && wt.gtZero()) {
    ratioDisplay.textContent = val.div(wt).formatRatio();
  } else {
    ratioDisplay.textContent = "—";
  }
}

function setStatus(state, label) {
  dom.solutionStatus.classList.remove("status-pending", "status-error");
  if (state === "pending") {
    dom.solutionStatus.classList.add("status-pending");
  } else if (state === "error") {
    dom.solutionStatus.classList.add("status-error");
  }
  dom.solutionStatusText.textContent = label;
}

function setFeedback(message, isError = false) {
  dom.formFeedback.textContent = message;
  dom.formFeedback.classList.toggle("feedback-error", isError);
}

function clearInputErrors() {
  dom.capacityBox.classList.remove("input-error");
  dom.itemsList.querySelectorAll(".div-wrapper-2").forEach((box) => {
    box.classList.remove("input-error");
  });
  setFeedback(DEFAULT_FEEDBACK, false);
}

function markModified() {
  clearInputErrors();
  setStatus("pending", "Needs recalculation");
}

function createItemRow(item = { name: "", value: "", weight: "" }) {
  rowSequence += 1;
  const row = document.createElement("div");
  row.className = "div-4";
  row.dataset.rowId = String(rowSequence);

  // Item name cell
  const nameBox = document.createElement("div");
  nameBox.className = "div-wrapper-2";
  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.className = "text-wrapper-14 item-input";
  nameInput.dataset.field = "name";
  nameInput.value = item.name;
  nameInput.placeholder = "Item name";
  nameInput.setAttribute("aria-label", "Item name");
  nameBox.appendChild(nameInput);

  // Value cell
  const valueBox = document.createElement("div");
  valueBox.className = "div-wrapper-2";
  const valueInput = document.createElement("input");
  valueInput.type = "text";
  valueInput.inputMode = "decimal";
  valueInput.className = "text-wrapper-14 item-input";
  valueInput.dataset.field = "value";
  valueInput.value = item.value;
  valueInput.placeholder = "0";
  valueInput.setAttribute("aria-label", "Item value");
  valueBox.appendChild(valueInput);

  // Weight cell
  const weightBox = document.createElement("div");
  weightBox.className = "div-wrapper-2";
  const weightInput = document.createElement("input");
  weightInput.type = "text";
  weightInput.inputMode = "decimal";
  weightInput.className = "text-wrapper-14 item-input";
  weightInput.dataset.field = "weight";
  weightInput.value = item.weight;
  weightInput.placeholder = "0";
  weightInput.setAttribute("aria-label", "Item weight");
  weightBox.appendChild(weightInput);

  // Ratio cell
  const ratioBox = document.createElement("div");
  ratioBox.className = "div-wrapper-3";
  const ratioText = document.createElement("div");
  ratioText.className = "text-wrapper-15";
  ratioText.dataset.field = "ratio";
  ratioText.textContent = "—";
  ratioBox.appendChild(ratioText);

  // Remove button
  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "remove-item-btn";
  removeBtn.title = "Remove item";
  removeBtn.setAttribute("aria-label", "Remove item");
  removeBtn.textContent = "×";

  row.append(nameBox, valueBox, weightBox, ratioBox, removeBtn);

  [nameInput, valueInput, weightInput].forEach((input) => {
    input.addEventListener("input", () => {
      computeRowRatio(row);
      markModified();
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        calculateAndRender();
      }
    });
  });

  removeBtn.addEventListener("click", () => {
    if (dom.itemsList.querySelectorAll(".div-4").length <= 1) return;
    row.remove();
    updateItemsCount();
    markModified();
  });

  computeRowRatio(row);
  return row;
}

/**
 * Greedy Fractional Knapsack algorithm using exact Fraction arithmetic.
 * Time complexity: O(n log n) due to sorting by value/weight ratio descending.
 *
 * @param {Fraction} capacity
 * @param {Array<{id: string, name: string, value: Fraction, weight: Fraction}>} items
 */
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
  let fractionalPick = null;

  for (const item of ranked) {
    if (!remaining.gtZero()) break;

    let fraction;
    let weightTaken;
    let valueTaken;

    if (item.weight.lte(remaining)) {
      fraction = Fraction.ONE;
      weightTaken = item.weight;
      valueTaken = item.value;
      remaining = remaining.sub(weightTaken);
    } else {
      fraction = remaining.div(item.weight);
      weightTaken = remaining;
      valueTaken = item.value.mul(fraction);
      remaining = Fraction.ZERO;
      fractionalPick = { item, fraction, weightTaken, valueTaken };
    }

    totalValue = totalValue.add(valueTaken);
    totalWeightUsed = totalWeightUsed.add(weightTaken);
    selections.push({
      item,
      fraction,
      weightTaken,
      valueTaken
    });
  }

  return {
    totalValue,
    totalWeightUsed,
    remainingCapacity: remaining,
    selections,
    fractionalPick,
    totalItemCount: items.length
  };
}

function validateAndCollectInputs() {
  clearInputErrors();
  let hasError = false;
  const errorMessages = [];

  const capacity = Fraction.parse(dom.capacityInput.value);
  if (!capacity || !capacity.gtZero()) {
    dom.capacityBox.classList.add("input-error");
    hasError = true;
    errorMessages.push("Knapsack capacity must be greater than 0.");
  }

  const rows = Array.from(dom.itemsList.querySelectorAll(".div-4"));
  const parsedItems = [];

  rows.forEach((row, index) => {
    const nameInput = row.querySelector('[data-field="name"]');
    const valueInput = row.querySelector('[data-field="value"]');
    const weightInput = row.querySelector('[data-field="weight"]');

    const name = nameInput.value.trim() || nextDefaultItemName(index);
    const value = Fraction.parse(valueInput.value);
    const weight = Fraction.parse(weightInput.value);

    if (!value || !value.gtZero()) {
      valueInput.closest(".div-wrapper-2").classList.add("input-error");
      hasError = true;
    }

    if (!weight || !weight.gtZero()) {
      weightInput.closest(".div-wrapper-2").classList.add("input-error");
      hasError = true;
    }

    if (value && value.gtZero() && weight && weight.gtZero()) {
      parsedItems.push({
        id: row.dataset.rowId,
        name,
        value,
        weight
      });
    }
  });

  if (hasError) {
    const message = errorMessages.length > 0 && parsedItems.length === rows.length
      ? errorMessages[0]
      : "Please enter valid positive numbers (or fractions like 2/3) for capacity, values, and weights.";
    setFeedback(message, true);
    setStatus("error", "Invalid input");
    return null;
  }

  return { capacity, items: parsedItems };
}

function renderSolution(capacity, solution) {
  setStatus("calculated", "Calculated");

  dom.totalValue.textContent = solution.totalValue.formatDecimal(4, false);
  if (solution.totalValue.den > 1n && solution.totalValue.den <= 1000n) {
    dom.totalValueCaption.textContent = `Exact fraction: ${solution.totalValue.num}/${solution.totalValue.den} · The best value within your capacity.`;
  } else {
    dom.totalValueCaption.textContent = "The best value within your capacity.";
  }

  dom.weightUsed.textContent = `${solution.totalWeightUsed.formatDecimal(4, false)} / ${capacity.formatDecimal(4, false)}`;
  dom.itemsSelected.textContent = `${solution.selections.length} of ${solution.totalItemCount}`;

  const utilizationRatio = solution.totalWeightUsed.div(capacity);
  dom.capacityPercent.textContent = utilizationRatio.formatPercent();

  // Render stacked capacity utilization bar
  dom.capacityBar.innerHTML = "";
  solution.selections.forEach((entry, idx) => {
    const color = PALETTE[idx % PALETTE.length];
    const widthPct = entry.weightTaken.div(capacity).mul(new Fraction(100n, 1n));

    const segment = document.createElement("div");
    segment.className = "capacity-segment";
    segment.style.backgroundColor = color;
    segment.style.width = `${widthPct.formatDecimal(4, false)}%`;
    segment.title = `${entry.item.name}: ${entry.weightTaken.formatDecimal(4, false)} units (${entry.fraction.formatPercent()})`;
    dom.capacityBar.appendChild(segment);
  });

  // Render selected items breakdown
  dom.selectedItemsList.innerHTML = "";
  solution.selections.forEach((entry, idx) => {
    const color = PALETTE[idx % PALETTE.length];

    const row = document.createElement("div");
    row.className = "div-6";

    const swatch = document.createElement("div");
    swatch.className = "item-color-bar";
    swatch.style.backgroundColor = color;

    const info = document.createElement("div");
    info.className = "div-7";

    const title = document.createElement("div");
    title.className = "text-wrapper-23";
    title.textContent = entry.item.name;

    const detail = document.createElement("p");
    detail.className = "text-wrapper-16";
    detail.textContent = `${entry.weightTaken.formatDecimal(4, false)} weight · ${entry.valueTaken.formatDecimal(4, false)} value`;

    info.append(title, detail);

    const pct = document.createElement("div");
    pct.className = "text-wrapper-24";
    pct.textContent = entry.fraction.formatPercent();

    row.append(swatch, info, pct);
    dom.selectedItemsList.appendChild(row);
  });

  // Render fractional summary note
  if (solution.fractionalPick) {
    const { item, fraction, weightTaken } = solution.fractionalPick;
    dom.fractionalNote.textContent = `Take ${fraction.formatPrettyFraction()} of ${item.name} to fill the remaining ${weightTaken.formatDecimal(4, false)} units.`;
  } else if (solution.remainingCapacity.gtZero()) {
    dom.fractionalNote.textContent = `All items fit completely with ${solution.remainingCapacity.formatDecimal(4, false)} units of capacity remaining.`;
  } else {
    dom.fractionalNote.textContent = "All selected items fit completely — knapsack capacity is 100% utilized with no fractional split needed.";
  }
}

function renderEmptySolution() {
  setStatus("pending", "Waiting input");
  dom.totalValue.textContent = "—";
  dom.totalValueCaption.textContent = "Enter capacity and item values to compute the optimal selection.";
  dom.weightUsed.textContent = "0 / 0";
  dom.itemsSelected.textContent = "0 of 0";
  dom.capacityPercent.textContent = "0%";
  dom.capacityBar.innerHTML = "";

  dom.selectedItemsList.innerHTML = "";
  const emptyMsg = document.createElement("p");
  emptyMsg.className = "empty-selection";
  emptyMsg.textContent = "No items calculated yet.";
  dom.selectedItemsList.appendChild(emptyMsg);

  dom.fractionalNote.textContent = "Add items and capacity, then click Calculate solution to run the greedy algorithm.";
}

function calculateAndRender() {
  const validated = validateAndCollectInputs();
  if (!validated) return;

  const solution = solveFractionalKnapsack(validated.capacity, validated.items);
  renderSolution(validated.capacity, solution);
}

function loadExample() {
  clearInputErrors();
  dom.capacityInput.value = EXAMPLE_DATA.capacity;
  dom.itemsList.innerHTML = "";
  EXAMPLE_DATA.items.forEach((item) => {
    dom.itemsList.appendChild(createItemRow(item));
  });
  updateItemsCount();
  calculateAndRender();
}

function resetCalculator() {
  clearInputErrors();
  dom.capacityInput.value = "";
  dom.itemsList.innerHTML = "";
  dom.itemsList.appendChild(createItemRow({ name: "Item A", value: "", weight: "" }));
  updateItemsCount();
  renderEmptySolution();
  dom.capacityInput.focus();
}

function setupEventListeners() {
  dom.capacityInput.addEventListener("input", markModified);
  dom.capacityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      calculateAndRender();
    }
  });

  dom.addItemBtn.addEventListener("click", () => {
    const count = dom.itemsList.querySelectorAll(".div-4").length;
    const row = createItemRow({
      name: nextDefaultItemName(count),
      value: "",
      weight: ""
    });
    dom.itemsList.appendChild(row);
    updateItemsCount();
    markModified();
    const nameField = row.querySelector('[data-field="name"]');
    nameField.focus();
    nameField.select();
  });

  dom.calculateBtn.addEventListener("click", calculateAndRender);
  dom.loadExampleBtn.addEventListener("click", loadExample);
  dom.resetBtn.addEventListener("click", resetCalculator);

  [dom.navCalculator, dom.navHowItWorks].forEach((link) => {
    link.addEventListener("click", () => {
      dom.navCalculator.classList.remove("text-wrapper");
      dom.navCalculator.classList.add("div");
      dom.navHowItWorks.classList.remove("text-wrapper");
      dom.navHowItWorks.classList.add("div");

      link.classList.remove("div");
      link.classList.add("text-wrapper");
    });
  });
}

setupEventListeners();
loadExample();
