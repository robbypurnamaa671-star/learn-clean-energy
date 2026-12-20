// Region-aware season helpers. Ingredient seasons are written for temperate northern regions.
import type { Ingredient, Season } from '../content/types';
import type { Region } from './settings';

export const SEASON_LABEL: Record<Season, string> = {
  spring: 'Spring',
  summer: 'Summer',
  autumn: 'Autumn',
  winter: 'Winter',
  'all-year': 'All year',
  'stores-well': 'Stores well (available year round)',
};

const FLIP: Partial<Record<Season, Season>> = { spring: 'autumn', autumn: 'spring', summer: 'winter', winter: 'summer' };

/** Seasons for the user's region, or null when the region has no fixed seasonal calendar. */
export function seasonsFor(i: Ingredient, region: Region): Season[] | null {
  const s = i.season ?? [];
  if (!s.length) return [];
  if (region === 'generic') {
    // Tropical / other climates: only keep the non-calendar notes.
    const keep = s.filter((x) => x === 'all-year' || x === 'stores-well');
    return keep.length ? keep : null;
  }
  if (region === 'south-temperate') return s.map((x) => FLIP[x] ?? x);
  return s;
}

export function currentSeason(region: Region, d = new Date()): Season | null {
  if (region === 'generic') return null;
  const m = d.getMonth(); // 0 = Jan
  const north: Season = m <= 1 || m === 11 ? 'winter' : m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'autumn';
  return region === 'north-temperate' ? north : FLIP[north]!;
}

export function inSeasonNow(i: Ingredient, region: Region, d = new Date()): boolean {
  const cur = currentSeason(region, d);
  const s = seasonsFor(i, region);
  return !!cur && !!s && s.includes(cur);
}

export const REGION_LABEL: Record<Region, string> = {
  'north-temperate': 'Temperate, Northern Hemisphere',
  'south-temperate': 'Temperate, Southern Hemisphere',
  generic: 'Tropical or other climate',
};
