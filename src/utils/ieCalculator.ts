import {
  FactoryCalculationResult,
  ForecastPoint,
  HistoricalRecord,
  IEConfig,
  LineCalculationResult,
  LineStandard,
  MixModelBlock,
  MixModelData,
  MixWeekBlockResult,
  MixWeekCombinedResult,
  OutlookDayPoint,
  OutlookScenario,
  OutlookSummary,
  WeekKey,
} from '../types/manpower';

export const DEFAULT_IE_CONFIG: IEConfig = {
  productionPlan: 6000,
  upphTarget: 0.21,
  shiftHours: 10.5,
  shiftsPerDay: 2,
  allocationMode: 'proportional',
  customSplitRatioA: 58.9,
  lineA: {
    id: 'A',
    name: 'Line A',
    nominalUph: 172,
    efficiency: 100,
    actualOnHandPerShift: 802,
    upphTarget: 0.21,
    spareBufferPercent: 0,
    absenteeismPercent: 0,
  },
  lineB: {
    id: 'B',
    name: 'Line B',
    nominalUph: 120,
    efficiency: 100,
    actualOnHandPerShift: 559,
    upphTarget: 0.21,
    spareBufferPercent: 0,
    absenteeismPercent: 0,
  },
  shortageThresholdPeople: 25,
  shortageThresholdPercent: 2.5,
  capacityWarningPercent: 95,
  autoSaveMode: true,
};

function safeDiv(numerator: number, denominator: number, fallback = 0): number {
  if (!Number.isFinite(denominator) || denominator <= 0) return fallback;
  const val = numerator / denominator;
  return Number.isFinite(val) ? val : fallback;
}

function calculateLineResult(
  line: LineStandard,
  allocatedPlan: number,
  totalProductionHours: number,
  shiftsPerDay: number,
  factoryUpphTarget: number,
  shortageThresholdPeople: number,
  shortageThresholdPercent: number,
  capacityWarningPercent: number
): LineCalculationResult {
  const effRatio = Math.max(line.efficiency, 1) / 100;
  const effectiveUph = line.nominalUph * effRatio;
  const nominalCycleTimeSec = safeDiv(3600, line.nominalUph);
  const effectiveCycleTimeSec = safeDiv(3600, effectiveUph);
  const availableSec = totalProductionHours * 3600;
  const taktTimeSec = allocatedPlan > 0 ? safeDiv(availableSec, allocatedPlan) : 0;
  const maxDailyCapacity = effectiveUph * totalProductionHours;
  const utilizationPercent =
    maxDailyCapacity > 0 ? safeDiv(allocatedPlan, maxDailyCapacity) * 100 : allocatedPlan > 0 ? 999 : 0;

  const lineUpphTarget =
    line.upphTarget !== undefined && Number.isFinite(line.upphTarget) && line.upphTarget > 0
      ? line.upphTarget
      : factoryUpphTarget;
  const effectiveUpph = lineUpphTarget * effRatio;
  const manHoursPerUnit = safeDiv(1, effectiveUpph);

  const sparePct = Math.max(0, Math.min(50, line.spareBufferPercent ?? 0));
  const absentPct = Math.max(0, Math.min(50, line.absenteeismPercent ?? 0));
  const bufferMultiplier = 1 + (sparePct + absentPct) / 100;

  const baseManHours = allocatedPlan > 0 ? safeDiv(allocatedPlan, effectiveUpph) : 0;
  const requiredManHours = baseManHours * bufferMultiplier;
  const exactDirectPerShift = baseManHours > 0 ? safeDiv(baseManHours, totalProductionHours) : 0;
  const exactRequiredPerShift = exactDirectPerShift * bufferMultiplier;
  const directRequiredPerShift = exactDirectPerShift > 0 ? Math.ceil(exactDirectPerShift) : 0;
  const requiredPerShift = exactRequiredPerShift > 0 ? Math.ceil(exactRequiredPerShift) : 0;
  const spareBufferPeoplePerShift = Math.max(0, requiredPerShift - directRequiredPerShift);
  const requiredDailyTotal = requiredPerShift * shiftsPerDay;

  const actualOnHandPerShift = Math.max(0, Math.round(line.actualOnHandPerShift));
  const actualOnHandDailyTotal = actualOnHandPerShift * shiftsPerDay;

  const variancePerShift = actualOnHandPerShift - requiredPerShift;
  const varianceDailyTotal = actualOnHandDailyTotal - requiredDailyTotal;
  const shortagePerShift = Math.max(0, requiredPerShift - actualOnHandPerShift);
  const shortageDailyTotal = shortagePerShift * shiftsPerDay;

  const breakEvenEffPercent =
    allocatedPlan <= 0
      ? 0
      : actualOnHandPerShift > 0 && lineUpphTarget > 0 && totalProductionHours > 0
        ? (allocatedPlan * bufferMultiplier * 100) /
          (actualOnHandPerShift * lineUpphTarget * totalProductionHours)
        : 999;

  const effectiveDirectOnHand = safeDiv(actualOnHandPerShift, bufferMultiplier, actualOnHandPerShift);
  const maxCapacityWithOnHand = Math.round(
    effectiveDirectOnHand * effectiveUpph * totalProductionHours
  );

  const isCapacityExceeded = allocatedPlan > maxDailyCapacity + 0.5;
  const recommendedOtHours = isCapacityExceeded
    ? Math.max(0, safeDiv(allocatedPlan - maxDailyCapacity, effectiveUph))
    : 0;
  const otHoursForMachine = shiftsPerDay > 0 ? safeDiv(recommendedOtHours, shiftsPerDay) : 0;
  const otHoursForHeadcount =
    effectiveDirectOnHand > 0 &&
    effectiveUpph > 0 &&
    shiftsPerDay > 0 &&
    allocatedPlan > maxCapacityWithOnHand
      ? Math.max(
          0,
          safeDiv(
            allocatedPlan - maxCapacityWithOnHand,
            effectiveDirectOnHand * effectiveUpph * shiftsPerDay
          )
        )
      : 0;
  const otHoursPerShiftNeeded = Math.max(otHoursForMachine, otHoursForHeadcount);

  const shortagePct = requiredPerShift > 0 ? (shortagePerShift / requiredPerShift) * 100 : 0;

  let status: LineCalculationResult['status'] = 'optimal';
  if (isCapacityExceeded) {
    status = 'overload';
  } else if (shortagePerShift > shortageThresholdPeople || shortagePct > shortageThresholdPercent) {
    status = 'shortage';
  } else if (utilizationPercent >= capacityWarningPercent || shortagePerShift > 0) {
    status = 'warning';
  }

  return {
    id: line.id,
    name: line.name,
    nominalUph: line.nominalUph,
    efficiency: line.efficiency,
    effectiveUph,
    nominalCycleTimeSec,
    effectiveCycleTimeSec,
    allocatedPlan: Math.round(allocatedPlan),
    taktTimeSec,
    maxDailyCapacity: Math.round(maxDailyCapacity),
    utilizationPercent,
    lineUpphTarget,
    effectiveUpph,
    requiredManHours,
    exactRequiredPerShift,
    directRequiredPerShift,
    spareBufferPeoplePerShift,
    requiredPerShift,
    requiredDailyTotal,
    actualOnHandPerShift,
    actualOnHandDailyTotal,
    variancePerShift,
    varianceDailyTotal,
    shortagePerShift,
    shortageDailyTotal,
    breakEvenEffPercent,
    maxCapacityWithOnHand,
    otHoursPerShiftNeeded,
    manHoursPerUnit,
    isCapacityExceeded,
    recommendedOtHours,
    status,
  };
}

