import {
  FactoryCalculationResult,
  IEConfig,
  LeaveControlConfig,
  LeaveDailyRecord,
  LeaveTrackerData,
} from '../types/manpower';

export type LeaveRecordComplianceStatus =
  | 'over_standard'
  | 'leave_ucl_breach'
  | 'under_standard'
  | 'compliant';

export interface LeaveRecordMetrics {
  record: LeaveDailyRecord;
  totalRoster: number;
  lineALeave: number;
  lineBLeave: number;
  totalLeave: number;
  totalSick: number;
  totalPersonal: number;
  totalAnnual: number;
  totalAwol: number;
  lineALeaveRate: number;
  lineBLeaveRate: number;
  totalLeaveRate: number;
  effectivePresentA: number;
  effectivePresentB: number;
  totalEffectivePresent: number;
  totalDeployed: number;
  totalIeStandard: number;
  excessVsStdA: number; // Deployed - IE Standard (+ means over standard)
  excessVsStdB: number;
  totalExcessVsStd: number;
  netPresentGapVsStd: number; // Effective Present - IE Standard (- means shortage before relief)
  excessManHoursDaily: number;
  excessCostDailyThb: number;
  status: LeaveRecordComplianceStatus;
}

export interface LeaveComplianceSummary {
  recordsMetrics: LeaveRecordMetrics[];
  latest: LeaveRecordMetrics | null;
  avgLeaveRatePct: number;
  avgLineALeaveRatePct: number;
  avgLineBLeaveRatePct: number;
  recent7dLeaveRatePct: number;
  leaveRateDelta7dPct: number;
  avgTotalLeavePeople: number;
  avgDeployedPeople: number;
  avgIeStandardPeople: number;
  avgExcessVsStdPeople: number;
  overStandardDaysCount: number;
  uclBreachDaysCount: number;
  underStandardDaysCount: number;
  complianceRatePct: number;
  totalExcessManHoursPeriod: number;
  totalExcessCostPeriodThb: number;
  latestDeployedUpph: number;
  upphErosion: number; // positive when actual deployed UPPH < target UPPH
  recommendedBufferLineAPct: number; // mean + 1.65*sigma capped responsibly
  recommendedBufferLineBPct: number;
  recommendedBufferFactoryPct: number;
  leaveRateSlopePerDay: number; // OLS slope (% per day)
  excessPeopleSlopePerDay: number; // OLS slope (people per day)
  categoryShare: {
    sick: number;
    personal: number;
    annual: number;
    awol: number;
    total: number;
  };
}

function safeDiv(num: number, den: number, fallback = 0): number {
  if (!Number.isFinite(den) || den <= 0) return fallback;
  const v = num / den;
  return Number.isFinite(v) ? v : fallback;
}

function olsSlope(values: number[]): number {
  const n = values.length;
  if (n < 2) return 0;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += values[i];
    sumXY += i * values[i];
    sumXX += i * i;
  }
  const denom = n * sumXX - sumX * sumX;
  return denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0;
}

function stdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance =
    values.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / values.length;
  return Math.sqrt(variance);
}

