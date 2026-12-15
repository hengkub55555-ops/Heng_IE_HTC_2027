import * as XLSX from 'xlsx';
import {
  FactoryCalculationResult,
  ForecastPoint,
  HistoricalRecord,
  IEConfig,
  LeaveTrackerData,
  MixModelData,
  MixWeekCombinedResult,
  OutlookSummary,
  StdManpowerData,
} from '../types/manpower';
import { evaluateLeaveRecord } from './leaveCalculator';

export function exportDailyManpowerExcel(
  config: IEConfig,
  result: FactoryCalculationResult,
  history: HistoricalRecord[],
  forecast: ForecastPoint[],
  outlook?: OutlookSummary,
  stdManpower?: StdManpowerData,
  mixData?: MixModelData,
  mixResults?: MixWeekCombinedResult[],
  leaveTracker?: LeaveTrackerData
): void {
  const wb = XLSX.utils.book_new();
  const todayStr = new Date().toISOString().slice(0, 10);

  // Sheet 1: Daily Manpower Summary
  const summaryRows: (string | number)[][] = [
    ['IE MANPOWER FORECAST · DAILY SUMMARY REPORT', '', '', ''],
    ['วันที่ออกรายงาน (Report Date)', todayStr, 'เวลาผลิต (Total Hours/Day)', `${result.totalProductionHours} ชม.`],
    ['เป้าหมายผลิต (Production Plan)', config.productionPlan, 'หน่วย (Unit)', 'ตู้/วัน'],
    ['เป้าหมาย Factory UPPH', config.upphTarget, 'เวลาทำงานต่อกะ (Shift Hours)', `${config.shiftHours} ชม./กะ (${config.shiftsPerDay} กะ)`],
    ['Factory Takt Time', Number(result.factoryTaktTimeSec.toFixed(2)), 'วินาที/ตู้ (sec/unit)', ''],
    ['กำลังคนมาตรฐาน Baseline (100% Eff)', result.baselineRequiredPerShift, 'คน/กะ', `${result.baselineRequiredDailyTotal} คน/วัน`],
    [],
    ['สรุปความต้องการกำลังคนตาม Efficiency ปัจจุบัน', '', '', ''],
    ['หัวข้อ (Metric)', 'Line A', 'Line B', 'รวมทั้งโรงงาน (Factory Total)'],
    ['Nominal UPH (ตู้/ชม.)', result.lineA.nominalUph, result.lineB.nominalUph, result.combinedNominalUph],
    ['Efficiency (%)', `${result.lineA.efficiency}%`, `${result.lineB.efficiency}%`, '-'],
    ['Effective UPH (ตู้/ชม.)', Number(result.lineA.effectiveUph.toFixed(1)), Number(result.lineB.effectiveUph.toFixed(1)), Number(result.combinedEffectiveUph.toFixed(1))],
    ['Cycle Time (CT - วินาที/ตู้)', Number(result.lineA.effectiveCycleTimeSec.toFixed(2)), Number(result.lineB.effectiveCycleTimeSec.toFixed(2)), '-'],
    ['Takt Time (TT - วินาที/ตู้)', Number(result.lineA.taktTimeSec.toFixed(2)), Number(result.lineB.taktTimeSec.toFixed(2)), Number(result.factoryTaktTimeSec.toFixed(2))],
    ['แผนผลิตจัดสรร (Allocated Plan - ตู้/วัน)', result.lineA.allocatedPlan, result.lineB.allocatedPlan, config.productionPlan],
    ['กำลังผลิตสูงสุด (Max Capacity - ตู้/วัน)', result.lineA.maxDailyCapacity, result.lineB.maxDailyCapacity, result.combinedMaxDailyCapacity],
    ['อัตราการใช้กำลังผลิต (Utilization %)', `${result.lineA.utilizationPercent.toFixed(1)}%`, `${result.lineB.utilizationPercent.toFixed(1)}%`, `${result.overallUtilizationPercent.toFixed(1)}%`],
    ['Effective UPPH', Number(result.lineA.effectiveUpph.toFixed(4)), Number(result.lineB.effectiveUpph.toFixed(4)), Number(result.effectiveFactoryUpph.toFixed(4))],
    ['ชั่วโมงแรงงานที่ต้องการ (Man-Hours)', Number(result.lineA.requiredManHours.toFixed(1)), Number(result.lineB.requiredManHours.toFixed(1)), Number(result.totalRequiredManHours.toFixed(1))],
    ['กำลังคนที่เหมาะสม (Required - คน/กะ)', result.lineA.requiredPerShift, result.lineB.requiredPerShift, result.totalRequiredPerShift],
    ['กำลังคนที่เหมาะสมรวมวัน (Required - คน/วัน)', result.lineA.requiredDailyTotal, result.lineB.requiredDailyTotal, result.totalRequiredDailyTotal],
    ['กำลังคนที่มีอยู่จริง (Actual On-Hand - คน/กะ)', result.lineA.actualOnHandPerShift, result.lineB.actualOnHandPerShift, result.totalActualOnHandPerShift],
    ['กำลังคนที่มีอยู่จริงรวมวัน (Actual - คน/วัน)', result.lineA.actualOnHandDailyTotal, result.lineB.actualOnHandDailyTotal, result.totalActualOnHandDailyTotal],
    ['ส่วนต่างกำลังคน (Variance - คน/กะ)', result.lineA.variancePerShift, result.lineB.variancePerShift, result.totalVariancePerShift],
    ['ส่วนต่างกำลังคนรวมวัน (Variance - คน/วัน)', result.lineA.varianceDailyTotal, result.lineB.varianceDailyTotal, result.totalVarianceDailyTotal],
    ['จำนวนขาดแคลน (Shortage - คน/กะ)', result.lineA.shortagePerShift, result.lineB.shortagePerShift, result.totalShortagePerShift],
    ['สถานะ (Status)', result.lineA.status.toUpperCase(), result.lineB.status.toUpperCase(), result.isShortageAlert ? 'SHORTAGE ALERT' : result.isCapacityAlert ? 'CAPACITY WARNING' : 'OPTIMAL'],
    [],
    ['เกณฑ์แจ้งเตือนและข้อเสนอแนะ (Alerts & Recommendation)', '', '', ''],
    ['เกณฑ์แจ้งเตือนขาดแคลน (Threshold)', `${config.shortageThresholdPeople} คน/กะ หรือ ${config.shortageThresholdPercent}%`, 'สถานะแจ้งเตือนขาดแคลน', result.isShortageAlert ? 'แจ้งเตือน: ขาดแคลนเกินเกณฑ์' : 'ปกติ'],
    ['ข้อเสนอแนะ (Recommended Action)', result.recommendedAction, '', ''],
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 42 }, { wch: 20 }, { wch: 20 }, { wch: 28 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Daily Summary');

  // Sheet 2: Historical Database
  const historyRows = [
    [
      'Date',
      'Production Plan (Units)',
      'Actual Output (Units)',
      'Line A Eff (%)',
      'Line B Eff (%)',
      'Required Manpower (/Shift)',
      'Actual On-Hand (/Shift)',
      'Shortage (/Shift)',
      'Effective UPPH',
      'Status',
      'Notes',
    ],
    ...history.map((h) => [
      h.date,
      h.productionPlan,
      h.actualOutput,
      h.lineAEff,
      h.lineBEff,
      h.requiredPerShift,
      h.actualOnHandPerShift,
      h.shortagePerShift,
      Number(h.effectiveUpph.toFixed(4)),
      h.status.toUpperCase(),
      h.notes ?? '',
    ]),
  ];
  const wsHistory = XLSX.utils.aoa_to_sheet(historyRows);
  wsHistory['!cols'] = [
    { wch: 14 },
    { wch: 20 },
    { wch: 20 },
    { wch: 14 },
    { wch: 14 },
    { wch: 22 },
    { wch: 20 },
    { wch: 16 },
    { wch: 16 },
    { wch: 14 },
    { wch: 30 },
  ];
  XLSX.utils.book_append_sheet(wb, wsHistory, 'Historical Log');

  // Sheet 3: 7-Day Forecast
  const forecastRows = [
    [
      'Forecast Date',
      'Projected Plan (Units)',
      'Projected Required (/Shift)',
      'Baseline On-Hand (/Shift)',
      'Projected Variance (/Shift)',
      'Lower Bound (/Shift)',
      'Upper Bound (/Shift)',
      'Shortage Risk',
    ],
    ...forecast.map((f) => [
      f.date,
      f.projectedPlan,
      f.projectedRequiredPerShift,
      f.availableBaselinePerShift,
      f.projectedVariancePerShift,
      f.lowerBoundPerShift,
      f.upperBoundPerShift,
      f.isShortageRisk ? 'RISK - SHORTAGE' : 'NORMAL',
    ]),
  ];
  const wsForecast = XLSX.utils.aoa_to_sheet(forecastRows);
  wsForecast['!cols'] = [
    { wch: 15 },
    { wch: 22 },
    { wch: 24 },
    { wch: 22 },
    { wch: 22 },
    { wch: 18 },
    { wch: 18 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsForecast, '7-Day Forecast');

  // Sheet 4: Summary MP Outlook (if provided)
  if (outlook) {
    const outlookRows: (string | number)[][] = [
      [
        `SUMMARY MP OUTLOOK (${outlook.horizonDays} DAYS · SCENARIO: ${outlook.scenario.toUpperCase()})`,
        '',
        '',
        '',
        '',
        '',
        '',
        '',
      ],
      [
        'Avg Projected Plan (ตู้/วัน)',
        outlook.avgProjectedPlan,
        'Avg Required (/Shift)',
        outlook.avgRequiredPerShift,
        'Peak Required (/Shift)',
        outlook.peakRequiredPerShift,
        'Peak Date',
        outlook.peakDate,
      ],
      [
        'Available On-Hand (/Shift)',
        outlook.availableOnHandPerShift,
        'Max Shortage (/Shift)',
        outlook.maxShortagePerShift,
        'Shortage Risk Days',
        outlook.shortageRiskDays,
        'Avg Break-Even Eff (%)',
        `${outlook.avgBreakEvenEffPercent.toFixed(1)}%`,
      ],
      [],
      [
        'Date',
        'Day',
        'Projected Plan (Units)',
        'Line A MP (/Shift)',
        'Line B MP (/Shift)',
        'Total Required (/Shift)',
        'Total Daily MP (2 Shifts)',
        'Available On-Hand (/Shift)',
        'Variance (/Shift)',
        'Utilization (%)',
        'Break-Even Eff (%)',
        'OT Needed (Hrs)',
        'Status',
      ],
      ...outlook.days.map((d) => [
        d.date,
        d.dayLabel,
        d.projectedPlan,
        d.lineARequiredPerShift,
        d.lineBRequiredPerShift,
        d.totalRequiredPerShift,
        d.totalRequiredDaily,
        d.availablePerShift,
        d.variancePerShift,
        `${d.utilizationPercent.toFixed(1)}%`,
        `${d.breakEvenAvgEffPercent.toFixed(1)}%`,
        Number(d.recommendedOtHours.toFixed(1)),
        d.status.toUpperCase(),
      ]),
    ];
    const wsOutlook = XLSX.utils.aoa_to_sheet(outlookRows);
    wsOutlook['!cols'] = [
      { wch: 13 },
      { wch: 14 },
      { wch: 20 },
      { wch: 18 },
      { wch: 18 },
      { wch: 20 },
      { wch: 22 },
      { wch: 22 },
      { wch: 16 },
      { wch: 14 },
      { wch: 16 },
      { wch: 14 },
      { wch: 14 },
    ];
    XLSX.utils.book_append_sheet(wb, wsOutlook, 'Summary MP Outlook');
  }

  // Sheet 5 & 6: STD Manpower RF A-line & B-line
  if (stdManpower) {
    const buildStdSheet = (
      title: string,
      stdHeader: string,
      rows: StdManpowerData['lineA']
    ) => {
      const prodSum = rows
        .filter((r) => !r.isSpare)
        .reduce((sum, r) => sum + r.newStd, 0);
      const spareSum = rows
        .filter((r) => r.isSpare)
        .reduce((sum, r) => sum + r.newStd, 0);

      const sheetRows: (string | number)[][] = [
        [title, '', '', '', ''],
        ['No.', 'Detail', 'Shift', 'Level', stdHeader],
        ...rows.map((r) => [r.no, r.detail, r.shift, r.level, r.newStd]),
        ['', 'Total RF Production', '', '', prodSum],
        ['', 'Total Spare (DL)', '', '', spareSum],
        ['', 'Grand Total (Production + Spare)', '', '', prodSum + spareSum],
      ];
      const ws = XLSX.utils.aoa_to_sheet(sheetRows);
      ws['!cols'] = [
        { wch: 8 },
        { wch: 42 },
        { wch: 12 },
        { wch: 10 },
        { wch: 18 },
      ];
      return ws;
    };

    XLSX.utils.book_append_sheet(
      wb,
      buildStdSheet('STD Manpower RF A-line', 'New STD', stdManpower.lineA),
      'STD Manpower RF A-line'
    );
    XLSX.utils.book_append_sheet(
      wb,
      buildStdSheet('STD Manpower RF B-line', 'STD New Per Shift', stdManpower.lineB),
      'STD Manpower RF B-line'
    );
  }

  // Sheet 7: Mix-Model CT & Weekly Manpower
  if (mixData && mixResults) {
    const mixRows: (string | number)[][] = [
      ['MIX-MODEL CT & WEEKLY MANPOWER PLAN (1W - 4W)', '', '', '', '', '', '', '', ''],
      [
        'Plan Basis',
        mixData.planBasis === 'daily' ? 'หน่วย/วัน (Daily)' : 'หน่วย/สัปดาห์ (Weekly)',
        'Working Days/Week',
        mixData.workingDaysPerWeek,
        'Block 1 Eff (%)',
        mixData.block1.efficiency,
        'Block 2 Eff (%)',
        mixData.block2.efficiency,
        '',
      ],
      [],
      [
        'Week',
        'Daily Plan (Units)',
        'Weekly Plan (Units)',
        'Weighted CT (s)',
        'CT Ratio vs Base',
        'Optimal MP (/Shift)',
        'Optimal MP (/Day)',
        'Weekly Man-Shifts',
        'Weekly Man-Hours',
        'Delta vs 1W (/Shift)',
        'Delta vs On-Hand (/Shift)',
      ],
      ...mixResults.map((r) => [
        r.weekLabel,
        r.totalPlanDaily,
        r.totalPlanWeekly,
        Number(r.combinedWeightedCtSec.toFixed(2)),
        Number(r.ctRatioVsBaseline.toFixed(3)),
        r.optimalHeadcountPerShift,
        r.optimalHeadcountDaily,
        r.weeklyManShifts,
        Number(r.weeklyManHours.toFixed(1)),
        r.deltaFromW1PerShift,
        r.deltaFromOnHandPerShift,
      ]),
      [],
      ['Line A Models', 'CT (sec)', '1W', '2W', '3W', '4W', '', '', ''],
      ...mixData.lineA.models.map((m) => [m.modelName, m.ctSec, m.w1, m.w2, m.w3, m.w4]),
      [],
      ['Unified Block 1 & 2 Models (Line B)', 'CT (sec)', '1W', '2W', '3W', '4W', '', '', ''],
      ...mixData.block1.models.map((m) => [m.modelName, m.ctSec, m.w1, m.w2, m.w3, m.w4]),
    ];

    const wsMix = XLSX.utils.aoa_to_sheet(mixRows);
    wsMix['!cols'] = [
      { wch: 18 },
      { wch: 16 },
      { wch: 18 },
      { wch: 20 },
      { wch: 20 },
      { wch: 16 },
      { wch: 16 },
      { wch: 18 },
      { wch: 18 },
      { wch: 18 },
      { wch: 18 },
      { wch: 18 },
      { wch: 20 },
    ];
    XLSX.utils.book_append_sheet(wb, wsMix, 'Mix-Model Plan & MP');
  }

  // Sheet 8: IE & Planning Logic Reference
  const logicRows: (string | number)[][] = [
    ['IE & PLANNING ENGINEER · CALCULATION & FORECAST LOGIC', '', '', '', ''],
    ['Step', 'Owner / Role', 'Stage', 'Standard Formula / Gate Condition', 'Current Live Result'],
    [
      '01',
      'Planning + IE Standard',
      'Master Inputs & Total Hours',
      'Total_Hours = Shift_Hours × Shifts_Per_Day; Factory_TT = (Total_Hours × 3600) / Plan',
      `Plan ${config.productionPlan} u/d · ${result.totalProductionHours}h · TT ${result.factoryTaktTimeSec.toFixed(2)}s`,
    ],
    [
      '02',
      'Planning Engineer',
      'Line A / B Allocation Split',
      'Proportional (EffUPH ratio) | Priority A (fill A max) | Custom Split (%)',
      `Mode ${config.allocationMode}: Line A ${result.lineA.allocatedPlan} / Line B ${result.lineB.allocatedPlan}`,
    ],
    [
      '03',
      'IE Engineer',
      'Effective Speed, CT & Utilization',
      'Eff_UPH = Nom_UPH × Eff%; CT = 3600 / Eff_UPH; Util% = Plan / (Eff_UPH × Total_Hours)',
      `A: ${result.lineA.effectiveCycleTimeSec.toFixed(2)}s (${result.lineA.utilizationPercent.toFixed(1)}%) | B: ${result.lineB.effectiveCycleTimeSec.toFixed(2)}s (${result.lineB.utilizationPercent.toFixed(1)}%)`,
    ],
    [
      '04',
      'IE Manpower Specialist',
      'Exact & Buffered Headcount',
      'Exact_MP = (Plan / (Line_Eff_UPPH × Total_Hours)) × (1 + (Spare% + Absent%)/100); Req = CEIL(Exact_MP)',
      `A: ${result.lineA.exactRequiredPerShift.toFixed(2)} -> ${result.lineA.requiredPerShift} | B: ${result.lineB.exactRequiredPerShift.toFixed(2)} -> ${result.lineB.requiredPerShift}`,
    ],
    [
      '05',
      'IE & Planning Gate',
      'Shortage & Capacity Alert Check',
      'Alert if Shortage > Threshold People/Pct OR Plan > Max Capacity',
      `Shortage ${result.totalShortagePerShift} /shift · Cross-Transfer ${result.crossLineTransferablePeople} (${result.crossLineTransferDirection})`,
    ],
    [
      '06',
      'IE Optimizer / Forecasting',
      'Break-Even Eff, OT & OLS Forecast',
      'BreakEven_Eff% = (Plan × Buf × 100) / (OnHand × UPPH × Hrs); Forecast = OLS Linear Regression (14d)',
      `BE A ${result.lineA.breakEvenEffPercent.toFixed(1)}% / BE B ${result.lineB.breakEvenEffPercent.toFixed(1)}%`,
    ],
  ];
  const wsLogic = XLSX.utils.aoa_to_sheet(logicRows);
  wsLogic['!cols'] = [
    { wch: 8 },
    { wch: 24 },
    { wch: 30 },
    { wch: 58 },
    { wch: 44 },
  ];
  XLSX.utils.book_append_sheet(wb, wsLogic, 'IE & Planning Logic');

  // Sheet 9: Leave Rate & IE Headcount Compliance
  if (leaveTracker && leaveTracker.records.length > 0) {
    const leaveRows: (string | number)[][] = [
      ['EMPLOYEE LEAVE RATE & IE HEADCOUNT COMPLIANCE LOG', '', '', '', '', '', '', '', '', '', ''],
      [
        'Target Leave (%)',
        leaveTracker.control.targetLeavePercent,
        'Max UCL (%)',
        leaveTracker.control.maxLeaveUclPercent,
        'Over-Std Tolerance (Ppl)',
        leaveTracker.control.overStdTolerancePeople,
        'Labor Cost (THB/hr)',
        leaveTracker.control.laborCostPerHourThb,
        '',
        '',
        '',
      ],
      [],
      [
        'Date',
        'Total Roster',
        'Total Leave',
        'Sick',
        'Personal',
        'Annual',
        'AWOL',
        'Leave Rate (%)',
        'Effective Present',
        'Actual Deployed',
        'IE STD Ceiling',
        'Excess vs STD',
        'Excess Cost (THB)',
        'Status',
      ],
      ...leaveTracker.records.map((rec) => {
        const m = evaluateLeaveRecord(rec, leaveTracker.control, result.totalProductionHours);
        return [
          rec.date,
          m.totalRoster,
          m.totalLeave,
          m.totalSick,
          m.totalPersonal,
          m.totalAnnual,
          m.totalAwol,
          Number(m.totalLeaveRate.toFixed(2)),
          m.totalEffectivePresent,
          m.totalDeployed,
          m.totalIeStandard,
          m.totalExcessVsStd,
          Math.round(m.excessCostDailyThb),
          m.status.toUpperCase(),
        ];
      }),
    ];
    const wsLeave = XLSX.utils.aoa_to_sheet(leaveRows);
    wsLeave['!cols'] = [
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 10 },
      { wch: 10 },
      { wch: 10 },
      { wch: 10 },
      { wch: 14 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 },
      { wch: 14 },
      { wch: 16 },
      { wch: 18 },
    ];
    XLSX.utils.book_append_sheet(wb, wsLeave, 'Leave & MP Compliance');
  }

  XLSX.writeFile(wb, `IE_Manpower_Forecast_${todayStr}.xlsx`);
}