export function calculateFactoryManpower(config: IEConfig): FactoryCalculationResult {
  const totalProductionHours = Math.max(1, config.shiftHours * config.shiftsPerDay);
  const availableSec = totalProductionHours * 3600;
  const plan = Math.max(0, config.productionPlan);

  const effUphA = config.lineA.nominalUph * (Math.max(config.lineA.efficiency, 1) / 100);
  const effUphB = config.lineB.nominalUph * (Math.max(config.lineB.efficiency, 1) / 100);
  const combinedNominalUph = config.lineA.nominalUph + config.lineB.nominalUph;
  const combinedEffectiveUph = effUphA + effUphB;
  const combinedMaxDailyCapacity = combinedEffectiveUph * totalProductionHours;

  let allocatedPlanA = 0;
  let allocatedPlanB = 0;

  if (config.allocationMode === 'proportional') {
    const ratioA = safeDiv(effUphA, combinedEffectiveUph, 0.5);
    allocatedPlanA = Math.round(plan * ratioA);
    allocatedPlanB = plan - allocatedPlanA;
  } else if (config.allocationMode === 'priorityA') {
    const maxCapA = Math.floor(effUphA * totalProductionHours);
    allocatedPlanA = Math.min(plan, maxCapA);
    allocatedPlanB = Math.max(0, plan - allocatedPlanA);
  } else {
    const clampedRatio = Math.min(100, Math.max(0, config.customSplitRatioA)) / 100;
    allocatedPlanA = Math.round(plan * clampedRatio);
    allocatedPlanB = plan - allocatedPlanA;
  }

  const lineA = calculateLineResult(
    config.lineA,
    allocatedPlanA,
    totalProductionHours,
    config.shiftsPerDay,
    config.upphTarget,
    config.shortageThresholdPeople,
    config.shortageThresholdPercent,
    config.capacityWarningPercent
  );

  const lineB = calculateLineResult(
    config.lineB,
    allocatedPlanB,
    totalProductionHours,
    config.shiftsPerDay,
    config.upphTarget,
    config.shortageThresholdPeople,
    config.shortageThresholdPercent,
    config.capacityWarningPercent
  );

  const factoryTaktTimeSec = plan > 0 ? safeDiv(availableSec, plan) : 0;
  const overallUtilizationPercent =
    combinedMaxDailyCapacity > 0 ? safeDiv(plan, combinedMaxDailyCapacity) * 100 : 0;

  const baselineManHours = plan > 0 ? safeDiv(plan, config.upphTarget) : 0;
  const baselineRequiredPerShift =
    baselineManHours > 0 ? Math.ceil(safeDiv(baselineManHours, totalProductionHours)) : 0;
  const baselineRequiredDailyTotal = baselineRequiredPerShift * config.shiftsPerDay;

  const totalRequiredManHours = lineA.requiredManHours + lineB.requiredManHours;
  const totalExactRequiredPerShift = lineA.exactRequiredPerShift + lineB.exactRequiredPerShift;
  const totalRequiredPerShift = lineA.requiredPerShift + lineB.requiredPerShift;
  const totalRequiredDailyTotal = totalRequiredPerShift * config.shiftsPerDay;

  const totalActualOnHandPerShift = lineA.actualOnHandPerShift + lineB.actualOnHandPerShift;
  const totalActualOnHandDailyTotal = totalActualOnHandPerShift * config.shiftsPerDay;

  const totalVariancePerShift = totalActualOnHandPerShift - totalRequiredPerShift;
  const totalVarianceDailyTotal = totalActualOnHandDailyTotal - totalRequiredDailyTotal;
  const totalShortagePerShift = Math.max(0, totalRequiredPerShift - totalActualOnHandPerShift);
  const totalShortageDailyTotal = totalShortagePerShift * config.shiftsPerDay;
  const shortagePercent =
    totalRequiredPerShift > 0 ? (totalShortagePerShift / totalRequiredPerShift) * 100 : 0;

  const effectiveFactoryUpph =
    totalRequiredManHours > 0 ? safeDiv(plan, totalRequiredManHours) : config.upphTarget;

  const surplusA = Math.max(0, lineA.variancePerShift);
  const surplusB = Math.max(0, lineB.variancePerShift);
  let crossLineTransferablePeople = 0;
  let crossLineTransferDirection: 'AtoB' | 'BtoA' | 'none' = 'none';
  if (surplusA > 0 && lineB.shortagePerShift > 0) {
    crossLineTransferablePeople = Math.min(surplusA, lineB.shortagePerShift);
    crossLineTransferDirection = 'AtoB';
  } else if (surplusB > 0 && lineA.shortagePerShift > 0) {
    crossLineTransferablePeople = Math.min(surplusB, lineA.shortagePerShift);
    crossLineTransferDirection = 'BtoA';
  }
  const netShortageAfterTransferPerShift = Math.max(
    0,
    lineA.shortagePerShift + lineB.shortagePerShift - crossLineTransferablePeople
  );

  const isShortageAlert =
    totalShortagePerShift > config.shortageThresholdPeople ||
    shortagePercent > config.shortageThresholdPercent;

  const isCapacityAlert =
    lineA.isCapacityExceeded ||
    lineB.isCapacityExceeded ||
    overallUtilizationPercent > config.capacityWarningPercent;

  const alertReasons: string[] = [];
  if (totalShortagePerShift > config.shortageThresholdPeople) {
    alertReasons.push(
      `ขาดแคลนพนักงาน ${totalShortagePerShift.toLocaleString()} คน/กะ (${totalShortageDailyTotal.toLocaleString()} คน/วัน) เกินเกณฑ์ที่กำหนดไว้ ${config.shortageThresholdPeople} คน/กะ`
    );
  } else if (shortagePercent > config.shortageThresholdPercent) {
    alertReasons.push(
      `อัตราการขาดแคลนพนักงาน ${shortagePercent.toFixed(1)}% เกินเกณฑ์ ${config.shortageThresholdPercent}%`
    );
  }
  if (lineA.isCapacityExceeded) {
    alertReasons.push(
      `Line A รับแผนผลิต ${lineA.allocatedPlan.toLocaleString()} ตู้ เกินกำลังผลิตสูงสุด ${lineA.maxDailyCapacity.toLocaleString()} ตู้/วัน (ต้องเพิ่ม OT ~${lineA.recommendedOtHours.toFixed(1)} ชม.)`
    );
  }
  if (lineB.isCapacityExceeded) {
    alertReasons.push(
      `Line B รับแผนผลิต ${lineB.allocatedPlan.toLocaleString()} ตู้ เกินกำลังผลิตสูงสุด ${lineB.maxDailyCapacity.toLocaleString()} ตู้/วัน (ต้องเพิ่ม OT ~${lineB.recommendedOtHours.toFixed(1)} ชม.)`
    );
  }

  let recommendedAction = 'กำลังคนและกำลังการผลิตอยู่ในเกณฑ์สมดุล พร้อมดำเนินการตามแผน';
  if (isShortageAlert && isCapacityAlert) {
    recommendedAction = `เร่งจัดหากำลังคนเสริม ${totalShortagePerShift.toLocaleString()} คน/กะ และเปิด OT เพิ่ม ~${Math.max(lineA.recommendedOtHours, lineB.recommendedOtHours).toFixed(1)} ชม. หรือยกระดับ Efficiency ไลน์`;
  } else if (isShortageAlert) {
    recommendedAction = `จัดสรรพนักงานทดแทน/เสริมกะละ ${totalShortagePerShift.toLocaleString()} คน (รวม ${totalShortageDailyTotal.toLocaleString()} คน/วัน) หรือปรับปรุง Efficiency เฉลี่ยขึ้น`;
  } else if (isCapacityAlert) {
    const maxOt = Math.max(lineA.recommendedOtHours, lineB.recommendedOtHours);
    recommendedAction =
      maxOt > 0
        ? `แผนผลิตเกินกำลังไลน์ปกติ แนะนำเพิ่มเวลา OT ~${maxOt.toFixed(1)} ชม./วัน หรือปรับสัดส่วน Line Split`
        : `การใช้กำลังผลิตสูงถึง ${overallUtilizationPercent.toFixed(1)}% ควรเตรียมแผนสำรองกรณีเครื่องจักรขัดข้อง`;
  }

  return {
    totalProductionHours,
    factoryTaktTimeSec,
    combinedNominalUph,
    combinedEffectiveUph,
    combinedMaxDailyCapacity: Math.round(combinedMaxDailyCapacity),
    overallUtilizationPercent,
    baselineRequiredPerShift,
    baselineRequiredDailyTotal,
    totalRequiredManHours,
    totalExactRequiredPerShift,
    totalRequiredPerShift,
    totalRequiredDailyTotal,
    totalActualOnHandPerShift,
    totalActualOnHandDailyTotal,
    totalVariancePerShift,
    totalVarianceDailyTotal,
    totalShortagePerShift,
    totalShortageDailyTotal,
    shortagePercent,
    effectiveFactoryUpph,
    crossLineTransferablePeople,
    crossLineTransferDirection,
    netShortageAfterTransferPerShift,
    isShortageAlert,
    isCapacityAlert,
    alertReasons,
    recommendedAction,
    lineA,
    lineB,
  };
}

