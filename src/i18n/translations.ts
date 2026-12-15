export type AppLanguage = 'th' | 'zh' | 'en';

export interface Translations {
  brandTitle: string;
  brandSupportTag: string;
  languageLabel: string;
  nav: {
    dashboard: { label: string; sub: string };
    overview: { label: string; sub: string };
    leaveControl: { label: string; sub: string };
    outlook: { label: string; sub: string };
    simulation: { label: string; sub: string };
    innovation: { label: string; sub: string };
    flowchart: { label: string; sub: string };
    mixModel: { label: string; sub: string };
    stdManpower: { label: string; sub: string };
    lines: { label: string; sub: string };
    history: { label: string; sub: string };
    standards: { label: string; sub: string };
  };
  topBar: {
    section: string;
    titles: {
      dashboard: string;
      overview: string;
      leaveControl: string;
      outlook: string;
      simulation: string;
      innovation: string;
      flowchart: string;
      mixModel: string;
      stdManpower: string;
      lines: string;
      history: string;
      standards: string;
    };
    saving: string;
    autoSaveOn: string;
    lastSaved: string;
    manualUnsaved: string;
    manualSaved: string;
    saveNow: string;
    saveToday: string;
    exportExcel: string;
  };
  sidebar: {
    alertTitle: string;
    shortageAlert: (shortage: number, threshold: number) => string;
    capAlert: (utilPct: string) => string;
    currentStandard: string;
    targetPlan: string;
    upphTarget: string;
    shiftDay: string;
    baselineShift: string;
    units: string;
    people: string;
  };
  common: {
    peoplePerShift: string;
    peoplePerDay: string;
    unitsPerDay: string;
    unitsPerWeek: string;
    unitsPerHour: string;
    secPerUnit: string;
    seconds: string;
    hours: string;
    shift: string;
    shifts: string;
    delete: string;
    search: string;
    all: string;
    today: string;
    optimal: string;
    warning: string;
    shortage: string;
    overload: string;
    watermarkText: string;
    footerCredit: string;
  };
  alerts: {
    nominalTitle: string;
    varianceLabel: string;
    criticalShortage: string;
    warningCapacity: string;
    threshold: string;
    recommendedPrefix: string;
    adjustBtn: string;
  };
  dashboard: {
    panelTitle: string;
    panelDesc: string;
    autoSaveOnBtn: string;
    manualModeBtn: string;
    resetBaselineBtn: string;
    planLabel: string;
    lineAEff: string;
    lineBEff: string;
    kpiPlanTitle: string;
    kpiMaxCap: string;
    kpiOptimalTitle: string;
    kpiTotalShifts: (n: number) => string;
    kpiOnHandTitle: string;
    kpiVarianceSub: string;
    kpiUpphTitle: string;
    kpiTarget: string;
    kpiFactoryTt: string;
    tableTitle: string;
    tableMeta: (shiftH: number, totalH: number, allocText: string) => string;
    allocProportional: string;
    allocPriorityA: string;
    allocCustom: (a: number, b: string) => string;
    manageLinesBtn: string;
    colLine: string;
    colNomUph: string;
    colEff: string;
    colEffUph: string;
    colCt: string;
    colTt: string;
    colAlloc: string;
    colUtil: string;
    colReqShift: string;
    colReqDay: string;
    colOnHand: string;
    colVar: string;
    colStatus: string;
    totalFactory: string;
    statusAlertShortage: string;
    statusAlertCap: string;
    statusReady: string;
    trendTitle: string;
    trendDesc: (days: number, onHand: number) => string;
    openOutlookBtn: string;
    openOptimizerBtn: string;
    historyDbBtn: string;
    exactPrefix: string;
    crossTransferLabel: (ppl: number, dir: string, netShortage: number) => string;
  };
  outlook: {
    title: string;
    subtitle: (onHand: number, effText: string) => string;
    daysAhead: (d: number) => string;
    scenCurrent: string;
    scen100: string;
    scenCons: string;
    exportBtn: string;
    kpiAvgReq: (d: number) => string;
    kpiAvgPlan: string;
    kpiPeak: string;
    kpiPeakDate: string;
    kpiAvgVar: string;
    kpiMaxGap: string;
    noShortage: string;
    kpiRiskDays: string;
    riskDaysUnit: string;
    breakEvenEffLabel: string;
    overloadDays: (d: number) => string;
    chartTitle: string;
    chartHint: string;
    legendLineA: string;
    legendLineB: string;
    legendShortage: string;
    legendOnHand: (v: number) => string;
    legendThreshold: (v: number) => string;
    tableTitle: (d: number) => string;
    tableDesc: string;
    colDate: string;
    colProjPlan: string;
    colLineA: string;
    colLineB: string;
    colTotalReq: string;
    colDailyMp: string;
    colOnHand: string;
    colVar: string;
    colUtil: string;
    colBreakEven: string;
    colStatusAdvice: string;
  };
  mixModel: {
    title: string;
    subtitle: string;
    filterAll: string;
    filterLineA: string;
    filterUnified: string;
    basisDaily: string;
    basisWeekly: string;
    workdaysLabel: string;
    workdaysOption: (d: number) => string;
    resetBtn: string;
    exportBtn: string;
    summaryTitle: string;
    summaryDesc: (aCount: number, bCount: number) => string;
    colWeek: string;
    colLineAPlan: string;
    colLineAMp: string;
    colBlock12Plan: string;
    colCombinedCt: string;
    colCtFactor: string;
    colMpShift: string;
    colMpDay: string;
    colManShifts: string;
    colDeltaW1: string;
    colVsOnHand: (onHand: number) => string;
    simTitle: string;
    simDesc: string;
    simCt1: string;
    simCt2: string;
    simQty: (unit: string) => string;
    simAdjust: string;
    simDailyTotal: string;
    simNewCt: string;
    lineATitle: string;
    unifiedTitle: string;
    unifiedBadge: string;
    effLabel: string;
    effB1Label: string;
    effB2Label: string;
    weightedCtW1: string;
    colModelEditable: string;
    colCtSingle: string;
    colCtBlock1: string;
    colCtBlock2: string;
    colCtTotal12: string;
    colPlanHeader: (unit: string) => string;
    colMixHeader: string;
    totalPlanRow: string;
    avgPrefix: string;
    avgCtRange: string;
    addTitle: string;
    addLineGroup: string;
    addOptLineA: string;
    addOptUnified: string;
    addModelName: string;
    addModelPlaceholder: string;
    addCtA: string;
    addCt1: string;
    addCt2: string;
    addBtn: string;
  };
  stdManpower: {
    lineATitle: string;
    lineBTitle: string;
    combinedTitle: string;
    shiftSummaryTitle: string;
    prodLabel: string;
    withSpare: (s: number) => string;
    allSpare: (s: number) => string;
    applyOnHandBtn: string;
    filterBoth: string;
    filterA: string;
    filterB: string;
    filterAllShifts: string;
    searchPlaceholder: string;
    resetBtn: string;
    exportBtn: string;
    noRows: string;
    totalProdRow: string;
    totalSpareRow: string;
    grandTotalRow: string;
    addTitle: string;
    addLine: string;
    addDetail: string;
    addDetailPlaceholder: string;
    addShiftLevel: string;
    addStdVal: string;
    addBtn: string;
  };
  lines: {
    allocTitle: string;
    allocMeta: (plan: number, hours: number) => string;
    modeProp: string;
    modePrioA: string;
    modeCustom: string;
    customSplitLabel: string;
    optimalLabel: string;
    effInputLabel: string;
    onHandInputLabel: string;
    effUph: string;
    effCt: string;
    ttLabel: string;
    allocPlan: string;
    maxCapDay: string;
    varShiftDay: string;
    lineUpphLabel: string;
    calibrateFactoryBtn: string;
    spareBufferLabel: string;
    absenteeismLabel: string;
    exactReqLabel: string;
    directPlusBuffer: (direct: number, buf: number) => string;
    breakEvenEffLabel: string;
    maxCapOnHandLabel: string;
    otPerShiftLabel: string;
    manHoursUnitLabel: string;
    matrixTitle: string;
    matrixDesc: (plan: number) => string;
    colEff: string;
    colLineACt: string;
    colLineBCt: string;
    colMaxCap: string;
    colEffUpph: string;
    colMpShift: string;
    colMpDay: string;
    colVsOnHand: (v: number) => string;
  };
  history: {
    kpiAvg7d: string;
    kpiPeak: string;
    kpiRiskDays: string;
    riskDaysLabel: string;
    chartTitle: string;
    chartDesc: string;
    colFDate: string;
    colFPlan: string;
    colFReq: string;
    colFRange: string;
    colFOnHand: string;
    colFVar: string;
    colFRisk: string;
    riskHigh: string;
    riskTight: string;
    riskOk: string;
    logTitle: string;
    logDate: string;
    logPlan: string;
    logActual: string;
    logNotes: string;
    logNotesPlaceholder: string;
    logBtn: string;
    logSaving: string;
    dbTitle: (count: number) => string;
    searchPlaceholder: string;
    filterAll: string;
    filterNormal: string;
    filterWarn: string;
    filterShort: string;
    emptyMsg: string;
    colDate: string;
    colPlan: string;
    colActual: string;
    colEffAB: string;
    colReqShift: string;
    colOnHandShift: string;
    colShortage: string;
    colUpph: string;
    colStatus: string;
    colNotes: string;
    colAction: string;
  };
  standards: {
    autoSaveTitle: string;
    autoSaveDesc: string;
    autoSaveOn: string;
    autoSaveOff: string;
    paramsTitle: string;
    paramsDesc: string;
    resetAllBtn: string;
    planLabel: string;
    upphLabel: string;
    shiftHoursLabel: string;
    shiftsDayLabel: (totalH: number) => string;
    uphALabel: string;
    uphBLabel: string;
    alertsTitle: string;
    alertsDesc: string;
    alertPeopleLabel: string;
    alertPeopleHint: (daily: number) => string;
    alertPctLabel: string;
    alertUtilLabel: string;
    formulaTitle: string;
    formula1Title: string;
    formula2Title: string;
  };
  chart: {
    noData: string;
    legendHistory: string;
    legendForecast: string;
    legendOnHand: (v: number) => string;
    legendThreshold: (v: number) => string;
  };
  simulation: {
    title: string;
    subtitle: string;
    presetActive: string;
    presetBaseline: string;
    presetSurge15: string;
    presetPeak25: string;
    presetEffDrop: string;
    applyBtn: string;
    appliedMsg: string;
    resetActiveBtn: string;
    planLabel: string;
    effALabel: string;
    effBLabel: string;
    shiftHoursLabel: string;
    shiftsDayLabel: string;
    allocLabel: string;
    allocProp: string;
    allocPrioA: string;
    allocCustom: string;
    customSplitA: string;
    kpiSimMp: string;
    kpiVsActive: (delta: string) => string;
    kpiVsOnHand: string;
    kpiCoverage: (pct: string) => string;
    kpiLineSplit: string;
    kpiMpSplit: (aPct: string, bPct: string) => string;
    kpiUtil: string;
    kpiMaxCap: (cap: number, ot: string) => string;
    barShareTitle: string;
    barShareDesc: string;
    shareVolTitle: string;
    shareMpTitle: string;
    shareCoverageTitle: string;
    coverageUsed: string;
    coverageSurplus: string;
    coverageShortage: string;
    scenarioBarTitle: string;
    scenarioBarDesc: string;
    scenarioCurrentTag: string;
    legendLineA: string;
    legendLineB: string;
    legendOnHand: (v: number) => string;
    legendThreshold: (v: number) => string;
    mixBarTitle: string;
    mixBarDesc: string;
    tabUnifiedB: string;
    tabLineA: string;
    volShareLabel: string;
    mpShareLabel: string;
    highCtFlag: string;
    stationBarTitle: string;
    stationBarDesc: string;
  };
  innovation: {
    title: string;
    subtitle: string;
    balancerTitle: string;
    balancerDesc: string;
    currentSplitLabel: string;
    optimalSplitLabel: string;
    applyOptimalBtn: string;
    appliedOptimalMsg: string;
    shortageSaved: (saved: number) => string;
    utilBalanceGain: (before: string, after: string) => string;
    transferTitle: string;
    transferReady: (ppl: number, from: string, to: string, net: number) => string;
    transferNone: string;
    goalSeekTitle: string;
    goalSeekDesc: string;
    gsTargetUnits: string;
    gsAvailableHeads: string;
    gsBreakEvenEff: string;
    gsMaxNoOt: string;
    gsRequiredOt: string;
    gsTargetTt: string;
    gsApplyEffBtn: string;
    yamazumiTitle: string;
    yamazumiDesc: string;
    yamazumiLineA: string;
    yamazumiLineB: string;
    yamazumiBalanceEff: string;
    yamazumiBalanceLoss: string;
    yamazumiBottleneck: string;
    yamazumiMinStations: string;
    yamazumiTaktLine: (tt: string) => string;
    yamazumiRebalanceBtn: string;
    yamazumiResetCtBtn: string;
    yamazumiAdjustHint: string;
    statusBottleneck: string;
    statusBalanced: string;
    statusUnderload: string;
    kaizenTitle: string;
    kaizenDesc: string;
    kaizenCtCutLabel: string;
    kaizenLossCutLabel: string;
    kaizenTargetLine: string;
    kaizenSavedHeads: string;
    kaizenExtraUnits: string;
    kaizenNewUpph: string;
    kaizenMonthlyHours: string;
  };
  flowchart: {
    title: string;
    subtitle: string;
    modeCore: string;
    modeMix: string;
    modeForecast: string;
    legendInput: string;
    legendProcess: string;
    legendDecision: string;
    legendOutput: string;
    inspectorTitle: string;
    inspectorHint: string;
    roleLabel: string;
    symbolLabel: string;
    formulaLabel: string;
    liveTraceLabel: string;
    rationaleLabel: string;
    matrixTitle: string;
    matrixDesc: string;
    colStep: string;
    colRole: string;
    colStage: string;
    colFormula: string;
    colLiveValue: string;
    colAction: string;
  };
  overview: {
    bannerBrand: string;
    bannerTitle: string;
    bannerSubtitle: string;
    bannerMottoPrimary: string;
    bannerMottoSecondary: string;
    sec1Title: string;
    sec1Sub: string;
    allocationLabel: string;
    modeProportional: string;
    modePriorityA: string;
    modeCustom: string;
    lineASplitLabel: string;
    lineBSplitLabel: string;
    volumeLabel: string;
    presetsLabel: string;
    paramsHeader: string;
    factoryTaktLabel: string;
    upphTargetLabel: string;
    workingTimeLabel: string;
    lineAEffLabel: string;
    lineBEffLabel: string;
    spareBufferLabel: string;
    spareCustomHint: string;
    btnCalculate: string;
    btnRecalculated: string;
    btnReset: string;
    sec2Title: string;
    sec2Sub: string;
    kpiRequired: string;
    kpiRequiredSub: (exact: string, daily: number) => string;
    kpiAvailable: string;
    kpiAvailableSub: (stdRef: number, daily: number) => string;
    kpiBalance: string;
    kpiBalanceSurplus: string;
    kpiBalanceShortage: string;
    kpiBalanceBalanced: string;
    kpiTransferHint: (people: number) => string;
    kpiUtilization: string;
    kpiUtilizationSub: (plan: number, cap: number) => string;
    trendTitle: string;
    trendRequired: string;
    trendAvailable: string;
    trendDayPrefix: string;
    mixTitle: string;
    mixModeLines: string;
    mixModeModels: string;
    mixCenterLabel: string;
    mixVolumeShare: string;
    sec3Title: string;
    sec3Sub: string;
    colLine: string;
    colTargetUph: string;
    colEff: string;
    colUpph: string;
    colVolume: string;
    colExactMp: string;
    colRequiredMp: string;
    colAvailableMp: string;
    colGap: string;
    colBreakEvenEff: string;
    colStatus: string;
    lineARow: string;
    lineBRow: string;
    totalRow: string;
    statusOk: string;
    statusWarning: string;
    statusShortage: string;
    statusOverload: string;
    alignStdLabel: string;
    alignMixW1Label: string;
    alignTransferLabel: string;
    alignNoneTransfer: string;
    quickGoOptimizer: string;
    quickGoFlowchart: string;
    quickGoLines: string;
  };
  leaveControl: {
    headerTitle: string;
    headerSub: string;
    syncBufferBtn: string;
    syncedConfirm: string;
    kpiLeaveRate: string;
    kpiLeaveSub: (avgPeople: string, target: number, ucl: number) => string;
    kpiCompliance: string;
    kpiComplianceSub: (overDays: number, totalDays: number) => string;
    kpiExcessImpact: string;
    kpiExcessSub: (hrs: string, thb: string) => string;
    kpiUpphImpact: string;
    kpiUpphSub: (actual: string, target: string) => string;
    kpiBufferRec: string;
    kpiBufferSub: (lineA: string, lineB: string) => string;
    chartComplianceTitle: string;
    chartDeployedLabel: string;
    chartPresentLabel: string;
    chartIeCeilingLabel: string;
    chartOverZoneLabel: string;
    chartLeaveSpcTitle: string;
    chartLeaveRateLabel: string;
    chartTargetLineLabel: string;
    chartUclLineLabel: string;
    chartCategoryTitle: string;
    sickLabel: string;
    personalLabel: string;
    annualLabel: string;
    awolLabel: string;
    matrixTitle: string;
    matrixSub: string;
    colLine: string;
    colRoster: string;
    colLeaveCount: string;
    colLeavePct: string;
    colPresent: string;
    colDeployed: string;
    colIeCeiling: string;
    colExcessStd: string;
    colStatus: string;
    colIeAction: string;
    statusOverStd: string;
    statusLeaveUcl: string;
    statusUnderStd: string;
    statusCompliant: string;
    actionHoldOver: (excess: number) => string;
    actionCoverLeave: (gap: number) => string;
    actionOptimal: string;
    simTitle: string;
    simSub: string;
    simLeaveALabel: string;
    simLeaveBLabel: string;
    simReliefPoolLabel: string;
    simEffectivePresent: string;
    simPlannedDeploy: string;
    simIeCeiling: string;
    simOverStdRisk: string;
    simSafeCompliant: string;
    thresholdsTitle: string;
    targetLeaveInput: string;
    uclLeaveInput: string;
    tolerancePeopleInput: string;
    laborCostInput: string;
    logFormTitle: string;
    logDate: string;
    logLineARoster: string;
    logLineBRoster: string;
    logLineADeployed: string;
    logLineBDeployed: string;
    logIeStdA: string;
    logIeStdB: string;
    logNotes: string;
    prefillTodayStd: string;
    saveEntryBtn: string;
    tableTitle: string;
    filterAll: string;
    filterOverStd: string;
    filterUclBreach: string;
    filterCompliant: string;
    colDate: string;
    colLeaveBreakdown: string;
    colActions: string;
    emptyLog: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  th: {
    brandTitle: 'IE Manpower Planner',
    brandSupportTag: 'Haier · IE Technical Support',
    languageLabel: 'ภาษา / 语言 / Lang',
    nav: {
      dashboard: { label: 'Dashboard & Planner', sub: 'วางแผนกำลังคนรายวัน' },
      overview: { label: 'Factory Overview', sub: 'สรุปภาพรวมโรงงานเชิงบริหาร' },
      leaveControl: { label: 'Leave & MP Control', sub: 'อัตราลา & คุมคนไม่เกิน STD' },
      outlook: { label: 'Summary MP Outlook', sub: 'สรุปแนวโน้มกำลังคนล่วงหน้า' },
      simulation: { label: 'Production Simulation', sub: 'จำลองแผน & กราฟสัดส่วน' },
      innovation: { label: 'IE Smart Optimizer', sub: 'สมดุลไลน์ · Goal-Seek · Yamazumi' },
      flowchart: { label: 'IE & Planning Logic', sub: 'Flowchart ตรรกะคำนวณคาดการณ์' },
      mixModel: { label: 'Mix-Model & CT', sub: 'รวม Block 1+2 & Line A' },
      stdManpower: { label: 'STD Manpower RF', sub: 'ตารางมาตรฐาน A-line & B-line' },
      lines: { label: 'Line & Efficiency', sub: 'ปรับค่า Eff และจัดสรรไลน์' },
      history: { label: 'History & Forecast', sub: 'ฐานข้อมูลย้อนหลัง & พยากรณ์' },
      standards: { label: 'IE Standards & Alerts', sub: 'ตั้งค่ามาตรฐานและแจ้งเตือน' },
    },
    topBar: {
      section: 'Haier IE Control',
      titles: {
        dashboard: 'Dashboard & Daily Manpower Planner',
        overview: 'Factory Executive Overview · สรุปภาพรวมโรงงานอัจฉริยะ',
        leaveControl: 'อัตราการลางานพนักงาน & ระบบควบคุมกำลังคนไม่ให้เกินมาตรฐาน IE',
        outlook: 'Summary MP Outlook Dashboard',
        simulation: 'Production & Manpower Simulation (Proportional Bar Charts)',
        innovation: 'IE Smart Optimizer · Line Balancing, Goal-Seek & Kaizen ROI',
        flowchart: 'IE & Planning Engineer Calculation & Forecast Logic Flowchart',
        mixModel: 'Mix-Model CT & Weekly Manpower Planner',
        stdManpower: 'STD Manpower RF A-line & B-line',
        lines: 'Line Efficiency & Allocation Management',
        history: 'Historical Database & Demand Forecast',
        standards: 'IE Standards & Shortage Thresholds',
      },
      saving: 'กำลังบันทึกอัตโนมัติ...',
      autoSaveOn: 'บันทึกอัตโนมัติ: เปิด',
      lastSaved: 'ล่าสุด',
      manualUnsaved: 'โหมดบันทึกเอง · มีการแก้ไขที่ยังไม่บันทึก',
      manualSaved: 'โหมดบันทึกด้วยตนเอง',
      saveNow: 'บันทึกแผนตอนนี้',
      saveToday: 'บันทึกแผนวันนี้',
      exportExcel: 'Export Excel',
    },
    sidebar: {
      alertTitle: 'พบสถานะแจ้งเตือน',
      shortageAlert: (s, th) => `ขาดแคลน ${s.toLocaleString()} คน/กะ (เกินเกณฑ์ ${th} คน)`,
      capAlert: (u) => `การใช้กำลังผลิต ${u}% เกินเกณฑ์`,
      currentStandard: 'มาตรฐาน IE ปัจจุบัน',
      targetPlan: 'Target Plan',
      upphTarget: 'UPPH Target',
      shiftDay: 'Shift / Day',
      baselineShift: 'Baseline / Shift',
      units: 'ตู้',
      people: 'คน',
    },
    common: {
      peoplePerShift: 'คน/กะ',
      peoplePerDay: 'คน/วัน',
      unitsPerDay: 'ตู้/วัน',
      unitsPerWeek: 'หน่วย/สัปดาห์',
      unitsPerHour: 'ตู้/ชม.',
      secPerUnit: 'วินาที/ตู้',
      seconds: 'วินาที',
      hours: 'ชม.',
      shift: 'กะ',
      shifts: 'กะ',
      delete: 'ลบ',
      search: 'ค้นหา',
      all: 'ทั้งหมด',
      today: 'วันนี้',
      optimal: 'สมดุล (Optimal)',
      warning: 'ตึงตัว (Near Limit)',
      shortage: 'ขาดแคลนคน (Shortage)',
      overload: 'เกินกำลังผลิต (Overload)',
      watermarkText: 'IE Technical Support',
      footerCredit: 'Haier Industrial Engineering · IE Technical Support System',
    },
    alerts: {
      nominalTitle: 'สถานะปกติ (Nominal Operation)',
      varianceLabel: 'ส่วนต่าง',
      criticalShortage: 'แจ้งเตือน: ขาดแคลนพนักงานเกินเกณฑ์ที่กำหนด',
      warningCapacity: 'คำเตือน: กำลังการผลิตใกล้หรือเกินขีดจำกัดไลน์',
      threshold: 'เกณฑ์แจ้งเตือน',
      recommendedPrefix: 'แนวทางแก้ไข',
      adjustBtn: 'ปรับค่า Eff / จัดสรรไลน์',
    },
    dashboard: {
      panelTitle: 'ปรับแผนผลิตรายวันและค่า Efficiency แบบเรียลไทม์',
      panelDesc: 'ระบบคำนวณ Cycle Time, Takt Time และจำนวนพนักงานที่เหมาะสมให้อัตโนมัติเมื่อจำนวนตู้หรือค่า Eff เปลี่ยน',
      autoSaveOnBtn: 'บันทึกอัตโนมัติ: เปิด',
      manualModeBtn: 'บันทึกเอง (จำลอง)',
      resetBaselineBtn: 'คืนค่า IE Baseline (6,000 ตู้)',
      planLabel: 'Production Plan (ตู้/วัน)',
      lineAEff: 'Line A Eff (%)',
      lineBEff: 'Line B Eff (%)',
      kpiPlanTitle: 'แผนผลิตและกำลังการผลิต',
      kpiMaxCap: 'Max Cap',
      kpiOptimalTitle: 'กำลังคนที่เหมาะสม (Optimal Required)',
      kpiTotalShifts: (n) => `รวม ${n} กะ/วัน`,
      kpiOnHandTitle: 'พนักงานปัจจุบัน vs ส่วนต่าง (Variance)',
      kpiVarianceSub: 'ส่วนต่าง (On-Hand − Optimal)',
      kpiUpphTitle: 'Factory UPPH & Takt Time',
      kpiTarget: 'เป้า',
      kpiFactoryTt: 'Factory Takt Time',
      tableTitle: 'สรุปผลคำนวณมาตรฐาน IE แยกตามไลน์ผลิต (Line A · Line B)',
      tableMeta: (sh, th, alloc) => `เวลาทำงาน ${sh} ชม./กะ · รวม ${th} ชม./วัน · รูปแบบจัดสรร: ${alloc}`,
      allocProportional: 'ตามสัดส่วน UPH',
      allocPriorityA: 'เติม Line A เต็มก่อน',
      allocCustom: (a, b) => `กำหนดเอง (${a}% / ${b}%)`,
      manageLinesBtn: 'จัดการไลน์และค่า Eff',
      colLine: 'ไลน์ผลิต',
      colNomUph: 'Nominal UPH',
      colEff: 'Eff (%)',
      colEffUph: 'Effective UPH',
      colCt: 'CT (วินาที)',
      colTt: 'TT (วินาที)',
      colAlloc: 'แผนจัดสรร (ตู้)',
      colUtil: 'Util (%)',
      colReqShift: 'ต้องการ (คน/กะ)',
      colReqDay: 'รวมวัน (คน)',
      colOnHand: 'มีอยู่ (คน/กะ)',
      colVar: 'ส่วนต่าง',
      colStatus: 'สถานะ',
      totalFactory: 'รวมโรงงาน (Total)',
      statusAlertShortage: 'แจ้งเตือนขาดแคลน',
      statusAlertCap: 'เตือนใกล้เต็มกำลัง',
      statusReady: 'พร้อมผลิต',
      trendTitle: 'แนวโน้มความต้องการกำลังคนย้อนหลังและพยากรณ์ 7 วันข้างหน้า',
      trendDesc: (d, oh) => `คำนวณแนวโน้มจากฐานข้อมูลย้อนหลัง ${d} วัน เทียบกับกำลังคนปัจจุบัน (${oh.toLocaleString()} คน/กะ)`,
      openOutlookBtn: 'เปิด Summary MP Outlook',
      openOptimizerBtn: 'เปิด IE Smart Optimizer',
      historyDbBtn: 'ฐานข้อมูลย้อนหลัง',
      exactPrefix: 'คำนวณแม่นยำ',
      crossTransferLabel: (ppl, dir, net) =>
        `สามารถโอนย้ายข้ามไลน์ ${ppl} คน/กะ (${dir}) · ขาดแคลนสุทธิหลังโอนย้าย ${net} คน/กะ`,
    },
    outlook: {
      title: 'Summary MP Outlook Dashboard · สรุปภาพรวมความต้องการกำลังคนล่วงหน้า',
      subtitle: (oh, eff) => `จำลองความต้องการกำลังคนแยก Line A / Line B เทียบกับ On-Hand (${oh.toLocaleString()} คน/กะ) · สภาวะ Eff: ${eff}`,
      daysAhead: (d) => `${d} วันล่วงหน้า`,
      scenCurrent: 'Eff ปัจจุบัน',
      scen100: 'เป้าหมาย 100%',
      scenCons: 'เผื่อความเสี่ยง -5%',
      exportBtn: 'Export Outlook (.xlsx)',
      kpiAvgReq: (d) => `ความต้องการกำลังคนเฉลี่ย (${d} วัน)`,
      kpiAvgPlan: 'ยอดผลิตเฉลี่ย',
      kpiPeak: 'จุดสูงสุดที่ต้องใช้ (Peak MP Outlook)',
      kpiPeakDate: 'วันที่เกิด Peak',
      kpiAvgVar: 'ส่วนต่างเฉลี่ย & ขาดแคลนสูงสุด',
      kpiMaxGap: 'ขาดแคลนสูงสุด (Peak Gap)',
      noShortage: 'ไม่ขาดแคลน',
      kpiRiskDays: 'วันเสี่ยงขาดแคลน & Break-Even Eff',
      riskDaysUnit: 'วันเสี่ยงขาดคน',
      breakEvenEffLabel: 'Eff ที่ต้องทำได้เพื่อไม่ขาดคน',
      overloadDays: (d) => `Overload ${d} วัน`,
      chartTitle: 'กราฟเปรียบเทียบกำลังคนรายวัน (Line A + Line B) เทียบกับกำลังคนที่มีอยู่จริง',
      chartHint: 'ชี้เมาส์ที่แท่งกราฟแต่ละวันเพื่อดูรายละเอียดกำลังคนและส่วนต่างของวันนั้น',
      legendLineA: 'Line A Required (/กะ)',
      legendLineB: 'Line B Required (/กะ)',
      legendShortage: 'วันขาดแคลนเกินเกณฑ์',
      legendOnHand: (v) => `On-Hand ปัจจุบัน (${v.toLocaleString()} คน/กะ)`,
      legendThreshold: (v) => `จุดแจ้งเตือน (${v.toLocaleString()} คน/กะ)`,
      tableTitle: (d) => `ตารางสรุปแผนกำลังคนรายวัน (Daily MP Outlook Schedule · ${d} วัน)`,
      tableDesc: 'แสดงยอดผลิตคาดการณ์, กำลังคน Line A / Line B, ส่วนต่างเทียบ On-Hand และค่า Break-Even Efficiency',
      colDate: 'วันที่',
      colProjPlan: 'แผนคาดการณ์ (ตู้)',
      colLineA: 'Line A (/กะ)',
      colLineB: 'Line B (/กะ)',
      colTotalReq: 'รวมต้องการ (/กะ)',
      colDailyMp: 'รวมวัน (2 กะ)',
      colOnHand: 'On-Hand (/กะ)',
      colVar: 'ส่วนต่าง (/กะ)',
      colUtil: 'Util (%)',
      colBreakEven: 'Break-Even Eff',
      colStatusAdvice: 'สถานะ & คำแนะนำ',
    },
    mixModel: {
      title: 'Mix-Model Cycle Time & Weekly Manpower Planner (1W–4W)',
      subtitle: 'รวมข้อมูล Block 1 & Block 2 เป็นชุดเดียวกัน แก้ไขชื่อ Model, ค่า CT และ Plan 1W–4W ได้โดยตรง พร้อม Line A',
      filterAll: 'แสดงทุกไลน์ (Line A + Block 1&2)',
      filterLineA: 'เฉพาะ Line A',
      filterUnified: 'เฉพาะ Block 1 & 2 (รวม)',
      basisDaily: 'Plan = หน่วย/วัน',
      basisWeekly: 'Plan = หน่วย/สัปดาห์',
      workdaysLabel: 'วันทำงาน/สัปดาห์',
      workdaysOption: (d) => `${d} วัน/สัปดาห์`,
      resetBtn: 'คืนค่า Mix ตั้งต้น',
      exportBtn: 'Export Mix-Model (.xlsx)',
      summaryTitle: 'สรุปกำลังคนที่เหมาะสมแบบ Mix-Model รายวัน และ รายสัปดาห์ (1W – 4W)',
      summaryDesc: (a, b) => `คำนวณรวม Line A (${a} Models) และ Unified Block 1 & 2 (${b} Models) พร้อมเพิ่ม/ลดคนเทียบ 1W และ On-Hand`,
      colWeek: 'สัปดาห์',
      colLineAPlan: 'Line A Plan/วัน',
      colLineAMp: 'Line A คน/กะ',
      colBlock12Plan: 'Block 1+2 Plan/วัน',
      colCombinedCt: 'Weighted CT (s)',
      colCtFactor: 'CT Factor',
      colMpShift: 'Block 1+2 คน/กะ',
      colMpDay: 'Block 1+2 คน/วัน',
      colManShifts: 'รวม/สัปดาห์ (Man-Shifts)',
      colDeltaW1: 'เพิ่ม/ลด เทียบ 1W',
      colVsOnHand: (oh) => `เทียบ On-Hand (${oh.toLocaleString()}/กะ)`,
      simTitle: 'เครื่องมือจำลองการเพิ่ม Model ที่มี CT สูง (High-CT Headcount Adjustment Simulator)',
      simDesc: 'ทดลองระบุค่า CT และจำนวนที่เพิ่มเข้ามาในสัปดาห์ที่ 1 (1W) เพื่อดูว่าต้องปรับคนเพิ่มกี่คน/กะ',
      simCt1: 'CT (วินาที/หน่วย)',
      simCt2: '',
      simQty: (u) => `จำนวนที่เพิ่ม (${u})`,
      simAdjust: 'ต้องปรับเพิ่ม/ลด',
      simDailyTotal: 'รวมปรับต่อวัน',
      simNewCt: 'CT Mix ใหม่',
      lineATitle: 'Line A · 172 UPH (1Door / TM / FUF)',
      unifiedTitle: 'Line B · Unified Block 1 & 2 (ข้อมูลชุดเดียวกัน)',
      unifiedBadge: 'Unified Block 1 + Block 2',
      effLabel: 'Efficiency (%)',
      effB1Label: 'Block 1 Eff (%)',
      effB2Label: 'Block 2 Eff (%)',
      weightedCtW1: 'Weighted CT (1W)',
      colModelEditable: 'Model (แก้ไขได้)',
      colCtSingle: 'CT (วินาที/หน่วย)',
      colCtBlock1: 'CT Block 1 (s)',
      colCtBlock2: 'CT Block 2 (s)',
      colCtTotal12: 'CT รวม (B1+B2)',
      colPlanHeader: (u) => `Plan การผลิต (${u})`,
      colMixHeader: 'Mix (%)',
      totalPlanRow: 'รวม Plan',
      avgPrefix: 'เฉลี่ย',
      avgCtRange: 'CT เฉลี่ย 1W–4W',
      addTitle: 'เพิ่ม Model ใหม่เข้าสู่ตาราง Mix-Model',
      addLineGroup: 'กลุ่มไลน์',
      addOptLineA: 'Line A',
      addOptUnified: 'Block 1 & 2 (ชุดรวม)',
      addModelName: 'ชื่อ Model ใหม่',
      addModelPlaceholder: 'เช่น TM 15 / FUF 24',
      addCtA: 'CT Line A (s)',
      addCt1: 'CT Block 1 (s)',
      addCt2: 'CT Block 2 (s)',
      addBtn: 'เพิ่ม Model',
    },
    stdManpower: {
      lineATitle: 'STD Manpower RF A-line',
      lineBTitle: 'STD Manpower RF B-line',
      combinedTitle: 'รวมทั้ง 2 ไลน์ (A + B Production)',
      shiftSummaryTitle: 'สรุปกำลังคนมาตรฐานต่อกะ (Shift-A / B)',
      prodLabel: 'คน (Production)',
      withSpare: (s) => `รวม Spare (+${s})`,
      allSpare: (s) => `รวม Spare ทั้งหมด (+${s})`,
      applyOnHandBtn: 'ใช้เป็น On-Hand ระบบ',
      filterBoth: 'แสดงทั้ง A & B',
      filterA: 'RF A-line',
      filterB: 'RF B-line',
      filterAllShifts: 'ทุกกะ',
      searchPlaceholder: 'ค้นหาสถานี / Process...',
      resetBtn: 'คืนค่า STD ตั้งต้น',
      exportBtn: 'Export STD Excel',
      noRows: 'ไม่พบรายการที่ตรงกับเงื่อนไขการค้นหา',
      totalProdRow: 'Total RF Production (ไม่รวม Spare)',
      totalSpareRow: 'Total Spare (DL)',
      grandTotalRow: 'Grand Total (Production + Spare · 2 Shifts)',
      addTitle: 'เพิ่มขั้นตอน / ตำแหน่งงานใหม่ในตาราง STD Manpower',
      addLine: 'ไลน์ผลิต',
      addDetail: 'Detail (ชื่อขั้นตอน/สถานี)',
      addDetailPlaceholder: 'เช่น Sub-Assy Line.1 (Shift-A)',
      addShiftLevel: 'Shift / Level',
      addStdVal: 'New STD (คน)',
      addBtn: 'เพิ่มรายการ',
    },
    lines: {
      allocTitle: 'รูปแบบการจัดสรรแผนผลิตระหว่าง Line A และ Line B',
      allocMeta: (p, h) => `แผนผลิตรวม ${p.toLocaleString()} ตู้/วัน · เวลาผลิตรวม ${h} ชม.`,
      modeProp: 'ตามสัดส่วน Effective UPH',
      modePrioA: 'เติม Line A เต็มก่อน',
      modeCustom: 'กำหนดสัดส่วนเอง',
      customSplitLabel: 'สัดส่วน Line A / Line B:',
      optimalLabel: 'ต้องการ (Optimal)',
      effInputLabel: 'Line Efficiency (%)',
      onHandInputLabel: 'พนักงานที่มีอยู่จริง (On-Hand / กะ)',
      effUph: 'Effective UPH',
      effCt: 'Effective CT',
      ttLabel: 'Takt Time (TT)',
      allocPlan: 'แผนจัดสรร',
      maxCapDay: 'กำลังผลิตสูงสุด/วัน',
      varShiftDay: 'ส่วนต่าง (ต่อกะ / รวมวัน)',
      lineUpphLabel: 'UPPH เป้าหมายเฉพาะไลน์',
      calibrateFactoryBtn: 'ใช้ค่าโรงงาน',
      spareBufferLabel: 'เผื่อ Spare (%)',
      absenteeismLabel: 'เผื่อ Absenteeism (%)',
      exactReqLabel: 'ค่าคำนวณจริง (ทศนิยม)',
      directPlusBuffer: (d, b) => `Direct ${d} + Buffer ${b} คน/กะ`,
      breakEvenEffLabel: 'Break-Even Eff ที่ไม่ขาดคน',
      maxCapOnHandLabel: 'กำลังผลิตสูงสุดตาม On-Hand',
      otPerShiftLabel: 'OT ที่ต้องการ (ต่อกะ)',
      manHoursUnitLabel: 'ชม.-คน / ตู้',
      matrixTitle: 'ตารางวิเคราะห์ความไวต่อค่า Efficiency (Sensitivity Matrix)',
      matrixDesc: (p) => `แสดงจำนวนพนักงานที่เหมาะสมและกำลังการผลิตสูงสุด ณ แผนผลิต ${p.toLocaleString()} ตู้/วัน`,
      colEff: 'Efficiency (%)',
      colLineACt: 'Line A UPH / CT',
      colLineBCt: 'Line B UPH / CT',
      colMaxCap: 'Max Cap (ตู้/วัน)',
      colEffUpph: 'Eff. UPPH',
      colMpShift: 'กำลังคน/กะ',
      colMpDay: 'กำลังคน/วัน',
      colVsOnHand: (v) => `เทียบที่มีอยู่ (${v.toLocaleString()}/กะ)`,
    },
    history: {
      kpiAvg7d: 'ความต้องการกำลังคนเฉลี่ย 7 วันข้างหน้า',
      kpiPeak: 'วันที่คาดการณ์กำลังคนสูงสุด (Peak Demand)',
      kpiRiskDays: 'ความเสี่ยงขาดแคลนเกินเกณฑ์ (7 วันข้างหน้า)',
      riskDaysLabel: 'วันที่มีความเสี่ยง',
      chartTitle: 'กราฟวิเคราะห์ฐานข้อมูลย้อนหลังและพยากรณ์แนวโน้มความต้องการแรงงาน',
      chartDesc: 'วิเคราะห์ด้วยสมการแนวโน้มเชิงเส้น (Linear Trend Regression) จากข้อมูลย้อนหลัง 14 วันล่าสุด',
      colFDate: 'วันที่พยากรณ์',
      colFPlan: 'คาดการณ์ยอดผลิต (ตู้)',
      colFReq: 'กำลังคนที่ต้องการ/กะ',
      colFRange: 'ช่วงพยากรณ์ (Min–Max)',
      colFOnHand: 'พนักงานที่มีอยู่/กะ',
      colFVar: 'ส่วนต่างคาดการณ์',
      colFRisk: 'ประเมินความเสี่ยง',
      riskHigh: 'เสี่ยงขาดแคลนเกินเกณฑ์',
      riskTight: 'ตึงตัวเล็กน้อย',
      riskOk: 'เพียงพอ',
      logTitle: 'บันทึกข้อมูลผลผลิตรายวันลงฐานข้อมูลย้อนหลัง',
      logDate: 'วันที่ (Date)',
      logPlan: 'แผนผลิต (ตู้)',
      logActual: 'ผลผลิตจริง (Actual Output)',
      logNotes: 'หมายเหตุ',
      logNotesPlaceholder: 'เช่น ปรับ Line A 95%',
      logBtn: 'บันทึกลงฐานข้อมูล',
      logSaving: 'กำลังบันทึก...',
      dbTitle: (c) => `ฐานข้อมูลประวัติกำลังคนและผลผลิตย้อนหลัง (${c} รายการ)`,
      searchPlaceholder: 'ค้นหาวันที่ / หมายเหตุ...',
      filterAll: 'ทั้งหมด',
      filterNormal: 'ปกติ',
      filterWarn: 'ตึงตัว',
      filterShort: 'ขาดแคลน',
      emptyMsg: 'ไม่พบข้อมูลย้อนหลังที่ตรงกับเงื่อนไขการค้นหา',
      colDate: 'วันที่',
      colPlan: 'แผนผลิต',
      colActual: 'ทำได้จริง',
      colEffAB: 'Eff A / B',
      colReqShift: 'ต้องการ/กะ',
      colOnHandShift: 'มีอยู่/กะ',
      colShortage: 'ขาดแคลน',
      colUpph: 'UPPH',
      colStatus: 'สถานะ',
      colNotes: 'หมายเหตุ',
      colAction: 'จัดการ',
    },
    standards: {
      autoSaveTitle: 'โหมดบันทึกอัตโนมัติ (Auto-Save & Daily Snapshot Sync)',
      autoSaveDesc: 'เมื่อเปิดใช้งาน ระบบจะบันทึกค่าแผนผลิต ค่า Efficiency และอัปเดตข้อมูลสรุปรายวันลงฐานข้อมูลให้อัตโนมัติทันทีที่แก้ไข',
      autoSaveOn: 'เปิดบันทึกอัตโนมัติ',
      autoSaveOff: 'บันทึกด้วยตนเอง',
      paramsTitle: 'พารามิเตอร์มาตรฐาน IE ของโรงงาน (Factory IE Standards)',
      paramsDesc: 'ค่าเริ่มต้นอ้างอิงจากมาตรฐานโรงงาน: 6,000 ตู้/วัน · UPPH 0.21 · 10.5 ชม./กะ · รวม 21 ชม./วัน · Line A 172 UPH · Line B 120 UPH',
      resetAllBtn: 'คืนค่ามาตรฐานโรงงานทั้งหมด',
      planLabel: 'Production Plan (ตู้/วัน)',
      upphLabel: 'Factory UPPH Target (ตู้/คน-ชม.)',
      shiftHoursLabel: 'เวลาทำงานต่อกะ (ชั่วโมง/กะ)',
      shiftsDayLabel: (h) => `จำนวนกะต่อวัน (Shifts/Day) — รวม ${h} ชม./วัน`,
      uphALabel: 'Line A Nominal UPH (ตู้/ชม.)',
      uphBLabel: 'Line B Nominal UPH (ตู้/ชม.)',
      alertsTitle: 'เกณฑ์ระบบแจ้งเตือนการขาดแคลนพนักงานและกำลังการผลิต (Alert Thresholds)',
      alertsDesc: 'ระบบจะแสดงแถบแจ้งเตือนทันทีเมื่อจำนวนขาดแคลนพนักงานต่อกะหรือเปอร์เซ็นต์ขาดแคลนเกินกว่าค่าที่กำหนดไว้',
      alertPeopleLabel: 'แจ้งเตือนเมื่อขาดแคลนเกิน (คน/กะ)',
      alertPeopleHint: (d) => `เทียบเท่า ${d.toLocaleString()} คน/วัน`,
      alertPctLabel: 'แจ้งเตือนเมื่อขาดแคลนเกิน (%)',
      alertUtilLabel: 'แจ้งเตือนกำลังผลิตใกล้เต็ม (%)',
      formulaTitle: 'สรุปสูตรคำนวณมาตรฐาน IE ที่ใช้ในระบบ',
      formula1Title: '1. Cycle Time (CT) & Takt Time (TT)',
      formula2Title: '2. Optimal Manpower Requirement',
    },
    chart: {
      noData: 'ยังไม่มีข้อมูลสำหรับสร้างกราฟแนวโน้ม',
      legendHistory: 'กำลังคนจริงย้อนหลัง (History)',
      legendForecast: 'แนวโน้มพยากรณ์ 7 วัน (Forecast)',
      legendOnHand: (v) => `พนักงานที่มีอยู่ (${v.toLocaleString()} คน/กะ)`,
      legendThreshold: (v) => `จุดแจ้งเตือนขาดแคลน (${v.toLocaleString()} คน/กะ)`,
    },
    simulation: {
      title: 'Production & Manpower Simulation · จำลองแผนผลิตและสัดส่วนกำลังคน',
      subtitle: 'ปรับเป้าหมายยอดผลิต ค่า Efficiency ชั่วโมงทำงาน และสัดส่วนไลน์เพื่อจำลองการใช้กำลังคนเป็นกราฟแท่งแสดงสัดส่วนแบบเรียลไทม์',
      presetActive: 'ค่าปัจจุบัน (Active)',
      presetBaseline: 'มาตรฐาน IE (6,000)',
      presetSurge15: 'เพิ่มยอด +15% (6,900)',
      presetPeak25: 'ช่วงพีค +25% (7,500)',
      presetEffDrop: 'Eff ลด -10%',
      applyBtn: 'นำแผนจำลองไปใช้จริง',
      appliedMsg: 'อัปเดตแผนจำลองเข้าสู่ระบบแล้ว',
      resetActiveBtn: 'คืนค่าปัจจุบัน',
      planLabel: 'แผนผลิตรวม (ตู้/วัน)',
      effALabel: 'Line A Efficiency (%)',
      effBLabel: 'Line B Efficiency (%)',
      shiftHoursLabel: 'ชั่วโมงทำงาน/กะ',
      shiftsDayLabel: 'จำนวนกะ/วัน',
      allocLabel: 'รูปแบบจัดสรรไลน์',
      allocProp: 'ตามสัดส่วน UPH',
      allocPrioA: 'เติม Line A เต็มก่อน',
      allocCustom: 'กำหนด % เอง',
      customSplitA: 'สัดส่วน Line A (%)',
      kpiSimMp: 'กำลังคนจำลองที่ต้องใช้',
      kpiVsActive: (d) => `เทียบแผนปัจจุบัน: ${d} คน/กะ`,
      kpiVsOnHand: 'เทียบกำลังคนที่มีอยู่ (On-Hand)',
      kpiCoverage: (pct) => `ความครอบคลุมกำลังคน ${pct}%`,
      kpiLineSplit: 'สัดส่วนยอดผลิต (Line A / B)',
      kpiMpSplit: (a, b) => `สัดส่วนกำลังคน: A ${a}% · B ${b}%`,
      kpiUtil: 'อัตราใช้กำลังการผลิต',
      kpiMaxCap: (cap, ot) => `Max ${cap.toLocaleString()} ตู้/วัน · ${ot}`,
      barShareTitle: 'กราฟแท่งแสดงสัดส่วนยอดผลิต กำลังคน และความครอบคลุม (100% Proportion Bars)',
      barShareDesc: 'เปรียบเทียบสัดส่วนระหว่าง Line A และ Line B พร้อมสัดส่วนส่วนเกินหรือขาดแคลนเทียบ On-Hand',
      shareVolTitle: 'สัดส่วนแผนการผลิต (Production Volume Share %)',
      shareMpTitle: 'สัดส่วนการใช้กำลังคน (Manpower Share %)',
      shareCoverageTitle: 'สัดส่วนความเพียงพอกำลังคนเทียบ On-Hand (Coverage %)',
      coverageUsed: 'ใช้งาน (Required)',
      coverageSurplus: 'คงเหลือ (Surplus)',
      coverageShortage: 'ขาดแคลน (Shortage)',
      scenarioBarTitle: 'กราฟแท่งเปรียบเทียบกำลังคนตามระดับแผนผลิต (-20% ถึง +20%)',
      scenarioBarDesc: 'แสดงสัดส่วนกำลังคน Line A และ Line B ในแต่ละระดับยอดผลิตเทียบกับเส้น On-Hand และจุดแจ้งเตือน',
      scenarioCurrentTag: 'แผนจำลอง',
      legendLineA: 'Line A (คน/กะ)',
      legendLineB: 'Line B (คน/กะ)',
      legendOnHand: (v) => `On-Hand (${v.toLocaleString()} คน/กะ)`,
      legendThreshold: (v) => `จุดแจ้งเตือน (${v.toLocaleString()} คน/กะ)`,
      mixBarTitle: 'กราฟแท่งแสดงสัดส่วนปริมาณผลิต vs สัดส่วนกำลังคนราย Model',
      mixBarDesc: 'เปรียบเทียบ % ยอดผลิตกับ % กำลังคน (ถ่วงน้ำหนักด้วย CT) เพื่อระบุ Model ที่ใช้แรงงานสูงกว่าสัดส่วนปริมาณ',
      tabUnifiedB: 'Unified Block 1 & 2 (Line B)',
      tabLineA: 'Line A (172 UPH)',
      volShareLabel: 'สัดส่วนยอดผลิต (%)',
      mpShareLabel: 'สัดส่วนกำลังคน (%)',
      highCtFlag: 'CT สูง (ใช้คนมากกว่าสัดส่วนยอด)',
      stationBarTitle: 'กราฟแท่งแสดงสัดส่วนกำลังคนตามกลุ่มสถานี (Station STD Proportion)',
      stationBarDesc: 'ประมาณการกำลังคนรายสถานีงานจากตาราง STD Manpower RF A & B ปรับตามสัดส่วนแผนจำลอง',
    },
    innovation: {
      title: 'IE Smart Optimizer · เครื่องมือนวัตกรรมเพิ่มประสิทธิภาพและสมดุลกำลังคน',
      subtitle: 'คำนวณจุดสมดุลอัตโนมัติระหว่าง Line A & Line B, ค้นหา Break-Even Goal-Seek, วิเคราะห์คอขวด Yamazumi และประเมินผลตอบแทน Kaizen',
      balancerTitle: '1. Auto Line-Balancer & Cross-Line Transfer Solver (จัดสมดุล A ↔ B อัตโนมัติ)',
      balancerDesc: 'ระบบค้นหาสัดส่วนแบ่งยอดผลิต Line A / B ที่ลดการขาดแคลนคนรวมและทำให้ %Utilization ทั้ง 2 ไลน์สมดุลที่สุด',
      currentSplitLabel: 'สัดส่วนปัจจุบัน',
      optimalSplitLabel: 'สัดส่วนแนะนำ (Optimal Split)',
      applyOptimalBtn: 'ใช้สัดส่วนสมดุลอัตโนมัติ',
      appliedOptimalMsg: 'ปรับใช้สัดส่วนสมดุลเข้าสู่ระบบแล้ว',
      shortageSaved: (s) => `ลดการขาดแคลนได้ ${s} คน/กะ`,
      utilBalanceGain: (b, a) => `ช่องว่าง Utilization ลดจาก ${b}% → ${a}%`,
      transferTitle: 'โอกาสโอนย้ายกำลังคนข้ามไลน์ (Cross-Line Floating Pool)',
      transferReady: (ppl, from, to, net) => `แนะนำโอนย้าย ${ppl} คน/กะ จาก ${from} → ${to} (เหลือขาดสุทธิ ${net} คน/กะ)`,
      transferNone: 'ทั้ง 2 ไลน์ไม่มีส่วนเกินสำหรับโอนย้ายข้ามไลน์ หรือกำลังคนสมดุลแล้ว',
      goalSeekTitle: '2. Closed-Form Goal-Seek Solver แยก Line A และ Line B',
      goalSeekDesc: 'คำนวณย้อนกลับหาค่า Efficiency ที่ต้องทำได้, กำลังผลิตสูงสุดโดยไม่เปิด OT และชั่วโมง OT เป้าหมายแยกแต่ละไลน์',
      gsTargetUnits: 'แผนผลิตเป้าหมาย (ตู้/วัน)',
      gsAvailableHeads: 'พนักงานที่มีจริง (คน/กะ)',
      gsBreakEvenEff: 'Break-Even Eff ที่ต้องทำได้',
      gsMaxNoOt: 'ผลิตได้สูงสุด (ไม่เปิด OT)',
      gsRequiredOt: 'OT ที่ต้องเปิด (ชม./กะ)',
      gsTargetTt: 'Target Takt Time',
      gsApplyEffBtn: 'ตั้งค่า Eff เป้าหมายนี้',
      yamazumiTitle: '3. Yamazumi Line-Balancing & Bottleneck Analyzer (วิเคราะห์คอขวดรายสถานี)',
      yamazumiDesc: 'นำข้อมูลสถานีงานจาก STD Manpower RF มาเทียบ Cycle Time กับ Takt Time เพื่อคำนวณ Line Balance Efficiency & Loss %',
      yamazumiLineA: 'RF A-line Yamazumi',
      yamazumiLineB: 'RF B-line Yamazumi',
      yamazumiBalanceEff: 'Line Balance Efficiency',
      yamazumiBalanceLoss: 'Balance Loss (%)',
      yamazumiBottleneck: 'สถานีคอขวด (Bottleneck)',
      yamazumiMinStations: 'จำนวนกลุ่มงานขั้นต่ำทางทฤษฎี',
      yamazumiTaktLine: (tt) => `เส้น Takt Time (${tt}s)`,
      yamazumiRebalanceBtn: 'ปรับสมดุลคอขวดอัตโนมัติ',
      yamazumiResetCtBtn: 'คืนค่า CT สถานี',
      yamazumiAdjustHint: 'ปรับ CT จำลองรายสถานี (วินาที) เพื่อทดสอบการลดคอขวด',
      statusBottleneck: 'คอขวด (>96% TT)',
      statusBalanced: 'สมดุล',
      statusUnderload: 'งานเบา (<78% TT)',
      kaizenTitle: '4. Kaizen ROI & Efficiency Uplift Simulator (จำลองผลตอบแทนการลด CT)',
      kaizenDesc: 'ประเมินจำนวนคนที่ประหยัดได้, ยอดผลิตที่เพิ่มขึ้น และชั่วโมงแรงงานที่ลดลงต่อเดือนจากการทำ Kaizen ลด Cycle Time',
      kaizenCtCutLabel: 'ลด Cycle Time คอขวดลง (%)',
      kaizenLossCutLabel: 'ลด Balance Loss ลง (%)',
      kaizenTargetLine: 'เลือกไลน์เป้าหมาย',
      kaizenSavedHeads: 'ประหยัดกำลังคนได้',
      kaizenExtraUnits: 'เพิ่มกำลังผลิตได้สูงสุด',
      kaizenNewUpph: 'UPPH ใหม่หลังทำ Kaizen',
      kaizenMonthlyHours: 'ชั่วโมงแรงงานที่ประหยัด/เดือน (26 วัน)',
    },
    flowchart: {
      title: 'Flowchart ตรรกะการคำนวณและพยากรณ์กำลังคน (IE & Planning Engineer Logic)',
      subtitle: 'อธิบายลำดับการไหลของข้อมูล สูตรมาตรฐาน IE เงื่อนไขตัดสินใจของ Planning Engineer และแสดงผลลัพธ์จริงแบบเรียลไทม์ คลิกที่แต่ละกล่องเพื่อดูรายละเอียด',
      modeCore: '1. Daily Manpower & Line A/B Logic',
      modeMix: '2. Mix-Model & Weighted CT Logic',
      modeForecast: '3. Linear Regression & Outlook Logic',
      legendInput: 'ข้อมูลตั้งต้น (Input)',
      legendProcess: 'การคำนวณ (IE Process)',
      legendDecision: 'จุดตัดสินใจ (Decision Gate)',
      legendOutput: 'ผลลัพธ์ & แจ้งเตือน (Output)',
      inspectorTitle: 'รายละเอียดตรรกะและค่าคำนวณจริง (Node Trace)',
      inspectorHint: 'คลิกเลือกขั้นตอนใน Flowchart ด้านซ้ายเพื่อดูสูตรและค่าจริง',
      roleLabel: 'บทบาทผู้รับผิดชอบ',
      symbolLabel: 'ประเภทขั้นตอน',
      formulaLabel: 'สมการและตรรกะมาตรฐาน',
      liveTraceLabel: 'ค่าคำนวณจริงจากระบบปัจจุบัน',
      rationaleLabel: 'เหตุผลเชิงวิศวกรรม IE & Planning',
      matrixTitle: 'ตารางอ้างอิงสูตรคำนวณมาตรฐาน IE & Planning Engineer (Formula Matrix)',
      matrixDesc: 'สรุปสมการทั้งหมดที่ใช้ในระบบเทียบระหว่าง Line A, Line B และภาพรวมโรงงาน',
      colStep: 'ลำดับ',
      colRole: 'บทบาท',
      colStage: 'ขั้นตอนการคำนวณ',
      colFormula: 'สูตร / เงื่อนไข',
      colLiveValue: 'ค่าปัจจุบันในระบบ',
      colAction: 'การตัดสินใจเชิงวิศวกรรม',
    },
    overview: {
      bannerBrand: 'Haier',
      bannerTitle: 'Smart IE Planning — Factory Executive Overview',
      bannerSubtitle: 'Plan Smarter · Produce Better · Precision Manpower Intelligence',
      bannerMottoPrimary: 'วางแผนแม่นยำ ใช้ทรัพยากรคุ้มค่า',
      bannerMottoSecondary: 'Plan Accurate, Use Resources Wisely',
      sec1Title: 'Input Information',
      sec1Sub: 'ข้อมูลควบคุมการวางแผนโรงงาน',
      allocationLabel: 'รูปแบบการจัดสรร & สัดส่วนไลน์ผลิต',
      modeProportional: 'Proportional (ตาม UPH)',
      modePriorityA: 'Priority A เต็มกำลัง',
      modeCustom: 'Custom กำหนด % เอง',
      lineASplitLabel: 'สัดส่วน A-Line',
      lineBSplitLabel: 'สัดส่วน B-Line',
      volumeLabel: 'ยอดผลิตเป้าหมายรายวัน (Production Volume)',
      presetsLabel: 'ค่าลัด:',
      paramsHeader: 'Calculation Parameter | พารามิเตอร์มาตรฐาน IE',
      factoryTaktLabel: 'Factory Takt Time',
      upphTargetLabel: 'UPPH (Target)',
      workingTimeLabel: 'เวลาผลิตรวม',
      lineAEffLabel: 'Line A Eff (%)',
      lineBEffLabel: 'Line B Eff (%)',
      spareBufferLabel: 'Spare & Absenteeism Buffer (เผื่อกำลังคน)',
      spareCustomHint: 'กำลังใช้ค่าแยกต่างหากของ Line A / B',
      btnCalculate: 'คำนวณ & ซิงค์แผนโรงงาน',
      btnRecalculated: 'คำนวณและซิงค์เรียบร้อย',
      btnReset: 'รีเซ็ต 6,000',
      sec2Title: 'Result Summary',
      sec2Sub: 'ผลลัพธ์ภาพรวมกำลังคนระดับโรงงาน',
      kpiRequired: 'Required Manpower · กำลังคนที่ต้องใช้',
      kpiRequiredSub: (exact, daily) => `ค่าละเอียด ${exact} คน/กะ · ${daily.toLocaleString()} คน/วัน`,
      kpiAvailable: 'Available Manpower · พนักงานที่มีอยู่',
      kpiAvailableSub: (stdRef, daily) => `อ้างอิง STD RF ${stdRef.toLocaleString()} คน/กะ · ${daily.toLocaleString()} คน/วัน`,
      kpiBalance: 'Balance / Gap · ส่วนต่างกำลังคน',
      kpiBalanceSurplus: 'กำลังคนเกินแผน',
      kpiBalanceShortage: 'ขาดแคลนกำลังคน',
      kpiBalanceBalanced: 'สมดุลพอดีแผน',
      kpiTransferHint: (people) => `โอนย้ายข้ามไลน์ได้ ${people} คน/กะ`,
      kpiUtilization: 'Utilization · อัตราใช้กำลังผลิต',
      kpiUtilizationSub: (plan, cap) => `${plan.toLocaleString()} / ${cap.toLocaleString()} ตู้ max`,
      trendTitle: 'Manpower Trend | แนวโน้มกำลังคน 5 วันข้างหน้า',
      trendRequired: 'Required MP',
      trendAvailable: 'Available MP',
      trendDayPrefix: 'D+',
      mixTitle: 'Line & Model Mix | สัดส่วนการผลิต',
      mixModeLines: 'สัดส่วน A / B',
      mixModeModels: 'Mix-Model W1',
      mixCenterLabel: 'ตู้/วัน',
      mixVolumeShare: 'สัดส่วนยอดผลิต',
      sec3Title: 'Planning Details',
      sec3Sub: 'รายละเอียดแผนกำลังคนระดับโรงงานแยก Line A / Line B แบบแม่นยำ',
      colLine: 'ไลน์ผลิต',
      colTargetUph: 'UPH จริง / มาตรฐาน',
      colEff: 'Eff (%)',
      colUpph: 'UPPH จริง',
      colVolume: 'ยอดผลิต (ตู้)',
      colExactMp: 'คนละเอียด (Exact)',
      colRequiredMp: 'ต้องใช้ (คน/กะ)',
      colAvailableMp: 'มีอยู่ (คน/กะ)',
      colGap: 'ส่วนต่าง',
      colBreakEvenEff: 'Break-Even Eff',
      colStatus: 'สถานะ',
      lineARow: 'A-Line',
      lineBRow: 'B-Line',
      totalRow: 'Total (รวมโรงงาน)',
      statusOk: 'ปกติ (OK)',
      statusWarning: 'เฝ้าระวัง',
      statusShortage: 'ขาดแคลน',
      statusOverload: 'เกินกำลังผลิต',
      alignStdLabel: 'STD Manpower RF (A+B)',
      alignMixW1Label: 'Mix-Model W1 เฉลี่ย',
      alignTransferLabel: 'โอกาสเกลี่ยคนข้ามไลน์',
      alignNoneTransfer: 'ไม่มีส่วนเกินสำหรับโอนย้าย',
      quickGoOptimizer: 'เปิด IE Smart Optimizer',
      quickGoFlowchart: 'ดู Flowchart สูตรคำนวณ',
      quickGoLines: 'ปรับรายละเอียด A / B',
    },
    leaveControl: {
      headerTitle: 'ระบบควบคุมอัตราการลางาน & แนวโน้มกำลังคนตามมาตรฐาน IE',
      headerSub: 'ติดตามสัดส่วนการลา (Sick / Personal / Annual / AWOL) เทียบคนใช้จริงกับเพดานมาตรฐาน IE เพื่อป้องกันการใช้คนเกินมาตรฐานและรักษา UPPH เป้าหมาย',
      syncBufferBtn: 'ซิงค์ค่า Absenteeism % แนะนำเข้า Line A / B',
      syncedConfirm: 'ซิงค์เข้าการตั้งค่า Line A / B แล้ว',
      kpiLeaveRate: 'อัตราการลางานเฉลี่ย (Leave Rate)',
      kpiLeaveSub: (avgPeople, target, ucl) => `เฉลี่ย ${avgPeople} คน/กะ · เป้า ${target}% · UCL ${ucl}%`,
      kpiCompliance: 'การคุมคนไม่เกินมาตรฐาน IE',
      kpiComplianceSub: (overDays, totalDays) => `เกิน STD ${overDays} จาก ${totalDays} วันล่าสุด`,
      kpiExcessImpact: 'ส่วนเกินมาตรฐาน & ต้นทุนส่วนเพิ่ม',
      kpiExcessSub: (hrs, thb) => `สูญเสีย ${hrs} ชม.-แรงงาน · ฿${thb}`,
      kpiUpphImpact: 'UPPH จริงเทียบเกณฑ์มาตรฐาน',
      kpiUpphSub: (actual, target) => `ใช้คนจริง ${actual} vs เป้า ${target} UPPH`,
      kpiBufferRec: 'Absenteeism Buffer ที่เหมาะสม (IE)',
      kpiBufferSub: (lineA, lineB) => `แนะนำ A: ${lineA}% · B: ${lineB}% (90% CI)`,
      chartComplianceTitle: 'แนวโน้มกำลังคนใช้จริง vs เพดานมาตรฐาน IE (Ceiling Control)',
      chartDeployedLabel: 'คนใช้จริง (Deployed)',
      chartPresentLabel: 'คนมาทำงานจริง (Present)',
      chartIeCeilingLabel: 'เพดานมาตรฐาน IE (ห้ามเกิน)',
      chartOverZoneLabel: 'โซนเกินมาตรฐาน',
      chartLeaveSpcTitle: 'แผนภูมิควบคุมอัตราการลางาน (Leave SPC Control Chart)',
      chartLeaveRateLabel: 'อัตราลาจริง (%)',
      chartTargetLineLabel: 'เป้าหมาย (%)',
      chartUclLineLabel: 'เพดานเตือน UCL (%)',
      chartCategoryTitle: 'สัดส่วนสาเหตุการลางานสะสม',
      sickLabel: 'ลาป่วย (Sick)',
      personalLabel: 'ลากิจ (Personal)',
      annualLabel: 'พักร้อน (Annual)',
      awolLabel: 'ขาดงาน (AWOL)',
      matrixTitle: 'ตารางวิเคราะห์การลาและการคุมคนไม่เกินมาตรฐานรายไลน์ (วันล่าสุด)',
      matrixSub: 'เปรียบเทียบคนตามทะเบียน, จำนวนลา, คนมาจริง, คนจัดลงไลน์จริง และเพดาน IE Standard',
      colLine: 'ไลน์ผลิต',
      colRoster: 'ทะเบียน (Roster)',
      colLeaveCount: 'ลา (คน)',
      colLeavePct: 'อัตราลา (%)',
      colPresent: 'มาจริง (Present)',
      colDeployed: 'จัดลงไลน์ (Deployed)',
      colIeCeiling: 'เพดาน IE STD',
      colExcessStd: 'เกิน/ขาด STD',
      colStatus: 'สถานะควบคุม',
      colIeAction: 'ข้อเสนอแนะเชิงวิศวกรรม IE',
      statusOverStd: 'เกินมาตรฐาน IE',
      statusLeaveUcl: 'ลาเกินเพดาน UCL',
      statusUnderStd: 'ต่ำกว่ามาตรฐาน',
      statusCompliant: 'คุมได้ตามมาตรฐาน',
      actionHoldOver: (excess) => `ชะลอจ้างเสริม/ลด OT และเกลี่ยคนออก ${excess} คน/กะ`,
      actionCoverLeave: (gap) => `ขาด ${gap} คน/กะ จากการลา ให้ดึง Spare Pool โดยไม่เกิน STD`,
      actionOptimal: 'จัดสรรกำลังคนพอดีเพดาน IE ไม่มีการใช้คนเกินมาตรฐาน',
      simTitle: 'จำลองเหตุการณ์การลาฉุกเฉิน & ล็อกเพดานไม่ให้เกินมาตรฐาน',
      simSub: 'ทดสอบผลกระทบเมื่ออัตราลาพุ่งสูงขึ้น และคำนวณจุดสมดุลของ Spare Pool โดยไม่ให้ยอดรวมเกิน IE Standard',
      simLeaveALabel: 'จำลองอัตราลา Line A (%)',
      simLeaveBLabel: 'จำลองอัตราลา Line B (%)',
      simReliefPoolLabel: 'กำลังคนสำรอง/ทดแทน (Relief Pool)',
      simEffectivePresent: 'คนมาทำงานจริงหลังหักลา',
      simPlannedDeploy: 'ยอดจัดลงไลน์สุทธิ (Capped)',
      simIeCeiling: 'เพดาน IE Standard ปัจจุบัน',
      simOverStdRisk: 'เตือน: เสี่ยงใช้คนเกินมาตรฐาน IE',
      simSafeCompliant: 'ปลอดภัย: อยู่ในเพดาน IE Standard',
      thresholdsTitle: 'เกณฑ์ควบคุมเชิงวิศวกรรม IE (Control Limits)',
      targetLeaveInput: 'Target Leave (%)',
      uclLeaveInput: 'Max UCL Leave (%)',
      tolerancePeopleInput: 'เกณฑ์ยอมรับเกิน STD (คน)',
      laborCostInput: 'ค่าแรงเฉลี่ย (บาท/ชม.)',
      logFormTitle: 'บันทึกข้อมูลการลางานและคนลงไลน์ประจำวัน',
      logDate: 'วันที่',
      logLineARoster: 'ทะเบียน Line A',
      logLineBRoster: 'ทะเบียน Line B',
      logLineADeployed: 'ลงไลน์จริง A',
      logLineBDeployed: 'ลงไลน์จริง B',
      logIeStdA: 'IE STD A',
      logIeStdB: 'IE STD B',
      logNotes: 'หมายเหตุวิศวกร IE',
      prefillTodayStd: 'ดึงเพดาน IE STD ปัจจุบัน',
      saveEntryBtn: 'บันทึกข้อมูลประจำวัน',
      tableTitle: 'ฐานข้อมูลติดตามอัตราการลางาน & วินัยกำลังคนย้อนหลัง',
      filterAll: 'ทั้งหมด',
      filterOverStd: 'เกินมาตรฐาน',
      filterUclBreach: 'ลาเกิน UCL',
      filterCompliant: 'ตามมาตรฐาน',
      colDate: 'วันที่',
      colLeaveBreakdown: 'ป่วย / กิจ / ร้อน / ขาด',
      colActions: 'จัดการ',
      emptyLog: 'ไม่พบข้อมูลที่ตรงกับเงื่อนไขตัวกรอง',
    },
  },

  zh: {
    brandTitle: 'IE 人力预测系统',
    brandSupportTag: 'Haier · IE 技术支持',
    languageLabel: '语言 / ภาษา / Lang',
    nav: {
      dashboard: { label: '总览与日排程', sub: '每日人力规划看板' },
      overview: { label: '全厂执行总览', sub: '高精度全厂总指标与图表' },
      leaveControl: { label: '请假率与超标管控', sub: '缺勤率与标准人力防超控' },
      outlook: { label: '人力展望汇总', sub: '多周期需求趋势预测' },
      simulation: { label: '排产人力仿真', sub: '计划模拟与比例柱图' },
      innovation: { label: 'IE 智能优化器', sub: '产线平衡 · Goal-Seek · 山积图' },
      flowchart: { label: 'IE 与计划逻辑流程图', sub: '工时与预测算法逻辑图' },
      mixModel: { label: '混线 CT 与周计划', sub: 'Block 1+2 合并 & A线' },
      stdManpower: { label: 'STD 标准人力 RF', sub: 'A线 / B线 标准工位表' },
      lines: { label: '产线效率与分配', sub: '调节效率与产能分配' },
      history: { label: '历史数据与预测', sub: '历史台账与线性预测' },
      standards: { label: 'IE 标准与预警阈值', sub: '工时基准与缺员设置' },
    },
    topBar: {
      section: 'Haier IE 控制中心',
      titles: {
        dashboard: '总览看板与每日人力规划',
        overview: '全厂高精度执行总览 (Factory Executive Overview)',
        leaveControl: '员工请假率追踪与 IE 标准人力防超标管控面板',
        outlook: 'Summary MP Outlook 人力展望汇总',
        simulation: '生产计划与人力比例仿真 (Simulation)',
        innovation: 'IE 智能优化器 · 产线平衡、反推求解与改善收益',
        flowchart: 'IE 与计划工程师人力测算与预测逻辑流程图',
        mixModel: '混线 Cycle Time 与周人力规划 (1W–4W)',
        stdManpower: 'STD Manpower RF A线与B线标准表',
        lines: '产线效率 (Eff) 与产能分配管理',
        history: '历史生产数据库与需求预测',
        standards: 'IE 基准参数与缺员预警设置',
      },
      saving: '正在自动保存...',
      autoSaveOn: '自动保存: 开启',
      lastSaved: '最近',
      manualUnsaved: '手动模式 · 有未保存更改',
      manualSaved: '手动保存模式',
      saveNow: '立即保存计划',
      saveToday: '保存今日计划',
      exportExcel: '导出 Excel',
    },
    sidebar: {
      alertTitle: '触发预警状态',
      shortageAlert: (s, th) => `缺员 ${s.toLocaleString()} 人/班 (超出阈值 ${th} 人)`,
      capAlert: (u) => `产能利用率 ${u}% 超出预警线`,
      currentStandard: '当前 IE 基准',
      targetPlan: '目标产量',
      upphTarget: '目标 UPPH',
      shiftDay: '班次 / 日工时',
      baselineShift: '基准人力 / 班',
      units: '台',
      people: '人',
    },
    common: {
      peoplePerShift: '人/班',
      peoplePerDay: '人/天',
      unitsPerDay: '台/天',
      unitsPerWeek: '台/周',
      unitsPerHour: '台/小时',
      secPerUnit: '秒/台',
      seconds: '秒',
      hours: '小时',
      shift: '班',
      shifts: '班',
      delete: '删除',
      search: '搜索',
      all: '全部',
      today: '今日',
      optimal: '均衡 (Optimal)',
      warning: '偏紧 (Near Limit)',
      shortage: '缺员 (Shortage)',
      overload: '超负荷 (Overload)',
      watermarkText: 'IE Technical Support',
      footerCredit: 'Haier 工业工程 · IE Technical Support 技术支持',
    },
    alerts: {
      nominalTitle: '运行正常 (Nominal Operation)',
      varianceLabel: '人力差额',
      criticalShortage: '预警: 人员缺口超过设定阈值',
      warningCapacity: '提醒: 产线产能接近或超出上限',
      threshold: '预警阈值',
      recommendedPrefix: '改善建议',
      adjustBtn: '调整效率 / 分配产线',
    },
    dashboard: {
      panelTitle: '实时调整每日生产计划与产线效率 (Efficiency)',
      panelDesc: '当生产台数或产线效率变化时，系统自动重算 CT、TT 及最佳所需人力',
      autoSaveOnBtn: '自动保存: 开启',
      manualModeBtn: '手动模式 (模拟)',
      resetBaselineBtn: '恢复 IE 基准 (6,000 台)',
      planLabel: '日生产计划 (台/天)',
      lineAEff: 'Line A 效率 (%)',
      lineBEff: 'Line B 效率 (%)',
      kpiPlanTitle: '生产计划与最大产能',
      kpiMaxCap: '最大产能',
      kpiOptimalTitle: '最佳所需人力 (Optimal Required)',
      kpiTotalShifts: (n) => `共 ${n} 班/天`,
      kpiOnHandTitle: '在岗人力 vs 差额 (Variance)',
      kpiVarianceSub: '差额 (在岗 − 需求)',
      kpiUpphTitle: '工厂 UPPH 与节拍 Takt Time',
      kpiTarget: '目标',
      kpiFactoryTt: '工厂节拍 Takt Time',
      tableTitle: '分产线 IE 标准计算汇总 (Line A · Line B)',
      tableMeta: (sh, th, alloc) => `单班 ${sh} 小时 · 日总 ${th} 小时 · 分配模式: ${alloc}`,
      allocProportional: '按有效 UPH 比例',
      allocPriorityA: '优先排满 Line A',
      allocCustom: (a, b) => `自定义 (${a}% / ${b}%)`,
      manageLinesBtn: '管理产线与效率',
      colLine: '产线',
      colNomUph: '标准 UPH',
      colEff: '效率 (%)',
      colEffUph: '有效 UPH',
      colCt: 'CT (秒)',
      colTt: 'TT (秒)',
      colAlloc: '分配计划 (台)',
      colUtil: '利用率 (%)',
      colReqShift: '需求 (人/班)',
      colReqDay: '日总需求 (人)',
      colOnHand: '在岗 (人/班)',
      colVar: '差额',
      colStatus: '状态',
      totalFactory: '全厂合计 (Total)',
      statusAlertShortage: '缺员预警',
      statusAlertCap: '产能接近上限',
      statusReady: '正常生产',
      trendTitle: '历史人力趋势与未来 7 天需求预测',
      trendDesc: (d, oh) => `基于近 ${d} 天历史数据计算趋势，对比当前在岗人力 (${oh.toLocaleString()} 人/班)`,
      openOutlookBtn: '打开 MP Outlook 汇总',
      openOptimizerBtn: '打开 IE 智能优化器',
      historyDbBtn: '历史数据库',
      exactPrefix: '精确值',
      crossTransferLabel: (ppl, dir, net) =>
        `可跨线调拨 ${ppl} 人/班 (${dir}) · 调拨后净缺口 ${net} 人/班`,
    },
    outlook: {
      title: 'Summary MP Outlook 人力展望汇总看板',
      subtitle: (oh, eff) => `对比 Line A / Line B 未来人力需求与当前在岗 (${oh.toLocaleString()} 人/班) · 效率情景: ${eff}`,
      daysAhead: (d) => `未来 ${d} 天`,
      scenCurrent: '当前效率',
      scen100: '目标 100%',
      scenCons: '保守预留 -5%',
      exportBtn: '导出展望 (.xlsx)',
      kpiAvgReq: (d) => `平均需求人力 (${d} 天)`,
      kpiAvgPlan: '平均日产量',
      kpiPeak: '峰值人力需求 (Peak MP)',
      kpiPeakDate: '峰值日期',
      kpiAvgVar: '平均差额与最大缺口',
      kpiMaxGap: '最大缺口 (Peak Gap)',
      noShortage: '无缺员',
      kpiRiskDays: '缺员风险天数 & 盈亏平衡效率',
      riskDaysUnit: '风险天数',
      breakEvenEffLabel: '不缺员所需平均效率',
      overloadDays: (d) => `超负荷 ${d} 天`,
      chartTitle: '每日需求人力堆叠图 (Line A + Line B) 对比在岗基线',
      chartHint: '悬停柱状图可查看每日产线人力明细与差额',
      legendLineA: 'Line A 需求 (/班)',
      legendLineB: 'Line B 需求 (/班)',
      legendShortage: '超阈值缺员日',
      legendOnHand: (v) => `当前在岗 (${v.toLocaleString()} 人/班)`,
      legendThreshold: (v) => `预警红线 (${v.toLocaleString()} 人/班)`,
      tableTitle: (d) => `每日人力展望明细表 (Daily MP Outlook · ${d} 天)`,
      tableDesc: '展示预测产量、A/B 线需求人数、在岗差额及盈亏平衡效率',
      colDate: '日期',
      colProjPlan: '预测计划 (台)',
      colLineA: 'Line A (/班)',
      colLineB: 'Line B (/班)',
      colTotalReq: '合计需求 (/班)',
      colDailyMp: '日总人力 (2班)',
      colOnHand: '在岗 (/班)',
      colVar: '差额 (/班)',
      colUtil: '利用率 (%)',
      colBreakEven: '平衡效率',
      colStatusAdvice: '状态与建议',
    },
    mixModel: {
      title: '混线 Cycle Time 与周人力规划 (1W–4W)',
      subtitle: '已将 Block 1 与 Block 2 合并为同一套数据，可直接在网页编辑型号名称、CT 与 1W–4W 计划，并同步显示 Line A',
      filterAll: '显示全部 (Line A + Block 1&2)',
      filterLineA: '仅 Line A',
      filterUnified: '仅 Block 1 & 2 (合并)',
      basisDaily: '计划 = 台/天',
      basisWeekly: '计划 = 台/周',
      workdaysLabel: '每周工作天数',
      workdaysOption: (d) => `${d} 天/周`,
      resetBtn: '重置混线默认数据',
      exportBtn: '导出混线表 (.xlsx)',
      summaryTitle: '混线生产日/周最佳人力汇总 (1W – 4W)',
      summaryDesc: (a, b) => `同步计算 Line A (${a} 个型号) 与合并 Block 1 & 2 (${b} 个型号)，对比第 1 周及当前在岗人力增减`,
      colWeek: '周次',
      colLineAPlan: 'Line A 日计划',
      colLineAMp: 'Line A 人/班',
      colBlock12Plan: 'Block 1+2 日计划',
      colCombinedCt: '加权 CT (s)',
      colCtFactor: 'CT 系数',
      colMpShift: 'Block 1+2 人/班',
      colMpDay: 'Block 1+2 人/天',
      colManShifts: '周总人班 (Man-Shifts)',
      colDeltaW1: '较 1W 增减',
      colVsOnHand: (oh) => `对比在岗 (${oh.toLocaleString()}/班)`,
      simTitle: '高 CT 型号增减人力模拟器 (High-CT Headcount Simulator)',
      simDesc: '输入型号 CT 值与新增台数，实时测算第 1 周 (1W) 需要增减多少人力',
      simCt1: 'CT (秒/台)',
      simCt2: '',
      simQty: (u) => `新增产量 (${u})`,
      simAdjust: '建议增减人力',
      simDailyTotal: '每日总增减',
      simNewCt: '新加权 CT',
      lineATitle: 'Line A · 172 UPH (1Door / TM / FUF)',
      unifiedTitle: 'Line B · Block 1 & 2 合并数据表 (Unified Dataset)',
      unifiedBadge: 'Block 1 + Block 2 合并数据集',
      effLabel: '效率 Efficiency (%)',
      effB1Label: 'Block 1 效率 (%)',
      effB2Label: 'Block 2 效率 (%)',
      weightedCtW1: '加权 CT (1W)',
      colModelEditable: '型号 Model (可编辑)',
      colCtSingle: 'CT (秒/台)',
      colCtBlock1: 'CT Block 1 (s)',
      colCtBlock2: 'CT Block 2 (s)',
      colCtTotal12: '合计 CT (B1+B2)',
      colPlanHeader: (u) => `生产计划 (${u})`,
      colMixHeader: '占比 Mix (%)',
      totalPlanRow: '计划合计',
      avgPrefix: '平均',
      avgCtRange: '1W–4W 加权 CT',
      addTitle: '新增型号到混线表',
      addLineGroup: '所属产线',
      addOptLineA: 'Line A',
      addOptUnified: 'Block 1 & 2 (合并)',
      addModelName: '新型号名称',
      addModelPlaceholder: '如 TM 15 / FUF 24',
      addCtA: 'Line A CT (s)',
      addCt1: 'Block 1 CT (s)',
      addCt2: 'Block 2 CT (s)',
      addBtn: '添加型号',
    },
    stdManpower: {
      lineATitle: 'STD Manpower RF A-line',
      lineBTitle: 'STD Manpower RF B-line',
      combinedTitle: 'A + B 两线合计 (Production)',
      shiftSummaryTitle: '标准单班人力汇总 (Shift-A / B)',
      prodLabel: '人 (生产 DL)',
      withSpare: (s) => `含替补 (+${s})`,
      allSpare: (s) => `总替补人力 (+${s})`,
      applyOnHandBtn: '同步为系统在岗人数',
      filterBoth: '同时显示 A & B',
      filterA: 'RF A-line',
      filterB: 'RF B-line',
      filterAllShifts: '全部班次',
      searchPlaceholder: '搜索工位 / 工序...',
      resetBtn: '恢复 STD 默认值',
      exportBtn: '导出 STD Excel',
      noRows: '未找到匹配的工位记录',
      totalProdRow: 'Total RF Production (不含 Spare)',
      totalSpareRow: 'Total Spare (DL)',
      grandTotalRow: 'Grand Total (生产 + 替补 · 双班)',
      addTitle: '新增 STD 标准人力工位',
      addLine: '产线',
      addDetail: '工位/工序名称 (Detail)',
      addDetailPlaceholder: '如 Sub-Assy Line.1 (Shift-A)',
      addShiftLevel: '班次 / 职级',
      addStdVal: '标准人数 (New STD)',
      addBtn: '添加工位',
    },
    lines: {
      allocTitle: 'Line A 与 Line B 产能分配模式',
      allocMeta: (p, h) => `日总计划 ${p.toLocaleString()} 台/天 · 总生产工时 ${h} 小时`,
      modeProp: '按有效 UPH 比例分配',
      modePrioA: '优先排满 Line A',
      modeCustom: '自定义分配比例',
      customSplitLabel: 'Line A / Line B 比例:',
      optimalLabel: '所需人力 (Optimal)',
      effInputLabel: '产线效率 Line Efficiency (%)',
      onHandInputLabel: '实际在岗人力 (On-Hand / 班)',
      effUph: '有效 UPH',
      effCt: '有效 CT',
      ttLabel: '节拍 Takt Time (TT)',
      allocPlan: '分配产量',
      maxCapDay: '日最大产能',
      varShiftDay: '差额 (单班 / 全天)',
      lineUpphLabel: '产线独立目标 UPPH',
      calibrateFactoryBtn: '同步全厂值',
      spareBufferLabel: '替补预留 Spare (%)',
      absenteeismLabel: '缺勤预留 Absent (%)',
      exactReqLabel: '精确小数人力',
      directPlusBuffer: (d, b) => `直属 ${d} + 预留 ${b} 人/班`,
      breakEvenEffLabel: '不缺员平衡效率 (Break-Even)',
      maxCapOnHandLabel: '在岗人数最大日产能',
      otPerShiftLabel: '所需加班 (小时/班)',
      manHoursUnitLabel: '工时 / 台',
      matrixTitle: '效率敏感性分析矩阵 (Sensitivity Matrix)',
      matrixDesc: (p) => `在 ${p.toLocaleString()} 台/天计划下，不同产线效率对应的最优人力与最大产能`,
      colEff: '效率 (%)',
      colLineACt: 'Line A UPH / CT',
      colLineBCt: 'Line B UPH / CT',
      colMaxCap: '最大产能 (台/天)',
      colEffUpph: '有效 UPPH',
      colMpShift: '需求 (人/班)',
      colMpDay: '需求 (人/天)',
      colVsOnHand: (v) => `对比在岗 (${v.toLocaleString()}/班)`,
    },
    history: {
      kpiAvg7d: '未来 7 天平均人力需求',
      kpiPeak: '未来 7 天峰值人力需求',
      kpiRiskDays: '未来 7 天缺员风险天数',
      riskDaysLabel: '风险天数',
      chartTitle: '历史数据与未来 7 天人力趋势线性预测',
      chartDesc: '基于最近 14 天历史记录进行线性回归趋势分析与置信区间测算',
      colFDate: '预测日期',
      colFPlan: '预测产量 (台)',
      colFReq: '预测人力/班',
      colFRange: '置信区间 (Min–Max)',
      colFOnHand: '在岗人力/班',
      colFVar: '预测差额',
      colFRisk: '风险评估',
      riskHigh: '超出缺员阈值风险',
      riskTight: '略偏紧',
      riskOk: '人力充足',
      logTitle: '录入每日实际产出与人力记录',
      logDate: '日期 (Date)',
      logPlan: '生产计划 (台)',
      logActual: '实际产出 (Actual)',
      logNotes: '备注',
      logNotesPlaceholder: '如 Line A 效率调至 95%',
      logBtn: '保存到历史库',
      logSaving: '保存中...',
      dbTitle: (c) => `历史人力与生产记录库 (${c} 条)`,
      searchPlaceholder: '搜索日期 / 备注...',
      filterAll: '全部',
      filterNormal: '正常',
      filterWarn: '偏紧',
      filterShort: '缺员',
      emptyMsg: '暂无匹配的历史记录',
      colDate: '日期',
      colPlan: '计划',
      colActual: '实际',
      colEffAB: '效率 A / B',
      colReqShift: '需求/班',
      colOnHandShift: '在岗/班',
      colShortage: '缺员',
      colUpph: 'UPPH',
      colStatus: '状态',
      colNotes: '备注',
      colAction: '操作',
    },
    standards: {
      autoSaveTitle: '自动保存模式 (Auto-Save & Daily Snapshot Sync)',
      autoSaveDesc: '开启后，修改计划或效率参数将自动持久化并同步更新当日历史快照（关闭可用于临时模拟测算）',
      autoSaveOn: '开启自动保存',
      autoSaveOff: '手动保存',
      paramsTitle: '工厂 IE 基准参数设置 (Factory IE Standards)',
      paramsDesc: '出厂默认标准: 6,000 台/天 · UPPH 0.21 · 10.5 小时/班 · 共 21 小时/天 · Line A 172 UPH · Line B 120 UPH',
      resetAllBtn: '恢复全部工厂默认标准',
      planLabel: '日生产计划 (台/天)',
      upphLabel: '目标 Factory UPPH (台/人·小时)',
      shiftHoursLabel: '单班工作时长 (小时/班)',
      shiftsDayLabel: (h) => `每日班次 (Shifts/Day) — 共 ${h} 小时/天`,
      uphALabel: 'Line A 标准 UPH (台/小时)',
      uphBLabel: 'Line B 标准 UPH (台/小时)',
      alertsTitle: '缺员与产能预警阈值 (Alert Thresholds)',
      alertsDesc: '当单班缺员人数或百分比超过以下阈值时，系统顶部将立即显示预警提示',
      alertPeopleLabel: '单班缺员预警人数 (人/班)',
      alertPeopleHint: (d) => `相当于全天 ${d.toLocaleString()} 人/天`,
      alertPctLabel: '缺员比例预警阈值 (%)',
      alertUtilLabel: '产能高负荷提醒阈值 (%)',
      formulaTitle: '系统内置 IE 标准计算公式',
      formula1Title: '1. 周期时间 (CT) 与节拍时间 (TT)',
      formula2Title: '2. 最佳人力需求计算',
    },
    chart: {
      noData: '暂无趋势图表数据',
      legendHistory: '历史实际需求 (History)',
      legendForecast: '未来 7 天预测 (Forecast)',
      legendOnHand: (v) => `当前在岗人力 (${v.toLocaleString()} 人/班)`,
      legendThreshold: (v) => `缺员预警线 (${v.toLocaleString()} 人/班)`,
    },
    simulation: {
      title: '排产与人力仿真模拟 (Production & Manpower Simulation)',
      subtitle: '实时调节生产计划、产线效率、班次工时与分线比例，以比例柱状图直观展示人力分配结构',
      presetActive: '同步当前计划',
      presetBaseline: 'IE 基准 (6,000)',
      presetSurge15: '增量 +15% (6,900)',
      presetPeak25: '旺季 +25% (7,500)',
      presetEffDrop: '效率下降 -10%',
      applyBtn: '应用模拟方案到系统',
      appliedMsg: '已将模拟计划应用到当前系统',
      resetActiveBtn: '重置为当前计划',
      planLabel: '模拟日产量 (台/天)',
      effALabel: 'Line A 效率 (%)',
      effBLabel: 'Line B 效率 (%)',
      shiftHoursLabel: '单班工时 (小时)',
      shiftsDayLabel: '每日班次',
      allocLabel: '产线分配模式',
      allocProp: '按有效 UPH 比例',
      allocPrioA: '优先排满 Line A',
      allocCustom: '自定义比例',
      customSplitA: 'Line A 占比 (%)',
      kpiSimMp: '模拟所需人力',
      kpiVsActive: (d) => `对比当前计划: ${d} 人/班`,
      kpiVsOnHand: '对比在岗人力 (On-Hand)',
      kpiCoverage: (pct) => `人力满足率 ${pct}%`,
      kpiLineSplit: '产线产量比例 (Line A / B)',
      kpiMpSplit: (a, b) => `人力占比: A ${a}% · B ${b}%`,
      kpiUtil: '产能利用率',
      kpiMaxCap: (cap, ot) => `最大产能 ${cap.toLocaleString()} 台/天 · ${ot}`,
      barShareTitle: '产线产量、人力占比与覆盖率比例条形图 (100% Proportion Bars)',
      barShareDesc: '展示 Line A 与 Line B 的分配比例以及对比在岗人力的盈余/缺口占比',
      shareVolTitle: '生产计划比例 (Production Volume Share %)',
      shareMpTitle: '人力投入比例 (Manpower Share %)',
      shareCoverageTitle: '在岗人力覆盖比例 (On-Hand Coverage %)',
      coverageUsed: '计划占用',
      coverageSurplus: '富余人力',
      coverageShortage: '人力缺口',
      scenarioBarTitle: '不同产量梯度的堆叠人力柱状图 (-20% 至 +20%)',
      scenarioBarDesc: '对比各产量水平下 Line A 与 Line B 所需人力比例、在岗基线与缺员预警线',
      scenarioCurrentTag: '当前模拟',
      legendLineA: 'Line A (人/班)',
      legendLineB: 'Line B (人/班)',
      legendOnHand: (v) => `在岗人力 (${v.toLocaleString()} 人/班)`,
      legendThreshold: (v) => `预警阈值 (${v.toLocaleString()} 人/班)`,
      mixBarTitle: '分型号产量占比 vs CT 加权人力占比柱状图',
      mixBarDesc: '对比各型号的产量占比 (%) 与人力消耗占比 (%)，快速识别高工时消耗型号',
      tabUnifiedB: '合并 Block 1 & 2 (Line B)',
      tabLineA: 'Line A (172 UPH)',
      volShareLabel: '产量占比 (%)',
      mpShareLabel: '人力占比 (%)',
      highCtFlag: '高 CT 占比型号',
      stationBarTitle: '各工段标准人力比例分布图 (STD Station Proportion)',
      stationBarDesc: '基于 STD RF A/B 线工段数据按模拟人力比例自动缩放各工段人数',
    },
    innovation: {
      title: 'IE 智能优化器 · 产线平衡与精益改善工具',
      subtitle: '自动求解 Line A/B 最优分配比例与跨线调拨，支持双线 Goal-Seek 反推、Yamazumi 瓶颈山积图及 Kaizen ROI 测算',
      balancerTitle: '1. 自动产线平衡与跨线人员调拨求解器 (Auto Line-Balancer)',
      balancerDesc: '搜索使全厂缺员最小且双线产能利用率最均衡的 A/B 产量分配比例',
      currentSplitLabel: '当前分配比例',
      optimalSplitLabel: '推荐最优比例 (Optimal Split)',
      applyOptimalBtn: '一键应用最优平衡比例',
      appliedOptimalMsg: '已将最优平衡比例应用到系统',
      shortageSaved: (s) => `减少缺口 ${s} 人/班`,
      utilBalanceGain: (b, a) => `双线负荷差由 ${b}% → ${a}%`,
      transferTitle: '跨线机动调拨机会 (Cross-Line Floating Pool)',
      transferReady: (ppl, from, to, net) => `建议从 ${from} 调拨 ${ppl} 人/班至 ${to}（调拨后净缺口 ${net} 人/班）`,
      transferNone: '当前双线无富余跨线调拨空间，或人员已处于均衡状态',
      goalSeekTitle: '2. Line A 与 Line B 独立目标反推求解器 (Goal-Seek)',
      goalSeekDesc: '根据实际在岗人数与目标产量，精确反推盈亏平衡效率、不加班上限产量及所需 OT 小时',
      gsTargetUnits: '产线目标产量 (台/天)',
      gsAvailableHeads: '在岗人数 (人/班)',
      gsBreakEvenEff: '所需平衡效率 (Break-Even)',
      gsMaxNoOt: '不加班最大产出',
      gsRequiredOt: '所需加班 (小时/班)',
      gsTargetTt: '目标节拍 Takt Time',
      gsApplyEffBtn: '应用该平衡效率',
      yamazumiTitle: '3. Yamazumi 产线平衡与瓶颈工位分析仪 (RF A & B)',
      yamazumiDesc: '基于 STD Manpower 工段对比估算 CT 与节拍 TT，计算产线平衡率 (Balance Efficiency) 与平衡损失',
      yamazumiLineA: 'RF A-line 山积图',
      yamazumiLineB: 'RF B-line 山积图',
      yamazumiBalanceEff: '产线平衡率 (Balance Eff)',
      yamazumiBalanceLoss: '平衡损失 (Balance Loss)',
      yamazumiBottleneck: '瓶颈工位 (Bottleneck)',
      yamazumiMinStations: '理论最少工位组数',
      yamazumiTaktLine: (tt) => `节拍线 Takt (${tt}s)`,
      yamazumiRebalanceBtn: '自动均衡瓶颈工位',
      yamazumiResetCtBtn: '重置工位 CT',
      yamazumiAdjustHint: '调节各工段模拟 CT（秒）以测试瓶颈消除效果',
      statusBottleneck: '瓶颈 (>96% TT)',
      statusBalanced: '均衡',
      statusUnderload: '负荷偏轻 (<78% TT)',
      kaizenTitle: '4. Kaizen 精益改善 ROI 收益模拟器',
      kaizenDesc: '测算缩减瓶颈 CT 或降低平衡损失后可节省的人力、新增产能及月度节约工时',
      kaizenCtCutLabel: '瓶颈 CT 改善幅度 (%)',
      kaizenLossCutLabel: '平衡损失降低 (%)',
      kaizenTargetLine: '选择改善产线',
      kaizenSavedHeads: '可节省人力',
      kaizenExtraUnits: '最高可增产',
      kaizenNewUpph: '改善后新 UPPH',
      kaizenMonthlyHours: '月度节约工时 (26 天)',
    },
    flowchart: {
      title: 'IE 与计划工程师人力测算及预测逻辑流程图 (Logic Flowchart)',
      subtitle: '可视化呈现从主生产计划输入、双线分流、IE 标准工时计算、缺员/超产判定到回归预测的完整工程逻辑；点击节点可查看实时参数追踪',
      modeCore: '1. 日人力与 A/B 线计算逻辑',
      modeMix: '2. 混线加权 CT 与周计划逻辑',
      modeForecast: '3. 线性回归与未来展望逻辑',
      legendInput: '基准输入 (Input)',
      legendProcess: 'IE 计算过程 (Process)',
      legendDecision: '决策判断 (Decision)',
      legendOutput: '输出与预警 (Output)',
      inspectorTitle: '节点逻辑与实时计算追踪 (Node Trace)',
      inspectorHint: '点击左侧流程图中的任意节点，查看公式与当前实时计算值',
      roleLabel: '负责角色',
      symbolLabel: '流程节点类型',
      formulaLabel: '标准公式与条件逻辑',
      liveTraceLabel: '系统当前实时测算值',
      rationaleLabel: 'IE 与计划工程原理说明',
      matrixTitle: 'IE 与计划标准公式全览矩阵 (Formula Reference Matrix)',
      matrixDesc: '对比 Line A、Line B 与全厂汇总的完整计算链路与决策标准',
      colStep: '步骤',
      colRole: '角色',
      colStage: '计算阶段',
      colFormula: '公式 / 判定条件',
      colLiveValue: '当前系统值',
      colAction: '工程决策行动',
    },
    overview: {
      bannerBrand: 'Haier',
      bannerTitle: 'Smart IE Planning — 全厂执行总览',
      bannerSubtitle: 'Plan Smarter · Produce Better · Precision Manpower Intelligence',
      bannerMottoPrimary: '精准规划，高效配置资源',
      bannerMottoSecondary: 'Plan Accurate, Use Resources Wisely',
      sec1Title: 'Input Information',
      sec1Sub: '全厂计划与工时控制参数',
      allocationLabel: '产线分配模式与产量比例',
      modeProportional: '按有效 UPH 比例',
      modePriorityA: 'A 线满负荷优先',
      modeCustom: '自定义 A/B 比例',
      lineASplitLabel: 'A-Line 占比',
      lineBSplitLabel: 'B-Line 占比',
      volumeLabel: '日生产计划目标 (Production Volume)',
      presetsLabel: '快捷计划:',
      paramsHeader: 'Calculation Parameter | 标准 IE 计算参数',
      factoryTaktLabel: '全厂节拍 (Takt)',
      upphTargetLabel: 'UPPH (Target)',
      workingTimeLabel: '日总工时',
      lineAEffLabel: 'Line A 效率 (%)',
      lineBEffLabel: 'Line B 效率 (%)',
      spareBufferLabel: '后备与缺勤冗余系数 (Spare Buffer)',
      spareCustomHint: '当前 A/B 线使用独立冗余设置',
      btnCalculate: '计算并同步全厂计划',
      btnRecalculated: '已重新计算并同步',
      btnReset: '恢复基准 6,000',
      sec2Title: 'Result Summary',
      sec2Sub: '全厂人力核算核心结果',
      kpiRequired: 'Required Manpower · 需求人力',
      kpiRequiredSub: (exact, daily) => `精确 ${exact} 人/班 · ${daily.toLocaleString()} 人/天`,
      kpiAvailable: 'Available Manpower · 现有在岗',
      kpiAvailableSub: (stdRef, daily) => `STD RF 参考 ${stdRef.toLocaleString()} 人/班 · ${daily.toLocaleString()} 人/天`,
      kpiBalance: 'Balance / Gap · 人力余缺',
      kpiBalanceSurplus: '富余人力',
      kpiBalanceShortage: '人力缺口',
      kpiBalanceBalanced: '供需平衡',
      kpiTransferHint: (people) => `可跨线支援 ${people} 人/班`,
      kpiUtilization: 'Utilization · 产能利用率',
      kpiUtilizationSub: (plan, cap) => `${plan.toLocaleString()} / ${cap.toLocaleString()} 台上限`,
      trendTitle: 'Manpower Trend | 未来 5 日人力供需趋势',
      trendRequired: '需求人力 (Required)',
      trendAvailable: '现有人力 (Available)',
      trendDayPrefix: 'D+',
      mixTitle: 'Line & Model Mix | 产线与机型占比',
      mixModeLines: 'A / B 线占比',
      mixModeModels: '混线 W1 占比',
      mixCenterLabel: '台/日',
      mixVolumeShare: '产量占比',
      sec3Title: 'Planning Details',
      sec3Sub: 'Line A / Line B 分线高精度核算明细表',
      colLine: '产线',
      colTargetUph: '实际 / 额定 UPH',
      colEff: '效率 (%)',
      colUpph: '实际 UPPH',
      colVolume: '计划产量 (台)',
      colExactMp: '精确需求 (人)',
      colRequiredMp: '取整需求 (人/班)',
      colAvailableMp: '在岗人数 (人/班)',
      colGap: '余缺',
      colBreakEvenEff: '盈亏平衡效率',
      colStatus: '状态',
      lineARow: 'A-Line',
      lineBRow: 'B-Line',
      totalRow: 'Total (全厂合计)',
      statusOk: '正常 (OK)',
      statusWarning: '关注预警',
      statusShortage: '缺员预警',
      statusOverload: '超负荷',
      alignStdLabel: 'STD 标准人力 RF (A+B)',
      alignMixW1Label: '混线 W1 加权均值',
      alignTransferLabel: '跨线平衡调配潜力',
      alignNoneTransfer: '暂无可跨线调配富余人员',
      quickGoOptimizer: '前往 IE 智能优化器',
      quickGoFlowchart: '查看逻辑流程图',
      quickGoLines: '调整 A / B 线明细',
    },
    leaveControl: {
      headerTitle: '员工请假率与 IE 标准人力防超标专家管控系统',
      headerSub: '全面追踪病假/事假/年假/旷工率，对比实际出勤、实配人数与 IE 标准上限，防止超标准用人并保障 UPPH 达成',
      syncBufferBtn: '同步推荐缺勤冗余 % 至 Line A / B',
      syncedConfirm: '已同步至 Line A / B 参数',
      kpiLeaveRate: '平均员工请假率 (Leave Rate)',
      kpiLeaveSub: (avgPeople, target, ucl) => `日均 ${avgPeople} 人/班 · 目标 ${target}% · 上限 ${ucl}%`,
      kpiCompliance: 'IE 标准人力合规率',
      kpiComplianceSub: (overDays, totalDays) => `最近 ${totalDays} 天内超标 ${overDays} 天`,
      kpiExcessImpact: '超标准冗余工时与成本影响',
      kpiExcessSub: (hrs, thb) => `额外耗费 ${hrs} 工时 · ฿${thb}`,
      kpiUpphImpact: '实配人力 UPPH 与目标对比',
      kpiUpphSub: (actual, target) => `实配 ${actual} vs 目标 ${target} UPPH`,
      kpiBufferRec: 'IE 建议缺勤冗余系数 (90% CI)',
      kpiBufferSub: (lineA, lineB) => `建议 A: ${lineA}% · B: ${lineB}%`,
      chartComplianceTitle: '实际配置人力 vs IE 标准人力上限趋势 (Ceiling Control)',
      chartDeployedLabel: '实际配置 (Deployed)',
      chartPresentLabel: '有效出勤 (Present)',
      chartIeCeilingLabel: 'IE 标准上限 (禁止超标)',
      chartOverZoneLabel: '超标准风险区',
      chartLeaveSpcTitle: '请假率 SPC 统计过程控制图',
      chartLeaveRateLabel: '实际请假率 (%)',
      chartTargetLineLabel: '目标线 (%)',
      chartUclLineLabel: '控制上限 UCL (%)',
      chartCategoryTitle: '累计请假类别占比',
      sickLabel: '病假 (Sick)',
      personalLabel: '事假 (Personal)',
      annualLabel: '年假 (Annual)',
      awolLabel: '旷工 (AWOL)',
      matrixTitle: '分线请假率与防超标核算矩阵 (最新工作日)',
      matrixSub: '对比在册人数、请假人数、实际出勤、实配人数与 IE 标准上限',
      colLine: '产线',
      colRoster: '在册人数',
      colLeaveCount: '请假 (人)',
      colLeavePct: '请假率 (%)',
      colPresent: '实到出勤',
      colDeployed: '实际配置',
      colIeCeiling: 'IE 标准上限',
      colExcessStd: '超/缺标准',
      colStatus: '合规状态',
      colIeAction: 'IE 专家管控建议',
      statusOverStd: '超出 IE 标准',
      statusLeaveUcl: '请假超 UCL',
      statusUnderStd: '低于标准需求',
      statusCompliant: '符合 IE 标准',
      actionHoldOver: (excess) => `暂停外援补位并调出富余 ${excess} 人/班，严控超编`,
      actionCoverLeave: (gap) => `因请假缺口 ${gap} 人/班，建议在标准上限内调用 Spare 补位`,
      actionOptimal: '人力配置严格处于 IE 标准上限内，无超编浪费',
      simTitle: '突发请假冲击与防超标顶限仿真器',
      simSub: '模拟高请假率场景下的实际出勤，并测算不突破 IE 标准上限的最优机动调配方案',
      simLeaveALabel: '模拟 Line A 请假率 (%)',
      simLeaveBLabel: '模拟 Line B 请假率 (%)',
      simReliefPoolLabel: '机动替补池上限 (Relief Pool)',
      simEffectivePresent: '扣减请假后有效出勤',
      simPlannedDeploy: '封顶后净配置人力',
      simIeCeiling: '当前 IE 标准人力上限',
      simOverStdRisk: '警告：存在超标准用人风险',
      simSafeCompliant: '安全：严格控制在 IE 标准以内',
      thresholdsTitle: 'IE 控制阈值设置 (Control Limits)',
      targetLeaveInput: '目标请假率 (%)',
      uclLeaveInput: '警报上限 UCL (%)',
      tolerancePeopleInput: '超标容差 (人/班)',
      laborCostInput: '平均时薪 (THB/hr)',
      logFormTitle: '录入每日员工请假与实配人力数据',
      logDate: '日期',
      logLineARoster: 'A 线在册',
      logLineBRoster: 'B 线在册',
      logLineADeployed: 'A 线实配',
      logLineBDeployed: 'B 线实配',
      logIeStdA: 'IE 标准 A',
      logIeStdB: 'IE 标准 B',
      logNotes: 'IE 工程师备注',
      prefillTodayStd: '填入当前 IE 标准上限',
      saveEntryBtn: '保存当日记录',
      tableTitle: '每日请假率与标准人力合规历史台账',
      filterAll: '全部',
      filterOverStd: '超出标准',
      filterUclBreach: '请假超标',
      filterCompliant: '合规正常',
      colDate: '日期',
      colLeaveBreakdown: '病 / 事 / 年 / 旷',
      colActions: '操作',
      emptyLog: '当前筛选条件下无记录',
    },
  },

  en: {
    brandTitle: 'IE Manpower Planner',
    brandSupportTag: 'Haier · IE Technical Support',
    languageLabel: 'Language / ภาษา / 语言',
    nav: {
      dashboard: { label: 'Dashboard & Planner', sub: 'Daily manpower planning' },
      overview: { label: 'Factory Overview', sub: 'Executive summary & live KPIs' },
      leaveControl: { label: 'Leave & MP Control', sub: 'Leave rate & IE cap compliance' },
      outlook: { label: 'Summary MP Outlook', sub: 'Multi-day manpower outlook' },
      simulation: { label: 'Production Simulation', sub: 'Manpower & proportion charts' },
      innovation: { label: 'IE Smart Optimizer', sub: 'Line Balance · Goal-Seek · Yamazumi' },
      flowchart: { label: 'IE & Planning Logic', sub: 'Calculation & forecast flowchart' },
      mixModel: { label: 'Mix-Model & CT', sub: 'Unified Block 1+2 & Line A' },
      stdManpower: { label: 'STD Manpower RF', sub: 'A-line & B-line standards' },
      lines: { label: 'Line & Efficiency', sub: 'Efficiency & line allocation' },
      history: { label: 'History & Forecast', sub: 'Historical log & regression' },
      standards: { label: 'IE Standards & Alerts', sub: 'IE baselines & thresholds' },
    },
    topBar: {
      section: 'Haier IE Control',
      titles: {
        dashboard: 'Dashboard & Daily Manpower Planner',
        overview: 'Factory Executive Overview · Precision Summary',
        leaveControl: 'Employee Leave Rate & IE Headcount Ceiling Compliance Control',
        outlook: 'Summary MP Outlook Dashboard',
        simulation: 'Production & Manpower Simulation (Proportional Bar Charts)',
        innovation: 'IE Smart Optimizer · Line Balancing, Goal-Seek & Kaizen ROI',
        flowchart: 'IE & Planning Engineer Calculation & Forecast Logic Flowchart',
        mixModel: 'Mix-Model CT & Weekly Manpower Planner',
        stdManpower: 'STD Manpower RF A-line & B-line',
        lines: 'Line Efficiency & Allocation Management',
        history: 'Historical Database & Demand Forecast',
        standards: 'IE Standards & Shortage Thresholds',
      },
      saving: 'Auto-saving...',
      autoSaveOn: 'Auto-Save: ON',
      lastSaved: 'Last',
      manualUnsaved: 'Manual Mode · Unsaved changes',
      manualSaved: 'Manual Save Mode',
      saveNow: 'Save Plan Now',
      saveToday: 'Save Today',
      exportExcel: 'Export Excel',
    },
    sidebar: {
      alertTitle: 'Active Alert',
      shortageAlert: (s, th) => `Shortage ${s.toLocaleString()} /shift (Threshold ${th})`,
      capAlert: (u) => `Utilization ${u}% exceeds limit`,
      currentStandard: 'Active IE Baseline',
      targetPlan: 'Target Plan',
      upphTarget: 'UPPH Target',
      shiftDay: 'Shift / Day',
      baselineShift: 'Baseline / Shift',
      units: 'units',
      people: 'ppl',
    },
    common: {
      peoplePerShift: 'ppl/shift',
      peoplePerDay: 'ppl/day',
      unitsPerDay: 'units/day',
      unitsPerWeek: 'units/week',
      unitsPerHour: 'UPH',
      secPerUnit: 'sec/unit',
      seconds: 'sec',
      hours: 'hrs',
      shift: 'shift',
      shifts: 'shifts',
      delete: 'Delete',
      search: 'Search',
      all: 'All',
      today: 'Today',
      optimal: 'Optimal',
      warning: 'Near Limit',
      shortage: 'Shortage',
      overload: 'Overload',
      watermarkText: 'IE Technical Support',
      footerCredit: 'Haier Industrial Engineering · IE Technical Support',
    },
    alerts: {
      nominalTitle: 'Nominal Operation',
      varianceLabel: 'Variance',
      criticalShortage: 'Alert: Manpower Shortage Exceeds Threshold',
      warningCapacity: 'Warning: Line Capacity Near or Exceeding Limit',
      threshold: 'Threshold',
      recommendedPrefix: 'Recommended Action',
      adjustBtn: 'Adjust Eff / Line Split',
    },
    dashboard: {
      panelTitle: 'Real-Time Daily Production Plan & Efficiency Control',
      panelDesc: 'Automatically recalculates Cycle Time, Takt Time, and optimal headcount as plan volume or line efficiency changes',
      autoSaveOnBtn: 'Auto-Save: ON',
      manualModeBtn: 'Manual (What-If)',
      resetBaselineBtn: 'Reset IE Baseline (6,000)',
      planLabel: 'Production Plan (units/day)',
      lineAEff: 'Line A Eff (%)',
      lineBEff: 'Line B Eff (%)',
      kpiPlanTitle: 'Production Plan & Capacity',
      kpiMaxCap: 'Max Cap',
      kpiOptimalTitle: 'Optimal Required Manpower',
      kpiTotalShifts: (n) => `${n} shifts/day total`,
      kpiOnHandTitle: 'On-Hand vs Variance',
      kpiVarianceSub: 'Variance (On-Hand − Optimal)',
      kpiUpphTitle: 'Factory UPPH & Takt Time',
      kpiTarget: 'Target',
      kpiFactoryTt: 'Factory Takt Time',
      tableTitle: 'IE Standard Calculation by Production Line (Line A · Line B)',
      tableMeta: (sh, th, alloc) => `${sh} hrs/shift · ${th} hrs/day total · Allocation: ${alloc}`,
      allocProportional: 'Proportional to Effective UPH',
      allocPriorityA: 'Fill Line A First',
      allocCustom: (a, b) => `Custom (${a}% / ${b}%)`,
      manageLinesBtn: 'Manage Lines & Eff',
      colLine: 'Line',
      colNomUph: 'Nominal UPH',
      colEff: 'Eff (%)',
      colEffUph: 'Effective UPH',
      colCt: 'CT (sec)',
      colTt: 'TT (sec)',
      colAlloc: 'Allocated Plan',
      colUtil: 'Util (%)',
      colReqShift: 'Required (/Shift)',
      colReqDay: 'Daily Total',
      colOnHand: 'On-Hand (/Shift)',
      colVar: 'Variance',
      colStatus: 'Status',
      totalFactory: 'Factory Total',
      statusAlertShortage: 'Shortage Alert',
      statusAlertCap: 'Capacity Warning',
      statusReady: 'Ready',
      trendTitle: 'Historical Manpower Trend & 7-Day Demand Forecast',
      trendDesc: (d, oh) => `Regression calculated from ${d} days of history vs current On-Hand (${oh.toLocaleString()} /shift)`,
      openOutlookBtn: 'Open Summary MP Outlook',
      openOptimizerBtn: 'Open IE Smart Optimizer',
      historyDbBtn: 'Historical Database',
      exactPrefix: 'Exact',
      crossTransferLabel: (ppl, dir, net) =>
        `Cross-line transfer available: ${ppl} ppl/shift (${dir}) · Net shortage ${net} ppl/shift`,
    },
    outlook: {
      title: 'Summary MP Outlook Dashboard · Multi-Day Manpower Projection',
      subtitle: (oh, eff) => `Line A / Line B demand projection vs On-Hand (${oh.toLocaleString()} /shift) · Efficiency Scenario: ${eff}`,
      daysAhead: (d) => `${d} Days`,
      scenCurrent: 'Current Eff',
      scen100: '100% Target',
      scenCons: 'Conservative -5%',
      exportBtn: 'Export Outlook (.xlsx)',
      kpiAvgReq: (d) => `Avg Required (${d} Days)`,
      kpiAvgPlan: 'Avg Daily Plan',
      kpiPeak: 'Peak MP Requirement',
      kpiPeakDate: 'Peak Date',
      kpiAvgVar: 'Avg Variance & Max Gap',
      kpiMaxGap: 'Peak Shortage Gap',
      noShortage: 'No Shortage',
      kpiRiskDays: 'Shortage Risk Days & Break-Even Eff',
      riskDaysUnit: 'risk days',
      breakEvenEffLabel: 'Break-Even Eff Needed',
      overloadDays: (d) => `${d} overload days`,
      chartTitle: 'Daily Required Manpower (Line A + Line B) vs On-Hand Baseline',
      chartHint: 'Hover over bars to inspect daily line breakdown and headcount variance',
      legendLineA: 'Line A Required (/shift)',
      legendLineB: 'Line B Required (/shift)',
      legendShortage: 'Shortage Threshold Exceeded',
      legendOnHand: (v) => `Current On-Hand (${v.toLocaleString()} /shift)`,
      legendThreshold: (v) => `Alert Limit (${v.toLocaleString()} /shift)`,
      tableTitle: (d) => `Daily MP Outlook Schedule (${d} Days)`,
      tableDesc: 'Projected output plan, Line A/B headcount, variance vs On-Hand, and Break-Even Efficiency',
      colDate: 'Date',
      colProjPlan: 'Projected Plan',
      colLineA: 'Line A (/Shift)',
      colLineB: 'Line B (/Shift)',
      colTotalReq: 'Total Req (/Shift)',
      colDailyMp: 'Daily Total (2 Shifts)',
      colOnHand: 'On-Hand (/Shift)',
      colVar: 'Variance (/Shift)',
      colUtil: 'Util (%)',
      colBreakEven: 'Break-Even Eff',
      colStatusAdvice: 'Status & Action',
    },
    mixModel: {
      title: 'Mix-Model Cycle Time & Weekly Manpower Planner (1W–4W)',
      subtitle: 'Unified Block 1 & Block 2 dataset with inline Model Name, CT, and 1W–4W plan editing alongside Line A',
      filterAll: 'Show All (Line A + Block 1&2)',
      filterLineA: 'Line A Only',
      filterUnified: 'Unified Block 1 & 2 Only',
      basisDaily: 'Plan = Units/Day',
      basisWeekly: 'Plan = Units/Week',
      workdaysLabel: 'Workdays/Week',
      workdaysOption: (d) => `${d} days/wk`,
      resetBtn: 'Reset Mix Defaults',
      exportBtn: 'Export Mix-Model (.xlsx)',
      summaryTitle: 'Optimal Mix-Model Manpower Summary (Daily & Weekly 1W – 4W)',
      summaryDesc: (a, b) => `Computes Line A (${a} Models) & Unified Block 1 & 2 (${b} Models) with headcount adjustments vs 1W and On-Hand`,
      colWeek: 'Week',
      colLineAPlan: 'Line A Plan/Day',
      colLineAMp: 'Line A MP/Shift',
      colBlock12Plan: 'Block 1+2 Plan/Day',
      colCombinedCt: 'Weighted CT (s)',
      colCtFactor: 'CT Factor',
      colMpShift: 'Block 1+2 MP/Shift',
      colMpDay: 'Block 1+2 MP/Day',
      colManShifts: 'Weekly Man-Shifts',
      colDeltaW1: 'Delta vs 1W',
      colVsOnHand: (oh) => `vs On-Hand (${oh.toLocaleString()}/shift)`,
      simTitle: 'High-CT Model Headcount Adjustment Simulator',
      simDesc: 'Simulate adding a High-CT model to Week 1 (1W) to see exact headcount increases per shift and per day',
      simCt1: 'CT (sec/unit)',
      simCt2: '',
      simQty: (u) => `Added Volume (${u})`,
      simAdjust: 'Headcount Adjustment',
      simDailyTotal: 'Daily Delta',
      simNewCt: 'New Mix CT',
      lineATitle: 'Line A · 172 UPH (1Door / TM / FUF)',
      unifiedTitle: 'Line B · Unified Block 1 & 2 Dataset',
      unifiedBadge: 'Unified Block 1 + Block 2',
      effLabel: 'Efficiency (%)',
      effB1Label: 'Block 1 Eff (%)',
      effB2Label: 'Block 2 Eff (%)',
      weightedCtW1: 'Weighted CT (1W)',
      colModelEditable: 'Model (Editable)',
      colCtSingle: 'CT (sec/unit)',
      colCtBlock1: 'CT Block 1 (s)',
      colCtBlock2: 'CT Block 2 (s)',
      colCtTotal12: 'Total CT (B1+B2)',
      colPlanHeader: (u) => `Production Plan (${u})`,
      colMixHeader: 'Mix (%)',
      totalPlanRow: 'Total Plan',
      avgPrefix: 'Avg',
      avgCtRange: 'Weighted CT 1W–4W',
      addTitle: 'Add New Model to Mix-Model Table',
      addLineGroup: 'Target Line',
      addOptLineA: 'Line A',
      addOptUnified: 'Block 1 & 2 (Unified)',
      addModelName: 'New Model Name',
      addModelPlaceholder: 'e.g. TM 15 / FUF 24',
      addCtA: 'Line A CT (s)',
      addCt1: 'Block 1 CT (s)',
      addCt2: 'Block 2 CT (s)',
      addBtn: 'Add Model',
    },
    stdManpower: {
      lineATitle: 'STD Manpower RF A-line',
      lineBTitle: 'STD Manpower RF B-line',
      combinedTitle: 'Combined A + B Production',
      shiftSummaryTitle: 'Standard Manpower per Shift (Shift-A / B)',
      prodLabel: 'ppl (Production)',
      withSpare: (s) => `Incl. Spare (+${s})`,
      allSpare: (s) => `Total Spare (+${s})`,
      applyOnHandBtn: 'Apply as System On-Hand',
      filterBoth: 'Show A & B',
      filterA: 'RF A-line',
      filterB: 'RF B-line',
      filterAllShifts: 'All Shifts',
      searchPlaceholder: 'Search station / process...',
      resetBtn: 'Reset STD Defaults',
      exportBtn: 'Export STD Excel',
      noRows: 'No matching stations found',
      totalProdRow: 'Total RF Production (Excl. Spare)',
      totalSpareRow: 'Total Spare (DL)',
      grandTotalRow: 'Grand Total (Production + Spare · 2 Shifts)',
      addTitle: 'Add Station / Process Row to STD Manpower',
      addLine: 'Line',
      addDetail: 'Detail (Station / Process)',
      addDetailPlaceholder: 'e.g. Sub-Assy Line.1 (Shift-A)',
      addShiftLevel: 'Shift / Level',
      addStdVal: 'New STD (ppl)',
      addBtn: 'Add Row',
    },
    lines: {
      allocTitle: 'Production Allocation Mode (Line A & Line B)',
      allocMeta: (p, h) => `Total Plan ${p.toLocaleString()} units/day · Total Hours ${h} hrs`,
      modeProp: 'Proportional by Effective UPH',
      modePrioA: 'Fill Line A First',
      modeCustom: 'Custom Split Ratio',
      customSplitLabel: 'Line A / Line B Split:',
      optimalLabel: 'Optimal Required',
      effInputLabel: 'Line Efficiency (%)',
      onHandInputLabel: 'Actual On-Hand Manpower (/Shift)',
      effUph: 'Effective UPH',
      effCt: 'Effective CT',
      ttLabel: 'Takt Time (TT)',
      allocPlan: 'Allocated Plan',
      maxCapDay: 'Max Daily Capacity',
      varShiftDay: 'Variance (/Shift / Daily)',
      lineUpphLabel: 'Line-Specific Target UPPH',
      calibrateFactoryBtn: 'Sync Factory',
      spareBufferLabel: 'Spare Buffer (%)',
      absenteeismLabel: 'Absenteeism (%)',
      exactReqLabel: 'Exact Decimal Headcount',
      directPlusBuffer: (d, b) => `Direct ${d} + Buffer ${b} /shift`,
      breakEvenEffLabel: 'Break-Even Eff Needed',
      maxCapOnHandLabel: 'Max Output with On-Hand',
      otPerShiftLabel: 'OT Needed (/Shift)',
      manHoursUnitLabel: 'man-hrs / unit',
      matrixTitle: 'Efficiency Sensitivity Matrix',
      matrixDesc: (p) => `Optimal headcount and max capacity at ${p.toLocaleString()} units/day across efficiency levels`,
      colEff: 'Efficiency (%)',
      colLineACt: 'Line A UPH / CT',
      colLineBCt: 'Line B UPH / CT',
      colMaxCap: 'Max Cap (/Day)',
      colEffUpph: 'Eff. UPPH',
      colMpShift: 'MP / Shift',
      colMpDay: 'MP / Day',
      colVsOnHand: (v) => `vs On-Hand (${v.toLocaleString()}/shift)`,
    },
    history: {
      kpiAvg7d: '7-Day Avg Projected Manpower',
      kpiPeak: '7-Day Peak Demand Date',
      kpiRiskDays: '7-Day Shortage Risk Days',
      riskDaysLabel: 'Risk Days',
      chartTitle: 'Historical Database & 7-Day Demand Regression Forecast',
      chartDesc: 'Linear trend regression on the most recent 14 days with confidence bounds',
      colFDate: 'Forecast Date',
      colFPlan: 'Projected Plan',
      colFReq: 'Required / Shift',
      colFRange: 'Confidence (Min–Max)',
      colFOnHand: 'On-Hand / Shift',
      colFVar: 'Projected Variance',
      colFRisk: 'Risk Assessment',
      riskHigh: 'Shortage Exceeds Threshold',
      riskTight: 'Slightly Tight',
      riskOk: 'Sufficient',
      logTitle: 'Log Daily Production & Manpower Record',
      logDate: 'Date',
      logPlan: 'Production Plan',
      logActual: 'Actual Output',
      logNotes: 'Notes',
      logNotesPlaceholder: 'e.g. Line A tuned to 95%',
      logBtn: 'Save to Database',
      logSaving: 'Saving...',
      dbTitle: (c) => `Historical Manpower & Output Database (${c} records)`,
      searchPlaceholder: 'Search date / notes...',
      filterAll: 'All',
      filterNormal: 'Nominal',
      filterWarn: 'Warning',
      filterShort: 'Shortage',
      emptyMsg: 'No matching historical records found',
      colDate: 'Date',
      colPlan: 'Plan',
      colActual: 'Actual',
      colEffAB: 'Eff A / B',
      colReqShift: 'Req / Shift',
      colOnHandShift: 'On-Hand',
      colShortage: 'Shortage',
      colUpph: 'UPPH',
      colStatus: 'Status',
      colNotes: 'Notes',
      colAction: 'Action',
    },
    standards: {
      autoSaveTitle: 'Auto-Save Mode & Daily Snapshot Sync',
      autoSaveDesc: 'Automatically persists plan, efficiency, and daily history snapshots as you edit (turn off for temporary What-If runs)',
      autoSaveOn: 'Enable Auto-Save',
      autoSaveOff: 'Manual Save',
      paramsTitle: 'Factory IE Standard Parameters',
      paramsDesc: 'Factory defaults: 6,000 units/day · UPPH 0.21 · 10.5 hrs/shift · 21 hrs/day · Line A 172 UPH · Line B 120 UPH',
      resetAllBtn: 'Restore Factory Defaults',
      planLabel: 'Production Plan (units/day)',
      upphLabel: 'Factory UPPH Target (units/man-hr)',
      shiftHoursLabel: 'Shift Hours (hrs/shift)',
      shiftsDayLabel: (h) => `Shifts per Day — ${h} hrs/day total`,
      uphALabel: 'Line A Nominal UPH (units/hr)',
      uphBLabel: 'Line B Nominal UPH (units/hr)',
      alertsTitle: 'Shortage & Capacity Alert Thresholds',
      alertsDesc: 'Triggers alert banner immediately when shortage per shift or percentage exceeds configured limits',
      alertPeopleLabel: 'Shortage Threshold (ppl/shift)',
      alertPeopleHint: (d) => `Equivalent to ${d.toLocaleString()} ppl/day`,
      alertPctLabel: 'Shortage Threshold (%)',
      alertUtilLabel: 'Capacity Warning (%)',
      formulaTitle: 'Standard IE Calculation Formulas',
      formula1Title: '1. Cycle Time (CT) & Takt Time (TT)',
      formula2Title: '2. Optimal Manpower Requirement',
    },
    chart: {
      noData: 'No data available to render trend chart',
      legendHistory: 'Historical Demand',
      legendForecast: '7-Day Forecast',
      legendOnHand: (v) => `Current On-Hand (${v.toLocaleString()} /shift)`,
      legendThreshold: (v) => `Shortage Alert Limit (${v.toLocaleString()} /shift)`,
    },
    simulation: {
      title: 'Production & Manpower Simulation · Proportional Bar Charts',
      subtitle: 'Adjust volume targets, line efficiencies, shift hours, and split ratios to simulate manpower proportions in real time',
      presetActive: 'Active Plan',
      presetBaseline: 'IE Baseline (6,000)',
      presetSurge15: 'Surge +15% (6,900)',
      presetPeak25: 'Peak +25% (7,500)',
      presetEffDrop: 'Eff Drop -10%',
      applyBtn: 'Apply Simulation to Active Plan',
      appliedMsg: 'Simulation applied to active system plan',
      resetActiveBtn: 'Reset to Active',
      planLabel: 'Simulated Plan (units/day)',
      effALabel: 'Line A Efficiency (%)',
      effBLabel: 'Line B Efficiency (%)',
      shiftHoursLabel: 'Hours / Shift',
      shiftsDayLabel: 'Shifts / Day',
      allocLabel: 'Allocation Mode',
      allocProp: 'Proportional UPH',
      allocPrioA: 'Fill Line A First',
      allocCustom: 'Custom Split',
      customSplitA: 'Line A Share (%)',
      kpiSimMp: 'Simulated Required MP',
      kpiVsActive: (d) => `vs Active Plan: ${d} /shift`,
      kpiVsOnHand: 'Variance vs On-Hand',
      kpiCoverage: (pct) => `On-Hand coverage ${pct}%`,
      kpiLineSplit: 'Volume Split (Line A / B)',
      kpiMpSplit: (a, b) => `Manpower Split: A ${a}% · B ${b}%`,
      kpiUtil: 'Capacity Utilization',
      kpiMaxCap: (cap, ot) => `Max ${cap.toLocaleString()} /day · ${ot}`,
      barShareTitle: 'Line Volume, Manpower & On-Hand Coverage Proportion Bars (100%)',
      barShareDesc: 'Visualizes proportional allocation between Line A and Line B alongside On-Hand surplus or shortage gap',
      shareVolTitle: 'Production Volume Share (%)',
      shareMpTitle: 'Manpower Allocation Share (%)',
      shareCoverageTitle: 'On-Hand Headcount Coverage (%)',
      coverageUsed: 'Required Load',
      coverageSurplus: 'Surplus',
      coverageShortage: 'Shortage Gap',
      scenarioBarTitle: 'Stacked Manpower Bar Chart Across Volume Steps (-20% to +20%)',
      scenarioBarDesc: 'Compares Line A and Line B manpower proportions across demand scenarios against On-Hand and Alert lines',
      scenarioCurrentTag: 'Simulated',
      legendLineA: 'Line A (/shift)',
      legendLineB: 'Line B (/shift)',
      legendOnHand: (v) => `On-Hand (${v.toLocaleString()} /shift)`,
      legendThreshold: (v) => `Alert Limit (${v.toLocaleString()} /shift)`,
      mixBarTitle: 'Model Volume Share vs CT-Weighted Manpower Share Bar Chart',
      mixBarDesc: 'Compares unit volume proportion (%) against CT-weighted manpower consumption (%) to spot labor-intensive models',
      tabUnifiedB: 'Unified Block 1 & 2 (Line B)',
      tabLineA: 'Line A (172 UPH)',
      volShareLabel: 'Volume Share (%)',
      mpShareLabel: 'Manpower Share (%)',
      highCtFlag: 'High-CT Intensive',
      stationBarTitle: 'STD Station Manpower Proportion Bar Chart (RF A & B)',
      stationBarDesc: 'Proportional breakdown of station headcount scaled from STD Manpower RF A-line & B-line',
    },
    innovation: {
      title: 'IE Smart Optimizer · Line Balancing, Goal-Seek & Kaizen ROI',
      subtitle: 'Deterministically balances Line A & Line B allocations, computes break-even Goal-Seek targets, analyzes Yamazumi bottlenecks, and quantifies Kaizen ROI',
      balancerTitle: '1. Auto Line-Balancer & Cross-Line Transfer Solver (A ↔ B)',
      balancerDesc: 'Solves the optimal Line A / B split ratio that minimizes total headcount shortage and equalizes line utilization',
      currentSplitLabel: 'Current Split',
      optimalSplitLabel: 'Optimal Recommended Split',
      applyOptimalBtn: 'Apply Optimal Balance',
      appliedOptimalMsg: 'Optimal split applied to active plan',
      shortageSaved: (s) => `Reduces shortage by ${s} ppl/shift`,
      utilBalanceGain: (b, a) => `Utilization spread ${b}% → ${a}%`,
      transferTitle: 'Cross-Line Floating Operator Transfer',
      transferReady: (ppl, from, to, net) => `Transfer ${ppl} ppl/shift from ${from} → ${to} (Net shortage ${net} ppl/shift)`,
      transferNone: 'No cross-line surplus available to transfer, or lines are already balanced',
      goalSeekTitle: '2. Closed-Form Goal-Seek Solver (Line A & Line B)',
      goalSeekDesc: 'Back-solves required Break-Even Efficiency %, max unassisted output without OT, and OT hours/shift separately per line',
      gsTargetUnits: 'Target Plan (units/day)',
      gsAvailableHeads: 'Available On-Hand (/shift)',
      gsBreakEvenEff: 'Break-Even Eff Needed',
      gsMaxNoOt: 'Max Output (No OT)',
      gsRequiredOt: 'OT Required (hrs/shift)',
      gsTargetTt: 'Target Takt Time',
      gsApplyEffBtn: 'Apply Break-Even Eff',
      yamazumiTitle: '3. Yamazumi Line-Balancing & Bottleneck Analyzer (RF A & B)',
      yamazumiDesc: 'Evaluates STD station workload cycle times against line Takt Time to quantify Line Balance Efficiency and Balance Loss %',
      yamazumiLineA: 'RF A-line Yamazumi',
      yamazumiLineB: 'RF B-line Yamazumi',
      yamazumiBalanceEff: 'Line Balance Efficiency',
      yamazumiBalanceLoss: 'Balance Loss (%)',
      yamazumiBottleneck: 'Bottleneck Station',
      yamazumiMinStations: 'Theoretical Min Stations',
      yamazumiTaktLine: (tt) => `Takt Time (${tt}s)`,
      yamazumiRebalanceBtn: 'Auto-Rebalance Bottleneck',
      yamazumiResetCtBtn: 'Reset Station CTs',
      yamazumiAdjustHint: 'Fine-tune simulated station CT (sec) to test bottleneck relief',
      statusBottleneck: 'Bottleneck (>96% TT)',
      statusBalanced: 'Balanced',
      statusUnderload: 'Under-loaded (<78% TT)',
      kaizenTitle: '4. Kaizen ROI & Cycle-Time Reduction Simulator',
      kaizenDesc: 'Quantifies headcount saved, extra daily capacity unlocked, new UPPH, and monthly man-hours saved from Kaizen improvements',
      kaizenCtCutLabel: 'Bottleneck CT Reduction (%)',
      kaizenLossCutLabel: 'Balance Loss Reduction (%)',
      kaizenTargetLine: 'Target Line',
      kaizenSavedHeads: 'Headcount Saved',
      kaizenExtraUnits: 'Capacity Uplift',
      kaizenNewUpph: 'Post-Kaizen UPPH',
      kaizenMonthlyHours: 'Monthly Man-Hours Saved (26d)',
    },
    flowchart: {
      title: 'IE & Planning Engineer Calculation & Forecast Logic Flowchart',
      subtitle: 'Interactive end-to-end engineering diagram explaining master plan split, IE CT/TT/UPPH formulas, decision gates, and regression forecasting with live values',
      modeCore: '1. Daily Manpower & Line A/B Logic',
      modeMix: '2. Mix-Model & Weighted CT Logic',
      modeForecast: '3. Linear Regression & Outlook Logic',
      legendInput: 'Standard Input',
      legendProcess: 'IE Process Step',
      legendDecision: 'Decision Gate',
      legendOutput: 'Output & Alert',
      inspectorTitle: 'Selected Node Formula & Live Trace',
      inspectorHint: 'Click any block or decision diamond in the flowchart to inspect formulas and live values',
      roleLabel: 'Owner / Role',
      symbolLabel: 'Node Type',
      formulaLabel: 'Formula & Condition Logic',
      liveTraceLabel: 'Live System Calculation',
      rationaleLabel: 'IE & Planning Engineering Rationale',
      matrixTitle: 'Standard IE & Planning Formula Matrix',
      matrixDesc: 'Complete end-to-end equation trace across Line A, Line B, and Factory Total',
      colStep: 'Step',
      colRole: 'Owner',
      colStage: 'Calculation Stage',
      colFormula: 'Equation / Condition',
      colLiveValue: 'Live Value',
      colAction: 'Engineering Action',
    },
    overview: {
      bannerBrand: 'Haier',
      bannerTitle: 'Smart IE Planning — Factory Executive Overview',
      bannerSubtitle: 'Plan Smarter · Produce Better · Precision Manpower Intelligence',
      bannerMottoPrimary: 'Plan Accurate, Use Resources Wisely',
      bannerMottoSecondary: 'Haier Industrial Engineering Standard',
      sec1Title: 'Input Information',
      sec1Sub: 'Factory Control & Allocation Inputs',
      allocationLabel: 'Line Allocation Mode & Volume Split',
      modeProportional: 'Proportional (UPH)',
      modePriorityA: 'Priority A Full Cap',
      modeCustom: 'Custom A/B %',
      lineASplitLabel: 'A-Line Share',
      lineBSplitLabel: 'B-Line Share',
      volumeLabel: 'Daily Production Volume',
      presetsLabel: 'Presets:',
      paramsHeader: 'Calculation Parameter | IE Control Inputs',
      factoryTaktLabel: 'Factory Takt Time',
      upphTargetLabel: 'UPPH (Target)',
      workingTimeLabel: 'Working Time',
      lineAEffLabel: 'Line A Eff (%)',
      lineBEffLabel: 'Line B Eff (%)',
      spareBufferLabel: 'Spare & Absenteeism Buffer',
      spareCustomHint: 'Using distinct Line A / B buffer settings',
      btnCalculate: 'Calculate & Sync Plan',
      btnRecalculated: 'Plan Synced',
      btnReset: 'Reset 6,000',
      sec2Title: 'Result Summary',
      sec2Sub: 'Factory-Wide Precision KPIs',
      kpiRequired: 'Required Manpower',
      kpiRequiredSub: (exact, daily) => `Exact ${exact} /shift · ${daily.toLocaleString()} /day`,
      kpiAvailable: 'Available Manpower',
      kpiAvailableSub: (stdRef, daily) => `STD RF Ref ${stdRef.toLocaleString()} /shift · ${daily.toLocaleString()} /day`,
      kpiBalance: 'Balance / Gap',
      kpiBalanceSurplus: 'Surplus Headcount',
      kpiBalanceShortage: 'Headcount Shortage',
      kpiBalanceBalanced: 'Balanced on Target',
      kpiTransferHint: (people) => `Cross-line transferable: ${people} /shift`,
      kpiUtilization: 'Utilization Rate',
      kpiUtilizationSub: (plan, cap) => `${plan.toLocaleString()} / ${cap.toLocaleString()} units cap`,
      trendTitle: 'Manpower Trend | 5-Day Required vs Available',
      trendRequired: 'Required MP',
      trendAvailable: 'Available MP',
      trendDayPrefix: 'D+',
      mixTitle: 'Line & Model Mix | Share Breakdown',
      mixModeLines: 'Line A / B',
      mixModeModels: 'Mix-Model W1',
      mixCenterLabel: 'units/day',
      mixVolumeShare: 'Volume Share',
      sec3Title: 'Planning Details',
      sec3Sub: 'Precision Line-by-Line Factory Breakdown',
      colLine: 'Line',
      colTargetUph: 'Eff / Std UPH',
      colEff: 'Eff (%)',
      colUpph: 'Eff UPPH',
      colVolume: 'Volume (Units)',
      colExactMp: 'Exact MP',
      colRequiredMp: 'Required MP',
      colAvailableMp: 'Available MP',
      colGap: 'Gap',
      colBreakEvenEff: 'Break-Even Eff',
      colStatus: 'Status',
      lineARow: 'A-Line',
      lineBRow: 'B-Line',
      totalRow: 'Total Factory',
      statusOk: 'OK',
      statusWarning: 'Warning',
      statusShortage: 'Shortage',
      statusOverload: 'Overload',
      alignStdLabel: 'STD Manpower RF (A+B)',
      alignMixW1Label: 'Mix-Model W1 Avg',
      alignTransferLabel: 'Cross-Line Transfer',
      alignNoneTransfer: 'No surplus available for transfer',
      quickGoOptimizer: 'Open IE Smart Optimizer',
      quickGoFlowchart: 'Inspect Logic Flowchart',
      quickGoLines: 'Manage Line A / B',
    },
    leaveControl: {
      headerTitle: 'Employee Leave Rate & IE Standard Headcount Ceiling Control',
      headerSub: 'Monitors Sick, Personal, Annual & AWOL shrinkage alongside deployed headcount vs IE Standard ceiling to eliminate over-staffing and protect UPPH',
      syncBufferBtn: 'Sync Recommended Absent % to Line A / B',
      syncedConfirm: 'Synced to Line A / B Config',
      kpiLeaveRate: 'Avg Employee Leave Rate',
      kpiLeaveSub: (avgPeople, target, ucl) => `Avg ${avgPeople} ppl/shift · Target ${target}% · UCL ${ucl}%`,
      kpiCompliance: 'IE Standard Compliance',
      kpiComplianceSub: (overDays, totalDays) => `${overDays} over-standard out of ${totalDays} days`,
      kpiExcessImpact: 'Over-Standard Excess Cost',
      kpiExcessSub: (hrs, thb) => `${hrs} excess man-hrs · ฿${thb}`,
      kpiUpphImpact: 'Deployed UPPH vs Standard',
      kpiUpphSub: (actual, target) => `Deployed ${actual} vs Target ${target} UPPH`,
      kpiBufferRec: 'IE Optimal Absent Buffer (90% CI)',
      kpiBufferSub: (lineA, lineB) => `Rec A: ${lineA}% · B: ${lineB}%`,
      chartComplianceTitle: 'Deployed Manpower vs IE Standard Ceiling Trend',
      chartDeployedLabel: 'Actual Deployed',
      chartPresentLabel: 'Effective Present',
      chartIeCeilingLabel: 'IE Standard Ceiling (Cap)',
      chartOverZoneLabel: 'Over-Standard Zone',
      chartLeaveSpcTitle: 'Employee Leave Rate SPC Control Chart',
      chartLeaveRateLabel: 'Actual Leave %',
      chartTargetLineLabel: 'Target %',
      chartUclLineLabel: 'UCL Alert %',
      chartCategoryTitle: 'Cumulative Leave Mix Breakdown',
      sickLabel: 'Sick Leave',
      personalLabel: 'Personal Leave',
      annualLabel: 'Annual Leave',
      awolLabel: 'AWOL / Unplanned',
      matrixTitle: 'Line-by-Line Leave & Over-Standard Control Matrix (Latest Day)',
      matrixSub: 'Compares Roster, Leave shrinkage, Present headcount, Actual Deployed vs IE Standard Cap',
      colLine: 'Line',
      colRoster: 'Roster',
      colLeaveCount: 'Leave (Ppl)',
      colLeavePct: 'Leave %',
      colPresent: 'Present',
      colDeployed: 'Deployed',
      colIeCeiling: 'IE STD Cap',
      colExcessStd: 'vs STD',
      colStatus: 'Control Status',
      colIeAction: 'IE Engineering Action',
      statusOverStd: 'Over IE Standard',
      statusLeaveUcl: 'Leave > UCL',
      statusUnderStd: 'Below Standard',
      statusCompliant: 'Within IE Standard',
      actionHoldOver: (excess) => `Freeze temp fill & reallocate ${excess} ppl/shift out`,
      actionCoverLeave: (gap) => `Cover ${gap} ppl/shift leave gap via Spare Pool under STD cap`,
      actionOptimal: 'Headcount strictly within IE Standard ceiling — zero excess',
      simTitle: 'Leave Spike & Zero-Excess Cap Simulator',
      simSub: 'Stress-test leave rate spikes and enforce Spare Pool allocation capped strictly below IE Standard',
      simLeaveALabel: 'Simulated Line A Leave (%)',
      simLeaveBLabel: 'Simulated Line B Leave (%)',
      simReliefPoolLabel: 'Relief / Spare Pool Cap (Ppl)',
      simEffectivePresent: 'Effective Present After Leave',
      simPlannedDeploy: 'Capped Net Deployment',
      simIeCeiling: 'Active IE Standard Ceiling',
      simOverStdRisk: 'Alert: Risk of Exceeding IE Standard',
      simSafeCompliant: 'Compliant: Within IE Standard Cap',
      thresholdsTitle: 'IE Control Limits & Cost Basis',
      targetLeaveInput: 'Target Leave (%)',
      uclLeaveInput: 'Max UCL Leave (%)',
      tolerancePeopleInput: 'Over-Std Tolerance (Ppl)',
      laborCostInput: 'Labor Cost (THB/hr)',
      logFormTitle: 'Log Daily Leave & Headcount Deployment',
      logDate: 'Date',
      logLineARoster: 'Line A Roster',
      logLineBRoster: 'Line B Roster',
      logLineADeployed: 'Deployed A',
      logLineBDeployed: 'Deployed B',
      logIeStdA: 'IE STD A',
      logIeStdB: 'IE STD B',
      logNotes: 'IE Engineer Notes',
      prefillTodayStd: 'Prefill Active IE STD',
      saveEntryBtn: 'Save Daily Log',
      tableTitle: 'Daily Leave Rate & Manpower Compliance Ledger',
      filterAll: 'All',
      filterOverStd: 'Over-Standard',
      filterUclBreach: 'Leave > UCL',
      filterCompliant: 'Compliant',
      colDate: 'Date',
      colLeaveBreakdown: 'Sick / Pers / Ann / AWOL',
      colActions: 'Actions',
      emptyLog: 'No records match the selected filter',
    },
  },
};
