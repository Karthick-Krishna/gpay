export interface CibilMonthlySummary {
  score: number;
  rating: 'Excellent' | 'Good' | 'Average' | 'Needs improvement';
  monthLabel: string;
  reportDateLabel: string;
  daysUntilNextReport: number;
  percentileText: string;
}

const BASE_YEAR = 2026;
const BASE_MONTH_INDEX = 11; // December (0-based)
const BASE_SCORE = 732;

// Deterministic realistic monthly deltas so score updates each calendar month automatically
const MONTHLY_STEP_DELTAS = [3, 2, -1, 4, 2, 3, -1, 2, 3, 1, 2, 3];

export function getMonthlyCibilSummary(now: Date = new Date()): CibilMonthlySummary {
  const year = now.getFullYear();
  const month = now.getMonth();

  const monthsSinceBase = (year - BASE_YEAR) * 12 + (month - BASE_MONTH_INDEX);

  let score = BASE_SCORE;
  if (monthsSinceBase > 0) {
    for (let i = 1; i <= monthsSinceBase; i++) {
      score += MONTHLY_STEP_DELTAS[(i - 1) % MONTHLY_STEP_DELTAS.length];
    }
  } else if (monthsSinceBase < 0) {
    for (let i = 0; i > monthsSinceBase; i--) {
      const idx = ((i - 1) % MONTHLY_STEP_DELTAS.length + MONTHLY_STEP_DELTAS.length) % MONTHLY_STEP_DELTAS.length;
      score -= MONTHLY_STEP_DELTAS[idx];
    }
  }
  score = Math.max(650, Math.min(860, score));

  const rating: CibilMonthlySummary['rating'] =
    score >= 750
      ? 'Excellent'
      : score >= 700
        ? 'Good'
        : score >= 650
          ? 'Average'
          : 'Needs improvement';

  const percentileText =
    score >= 760 ? 'top 10%' : score >= 730 ? 'top 15%' : 'top 25%';

  const monthLabel = now.toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });

  const reportDateLabel = now.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const nextMonthStart = new Date(year, month + 1, 1);
  const todayMidnight = new Date(year, month, now.getDate());
  const daysUntilNextReport = Math.max(
    1,
    Math.round((nextMonthStart.getTime() - todayMidnight.getTime()) / 86400000)
  );

  return {
    score,
    rating,
    monthLabel,
    reportDateLabel,
    daysUntilNextReport,
    percentileText,
  };
}
