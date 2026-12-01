import { ChecklistItem, RevisionUnit, StrandInfo, VocabularyTerm } from '../types/assessment';

export const GRADE2_STRANDS: StrandInfo[] = [
  {
    id: 'g2_parts_io',
    code: 'S1',
    title: 'Computer Parts, Hardware & I/O',
    shortTitle: 'Parts & I/O',
    units: [1, 2, 3],
    description:
      'Main computer parts (monitor, CPU, hard drive), hardware vs. software/apps, and input, output, and touchscreen devices.',
  },
  {
    id: 'g2_controls_devices',
    code: 'S2',
    title: 'Mouse, Keyboard & Digital Devices',
    shortTitle: 'Mouse & Devices',
    units: [4, 5],
    description:
      'Mouse actions, keyboard control keys, safe typing posture, and features of phones, tablets, laptops, and desktops.',
  },
  {
    id: 'g2_robots_canva',
    code: 'S3',
    title: 'Robots & Canva Poster Design',
    shortTitle: 'Robots & Canva',
    units: [6, 7],
    description:
      'Real-world robots vs. fiction (sensors, decisions, factory/delivery tasks) and editing Canva templates, text, and pictures.',
  },
  {
    id: 'g2_data_storage',
    code: 'S4',
    title: 'Data, Files, Charts & Backups',
    shortTitle: 'Data & Storage',
    units: [8],
    description:
      'Organising files in folders, searching, turning data into charts, sharing, editing, copying, and saving backups safely.',
  },
  {
    id: 'g2_algorithms_loops',
    code: 'S5',
    title: 'Sequencing, Algorithms & Loops',
    shortTitle: 'Algorithms & Loops',
    units: [9, 10],
    description:
      'Writing precise step-by-step algorithms in order and using Repeat blocks in ScratchJr and Code.org to keep code short.',
  },
  {
    id: 'g2_debugging_coding',
    code: 'S6',
    title: 'Debugging & Coding Platforms',
    shortTitle: 'Debug & Coding',
    units: [11, 12],
    description:
      'Finding and fixing bugs in 4 steps and coding sprites and routes across ScratchJr, Rodocodo, Rapid Router, and Code.org.',
  },
];

