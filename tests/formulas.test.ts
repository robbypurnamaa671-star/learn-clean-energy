import { describe, expect, it } from 'vitest';
import * as f from '../src/lib/formulas';

describe('formulas', () => {
  it('solar simulation', () => {
    const r = f.solarSimulation({ irradiance: 1000, capacityKw: 3, hours: 5, efficiencyPct: 80 })!;
    expect(r.powerKw).toBeCloseTo(2.4);
    expect(r.energyKwh).toBeCloseTo(12);
    expect(f.solarSimulation({ irradiance: 500, capacityKw: 4, hours: 2, efficiencyPct: 100 })!.energyKwh).toBeCloseTo(4);
  });
  it('wind power curve', () => {
    expect(f.windPowerFraction(2)).toBe(0);
    expect(f.windPowerFraction(12)).toBe(1);
    expect(f.windPowerFraction(20)).toBe(1);
    expect(f.windPowerFraction(25)).toBe(0);
    expect(f.windPowerFraction(7.5)).toBeCloseTo((7.5 ** 3 - 27) / (1728 - 27));
    const r = f.windSimulation({ windSpeed: 15, ratedKw: 2000, hours: 10 })!;
    expect(r.energyKwh).toBe(20000);
    expect(r.status).toBe('rated');
    expect(f.windPowerInAir(10, 100)! / f.windPowerInAir(5, 100)!).toBeCloseTo(8);
  });
  it('hydro', () => {
    expect(f.hydroPower({ flow: 2, head: 10, efficiencyPct: 90 })!.kw).toBeCloseTo(176.58);
    expect(f.hydroPower({ flow: 1, head: 50, efficiencyPct: 80 })!.watts).toBeCloseTo(392400);
  });
  it('battery simulation respects reserve', () => {
    const r = f.batterySimulation({ capacityKwh: 10, chargePct: 80, loadW: 500, usablePct: 90 })!;
    expect(r.storedKwh).toBeCloseTo(8);
    expect(r.availableKwh).toBeCloseTo(7);
    expect(r.runtimeH).toBeCloseTo(14);
    expect(f.batterySimulation({ capacityKwh: 10, chargePct: 5, loadW: 500, usablePct: 90 })!.availableKwh).toBe(0);
  });
  it('consumption & cost', () => {
    const c = f.consumption(100, 4, 30)!;
    expect(c.dailyKwh).toBeCloseTo(0.4);
    expect(c.periodKwh).toBeCloseTo(12);
    expect(c.annualKwh).toBeCloseTo(146);
    expect(f.cost(12, 0.2)).toBeCloseTo(2.4);
    expect(f.applianceDailyKwh({ watts: 60, hoursPerDay: 24, quantity: 2 })).toBeCloseTo(2.88);
  });
  it('solar size', () => {
    const r = f.solarSize({ dailyKwh: 12, sunHours: 5, panelW: 500, efficiencyPct: 80 })!;
    expect(r.arrayKw).toBeCloseTo(3);
    expect(r.panels).toBe(6);
    expect(f.solarSize({ dailyKwh: 10, sunHours: 4.5, panelW: 400, efficiencyPct: 80 })!.panels).toBe(7);
    expect(f.solarSize({ dailyKwh: 10, sunHours: 0, panelW: 400, efficiencyPct: 80 })).toBeNull();
  });
  it('solar savings & payback', () => {
    const r = f.solarSavings({ systemKw: 3, sunHours: 5, efficiencyPct: 80, tariff: 0.2, offsetPct: 100, installCost: 4380 })!;
    expect(r.annualKwh).toBeCloseTo(4380);
    expect(r.annualSavings).toBeCloseTo(876);
    expect(r.paybackYears).toBeCloseTo(5);
    expect(f.solarSavings({ systemKw: 3, sunHours: 5, efficiencyPct: 80, tariff: 0.2, offsetPct: 100, installCost: NaN })!.paybackYears).toBeNull();
  });
  it('battery size', () => {
    const r = f.batterySize({ loads: [{ watts: 100, hours: 5, quantity: 2 }], usablePct: 80, efficiencyPct: 90 })!;
    expect(r.energyKwh).toBeCloseTo(1);
    expect(r.requiredKwh).toBeCloseTo(1 / 0.72);
    expect(r.peakKw).toBeCloseTo(0.2);
  });
  it('carbon & efficiency', () => {
    expect(f.carbonEmissions(300, 0.5)!.kg).toBe(150);
    const e = f.efficiencyComparison({ oldW: 60, newW: 9, hoursPerDay: 5, days: 1, quantity: 1, tariff: 0.2 })!;
    expect(e.savedKwh).toBeCloseTo(0.255);
    expect(e.savedCost).toBeCloseTo(0.051);
    expect(e.savedPct).toBeCloseTo(85);
  });
  it('never returns NaN for bad input', () => {
    expect(f.solarSimulation({ irradiance: NaN, capacityKw: 1, hours: 1, efficiencyPct: 1 })).toBeNull();
    expect(f.parseNum('1,5')).toBe(1.5);
    expect(Number.isNaN(f.parseNum(''))).toBe(true);
    expect(f.fmt(NaN)).toBe('—');
  });
});
