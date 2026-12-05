import { GradeLevel } from '../types/assessment';

export type StemBlockCategory =
  | 'events'
  | 'motion'
  | 'control'
  | 'variables'
  | 'looks'
  | 'arduino'
  | 'flowchart';

export interface StemOrderBlock {
  id: string;
  label: string;
  category: StemBlockCategory;
  indent?: boolean;
}

export interface ScratchOrderTask {
  id: string;
  type: 'scratch_order';
  grade: Extract<GradeLevel, 'grade3' | 'grade4' | 'grade5' | 'grade6'>;
  unitLabel: string;
  title: string;
  prompt: string;
  hatLabel?: string;
  blocks: StemOrderBlock[];
  correctOrder: string[];
  explanation: string;
}

export interface ExcelFormulaTask {
  id: string;
  type: 'excel_formula';
  grade: Extract<GradeLevel, 'grade3' | 'grade4' | 'grade5' | 'grade6'>;
  unitLabel: string;
  title: string;
  prompt: string;
  tableTitle: string;
  headers: string[];
  rows: string[][];
  targetRowIndex: number;
  targetColIndex: number;
  targetCellRef: string;
  formulaTokens: string[];
  acceptedFormulas: string[];
  computedResult: string;
  explanation: string;
}

export interface ArduinoPinPair {
  id: string;
  pinLabel: string;
  pinRoleHint: string;
  componentLabel: string;
  wireColor: 'emerald' | 'amber' | 'rose' | 'sky' | 'indigo';
}

export interface ArduinoMatchTask {
  id: string;
  type: 'arduino_match';
  grade: Extract<GradeLevel, 'grade3' | 'grade4' | 'grade5' | 'grade6'>;
  unitLabel: string;
  title: string;
  prompt: string;
  pairs: ArduinoPinPair[];
  explanation: string;
}

export type StemLabTask = ScratchOrderTask | ExcelFormulaTask | ArduinoMatchTask;

export function isStemLabSupportedGrade(grade: GradeLevel): boolean {
  return grade === 'grade3' || grade === 'grade4' || grade === 'grade5' || grade === 'grade6';
}

