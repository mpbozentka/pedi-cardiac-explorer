import type { Hospital, PayStage } from '../data/types';

export interface ParsedRange {
  low: number;
  high: number;
  midpoint: number;
}

export interface FinancialSnapshot {
  hourlyRangeLabel: string;
  hourlyMidpoint: number;
  monthlyGrossRangeLabel: string;
  monthlyGrossMidpoint: number;
  takeHomeRate: number;
  isNoIncomeTaxState: boolean;
  estMonthlyTakeHome: number;
  fullMidpointRent: number;
  effectiveRent: number;
  isSplitRent: boolean;
  rentRange: ParsedRange;
  leftoverCash: number;
  rentSharePercent: number;
  leftoverSharePercent: number;
}

export interface WaitingPeriodInfo {
  /** Estimated wait in days (lower is better; 0 = Day 1 / incoming hire) */
  estimatedDays: number;
  shortLabel: string;
}

export interface SplitHospitalName {
  primary: string;
  subtitle: string | null;
}

export function parseCurrencyRange(raw: string | undefined | null): ParsedRange {
  if (!raw || typeof raw !== 'string') {
    return { low: 0, high: 0, midpoint: 0 };
  }

  const primaryClause = raw.split(';')[0] ?? raw;

  const dashRangeMatch = primaryClause.match(
    /\$\s*([\d,]+(?:\.\d+)?)\s*[–—-]\s*\$?\s*([\d,]+(?:\.\d+)?)/,
  );
  if (dashRangeMatch) {
    const a = toSafeNumber(dashRangeMatch[1]);
    const b = toSafeNumber(dashRangeMatch[2]);
    if (a > 0 && b > 0) {
      const low = Math.min(a, b);
      const high = Math.max(a, b);
      return { low, high, midpoint: (low + high) / 2 };
    }
  }

  const withoutNotes = primaryClause.replace(/\((?!\s*\d\s*BR\s*\))[^)]*\)/gi, ' ');
  const dollarMatches = Array.from(withoutNotes.matchAll(/\$\s*([\d,]+(?:\.\d+)?)/g))
    .map((m) => toSafeNumber(m[1]))
    .filter((n) => n > 0);

  if (dollarMatches.length >= 2) {
    const first = dollarMatches[0];
    const second = dollarMatches[1];
    const low = Math.min(first, second);
    const high = Math.max(first, second);
    return { low, high, midpoint: (low + high) / 2 };
  }

  if (dollarMatches.length === 1) {
    const val = dollarMatches[0];
    return { low: val, high: val, midpoint: val };
  }

  const anyNumberMatch = primaryClause.match(/([\d,]+(?:\.\d+)?)/);
  if (anyNumberMatch) {
    const val = toSafeNumber(anyNumberMatch[1]);
    return { low: val, high: val, midpoint: val };
  }

  return { low: 0, high: 0, midpoint: 0 };
}

