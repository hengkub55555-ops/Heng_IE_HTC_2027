import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  HistoricalRecord,
  IEConfig,
  LeaveDailyRecord,
  LeaveTrackerData,
  MixModelData,
  StdManpowerData,
} from './src/types/manpower.ts';
import { DEFAULT_IE_CONFIG, normalizeUnifiedMixData } from './src/utils/ieCalculator.ts';
import { DEFAULT_STD_MANPOWER } from './src/data/stdManpowerData.ts';
import { DEFAULT_MIX_MODEL_DATA } from './src/data/mixModelData.ts';
import { DEFAULT_LEAVE_TRACKER_DATA } from './src/data/leaveTrackerData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'ie_database.json');

interface DatabaseSchema {
  config: IEConfig;
  history: HistoricalRecord[];
  stdManpower: StdManpowerData;
  mixModel: MixModelData;
  leaveTracker: LeaveTrackerData;
}

function buildSeedHistory(): HistoricalRecord[] {
  const records: HistoricalRecord[] = [];
  const today = new Date();
  const baseOnHand = 1361; // 802 + 559 baseline per shift

  // 28 realistic historical days showing gradual demand uptick & efficiency variations
  const sampleOffsets = [
    -28, -27, -26, -25, -24, -23, -22, -21, -20, -19, -18, -17, -16, -15,
    -14, -13, -12, -11, -10, -9, -8, -7, -6, -5, -4, -3, -2, -1,
  ];

  sampleOffsets.forEach((offset, idx) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    const iso = d.toISOString().slice(0, 10);

    // Slight realistic upward demand wave around 5,650 -> 6,150
    const trendWave = Math.sin(idx * 0.45) * 180 + idx * 14;
    const productionPlan = Math.round((5650 + trendWave) / 50) * 50;
    const lineAEff = Number((94 + ((idx * 3) % 8) - 2).toFixed(1));
    const lineBEff = Number((91 + ((idx * 5) % 9) - 2).toFixed(1));
    const avgEff = (lineAEff * 0.59 + lineBEff * 0.41) / 100;
    const effectiveUpph = Number((0.21 * avgEff).toFixed(4));
    const requiredPerShift = Math.ceil(productionPlan / (effectiveUpph * 21));
    const actualOnHandPerShift = baseOnHand - (idx % 6 === 0 ? 22 : 0) + (idx % 9 === 0 ? 15 : 0);
    const shortagePerShift = Math.max(0, requiredPerShift - actualOnHandPerShift);
    const actualOutput = Math.min(
      productionPlan,
      Math.round(productionPlan * (0.97 + ((idx % 4) * 0.01)))
    );

    let status: HistoricalRecord['status'] = 'nominal';
    if (shortagePerShift > 25) status = 'shortage';
    else if (shortagePerShift > 0 || productionPlan >= 6050) status = 'warning';

    records.push({
      id: `rec_${iso}`,
      date: iso,
      productionPlan,
      actualOutput,
      lineAEff,
      lineBEff,
      requiredPerShift,
      actualOnHandPerShift,
      shortagePerShift,
      effectiveUpph,
      status,
      notes:
        status === 'shortage'
          ? 'ยอดผลิตปรับเพิ่มและ Eff ลดลง เกิดภาวะขาดแคลนเกินเกณฑ์'
          : status === 'warning'
            ? 'กำลังคนตึงตัว ใกล้ขีดจำกัดไลน์'
            : 'เดินไลน์ตามมาตรฐาน IE ปกติ',
    });
  });

  return records;
}

function readDatabase(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial: DatabaseSchema = {
      config: DEFAULT_IE_CONFIG,
      history: buildSeedHistory(),
      stdManpower: DEFAULT_STD_MANPOWER,
      mixModel: DEFAULT_MIX_MODEL_DATA,
      leaveTracker: DEFAULT_LEAVE_TRACKER_DATA,
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      config: { ...DEFAULT_IE_CONFIG, ...(parsed.config ?? {}) },
      history: Array.isArray(parsed.history) ? parsed.history : buildSeedHistory(),
      stdManpower: parsed.stdManpower ?? DEFAULT_STD_MANPOWER,
      mixModel: parsed.mixModel
        ? normalizeUnifiedMixData({
            ...DEFAULT_MIX_MODEL_DATA,
            ...parsed.mixModel,
            lineA: parsed.mixModel.lineA ?? DEFAULT_MIX_MODEL_DATA.lineA,
            block1: parsed.mixModel.block1 ?? DEFAULT_MIX_MODEL_DATA.block1,
            block2: parsed.mixModel.block2 ?? DEFAULT_MIX_MODEL_DATA.block2,
          })
        : DEFAULT_MIX_MODEL_DATA,
      leaveTracker: parsed.leaveTracker
        ? {
            control: {
              ...DEFAULT_LEAVE_TRACKER_DATA.control,
              ...(parsed.leaveTracker.control ?? {}),
            },
            records: Array.isArray(parsed.leaveTracker.records)
              ? parsed.leaveTracker.records
              : DEFAULT_LEAVE_TRACKER_DATA.records,
          }
        : DEFAULT_LEAVE_TRACKER_DATA,
    };
  } catch {
    const fallback: DatabaseSchema = {
      config: DEFAULT_IE_CONFIG,
      history: buildSeedHistory(),
      stdManpower: DEFAULT_STD_MANPOWER,
      mixModel: DEFAULT_MIX_MODEL_DATA,
      leaveTracker: DEFAULT_LEAVE_TRACKER_DATA,
    };
    return fallback;
  }
}

