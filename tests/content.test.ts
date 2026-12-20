import { describe, expect, it } from 'vitest';
import { ENERGY_SOURCES } from '../src/content/sources';
import { TECHNOLOGIES, TECH_CATEGORIES } from '../src/content/technologies';
import { LESSONS, LEARNING_PATHS } from '../src/content/lessons';
import { QUIZ_CATEGORIES } from '../src/content/quizzes';
import { GLOSSARY } from '../src/content/glossary';
import { hasIllustration } from '../src/illustrations/Illustration';
import { isCorrect } from '../src/components/QuestionView';
import type { QuizQuestion } from '../src/content/types';

const unique = (ids: string[]) => new Set(ids).size === ids.length;

function checkQ(q: QuizQuestion, where: string) {
  if (q.type === 'mc') {
    expect(q.answer, where).toBeGreaterThanOrEqual(0);
    expect(q.answer, where).toBeLessThan(q.options.length);
    expect(isCorrect(q, q.answer)).toBe(true);
  }
  if (q.type === 'numeric') expect(isCorrect(q, String(q.answer))).toBe(true);
  if (q.type === 'match') expect(isCorrect(q, Object.fromEntries(q.pairs.map((p) => [p.left, p.right])))).toBe(true);
  if (q.type === 'tf') expect(isCorrect(q, q.answer)).toBe(true);
  if (q.diagram) expect(hasIllustration(q.diagram), `${where} diagram ${q.diagram}`).toBe(true);
  expect(q.explanation.length, where).toBeGreaterThan(10);
}

describe('content integrity', () => {
  it('unique ids', () => {
    expect(unique(ENERGY_SOURCES.map((s) => s.id))).toBe(true);
    expect(unique(TECHNOLOGIES.map((s) => s.id))).toBe(true);
    expect(unique(LESSONS.map((s) => s.id))).toBe(true);
    expect(unique(GLOSSARY.map((s) => s.id))).toBe(true);
    QUIZ_CATEGORIES.forEach((c) => expect(unique(c.questions.map((q) => q.id))).toBe(true));
  });
  it('cross references resolve', () => {
    const lessonIds = new Set(LESSONS.map((l) => l.id));
    const techIds = new Set(TECHNOLOGIES.map((t) => t.id));
    const gIds = new Set(GLOSSARY.map((g) => g.id));
    for (const s of ENERGY_SOURCES) {
      s.relatedLessons.forEach((l) => expect(lessonIds.has(l), `${s.id}->${l}`).toBe(true));
      s.relatedTech.forEach((t) => expect(techIds.has(t), `${s.id}->${t}`).toBe(true));
      expect(hasIllustration(s.illustration), s.illustration).toBe(true);
    }
    for (const t of TECHNOLOGIES) {
      expect(TECH_CATEGORIES.some((c) => c.id === t.category)).toBe(true);
      t.relatedLessons.forEach((l) => expect(lessonIds.has(l), `${t.id}->${l}`).toBe(true));
      expect(hasIllustration(t.illustration), t.illustration).toBe(true);
    }
    for (const l of LESSONS) {
      l.related.forEach((r) => expect(lessonIds.has(r), `${l.id}->${r}`).toBe(true));
      l.sections.forEach((s) => s.diagram && expect(hasIllustration(s.diagram), s.diagram).toBe(true));
      l.check.forEach((q) => checkQ(q, l.id));
      expect(LEARNING_PATHS.some((p) => p.lessonIds.includes(l.id))).toBe(true);
    }
    GLOSSARY.forEach((g) => g.related.forEach((r) => expect(gIds.has(r), `${g.id}->${r}`).toBe(true)));
  });
  it('quizzes are valid and cover all levels', () => {
    expect(QUIZ_CATEGORIES.length).toBe(9);
    for (const c of QUIZ_CATEGORIES) {
      for (const d of ['beginner', 'intermediate', 'advanced']) expect(c.questions.filter((q) => q.difficulty === d).length, `${c.id} ${d}`).toBeGreaterThan(0);
      c.questions.forEach((q) => checkQ(q, `${c.id}/${q.id}`));
    }
  });
  it('nuclear is low-carbon but not renewable', () => {
    const n = ENERGY_SOURCES.find((s) => s.id === 'nuclear')!;
    expect(n.category).toBe('non-renewable');
    expect(n.classification.toLowerCase()).toContain('not renewable');
  });
  it('numeric answers tolerate small rounding only', () => {
    const q = { id: 'x', type: 'numeric', difficulty: 'beginner', prompt: '', explanation: 'xxxxxxxxxxx', answer: 100, unit: 'W', tolerance: 0.02 } as QuizQuestion;
    expect(isCorrect(q, '101')).toBe(true);
    expect(isCorrect(q, '103')).toBe(false);
    expect(isCorrect(q, 'abc')).toBe(false);
  });
});