function toSafeNumber(numStr: string | undefined): number {
  if (!numStr) return 0;
  const parsed = Number.parseFloat(numStr.replace(/,/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function getTakeHomeRate(state: string): number {
  return state.trim().toUpperCase() === 'FL' ? 0.82 : 0.78;
}

export function getFinancialSnapshot(
  hospital: Hospital,
  stage: PayStage,
  splitRent = true,
): FinancialSnapshot {
  const { payVsRentMath, state } = hospital;
  const hourlyRaw =
    stage === 'lpn' ? payVsRentMath.startingLpnHourly : payVsRentMath.newGradRnHourly;
  const monthlyGrossRaw =
    stage === 'lpn'
      ? payVsRentMath.startingLpnMonthlyGross
      : payVsRentMath.newGradRnMonthlyGross;

  const hourlyParsed = parseCurrencyRange(hourlyRaw);
  const grossParsed = parseCurrencyRange(monthlyGrossRaw);
  const rentParsed = parseCurrencyRange(payVsRentMath.avgRent1To2Br);

  const takeHomeRate = getTakeHomeRate(state);
  const isNoIncomeTaxState = state.trim().toUpperCase() === 'FL';

  const monthlyGrossMidpoint =
    grossParsed.midpoint > 0
      ? grossParsed.midpoint
      : Math.round((hourlyParsed.midpoint * 36 * 52) / 12);

  const estMonthlyTakeHome = Math.round(monthlyGrossMidpoint * takeHomeRate);
  const fullMidpointRent = Math.round(rentParsed.midpoint);
  const effectiveRent = splitRent
    ? Math.round(rentParsed.midpoint / 2)
    : fullMidpointRent;
  const leftoverCash = estMonthlyTakeHome - effectiveRent;

  let rentSharePercent = 0;
  let leftoverSharePercent = 0;
  if (estMonthlyTakeHome > 0) {
    const rawRentPct = Math.round((effectiveRent / estMonthlyTakeHome) * 100);
    rentSharePercent = Math.max(0, Math.min(100, rawRentPct));
    leftoverSharePercent = Math.max(0, 100 - rentSharePercent);
  }

  return {
    hourlyRangeLabel: hourlyRaw || '$0/hr',
    hourlyMidpoint: hourlyParsed.midpoint,
    monthlyGrossRangeLabel: monthlyGrossRaw || '$0/mo',
    monthlyGrossMidpoint,
    takeHomeRate,
    isNoIncomeTaxState,
    estMonthlyTakeHome,
    fullMidpointRent,
    effectiveRent,
    isSplitRent: splitRent,
    rentRange: rentParsed,
    leftoverCash,
    rentSharePercent,
    leftoverSharePercent,
  };
}

export function formatCurrency(amount: number, options?: { signed?: boolean }): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const absFormatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Math.abs(safe));

  if (safe < 0) {
    return `-${absFormatted}`;
  }
  if (options?.signed && safe > 0) {
    return `+${absFormatted}`;
  }
  return absFormatted;
}

export function formatBeachDrive(minutes: number): string {
  if (minutes >= 90) {
    const hrs = Math.round((minutes / 60) * 4) / 4;
    return `${hrs} hr to coast`;
  }
  return `${minutes} min`;
}

export function parseWaitingPeriod(waitingPeriodRaw: string): WaitingPeriodInfo {
  const text = (waitingPeriodRaw || '').trim();
  const lower = text.toLowerCase();

  if (lower.includes('day 1') || lower.includes('active ft/pt')) {
    return { estimatedDays: 0, shortLabel: 'Day 1 / Active' };
  }
  if (lower.includes('30 days')) {
    return { estimatedDays: 30, shortLabel: '30 days' };
  }
  if (/6\s*months?\s*[–—-]\s*1\s*year/i.test(text)) {
    return { estimatedDays: 270, shortLabel: '6–12 months' };
  }
  const monthRange = text.match(/(\d+)\s*[–—-]\s*(\d+)\s*months?/i);
  if (monthRange) {
    const low = toSafeNumber(monthRange[1]);
    const high = toSafeNumber(monthRange[2]);
    return {
      estimatedDays: Math.round(((low + high) / 2) * 30),
      shortLabel: `${low}–${high} months`,
    };
  }
  const singleMonth = text.match(/(\d+)\s*months?/i);
  if (singleMonth) {
    const m = toSafeNumber(singleMonth[1]);
    return {
      estimatedDays: m * 30,
      shortLabel: `${m} months`,
    };
  }
  if (lower.includes('varies')) {
    return { estimatedDays: 365, shortLabel: 'Cohort-based' };
  }
  return { estimatedDays: 180, shortLabel: 'Verify w/ HR' };
}

export function splitHospitalName(fullName: string): SplitHospitalName {
  const match = fullName.match(/^([^(]+)\(([^)]+)\)\s*$/);
  if (match) {
    return {
      primary: match[1].trim(),
      subtitle: match[2].trim(),
    };
  }
  return { primary: fullName.trim(), subtitle: null };
}
