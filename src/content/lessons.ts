import type { LearningPath, Lesson } from './types';
import { BASICS_LESSONS, RENEWABLE_LESSONS } from './lessons-basics';
import { FUTURE_LESSONS, SYSTEMS_LESSONS } from './lessons-advanced';

export const LESSONS: Lesson[] = [...BASICS_LESSONS, ...RENEWABLE_LESSONS, ...SYSTEMS_LESSONS, ...FUTURE_LESSONS];

export const LEARNING_PATHS: LearningPath[] = [
  { id: 'basics', name: 'Understanding Energy', level: 'Beginner', icon: 'Sprout', description: 'Start here: what energy and electricity are, and why clean energy matters.', lessonIds: BASICS_LESSONS.map((l) => l.id) },
  { id: 'renewables', name: 'Renewable Technologies', level: 'Intermediate', icon: 'Sun', description: 'How solar, wind, hydro, geothermal and batteries actually work.', lessonIds: RENEWABLE_LESSONS.map((l) => l.id) },
  { id: 'systems', name: 'Energy Systems', level: 'Advanced', icon: 'Network', description: 'Grids, storage, design, efficiency, emissions and economics.', lessonIds: SYSTEMS_LESSONS.map((l) => l.id) },
  { id: 'future', name: 'Future Energy', level: 'Explorer', icon: 'Rocket', description: 'Hydrogen, next-gen batteries, smart grids and emerging tech.', lessonIds: FUTURE_LESSONS.map((l) => l.id) },
];

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
export const pathById = (id: string) => LEARNING_PATHS.find((p) => p.id === id);
