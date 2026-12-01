import { ChecklistItem, RevisionUnit, StrandInfo, VocabularyTerm } from '../types/assessment';

export const GRADE1_STRANDS: StrandInfo[] = [
  {
    id: 'g1_parts_controls',
    code: 'S1',
    title: 'Computer Parts, Mouse & Keys',
    shortTitle: 'Parts & Keys',
    units: [1, 2, 3],
    description:
      'Main computer parts (monitor, keyboard, mouse, CPU, speakers), mouse/touchpad actions, and key functions.',
  },
  {
    id: 'g1_paint_files',
    code: 'S2',
    title: 'Paint, Tux Paint & Folders',
    shortTitle: 'Paint & Folders',
    units: [4, 5],
    description:
      'Drawing and colouring tools in Paint and Tux Paint (stamps, fill, shapes), creating folders, and saving files.',
  },
  {
    id: 'g1_uses_devices',
    code: 'S3',
    title: 'Computer Uses, Apps & Devices',
    shortTitle: 'Apps & Devices',
    units: [6, 7, 8],
    description:
      'Four main uses of computers, programs and apps, computing devices (smartwatch, sales terminal, fitness tracker), and data.',
  },
  {
    id: 'g1_data_tables_net',
    code: 'S4',
    title: 'Sorting, Tables, Graphs & Networks',
    shortTitle: 'Data & Networks',
    units: [9, 10, 11],
    description:
      'Sorting and ordering (1–5, A–Z), Excel tables (rows, columns, cells) and bar graphs, and Softros LAN Messenger.',
  },
  {
    id: 'g1_algo_commands',
    code: 'S5',
    title: 'Algorithms, Sequencing & Directions',
    shortTitle: 'Algorithms',
    units: [12, 13, 14],
    description:
      'Step-by-step algorithms, sequencing daily routines in order, and directional commands (Forward, Backward, Left, Right, N/S/E/W).',
  },
  {
    id: 'g1_coding_debug',
    code: 'S6',
    title: 'ScratchJr, Coding & Debugging',
    shortTitle: 'Coding & Debug',
    units: [15, 16, 17, 18],
    description:
      'ScratchJr sprites, Green Flag, Grow/Shrink/Set Speed/Go to Page, debugging mistakes in 5 steps, Code.org, Rapid Router, and Lightbot.',
  },
];