export const GRADE2_REVISION_UNITS: RevisionUnit[] = [
  {
    unitNumber: 1,
    strandId: 'g2_parts_io',
    part: 'ICT',
    title: 'Parts of a Computer',
    summary:
      'A computer has different parts that help us enter, process, show, hear, print, and store information.',
    keyPoints: [
      'Monitor: the screen that shows pictures, words, and videos.',
      'Keyboard: has keys for typing letters, numbers, and symbols.',
      'Mouse: helps us point, click, and select things on the screen.',
      'CPU (tower): processes information — it works like the computer\'s brain.',
      'Speakers let us hear sound, Printer makes a paper copy, and Hard drive stores data and information for later.',
    ],
    comparisonTable: {
      headers: ['Part', 'What it does'],
      rows: [
        ['Monitor', 'The screen; shows pictures, words, and videos'],
        ['Keyboard / Mouse', 'Types letters, numbers, symbols / Points, clicks, selects'],
        ['CPU (tower)', 'Processes information (the computer\'s brain)'],
        ['Speakers / Printer', 'Lets us hear sound / Makes a paper copy of digital work'],
        ['Hard drive', 'Stores data and information so we can use them later'],
      ],
    },
    examTip: 'Remember: the CPU is the computer\'s brain, while the Hard drive is where files and data are stored for later.',
  },
  {
    unitNumber: 2,
    strandId: 'g2_parts_io',
    part: 'ICT',
    title: 'Hardware and Software',
    summary:
      'Computers need both physical parts we can touch (hardware) and programs with instructions (software) working together.',
    keyPoints: [
      'Hardware: physical parts of a computer that we can touch, such as the monitor, keyboard, mouse, and hard drive.',
      'Software: a set of instructions or programs that tells the computer what to do.',
      'An app: a program that performs a specific task.',
      'Hardware and software work together — hardware needs software instructions to perform tasks.',
      'Example: a keyboard is hardware, while a drawing app is software.',
    ],
    comparisonTable: {
      headers: ['Term', 'Meaning & Example'],
      rows: [
        ['Hardware', 'Physical parts you can touch (monitor, keyboard, mouse, hard drive)'],
        ['Software', 'Set of instructions or programs telling the computer what to do'],
        ['App', 'A program that performs a task (e.g., a drawing app)'],
      ],
    },
    examTip: 'Ask yourself: "Can I touch it with my hands?" If yes, it is hardware; if it is a program on the screen, it is software.',
  },
  {
    unitNumber: 3,
    strandId: 'g2_parts_io',
    part: 'ICT',
    title: 'Input and Output Devices',
    summary:
      'Input devices send information into the computer, output devices give information out of the computer, and a touchscreen does both.',
    keyPoints: [
      'Input devices send information or instructions INTO the computer: Keyboard (letters/numbers), Mouse (point/click), Microphone (sound/voice), Camera (pictures/video).',
      'Output devices give information OUT of the computer: Monitor (words/pictures/videos), Speakers (sound), Printer (paper copy).',
      'When you type your name on a keyboard, it sends letters into the computer (input).',
      'Touchscreen is BOTH an input and an output device: you touch it to give instructions (input), and it displays pictures and words (output).',
    ],
    comparisonTable: {
      headers: ['Input Devices (IN)', 'Output Devices (OUT)', 'Both Input & Output'],
      rows: [
        ['Keyboard, Mouse', 'Monitor, Speakers', 'Touchscreen'],
        ['Microphone, Camera', 'Printer', 'Touch to command + displays screen'],
      ],
    },
    examTip: 'Do not mix up Microphone (input: voice goes IN) with Speakers (output: sound comes OUT)!',
  },
  {
    unitNumber: 4,
    strandId: 'g2_controls_devices',
    part: 'ICT',
    title: 'Mouse and Keyboard Control',
    summary:
      'Using mouse actions, special keyboard keys, and healthy typing posture helps us control a computer accurately and safely.',
    keyPoints: [
      'Mouse actions: Click (select once), Double-click (open a file or program), Drag (hold button and move an item), Right-click (open a menu of extra options).',
      'Keyboard keys: Spacebar (space between words), Enter (new line or confirm), Caps Lock (switches capital/small letters), Shift (capital letters or top symbols), Arrow keys (move cursor).',
      'Backspace deletes BEFORE (to the left of) the cursor; Delete removes AFTER (to the right of) the cursor.',
      'Good typing posture: sit upright, keep feet flat, keep wrists level, and look at the screen.',
    ],
    comparisonTable: {
      headers: ['Action / Key', 'What it does'],
      rows: [
        ['Click / Double-click', 'Selects an item / Opens a file or program'],
        ['Drag / Right-click', 'Moves an item while holding / Opens a menu of options'],
        ['Backspace / Delete', 'Deletes BEFORE cursor / Removes AFTER cursor'],
        ['Caps Lock / Shift', 'All capital letters / Capital letter or top symbol with another key'],
      ],
    },
    examTip: 'Double-click opens files and programs, while Right-click opens an options menu.',
  },
  {
    unitNumber: 5,
    strandId: 'g2_controls_devices',
    part: 'ICT',
    title: 'Digital Devices and Their Features',
    summary:
      'Smartphones, tablets, laptops, and desktop computers have different features designed for carrying, viewing, tapping, and navigating.',
    keyPoints: [
      'Portable devices (smartphones, tablets, laptops) are easy to carry; desktop computers stay on a desk with a larger screen.',
      'Wireless / Bluetooth connects devices without cables.',
      'Touchscreens support tap, swipe, and zoom gestures.',
      'Digital maps help users find places and directions.',
      'User-friendly means a device or app is easy to learn and use.',
    ],
    comparisonTable: {
      headers: ['Feature', 'Meaning'],
      rows: [
        ['Portable', 'Easy to carry (smartphone, tablet, laptop)'],
        ['Wireless / Bluetooth', 'Connects without cables'],
        ['Touchscreen', 'Tap, swipe, and zoom directly on the screen'],
        ['Large screen / User-friendly', 'Makes reading and viewing easier / Easy to learn and use'],
      ],
    },
    examTip: 'Remember: Bluetooth lets devices connect wirelessly without plugging in a cable.',
  },
  {
    unitNumber: 6,
    strandId: 'g2_robots_canva',
    part: 'STEM',
    title: 'Robots: Fact and Fiction',
    summary:
      'Real robots are machines controlled by computers that follow instructions to help people — they do not have feelings like movie robots.',
    keyPoints: [
      'Real robots do NOT have feelings and do NOT have to look like humans.',
      'Robots work in 3 steps: collect information (from sensors) -> make decisions -> move or act.',
      'Factory robots build things cleanly and accurately, and delivery robots carry items to people.',
      'Story/movie robots often act like humans with feelings (fiction), whereas real robots only do what their programs tell them (fact).',
    ],
    examTip: 'Fact check: Real robots never feel happy or sad, and many real robots (like factory arms or delivery carts) do not look human at all.',
  },
  {
    unitNumber: 7,
    strandId: 'g2_robots_canva',
    part: 'ICT',
    title: 'Canva: Designing Posters and Editing Templates',
    summary:
      'Canva helps us create neat posters by editing ready-made templates, adding text boxes and elements, and arranging pictures clearly.',
    keyPoints: [
      'Template: a ready-made design that you can edit.',
      'Elements: shapes, stickers, and icons you can add to a poster.',
      'Text box: a box where you type words and headings (such as "Input Devices" and "Output Devices").',
      'Change text colour and size to make headings clear and easy to read.',
      'Resize or replace pictures so they fit neatly, and set a background colour that keeps text readable.',
    ],
    comparisonTable: {
      headers: ['Canva Tool', 'How we use it on a poster'],
      rows: [
        ['Template', 'Start from a ready-made layout and edit it'],
        ['Text box', 'Type headings like "Input Devices" and change colour/size'],
        ['Elements', 'Add ready-made shapes, icons, and stickers'],
        ['Pictures & Background', 'Resize/replace pictures neatly and pick a readable background colour'],
      ],
    },
    examTip: 'To type words onto a Canva poster, add or edit a Text box; to add icons or shapes, open Elements.',
  },
  {
    unitNumber: 8,
    strandId: 'g2_data_storage',
    part: 'ICT',
    title: 'Data, Files and Computer Storage',
    summary:
      'Computers store data as files inside folders, let us search, edit, copy, share, and chart data, and protect work with backups.',
    keyPoints: [
      'Data is information (words, numbers, pictures, or sounds) stored on a computer.',
      'Folders keep files organised; the Search box finds files quickly by name.',
      'Graphs and charts turn numbers into pictures so data is easy to read.',
      'Sharing sends a copy to someone else; Editing makes changes; Copying duplicates a file.',
      'Backup means saving an extra copy in a safe place (safe folder, USB flash drive, or external hard drive) so work is not lost.',
    ],
    comparisonTable: {
      headers: ['Task', 'Tool or Meaning'],
      rows: [
        ['Organise / Find', 'Folder groups files / Search box finds files fast'],
        ['Understand numbers', 'Graphs and charts show data clearly'],
        ['Copy / Edit / Share', 'Duplicate file / Change file / Send a copy to others'],
        ['Backup', 'Save an extra copy on a safe folder, USB flash drive, or external hard drive'],
      ],
    },
    examTip: 'Always save a backup copy on a USB flash drive, external hard drive, or safe folder in case a computer has a problem.',
  },
  {
    unitNumber: 9,
    strandId: 'g2_algorithms_loops',
    part: 'STEM',
    title: 'Sequencing and Algorithms',
    summary:
      'An algorithm is a step-by-step set of instructions, and sequencing means putting those steps in the exact right order.',
    keyPoints: [
      'Sequencing: putting instructions in the correct order.',
      'Algorithm: a clear step-by-step set of instructions to complete a task.',
      'A precise algorithm gives exact steps (for example: "Move forward 3 steps, Stop"), while an imprecise instruction (like "Go forward") does not say how far.',
      'If steps are in the wrong order, the sprite or robot goes to the wrong place.',
    ],
    codeSnippet: {
      title: 'Precise vs. Imprecise Instruction',
      lines: [
        'Precise:   Move forward 3 steps -> Stop',
        'Imprecise: Go forward   (Does not tell how many steps!)',
      ],
    },
    examTip: 'A good algorithm must be both precise (exact steps) and in the correct sequence (order).',
  },
  {
    unitNumber: 10,
    strandId: 'g2_algorithms_loops',
    part: 'STEM',
    title: 'Repeat Blocks and Loops',
    summary:
      'A Repeat block (loop) runs the same steps more than once so programs stay short, clean, and easy to read.',
    keyPoints: [
      'A Repeat block repeats the instructions inside it for a set number of times.',
      'Using a loop makes the program shorter instead of stacking identical blocks again and again.',
      'Order still matters inside a Repeat block — every step inside runs in top-to-bottom order each time.',
      'In ScratchJr, the Repeat block is orange; in Code.org, the Repeat block is pink.',
    ],
    codeSnippet: {
      title: 'Using Repeat Instead of 4 Separate Blocks',
      lines: [
        'Without loop: Move Forward, Move Forward, Move Forward, Move Forward',
        'With loop:    Repeat (4) { Move Forward }',
      ],
    },
    examTip: 'Check the number on the Repeat block carefully — Repeat (3) runs the blocks inside 3 times, not 4.',
  },
  {
    unitNumber: 11,
    strandId: 'g2_debugging_coding',
    part: 'STEM',
    title: 'Debugging: Finding and Fixing Mistakes',
    summary:
      'A bug is a mistake in a program, and debugging is the 4-step process of finding and fixing that mistake.',
    keyPoints: [
      'Bug: a mistake or error in code that stops a program from working properly.',
      'Debugging step 1: Run the program and watch what happens.',
      'Debugging step 2: Compare what happened with what should happen.',
      'Debugging step 3: Find the wrong or missing instruction.',
      'Debugging step 4: Fix (correct) the instruction and test again.',
      'Common checks: check the Green Flag start block in ScratchJr, and check the repeat count or turn direction in Code.org.',
    ],
    examTip: 'Always re-test your program after fixing a bug to make sure it now works properly!',
  },
  {
    unitNumber: 12,
    strandId: 'g2_debugging_coding',
    part: 'STEM',
    title: 'Coding Games and Tools',
    summary:
      'Grade 2 students practised algorithms, Repeat loops, routes, and debugging across four coding platforms.',
    keyPoints: [
      'ScratchJr: block coding app with characters (sprites), the Green Flag start block, and orange Repeat blocks.',
      'Rodocodo: coding puzzle game used to practise sequencing steps and debugging mistakes.',
      'Rapid Router: road-route coding game guiding a delivery van with forward, turn left, and turn right using the shortest algorithm.',
      'Code.org: visual coding puzzles (such as guiding Scrat) using pink Repeat loops and debugging.',
    ],
    comparisonTable: {
      headers: ['Platform', 'Key Feature Practised'],
      rows: [
        ['ScratchJr', 'Sprites, Green Flag start block, orange Repeat blocks'],
        ['Rodocodo', 'Sequencing commands and debugging puzzle steps'],
        ['Rapid Router', 'Delivery van routes (forward, left, right) & shortest algorithm'],
        ['Code.org', 'Scrat puzzles, pink Repeat loops, and debugging'],
      ],
    },
    examTip: 'Match each game to its clue: Green Flag + sprite = ScratchJr; delivery van = Rapid Router; Scrat + pink Repeat = Code.org.',
  },
];