export function generateManpowerForecast(
  history: HistoricalRecord[],
  config: IEConfig,
  daysAhead = 7
): ForecastPoint[] {
  const sorted = [...history].sort((a, b) => a.date.localeCompare(b.date));
  const baselinePerShift =
    config.lineA.actualOnHandPerShift + config.lineB.actualOnHandPerShift;

  if (sorted.length === 0) {
    const today = new Date();
    const calc = calculateFactoryManpower(config);
    return Array.from({ length: daysAhead }, (_, idx) => {
      const d = new Date(today);
      d.setDate(d.getDate() + idx + 1);
      const iso = d.toISOString().slice(0, 10);
      return {
        date: iso,
        label: iso.slice(5),
        projectedPlan: config.productionPlan,
        projectedRequiredPerShift: calc.totalRequiredPerShift,
        availableBaselinePerShift: baselinePerShift,
        projectedVariancePerShift: baselinePerShift - calc.totalRequiredPerShift,
        upperBoundPerShift: Math.round(calc.totalRequiredPerShift * 1.04),
        lowerBoundPerShift: Math.round(calc.totalRequiredPerShift * 0.96),
        isShortageRisk: calc.totalRequiredPerShift - baselinePerShift > config.shortageThresholdPeople,
      };
    });
  }

  // Linear regression on recent 14 days (or all if fewer)
  const windowData = sorted.slice(-14);
  const n = windowData.length;
  let sumX = 0;
  let sumYPlan = 0;
  let sumYReq = 0;
  let sumXX = 0;
  let sumXYPlan = 0;
  let sumXYReq = 0;

  windowData.forEach((rec, i) => {
    sumX += i;
    sumYPlan += rec.productionPlan;
    sumYReq += rec.requiredPerShift;
    sumXX += i * i;
    sumXYPlan += i * rec.productionPlan;
    sumXYReq += i * rec.requiredPerShift;
  });

  const denom = n * sumXX - sumX * sumX;
  const slopePlan = denom !== 0 ? (n * sumXYPlan - sumX * sumYPlan) / denom : 0;
  const interceptPlan = (sumYPlan - slopePlan * sumX) / n;

  const slopeReq = denom !== 0 ? (n * sumXYReq - sumX * sumYReq) / denom : 0;
  const interceptReq = (sumYReq - slopeReq * sumX) / n;

  // Calculate standard residual error for confidence bounds
  const residuals = windowData.map((rec, i) => {
    const pred = interceptReq + slopeReq * i;
    return Math.abs(rec.requiredPerShift - pred);
  });
  const avgResidual =
    residuals.reduce((acc, v) => acc + v, 0) / Math.max(1, residuals.length);
  const bandMargin = Math.max(18, Math.round(avgResidual * 1.35));

  const lastDate = new Date(sorted[sorted.length - 1].date + 'T00:00:00');
  const points: ForecastPoint[] = [];

  for (let step = 1; step <= daysAhead; step++) {
    const d = new Date(lastDate);
    d.setDate(d.getDate() + step);
    const iso = d.toISOString().slice(0, 10);
    const x = n - 1 + step;

    // Dampen slope slightly so long projections remain physically realistic
    const projectedPlan = Math.max(
      1000,
      Math.round(interceptPlan + slopePlan * (n - 1 + step * 0.75))
    );
    const projectedRequiredPerShift = Math.max(
      100,
      Math.round(interceptReq + slopeReq * (n - 1 + step * 0.75))
    );
    const projectedVariancePerShift = baselinePerShift - projectedRequiredPerShift;
    const shortage = Math.max(0, projectedRequiredPerShift - baselinePerShift);
    const isShortageRisk =
      shortage > config.shortageThresholdPeople ||
      (projectedRequiredPerShift > 0 &&
        (shortage / projectedRequiredPerShift) * 100 > config.shortageThresholdPercent);

    points.push({
      date: iso,
      label: iso.slice(5),
      projectedPlan,
      projectedRequiredPerShift,
      availableBaselinePerShift: baselinePerShift,
      projectedVariancePerShift,
      upperBoundPerShift: projectedRequiredPerShift + bandMargin + step * 3,
      lowerBoundPerShift: Math.max(0, projectedRequiredPerShift - bandMargin - step * 3),
      isShortageRisk,
    });
  }

  return points;
}