export const GRADE1_REVISION_UNITS: RevisionUnit[] = [
  {
    unitNumber: 1,
    strandId: 'g1_parts_controls',
    part: 'ICT',
    title: 'Parts of a Computer',
    summary:
      'A computer is an electronic machine that helps us learn, work, draw, and find information using five main parts.',
    keyPoints: [
      'Monitor: shows pictures, words, and videos.',
      'Keyboard: used to type letters, numbers, and symbols.',
      'Mouse: used to point, click, and select things.',
      'CPU (system unit): helps the computer process information — it is like the computer\'s brain.',
      'Speakers: allow us to hear sounds from the computer.',
    ],
    comparisonTable: {
      headers: ['Part', 'What it does'],
      rows: [
        ['Monitor', 'Shows pictures, words, and videos'],
        ['Keyboard', 'Types letters, numbers, and symbols'],
        ['Mouse', 'Points, clicks, and selects things'],
        ['CPU (system unit)', 'Processes information (the computer\'s brain)'],
        ['Speakers', 'Lets us hear sounds from the computer'],
      ],
    },
    examTip: 'Remember: the Monitor shows pictures and words, while the CPU is the computer\'s brain.',
  },
  {
    unitNumber: 2,
    strandId: 'g1_parts_controls',
    part: 'ICT',
    title: 'Using the Mouse and Touchpad',
    summary:
      'We control the pointer on the screen using mouse actions or the flat touchpad on a laptop.',
    keyPoints: [
      'Click: press the left mouse button once to select something.',
      'Double-click: press the left mouse button twice quickly to open something.',
      'Drag: hold the mouse button and move an item.',
      'Scroll: move up or down a page.',
      'Touchpad: the flat pad on a laptop used to move the pointer and select items.',
    ],
    comparisonTable: {
      headers: ['Action', 'How it works'],
      rows: [
        ['Click', 'Press left button once to select'],
        ['Double-click', 'Press left button twice quickly to open'],
        ['Drag', 'Hold the mouse button and move an item'],
        ['Scroll / Touchpad', 'Move up or down a page / Laptop pointer pad'],
      ],
    },
    examTip: 'One click selects an item; two quick clicks (double-click) open it.',
  },
  {
    unitNumber: 3,
    strandId: 'g1_parts_controls',
    part: 'ICT',
    title: 'Important Keyboard Keys',
    summary:
      'Special keys on the keyboard help us add spaces, start new lines, fix typing mistakes, and type capital letters.',
    keyPoints: [
      'Spacebar: makes a space between words.',
      'Enter: moves to a new line or confirms an action.',
      'Backspace: deletes the letter before the cursor.',
      'Caps Lock: changes letters between CAPITAL and small letters.',
    ],
    comparisonTable: {
      headers: ['Key', 'Function'],
      rows: [
        ['Spacebar', 'Makes a space between words'],
        ['Enter', 'Moves to a new line or confirms an action'],
        ['Backspace', 'Deletes the letter before the cursor'],
        ['Caps Lock', 'Changes between CAPITAL and small letters'],
      ],
    },
    examTip: 'Use Backspace to erase the letter right before the cursor, and Spacebar to put a gap between words.',
  },
  {
    unitNumber: 4,
    strandId: 'g1_paint_files',
    part: 'ICT',
    title: 'Paint and Tux Paint',
    summary:
      'Paint and Tux Paint are computer programs used to draw and colour pictures, such as combining shapes and stamps into a safari scene.',
    keyPoints: [
      'Pencil / Brush draws lines and pictures; Lines tool draws straight lines.',
      'Eraser removes unwanted parts of a picture; Fill fills an area or shape with colour.',
      'Shapes draws circles, squares, rectangles, and triangles; Colour palette lets us choose colours.',
      'Stamps add ready-made pictures in Tux Paint; Text tool lets us write words on a picture.',
      'We can combine drawing tools, shapes, and stamps to make one complete picture (such as a safari scene).',
    ],
    comparisonTable: {
      headers: ['Tool', 'What it does'],
      rows: [
        ['Pencil / Brush / Lines', 'Draws lines and pictures / Straight lines'],
        ['Eraser / Fill', 'Removes unwanted parts / Fills a shape with colour'],
        ['Shapes / Colour palette', 'Draws circles, squares, triangles / Picks colours'],
        ['Stamps / Text tool', 'Adds ready-made Tux Paint pictures / Writes words'],
      ],
    },
    examTip: 'Stamps are the special Tux Paint tool that puts ready-made pictures (like animals in a safari scene) right onto your drawing.',
  },
  {
    unitNumber: 5,
    strandId: 'g1_paint_files',
    part: 'ICT',
    title: 'Files and Folders',
    summary:
      'A file keeps our work on a computer, and a folder keeps files organised just like a box keeps things together.',
    keyPoints: [
      'A file is where we keep our work on a computer; a folder keeps files organised.',
      'To create a folder: 1. Right-click on an empty space, 2. Choose New then Folder, 3. Type the folder name, 4. Press Enter.',
      'To save work: click Save or Save As, choose where to keep the file, type a name, and click Save.',
    ],
    examTip: 'Remember the 4 steps to make a new folder: Right-click -> New -> Folder -> Type name & press Enter.',
  },
  {
    unitNumber: 6,
    strandId: 'g1_uses_devices',
    part: 'ICT',
    title: 'Uses of Computers',
    summary:
      'People use computers every day in four main ways: for fun, to talk or message, to make things, and to find out things.',
    keyPoints: [
      'For fun: playing games, listening to music, and watching videos.',
      'To talk or message: sending messages and making video calls.',
      'To make things: drawing pictures and creating documents.',
      'To find out things: searching for information and learning new facts.',
    ],
    comparisonTable: {
      headers: ['Main Use', 'Examples'],
      rows: [
        ['For fun', 'Playing games, listening to music, watching videos'],
        ['To talk or message', 'Sending messages and making video calls'],
        ['To make things', 'Drawing pictures and creating documents'],
        ['To find out things', 'Searching for information and learning new facts'],
      ],
    },
    examTip: 'Make sure you can name all 4 main uses of computers and give one example for each!',
  },
  {
    unitNumber: 7,
    strandId: 'g1_uses_devices',
    part: 'ICT',
    title: 'Computer Programs and Apps',
    summary:
      'A program is a set of instructions that tells a computer what to do, and an app is another name for a program.',
    keyPoints: [
      'A program is a set of instructions that tells a computer what to do.',
      'An app is another name for a program.',
      'Drawing apps help us make pictures; games let us play.',
      'Messaging apps help us talk to people; search programs help us find information.',
    ],
    examTip: 'Remember: Program and App mean the same thing — instructions that tell the computer what to do.',
  },
  {
    unitNumber: 8,
    strandId: 'g1_uses_devices',
    part: 'ICT',
    title: 'Computing Devices and Data',
    summary:
      'A computing device is a machine that works with data — numbers, words, pictures, sounds, or videos — to answer questions.',
    keyPoints: [
      'Examples of computing devices: Smartphone (calls, messages, searching), Tablet (learning, drawing, games), Laptop (typing, learning, creating).',
      'More devices: Smartwatch (time & info), Sales terminal (processes shop sales), Fitness tracker (counts steps & activity).',
      'Data means information that we collect and use (numbers, words, pictures, sounds, or videos).',
      'Computing devices answer questions — a supermarket computer shows item prices, and a game shows the highest score.',
    ],
    comparisonTable: {
      headers: ['Computing Device', 'How it is used'],
      rows: [
        ['Smartphone / Tablet', 'Calls, messages, searching / Learning, drawing, games'],
        ['Laptop / Smartwatch', 'Typing, creating / Tells time and shows info'],
        ['Sales terminal / Fitness tracker', 'Processes shop sales / Counts steps and activity'],
      ],
    },
    examTip: 'A sales terminal in a shop and a fitness tracker on your wrist are both computing devices because they work with data!',
  },
  {
    unitNumber: 9,
    strandId: 'g1_data_tables_net',
    part: 'ICT',
    title: 'Sorting and Organising Data',
    summary:
      'Sorting groups items that share something in common, while organising puts items into a clear number or letter order.',
    keyPoints: [
      'Sorting means grouping things that have something in common (like all red objects together and all blue objects together).',
      'Organising means arranging things in a particular order.',
      'Smallest to largest: 1, 2, 3, 4, 5; Largest to smallest: 5, 4, 3, 2, 1.',
      'Alphabetical order (A to Z): A, B, C, D, E; Reverse alphabetical order (Z to A): E, D, C, B, A.',
    ],
    examTip: 'Sorting = grouping by something alike (like colour); Organising = putting in order (1–5 or A–Z).',
  },
  {
    unitNumber: 10,
    strandId: 'g1_data_tables_net',
    part: 'ICT',
    title: 'Tables and Graphs',
    summary:
      'Tables arrange data in rows, columns, and cells in Excel, and graphs turn numbers into pictures where taller bars mean bigger numbers.',
    keyPoints: [
      'A table arranges information in rows and columns.',
      'A row goes across a table; a column goes down a table; a cell is one box in a table.',
      'Excel is a program used to organise information in tables and make graphs.',
      'A graph is a picture that shows information; in a bar graph, a taller bar means a greater number (e.g., Red = 2, Blue = 1, Green = 4 -> Green is tallest).',
    ],
    comparisonTable: {
      headers: ['Table / Graph Word', 'Meaning'],
      rows: [
        ['Row / Column', 'Goes across a table / Goes down a table'],
        ['Cell', 'One single box inside a table'],
        ['Excel', 'Program used to organise tables and make graphs'],
        ['Bar graph', 'Picture showing data; taller bar = greater number'],
      ],
    },
    examTip: 'Rows go ACROSS, columns go DOWN, and one box is a CELL.',
  },
  {
    unitNumber: 11,
    strandId: 'g1_data_tables_net',
    part: 'ICT',
    title: 'Computer Networks and Messages',
    summary:
      'A computer network connects two or more computers so they can communicate, just like sending polite messages on Softros LAN Messenger.',
    keyPoints: [
      'A computer network is formed when two or more computers are connected together.',
      'Computers on a network can communicate with one another.',
      'In class, Softros LAN Messenger sends and receives friendly messages between classroom laptops.',
      'Steps: open Softros LAN Messenger, choose a classmate, type a polite message, click Send, and read the reply.',
    ],
    examTip: 'Two or more connected computers = a computer network. Always type polite messages to classmates!',
  },
  {
    unitNumber: 12,
    strandId: 'g1_algo_commands',
    part: 'STEM',
    title: 'What Is an Algorithm?',
    summary:
      'An algorithm is a set of clear, step-by-step instructions used to complete a task cleanly from start to finish.',
    keyPoints: [
      'An algorithm is a set of clear, step-by-step instructions used to complete a task.',
      'Example (Brushing your teeth): 1. Wet your toothbrush, 2. Add toothpaste, 3. Brush your teeth, 4. Rinse your mouth.',
    ],
    codeSnippet: {
      title: 'Brushing Teeth Algorithm',
      lines: [
        '1. Wet your toothbrush',
        '2. Add toothpaste',
        '3. Brush your teeth',
        '4. Rinse your mouth',
      ],
    },
    examTip: 'Think of an algorithm as clear steps to finish any job, like brushing teeth or making a snack.',
  },
  {
    unitNumber: 13,
    strandId: 'g1_algo_commands',
    part: 'STEM',
    title: 'Sequencing',
    summary:
      'Sequencing means putting instructions in the exact correct order so the task works properly.',
    keyPoints: [
      'Sequencing means putting instructions in the correct order.',
      'Example (Getting ready for school): wake up -> brush your teeth -> take a bath -> wear your uniform -> go to school.',
      'If steps are in the wrong order, the task will not work properly.',
    ],
    examTip: 'Order matters! You wear your uniform BEFORE going to school, and wet your brush BEFORE brushing.',
  },
  {
    unitNumber: 14,
    strandId: 'g1_algo_commands',
    part: 'STEM',
    title: 'Directional Commands',
    summary:
      'Directional commands tell a character or robot which way to move or turn on a path or grid.',
    keyPoints: [
      'Forward: move ahead; Backward: move behind.',
      'Left: turn left; Right: turn right.',
      'Compass directions: North = up, South = down, East = right, West = left.',
    ],
    comparisonTable: {
      headers: ['Direction Command', 'Where it moves / turns'],
      rows: [
        ['Forward / Backward', 'Move ahead / Move behind'],
        ['Left / Right', 'Turn left / Turn right'],
        ['North / South', 'Up / Down'],
        ['East / West', 'Right / Left'],
      ],
    },
    examTip: 'Remember N-S-E-W: North = Up, South = Down, East = Right, West = Left.',
  },
  {
    unitNumber: 15,
    strandId: 'g1_coding_debug',
    part: 'STEM',
    title: 'Coding',
    summary:
      'Coding means giving instructions to a computer or character to make it do something, using visual apps and games.',
    keyPoints: [
      'Coding means giving instructions to a computer or character to make it do something.',
      'In Grade 1, we practised coding using Code.org, Rapid Router, ScratchJr, and Lightbot.',
    ],
    examTip: 'Coding = giving instructions to a computer or character so it knows what to do.',
  },
  {
    unitNumber: 16,
    strandId: 'g1_coding_debug',
    part: 'STEM',
    title: 'ScratchJr',
    summary:
      'ScratchJr is an app used to create stories and animations by joining coloured instruction blocks in the programming area.',
    keyPoints: [
      'Sprite: a character or object in a ScratchJr project; Blocks: coloured instructions; Programming area: where we join blocks.',
      'Green Flag / Start block: starts the program; Page / Scene: one part of a story or animation.',
      'Grow makes a character bigger; Shrink makes a character smaller.',
      'Set Speed changes how fast or slowly a character moves; Go to Page takes the story to another scene.',
    ],
    comparisonTable: {
      headers: ['ScratchJr Term / Block', 'What it does'],
      rows: [
        ['Sprite / Programming area', 'Character or object / Where blocks are joined'],
        ['Green Flag / Start block', 'Starts the program'],
        ['Grow / Shrink', 'Makes character bigger / Makes character smaller'],
        ['Set Speed / Go to Page', 'Changes speed / Moves story to another scene'],
      ],
    },
    examTip: 'Tap the Green Flag or Start button after joining your blocks in order to run your ScratchJr story!',
  },
  {
    unitNumber: 17,
    strandId: 'g1_coding_debug',
    part: 'STEM',
    title: 'Debugging',
    summary:
      'A bug is a mistake in a program, and debugging is the 5-step process of finding, fixing, and re-running the program.',
    keyPoints: [
      'A bug is a mistake in a program; Debugging means finding and fixing the mistake.',
      'Step 1: Run the program and watch what happens.',
      'Step 2: Compare what happened with what you wanted.',
      'Step 3: Find the wrong instruction.',
      'Step 4: Fix the mistake.',
      'Step 5: Run the program again.',
    ],
    examTip: 'Never stop after fixing a bug — always Step 5: run the program again to check that it works!',
  },
  {
    unitNumber: 18,
    strandId: 'g1_coding_debug',
    part: 'STEM',
    title: 'Code.org, Rapid Router and Lightbot',
    summary:
      'Code.org, Rapid Router, and Lightbot help us plan a route, put commands in order, test them, and fix mistakes.',
    keyPoints: [
      'Code.org: uses puzzles and directional coding blocks to guide Scrat across a grid.',
      'Rapid Router: coding game where we guide a delivery van along a road using commands.',
      'Lightbot: coding game where we guide a robot around a grid using Walk Forward, Turn Left, Turn Right, Jump, and Light Up.',
      'In all three games, we plan a route, put commands in order, test our instructions, and fix mistakes.',
    ],
    comparisonTable: {
      headers: ['Coding Game', 'Character & Commands'],
      rows: [
        ['Code.org', 'Guide Scrat across a grid with directional blocks'],
        ['Rapid Router', 'Guide a delivery van along a road'],
        ['Lightbot', 'Walk Forward, Turn Left, Turn Right, Jump, Light Up'],
      ],
    },
    examTip: 'Lightbot has special Jump and Light Up blocks to light tiles on a grid!',
  },
];