function writeDatabase(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  // API: Load full IE config + history + stdManpower + mixModel
  app.get('/api/state', (_req, res) => {
    const db = readDatabase();
    res.json(db);
  });

  // API: Update IE configuration
  app.put('/api/config', (req, res) => {
    const incoming = req.body as Partial<IEConfig>;
    if (!incoming || typeof incoming !== 'object') {
      res.status(400).json({ error: 'Invalid IE configuration payload' });
      return;
    }
    const db = readDatabase();
    db.config = {
      ...db.config,
      ...incoming,
      lineA: { ...db.config.lineA, ...(incoming.lineA ?? {}) },
      lineB: { ...db.config.lineB, ...(incoming.lineB ?? {}) },
    };
    writeDatabase(db);
    res.json({ config: db.config });
  });

  // API: Update STD Manpower RF A-line & B-line data
  app.put('/api/std-manpower', (req, res) => {
    const incoming = req.body as StdManpowerData;
    if (!incoming || !Array.isArray(incoming.lineA) || !Array.isArray(incoming.lineB)) {
      res.status(400).json({ error: 'Invalid STD Manpower payload' });
      return;
    }
    const db = readDatabase();
    db.stdManpower = incoming;
    writeDatabase(db);
    res.json({ stdManpower: db.stdManpower });
  });

  // API: Update Mix-Model CT & 1W-4W Plan data
  app.put('/api/mix-model', (req, res) => {
    const incoming = req.body as MixModelData;
    if (!incoming || !incoming.block1 || !incoming.block2) {
      res.status(400).json({ error: 'Invalid Mix-Model payload' });
      return;
    }
    const db = readDatabase();
    db.mixModel = normalizeUnifiedMixData(incoming);
    writeDatabase(db);
    res.json({ mixModel: db.mixModel });
  });

  // API: Save or update a daily historical record
  app.post('/api/history', (req, res) => {
    const record = req.body as HistoricalRecord;
    if (!record || !record.date || typeof record.productionPlan !== 'number') {
      res.status(400).json({ error: 'Valid date and productionPlan are required' });
      return;
    }
    const db = readDatabase();
    const id = record.id || `rec_${record.date}`;
    const nextRecord: HistoricalRecord = { ...record, id };
    const existingIdx = db.history.findIndex((item) => item.date === nextRecord.date || item.id === id);
    if (existingIdx >= 0) {
      db.history[existingIdx] = nextRecord;
    } else {
      db.history.push(nextRecord);
    }
    db.history.sort((a, b) => a.date.localeCompare(b.date));
    writeDatabase(db);
    res.json({ history: db.history, saved: nextRecord });
  });

  // API: Delete historical record
  app.delete('/api/history/:id', (req, res) => {
    const { id } = req.params;
    const db = readDatabase();
    db.history = db.history.filter((item) => item.id !== id);
    writeDatabase(db);
    res.json({ history: db.history });
  });

  // API: Update full Leave Tracker state (thresholds + records)
  app.put('/api/leave-tracker', (req, res) => {
    const incoming = req.body as Partial<LeaveTrackerData>;
    if (!incoming || typeof incoming !== 'object') {
      res.status(400).json({ error: 'Invalid Leave Tracker payload' });
      return;
    }
    const db = readDatabase();
    db.leaveTracker = {
      control: {
        ...db.leaveTracker.control,
        ...(incoming.control ?? {}),
      },
      records: Array.isArray(incoming.records)
        ? [...incoming.records].sort((a, b) => a.date.localeCompare(b.date))
        : db.leaveTracker.records,
    };
    writeDatabase(db);
    res.json({ leaveTracker: db.leaveTracker });
  });

  // API: Add or update daily Leave & Manpower Compliance record
  app.post('/api/leave-tracker/record', (req, res) => {
    const record = req.body as LeaveDailyRecord;
    if (!record || !record.date) {
      res.status(400).json({ error: 'Valid date is required' });
      return;
    }
    const db = readDatabase();
    const id = record.id || `lv_${record.date}`;
    const nextRecord: LeaveDailyRecord = { ...record, id };
    const idx = db.leaveTracker.records.findIndex(
      (r) => r.date === nextRecord.date || r.id === id
    );
    if (idx >= 0) {
      db.leaveTracker.records[idx] = nextRecord;
    } else {
      db.leaveTracker.records.push(nextRecord);
    }
    db.leaveTracker.records.sort((a, b) => a.date.localeCompare(b.date));
    writeDatabase(db);
    res.json({ leaveTracker: db.leaveTracker });
  });

  // API: Delete Leave & Manpower Compliance record
  app.delete('/api/leave-tracker/record/:id', (req, res) => {
    const { id } = req.params;
    const db = readDatabase();
    db.leaveTracker.records = db.leaveTracker.records.filter((r) => r.id !== id);
    writeDatabase(db);
    res.json({ leaveTracker: db.leaveTracker });
  });

  // Mount Vite middleware in development, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IE Manpower Forecast server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