const THAI_WEEKDAYS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

export function generateMPOutlook(
  history: HistoricalRecord[],
  config: IEConfig,
  horizonDays: 7 | 14 | 30 = 14,
  scenario: OutlookScenario = 'current'
): OutlookSummary {
  const sorted = [...history].sort((a, b) => a.date.localeCompare(b.date));
  const windowData = sorted.slice(-14);

  // Estimate daily trend slope from recent history (or mild flat trend if no history)
  let slopePlan = 0;
  if (windowData.length >= 3) {
    const n = windowData.length;
    let sumX = 0;
    let sumY = 0;
    let sumXX = 0;
    let sumXY = 0;
    windowData.forEach((rec, i) => {
      sumX += i;
      sumY += rec.productionPlan;
      sumXX += i * i;
      sumXY += i * rec.productionPlan;
    });
    const denom = n * sumXX - sumX * sumX;
    slopePlan = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0;
    // Clamp extreme slopes to realistic factory daily step (+/- 65 units/day)
    slopePlan = Math.max(-65, Math.min(65, slopePlan));
  }

  // Scenario efficiency adjustments
  const effA =
    scenario === 'target100'
      ? 100
      : scenario === 'conservative'
        ? Math.max(50, config.lineA.efficiency - 5)
        : config.lineA.efficiency;
  const effB =
    scenario === 'target100'
      ? 100
      : scenario === 'conservative'
        ? Math.max(50, config.lineB.efficiency - 5)
        : config.lineB.efficiency;

  const baseAnchorDate = new Date();
  const availableOnHandPerShift =
    Math.round(config.lineA.actualOnHandPerShift) +
    Math.round(config.lineB.actualOnHandPerShift);

  const days: OutlookDayPoint[] = [];

  for (let step = 0; step < horizonDays; step++) {
    const d = new Date(baseAnchorDate);
    d.setDate(d.getDate() + step);
    const iso = d.toISOString().slice(0, 10);
    const weekday = THAI_WEEKDAYS[d.getDay()];
    const dayLabel = `${iso.slice(8, 10)}/${iso.slice(5, 7)} (${weekday})`;

    // Day 0 = today's exact active production plan; future days follow dampened trend + mild weekday oscillation
    const weekdayFactor = d.getDay() === 0 ? -120 : d.getDay() === 3 || d.getDay() === 4 ? 80 : 0;
    const dampenedTrend = slopePlan * Math.min(step, 12) * 0.65;
    const projectedPlan =
      step === 0
        ? config.productionPlan
        : Math.max(1000, Math.round((config.productionPlan + dampenedTrend + weekdayFactor) / 10) * 10);

    const dayConfig: IEConfig = {
      ...config,
      productionPlan: projectedPlan,
      lineA: { ...config.lineA, efficiency: effA },
      lineB: { ...config.lineB, efficiency: effB },
    };

    const dayResult = calculateFactoryManpower(dayConfig);

    // Break-even average efficiency % needed for current available headcount to handle projectedPlan
    // availableOnHandPerShift = projectedPlan / (upphTarget * (eff/100) * totalHours)
    const breakEvenAvgEffPercent =
      availableOnHandPerShift > 0 && config.upphTarget > 0 && dayResult.totalProductionHours > 0
        ? (projectedPlan / (availableOnHandPerShift * config.upphTarget * dayResult.totalProductionHours)) *
          100
        : 100;

    let status: OutlookDayPoint['status'] = 'optimal';
    if (dayResult.lineA.isCapacityExceeded || dayResult.lineB.isCapacityExceeded) {
      status = 'overload';
    } else if (dayResult.isShortageAlert) {
      status = 'shortage';
    } else if (dayResult.isCapacityAlert || dayResult.totalShortagePerShift > 0) {
      status = 'warning';
    }

    const recommendedOtHours = Math.max(
      dayResult.lineA.recommendedOtHours,
      dayResult.lineB.recommendedOtHours
    );

    days.push({
      date: iso,
      dayLabel,
      projectedPlan,
      lineARequiredPerShift: dayResult.lineA.requiredPerShift,
      lineBRequiredPerShift: dayResult.lineB.requiredPerShift,
      totalRequiredPerShift: dayResult.totalRequiredPerShift,
      totalRequiredDaily: dayResult.totalRequiredDailyTotal,
      availablePerShift: availableOnHandPerShift,
      variancePerShift: dayResult.totalVariancePerShift,
      shortagePerShift: dayResult.totalShortagePerShift,
      utilizationPercent: dayResult.overallUtilizationPercent,
      recommendedOtHours,
      breakEvenAvgEffPercent,
      isShortageAlert: dayResult.isShortageAlert,
      isCapacityAlert: dayResult.isCapacityAlert,
      status,
    });
  }

  const avgProjectedPlan = Math.round(
    days.reduce((s, d) => s + d.projectedPlan, 0) / Math.max(1, days.length)
  );
  const avgRequiredPerShift = Math.round(
    days.reduce((s, d) => s + d.totalRequiredPerShift, 0) / Math.max(1, days.length)
  );
  const peakDay = days.reduce(
    (max, cur) => (cur.totalRequiredPerShift > max.totalRequiredPerShift ? cur : max),
    days[0]
  );
  const avgVariancePerShift = Math.round(
    days.reduce((s, d) => s + d.variancePerShift, 0) / Math.max(1, days.length)
  );
  const maxShortagePerShift = Math.max(...days.map((d) => d.shortagePerShift), 0);
  const shortageRiskDays = days.filter((d) => d.isShortageAlert).length;
  const overloadDays = days.filter((d) => d.status === 'overload').length;
  const avgBreakEvenEffPercent =
    days.reduce((s, d) => s + d.breakEvenAvgEffPercent, 0) / Math.max(1, days.length);

  return {
    horizonDays,
    scenario,
    avgProjectedPlan,
    avgRequiredPerShift,
    peakRequiredPerShift: peakDay ? peakDay.totalRequiredPerShift : 0,
    peakDate: peakDay ? peakDay.date : '-',
    availableOnHandPerShift,
    avgVariancePerShift,
    maxShortagePerShift,
    shortageRiskDays,
    overloadDays,
    avgBreakEvenEffPercent,
    days,
  };
}

