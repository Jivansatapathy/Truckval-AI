export type EuroStandard = "Euro 5" | "Euro 6" | "Euro 6c" | "Euro 6d";
export type AxleConfig = "4x2" | "6x2" | "6x4" | "8x4";

export interface Listing {
  vin: string;
  make: string;
  model: string;
  year: number;
  mileage: number;
  euroStandard: EuroStandard;
  horsepower: number;
  axleConfig: AxleConfig;
  price: number;
  country: string;
  dealer: string;
  registrationDate: string;
}

const MODELS = [
  { make: "Volvo", model: "FH", hpRange: [420, 540] },
  { make: "Scania", model: "R450", hpRange: [410, 500] },
  { make: "DAF", model: "XF 480", hpRange: [430, 530] },
  { make: "MAN", model: "TGX 18.510", hpRange: [460, 540] },
  { make: "Mercedes", model: "Actros", hpRange: [420, 530] },
];

const COUNTRIES = [
  "Germany",
  "Netherlands",
  "Poland",
  "Belgium",
  "France",
  "Spain",
  "Italy",
  "Sweden",
];
const DEALERS = [
  "EuroTruck GmbH",
  "Nordic Fleet AB",
  "TransAuto BV",
  "Camions Pro SA",
  "Veicoli Italia SRL",
  "Iberia Trucks SL",
  "PolFleet Sp. z o.o.",
  "BeNeLux Heavy NV",
];
const EUROS: EuroStandard[] = ["Euro 5", "Euro 6", "Euro 6c", "Euro 6d"];
const AXLES: AxleConfig[] = ["4x2", "6x2", "6x4", "8x4"];

// Seeded PRNG so the dataset is deterministic
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function vin(rand: () => number) {
  const chars = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789";
  let v = "";
  for (let i = 0; i < 17; i++) v += chars[Math.floor(rand() * chars.length)];
  return v;
}

function generate(): Listing[] {
  const rand = mulberry32(42);
  const list: Listing[] = [];
  for (let i = 0; i < 220; i++) {
    const m = MODELS[Math.floor(rand() * MODELS.length)];
    const year = 2015 + Math.floor(rand() * 10); // 2015–2024
    const age = 2025 - year;
    const mileage = Math.round((40_000 + rand() * 180_000) * Math.max(0.5, age / 3));
    const hp = m.hpRange[0] + Math.floor(rand() * (m.hpRange[1] - m.hpRange[0]));
    const euro =
      year >= 2020
        ? rand() > 0.5
          ? "Euro 6d"
          : "Euro 6c"
        : EUROS[Math.floor(rand() * EUROS.length)];
    const axle = AXLES[Math.floor(rand() * AXLES.length)];

    // Pricing model
    const base = 95_000;
    const depreciation = age * 7500 + (mileage / 10_000) * 850;
    const hpBonus = (hp - 420) * 90;
    const euroBonus =
      euro === "Euro 6d" ? 6000 : euro === "Euro 6c" ? 3500 : euro === "Euro 6" ? 1500 : 0;
    const noise = (rand() - 0.5) * 8000;
    const price = Math.max(15_000, Math.round(base - depreciation + hpBonus + euroBonus + noise));

    const country = COUNTRIES[Math.floor(rand() * COUNTRIES.length)];
    const dealer = DEALERS[Math.floor(rand() * DEALERS.length)];
    const regMonth = 1 + Math.floor(rand() * 12);
    const regDay = 1 + Math.floor(rand() * 28);
    const registrationDate = `${year}-${String(regMonth).padStart(2, "0")}-${String(regDay).padStart(2, "0")}`;

    list.push({
      vin: vin(rand),
      make: m.make,
      model: m.model,
      year,
      mileage,
      euroStandard: euro as EuroStandard,
      horsepower: hp,
      axleConfig: axle,
      price,
      country,
      dealer,
      registrationDate,
    });
  }
  return list;
}

export const LISTINGS: Listing[] = generate();

export const MAKES = Array.from(new Set(LISTINGS.map((l) => l.make))).sort();
export const MODELS_LIST = Array.from(new Set(LISTINGS.map((l) => l.model))).sort();
export const COUNTRIES_LIST = Array.from(new Set(LISTINGS.map((l) => l.country))).sort();
export const EURO_LIST: EuroStandard[] = ["Euro 5", "Euro 6", "Euro 6c", "Euro 6d"];
export const AXLE_LIST: AxleConfig[] = ["4x2", "6x2", "6x4", "8x4"];

export function getComparablePool(make: string, model: string): Listing[] {
  const comps = LISTINGS.filter((l) => l.make === make && l.model === model);
  return comps.length > 5 ? comps : LISTINGS.filter((l) => l.make === make);
}

function computeEstimate(
  age: number,
  mileage: number,
  horsepower: number,
  euroStandard: EuroStandard,
  pool: Listing[],
) {
  const base = 95_000;
  const depreciation = age * 7500 + (mileage / 10_000) * 850;
  const hpBonus = (horsepower - 420) * 90;
  const euroBonus =
    euroStandard === "Euro 6d"
      ? 6000
      : euroStandard === "Euro 6c"
        ? 3500
        : euroStandard === "Euro 6"
          ? 1500
          : 0;

  const estimated = Math.max(15_000, Math.round(base - depreciation + hpBonus + euroBonus));

  const prices = pool.map((p) => p.price).sort((a, b) => a - b);
  const lo = prices[Math.floor(prices.length * 0.15)] ?? estimated * 0.9;
  const hi = prices[Math.floor(prices.length * 0.85)] ?? estimated * 1.1;

  const sampleScore = Math.min(1, pool.length / 30);
  const ageScore = Math.max(0.4, 1 - age / 12);
  const confidence = Math.round((0.55 * sampleScore + 0.45 * ageScore) * 100);

  return {
    estimated,
    low: Math.round(Math.min(lo, estimated * 0.88)),
    high: Math.round(Math.max(hi, estimated * 1.12)),
    confidence,
    sampleSize: pool.length,
  };
}

export type ValuationInput = {
  make: string;
  model: string;
  year: number;
  mileage: number;
  horsepower: number;
  euroStandard: EuroStandard;
};

export function estimateValue(input: ValuationInput) {
  const pool = getComparablePool(input.make, input.model);
  const age = 2025 - input.year;
  return computeEstimate(age, input.mileage, input.horsepower, input.euroStandard, pool);
}

/** Assumed annual mileage accrual used to project mileage forward for forecasting. */
const ASSUMED_ANNUAL_MILEAGE = 90_000;

/** Projects the estimated value `monthsAhead` months into the future, aging the truck and accruing mileage. */
export function forecastValue(input: ValuationInput, monthsAhead: number) {
  const pool = getComparablePool(input.make, input.model);
  const yearsAhead = monthsAhead / 12;
  const age = 2025 - input.year + yearsAhead;
  const projectedMileage = input.mileage + ASSUMED_ANNUAL_MILEAGE * yearsAhead;
  return computeEstimate(age, projectedMileage, input.horsepower, input.euroStandard, pool);
}
