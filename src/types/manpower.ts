export type AllocationMode = 'proportional' | 'priorityA' | 'custom';

export interface LineStandard {
  id: 'A' | 'B';
  name: string;
  nominalUph: number;
  efficiency: number; // percentage e.g. 100
  actualOnHandPerShift: number; // current baseline headcount per shift
  upphTarget?: number; // optional line-specific UPPH target (defaults to factory upphTarget)
  spareBufferPercent?: number; // optional spare / relief buffer % (e.g. 0-15)
  absenteeismPercent?: number; // optional expected absenteeism % (e.g. 0-15)
}

export interface IEConfig {
  productionPlan: number; // units/day (default 6000)
  upphTarget: number; // units/man-hour (default 0.21)
  shiftHours: number; // hours/shift (default 10.5)
  shiftsPerDay: number; // shifts/day (default 2 => 21 hrs/day)
  allocationMode: AllocationMode;
  customSplitRatioA: number; // 0-100 % when custom mode
  lineA: LineStandard;
  lineB: LineStandard;
  shortageThresholdPeople: number; // alert when shortage per shift exceeds this
  shortageThresholdPercent: number; // alert when shortage % exceeds this
  capacityWarningPercent: number; // alert when line utilization % exceeds this
  autoSaveMode: boolean; // auto-persist config and sync daily snapshot to history
}

export interface LineCalculationResult {
  id: 'A' | 'B';
  name: string;
  nominalUph: number;
  efficiency: number;
  effectiveUph: number;
  nominalCycleTimeSec: number; // 3600 / nominalUph
  effectiveCycleTimeSec: number; // 3600 / effectiveUph
  allocatedPlan: number; // units/day
  taktTimeSec: number; // (totalHours * 3600) / allocatedPlan
  maxDailyCapacity: number; // effectiveUph * totalHours
  utilizationPercent: number; // (allocatedPlan / maxDailyCapacity) * 100
  lineUpphTarget: number; // target UPPH used for this specific line
  effectiveUpph: number; // lineUpphTarget * (eff / 100)
  requiredManHours: number;
  exactRequiredPerShift: number; // unrounded exact headcount per shift
  directRequiredPerShift: number; // direct production headcount before buffer
  spareBufferPeoplePerShift: number; // additional buffer people (spare + absenteeism)
  requiredPerShift: number;
  requiredDailyTotal: number;
  actualOnHandPerShift: number;
  actualOnHandDailyTotal: number;
  variancePerShift: number; // positive = surplus, negative = shortage
  varianceDailyTotal: number;
  shortagePerShift: number;
  shortageDailyTotal: number;
  breakEvenEffPercent: number; // exact Eff % needed for actualOnHandPerShift to hit allocatedPlan
  maxCapacityWithOnHand: number; // max units/day achievable by actualOnHandPerShift
  otHoursPerShiftNeeded: number; // OT hrs/shift to clear overload or headcount gap
  manHoursPerUnit: number; // 1 / effectiveUpph
  isCapacityExceeded: boolean;
  recommendedOtHours: number;
  status: 'optimal' | 'warning' | 'shortage' | 'overload';
}

export interface FactoryCalculationResult {
  totalProductionHours: number;
  factoryTaktTimeSec: number;
  combinedNominalUph: number;
  combinedEffectiveUph: number;
  combinedMaxDailyCapacity: number;
  overallUtilizationPercent: number;
  baselineRequiredPerShift: number; // exact IE baseline at 100% eff for current plan
  baselineRequiredDailyTotal: number;
  totalRequiredManHours: number;
  totalExactRequiredPerShift: number;
  totalRequiredPerShift: number;
  totalRequiredDailyTotal: number;
  totalActualOnHandPerShift: number;
  totalActualOnHandDailyTotal: number;
  totalVariancePerShift: number;
  totalVarianceDailyTotal: number;
  totalShortagePerShift: number;
  totalShortageDailyTotal: number;
  shortagePercent: number;
  effectiveFactoryUpph: number;
  crossLineTransferablePeople: number;
  crossLineTransferDirection: 'AtoB' | 'BtoA' | 'none';
  netShortageAfterTransferPerShift: number;
  isShortageAlert: boolean;
  isCapacityAlert: boolean;
  alertReasons: string[];
  recommendedAction: string;
  lineA: LineCalculationResult;
  lineB: LineCalculationResult;
}

export interface HistoricalRecord {
  id: string;
  date: string; // YYYY-MM-DD
  productionPlan: number;
  actualOutput: number;
  lineAEff: number;
  lineBEff: number;
  requiredPerShift: number;
  actualOnHandPerShift: number;
  shortagePerShift: number;
  effectiveUpph: number;
  status: 'nominal' | 'warning' | 'shortage';
  notes?: string;
}

export interface ForecastPoint {
  date: string;
  label: string;
  projectedPlan: number;
  projectedRequiredPerShift: number;
  availableBaselinePerShift: number;
  projectedVariancePerShift: number;
  upperBoundPerShift: number;
  lowerBoundPerShift: number;
  isShortageRisk: boolean;
}