export function normalizeUnifiedMixData(mixData: MixModelData): MixModelData {
  const unifiedBlock1Models = (mixData.block1?.models ?? []).map((m) => ({
    id: m.id,
    modelName: m.modelName,
    ctSec: m.ctSec,
    w1: m.w1,
    w2: m.w2,
    w3: m.w3,
    w4: m.w4,
  }));

  const syncedBlock2Models = unifiedBlock1Models.map((m) => ({
    id: m.id.startsWith('b1_') ? m.id.replace('b1_', 'b2_') : `${m.id}_b2`,
    modelName: m.modelName,
    ctSec: m.ctSec,
    w1: m.w1,
    w2: m.w2,
    w3: m.w3,
    w4: m.w4,
  }));

  const normalizedBaseline =
    mixData.baselineMixCtSec > 0 && Math.abs(mixData.baselineMixCtSec - 768.82) > 0.5
      ? mixData.baselineMixCtSec
      : 209.67;

  return {
    ...mixData,
    baselineMixCtSec: normalizedBaseline,
    block1: {
      ...mixData.block1,
      linkToMasterPlan: true,
      models: unifiedBlock1Models,
    },
    block2: {
      ...mixData.block2,
      linkToMasterPlan: true,
      models: syncedBlock2Models,
    },
  };
}

