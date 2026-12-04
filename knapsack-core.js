"use strict";

/**
 * Shared Exact Rational (BigInt) Arithmetic & Multi-Strategy Fractional Knapsack Engine
 * Strategies: Greedy by Density (optimal), Greedy by Profit, Greedy by Weight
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

  toNumber() {
    return Number(this.num) / Number(this.den);
  }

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

  formatID(maxDecimals = 2, fixed = false) {
    const raw = this.formatRawDecimal(maxDecimals, fixed);
    const isNegative = raw.startsWith("-");
    const unsigned = isNegative ? raw.slice(1) : raw;
    const [intPart, fracPart] = unsigned.split(".");
    const formattedInt = formatIndonesianInteger(intPart);
    const sign = isNegative ? "-" : "";
    return fracPart ? `${sign}${formattedInt},${fracPart}` : `${sign}${formattedInt}`;
  }

  formatRatio(fixed = true) {
    if (this.num > 0n && this.mul(new Fraction(100n, 1n)).compare(Fraction.ONE) < 0) {
      return this.formatID(4, false);
    }
    return this.formatID(2, fixed);
  }

  formatPercent() {
    return `${this.mul(new Fraction(100n, 1n)).formatID(1, false)}%`;
  }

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

  formatAsciiFraction() {
    if (this.den <= 100n) {
      return `${this.num}/${this.den}`;
    }
    return this.formatPercent();
  }
}

Fraction.ZERO = new Fraction(0n, 1n);
Fraction.ONE = new Fraction(1n, 1n);

const PRESETS = {
  classic: {
    capacity: "50",
    items: [
      { name: "Barang A", value: "60", weight: "10", icon: "gemA" },
      { name: "Barang B", value: "100", weight: "20", icon: "gemB" },
      { name: "Barang C", value: "120", weight: "30", icon: "gemC" }
    ]
  },
  fraction: {
    capacity: "15/2",
    items: [
      { name: "Emas Bubuk", value: "45", weight: "5/2", icon: "gold" },
      { name: "Rempah Pilihan", value: "28", weight: "7/2", icon: "spice" },
      { name: "Kopi Arabika", value: "18", weight: "3", icon: "coffee" },
      { name: "Gula Aren", value: "12", weight: "4", icon: "sugar" }
    ]
  },
  overflow: {
    capacity: "40",
    items: [
      { name: "Laptop", value: "180", weight: "12", icon: "laptop" },
      { name: "Kamera", value: "150", weight: "15", icon: "camera" },
      { name: "Drone", value: "160", weight: "20", icon: "drone" },
      { name: "Headphone", value: "90", weight: "10", icon: "headphone" },
      { name: "Powerbank", value: "50", weight: "8", icon: "powerbank" }
    ]
  },
  fitall: {
    capacity: "100",
    items: [
      { name: "Buku Teks", value: "80", weight: "20", icon: "gemA" },
      { name: "Tablet", value: "150", weight: "15", icon: "laptop" },
      { name: "Alat Tulis", value: "40", weight: "10", icon: "gemB" }
    ]
  }
};

const GREEDY_STRATEGIES = {
  density: {
    key: "density",
    label: "Greedy by Density",
    sub: "Rasio N/B",
    criterionCol: "ratio",
    selectionNote: "Diurutkan dari rasio Nilai ÷ Berat tertinggi (Optimal)",
    traceNote: "Setiap barang diurutkan dari rasio Nilai ÷ Berat tertinggi ke terendah, lalu dievaluasi satu per satu hingga tas penuh.",
    compareItems: (a, b) => b.ratio.compare(a.ratio)
  },
  profit: {
    key: "profit",
    label: "Greedy by Profit",
    sub: "Nilai Tertinggi",
    criterionCol: "value",
    selectionNote: "Diurutkan dari Nilai (Profit) terbesar ke terkecil",
    traceNote: "Setiap barang diurutkan dari Nilai (Profit) terbesar ke terkecil tanpa melihat beratnya lebih dulu.",
    compareItems: (a, b) => b.value.compare(a.value)
  },
  weight: {
    key: "weight",
    label: "Greedy by Weight",
    sub: "Berat Teringan",
    criterionCol: "weight",
    selectionNote: "Diurutkan dari Berat terkecil (paling ringan) ke terbesar",
    traceNote: "Setiap barang diurutkan dari Berat paling ringan ke paling berat, lalu dimasukkan satu per satu hingga tas penuh.",
    compareItems: (a, b) => a.weight.compare(b.weight)
  }
};

const STRATEGY_ORDER = ["density", "profit", "weight"];

function solveFractionalKnapsack(capacity, items, strategyKey = "density") {
  const strategy = GREEDY_STRATEGIES[strategyKey] || GREEDY_STRATEGIES.density;

  const ranked = items
    .map((item, index) => ({
      ...item,
      originalIndex: index,
      ratio: item.value.div(item.weight)
    }))
    .sort((a, b) => {
      const cmp = strategy.compareItems(a, b);
      return cmp !== 0 ? cmp : a.originalIndex - b.originalIndex;
    });

  let remaining = capacity;
  let totalValue = Fraction.ZERO;
  let totalWeightUsed = Fraction.ZERO;
  const selections = [];
  const trace = [];
  let fractionalPick = null;

  ranked.forEach((item, rankIdx) => {
    const remainingBefore = remaining;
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
      remainingBefore,
      remainingAfter: remaining,
      totalValueAfter: totalValue,
      totalWeightAfter: totalWeightUsed,
      decision,
      colorIndex
    });
  });

  return {
    strategyKey: strategy.key,
    strategy,
    ranked,
    totalValue,
    totalWeightUsed,
    remainingCapacity: remaining,
    selections,
    trace,
    fractionalPick,
    totalItemCount: items.length
  };
}

function solveAllStrategies(capacity, items) {
  const results = {};
  STRATEGY_ORDER.forEach((key) => {
    results[key] = solveFractionalKnapsack(capacity, items, key);
  });
  return results;
}