export const GRADE2_VOCABULARY: VocabularyTerm[] = [
  { term: 'Monitor', meaning: 'The screen that displays words, pictures, and videos.', strandId: 'g2_parts_io' },
  { term: 'CPU', meaning: 'The central processing unit (tower) that acts like the computer\'s brain.', strandId: 'g2_parts_io' },
  { term: 'Hard drive', meaning: 'The part inside a computer that stores data and files for later.', strandId: 'g2_parts_io' },
  { term: 'Hardware', meaning: 'Physical parts of a computer that we can touch (monitor, keyboard, mouse).', strandId: 'g2_parts_io' },
  { term: 'Software', meaning: 'A set of instructions or programs that tells the computer what to do.', strandId: 'g2_parts_io' },
  { term: 'App', meaning: 'A software program that performs a specific task.', strandId: 'g2_parts_io' },
  { term: 'Input device', meaning: 'A device that sends information or commands into the computer (keyboard, mouse, mic, camera).', strandId: 'g2_parts_io' },
  { term: 'Output device', meaning: 'A device that gives information out of the computer (monitor, speakers, printer).', strandId: 'g2_parts_io' },
  { term: 'Touchscreen', meaning: 'A screen that works as both an input device (touch) and an output device (display).', strandId: 'g2_parts_io' },
  { term: 'Drag', meaning: 'Holding down the mouse button while moving an item across the screen.', strandId: 'g2_controls_devices' },
  { term: 'Portable', meaning: 'Light and easy to carry from place to place (smartphone, tablet, laptop).', strandId: 'g2_controls_devices' },
  { term: 'Bluetooth', meaning: 'A wireless connection that links devices without cables.', strandId: 'g2_controls_devices' },
  { term: 'Robot', meaning: 'A machine controlled by a computer that collects info, makes decisions, and moves.', strandId: 'g2_robots_canva' },
  { term: 'Template', meaning: 'A ready-made design in Canva that you can edit.', strandId: 'g2_robots_canva' },
  { term: 'Data', meaning: 'Information such as words, numbers, pictures, or sounds stored on a computer.', strandId: 'g2_data_storage' },
  { term: 'Backup', meaning: 'Saving an extra copy of work in a safe folder, USB flash drive, or external hard drive.', strandId: 'g2_data_storage' },
  { term: 'Algorithm', meaning: 'A clear, precise step-by-step set of instructions to finish a task.', strandId: 'g2_algorithms_loops' },
  { term: 'Sequencing', meaning: 'Putting coding instructions in the exact right order.', strandId: 'g2_algorithms_loops' },
  { term: 'Repeat block', meaning: 'A loop block that runs instructions more than once to keep code short.', strandId: 'g2_algorithms_loops' },
  { term: 'Debugging', meaning: 'Finding a bug (mistake) in a program, fixing it, and testing again.', strandId: 'g2_debugging_coding' },
];

