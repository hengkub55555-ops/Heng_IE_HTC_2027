import React, { useMemo, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  FactoryCalculationResult,
  ForecastPoint,
  HistoricalRecord,
  IEConfig,
  MixModelData,
  MixWeekCombinedResult,
} from '../types/manpower';

interface LogicFlowchartViewProps {
  config: IEConfig;
  result: FactoryCalculationResult;
  mixData: MixModelData;
  mixResults: MixWeekCombinedResult[];
  history: HistoricalRecord[];
  forecast: ForecastPoint[];
}

type FlowMode = 'core' | 'mix' | 'forecast';
type NodeKind = 'input' | 'process' | 'decision' | 'output';

interface FlowNodeDetail {
  id: string;
  mode: FlowMode;
  kind: NodeKind;
  step: string;
  role: string;
  title: string;
  formula: string;
  liveTrace: string;
  rationale: string;
}

export const LogicFlowchartView: React.FC<LogicFlowchartViewProps> = ({
  config,
  result,
  mixData,
  mixResults,
  history,
  forecast,
}) => {
  const { lang, t } = useLanguage();
  const [flowMode, setFlowMode] = useState<FlowMode>('core');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('input_master');

  const w1 = mixResults[0];
  const w4 = mixResults[mixResults.length - 1] ?? w1;
  const recent14 = history.slice(-14);
  const f1 = forecast[0];
  const f7 = forecast[forecast.length - 1] ?? f1;

  const nodesMap = useMemo<Record<string, FlowNodeDetail>>(() => {
    const tr = (thText: string, zhText: string, enText: string) =>
      lang === 'th' ? thText : lang === 'zh' ? zhText : enText;

    const maxOt = Math.max(
      result.lineA.otHoursPerShiftNeeded,
      result.lineB.otHoursPerShiftNeeded
    );

    const list: FlowNodeDetail[] = [
      // CORE FLOW NODES
      {
        id: 'input_master',
        mode: 'core',
        kind: 'input',
        step: '01',
        role: tr('Planning Engineer + IE Standard', '计划工程师 + IE 标准', 'Planning Engineer + IE Standard'),
        title: tr(
          'รับค่า Production Plan และพารามิเตอร์มาตรฐานโรงงาน',
          '输入主生产计划与工厂 IE 基准参数',
          'Master Production Plan & IE Standard Inputs'
        ),
        formula:
          'Total Hours = Shift Hours × Shifts/Day\nFactory TT = (Total Hours × 3600) / Production Plan\nBaseline 100% = CEIL(Plan / (UPPH_Target × Total Hours))',
        liveTrace: `Plan = ${config.productionPlan.toLocaleString()} | Hours = ${config.shiftHours}h × ${config.shiftsPerDay} = ${result.totalProductionHours}h | TT = ${result.factoryTaktTimeSec.toFixed(2)}s | Base = ${result.baselineRequiredPerShift.toLocaleString()} /shift`,
        rationale: tr(
          'ฝ่าย Planning กำหนดยอดผลิตและชั่วโมงทำงานต่อวัน ส่วนฝ่าย IE กำหนดความเร็วมาตรฐาน (Nominal UPH), เป้าหมาย UPPH และจำนวนคนตั้งต้น (On-Hand) เพื่อเป็นจุดตั้งต้นเดียวกัน',
          '计划工程师设定日目标产量与班次工时，IE 工程师提供标准 UPH、目标 UPPH 与在岗基线人数，确保后续测算口径统一。',
          'Planning sets the daily volume and shift schedule while IE anchors Nominal UPH, target UPPH, and baseline On-Hand headcount as the single source of truth.'
        ),
      },
      {
        id: 'gate_alloc',
        mode: 'core',
        kind: 'decision',
        step: '02',
        role: tr('Planning Engineer (Line Split Gate)', '计划工程师 (产线分配决策)', 'Planning Engineer (Split Gate)'),
        title: tr(
          'เลือกรูปแบบจัดสรรยอดผลิตเข้า Line A และ Line B',
          '选择 Line A 与 Line B 产量分配模式',
          'Line A / Line B Volume Allocation Decision Gate'
        ),
        formula:
          'Proportional: SplitA = EffUPH_A / (EffUPH_A + EffUPH_B)\nPriority A: PlanA = min(Plan, CapA); PlanB = Plan - PlanA\nCustom: PlanA = Plan × RatioA%; PlanB = Plan - PlanA',
        liveTrace: `Mode = ${config.allocationMode} → Line A = ${result.lineA.allocatedPlan.toLocaleString()} (${((result.lineA.allocatedPlan / Math.max(1, config.productionPlan)) * 100).toFixed(1)}%) · Line B = ${result.lineB.allocatedPlan.toLocaleString()}`,
        rationale: tr(
          'ป้องกันการแบ่งยอดที่ไม่สมดุล: โหมด Proportional แบ่งตามกำลังผลิตจริง (Eff UPH) ของแต่ละไลน์, Priority A ใช้เติม Line A ให้เต็มก่อน และ Custom สำหรับวางแผนเฉพาะกิจ',
          '防止双线负荷失衡：按比例模式依据实时有效 UPH 分单；优先 A 线模式先排满高速线；自定义模式满足特殊排产比例需求。',
          'Prevents uneven line loading: Proportional splits by real Effective UPH, Priority A fills Line A first, and Custom enables manual scenario splits.'
        ),
      },
      {
        id: 'proc_lineA_cap',
        mode: 'core',
        kind: 'process',
        step: '03A',
        role: tr('IE Engineer (Line A Speed & Takt)', 'IE 工程师 (Line A 节拍测算)', 'IE Engineer (Line A Capacity)'),
        title: tr(
          'คำนวณ Effective UPH, CT, TT และ Utilization ของ Line A',
          '测算 Line A 有效 UPH、CT、节拍 TT 及利用率',
          'Line A Effective Speed, Cycle Time, Takt & Utilization'
        ),
        formula:
          'Eff_UPH = Nominal_UPH × (Eff_A / 100)\nCT_A = 3600 / Eff_UPH   |   TT_A = (Total_Hours × 3600) / PlanA\nMax_Cap_A = Eff_UPH × Total_Hours   |   Util% = (PlanA / Max_Cap_A) × 100',
        liveTrace: `Eff UPH = ${result.lineA.effectiveUph.toFixed(1)} | CT = ${result.lineA.effectiveCycleTimeSec.toFixed(2)}s | TT = ${result.lineA.taktTimeSec.toFixed(2)}s | MaxCap = ${result.lineA.maxDailyCapacity.toLocaleString()} | Util = ${result.lineA.utilizationPercent.toFixed(1)}%`,
        rationale: tr(
          'เปรียบเทียบ Takt Time ที่ลูกค้า/แผนต้องการ กับ Cycle Time ที่ไลน์ทำได้จริง หาก TT < CT แปลว่า Line A ผลิตไม่ทันในเวลาปกติ ต้องเปิด OT หรือลดสัดส่วน',
          '对比目标节拍 TT 与产线实际节拍 CT：当 TT < CT（即利用率 > 100%）时，说明常规工时无法完成，必须增加 OT 或调整分线比例。',
          'Compares required Takt Time against actual Line A Cycle Time. Whenever TT < CT (Utilization > 100%), normal hours cannot cover the plan.'
        ),
      },
      {
        id: 'proc_lineB_cap',
        mode: 'core',
        kind: 'process',
        step: '03B',
        role: tr('IE Engineer (Line B Speed & Takt)', 'IE 工程师 (Line B 节拍测算)', 'IE Engineer (Line B Capacity)'),
        title: tr(
          'คำนวณ Effective UPH, CT, TT และ Utilization ของ Line B',
          '测算 Line B 有效 UPH、CT、节拍 TT 及利用率',
          'Line B Effective Speed, Cycle Time, Takt & Utilization'
        ),
        formula:
          'Eff_UPH = Nominal_UPH × (Eff_B / 100)\nCT_B = 3600 / Eff_UPH   |   TT_B = (Total_Hours × 3600) / PlanB\nMax_Cap_B = Eff_UPH × Total_Hours   |   Util% = (PlanB / Max_Cap_B) × 100',
        liveTrace: `Eff UPH = ${result.lineB.effectiveUph.toFixed(1)} | CT = ${result.lineB.effectiveCycleTimeSec.toFixed(2)}s | TT = ${result.lineB.taktTimeSec.toFixed(2)}s | MaxCap = ${result.lineB.maxDailyCapacity.toLocaleString()} | Util = ${result.lineB.utilizationPercent.toFixed(1)}%`,
        rationale: tr(
          'แยกคำนวณ Line B อิสระจาก Line A เพราะ Nominal UPH ต่างกัน (120 vs 172 UPH) และมักรับงาน Mix-Model ที่มี CT สูงกว่า',
          '将 Line B 与 A 线完全独立测算，因两条线标准产能不同（120 vs 172 UPH），且 B 线常承担更多高 CT 混线机型。',
          'Evaluates Line B independently from Line A because nominal line speeds (120 vs 172 UPH) and mix-model workloads differ.'
        ),
      },
      {
        id: 'proc_lineA_mp',
        mode: 'core',
        kind: 'process',
        step: '04A',
        role: tr('IE Manpower Specialist (Line A)', 'IE 人力专员 (Line A 精准人数)', 'IE Manpower Specialist (Line A)'),
        title: tr(
          'คำนวณกำลังคน Line A แบบแม่นยำ (Direct + Buffer + Break-Even)',
          '精准测算 Line A 人力（直属 + 替补缺勤缓冲 + 平衡效率）',
          'Line A Exact Headcount, Buffer & Break-Even Eff'
        ),
        formula:
          'Eff_UPPH_A = LineA_Target_UPPH × (Eff_A / 100)\nExact_MP = (PlanA / (Eff_UPPH_A × Total_Hours)) × (1 + (Spare% + Absent%)/100)\nReq_Shift = CEIL(Exact_MP)   |   BreakEven_Eff% = (PlanA × Buf × 100) / (OnHand × UPPH × Hrs)',
        liveTrace: `Exact = ${result.lineA.exactRequiredPerShift.toFixed(2)} → ${result.lineA.requiredPerShift} /shift (Direct ${result.lineA.directRequiredPerShift} + Buf ${result.lineA.spareBufferPeoplePerShift}) | Var = ${result.lineA.variancePerShift >= 0 ? '+' : ''}${result.lineA.variancePerShift} | Break-Even = ${result.lineA.breakEvenEffPercent.toFixed(2)}%`,
        rationale: tr(
          'เก็บทั้งค่าทศนิยมจริง (Exact) และค่าปัดขึ้น (CEIL) เพื่อไม่ให้ปัดเศษหลอกตา พร้อมรวมเผื่อ Spare/Absenteeism และหาค่า Break-Even Eff% ที่พนักงานที่มีอยู่จะทำทันเป้า',
          '同时保留精确小数与向上取整人数，叠加替补与缺勤缓冲比例，并反推当前在岗人数刚好满足产量所需的平衡效率 (Break-Even Eff)。',
          'Tracks both unrounded fractional load and ceiling headcount, incorporates spare/absenteeism buffers, and solves the exact Break-Even Efficiency for On-Hand staff.'
        ),
      },
      {
        id: 'proc_lineB_mp',
        mode: 'core',
        kind: 'process',
        step: '04B',
        role: tr('IE Manpower Specialist (Line B)', 'IE 人力专员 (Line B 精准人数)', 'IE Manpower Specialist (Line B)'),
        title: tr(
          'คำนวณกำลังคน Line B แบบแม่นยำ (Direct + Buffer + Break-Even)',
          '精准测算 Line B 人力（直属 + 替补缺勤缓冲 + 平衡效率）',
          'Line B Exact Headcount, Buffer & Break-Even Eff'
        ),
        formula:
          'Eff_UPPH_B = LineB_Target_UPPH × (Eff_B / 100)\nExact_MP = (PlanB / (Eff_UPPH_B × Total_Hours)) × (1 + (Spare% + Absent%)/100)\nReq_Shift = CEIL(Exact_MP)   |   BreakEven_Eff% = (PlanB × Buf × 100) / (OnHand × UPPH × Hrs)',
        liveTrace: `Exact = ${result.lineB.exactRequiredPerShift.toFixed(2)} → ${result.lineB.requiredPerShift} /shift (Direct ${result.lineB.directRequiredPerShift} + Buf ${result.lineB.spareBufferPeoplePerShift}) | Var = ${result.lineB.variancePerShift >= 0 ? '+' : ''}${result.lineB.variancePerShift} | Break-Even = ${result.lineB.breakEvenEffPercent.toFixed(2)}%`,
        rationale: tr(
          'คำนวณ Line B แยกขาดจาก Line A เพื่อให้เห็นทันทีว่าจุดขาดแคลนหรือเกินกำลังเกิดที่ไลน์ใด และสามารถตั้ง UPPH เฉพาะไลน์ B ได้',
          '独立计算 Line B 需求，精准定位缺口究竟发生在哪条产线，并支持针对 B 线设置独立 UPPH 基准。',
          'Keeps Line B headcount math isolated so supervisors immediately pinpoint which line has a deficit and tune Line B UPPH independently.'
        ),
      },
      {
        id: 'gate_shortage',
        mode: 'core',
        kind: 'decision',
        step: '05',
        role: tr('IE & Planning Control Gate', 'IE 与计划异常判定关口', 'IE & Planning Control Gate'),
        title: tr(
          'ตรวจสอบเกณฑ์ขาดแคลนคน (Shortage) และขีดจำกัดเครื่องจักร/เวลา',
          '判定人员缺口与产能/工时预警阈值',
          'Shortage Threshold & Capacity Overload Gate'
        ),
        formula:
          'Shortage_Alert = (Shortage > Threshold_People) OR (Shortage% > Threshold%)\nCapacity_Alert = (PlanA > MaxCapA) OR (PlanB > MaxCapB) OR (Util% >= Warning%)',
        liveTrace: `Shortage = ${result.totalShortagePerShift} /shift (Limit ${config.shortageThresholdPeople} or ${config.shortageThresholdPercent}%) | Util = ${result.overallUtilizationPercent.toFixed(1)}% (Limit ${config.capacityWarningPercent}%)`,
        rationale: tr(
          'หากตัวเลขอยู่ในเกณฑ์ปกติระบบจะพร้อมผลิต แต่หากเกินเกณฑ์จะเข้าสู่กิ่ง Mitigation เพื่อคำนวณการโอนย้ายคนข้ามไลน์และชั่วโมง OT ทันที',
          '未触发阈值时直接进入正常排产；一旦缺口或负荷突破红线，立即触发左侧应急对策分支（跨线调拨或加班 OT 核算）。',
          'If within thresholds, lines release to daily execution; breaches route to mitigation logic for cross-line balancing or overtime planning.'
        ),
      },
      {
        id: 'out_action',
        mode: 'core',
        kind: 'output',
        step: '06A',
        role: tr('Planning + Line Supervisor Action', '计划与产线主管调度对策', 'Mitigation & Rebalancing Action'),
        title: tr(
          'คำนวณการโอนย้ายข้ามไลน์ (A ↔ B), เปิด OT และปรับสมดุลใน Optimizer',
          '计算跨线人员调拨 (A ↔ B)、OT 加班时数及平衡优化建议',
          'Cross-Line Transfer, OT Hours & Optimizer Action'
        ),
        formula:
          'Transfer = min(Surplus_Line_X, Shortage_Line_Y)\nOT_Hrs/Shift = max((Plan - MaxCap)/(EffUPH_Line×Shifts), (Plan - CapOnHand)/(OnHand×EffUPPH×Shifts))',
        liveTrace: `Transferable = ${result.crossLineTransferablePeople} /shift (${result.crossLineTransferDirection}) · Max OT = ${maxOt.toFixed(2)} hrs/shift · Net Gap = ${result.netShortageAfterTransferPerShift} /shift`,
        rationale: tr(
          'ช่วยหัวหน้าไลน์ตัดสินใจก่อนรับคนเพิ่ม: ตรวจก่อนว่ามีคนเหลือจากอีกไลน์โอนมาช่วยได้หรือไม่ และต้องเปิด OT กี่ชั่วโมง/กะเพื่อให้ยอดออกครบ',
          '先挖潜再增补：优先检查另一条线是否有富余人力可跨线调拨，再精确核算补齐缺口所需的最低 OT 小时数。',
          'Prioritizes internal cross-line operator transfer before external hiring, and calculates exact OT hours per shift to protect delivery.'
        ),
      },
      {
        id: 'out_summary',
        mode: 'core',
        kind: 'output',
        step: '06B',
        role: tr('Management & Database Sync', '管理层看板与数据库同步', 'Executive Dispatch & History Sync'),
        title: tr(
          'สรุปผลขึ้น Dashboard, บันทึก Snapshot รายวัน และ Export Excel',
          '输出总览看板、同步每日历史快照并导出 Excel 报表',
          'Dashboard Summary, Snapshot Sync & Excel Report'
        ),
        formula:
          'Total_Req_Shift = Req_A + Req_B   |   Total_Daily = Total_Req_Shift × Shifts/Day\nEffective_Factory_UPPH = Production_Plan / Total_Required_ManHours',
        liveTrace: `Total = ${result.totalRequiredPerShift.toLocaleString()} /shift (${result.totalRequiredDailyTotal.toLocaleString()} /day) · Factory UPPH = ${result.effectiveFactoryUpph.toFixed(3)} · Status = ${result.isShortageAlert ? 'SHORTAGE' : result.isCapacityAlert ? 'WARNING' : 'OPTIMAL'}`,
        rationale: tr(
          'รวมผลลัพธ์จากทั้ง 2 ไลน์เป็นรายงานเดียว พร้อมบันทึก Snapshot ลงฐานข้อมูลอัตโนมัติ (Auto-Save) เพื่อใช้พยากรณ์แนวโน้มในรอบถัดไป',
          '汇总双线结果用于管理汇报与 Excel 归档，并自动将当日快照写入历史库，形成预测闭环。',
          'Consolidates both lines into unified KPIs, auto-persists daily history snapshots, and feeds future regression forecasting.'
        ),
      },

      // MIX-MODEL FLOW NODES
      {
        id: 'mix_input',
        mode: 'mix',
        kind: 'input',
        step: 'M1',
        role: tr('Planning Engineer (Weekly Mix)', '计划工程师 (周混线计划)', 'Planning Engineer (Weekly Mix)'),
        title: tr(
          'รวบรวม Model Mix (1W–4W) และ Cycle Time รายรุ่น (Block 1+2 & Line A)',
          '录入 1W–4W 混线型号产量计划与单台 CT（Block 1+2 与 Line A）',
          'Collect 1W–4W Model Plan & Model Cycle Times'
        ),
        formula:
          'Plan_Daily = (Basis == "daily") ? ΣQty_i : ΣQty_i / Workdays_Per_Week\nBaseline_Mix_CT = 209.67 sec/unit (Standard Unified Reference)',
        liveTrace: `Basis = ${mixData.planBasis} (${mixData.workingDaysPerWeek}d/wk) · W1 Plan = ${w1?.totalPlanDaily.toLocaleString() ?? 0}/day (${w1?.totalPlanWeekly.toLocaleString() ?? 0}/wk) · Models = ${mixData.block1.models.length} Unified + ${mixData.lineA.models.length} Line A`,
        rationale: tr(
          'เมื่อแผนผลิตรวมเท่าเดิมแต่รุ่นสินค้า (Mix) เปลี่ยน เช่น เพิ่ม T-Door หรือรุ่นที่ CT สูง เวลารวมต่อหน่วยจะเปลี่ยนตามแม้จำนวนตู้รวมไม่เปลี่ยน',
          '即便总产量不变，只要高工时型号（如 T-Door / SBS）占比上升，平均单台所需工时就会增加，必须按混线逻辑动态核算。',
          'Even at constant total units, shifting model mix toward higher-CT SKUs changes true labor demand; unified mix tracking captures this.'
        ),
      },
      {
        id: 'mix_weighted_ct',
        mode: 'mix',
        kind: 'process',
        step: 'M2',
        role: tr('IE Engineer (Weighted CT)', 'IE 工程师 (加权 CT 核算)', 'IE Engineer (Weighted CT)'),
        title: tr(
          'คำนวณ Weighted Cycle Time และ Effective CT ตาม Efficiency บล็อก',
          '计算加权平均 CT 与折算效率后的有效 CT',
          'Compute Weighted Average CT & Effective CT'
        ),
        formula:
          'Weighted_CT = Σ(Qty_i × CT_i) / ΣQty_i\nEffective_CT = Weighted_CT / (Block_Eff% / 100)\nWork_Hours_Daily = (Plan_Daily × Effective_CT) / 3600',
        liveTrace: `W1 Weighted CT = ${w1?.combinedWeightedCtSec.toFixed(2) ?? 0}s (B1 Eff ${mixData.block1.efficiency}% / B2 Eff ${mixData.block2.efficiency}%) · W4 CT = ${w4?.combinedWeightedCtSec.toFixed(2) ?? 0}s`,
        rationale: tr(
          'ถ่วงน้ำหนักเวลา CT ด้วยจำนวนผลิตจริงของแต่ละรุ่น เพื่อหาระยะเวลางานเฉลี่ยที่แท้จริงของสัปดาห์นั้นๆ',
          '以各型号实际排产数量为权重计算加权 CT，真实反映该周混合生产的产品复杂度。',
          'Weights individual model CTs by scheduled quantities so complex low-volume or high-volume SKUs influence workload proportionally.'
        ),
      },
      {
        id: 'mix_factor',
        mode: 'mix',
        kind: 'decision',
        step: 'M3',
        role: tr('IE Standard Scaling Gate', 'IE 工时复杂度修正关口', 'IE Complexity Scaling Gate'),
        title: tr(
          'ปรับเทียบ CT Complexity Factor เทียบมาตรฐานโรงงาน',
          '对比基准 CT 测算复杂度系数与修正后 UPPH',
          'CT Complexity Factor & Scaled Mix UPPH'
        ),
        formula:
          'CT_Factor = Weighted_CT / Baseline_Mix_CT\nEffective_Mix_UPPH = (UPPH_Target × Eff_Ratio) / CT_Factor',
        liveTrace: `W1 CT Factor = ${w1?.ctRatioVsBaseline.toFixed(3) ?? '1.000'}× → Mix UPPH = ${w1?.effectiveMixUpph.toFixed(4) ?? '0.2100'} | W4 Factor = ${w4?.ctRatioVsBaseline.toFixed(3) ?? '1.000'}×`,
        rationale: tr(
          'หากสัปดาห์ใด CT Factor > 1.00 แสดงว่า Mix สัปดาห์นั้นใช้เวลามากกว่ามาตรฐาน UPPH จะลดลงและต้องเพิ่มกำลังคนโดยอัตโนมัติ',
          '若某周 CT 系数 > 1.00，表示产品结构更复杂，有效 UPPH 自动下修并推高最佳人力需求。',
          'When CT Factor exceeds 1.00, the scheduled product mix is more labor-intensive than baseline, automatically scaling down effective UPPH.'
        ),
      },
      {
        id: 'mix_output',
        mode: 'mix',
        kind: 'output',
        step: 'M4',
        role: tr('Planning + HR Weekly Staffing', '计划与人事周人力排班输出', 'Weekly Staffing & Adjustment Output'),
        title: tr(
          'สรุปกำลังคนต่อกะ ต่อวัน และ Man-Shifts 1W–4W พร้อมส่วนต่าง +/-',
          '输出 1W–4W 单班/日总/周人班需求及较第 1 周和在岗增减数',
          '1W–4W Headcount, Weekly Man-Shifts & Delta Output'
        ),
        formula:
          'Opt_MP_Shift = CEIL((Alloc_Daily / Effective_Mix_UPPH) / Total_Hours)\nWeekly_ManShifts = Opt_MP_Shift × Shifts × Workdays\nDelta_vs_W1 = MP_Week_k - MP_Week_1',
        liveTrace: `W1 Mix MP = ${w1?.optimalHeadcountPerShift.toLocaleString() ?? 0}/shift (${w1?.weeklyManShifts.toLocaleString() ?? 0} man-shifts) · W4 Delta vs W1 = ${w4 ? (w4.deltaFromW1PerShift >= 0 ? '+' : '') + w4.deltaFromW1PerShift : 0}/shift`,
        rationale: tr(
          'ช่วยให้ฝ่าย Planning และหัวหน้าไลน์วางแผนย้ายคนหรือขอกำลังคนเสริมล่วงหน้ารายสัปดาห์ตาม Mix สินค้าที่เปลี่ยนไป',
          '帮助计划与现场主管提前 1–4 周预判因产品结构变化带来的加减员需求。',
          'Gives planners 1–4 weeks of advance visibility into exact headcount additions or reductions caused by weekly model-mix shifts.'
        ),
      },

      // FORECAST FLOW NODES
      {
        id: 'fc_history',
        mode: 'forecast',
        kind: 'input',
        step: 'F1',
        role: tr('Historical Database (14-Day Window)', '历史数据库（近 14 天窗口）', 'Historical Database (14-Day Window)'),
        title: tr(
          'ดึงข้อมูลผลผลิตจริงและกำลังคนย้อนหลังสูงสุด 14 วันล่าสุด',
          '提取最近 14 天历史产量与实际人力记录',
          'Load Last 14 Days of Production & Manpower History'
        ),
        formula:
          'Window = SORT_ASC(History).slice(-14)\nObservations: x_i = 0..n-1, y_plan = Plan_i, y_req = Required_Shift_i',
        liveTrace: `Total Records = ${history.length} days · Regression Window = ${recent14.length} days · Latest = ${recent14[recent14.length - 1]?.date ?? '-'}`,
        rationale: tr(
          'ใช้หน้าต่าง 14 วันล่าสุดเพื่อสะท้อนแนวโน้มปัจจุบันของโรงงานโดยไม่ถูกรบกวนจากข้อมูลเก่าเกินไป',
          '采用近 14 天滑动窗口，既平滑单日波动，又能敏感捕捉近期订单与效率变化趋势。',
          'A trailing 14-day window balances statistical stability with responsiveness to recent demand and efficiency shifts.'
        ),
      },
      {
        id: 'fc_ols',
        mode: 'forecast',
        kind: 'process',
        step: 'F2',
        role: tr('IE Forecasting Engine (OLS Regression)', 'IE 预测引擎（最小二乘线性回归）', 'Forecasting Engine (OLS Regression)'),
        title: tr(
          'คำนวณสมการแนวโน้มเชิงเส้น (Slope & Intercept) และ Residual Error',
          '计算产量与人力的线性回归斜率、截距及平均残差',
          'Linear Trend Regression & Residual Error Margin'
        ),
        formula:
          'Slope = (n·Σ(x·y) - Σx·Σy) / (n·Σx² - (Σx)²)\nIntercept = (Σy - Slope·Σx) / n\nMargin = max(18, Avg(|y_i - pred_i|) × 1.35)',
        liveTrace: `7D First = ${f1?.projectedRequiredPerShift.toLocaleString() ?? 0}/shift (${f1?.projectedPlan.toLocaleString() ?? 0} units) → Day 7 = ${f7?.projectedRequiredPerShift.toLocaleString() ?? 0}/shift`,
        rationale: tr(
          'สร้างเส้นแนวโน้มทั้งยอดผลิตและความต้องการกำลังคน พร้อมคำนวณช่วงความเชื่อมั่น (Min–Max Confidence Band) จากความผันผวนในอดีต',
          '拟合产量与人力需求趋势线，并依据历史预测误差动态生成上下置信区间（Confidence Band）。',
          'Fits least-squares trend lines for plan and manpower while deriving dynamic confidence bands from recent historical volatility.'
        ),
      },
      {
        id: 'fc_scenario',
        mode: 'forecast',
        kind: 'decision',
        step: 'F3',
        role: tr('Planning & IE Scenario Filter', '计划与 IE 情景仿真选择', 'Scenario & Seasonal Adjustment Gate'),
        title: tr(
          'ปรับลดความชัน (Dampening) + ปัจจัยวันในสัปดาห์ + Scenario Efficiency',
          '趋势阻尼修正 + 星期波动因子 + 效率情景切换（当前 / 100% / -5%）',
          'Trend Dampening, Weekday Factor & Efficiency Scenarios'
        ),
        formula:
          'Plan_t = Active_Plan + Clamp(Slope, ±65) × min(t, 12) × 0.65 + Weekday_Factor\nScenarios: Current (Eff A/B) | Target 100% | Conservative (Eff - 5%)',
        liveTrace: `Day 1 Plan = ${config.productionPlan.toLocaleString()} · Outlook Horizons = 7 / 14 / 30 Days · On-Hand = ${result.totalActualOnHandPerShift.toLocaleString()} /shift`,
        rationale: tr(
          'ป้องกันการพยากรณ์พุ่งเกินจริงในระยะ 30 วันด้วยการหน่วงความชัน (Dampening) และจำลองภาวะเสี่ยงหาก Eff ตกลง 5%',
          '通过斜率阻尼防止 30 天预测无限发散，并提供“效率下降 5%”保守情景，提前识别潜在缺员风险日。',
          'Dampens slope extrapolation over 14–30 day horizons and stress-tests headcount under Current, 100%, and Conservative (-5% Eff) scenarios.'
        ),
      },
      {
        id: 'fc_risk',
        mode: 'forecast',
        kind: 'output',
        step: 'F4',
        role: tr('MP Outlook Early-Warning Output', '人力展望预警决策输出', 'Outlook Risk & Break-Even Output'),
        title: tr(
          'ระบุวันเสี่ยงขาดคน (Risk Days), Peak MP และ Break-Even Eff ล่วงหน้า',
          '输出未来缺员风险天数、峰值需求日期及每日盈亏平衡效率',
          'Risk Days, Peak Demand Date & Daily Break-Even Output'
        ),
        formula:
          'Risk_Day = (Shortage > Threshold_People) OR (Shortage% > Threshold%)\nBreakEven_Eff_t = (Plan_t × 100) / (OnHand × UPPH × Total_Hours)',
        liveTrace: `7D Forecast Range: ${f1?.lowerBoundPerShift ?? 0}–${f7?.upperBoundPerShift ?? 0} /shift · Risk Days = ${forecast.filter((p) => p.isShortageRisk).length} / ${forecast.length}`,
        rationale: tr(
          'ช่วยให้ทีม Planning และ HR รู้ล่วงหน้าว่าวันใดจะขาดแคลนเกินเกณฑ์ เพื่อนัดทำ OT หรือเสริมพนักงานล่วงหน้าก่อนวันผลิตจริง',
          '让计划与人事团队提前数天锁定峰值缺口日期，预先安排加班或跨部门支援。',
          'Flags shortage risk days in advance so planners and HR can lock overtime or temporary staffing before production starts.'
        ),
      },
    ];

    const map: Record<string, FlowNodeDetail> = {};
    list.forEach((n) => {
      map[n.id] = n;
    });
    return map;
  }, [lang, config, result, mixData, mixResults, history, forecast, w1, w4, recent14, f1, f7]);

  const handleModeSwitch = (mode: FlowMode) => {
    setFlowMode(mode);
    if (mode === 'core') setSelectedNodeId('input_master');
    else if (mode === 'mix') setSelectedNodeId('mix_input');
    else setSelectedNodeId('fc_history');
  };

  const selectedNode =
    nodesMap[selectedNodeId] ??
    nodesMap[flowMode === 'core' ? 'input_master' : flowMode === 'mix' ? 'mix_input' : 'fc_history'];

  const kindLabel = (k: NodeKind) => {
    if (k === 'input') return t.flowchart.legendInput;
    if (k === 'process') return t.flowchart.legendProcess;
    if (k === 'decision') return t.flowchart.legendDecision;
    return t.flowchart.legendOutput;
  };

  const modeNodes = useMemo(
    () => Object.values(nodesMap).filter((n) => n.mode === flowMode),
    [nodesMap, flowMode]
  );

  // Reusable clickable SVG Node helpers
  const renderRectNode = (
    id: string,
    x: number,
    y: number,
    w: number,
    h: number,
    kind: NodeKind,
    title: string,
    line1: string,
    line2?: string,
    rx = 12
  ) => {
    const isSelected = selectedNode.id === id;
    const stroke =
      isSelected
        ? '#005AAA'
        : kind === 'input'
          ? '#0284C7'
          : kind === 'output'
            ? '#059669'
            : '#93C5FD';
    const fill =
      isSelected
        ? '#EFF6FF'
        : kind === 'input'
          ? '#F0F9FF'
          : kind === 'output'
            ? '#ECFDF5'
            : '#FFFFFF';
    const titleColor =
      kind === 'output' ? '#065F46' : '#004586';

    return (
      <g
        key={id}
        role="button"
        tabIndex={0}
        onClick={() => setSelectedNodeId(id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSelectedNodeId(id);
          }
        }}
        className="cursor-pointer focus:outline-none"
      >
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={rx}
          fill={fill}
          stroke={stroke}
          strokeWidth={isSelected ? 2.6 : 1.5}
        />
        <text
          x={x + w / 2}
          y={y + 24}
          textAnchor="middle"
          fill={titleColor}
          fontSize="12.5"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          {title}
        </text>
        <text
          x={x + w / 2}
          y={y + 47}
          textAnchor="middle"
          fill="#0F172A"
          fontSize="11.5"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          {line1}
        </text>
        {line2 && (
          <text
            x={x + w / 2}
            y={y + 68}
            textAnchor="middle"
            fill="#475569"
            fontSize="10.5"
            fontFamily="IBM Plex Mono, monospace"
          >
            {line2}
          </text>
        )}
      </g>
    );
  };

  const renderDiamondNode = (
    id: string,
    cx: number,
    cy: number,
    halfW: number,
    halfH: number,
    title: string,
    sub: string,
    isAlert = false
  ) => {
    const isSelected = selectedNode.id === id;
    const pts = `${cx},${cy - halfH} ${cx + halfW},${cy} ${cx},${cy + halfH} ${cx - halfW},${cy}`;
    const stroke = isSelected ? '#005AAA' : isAlert ? '#DC2626' : '#D97706';
    const fill = isSelected ? '#FFFBEB' : isAlert ? '#FEF2F2' : '#FFFDF5';

    return (
      <g
        key={id}
        role="button"
        tabIndex={0}
        onClick={() => setSelectedNodeId(id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSelectedNodeId(id);
          }
        }}
        className="cursor-pointer focus:outline-none"
      >
        <polygon
          points={pts}
          fill={fill}
          stroke={stroke}
          strokeWidth={isSelected ? 2.6 : 1.6}
          strokeLinejoin="round"
        />
        <text
          x={cx}
          y={cy - 4}
          textAnchor="middle"
          fill={isAlert ? '#991B1B' : '#92400E'}
          fontSize="12"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          {title}
        </text>
        <text
          x={cx}
          y={cy + 15}
          textAnchor="middle"
          fill="#334155"
          fontSize="10.5"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          {sub}
        </text>
      </g>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Flow Perspective Switcher */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#004586]">
              {t.flowchart.title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.flowchart.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-blue-50/90 rounded-lg self-start">
            {(
              [
                { id: 'core', label: t.flowchart.modeCore },
                { id: 'mix', label: t.flowchart.modeMix },
                { id: 'forecast', label: t.flowchart.modeForecast },
              ] as { id: FlowMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeSwitch(m.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  flowMode === m.id
                    ? 'bg-[#005AAA] text-white shadow-sm'
                    : 'text-[#004586] hover:bg-white/70'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Flowchart Symbol Legend */}
        <div className="mt-4 pt-3 border-t border-blue-100 flex flex-wrap items-center gap-5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-3 rounded-full bg-sky-50 border border-sky-600 inline-block" />
            {t.flowchart.legendInput}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-3 rounded-sm bg-white border border-blue-400 inline-block" />
            {t.flowchart.legendProcess}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rotate-45 bg-amber-50 border border-amber-600 inline-block" />
            {t.flowchart.legendDecision}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-3 rounded-sm bg-emerald-50 border border-emerald-600 inline-block" />
            {t.flowchart.legendOutput}
          </span>
        </div>
      </section>

      {/* Main Split: Interactive SVG Flowchart + Node Trace Inspector */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Interactive Flowchart SVG Diagram */}
        <div className="xl:col-span-7 rounded-xl bg-white border border-blue-100 p-4 sm:p-5 overflow-x-auto">
          {flowMode === 'core' && (
            <svg
              viewBox="0 0 760 765"
              className="w-full min-w-[600px] h-auto select-none"
              role="img"
              aria-label={t.flowchart.modeCore}
            >
              <defs>
                <marker
                  id="ie-flow-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#005AAA" />
                </marker>
              </defs>

              {/* Connecting Arrows */}
              <line x1="380" y1="92" x2="380" y2="119" stroke="#005AAA" strokeWidth="1.8" markerEnd="url(#ie-flow-arrow)" />
              <polyline points="215,174 190,174 190,254" fill="none" stroke="#005AAA" strokeWidth="1.8" markerEnd="url(#ie-flow-arrow)" />
              <polyline points="545,174 570,174 570,254" fill="none" stroke="#0284C7" strokeWidth="1.8" markerEnd="url(#ie-flow-arrow)" />
              <line x1="190" y1="344" x2="190" y2="376" stroke="#005AAA" strokeWidth="1.8" markerEnd="url(#ie-flow-arrow)" />
              <line x1="570" y1="344" x2="570" y2="376" stroke="#0284C7" strokeWidth="1.8" markerEnd="url(#ie-flow-arrow)" />
              <polyline points="190,468 190,492 380,492 380,508" fill="none" stroke="#005AAA" strokeWidth="1.8" markerEnd="url(#ie-flow-arrow)" />
              <polyline points="570,468 570,492 380,492 380,508" fill="none" stroke="#0284C7" strokeWidth="1.8" markerEnd="url(#ie-flow-arrow)" />
              <polyline points="210,562 190,562 190,646" fill="none" stroke="#DC2626" strokeWidth="1.8" markerEnd="url(#ie-flow-arrow)" />
              <polyline points="550,562 570,562 570,646" fill="none" stroke="#059669" strokeWidth="1.8" markerEnd="url(#ie-flow-arrow)" />

              {/* Branch Labels */}
              <text x="198" y="164" fill="#004586" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Line A</text>
              <text x="518" y="164" fill="#0284C7" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Line B</text>
              <text x="155" y="553" fill="#DC2626" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">ALERT / MITIGATE</text>
              <text x="556" y="553" fill="#059669" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">REPORT / SYNC</text>

              {renderRectNode(
                'input_master',
                140,
                14,
                480,
                78,
                'input',
                '01. Planning & IE Standards Input',
                `Plan ${config.productionPlan.toLocaleString()} u/d · ${config.shiftHours}h×${config.shiftsPerDay} = ${result.totalProductionHours}h · UPPH ${config.upphTarget}`,
                `Line A ${config.lineA.nominalUph} UPH (OnHand ${config.lineA.actualOnHandPerShift}) · Line B ${config.lineB.nominalUph} UPH (OnHand ${config.lineB.actualOnHandPerShift})`,
                38
              )}

              {renderDiamondNode(
                'gate_alloc',
                380,
                174,
                165,
                52,
                '02. Allocation Split?',
                `Mode: ${config.allocationMode}`
              )}

              {renderRectNode(
                'proc_lineA_cap',
                30,
                258,
                320,
                86,
                'process',
                '03A. Line A Capacity & Takt',
                `Plan ${result.lineA.allocatedPlan.toLocaleString()} u/d · Eff ${result.lineA.efficiency}% (${result.lineA.effectiveUph.toFixed(1)} UPH)`,
                `CT ${result.lineA.effectiveCycleTimeSec.toFixed(2)}s · TT ${result.lineA.taktTimeSec.toFixed(2)}s · Util ${result.lineA.utilizationPercent.toFixed(1)}%`
              )}

              {renderRectNode(
                'proc_lineB_cap',
                410,
                258,
                320,
                86,
                'process',
                '03B. Line B Capacity & Takt',
                `Plan ${result.lineB.allocatedPlan.toLocaleString()} u/d · Eff ${result.lineB.efficiency}% (${result.lineB.effectiveUph.toFixed(1)} UPH)`,
                `CT ${result.lineB.effectiveCycleTimeSec.toFixed(2)}s · TT ${result.lineB.taktTimeSec.toFixed(2)}s · Util ${result.lineB.utilizationPercent.toFixed(1)}%`
              )}

              {renderRectNode(
                'proc_lineA_mp',
                30,
                380,
                320,
                88,
                'process',
                '04A. Line A Exact Manpower',
                `Exact ${result.lineA.exactRequiredPerShift.toFixed(2)} → ${result.lineA.requiredPerShift} /shift`,
                `Var ${result.lineA.variancePerShift >= 0 ? '+' : ''}${result.lineA.variancePerShift} · Break-Even ${result.lineA.breakEvenEffPercent.toFixed(1)}%`
              )}

              {renderRectNode(
                'proc_lineB_mp',
                410,
                380,
                320,
                88,
                'process',
                '04B. Line B Exact Manpower',
                `Exact ${result.lineB.exactRequiredPerShift.toFixed(2)} → ${result.lineB.requiredPerShift} /shift`,
                `Var ${result.lineB.variancePerShift >= 0 ? '+' : ''}${result.lineB.variancePerShift} · Break-Even ${result.lineB.breakEvenEffPercent.toFixed(1)}%`
              )}

              {renderDiamondNode(
                'gate_shortage',
                380,
                562,
                170,
                50,
                '05. Shortage or Cap Gate?',
                `Short ${result.totalShortagePerShift}/shift · Util ${result.overallUtilizationPercent.toFixed(1)}%`,
                result.isShortageAlert || result.isCapacityAlert
              )}

              {renderRectNode(
                'out_action',
                30,
                650,
                320,
                92,
                'output',
                '06A. Cross-Transfer & OT Action',
                `Transfer: ${result.crossLineTransferablePeople} /shift (${result.crossLineTransferDirection})`,
                `OT: ${Math.max(result.lineA.otHoursPerShiftNeeded, result.lineB.otHoursPerShiftNeeded).toFixed(2)} h/shift · Net Gap ${result.netShortageAfterTransferPerShift}`
              )}

              {renderRectNode(
                'out_summary',
                410,
                650,
                320,
                92,
                'output',
                '06B. Factory Dispatch & Sync',
                `Total ${result.totalRequiredPerShift.toLocaleString()} /shift (${result.totalRequiredDailyTotal.toLocaleString()} /day)`,
                `Factory UPPH ${result.effectiveFactoryUpph.toFixed(3)} · Var ${result.totalVariancePerShift >= 0 ? '+' : ''}${result.totalVariancePerShift}`
              )}
            </svg>
          )}

          {flowMode === 'mix' && (
            <svg
              viewBox="0 0 760 600"
              className="w-full min-w-[560px] h-auto select-none"
              role="img"
              aria-label={t.flowchart.modeMix}
            >
              <defs>
                <marker
                  id="ie-mix-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#005AAA" />
                </marker>
              </defs>

              <line x1="380" y1="106" x2="380" y2="148" stroke="#005AAA" strokeWidth="1.8" markerEnd="url(#ie-mix-arrow)" />
              <line x1="380" y1="242" x2="380" y2="286" stroke="#005AAA" strokeWidth="1.8" markerEnd="url(#ie-mix-arrow)" />
              <line x1="380" y1="406" x2="380" y2="452" stroke="#059669" strokeWidth="1.8" markerEnd="url(#ie-mix-arrow)" />

              {renderRectNode(
                'mix_input',
                110,
                20,
                540,
                86,
                'input',
                'M1. Unified Mix-Model Plan & CT Inputs (1W–4W)',
                `Basis: ${mixData.planBasis} (${mixData.workingDaysPerWeek} d/wk) · W1 = ${w1?.totalPlanDaily.toLocaleString() ?? 0} u/d`,
                `Models: ${mixData.lineA.models.length} Line A + ${mixData.block1.models.length} Unified Block 1&2`,
                38
              )}

              {renderRectNode(
                'mix_weighted_ct',
                110,
                152,
                540,
                90,
                'process',
                'M2. Weighted Average CT & Effective Block CT',
                `W1 Weighted CT = ${w1?.combinedWeightedCtSec.toFixed(2) ?? 0}s · W4 = ${w4?.combinedWeightedCtSec.toFixed(2) ?? 0}s`,
                `Effective CT = Weighted CT / (Block Eff%: B1 ${mixData.block1.efficiency}% / B2 ${mixData.block2.efficiency}%)`
              )}

              {renderDiamondNode(
                'mix_factor',
                380,
                346,
                210,
                60,
                'M3. CT Complexity Factor vs 209.67s',
                `W1 Factor ${w1?.ctRatioVsBaseline.toFixed(3) ?? '1.000'}× → Mix UPPH ${w1?.effectiveMixUpph.toFixed(4) ?? '0.2100'}`
              )}

              {renderRectNode(
                'mix_output',
                110,
                456,
                540,
                96,
                'output',
                'M4. Weekly Optimal Mix Headcount & Shift Adjustments',
                `W1 Required = ${w1?.optimalHeadcountPerShift.toLocaleString() ?? 0} /shift (${w1?.optimalHeadcountDaily.toLocaleString() ?? 0} /day)`,
                `Weekly Man-Shifts = ${w1?.weeklyManShifts.toLocaleString() ?? 0} · W4 Delta vs W1 = ${w4 ? (w4.deltaFromW1PerShift >= 0 ? '+' : '') + w4.deltaFromW1PerShift : 0} /shift`
              )}
            </svg>
          )}

          {flowMode === 'forecast' && (
            <svg
              viewBox="0 0 760 600"
              className="w-full min-w-[560px] h-auto select-none"
              role="img"
              aria-label={t.flowchart.modeForecast}
            >
              <defs>
                <marker
                  id="ie-fc-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#005AAA" />
                </marker>
              </defs>

              <line x1="380" y1="106" x2="380" y2="148" stroke="#005AAA" strokeWidth="1.8" markerEnd="url(#ie-fc-arrow)" />
              <line x1="380" y1="242" x2="380" y2="286" stroke="#005AAA" strokeWidth="1.8" markerEnd="url(#ie-fc-arrow)" />
              <line x1="380" y1="406" x2="380" y2="452" stroke="#059669" strokeWidth="1.8" markerEnd="url(#ie-fc-arrow)" />

              {renderRectNode(
                'fc_history',
                110,
                20,
                540,
                86,
                'input',
                'F1. Historical Database (Trailing 14-Day Window)',
                `Stored Records: ${history.length} days · Active Window: ${recent14.length} days`,
                `Latest Log: ${recent14[recent14.length - 1]?.date ?? '-'} · Baseline On-Hand ${result.totalActualOnHandPerShift.toLocaleString()} /shift`,
                38
              )}

              {renderRectNode(
                'fc_ols',
                110,
                152,
                540,
                90,
                'process',
                'F2. OLS Linear Regression & Confidence Bounds',
                `Slope & Intercept on Plan + Required MP (Residual × 1.35)`,
                `Day+1 Forecast = ${f1?.projectedRequiredPerShift.toLocaleString() ?? 0} /shift · Day+7 = ${f7?.projectedRequiredPerShift.toLocaleString() ?? 0} /shift`
              )}

              {renderDiamondNode(
                'fc_scenario',
                380,
                346,
                215,
                60,
                'F3. Dampening + Scenario Eff?',
                `Current (${config.lineA.efficiency}%/${config.lineB.efficiency}%) | 100% | -5%`
              )}

              {renderRectNode(
                'fc_risk',
                110,
                456,
                540,
                96,
                'output',
                'F4. 7–30 Day Outlook Risk & Break-Even Dispatch',
                `7D Range: ${f1?.lowerBoundPerShift ?? 0} – ${f7?.upperBoundPerShift ?? 0} /shift · Risk Days: ${forecast.filter((p) => p.isShortageRisk).length}`,
                `Threshold Alert > ${config.shortageThresholdPeople} ppl or > ${config.shortageThresholdPercent}%`
              )}
            </svg>
          )}
        </div>

        {/* Selected Node Formula & Live Trace Inspector */}
        <aside className="xl:col-span-5 rounded-xl bg-white border border-blue-100 p-5 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-blue-100">
            <h3 className="font-display text-base font-semibold text-[#004586]">
              {t.flowchart.inspectorTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{t.flowchart.inspectorHint}</p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="text-xs text-slate-500">
                {selectedNode.step} · {selectedNode.role} · {kindLabel(selectedNode.kind)}
              </div>
              <h4 className="font-display text-base font-semibold text-slate-900 mt-1">
                {selectedNode.title}
              </h4>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#005AAA]">
                {t.flowchart.formulaLabel}
              </div>
              <pre className="p-3 rounded-lg bg-[#F7FAFF] border border-blue-100 text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                {selectedNode.formula}
              </pre>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#0284C7]">
                {t.flowchart.liveTraceLabel}
              </div>
              <div className="p-3 rounded-lg bg-sky-50/60 border border-sky-200 text-xs font-mono tabular-nums text-slate-900 leading-relaxed">
                {selectedNode.liveTrace}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">
                {t.flowchart.rationaleLabel}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{selectedNode.rationale}</p>
            </div>

            {/* Quick Step Selector Buttons */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
              {modeNodes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedNodeId(n.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    selectedNode.id === n.id
                      ? 'bg-[#005AAA] text-white font-semibold'
                      : 'bg-blue-50 text-[#004586] hover:bg-blue-100'
                  }`}
                >
                  {n.step}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </section>

      {/* Full Formula Reference Matrix Table */}
      <section className="rounded-xl bg-white border border-blue-100 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-blue-100 bg-[#F7FAFF]">
          <h3 className="font-display text-base font-semibold text-[#004586]">
            {t.flowchart.matrixTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{t.flowchart.matrixDesc}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-blue-100 bg-slate-50/70 font-semibold text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">{t.flowchart.colStep}</th>
                <th className="py-3 px-3 whitespace-nowrap">{t.flowchart.colRole}</th>
                <th className="py-3 px-3 whitespace-nowrap">{t.flowchart.colStage}</th>
                <th className="py-3 px-3">{t.flowchart.colFormula}</th>
                <th className="py-3 px-3">{t.flowchart.colLiveValue}</th>
                <th className="py-3 px-4">{t.flowchart.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {modeNodes.map((n) => (
                <tr
                  key={n.id}
                  onClick={() => setSelectedNodeId(n.id)}
                  className={`cursor-pointer transition-colors ${
                    selectedNode.id === n.id ? 'bg-blue-50/60' : 'hover:bg-blue-50/30'
                  }`}
                >
                  <td className="py-3 px-4 font-mono tabular-nums font-semibold text-[#005AAA] whitespace-nowrap">
                    {n.step}
                  </td>
                  <td className="py-3 px-3 text-slate-700 whitespace-nowrap">{n.role}</td>
                  <td className="py-3 px-3 font-medium text-slate-900">{n.title}</td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-700 whitespace-pre-line">
                    {n.formula}
                  </td>
                  <td className="py-3 px-3 font-mono tabular-nums text-[11px] text-[#004586]">
                    {n.liveTrace}
                  </td>
                  <td className="py-3 px-4 text-slate-600">{n.rationale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