function getEffectiveModels(block: MixModelBlock, masterBlock: MixModelBlock): MixModelBlock['models'] {
  if (block.id === 'lineA' || block.id === 'block1') {
    return block.models;
  }
  return masterBlock.models;
}

function computeBlockWeek(
  block: MixModelBlock,
  masterBlock: MixModelBlock,
  weekKey: WeekKey,
  weekLabel: string,
  workingDaysPerWeek: number,
  planBasis: 'weekly' | 'daily',
  totalProductionHoursPerDay: number,
  shiftsPerDay: number,
  upphTarget: number,
  shareRatioOfFactory: number,
  baselineBlockCtSec: number
): MixWeekBlockResult {
  const models = getEffectiveModels(block, masterBlock);
  const rawTotal = models.reduce((sum, m) => sum + Math.max(0, m[weekKey]), 0);
  const totalPlanWeekly =
    planBasis === 'daily' ? Math.round(rawTotal * workingDaysPerWeek) : Math.round(rawTotal);
  const totalPlanDaily =
    planBasis === 'daily'
      ? Math.round(rawTotal)
      : Math.round(safeDiv(rawTotal, workingDaysPerWeek));

  const weightedCtSec =
    rawTotal > 0
      ? models.reduce((sum, m) => sum + Math.max(0, m[weekKey]) * Math.max(0, m.ctSec), 0) /
        rawTotal
      : 0;

  const effRatio = Math.max(10, block.efficiency) / 100;
  const effectiveCtSec = safeDiv(weightedCtSec, effRatio);

  // Direct CT work-hours from model CTs (in hours)
  const totalWorkHoursDaily = safeDiv(totalPlanDaily * effectiveCtSec, 3600);
  const totalWorkHoursWeekly = safeDiv(totalPlanWeekly * effectiveCtSec, 3600);

  // Consistent Factory Manpower scaled by both Block Efficiency AND Mix CT Complexity Ratio vs Baseline
  const ctScaling =
    baselineBlockCtSec > 0 && weightedCtSec > 0
      ? weightedCtSec / baselineBlockCtSec
      : 1;
  const effectiveBlockUpph = safeDiv(upphTarget * effRatio, ctScaling, upphTarget * effRatio);
  const allocatedDailyPlan = totalPlanDaily * shareRatioOfFactory;
  const requiredManHoursDaily =
    allocatedDailyPlan > 0 ? safeDiv(allocatedDailyPlan, effectiveBlockUpph) : 0;

  const optimalHeadcountPerShift =
    requiredManHoursDaily > 0
      ? Math.ceil(safeDiv(requiredManHoursDaily, totalProductionHoursPerDay))
      : 0;
  const optimalHeadcountDaily = optimalHeadcountPerShift * shiftsPerDay;
  const weeklyManShifts = optimalHeadcountDaily * workingDaysPerWeek;

  return {
    weekKey,
    weekLabel,
    totalPlanWeekly,
    totalPlanDaily,
    weightedCtSec,
    effectiveCtSec,
    totalWorkHoursWeekly,
    totalWorkHoursDaily,
    optimalHeadcountPerShift,
    optimalHeadcountDaily,
    weeklyManShifts,
  };
}

