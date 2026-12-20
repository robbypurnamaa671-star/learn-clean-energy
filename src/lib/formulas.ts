// Pure, unit-tested formulas used by simulations and calculators.
// All functions validate inputs and never return NaN/Infinity: they return null
// when a result cannot be computed from the inputs given.

export const WATER_DENSITY = 1000; // kg/m³
export const GRAVITY = 9.81; // m/s²
export const AIR_DENSITY = 1.225; // kg/m³ at sea level, 15 °C
export const STC_IRRADIANCE = 1000; // W/m²

const finite = (...n: number[]) => n.every((x) => Number.isFinite(x));
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** Round for display with a sensible number of significant decimals. */
export function round(x: number, decimals = 2): number {
  const f = 10 ** decimals;
  return Math.round((x + Number.EPSILON) * f) / f;
}

// ---------------- Solar ----------------
export interface SolarSimInput {
  irradiance: number; // W/m²
  capacityKw: number; // kWp (rated at 1000 W/m²)
  hours: number; // hours of exposure at that irradiance
  efficiencyPct: number; // system efficiency (inverter, wiring, temperature, dirt), %
}
export function solarSimulation(i: SolarSimInput) {
  if (!finite(i.irradiance, i.capacityKw, i.hours, i.efficiencyPct)) return null;
  const irr = Math.max(0, i.irradiance);
  const eff = clamp(i.efficiencyPct, 0, 100) / 100;
  const powerKw = Math.max(0, i.capacityKw) * (irr / STC_IRRADIANCE) * eff;
  const energyKwh = powerKw * Math.max(0, i.hours);
  return { powerKw, energyKwh, monthlyKwh: energyKwh * 30, yearlyKwh: energyKwh * 365 };
}

// ---------------- Wind ----------------
export interface WindSimInput {
  windSpeed: number; // m/s
  ratedKw: number;
  hours: number;
  cutIn?: number;
  rated?: number;
  cutOut?: number;
}
/** Simplified power curve: 0 below cut-in, cubic rise to rated speed, flat to cut-out, 0 above. */
export function windPowerFraction(v: number, cutIn = 3, rated = 12, cutOut = 25): number {
  if (!finite(v) || v < cutIn || v >= cutOut) return 0;
  if (v >= rated) return 1;
  return (v ** 3 - cutIn ** 3) / (rated ** 3 - cutIn ** 3);
}
export function windSimulation(i: WindSimInput) {
  if (!finite(i.windSpeed, i.ratedKw, i.hours)) return null;
  const { cutIn = 3, rated = 12, cutOut = 25 } = i;
  const fraction = windPowerFraction(i.windSpeed, cutIn, rated, cutOut);
  const powerKw = Math.max(0, i.ratedKw) * fraction;
  const energyKwh = powerKw * Math.max(0, i.hours);
  let status: 'below-cut-in' | 'ramping' | 'rated' | 'cut-out';
  if (i.windSpeed < cutIn) status = 'below-cut-in';
  else if (i.windSpeed >= cutOut) status = 'cut-out';
  else if (i.windSpeed >= rated) status = 'rated';
  else status = 'ramping';
  return { fraction, powerKw, energyKwh, status };
}
/** Theoretical kinetic power in the wind through a swept area: ½ ρ A v³ (W). */
export function windPowerInAir(speed: number, sweptAreaM2: number, density = AIR_DENSITY) {
  if (!finite(speed, sweptAreaM2, density)) return null;
  return 0.5 * density * Math.max(0, sweptAreaM2) * Math.max(0, speed) ** 3;
}

// ---------------- Hydro ----------------
export interface HydroInput {
  flow: number; // m³/s
  head: number; // m
  efficiencyPct: number;
}
export function hydroPower(i: HydroInput) {
  if (!finite(i.flow, i.head, i.efficiencyPct)) return null;
  const eff = clamp(i.efficiencyPct, 0, 100) / 100;
  const watts = WATER_DENSITY * GRAVITY * Math.max(0, i.flow) * Math.max(0, i.head) * eff;
  return { watts, kw: watts / 1000, dailyKwh: (watts / 1000) * 24 };
}

// ---------------- Battery ----------------
export interface BatterySimInput {
  capacityKwh: number;
  chargePct: number;
  loadW: number;
  usablePct?: number; // share of capacity that may be used (depth of discharge)
}
export function batterySimulation(i: BatterySimInput) {
  if (!finite(i.capacityKwh, i.chargePct, i.loadW)) return null;
  const usable = clamp(i.usablePct ?? 100, 0, 100) / 100;
  const cap = Math.max(0, i.capacityKwh);
  const stored = cap * (clamp(i.chargePct, 0, 100) / 100);
  // Energy that can be drawn without going below the minimum reserve.
  const reserve = cap * (1 - usable);
  const availableKwh = Math.max(0, stored - reserve);
  const runtimeH = i.loadW > 0 ? (availableKwh * 1000) / i.loadW : null;
  return { storedKwh: stored, availableKwh, runtimeH };
}

