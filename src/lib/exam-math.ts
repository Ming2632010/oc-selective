import type { ExamMathStimulus } from '@/lib/exam-math-stimulus';
import type { ExamMathWorking } from '@/lib/exam-math-working';

/** Leave a sitting and return to the main dashboard. */
export const EXAM_MATH_HOME_HREF = '/dashboard';
export const EXAM_MATH_HOME_LABEL = 'Home';

export const EXAM_MATH_CHOICES = ['A', 'B', 'C', 'D', 'E'] as const;
export type ExamMathChoice = (typeof EXAM_MATH_CHOICES)[number];

export const EXAM_MATH_MINI_COUNT = 100;
export const EXAM_MATH_MINI_QUESTIONS = 12;
/** Mini exams are untimed practice. Full papers keep the 40-minute exam clock. */
export const EXAM_MATH_MINI_SECONDS = 0;

export const EXAM_MATH_PAPER_COUNT = 20;
export const EXAM_MATH_PAPER_QUESTIONS = 35;
export const EXAM_MATH_PAPER_SECONDS = 40 * 60;

/** Extra 7-day trial pack. Not part of the paid 100 minis / 20 papers. */
export const EXAM_MATH_TRIAL_WARMUP_SET = 1;
export const EXAM_MATH_TRIAL_MINI_SET = 2;
export const EXAM_MATH_TRIAL_WARMUP_QUESTIONS = 10;
export const EXAM_MATH_TRIAL_MINI_QUESTIONS = 12;

export type ExamMathSetKind = 'mini' | 'paper' | 'trial';
export type ExamMathDifficultyBand = 'foundation' | 'standard' | 'exam';

export type ExamMathLastSitting = {
  correct: number;
  marked: number;
};

export type ExamMathSet = {
  kind: ExamMathSetKind;
  setNumber: number;
  title: string;
  questionCount: number;
  timeLimitSeconds: number;
  difficultyBand: ExamMathDifficultyBand;
  isReady: boolean;
  lastSitting: ExamMathLastSitting | null;
};

export type ExamMathQuestion = {
  id: string;
  stem: string;
  options: string[];
  correctIndex: number | null;
  explanation?: string;
  working?: ExamMathWorking;
  stimulus?: ExamMathStimulus;
};

export type ExamMathSittingAnswer = {
  chosen: number | null;
  flagged: boolean;
};

export type ExamMathOverview = {
  minis: ExamMathSet[];
  papers: ExamMathSet[];
  trials: ExamMathSet[];
  readyMiniCount: number;
  readyPaperCount: number;
  readyTrialCount: number;
  openWrongCount: number;
  access: 'granted' | 'trial';
};

/** Year 4–7 Selective Math uses the exam dashboard, not K–Y1 Maths. */
export function usesExamMathDashboard(grade: string): boolean {
  return grade === 'Year 4' || grade === 'Year 5' || grade === 'Year 6' || grade === 'Year 7';
}

export function miniDifficultyBand(setNumber: number): ExamMathDifficultyBand {
  if (setNumber <= 20) return 'foundation';
  if (setNumber <= 60) return 'standard';
  return 'exam';
}

export function paperDifficultyBand(setNumber: number): ExamMathDifficultyBand {
  return setNumber <= 5 ? 'foundation' : 'exam';
}

export function isExamMathSetKind(value: unknown): value is ExamMathSetKind {
  return value === 'mini' || value === 'paper' || value === 'trial';
}

export function examMathSetTitle(kind: ExamMathSetKind, setNumber: number): string {
  if (kind === 'mini') return `Mini exam ${setNumber}`;
  if (kind === 'paper') return `Paper ${setNumber}`;
  return setNumber === 1 ? 'Trial warm-up' : 'Trial mini exam';
}

export function examMathCatalogue(): ExamMathSet[] {
  const minis: ExamMathSet[] = Array.from({ length: EXAM_MATH_MINI_COUNT }, (_, index) => {
    const setNumber = index + 1;
    return {
      kind: 'mini' as const,
      setNumber,
      title: examMathSetTitle('mini', setNumber),
      questionCount: EXAM_MATH_MINI_QUESTIONS,
      timeLimitSeconds: EXAM_MATH_MINI_SECONDS,
      difficultyBand: miniDifficultyBand(setNumber),
      isReady: false,
      lastSitting: null,
    };
  });
  const papers: ExamMathSet[] = Array.from({ length: EXAM_MATH_PAPER_COUNT }, (_, index) => {
    const setNumber = index + 1;
    return {
      kind: 'paper' as const,
      setNumber,
      title: examMathSetTitle('paper', setNumber),
      questionCount: EXAM_MATH_PAPER_QUESTIONS,
      timeLimitSeconds: EXAM_MATH_PAPER_SECONDS,
      difficultyBand: paperDifficultyBand(setNumber),
      isReady: false,
      lastSitting: null,
    };
  });
  return [...minis, ...papers];
}

