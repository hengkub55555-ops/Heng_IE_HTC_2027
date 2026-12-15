import { MixModelData } from '../types/manpower';

export const DEFAULT_MIX_MODEL_DATA: MixModelData = {
  workingDaysPerWeek: 6,
  planBasis: 'daily',
  baselineMixCtSec: 209.67, // Unified Block 1 & 2 standard W1 weighted CT
  lineA: {
    id: 'lineA',
    name: 'Line A · 172 UPH (1Door / TM / FUF)',
    efficiency: 100,
    linkToMasterPlan: false,
    models: [
      { id: 'la_1d150', modelName: '1Door 150', ctSec: 16.8, w1: 650, w2: 620, w3: 600, w4: 580 },
      { id: 'la_1d190', modelName: '1Door 190', ctSec: 18.2, w1: 650, w2: 620, w3: 600, w4: 580 },
      { id: 'la_tm545', modelName: 'TM545', ctSec: 20.93, w1: 580, w2: 560, w3: 550, w4: 540 },
      { id: 'la_tm595', modelName: 'TM595', ctSec: 21.5, w1: 550, w2: 540, w3: 530, w4: 520 },
      { id: 'la_tm10', modelName: 'TM 10', ctSec: 22.4, w1: 450, w2: 480, w3: 500, w4: 520 },
      { id: 'la_tm12', modelName: 'TM 12', ctSec: 23.8, w1: 404, w2: 434, w3: 454, w4: 474 },
      { id: 'la_fuf', modelName: 'FUF 14,18,22', ctSec: 28.5, w1: 250, w2: 280, w3: 300, w4: 320 },
    ],
  },
  block1: {
    id: 'block1',
    name: 'Line B · Block 1 & 2 Unified (Eff 80% / 70%)',
    efficiency: 80,
    linkToMasterPlan: true,
    models: [
      { id: 'b1_tm19', modelName: 'TM19/21', ctSec: 185.44, w1: 1500, w2: 1400, w3: 1400, w4: 1150 },
      { id: 'b1_tm14', modelName: 'TM14', ctSec: 185.44, w1: 1200, w2: 1150, w3: 1000, w4: 1200 },
      { id: 'b1_bmtd', modelName: 'BM TD', ctSec: 65.84, w1: 300, w2: 300, w3: 500, w4: 800 },
      { id: 'b1_bm', modelName: 'BM', ctSec: 22.2, w1: 560, w2: 540, w3: 0, w4: 0 },
      { id: 'b1_tdoor', modelName: 'T-Door', ctSec: 477.88, w1: 1200, w2: 1350, w3: 1200, w4: 1060 },
      { id: 'b1_sbs', modelName: 'SBS', ctSec: 105.48, w1: 1100, w2: 900, w3: 800, w4: 1350 },
      { id: 'b1_tdice', modelName: 'T-Door ice', ctSec: 254.57, w1: 140, w2: 360, w3: 1100, w4: 440 },
    ],
  },
  block2: {
    id: 'block2',
    name: 'Block 2 · Line B Sub-2 (Eff 70%)',
    efficiency: 70,
    linkToMasterPlan: true,
    models: [
      { id: 'b2_tm19', modelName: 'TM19/21', ctSec: 185.44, w1: 1500, w2: 1400, w3: 1400, w4: 1150 },
      { id: 'b2_tm14', modelName: 'TM14', ctSec: 185.44, w1: 1200, w2: 1150, w3: 1000, w4: 1200 },
      { id: 'b2_bmtd', modelName: 'BM TD', ctSec: 65.84, w1: 300, w2: 300, w3: 500, w4: 800 },
      { id: 'b2_bm', modelName: 'BM', ctSec: 22.2, w1: 560, w2: 540, w3: 0, w4: 0 },
      { id: 'b2_tdoor', modelName: 'T-Door', ctSec: 477.88, w1: 1200, w2: 1350, w3: 1200, w4: 1060 },
      { id: 'b2_sbs', modelName: 'SBS', ctSec: 105.48, w1: 1100, w2: 900, w3: 800, w4: 1350 },
      { id: 'b2_tdice', modelName: 'T-Door ice', ctSec: 254.57, w1: 140, w2: 360, w3: 1100, w4: 440 },
    ],
  },
};
