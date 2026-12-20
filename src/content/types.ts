// Bundled (read-only) educational content types.
// User-generated data lives in IndexedDB; see src/db/schema.ts.

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface EnergySource {
  id: string;
  name: string;
  category: 'renewable' | 'non-renewable';
  /** Short label such as "Low-carbon, not renewable" for nuance */
  classification: string;
  difficulty: Difficulty;
  tagline: string;
  intro: string;
  howItWorks: string[];
  science: string;
  components: { name: string; desc: string }[];
  electricity: string[];
  advantages: string[];
  disadvantages: string[];
  environment: string;
  applications: string[];
  efficiency: string;
  examples: { name: string; desc: string }[];
  facts: string[];
  beginner: string;
  suitability: string;
  /** For the comparison table */
  compare: {
    carbon: 'very low' | 'low' | 'medium' | 'high' | 'very high';
    availability: string;
    dispatchable: 'yes' | 'partly' | 'no';
    landUse: string;
  };
  relatedLessons: string[];
  relatedTech: string[];
  illustration: string;
}

export interface TechCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface Technology {
  id: string;
  category: string;
  name: string;
  difficulty: Difficulty;
  summary: string;
  what: string;
  how: string[];
  components: { name: string; desc: string }[];
  whereUsed: string[];
  benefits: string[];
  limitations: string[];
  today: string;
  future: string;
  illustration: string;
  relatedLessons: string[];
}

export interface QuizQuestionBase {
  id: string;
  difficulty: Difficulty;
  prompt: string;
  explanation: string;
  diagram?: string;
}
export interface MCQuestion extends QuizQuestionBase {
  type: 'mc';
  options: string[];
  answer: number;
}
export interface TFQuestion extends QuizQuestionBase {
  type: 'tf';
  answer: boolean;
}
export interface MatchQuestion extends QuizQuestionBase {
  type: 'match';
  pairs: { left: string; right: string }[];
}
export interface NumericQuestion extends QuizQuestionBase {
  type: 'numeric';
  answer: number;
  unit: string;
  /** Accepted relative tolerance, e.g. 0.02 for ±2 % */
  tolerance: number;
}
export type QuizQuestion = MCQuestion | TFQuestion | MatchQuestion | NumericQuestion;

export interface QuizCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  questions: QuizQuestion[];
}

export interface LessonSection {
  heading?: string;
  body: string[];
  bullets?: string[];
  diagram?: string;
  callout?: { title: string; text: string; tone?: 'tint' | 'sky' | 'amber' };
  formula?: string;
  deeper?: { title: string; text: string[] };
}

export interface Lesson {
  id: string;
  pathId: string;
  title: string;
  intro: string;
  objectives: string[];
  sections: LessonSection[];
  terms: { term: string; def: string }[];
  takeaways: string[];
  minutes: number;
  related: string[];
  check: QuizQuestion[];
  topic: string;
}

export interface LearningPath {
  id: string;
  name: string;
  level: string;
  description: string;
  icon: string;
  lessonIds: string[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  simple: string;
  detail: string;
  example: string;
  related: string[];
}

export interface Fact {
  id: string;
  kind: 'fact' | 'milestone' | 'history' | 'innovation' | 'concept' | 'transition';
  title: string;
  text: string;
  year?: string;
  /** Date the info was last reviewed; shown for time-sensitive items */
  reviewed?: string;
  timeSensitive?: boolean;
}

export interface Career {
  id: string;
  name: string;
  icon: string;
  description: string;
  responsibilities: string[];
  knowledge: string[];
  skills: string[];
  education: string[];
  opportunities: string[];
  firstSteps: string[];
}

export interface EnvTopic {
  id: string;
  title: string;
  icon: string;
  summary: string;
  body: string[];
  points: string[];
  nuance?: string;
}

export interface SmallAction {
  id: string;
  title: string;
  text: string;
  impact: string;
  icon: string;
}