export function calculateMixModelManpower(
  rawMixData: MixModelData,
  config: IEConfig
): MixWeekCombinedResult[] {
  const mixData = normalizeUnifiedMixData(rawMixData);
  const weeks: { key: WeekKey; label: string }[] = [
    { key: 'w1', label: '1W' },
    { key: 'w2', label: '2W' },
    { key: 'w3', label: '3W' },
    { key: 'w4', label: '4W' },
  ];

  const workingDays = Math.max(1, Math.min(7, mixData.workingDaysPerWeek || 6));
  const totalHoursPerDay = Math.max(1, config.shiftHours * config.shiftsPerDay);
  const totalUph = config.lineA.nominalUph + config.lineB.nominalUph;
  const shareA = safeDiv(config.lineA.nominalUph, totalUph, 0.589);
  const shareB = 1 - shareA;

  // Fixed Factory Standard Mix Reference CT (209.67s from unified W1 baseline)
  const baselineCt = mixData.baselineMixCtSec > 0 ? mixData.baselineMixCtSec : 209.67;
  const baselineLineACt = safeDiv(3600, config.lineA.nominalUph, 20.93);

  const onHandPerShift =
    Math.round(config.lineA.actualOnHandPerShift) +
    Math.round(config.lineB.actualOnHandPerShift);

  const results: MixWeekCombinedResult[] = weeks.map((w) => {
    const lineA = computeBlockWeek(
      mixData.lineA,
      mixData.block1,
      w.key,
      w.label,
      workingDays,
      mixData.planBasis,
      totalHoursPerDay,
      config.shiftsPerDay,
      config.upphTarget,
      1, // Line A uses its own direct allocated plan (e.g. 3,534 units)
      baselineLineACt
    );

    const b1 = computeBlockWeek(
      mixData.block1,
      mixData.block1,
      w.key,
      w.label,
      workingDays,
      mixData.planBasis,
      totalHoursPerDay,
      config.shiftsPerDay,
      config.upphTarget,
      shareA,
      baselineCt
    );

    const b2 = computeBlockWeek(
      mixData.block2,
      mixData.block1,
      w.key,
      w.label,
      workingDays,
      mixData.planBasis,
      totalHoursPerDay,
      config.shiftsPerDay,
      config.upphTarget,
      shareB,
      baselineCt
    );

    const totalPlanWeekly = b1.totalPlanWeekly;
    const totalPlanDaily = b1.totalPlanDaily;

    const combinedWeightedCtSec = b1.weightedCtSec;
    const ctRatioVsBaseline =
      baselineCt > 0 ? combinedWeightedCtSec / baselineCt : 1;

    const optimalHeadcountPerShift =
      b1.optimalHeadcountPerShift + b2.optimalHeadcountPerShift;
    const optimalHeadcountDaily = optimalHeadcountPerShift * config.shiftsPerDay;
    const weeklyManHours = optimalHeadcountDaily * config.shiftHours * workingDays;
    const weeklyManShifts = optimalHeadcountDaily * workingDays;

    const effectiveMixUpph =
      optimalHeadcountPerShift > 0
        ? safeDiv(totalPlanDaily, optimalHeadcountPerShift * totalHoursPerDay)
        : config.upphTarget;

    const deltaFromOnHandPerShift = onHandPerShift - optimalHeadcountPerShift;
    const shortage = Math.max(0, optimalHeadcountPerShift - onHandPerShift);
    const shortagePct =
      optimalHeadcountPerShift > 0 ? (shortage / optimalHeadcountPerShift) * 100 : 0;
    const isShortageAlert =
      shortage > config.shortageThresholdPeople ||
      shortagePct > config.shortageThresholdPercent;

    return {
      weekKey: w.key,
      weekLabel: w.label,
      totalPlanWeekly,
      totalPlanDaily,
      lineA,
      block1: b1,
      block2: b2,
      combinedWeightedCtSec,
      ctRatioVsBaseline,
      effectiveMixUpph,
      optimalHeadcountPerShift,
      optimalHeadcountDaily,
      weeklyManHours,
      weeklyManShifts,
      deltaFromW1PerShift: 0,
      deltaFromW1Daily: 0,
      deltaFromOnHandPerShift,
      isShortageAlert,
    };
  });

  const w1Base = results[0];
  return results.map((r) => ({
    ...r,
    deltaFromW1PerShift: r.optimalHeadcountPerShift - w1Base.optimalHeadcountPerShift,
    deltaFromW1Daily: r.optimalHeadcountDaily - w1Base.optimalHeadcountDaily,
  }));
}

export interface OptimalLineBalanceResult {
  bestRatioA: number;
  currentResult: FactoryCalculationResult;
  bestResult: FactoryCalculationResult;
  shortageSavedPerShift: number;
  utilGapBefore: number;
  utilGapAfter: number;
}

export function solveOptimalLineBalance(config: IEConfig): OptimalLineBalanceResult {
  const currentResult = calculateFactoryManpower(config);
  const currentShortageSum =
    currentResult.lineA.shortagePerShift + currentResult.lineB.shortagePerShift;
  const utilGapBefore = Math.abs(
    currentResult.lineA.utilizationPercent - currentResult.lineB.utilizationPercent
  );

  let bestRatioA = config.customSplitRatioA;
  let bestResult = currentResult;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let ratio = 15; ratio <= 85; ratio += 0.5) {
    const candidateCfg: IEConfig = {
      ...config,
      allocationMode: 'custom',
      customSplitRatioA: ratio,
    };
    const res = calculateFactoryManpower(candidateCfg);
    const lineShortageSum = res.lineA.shortagePerShift + res.lineB.shortagePerShift;
    const overloadUnitsA = Math.max(0, res.lineA.allocatedPlan - res.lineA.maxDailyCapacity);
    const overloadUnitsB = Math.max(0, res.lineB.allocatedPlan - res.lineB.maxDailyCapacity);
    const overloadPenalty = (overloadUnitsA + overloadUnitsB) * 5;
    const utilImbalance = Math.abs(res.lineA.utilizationPercent - res.lineB.utilizationPercent);
    const varImbalance = Math.abs(res.lineA.variancePerShift - res.lineB.variancePerShift);

    const score =
      overloadPenalty +
      lineShortageSum * 100 +
      res.netShortageAfterTransferPerShift * 120 +
      utilImbalance * 1.5 +
      varImbalance * 0.4;

    if (score < bestScore) {
      bestScore = score;
      bestRatioA = ratio;
      bestResult = res;
    }
  }

  const bestShortageSum =
    bestResult.lineA.shortagePerShift + bestResult.lineB.shortagePerShift;
  const utilGapAfter = Math.abs(
    bestResult.lineA.utilizationPercent - bestResult.lineB.utilizationPercent
  );

  return {
    bestRatioA,
    currentResult,
    bestResult,
    shortageSavedPerShift: Math.max(0, currentShortageSum - bestShortageSum),
    utilGapBefore,
    utilGapAfter,
  };
}