export function evaluateLeaveRecord(
  record: LeaveDailyRecord,
  control: LeaveControlConfig,
  totalProductionHours: number
): LeaveRecordMetrics {
  const lineALeave =
    Math.max(0, record.lineASick) +
    Math.max(0, record.lineAPersonal) +
    Math.max(0, record.lineAAnnual) +
    Math.max(0, record.lineAAwol);
  const lineBLeave =
    Math.max(0, record.lineBSick) +
    Math.max(0, record.lineBPersonal) +
    Math.max(0, record.lineBAnnual) +
    Math.max(0, record.lineBAwol);

  const totalRoster = Math.max(0, record.lineARoster) + Math.max(0, record.lineBRoster);
  const totalLeave = lineALeave + lineBLeave;

  const totalSick = Math.max(0, record.lineASick) + Math.max(0, record.lineBSick);
  const totalPersonal = Math.max(0, record.lineAPersonal) + Math.max(0, record.lineBPersonal);
  const totalAnnual = Math.max(0, record.lineAAnnual) + Math.max(0, record.lineBAnnual);
  const totalAwol = Math.max(0, record.lineAAwol) + Math.max(0, record.lineBAwol);

  const lineALeaveRate = safeDiv(lineALeave * 100, record.lineARoster);
  const lineBLeaveRate = safeDiv(lineBLeave * 100, record.lineBRoster);
  const totalLeaveRate = safeDiv(totalLeave * 100, totalRoster);

  const effectivePresentA = Math.max(0, record.lineARoster - lineALeave);
  const effectivePresentB = Math.max(0, record.lineBRoster - lineBLeave);
  const totalEffectivePresent = effectivePresentA + effectivePresentB;

  const totalDeployed = Math.max(0, record.lineADeployed) + Math.max(0, record.lineBDeployed);
  const totalIeStandard = Math.max(0, record.ieStandardA) + Math.max(0, record.ieStandardB);

  const excessVsStdA = record.lineADeployed - record.ieStandardA;
  const excessVsStdB = record.lineBDeployed - record.ieStandardB;
  const totalExcessVsStd = totalDeployed - totalIeStandard;
  const netPresentGapVsStd = totalEffectivePresent - totalIeStandard;

  const positiveExcess = Math.max(0, totalExcessVsStd);
  const excessManHoursDaily = positiveExcess * totalProductionHours;
  const excessCostDailyThb = excessManHoursDaily * Math.max(0, control.laborCostPerHourThb);

  let status: LeaveRecordComplianceStatus = 'compliant';
  if (totalExcessVsStd > control.overStdTolerancePeople) {
    status = 'over_standard';
  } else if (totalLeaveRate > control.maxLeaveUclPercent) {
    status = 'leave_ucl_breach';
  } else if (totalDeployed < totalIeStandard - control.overStdTolerancePeople) {
    status = 'under_standard';
  }

  return {
    record,
    totalRoster,
    lineALeave,
    lineBLeave,
    totalLeave,
    totalSick,
    totalPersonal,
    totalAnnual,
    totalAwol,
    lineALeaveRate,
    lineBLeaveRate,
    totalLeaveRate,
    effectivePresentA,
    effectivePresentB,
    totalEffectivePresent,
    totalDeployed,
    totalIeStandard,
    excessVsStdA,
    excessVsStdB,
    totalExcessVsStd,
    netPresentGapVsStd,
    excessManHoursDaily,
    excessCostDailyThb,
    status,
  };
}