export function examMathTrialCatalogue(): ExamMathSet[] {
  return [
    {
      kind: 'trial',
      setNumber: EXAM_MATH_TRIAL_WARMUP_SET,
      title: examMathSetTitle('trial', EXAM_MATH_TRIAL_WARMUP_SET),
      questionCount: EXAM_MATH_TRIAL_WARMUP_QUESTIONS,
      timeLimitSeconds: 0,
      difficultyBand: 'standard',
      isReady: false,
      lastSitting: null,
    },
    {
      kind: 'trial',
      setNumber: EXAM_MATH_TRIAL_MINI_SET,
      title: examMathSetTitle('trial', EXAM_MATH_TRIAL_MINI_SET),
      questionCount: EXAM_MATH_TRIAL_MINI_QUESTIONS,
      timeLimitSeconds: 0,
      difficultyBand: 'standard',
      isReady: false,
      lastSitting: null,
    },
  ];
}

export function examMathSetsOfKind(kind: ExamMathSetKind): ExamMathSet[] {
  if (kind === 'trial') return examMathTrialCatalogue();
  return examMathCatalogue().filter((set) => set.kind === kind);
}

export function emptyExamMathOverview(): ExamMathOverview {
  const minis = examMathSetsOfKind('mini');
  const papers = examMathSetsOfKind('paper');
  return {
    minis,
    papers,
    trials: [],
    readyMiniCount: 0,
    readyPaperCount: 0,
    readyTrialCount: 0,
    openWrongCount: 0,
    access: 'granted',
  };
}

export function findExamMathSet(kind: ExamMathSetKind, setNumber: number): ExamMathSet | null {
  const sets = kind === 'trial' ? examMathTrialCatalogue() : examMathCatalogue();
  return sets.find((set) => set.kind === kind && set.setNumber === setNumber) ?? null;
}

export function applyExamMathLastSittings(
  sets: ExamMathSet[],
  sittings: Array<{
    kind: ExamMathSetKind;
    setNumber: number;
    correct: number;
    marked: number;
  }>,
): ExamMathSet[] {
  const byKey = new Map(
    sittings.map((sitting) => [`${sitting.kind}:${sitting.setNumber}`, sitting] as const),
  );
  return sets.map((set) => {
    const sitting = byKey.get(`${set.kind}:${set.setNumber}`);
    if (!sitting) return { ...set, lastSitting: set.lastSitting };
    return {
      ...set,
      lastSitting: { correct: sitting.correct, marked: sitting.marked },
    };
  });
}

export function examMathSittingIsTimed(timeLimitSeconds: number): boolean {
  return timeLimitSeconds > 0;
}