export interface YamazumiStationItem {
  id: string;
  no: string;
  stationName: string;
  stdOperators: number;
  estimatedStationCtSec: number;
  loadPercentOfTakt: number;
  status: 'bottleneck' | 'balanced' | 'underload';
  rebalanceDeltaOperators: number;
}

export interface YamazumiLineAnalysis {
  lineKey: 'lineA' | 'lineB';
  taktTimeSec: number;
  bottleneckCtSec: number;
  bottleneckStation: string;
  avgStationCtSec: number;
  lineBalanceEffPercent: number;
  balanceLossPercent: number;
  theoreticalMinStations: number;
  stations: YamazumiStationItem[];
}

// Deterministic IE process complexity factors reflecting typical assembly vs fabrication balance profile
const STATION_BALANCE_PROFILE: Record<string, number> = {
  '1': 0.84,
  '2': 0.96,
  '3': 0.91,
  '4': 0.99,
  '5': 1.04,
  '6': 1.07,
  '7': 0.78,
  '8': 0.95,
};

export function computeYamazumiStations(
  rows: { id: string; no: string; detail: string; shift: string; newStd: number; isSpare?: boolean }[],
  lineResult: LineCalculationResult,
  lineKey: 'lineA' | 'lineB',
  ctOverrides: Record<string, number> = {}
): YamazumiLineAnalysis {
  const grouped = new Map<string, { no: string; names: string[]; stdOps: number }>();

  rows
    .filter((r) => !r.isSpare && r.shift === 'Shift-A')
    .forEach((r) => {
      const key = r.no || r.id;
      const cleanName = r.detail.replace(/\s*\(Shift-[AB]\)/gi, '').replace(/\s*line\.\d/gi, '').trim();
      const existing = grouped.get(key);
      if (existing) {
        existing.stdOps += r.newStd;
      } else {
        grouped.set(key, { no: key, names: [cleanName], stdOps: r.newStd });
      }
    });

  const taktTimeSec = lineResult.taktTimeSec > 0 ? lineResult.taktTimeSec : 21;
  const effScale = safeDiv(100, Math.max(50, lineResult.efficiency), 1);
  const utilFactor = Math.max(0.65, Math.min(1.18, lineResult.utilizationPercent / 100));

  const items: YamazumiStationItem[] = Array.from(grouped.entries()).map(([key, g]) => {
    const baseProfile = STATION_BALANCE_PROFILE[key] ?? 0.93;
    const defaultCt = taktTimeSec * Math.min(1.16, baseProfile * utilFactor * Math.sqrt(effScale));
    const estimatedStationCtSec =
      ctOverrides[key] !== undefined && ctOverrides[key] > 0 ? ctOverrides[key] : defaultCt;
    const loadPercentOfTakt = safeDiv(estimatedStationCtSec, taktTimeSec) * 100;

    let status: YamazumiStationItem['status'] = 'balanced';
    if (loadPercentOfTakt > 96) status = 'bottleneck';
    else if (loadPercentOfTakt < 78) status = 'underload';

    const idealOps = g.stdOps * safeDiv(estimatedStationCtSec, taktTimeSec * 0.9, 1);
    const rebalanceDeltaOperators = Math.round(idealOps - g.stdOps);

    return {
      id: `${lineKey}_${key}`,
      no: g.no,
      stationName: g.names[0],
      stdOperators: g.stdOps,
      estimatedStationCtSec,
      loadPercentOfTakt,
      status,
      rebalanceDeltaOperators,
    };
  });

  const sumCt = items.reduce((s, x) => s + x.estimatedStationCtSec, 0);
  const maxCt = items.reduce((m, x) => Math.max(m, x.estimatedStationCtSec), 0);
  const avgStationCtSec = items.length > 0 ? sumCt / items.length : 0;
  const bottleneckItem = items.find((x) => x.estimatedStationCtSec === maxCt);
  const lineBalanceEffPercent =
    items.length > 0 && maxCt > 0 ? (sumCt / (items.length * maxCt)) * 100 : 100;
  const balanceLossPercent = Math.max(0, 100 - lineBalanceEffPercent);
  const theoreticalMinStations = taktTimeSec > 0 ? Math.ceil(sumCt / taktTimeSec) : items.length;

  return {
    lineKey,
    taktTimeSec,
    bottleneckCtSec: maxCt,
    bottleneckStation: bottleneckItem ? bottleneckItem.stationName : '-',
    avgStationCtSec,
    lineBalanceEffPercent,
    balanceLossPercent,
    theoreticalMinStations,
    stations: items,
  };
}