export function analyzeLeaveCompliance(
  data: LeaveTrackerData,
  config: IEConfig,
  result: FactoryCalculationResult
): LeaveComplianceSummary {
  const sorted = [...data.records].sort((a, b) => a.date.localeCompare(b.date));
  const metrics = sorted.map((rec) =>
    evaluateLeaveRecord(rec, data.control, result.totalProductionHours)
  );
  const count = metrics.length;
  const latest = count > 0 ? metrics[count - 1] : null;

  if (count === 0) {
    return {
      recordsMetrics: [],
      latest: null,
      avgLeaveRatePct: 0,
      avgLineALeaveRatePct: 0,
      avgLineBLeaveRatePct: 0,
      recent7dLeaveRatePct: 0,
      leaveRateDelta7dPct: 0,
      avgTotalLeavePeople: 0,
      avgDeployedPeople: 0,
      avgIeStandardPeople: result.totalRequiredPerShift,
      avgExcessVsStdPeople: 0,
      overStandardDaysCount: 0,
      uclBreachDaysCount: 0,
      underStandardDaysCount: 0,
      complianceRatePct: 100,
      totalExcessManHoursPeriod: 0,
      totalExcessCostPeriodThb: 0,
      latestDeployedUpph: config.upphTarget,
      upphErosion: 0,
      recommendedBufferLineAPct: 2.5,
      recommendedBufferLineBPct: 2.5,
      recommendedBufferFactoryPct: 2.5,
      leaveRateSlopePerDay: 0,
      excessPeopleSlopePerDay: 0,
      categoryShare: { sick: 0, personal: 0, annual: 0, awol: 0, total: 0 },
    };
  }

  const avgLeaveRatePct = metrics.reduce((s, m) => s + m.totalLeaveRate, 0) / count;
  const avgLineALeaveRatePct = metrics.reduce((s, m) => s + m.lineALeaveRate, 0) / count;
  const avgLineBLeaveRatePct = metrics.reduce((s, m) => s + m.lineBLeaveRate, 0) / count;

  const recentSlice = metrics.slice(-7);
  const recent7dLeaveRatePct =
    recentSlice.reduce((s, m) => s + m.totalLeaveRate, 0) / recentSlice.length;
  const leaveRateDelta7dPct = recent7dLeaveRatePct - avgLeaveRatePct;

  const avgTotalLeavePeople = metrics.reduce((s, m) => s + m.totalLeave, 0) / count;
  const avgDeployedPeople = metrics.reduce((s, m) => s + m.totalDeployed, 0) / count;
  const avgIeStandardPeople = metrics.reduce((s, m) => s + m.totalIeStandard, 0) / count;
  const avgExcessVsStdPeople = metrics.reduce((s, m) => s + m.totalExcessVsStd, 0) / count;

  const overStandardDaysCount = metrics.filter(
    (m) => m.totalExcessVsStd > data.control.overStdTolerancePeople
  ).length;
  const uclBreachDaysCount = metrics.filter(
    (m) => m.totalLeaveRate > data.control.maxLeaveUclPercent
  ).length;
  const underStandardDaysCount = metrics.filter(
    (m) => m.totalDeployed < m.totalIeStandard - data.control.overStdTolerancePeople
  ).length;

  const compliantDays = metrics.filter(
    (m) => m.totalExcessVsStd <= data.control.overStdTolerancePeople
  ).length;
  const complianceRatePct = (compliantDays / count) * 100;

  const totalExcessManHoursPeriod = metrics.reduce((s, m) => s + m.excessManHoursDaily, 0);
  const totalExcessCostPeriodThb = metrics.reduce((s, m) => s + m.excessCostDailyThb, 0);

  const latestDeployedUpph =
    latest && latest.totalDeployed > 0 && result.totalProductionHours > 0
      ? safeDiv(config.productionPlan, latest.totalDeployed * result.totalProductionHours)
      : config.upphTarget;
  const upphErosion = Math.max(0, config.upphTarget - latestDeployedUpph);

  // Statistical IE 95% 1-sided buffer (Mean + 1.65*sigma), bounded [0, 12%]
  const ratesA = metrics.slice(-14).map((m) => m.lineALeaveRate);
  const ratesB = metrics.slice(-14).map((m) => m.lineBLeaveRate);
  const ratesAll = metrics.slice(-14).map((m) => m.totalLeaveRate);

  const meanA = ratesA.reduce((a, b) => a + b, 0) / ratesA.length;
  const meanB = ratesB.reduce((a, b) => a + b, 0) / ratesB.length;
  const meanAll = ratesAll.reduce((a, b) => a + b, 0) / ratesAll.length;

  const recA = Number(Math.min(12, Math.max(0, meanA + 1.28 * stdDev(ratesA))).toFixed(1));
  const recB = Number(Math.min(12, Math.max(0, meanB + 1.28 * stdDev(ratesB))).toFixed(1));
  const recAll = Number(Math.min(12, Math.max(0, meanAll + 1.28 * stdDev(ratesAll))).toFixed(1));

  const leaveRateSlopePerDay = olsSlope(metrics.map((m) => m.totalLeaveRate));
  const excessPeopleSlopePerDay = olsSlope(metrics.map((m) => m.totalExcessVsStd));

  const sickSum = metrics.reduce((s, m) => s + m.totalSick, 0);
  const personalSum = metrics.reduce((s, m) => s + m.totalPersonal, 0);
  const annualSum = metrics.reduce((s, m) => s + m.totalAnnual, 0);
  const awolSum = metrics.reduce((s, m) => s + m.totalAwol, 0);

  return {
    recordsMetrics: metrics,
    latest,
    avgLeaveRatePct,
    avgLineALeaveRatePct,
    avgLineBLeaveRatePct,
    recent7dLeaveRatePct,
    leaveRateDelta7dPct,
    avgTotalLeavePeople,
    avgDeployedPeople,
    avgIeStandardPeople,
    avgExcessVsStdPeople,
    overStandardDaysCount,
    uclBreachDaysCount,
    underStandardDaysCount,
    complianceRatePct,
    totalExcessManHoursPeriod,
    totalExcessCostPeriodThb,
    latestDeployedUpph,
    upphErosion,
    recommendedBufferLineAPct: recA,
    recommendedBufferLineBPct: recB,
    recommendedBufferFactoryPct: recAll,
    leaveRateSlopePerDay,
    excessPeopleSlopePerDay,
    categoryShare: {
      sick: sickSum,
      personal: personalSum,
      annual: annualSum,
      awol: awolSum,
      total: sickSum + personalSum + annualSum + awolSum,
    },
  };
}