export const GRADE2_CHECKLIST: ChecklistItem[] = [
  {
    id: 'g2-chk-1',
    section: 'ICT',
    unitNumber: 1,
    strandId: 'g2_parts_io',
    text: 'I can name the Monitor, Keyboard, Mouse, CPU, Speakers, Printer, and Hard drive and explain what each does.',
  },
  {
    id: 'g2-chk-2',
    section: 'ICT',
    unitNumber: 2,
    strandId: 'g2_parts_io',
    text: 'I can explain the difference between physical Hardware and Software/Apps.',
  },
  {
    id: 'g2-chk-3',
    section: 'ICT',
    unitNumber: 3,
    strandId: 'g2_parts_io',
    text: 'I can group Input devices, Output devices, and explain why a Touchscreen is both.',
  },
  {
    id: 'g2-chk-4',
    section: 'ICT',
    unitNumber: 4,
    strandId: 'g2_controls_devices',
    text: 'I can use Click, Double-click, Drag, Right-click, Backspace vs Delete, and sit with good typing posture.',
  },
  {
    id: 'g2-chk-5',
    section: 'ICT',
    unitNumber: 5,
    strandId: 'g2_controls_devices',
    text: 'I can explain Portable, Wireless/Bluetooth, Touchscreen gestures, Large screen, Digital map, and User-friendly.',
  },
  {
    id: 'g2-chk-6',
    section: 'STEM',
    unitNumber: 6,
    strandId: 'g2_robots_canva',
    text: 'I can tell real robot facts (no feelings, factory/delivery helpers) apart from robot fiction.',
  },
  {
    id: 'g2-chk-7',
    section: 'ICT',
    unitNumber: 7,
    strandId: 'g2_robots_canva',
    text: 'I can edit a Canva template using Elements, Text boxes, colours, picture resizing, and backgrounds.',
  },
  {
    id: 'g2-chk-8',
    section: 'ICT',
    unitNumber: 8,
    strandId: 'g2_data_storage',
    text: 'I can organise files in folders, search for files, read charts, share/copy/edit, and save a backup.',
  },
  {
    id: 'g2-chk-9',
    section: 'STEM',
    unitNumber: 9,
    strandId: 'g2_algorithms_loops',
    text: 'I can write a precise algorithm in the right sequence (order).',
  },
  {
    id: 'g2-chk-10',
    section: 'STEM',
    unitNumber: 10,
    strandId: 'g2_algorithms_loops',
    text: 'I can use a Repeat block (loop) in ScratchJr or Code.org to make a program shorter.',
  },
  {
    id: 'g2-chk-11',
    section: 'STEM',
    unitNumber: 11,
    strandId: 'g2_debugging_coding',
    text: 'I can follow the 4 debugging steps: Run, Compare, Find the mistake, Fix and re-test.',
  },
  {
    id: 'g2-chk-12',
    section: 'STEM',
    unitNumber: 12,
    strandId: 'g2_debugging_coding',
    text: 'I know what ScratchJr, Rodocodo, Rapid Router, and Code.org are used for.',
  },
];