export const GRADE1_VOCABULARY: VocabularyTerm[] = [
  { term: 'Monitor', meaning: 'The computer screen that shows pictures, words, and videos.', strandId: 'g1_parts_controls' },
  { term: 'CPU (system unit)', meaning: 'Processes information — it is like the computer\'s brain.', strandId: 'g1_parts_controls' },
  { term: 'Double-click', meaning: 'Pressing the left mouse button twice quickly to open something.', strandId: 'g1_parts_controls' },
  { term: 'Touchpad', meaning: 'The flat pad on a laptop used to move the pointer and select items.', strandId: 'g1_parts_controls' },
  { term: 'Spacebar', meaning: 'The keyboard key that makes a space between words.', strandId: 'g1_parts_controls' },
  { term: 'Backspace', meaning: 'The keyboard key that deletes the letter before the cursor.', strandId: 'g1_parts_controls' },
  { term: 'Stamps', meaning: 'A Tux Paint tool that adds ready-made pictures to your drawing.', strandId: 'g1_paint_files' },
  { term: 'Folder', meaning: 'Keeps computer files organised together, like a box.', strandId: 'g1_paint_files' },
  { term: 'Program / App', meaning: 'A set of instructions that tells a computer what to do.', strandId: 'g1_uses_devices' },
  { term: 'Data', meaning: 'Information we collect and use: numbers, words, pictures, sounds, or videos.', strandId: 'g1_uses_devices' },
  { term: 'Sorting', meaning: 'Grouping things that have something in common (such as colour).', strandId: 'g1_data_tables_net' },
  { term: 'Table / Cell', meaning: 'A table arranges data in rows and columns; a cell is one box in a table.', strandId: 'g1_data_tables_net' },
  { term: 'Bar graph', meaning: 'A picture showing information where a taller bar means a greater number.', strandId: 'g1_data_tables_net' },
  { term: 'Computer network', meaning: 'Two or more computers connected together so they can communicate.', strandId: 'g1_data_tables_net' },
  { term: 'Algorithm', meaning: 'A set of clear, step-by-step instructions used to complete a task.', strandId: 'g1_algo_commands' },
  { term: 'Sequencing', meaning: 'Putting instructions in the exact correct order.', strandId: 'g1_algo_commands' },
  { term: 'Coding', meaning: 'Giving instructions to a computer or character to make it do something.', strandId: 'g1_coding_debug' },
  { term: 'Sprite', meaning: 'A character or object in a ScratchJr project.', strandId: 'g1_coding_debug' },
  { term: 'Green Flag', meaning: 'The start block in ScratchJr that begins the program.', strandId: 'g1_coding_debug' },
  { term: 'Bug / Debugging', meaning: 'A bug is a mistake in a program; debugging means finding and fixing it.', strandId: 'g1_coding_debug' },
];

