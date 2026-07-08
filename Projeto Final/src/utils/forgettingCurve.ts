export interface SpacedItemState {
  id: string;
  level: number;
  lastReviewed: string;
  nextReview: string;
}

export function getIntervalDays(level: number): number {
  switch (level) {
    case 0: return 0;
    case 1: return 1;
    case 2: return 7;
    case 3: return 15;
    case 4: return 30;
    case 5: return 60;
    default: return 1;
  }
}

export function getLevelName(level: number): string {
  switch (level) {
    case 0: return 'Novo (Estudo Inicial)';
    case 1: return 'Revisão 24h';
    case 2: return 'Revisão 7 Dias';
    case 3: return 'Revisão 15 Dias';
    case 4: return 'Revisão 30 Dias';
    case 5: return 'Excelente Retenção (Mestre)';
    default: return 'Desconhecido';
  }
}

export function getLevelColor(level: number): string {
  switch (level) {
    case 0: return 'bg-blue-50 text-blue-700 border-blue-200';
    case 1: return 'bg-amber-50 text-amber-700 border-amber-200';
    case 2: return 'bg-orange-50 text-orange-700 border-orange-200';
    case 3: return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 4: return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 5: return 'bg-teal-50 text-teal-700 border-teal-200';
    default: return 'bg-slate-50 text-slate-700 border-slate-200';
  }
}

export function calculateRetention(level: number, lastReviewedDateStr: string): number {
  if (!lastReviewedDateStr) return 100;

  const lastDate = new Date(lastReviewedDateStr);
  const now = new Date();

  lastDate.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);

  const diffTime = now.getTime() - lastDate.getTime();
  const diffDays = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));

  if (diffDays === 0) return 100;

  const S = Math.max(1, getIntervalDays(level));

  const decayFactor = 1.25;
  const retention = Math.round(100 * Math.exp(-diffDays / (S * decayFactor)));

  return Math.max(10, Math.min(100, retention));
}

export function processReview(progressId: string, currentLevel: number, feedback: 'forgot' | 'hard' | 'easy'): SpacedItemState {
  let nextLevel = currentLevel;

  if (feedback === 'forgot') {

    nextLevel = 1;
  } else if (feedback === 'hard') {

    nextLevel = Math.max(1, currentLevel);
  } else if (feedback === 'easy') {

    nextLevel = Math.min(5, currentLevel + 1);
    if (nextLevel === 0) nextLevel = 1;
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const nextDate = new Date();
  const daysToAdd = getIntervalDays(nextLevel);
  nextDate.setDate(nextDate.getDate() + daysToAdd);
  const nextDateStr = nextDate.toISOString().split('T')[0];

  return {
    id: progressId,
    level: nextLevel,
    lastReviewed: todayStr,
    nextReview: nextDateStr,
  };
}

export function loadSpacedStates(storageKey: string): Record<string, SpacedItemState> {
  try {
    const data = localStorage.getItem(storageKey);
    return data ? JSON.parse(data) : {};
  } catch (e) {
    console.error('Error loading spaced repetition states:', e);
    return {};
  }
}

export function saveSpacedStates(storageKey: string, states: Record<string, SpacedItemState>) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(states));
  } catch (e) {
    console.error('Error saving spaced repetition states:', e);
  }
}