export function examMathMetaLine(questionCount: number, timeLimitSeconds: number): string {
  if (examMathSittingIsTimed(timeLimitSeconds)) {
    return `${questionCount} questions · ${timeLimitSeconds / 60} minutes · five options A–E`;
  }
  return `${questionCount} questions · no timer · five options A–E`;
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function choiceLetter(index: number): ExamMathChoice | null {
  return EXAM_MATH_CHOICES[index] ?? null;
}

export function emptySittingAnswers(count: number): ExamMathSittingAnswer[] {
  return Array.from({ length: count }, () => ({ chosen: null, flagged: false }));
}

export function sittingProgress(answers: ExamMathSittingAnswer[]) {
  const total = answers.length;
  const answered = answers.filter((answer) => answer.chosen !== null).length;
  const flagged = answers.filter((answer) => answer.flagged).length;
  const blank = total - answered;
  return { total, answered, flagged, blank };
}

export function markChoiceClass(input: {
  submitted: boolean;
  chosen: number | null;
  correctIndex: number | null;
  index: number;
}): string {
  const isRightChoice = input.submitted && input.correctIndex === input.index;
  if (isRightChoice) {
    return 'border-[#2D5A4A] bg-[#DCEEE3] text-brand-dark';
  }
  if (input.submitted && input.chosen === input.index && !isRightChoice) {
    return 'border-terracotta bg-[#FBE4DC] text-[#8A3A28]';
  }
  if (!input.submitted && input.chosen === input.index) {
    return 'border-[#2D5A4A] bg-[#EEF6F0] text-brand-dark';
  }
  return 'border-[#E8D9B0] bg-white text-warm-ink hover:border-terracotta';
}

export function sittingScore(input: {
  answers: ExamMathSittingAnswer[];
  questions: Array<{ correctIndex: number | null }>;
}) {
  let correct = 0;
  let marked = 0;
  for (let index = 0; index < input.questions.length; index += 1) {
    const expected = input.questions[index]?.correctIndex;
    if (typeof expected !== 'number') continue;
    marked += 1;
    if (input.answers[index]?.chosen === expected) correct += 1;
  }
  return { correct, marked, total: input.questions.length };
}

export function examMathSkillLabel(skill: string): string {
  const labels: Record<string, string> = {
    'number-divisibility': 'Remainders and divisibility',
    'number-patterns': 'Number patterns',
    combinations: 'Combinations',
    'measurement-volume': 'Volume',
    decimals: 'Decimals',
    chance: 'Chance',
    fractions: 'Fractions',
    'measurement-perimeter': 'Perimeter',
    'multiplicative-thinking': 'Multiplicative thinking',
    time: 'Time',
    'time-units': 'Units of time',
    'place-value': 'Place value',
    'number-reasoning': 'Number reasoning',
    multiples: 'Lowest common multiple',
    spatial: 'Spatial reasoning',
    angles: 'Angles',
    factors: 'Factors',
    'multi-step-number': 'Multi-step number',
    'measurement-length': 'Length',
    'linear-relationships': 'Linear relationships',
    'measurement-units': 'Units',
    division: 'Division',
    'measurement-area': 'Area',
    money: 'Money',
    ratio: 'Ratio',
    percentages: 'Percentages',
    data: 'Averages',
    'data-display': 'Graphs and tables',
    operations: 'Order of operations',
    'word-problems': 'Word problems',
    coordinates: 'Coordinates',
    rates: 'Rates',
    'algebra-thinking': 'Algebra thinking',
    'measurement-mass': 'Mass',
  };
  return labels[skill] ?? skill.replace(/-/g, ' ');
}

export function examMathFamilyLabel(familyId: string): string {
  return familyId
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function examMathInstructions(kind: ExamMathSetKind | 'strengthen'): {
  heading: string;
  minutes: number;
  questions: number;
  points: string[];
} {
  if (kind === 'strengthen') {
    return {
      heading: 'Strengthen · same type, new numbers',
      minutes: 0,
      questions: 1,
      points: [
        'One new question of a type you missed. Five options, A to E.',
        'No timer. No calculator. You may work on paper.',
        'A wrong answer keeps this type on Strengthen and makes another new question.',
        'A right answer clears this type. Student work is never deleted.',
      ],
    };
  }
  if (kind === 'mini') {
    return {
      heading: 'Mathematical Reasoning · Mini exam',
      minutes: 0,
      questions: EXAM_MATH_MINI_QUESTIONS,
      points: [
        `${EXAM_MATH_MINI_QUESTIONS} multiple-choice questions. Five options, A to E.`,
        'No timer. Take the time you need, then finish when you are ready.',
        'No calculator. You may work on paper.',
        'No marks are lost for a wrong answer, so attempt every question.',
        'You can flag a question and come back before you finish.',
      ],
    };
  }
  if (kind === 'trial') {
    return {
      heading: 'Mathematical Reasoning · 7-day trial',
      minutes: 0,
      questions: EXAM_MATH_TRIAL_MINI_QUESTIONS,
      points: [
        'Trial questions only. Five options, A to E. Graphs and diagrams sit under the stem.',
        'No timer. No calculator. You may work on paper.',
        'The 100 mini exams, 20 papers, and Strengthen stay in the paid year.',
        'You can flag a question and come back before you finish.',
      ],
    };
  }
  return {
    heading: 'Mathematical Reasoning Test',
    minutes: EXAM_MATH_PAPER_SECONDS / 60,
    questions: EXAM_MATH_PAPER_QUESTIONS,
    points: [
      `${EXAM_MATH_PAPER_QUESTIONS} multiple-choice questions. Five options, A to E.`,
      `${EXAM_MATH_PAPER_SECONDS / 60} minutes. The timer counts down on the screen.`,
      'No calculator, dictionary, or ruler. You may work on paper.',
      'There is no extra time at the end to record answers.',
      'No marks are lost for a wrong answer, so attempt every question.',
      'You can hide the timer, flag a question, and jump between questions.',
    ],
  };
}

export function difficultyBandLabel(band: ExamMathDifficultyBand): string {
  if (band === 'foundation') return 'Foundation';
  if (band === 'standard') return 'Standard';
  return 'Exam';
}

export function examMathNotReadyMessage(kind: ExamMathSetKind): string {
  if (kind === 'mini') {
    return 'This mini exam could not load its questions. Try another mini exam, or open Selective Math again.';
  }
  if (kind === 'trial') {
    return 'This trial sitting could not load its questions. Open Selective Math again, or start the 7-day trial from the dashboard.';
  }
  return 'This paper could not load its questions. Try another paper, or open Selective Math again.';
}