export const GRADE1_CHECKLIST: ChecklistItem[] = [
  {
    id: 'g1-chk-1',
    section: 'ICT',
    unitNumber: 2,
    strandId: 'g1_parts_controls',
    text: 'Use the mouse to click, double-click, drag, and scroll, and name the 5 computer parts.',
  },
  {
    id: 'g1-chk-2',
    section: 'ICT',
    unitNumber: 3,
    strandId: 'g1_parts_controls',
    text: 'Use Spacebar, Enter, Backspace, and Caps Lock properly when typing.',
  },
  {
    id: 'g1-chk-3',
    section: 'ICT',
    unitNumber: 4,
    strandId: 'g1_paint_files',
    text: 'Use Paint or Tux Paint (Pencil/Brush, Fill, Eraser, Shapes, Stamps) to draw and colour a picture.',
  },
  {
    id: 'g1-chk-4',
    section: 'ICT',
    unitNumber: 5,
    strandId: 'g1_paint_files',
    text: 'Create a new folder (Right-click -> New -> Folder) and save work using Save or Save As.',
  },
  {
    id: 'g1-chk-5',
    section: 'ICT',
    unitNumber: 8,
    strandId: 'g1_uses_devices',
    text: 'Name the 4 uses of computers, explain what an app is, and identify computing devices and data.',
  },
  {
    id: 'g1-chk-6',
    section: 'ICT',
    unitNumber: 9,
    strandId: 'g1_data_tables_net',
    text: 'Sort objects by colour and arrange numbers from 1 to 5 and letters from A to Z.',
  },
  {
    id: 'g1-chk-7',
    section: 'ICT',
    unitNumber: 10,
    strandId: 'g1_data_tables_net',
    text: 'Enter numbers into a prepared Excel table/graph and read which bar is tallest.',
  },
  {
    id: 'g1-chk-8',
    section: 'ICT',
    unitNumber: 11,
    strandId: 'g1_data_tables_net',
    text: 'Send a polite message to a classmate using Softros LAN Messenger on a classroom network.',
  },
  {
    id: 'g1-chk-9',
    section: 'STEM',
    unitNumber: 13,
    strandId: 'g1_algo_commands',
    text: 'Rearrange mixed-up algorithm steps into the right sequence and use directional commands.',
  },
  {
    id: 'g1-chk-10',
    section: 'STEM',
    unitNumber: 17,
    strandId: 'g1_coding_debug',
    text: 'Build and run a ScratchJr program, and find and fix a mistake (debug) in Code.org, Rapid Router, or Lightbot.',
  },
];