export type OutlookScenario = 'current' | 'target100' | 'conservative';

export interface OutlookDayPoint {
  date: string;
  dayLabel: string;
  projectedPlan: number;
  lineARequiredPerShift: number;
  lineBRequiredPerShift: number;
  totalRequiredPerShift: number;
  totalRequiredDaily: number;
  availablePerShift: number;
  variancePerShift: number;
  shortagePerShift: number;
  utilizationPercent: number;
  recommendedOtHours: number;
  breakEvenAvgEffPercent: number;
  isShortageAlert: boolean;
  isCapacityAlert: boolean;
  status: 'optimal' | 'warning' | 'shortage' | 'overload';
}

export interface OutlookSummary {
  horizonDays: number;
  scenario: OutlookScenario;
  avgProjectedPlan: number;
  avgRequiredPerShift: number;
  peakRequiredPerShift: number;
  peakDate: string;
  availableOnHandPerShift: number;
  avgVariancePerShift: number;
  maxShortagePerShift: number;
  shortageRiskDays: number;
  overloadDays: number;
  avgBreakEvenEffPercent: number;
  days: OutlookDayPoint[];
}

export interface StdManpowerRow {
  id: string;
  no: string; // e.g. '1'..'8' or '' for Spare
  detail: string;
  shift: 'Shift-A' | 'Shift-B';
  level: string; // e.g. 'DL'
  newStd: number;
  isSpare?: boolean;
}

export interface StdManpowerData {
  lineA: StdManpowerRow[];
  lineB: StdManpowerRow[];
}

export type WeekKey = 'w1' | 'w2' | 'w3' | 'w4';

export interface MixModelRow {
  id: string;
  modelName: string;
  ctSec: number; // Line A CT or Unified Block 1 CT in seconds/unit
  ctSec2?: number; // Unified Block 2 CT in seconds/unit
  w1: number;
  w2: number;
  w3: number;
  w4: number;
}

export interface MixModelBlock {
  id: 'block1' | 'block2' | 'lineA';
  name: string;
  efficiency: number; // % e.g. 80 or 70
  linkToMasterPlan: boolean; // true = sync plan quantities from Master (Block 1), false = independent block plan
  models: MixModelRow[];
}

export type MixPlanBasis = 'weekly' | 'daily';

export interface MixModelData {
  workingDaysPerWeek: number; // default 6 days/week
  planBasis: MixPlanBasis; // 'weekly' (6,000/wk) or 'daily' (6,000/day)
  baselineMixCtSec: number; // reference CT for scaling vs factory baseline
  lineA: MixModelBlock;
  block1: MixModelBlock;
  block2: MixModelBlock;
}

export interface MixWeekBlockResult {
  weekKey: WeekKey;
  weekLabel: string;
  totalPlanWeekly: number;
  totalPlanDaily: number;
  weightedCtSec: number;
  effectiveCtSec: number; // weightedCt / (eff/100)
  totalWorkHoursWeekly: number;
  totalWorkHoursDaily: number;
  optimalHeadcountPerShift: number;
  optimalHeadcountDaily: number;
  weeklyManShifts: number;
}

export interface MixWeekCombinedResult {
  weekKey: WeekKey;
  weekLabel: string;
  totalPlanWeekly: number;
  totalPlanDaily: number;
  lineA: MixWeekBlockResult;
  block1: MixWeekBlockResult;
  block2: MixWeekBlockResult;
  combinedWeightedCtSec: number;
  ctRatioVsBaseline: number;
  effectiveMixUpph: number;
  optimalHeadcountPerShift: number;
  optimalHeadcountDaily: number;
  weeklyManHours: number;
  weeklyManShifts: number;
  deltaFromW1PerShift: number; // +add / -reduce vs Week 1
  deltaFromW1Daily: number;
  deltaFromOnHandPerShift: number; // vs actualOnHandPerShift (+surplus / -shortage)
  isShortageAlert: boolean;
}

export interface LeaveDailyRecord {
  id: string;
  date: string; // YYYY-MM-DD
  lineARoster: number;
  lineBRoster: number;
  lineASick: number;
  lineAPersonal: number;
  lineAAnnual: number;
  lineAAwol: number;
  lineBSick: number;
  lineBPersonal: number;
  lineBAnnual: number;
  lineBAwol: number;
  lineADeployed: number; // actual headcount deployed per shift (incl. temp/relief)
  lineBDeployed: number;
  ieStandardA: number; // IE standard required per shift at that day's plan
  ieStandardB: number;
  notes?: string;
}

export interface LeaveControlConfig {
  targetLeavePercent: number; // e.g. 2.5%
  maxLeaveUclPercent: number; // e.g. 4.5% (Upper Control Limit)
  overStdTolerancePeople: number; // e.g. 5 people/shift tolerance
  laborCostPerHourThb: number; // e.g. 65 THB/hr
}

export interface LeaveTrackerData {
  control: LeaveControlConfig;
  records: LeaveDailyRecord[];
}