// ---------------- Appliances / consumption ----------------
export interface Appliance {
  id: string;
  name: string;
  watts: number;
  hoursPerDay: number;
  quantity: number;
}
export function applianceDailyKwh(a: Pick<Appliance, 'watts' | 'hoursPerDay' | 'quantity'>) {
  if (!finite(a.watts, a.hoursPerDay, a.quantity)) return 0;
  return (Math.max(0, a.watts) * clamp(a.hoursPerDay, 0, 24) * Math.max(0, a.quantity)) / 1000;
}
export function consumption(watts: number, hoursPerDay: number, days: number) {
  if (!finite(watts, hoursPerDay, days)) return null;
  const daily = (Math.max(0, watts) * clamp(hoursPerDay, 0, 24)) / 1000;
  return {
    dailyKwh: daily,
    periodKwh: daily * Math.max(0, days),
    monthlyKwh: daily * 30,
    annualKwh: daily * 365,
  };
}
export function cost(kwh: number, tariff: number) {
  if (!finite(kwh, tariff)) return null;
  return Math.max(0, kwh) * Math.max(0, tariff);
}

// ---------------- Solar sizing & savings ----------------
export interface SolarSizeInput {
  dailyKwh: number;
  sunHours: number;
  panelW: number;
  efficiencyPct: number;
}
export function solarSize(i: SolarSizeInput) {
  if (!finite(i.dailyKwh, i.sunHours, i.panelW, i.efficiencyPct)) return null;
  const eff = clamp(i.efficiencyPct, 0, 100) / 100;
  if (i.sunHours <= 0 || eff <= 0 || i.dailyKwh <= 0) return null;
  const arrayKw = i.dailyKwh / (i.sunHours * eff);
  const panels = i.panelW > 0 ? Math.ceil((arrayKw * 1000) / i.panelW - 1e-9) : null;
  const installedKw = panels !== null ? (panels * i.panelW) / 1000 : arrayKw;
  return { arrayKw, panels, installedKw };
}

export interface SolarSavingsInput {
  systemKw: number;
  sunHours: number;
  efficiencyPct: number;
  tariff: number;
  offsetPct: number; // share of generated energy that replaces purchased electricity
  installCost: number;
}
export function solarSavings(i: SolarSavingsInput) {
  if (!finite(i.systemKw, i.sunHours, i.efficiencyPct, i.tariff, i.offsetPct)) return null;
  const eff = clamp(i.efficiencyPct, 0, 100) / 100;
  const dailyKwh = Math.max(0, i.systemKw) * Math.max(0, i.sunHours) * eff;
  const annualKwh = dailyKwh * 365;
  const annualSavings = annualKwh * (clamp(i.offsetPct, 0, 100) / 100) * Math.max(0, i.tariff);
  const paybackYears = finite(i.installCost) && i.installCost > 0 && annualSavings > 0 ? i.installCost / annualSavings : null;
  return { dailyKwh, annualKwh, annualSavings, monthlySavings: annualSavings / 12, paybackYears };
}

// ---------------- Battery sizing ----------------
export interface BatterySizeInput {
  loads: { watts: number; hours: number; quantity: number }[];
  usablePct: number;
  efficiencyPct: number;
}
export function batterySize(i: BatterySizeInput) {
  const usable = clamp(i.usablePct, 0, 100) / 100;
  const eff = clamp(i.efficiencyPct, 0, 100) / 100;
  if (!finite(usable, eff) || usable <= 0 || eff <= 0) return null;
  const energyWh = i.loads.reduce((s, l) => (finite(l.watts, l.hours, l.quantity) ? s + Math.max(0, l.watts) * Math.max(0, l.hours) * Math.max(0, l.quantity) : s), 0);
  const peakW = i.loads.reduce((s, l) => (finite(l.watts, l.quantity) ? s + Math.max(0, l.watts) * Math.max(0, l.quantity) : s), 0);
  const requiredKwh = energyWh / 1000 / (usable * eff);
  return { energyKwh: energyWh / 1000, requiredKwh, peakKw: peakW / 1000 };
}

// ---------------- Carbon ----------------
export function carbonEmissions(kwh: number, factorKgPerKwh: number) {
  if (!finite(kwh, factorKgPerKwh)) return null;
  const kg = Math.max(0, kwh) * Math.max(0, factorKgPerKwh);
  return { kg, tonnes: kg / 1000 };
}

// ---------------- Efficiency comparison ----------------
export interface EfficiencyInput {
  oldW: number;
  newW: number;
  hoursPerDay: number;
  days: number;
  tariff: number;
  quantity: number;
}
export function efficiencyComparison(i: EfficiencyInput) {
  if (!finite(i.oldW, i.newW, i.hoursPerDay, i.days, i.tariff, i.quantity)) return null;
  const h = clamp(i.hoursPerDay, 0, 24) * Math.max(0, i.days) * Math.max(0, i.quantity);
  const oldKwh = (Math.max(0, i.oldW) * h) / 1000;
  const newKwh = (Math.max(0, i.newW) * h) / 1000;
  const savedKwh = oldKwh - newKwh;
  const tariff = Math.max(0, i.tariff);
  return {
    oldKwh,
    newKwh,
    savedKwh,
    oldCost: oldKwh * tariff,
    newCost: newKwh * tariff,
    savedCost: savedKwh * tariff,
    savedPct: oldKwh > 0 ? (savedKwh / oldKwh) * 100 : 0,
  };
}

/** Parse a user-entered number, accepting a comma as decimal separator. */
export function parseNum(v: string | number): number {
  if (typeof v === 'number') return v;
  const s = v.trim().replace(/\s/g, '').replace(',', '.');
  if (s === '') return NaN;
  return Number(s);
}

export function fmt(n: number | null | undefined, decimals = 2): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  return n.toLocaleString(undefined, { maximumFractionDigits: decimals, minimumFractionDigits: 0 });
}
