import { describe, expect, it } from 'vitest';
import { addQuantities, compatible, convert, formatAmount, parseNum, toSystem } from '../src/lib/units';
import { addDays, diffDays, startOfWeek, dayKey, parseDay } from '../src/lib/dates';
import { estimateDailyEnergy, macroSplit, mifflinStJeor } from '../src/lib/nutrition';
import { csvCell, parseCsv, toCsv } from '../src/lib/csv';
import { sanitizeSettings } from '../src/lib/settings';
import { currentSeason, seasonsFor } from '../src/lib/seasons';
import { getIngredient } from '../src/content/ingredients';
import { expiryState } from '../src/services/tracking';

describe('units', () => {
  it('converts compatible units only', () => {
    expect(convert(1, 'kg', 'g')).toBe(1000);
    expect(convert(1, 'tbsp', 'tsp')).toBeCloseTo(3, 3);
    expect(convert(1, 'g', 'ml')).toBeNull();
    expect(convert(1, 'piece', 'clove')).toBeNull();
    expect(compatible('cup', 'ml')).toBe(true);
    expect(compatible('piece', 'piece')).toBe(true);
    expect(compatible('piece', 'g')).toBe(false);
  });
  it('adds quantities into a tidy unit', () => {
    const s = addQuantities({ qty: 500, unit: 'g' }, { qty: 1, unit: 'kg' });
    expect(s).not.toBeNull();
    expect(convert(s!.qty, s!.unit, 'g')).toBeCloseTo(1500, 5);
    expect(addQuantities({ qty: 2, unit: 'piece' }, { qty: 100, unit: 'g' })).toBeNull();
  });
  it('formats and parses numbers', () => {
    expect(parseNum('2,5')).toBe(2.5);
    expect(parseNum('abc')).toBeNull();
    expect(parseNum('')).toBeNull();
    expect(formatAmount(0.5, 'cup')).toMatch(/½|1\/2/);
    expect(toSystem(1000, 'g', 'us').unit).toBe('lb');
  });
});

describe('dates', () => {
  it('handles day arithmetic across months and DST-safe keys', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(diffDays('2026-03-28', '2026-04-02')).toBe(5);
    expect(startOfWeek('2026-12-20', 1)).toBe('2026-12-14');
    expect(startOfWeek('2026-12-20', 0)).toBe('2026-12-20');
    expect(dayKey(parseDay('2026-10-25'))).toBe('2026-10-25');
  });
});

describe('energy estimate', () => {
  it('matches the published Mifflin–St Jeor equation', () => {
    // 10*70 + 6.25*175 - 5*30 + 5 = 1648.75
    expect(mifflinStJeor({ weightKg: 70, heightCm: 175, age: 30, sex: 'male' })).toBeCloseTo(1648.75, 2);
    // 10*60 + 6.25*165 - 5*40 - 161 = 1270.25
    expect(mifflinStJeor({ weightKg: 60, heightCm: 165, age: 40, sex: 'female' })).toBeCloseTo(1270.25, 2);
    const e = estimateDailyEnergy({ weightKg: 70, heightCm: 175, age: 30, sex: 'male', activity: 'moderate' });
    expect(e.tdee).toBe(2550); // 1648.75 * 1.55 = 2555.6 -> nearest 50
    expect(e.low).toBeLessThan(e.tdee);
    expect(e.high).toBeGreaterThan(e.tdee);
  });
  it('macro split sums to 100', () => {
    const s = macroSplit({ kcal: 500, protein: 20, carbs: 60, fat: 15, fiber: 8 });
    expect(s.protein + s.carbs + s.fat).toBeCloseTo(100, 5);
    expect(macroSplit({ kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 })).toEqual({ protein: 0, carbs: 0, fat: 0 });
  });
});

describe('csv', () => {
  it('escapes quotes, commas and spreadsheet formulas', () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell('=SUM(A1)')).toMatch(/^"?'=SUM/);
    const text = toCsv(['Name', 'Qty'], [['Oats, rolled', 2], ['Line\nbreak', null]]);
    const rows = parseCsv(text);
    expect(rows[0]).toEqual(['Name', 'Qty']);
    expect(rows[1]).toEqual(['Oats, rolled', '2']);
    expect(rows[2][0]).toBe('Line\nbreak');
  });
});

describe('settings', () => {
  it('sanitizes bad values to safe defaults', () => {
    const s = sanitizeSettings({ currency: 'dollars', waterGoalMl: 99999, units: 'imperial', weekStart: 5, reminderTime: '25:00', expiryWarnDays: 0, theme: 'neon' });
    expect(s.currency).toBe('USD');
    expect(s.waterGoalMl).toBeNull();
    expect(s.units).toBe('metric');
    expect(s.weekStart).toBe(1);
    expect(s.reminderTime).toBe('09:00');
    expect(s.expiryWarnDays).toBe(3);
    expect(s.theme).toBe('system');
    expect(sanitizeSettings(null).onboarded).toBe(false);
  });
});

describe('seasons and expiry', () => {
  it('flips seasons for the southern hemisphere and hides them for other climates', () => {
    const tomato = getIngredient('tomato')!;
    expect(seasonsFor(tomato, 'north-temperate')).toEqual(['summer']);
    expect(seasonsFor(tomato, 'south-temperate')).toEqual(['winter']);
    expect(seasonsFor(tomato, 'generic')).toBeNull();
    expect(seasonsFor(getIngredient('onion')!, 'generic')).toEqual(['stores-well']);
    expect(currentSeason('north-temperate', new Date(2026, 6, 1))).toBe('summer');
    expect(currentSeason('south-temperate', new Date(2026, 6, 1))).toBe('winter');
  });
  it('classifies expiry dates', () => {
    const today = '2026-12-20';
    expect(expiryState({ expiryDate: null }, 3, today).state).toBe('none');
    expect(expiryState({ expiryDate: '2026-12-19' }, 3, today).state).toBe('passed');
    expect(expiryState({ expiryDate: '2026-12-20' }, 3, today).state).toBe('today');
    expect(expiryState({ expiryDate: '2026-12-22' }, 3, today).state).toBe('soon');
    expect(expiryState({ expiryDate: '2027-01-10' }, 3, today).state).toBe('ok');
  });
});