export const STEM_LAB_TASKS: StemLabTask[] = [
  // =========================================================================
  // GRADE 3 TASKS (Scratch Blocks + Excel Formula + Hardware/Circuit Intro)
  // =========================================================================
  {
    id: 'g3-stem-scratch-1',
    type: 'scratch_order',
    grade: 'grade3',
    unitLabel: 'Unit 13–14 · Scratch & Games',
    title: 'Catch the Apple Startup Script',
    prompt:
      'Drag or move the Scratch blocks into the exact order to reset the sprite and set starting variables when the Green Flag is clicked.',
    hatLabel: 'when [Green Flag] clicked',
    blocks: [
      { id: 'b1', label: 'go to x: 0  y: 0', category: 'motion' },
      { id: 'b2', label: 'set size to 100 %', category: 'looks' },
      { id: 'b3', label: 'set [Score] to 0', category: 'variables' },
      { id: 'b4', label: 'set [Speed] to -5', category: 'variables' },
    ],
    correctOrder: ['b1', 'b2', 'b3', 'b4'],
    explanation:
      'Resetting position (x: 0, y: 0) and size (100%) prepares the Stage first, then Score is set to 0 and Speed to -5 so the apple falls downward cleanly.',
  },
  {
    id: 'g3-stem-scratch-2',
    type: 'scratch_order',
    grade: 'grade3',
    unitLabel: 'Unit 12–13 · Efficient Algorithms',
    title: 'Concise Square Loop in Scratch',
    prompt:
      'Build an efficient Scratch script that draws a square cleanly using a Repeat loop instead of repeating steps four separate times.',
    hatLabel: 'when [Green Flag] clicked',
    blocks: [
      { id: 'sq1', label: 'erase all', category: 'looks' },
      { id: 'sq2', label: 'repeat (4)', category: 'control' },
      { id: 'sq3', label: 'move 50 steps', category: 'motion', indent: true },
      { id: 'sq4', label: 'turn right 90 degrees', category: 'motion', indent: true },
    ],
    correctOrder: ['sq1', 'sq2', 'sq3', 'sq4'],
    explanation:
      'Putting move and turn inside repeat (4) makes the algorithm concise and efficient: it walks one side and turns 90 degrees four times.',
  },
  {
    id: 'g3-stem-excel-1',
    type: 'excel_formula',
    grade: 'grade3',
    unitLabel: 'Unit 8–9 · Excel Summary Tables',
    title: 'Total Students Using AutoSum Formula',
    prompt:
      'Build the Excel formula in cell B6 to add up the total number of students from B2 to B5.',
    tableTitle: 'Class Favourite Sport Survey',
    headers: ['Favourite Sport', 'Number of Students'],
    rows: [
      ['Football', '8'],
      ['Basketball', '5'],
      ['Swimming', '4'],
      ['Tennis', '3'],
      ['Total', '?'],
    ],
    targetRowIndex: 4,
    targetColIndex: 1,
    targetCellRef: 'B6',
    formulaTokens: ['=', 'SUM(', 'AVERAGE(', 'MAX(', 'B2:B5', 'A2:A5', ')'],
    acceptedFormulas: ['=SUM(B2:B5)'],
    computedResult: '20',
    explanation:
      'Every Excel formula starts with =. Using =SUM(B2:B5) adds 8 + 5 + 4 + 3 to calculate the exact total of 20 students.',
  },
  {
    id: 'g3-stem-arduino-1',
    type: 'arduino_match',
    grade: 'grade3',
    unitLabel: 'Unit 2 & 4 · Devices & Signals',
    title: 'Connect Each Device to Its Signal Role',
    prompt:
      'Practice matching hardware & sensor connections cleanly before moving up to Arduino boards: link each device to what it sends or produces.',
    pairs: [
      {
        id: 'g3-p1',
        pinLabel: 'Light / Temp Sensor',
        pinRoleHint: 'Automatic Input',
        componentLabel: 'Measures room brightness or heat automatically',
        wireColor: 'emerald',
      },
      {
        id: 'g3-p2',
        pinLabel: 'Touchscreen Display',
        pinRoleHint: 'Dual I/O Port',
        componentLabel: 'Sends finger taps IN and shows pictures OUT',
        wireColor: 'sky',
      },
      {
        id: 'g3-p3',
        pinLabel: 'USB Flash Drive',
        pinRoleHint: 'Portable Storage',
        componentLabel: 'Saves Scratch projects to carry between computers',
        wireColor: 'amber',
      },
      {
        id: 'g3-p4',
        pinLabel: 'Classroom Speakers',
        pinRoleHint: 'Audio Output',
        componentLabel: 'Plays sound alerts out of the computer',
        wireColor: 'indigo',
      },
    ],
    explanation:
      'Sensors gather data automatically, a touchscreen works for both Input and Output, USB drives provide Storage, and speakers are Output devices.',
  },

  // =========================================================================
  // GRADE 4 TASKS (Arduino Pins + Arduino Sketch Order + Excel Formula)
  // =========================================================================
  {
    id: 'g4-stem-arduino-1',
    type: 'arduino_match',
    grade: 'grade4',
    unitLabel: 'Unit 13 & 16 · Arduino Traffic Light & PWM',
    title: 'Wire the Arduino Traffic Light & PWM Pin',
    prompt:
      'Match each Arduino pin from your Grade 4 lab to the exact Traffic Light LED or ground connection it drives safely.',
    pairs: [
      {
        id: 'g4-p1',
        pinLabel: 'Digital Pin 8',
        pinRoleHint: 'OUTPUT',
        componentLabel: 'Green LED (Go) with protective resistor',
        wireColor: 'emerald',
      },
      {
        id: 'g4-p2',
        pinLabel: 'Digital Pin 9 (~PWM)',
        pinRoleHint: 'OUTPUT / analogWrite',
        componentLabel: 'Yellow LED (Prepare) + PWM dimming support',
        wireColor: 'amber',
      },
      {
        id: 'g4-p3',
        pinLabel: 'Digital Pin 10',
        pinRoleHint: 'OUTPUT',
        componentLabel: 'Red LED (Stop) with protective resistor',
        wireColor: 'rose',
      },
      {
        id: 'g4-p4',
        pinLabel: 'GND Pin',
        pinRoleHint: '0V Return Rail',
        componentLabel: 'Short (-) cathode leg of every LED',
        wireColor: 'sky',
      },
    ],
    explanation:
      'In the Grade 4 Traffic Light project, Green connects to pin 8, Yellow to pin 9, Red to pin 10, and every LED short cathode (-) leg returns to GND.',
  },
  {
    id: 'g4-stem-arduino-2',
    type: 'arduino_match',
    grade: 'grade4',
    unitLabel: 'Unit 10 & 18 · Polarity & Pushbutton Resistors',
    title: 'LED Polarity & Resistor Safety Board',
    prompt:
      'Connect each electronics part or setting to its exact job in a safe Arduino pushbutton + LED breadboard circuit.',
    pairs: [
      {
        id: 'g4-r1',
        pinLabel: 'LED Long Leg (+)',
        pinRoleHint: 'Anode',
        componentLabel: 'Connects toward signal pin after the resistor',
        wireColor: 'rose',
      },
      {
        id: 'g4-r2',
        pinLabel: '220-ohm Resistor',
        pinRoleHint: 'Series Protection',
        componentLabel: 'Limits current so the LED does not burn out',
        wireColor: 'amber',
      },
      {
        id: 'g4-r3',
        pinLabel: '10k-ohm Pull-Down',
        pinRoleHint: 'External Button Resistor',
        componentLabel: 'Keeps released button cleanly at LOW (0)',
        wireColor: 'sky',
      },
      {
        id: 'g4-r4',
        pinLabel: 'INPUT_PULLUP',
        pinRoleHint: 'Internal Resistor Mode',
        componentLabel: 'Inverted logic: pressed button reads LOW',
        wireColor: 'indigo',
      },
    ],
    explanation:
      'The LED long leg is the Anode (+), a 220-ohm resistor protects the LED, a 10k-ohm pull-down stops floating noise, and INPUT_PULLUP flips pressed state to LOW.',
  },
  {
    id: 'g4-stem-order-1',
    type: 'scratch_order',
    grade: 'grade4',
    unitLabel: 'Unit 11 · Arduino IDE Blinking LED',
    title: 'Sequence a Blinking LED Arduino Sketch',
    prompt:
      'Arrange the Arduino code blocks in execution order—starting with pin variable declaration, setup(), and one full blink inside loop().',
    hatLabel: 'Arduino Uno Sketch · Pin 8 LED',
    blocks: [
      { id: 'g4-b1', label: 'int ledPin = 8;', category: 'variables' },
      { id: 'g4-b2', label: 'void setup() { pinMode(ledPin, OUTPUT); }', category: 'arduino' },
      { id: 'g4-b3', label: 'digitalWrite(ledPin, HIGH);', category: 'motion', indent: true },
      { id: 'g4-b4', label: 'delay(1000);', category: 'control', indent: true },
      { id: 'g4-b5', label: 'digitalWrite(ledPin, LOW);', category: 'motion', indent: true },
    ],
    correctOrder: ['g4-b1', 'g4-b2', 'g4-b3', 'g4-b4', 'g4-b5'],
    explanation:
      'First declare int ledPin = 8, configure pinMode(..., OUTPUT) once inside setup(), then turn the LED HIGH, wait 1000 ms (1 second), and turn it LOW.',
  },
  {
    id: 'g4-stem-excel-1',
    type: 'excel_formula',
    grade: 'grade4',
    unitLabel: 'Unit 4 & Data Lab · Spreadsheet Totals',
    title: 'Calculate Total Lab Points with =SUM()',
    prompt:
      'Assemble the Excel formula in cell B6 to calculate the total points earned across all four Tinkercad & Keyboard lab tasks.',
    tableTitle: 'Grade 4 Lab Score Tracker',
    headers: ['Lab Activity', 'Points'],
    rows: [
      ['Keyboard Shortcuts', '10'],
      ['Word Page Layout', '12'],
      ['Arduino Blinking LED', '15'],
      ['Tinkercad 3D Model', '13'],
      ['Total Score', '?'],
    ],
    targetRowIndex: 4,
    targetColIndex: 1,
    targetCellRef: 'B6',
    formulaTokens: ['=', 'SUM(', 'AVERAGE(', 'B2:B5', 'A2:A5', ')'],
    acceptedFormulas: ['=SUM(B2:B5)'],
    computedResult: '50',
    explanation:
      '=SUM(B2:B5) adds 10 + 12 + 15 + 13 to return 50 total lab points automatically.',
  },

  // =========================================================================
  // GRADE 5 TASKS (Excel =SUM / =AVERAGE + Potentiometer Wiring + Code Order)
  // =========================================================================
  {
    id: 'g5-stem-excel-1',
    type: 'excel_formula',
    grade: 'grade5',
    unitLabel: 'Unit 11 · Spreadsheets: SUM & AVERAGE',
    title: 'Find Class Total Score (=SUM)',
    prompt:
      'Build the spreadsheet formula in cell B6 to calculate the sum of all student quiz scores in cells B2 through B5.',
    tableTitle: 'ICT Quiz Results (Class 5A)',
    headers: ['Student', 'Quiz Score'],
    rows: [
      ['Amina', '80'],
      ['Bilal', '90'],
      ['Zayd', '70'],
      ['Hana', '100'],
      ['Class Total', '?'],
    ],
    targetRowIndex: 4,
    targetColIndex: 1,
    targetCellRef: 'B6',
    formulaTokens: ['=', 'SUM(', 'AVERAGE(', 'MAX(', 'B2:B5', 'B2:B4', ')'],
    acceptedFormulas: ['=SUM(B2:B5)'],
    computedResult: '340',
    explanation:
      '=SUM(B2:B5) adds cells B2, B3, B4, and B5 (80 + 90 + 70 + 100 = 340) and updates automatically if any student score changes.',
  },
  {
    id: 'g5-stem-excel-2',
    type: 'excel_formula',
    grade: 'grade5',
    unitLabel: 'Unit 11 · Spreadsheets: Mean Score',
    title: 'Calculate Mean Score (=AVERAGE)',
    prompt:
      'Now assemble the formula in cell B6 to compute the average (mean) score of the four measurements in B2:B5.',
    tableTitle: 'Statistical Investigation Readings',
    headers: ['Team', 'Reaction Score'],
    rows: [
      ['Team North', '80'],
      ['Team South', '90'],
      ['Team East', '70'],
      ['Team West', '100'],
      ['Mean Average', '?'],
    ],
    targetRowIndex: 4,
    targetColIndex: 1,
    targetCellRef: 'B6',
    formulaTokens: ['=', 'AVERAGE(', 'SUM(', 'MIN(', 'B2:B5', 'A2:A5', ')'],
    acceptedFormulas: ['=AVERAGE(B2:B5)'],
    computedResult: '85',
    explanation:
      '=AVERAGE(B2:B5) computes the arithmetic mean of cells B2 through B5: 340 divided by 4 equals 85.',
  },
  {
    id: 'g5-stem-arduino-1',
    type: 'arduino_match',
    grade: 'grade5',
    unitLabel: 'Unit 19, 22 & 23 · Potentiometer & Pushbuttons',
    title: 'Wire the Potentiometer & Parallel LED Circuit',
    prompt:
      'Connect every potentiometer terminal and Arduino pin to its proper breadboard destination.',
    pairs: [
      {
        id: 'g5-p1',
        pinLabel: 'Outer Terminal 1',
        pinRoleHint: 'Power Side',
        componentLabel: '5V (+ Power Rail) from Arduino',
        wireColor: 'rose',
      },
      {
        id: 'g5-p2',
        pinLabel: 'Middle Pin (Wiper)',
        pinRoleHint: 'Variable Output',
        componentLabel: 'Feeds parallel 220-ohm LED branches & buzzer',
        wireColor: 'amber',
      },
      {
        id: 'g5-p3',
        pinLabel: 'Outer Terminal 2',
        pinRoleHint: 'Reference Side',
        componentLabel: 'Shared Common GND Rail (0V)',
        wireColor: 'sky',
      },
      {
        id: 'g5-p4',
        pinLabel: 'Pin 9 (~PWM)',
        pinRoleHint: 'analogWrite(9, val)',
        componentLabel: 'Fades LED smoothly between 0 and 255',
        wireColor: 'emerald',
      },
    ],
    explanation:
      'On a potentiometer, the two outer terminals connect to 5V and GND, while the middle wiper delivers variable output to parallel LEDs and the buzzer.',
  },
  {
    id: 'g5-stem-order-1',
    type: 'scratch_order',
    grade: 'grade5',
    unitLabel: 'Unit 13 · Five Stages of Statistical Investigation',
    title: 'Order the 5 Investigation Stages',
    prompt:
      'Drag or move the five investigation stages into the exact order used when researching data in Grade 5 ICT.',
    hatLabel: 'Statistical Investigation Pipeline',
    blocks: [
      { id: 'st1', label: 'Plan: Define question, variables & group', category: 'events' },
      { id: 'st2', label: 'Collect: Gather polls, tallies or measurements', category: 'motion' },
      { id: 'st3', label: 'Inspect: Spot typos, duplicates & outliers', category: 'control' },
      { id: 'st4', label: 'Understand: Build summary tables & charts', category: 'looks' },
      { id: 'st5', label: 'Conclude: Answer question using evidence', category: 'variables' },
    ],
    correctOrder: ['st1', 'st2', 'st3', 'st4', 'st5'],
    explanation:
      'Remember the 5 stages in exact order: Plan -> Collect -> Inspect -> Understand -> Conclude.',
  },

  // =========================================================================
  // GRADE 6 TASKS (Score Range =MAX-MIN + Analog map() Wiring + Flowcharts)
  // =========================================================================
  {
    id: 'g6-stem-excel-1',
    type: 'excel_formula',
    grade: 'grade6',
    unitLabel: 'Unit 10 · Spreadsheets: Score Range',
    title: 'Build the Score Range Formula (=MAX-MIN)',
    prompt:
      'Build the Excel formula in cell B6 that finds the score range (difference between highest and lowest scores) across B2:B5.',
    tableTitle: 'Grade 6 Robotics Test Results',
    headers: ['Student', 'Test Score'],
    rows: [
      ['Omar', '72'],
      ['Lina', '96'],
      ['Tariq', '68'],
      ['Mariam', '88'],
      ['Score Range', '?'],
    ],
    targetRowIndex: 4,
    targetColIndex: 1,
    targetCellRef: 'B6',
    formulaTokens: ['=', 'MAX(B2:B5)', 'MIN(B2:B5)', 'SUM(B2:B5)', '-', '+'],
    acceptedFormulas: ['=MAX(B2:B5)-MIN(B2:B5)'],
    computedResult: '28',
    explanation:
      'Score Range subtracts the lowest score from the highest score: =MAX(B2:B5)-MIN(B2:B5) gives 96 - 68 = 28.',
  },
  {
    id: 'g6-stem-excel-2',
    type: 'excel_formula',
    grade: 'grade6',
    unitLabel: 'Unit 10 · Spreadsheets: Highest Score',
    title: 'Find the Highest Score (=MAX)',
    prompt:
      'Assemble the Excel function in cell B6 to automatically pick out the single highest reading in B2:B5.',
    tableTitle: 'Sensor Calibration Trials',
    headers: ['Trial', 'Light Reading'],
    rows: [
      ['Trial 1', '410'],
      ['Trial 2', '895'],
      ['Trial 3', '640'],
      ['Trial 4', '730'],
      ['Peak Reading', '?'],
    ],
    targetRowIndex: 4,
    targetColIndex: 1,
    targetCellRef: 'B6',
    formulaTokens: ['=', 'MAX(', 'MIN(', 'AVERAGE(', 'B2:B5', ')'],
    acceptedFormulas: ['=MAX(B2:B5)'],
    computedResult: '895',
    explanation:
      '=MAX(B2:B5) scans cells B2 through B5 and returns the highest reading, 895.',
  },
  {
    id: 'g6-stem-arduino-1',
    type: 'arduino_match',
    grade: 'grade6',
    unitLabel: 'Unit 16–21 · Analog, map() & Piezo Buzzer',
    title: 'Wire the Analog Dimmer & Buzzer Lab',
    prompt:
      'Connect each Arduino pin from the Grade 6 Analog & Melodies labs to the exact hardware part and value range it handles.',
    pairs: [
      {
        id: 'g6-p1',
        pinLabel: 'Analog Pin A0',
        pinRoleHint: 'analogRead(A0)',
        componentLabel: 'Potentiometer middle pin (reads 0 to 1023)',
        wireColor: 'sky',
      },
      {
        id: 'g6-p2',
        pinLabel: 'PWM Pin ~9',
        pinRoleHint: 'analogWrite(9, b)',
        componentLabel: 'LED brightness via map() (0 to 255)',
        wireColor: 'emerald',
      },
      {
        id: 'g6-p3',
        pinLabel: 'Digital Pin 8',
        pinRoleHint: 'tone(8, NOTE_C4)',
        componentLabel: 'Passive Piezo Buzzer using pitches.h',
        wireColor: 'amber',
      },
      {
        id: 'g6-p4',
        pinLabel: 'Common GND',
        pinRoleHint: '0V Shared Return',
        componentLabel: 'Ground leg of potentiometer, buzzer & LEDs',
        wireColor: 'indigo',
      },
    ],
    explanation:
      'Pin A0 reads 0–1023 from the potentiometer middle pin, map() scales it to 0–255 for PWM pin ~9, pin 8 drives the buzzer with tone(), and all share common GND.',
  },
  {
    id: 'g6-stem-order-1',
    type: 'scratch_order',
    grade: 'grade6',
    unitLabel: 'Unit 5–6 · Flowcharts & Age-Check Algorithm',
    title: 'Sequence the Age-Check Flowchart Algorithm',
    prompt:
      'Put the five flowchart blocks in the right order from Start to End so the decision checks Age >= 10 properly.',
    hatLabel: 'Flowchart Algorithm · Standard Shapes',
    blocks: [
      { id: 'fl1', label: 'Start (Oval)', category: 'events' },
      { id: 'fl2', label: 'Input: Enter age (Parallelogram)', category: 'looks' },
      { id: 'fl3', label: 'Decision: Is Age >= 10? (Diamond)', category: 'control' },
      { id: 'fl4', label: 'Output: Show Welcome / Too young (Parallelogram)', category: 'motion', indent: true },
      { id: 'fl5', label: 'End (Oval)', category: 'variables' },
    ],
    correctOrder: ['fl1', 'fl2', 'fl3', 'fl4', 'fl5'],
    explanation:
      'A standard flowchart begins with Start (Oval), takes Input (Parallelogram), checks the condition in a Decision (Diamond), outputs the result, and finishes at End (Oval).',
  },
  {
    id: 'g6-stem-order-2',
    type: 'scratch_order',
    grade: 'grade6',
    unitLabel: 'Unit 18 · Analog map() Pipeline',
    title: 'Order the Potentiometer-to-LED Data Flow',
    prompt:
      'Order the four Arduino loop() steps that turn a knob reading into live LED brightness and print it to the Serial Monitor.',
    hatLabel: 'void loop() · Analog to PWM',
    blocks: [
      { id: 'mp1', label: 'sensorValue = analogRead(A0);', category: 'arduino' },
      { id: 'mp2', label: 'brightness = map(sensorValue, 0, 1023, 0, 255);', category: 'variables' },
      { id: 'mp3', label: 'analogWrite(9, brightness);', category: 'motion' },
      { id: 'mp4', label: 'Serial.println(sensorValue);', category: 'looks' },
    ],
    correctOrder: ['mp1', 'mp2', 'mp3', 'mp4'],
    explanation:
      'First read A0 (0–1023), convert it with map() into 0–255, send that brightness to PWM pin 9 with analogWrite(), and log the value with Serial.println().',
  },
];

export function getStemLabTasksForGrade(grade: GradeLevel): StemLabTask[] {
  return STEM_LAB_TASKS.filter((task) => task.grade === grade);
}
