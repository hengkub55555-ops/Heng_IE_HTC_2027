import { StdManpowerData } from '../types/manpower';

export const DEFAULT_STD_MANPOWER: StdManpowerData = {
  lineA: [
    { id: 'a_1a', no: '1', detail: 'Roll former (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 10 },
    { id: 'a_1b', no: '1', detail: 'Roll former (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 10 },

    { id: 'a_2a1', no: '2', detail: 'Inner Box line.1 (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 40 },
    { id: 'a_2a2', no: '2', detail: 'Inner Box line.2 (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 20 },
    { id: 'a_2b1', no: '2', detail: 'Inner Box line.1 (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 40 },
    { id: 'a_2b2', no: '2', detail: 'Inner Box line.2 (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 20 },

    { id: 'a_3a1', no: '3', detail: 'Cab pre-assy Line.1 (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 22 },
    { id: 'a_3a2', no: '3', detail: 'Cab pre-assy Line.2 (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 22 },
    { id: 'a_3b1', no: '3', detail: 'Cab pre-assy Line.1 (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 22 },
    { id: 'a_3b2', no: '3', detail: 'Cab pre-assy Line.2 (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 22 },

    { id: 'a_4a1', no: '4', detail: 'Cabinet PU Foam line.1 (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 28 },
    { id: 'a_4a2', no: '4', detail: 'Cabinet PU Foam line.2 (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 14 },
    { id: 'a_4b1', no: '4', detail: 'Cabinet PU Foam line.1 (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 28 },
    { id: 'a_4b2', no: '4', detail: 'Cabinet PU Foam line.2 (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 14 },

    { id: 'a_5a', no: '5', detail: "System ass'y (Shift-A)", shift: 'Shift-A', level: 'DL', newStd: 29 },
    { id: 'a_5b', no: '5', detail: "System ass'y (Shift-B)", shift: 'Shift-B', level: 'DL', newStd: 29 },

    { id: 'a_6a', no: '6', detail: 'Vacuum & Assembly Door Maching (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 47 },
    { id: 'a_6b', no: '6', detail: 'Vacuum & Assembly Door Maching (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 47 },

    { id: 'a_7a', no: '7', detail: 'Cooling Test (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 8 },
    { id: 'a_7b', no: '7', detail: 'Cooling Test (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 8 },

    { id: 'a_8a', no: '8', detail: 'Fina&Packing 1 (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 42 },
    { id: 'a_8b', no: '8', detail: 'Fina&Packing 1 (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 42 },

    { id: 'a_spa', no: '', detail: 'Spare - B (Shift A)', shift: 'Shift-A', level: 'DL', newStd: 15, isSpare: true },
    { id: 'a_spb', no: '', detail: 'Spare - B (Shift B)', shift: 'Shift-B', level: 'DL', newStd: 15, isSpare: true },
  ],
  lineB: [
    { id: 'b_1a', no: '1', detail: 'Roll former (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 10 },
    { id: 'b_1b', no: '1', detail: 'Roll former (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 10 },

    { id: 'b_2a', no: '2', detail: 'Inner Box (Shift-A) (2 line)', shift: 'Shift-A', level: 'DL', newStd: 78 },
    { id: 'b_2b', no: '2', detail: 'Inner Box (Shift-B) (2 line)', shift: 'Shift-B', level: 'DL', newStd: 78 },

    { id: 'b_3a', no: '3', detail: 'Cab pre-assy 2 Line (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 58 },
    { id: 'b_3b', no: '3', detail: 'Cab pre-assy 2 Line (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 58 },

    { id: 'b_4a', no: '4', detail: 'Cabinet PU Foam 2 line (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 39 },
    { id: 'b_4b', no: '4', detail: 'Cabinet PU Foam 2 line (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 39 },

    { id: 'b_5a', no: '5', detail: 'Assembly (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 63 },
    { id: 'b_5b', no: '5', detail: 'Assembly (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 63 },

    { id: 'b_6a', no: '6', detail: "System ass'y & Vacuum (Shift-A)", shift: 'Shift-A', level: 'DL', newStd: 29 },
    { id: 'b_6b', no: '6', detail: "System ass'y & Vacuum (Shift-B)", shift: 'Shift-B', level: 'DL', newStd: 29 },

    { id: 'b_7a', no: '7', detail: 'Final Packing & Assembly Door (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 64 },
    { id: 'b_7b', no: '7', detail: 'Final Packing & Assembly Door (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 64 },

    { id: 'b_8a', no: '8', detail: 'Condenser (Shift-A)', shift: 'Shift-A', level: 'DL', newStd: 10 },
    { id: 'b_8b', no: '8', detail: 'Condenser (Shift-B)', shift: 'Shift-B', level: 'DL', newStd: 10 },

    { id: 'b_spa', no: '', detail: 'Spare - B (Shift A)', shift: 'Shift-A', level: 'DL', newStd: 17, isSpare: true },
    { id: 'b_spb', no: '', detail: 'Spare - B (Shift B)', shift: 'Shift-B', level: 'DL', newStd: 17, isSpare: true },
  ],
};
