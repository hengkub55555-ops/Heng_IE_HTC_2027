import { LeaveDailyRecord, LeaveTrackerData } from '../types/manpower';

export function buildDefaultLeaveRecords(): LeaveDailyRecord[] {
  const records: LeaveDailyRecord[] = [];
  const today = new Date();

  for (let offset = -20; offset <= 0; offset++) {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    const iso = d.toISOString().slice(0, 10);
    const dayOfWeek = d.getDay(); // 0=Sun, 1=Mon...
    const idx = offset + 20;

    // Realistic daily IE standards fluctuating around 802 (Line A) and 559 (Line B)
    const planShiftFactor =
      idx % 7 === 0 ? -24 : idx % 5 === 0 ? 18 : Math.round(Math.sin(idx * 0.45) * 16);
    const ieStandardA = 802 + Math.round(planShiftFactor * 0.59);
    const ieStandardB = 560 + Math.round(planShiftFactor * 0.41);

    const lineARoster = 808;
    const lineBRoster = 564;

    // Mondays & Fridays naturally have slightly elevated sick/personal leave
    const mondayBump = dayOfWeek === 1 ? 1.55 : dayOfWeek === 5 ? 1.25 : 1.0;

    const lineASick = Math.max(4, Math.round((8 + (idx % 5)) * mondayBump));
    const lineAPersonal = Math.max(2, Math.round((5 + ((idx * 2) % 4)) * mondayBump));
    const lineAAnnual = 4 + (idx % 4);
    const lineAAwol = dayOfWeek === 1 ? 4 + (idx % 3) : 1 + (idx % 3);

    const lineBSick = Math.max(3, Math.round((6 + (idx % 4)) * mondayBump));
    const lineBPersonal = Math.max(2, Math.round((4 + ((idx * 3) % 3)) * mondayBump));
    const lineBAnnual = 3 + (idx % 3);
    const lineBAwol = dayOfWeek === 1 ? 3 + (idx % 2) : 1 + (idx % 2);

    const leaveA = lineASick + lineAPersonal + lineAAnnual + lineAAwol;
    const leaveB = lineBSick + lineBPersonal + lineBAnnual + lineBAwol;
    const presentA = lineARoster - leaveA;
    const presentB = lineBRoster - leaveB;

    // Simulate realistic deployment: most days kept within IE Standard,
    // a few days where temp/relief was over-called creating over-standard excess
    const overCallA = idx === 3 || idx === 9 || idx === 15 ? 14 : idx === 6 ? 8 : 0;
    const overCallB = idx === 3 || idx === 12 || idx === 15 ? 11 : 0;

    const lineADeployed =
      overCallA > 0
        ? ieStandardA + overCallA
        : Math.min(ieStandardA, presentA + Math.max(0, ieStandardA - presentA - (idx % 3)));
    const lineBDeployed =
      overCallB > 0
        ? ieStandardB + overCallB
        : Math.min(ieStandardB, presentB + Math.max(0, ieStandardB - presentB - (idx % 2)));

    let notes = 'จัดสรรคนภายในเกณฑ์มาตรฐาน IE (Within IE Ceiling)';
    if (overCallA > 0 || overCallB > 0) {
      notes = 'เรียกกำลังคนสำรอง/OT เกินเกณฑ์มาตรฐาน IE (Over-Standard Excess)';
    } else if (dayOfWeek === 1) {
      notes = 'วันจันทร์อัตราลาป่วย/ลากิจสูงกว่าปกติ เกลี่ย Spare ทดแทน';
    }

    records.push({
      id: `lv_${iso}`,
      date: iso,
      lineARoster,
      lineBRoster,
      lineASick,
      lineAPersonal,
      lineAAnnual,
      lineAAwol,
      lineBSick,
      lineBPersonal,
      lineBAnnual,
      lineBAwol,
      lineADeployed,
      lineBDeployed,
      ieStandardA,
      ieStandardB,
      notes,
    });
  }

  return records;
}

export const DEFAULT_LEAVE_TRACKER_DATA: LeaveTrackerData = {
  control: {
    targetLeavePercent: 2.5,
    maxLeaveUclPercent: 4.5,
    overStdTolerancePeople: 5,
    laborCostPerHourThb: 65,
  },
  records: buildDefaultLeaveRecords(),
};
