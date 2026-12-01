import { ChecklistItem, RevisionUnit, StrandInfo, VocabularyTerm } from '../types/assessment';

export const STRANDS: StrandInfo[] = [
  {
    id: 'hardware_input',
    code: 'S1',
    title: 'Hardware & Input/Output Devices',
    shortTitle: 'Hardware & I/O',
    units: [1, 2, 4],
    description: 'Distinguishing hardware from software, grouping input/output/storage devices, and manual vs. automatic inputs.',
  },
  {
    id: 'software_design',
    code: 'S2',
    title: 'Software, Word & Canva Design',
    shortTitle: 'Software & Design',
    units: [3, 5, 6],
    description: 'Categorizing software types, formatting Microsoft Word documents, and layering/resizing posters in Canva.',
  },
  {
    id: 'data_problem_solving',
    code: 'S3',
    title: 'Data, Problem-Solving & Data Types',
    shortTitle: 'Data & Solving',
    units: [7, 9, 11],
    description: 'Using the 3-step data problem-solving process and distinguishing categorical labels from discrete whole numbers.',
  },
  {
    id: 'excel_charts',
    code: 'S4',
    title: 'Microsoft Excel & Visual Charts',
    shortTitle: 'Excel & Charts',
    units: [8, 10],
    description: 'Organizing cells, rows, columns, and summary tables with AutoSum, and building pie, bar, and column charts.',
  },
  {
    id: 'algorithms_scratch',
    code: 'S5',
    title: 'Algorithms & Scratch Basics',
    shortTitle: 'Algorithms & Scratch',
    units: [12, 13, 15],
    description: 'Writing concise, efficient algorithms with Repeat blocks, resetting sprites, and editing costumes and backdrops.',
  },
  {
    id: 'game_debugging',
    code: 'S6',
    title: 'Scratch Game Logic & Debugging',
    shortTitle: 'Games & Debugging',
    units: [14, 16],
    description: 'Using Score and Speed variables, conditional statements in Catch the Apple, and the 6-step debugging process.',
  },
];

export const REVISION_UNITS: RevisionUnit[] = [
  {
    unitNumber: 1,
    strandId: 'hardware_input',
    title: 'Computer Hardware and Software',
    summary:
      'Hardware refers to the physical parts of a computer we can touch, while software refers to the programs and applications that give instructions to the computer.',
    keyPoints: [
      'Hardware examples: monitor, keyboard, mouse, CPU, printer, speakers, USB flash drive, and hard drive.',
      'Software examples: Microsoft Word, MS Paint, Canva, Scratch, and ScratchJr.',
      'Hardware and software work together: software gives instructions, while hardware carries them out.',
    ],
    comparisonTable: {
      headers: ['Hardware', 'Software'],
      rows: [
        ['Can be touched', 'Cannot be physically touched'],
        ['Can be physically damaged', 'Can develop bugs or errors'],
        ['Can be replaced', 'Can be reinstalled'],
        ['Examples: keyboard, monitor', 'Examples: Word, Scratch'],
      ],
    },
    examTip: 'Remember: If you can hold it or tap it with your hand, it is hardware. If it is an app or program inside the screen, it is software.',
  },
  {
    unitNumber: 2,
    strandId: 'hardware_input',
    title: 'Grouping Computer Hardware',
    summary:
      'Computer hardware can be divided into three main groups based on how information moves: Input, Output, and Storage devices.',
    keyPoints: [
      'Input devices send information into the computer (keyboard, mouse, microphone, webcam, scanner, touchscreen).',
      'Output devices display or produce information from the computer (monitor, speakers, headphones, printer).',
      'Storage devices keep information for future use (hard drive, USB flash drive, memory card).',
      'A touchscreen is special because it can function as both an input and an output device.',
    ],
    comparisonTable: {
      headers: ['Group', 'Purpose', 'Examples'],
      rows: [
        ['Input devices', 'Send information into the computer', 'Keyboard, mouse, microphone, webcam, scanner, touchscreen'],
        ['Output devices', 'Display or produce information from the computer', 'Monitor, speakers, headphones, printer'],
        ['Storage devices', 'Keep information for future use', 'Hard drive, USB flash drive, memory card'],
      ],
    },
    examTip: 'Watch out for the touchscreen question! You touch it to send commands (input) and see images on it (output).',
  },
  {
    unitNumber: 3,
    strandId: 'software_design',
    title: 'Different Types of Software',
    summary:
      'Different software applications are designed for specific jobs such as creating art, writing programs, typing documents, or learning.',
    keyPoints: [
      'Creative software is used for creating pictures and designs (Canva, MS Paint).',
      'Coding software is used for writing computer programs (Scratch, ScratchJr).',
      'Productivity software is used for creating documents and schoolwork (Word processor).',
      'Educational and Game software is used for learning and entertainment.',
    ],
    comparisonTable: {
      headers: ['Category', 'Purpose', 'Examples'],
      rows: [
        ['Creative software', 'Creating pictures and designs', 'Canva, Paint'],
        ['Coding software', 'Writing programs', 'Scratch, ScratchJr'],
        ['Productivity software', 'Creating documents and other work', 'Word processor'],
        ['Educational/Game software', 'Learning and entertainment', 'Educational games'],
      ],
    },
    examTip: 'Match the app to its job: Canva/Paint = Creative, Scratch = Coding, Microsoft Word = Productivity.',
  },
  {
    unitNumber: 4,
    strandId: 'hardware_input',
    title: 'Manual and Automatic Input Devices',
    summary:
      'Input devices are grouped by whether a person must operate them directly (manual) or whether they capture data automatically with little human effort.',
    keyPoints: [
      'Manual input devices require a person to operate them: keyboard, mouse, touchscreen, scanner, camera, and microphone.',
      'Automatic input devices work with little or no human input: barcode readers, QR code readers, sensors, RFID devices, and biometric devices.',
      'Barcode readers scan product codes to look up prices; QR code readers scan 2D squares with smartphones.',
      'Sensors collect temperature, light, and sound automatically.',
      'RFID devices send data automatically, such as contactless payment cards; Biometric devices identify people via fingerprints or face scans.',
    ],
    examTip: 'A contactless card (RFID) and a classroom temperature sensor work automatically, while typing on a keyboard is manual.',
  },
  {
    unitNumber: 5,
    strandId: 'software_design',
    title: 'Microsoft Word – Document Formatting',
    summary:
      'Microsoft Word is a word-processing productivity program used to create, edit, and neatly format written documents and images.',
    keyPoints: [
      'Bulleted lists are used when the order of items does not matter; Numbered lists are used when steps must follow an order.',
      'Bold makes text darker and thicker; Italics makes text slanted; Underline adds a line below text.',
      'Alignment positions text to the left, centre, right, or justified; Line spacing controls space between lines.',
      'Resize pictures using corner handles to keep proportions neat, and use Text Wrapping (Square or In Front of Text) to move pictures cleanly.',
    ],
    examTip: 'Use a Numbered list for recipes or step-by-step instructions, and a Bulleted list for a shopping list where order does not matter.',
  },
  {
    unitNumber: 6,
    strandId: 'software_design',
    title: 'Canva – Graphic Design',
    summary:
      'Canva is a creative design application used to build posters, greeting cards, and visual graphics using templates and layers.',
    keyPoints: [
      'Templates are ready-made designs you can edit; Uploads let you add pictures from your computer.',
      'Elements provide ready-made shapes, lines, icons, and stickers; Text boxes add words to a design.',
      'Dragging a corner handle resizes an image while maintaining its proportions (preventing stretching).',
      'Layers arrange objects in front of or behind one another: Bring Forward moves an object in front, Send Backward moves it behind.',
    ],
    examTip: 'Always drag a corner handle—never a side handle—when resizing pictures so the shape does not look squished.',
  },
  {
    unitNumber: 7,
    strandId: 'data_problem_solving',
    title: 'Data and Problem-Solving',
    summary:
      'Data refers to facts or information collected for a purpose. Looking carefully at data helps us make informed decisions.',
    keyPoints: [
      'Three steps for using data to solve problems: (1) Collect data, (2) Look carefully at the data, (3) Find meaning in the data.',
      'A decision is a choice made after considering available information.',
      'Home example: checking savings records to see if you have enough money for a book.',
      'School example: checking attendance records to identify students with full attendance.',
      'Business example: checking sales records to find the most popular products.',
    ],
    examTip: 'Remember the 3 steps in exact order: Collect data -> Look carefully -> Find meaning.',
  },
  {
    unitNumber: 8,
    strandId: 'excel_charts',
    title: 'Microsoft Excel – Data Entry and Summary Tables',
    summary:
      'Microsoft Excel is a spreadsheet program used to enter, organize, calculate, and present data in rows, columns, and cells.',
    keyPoints: [
      'A spreadsheet is a document made up of rows and columns.',
      'A row is a horizontal arrangement of cells (side to side); a column is a vertical arrangement of cells (up and down).',
      'A cell is a single box where you enter data.',
      'A summary table organizes information into categories and totals—AutoSum quickly calculates the total.',
    ],
    examTip: 'Horizontal = Row (like a row of seats across a theater). Vertical = Column (like a tall pillar standing up and down).',
  },
  {
    unitNumber: 9,
    strandId: 'data_problem_solving',
    title: 'Categorical Data',
    summary:
      'Categorical data is information sorted into distinct groups or labels rather than measured numbers.',
    keyPoints: [
      'Examples include favourite colours, favourite fruits, birth months, and favourite sports.',
      'Summary tables group categorical responses and show the count for each label alongside the total.',
      'Example: Football (8), Basketball (5), Swimming (4), Tennis (3) with Total = 20 students.',
      'Summary tables make large survey results quick to compare.',
    ],
    comparisonTable: {
      headers: ['Favourite sport', 'Number of students'],
      rows: [
        ['Football', '8'],
        ['Basketball', '5'],
        ['Swimming', '4'],
        ['Tennis', '3'],
        ['Total', '20'],
      ],
    },
    examTip: 'Ask yourself: "Is the answer a word/group label like Blue or Football?" If yes, it is Categorical data!',
  },
  {
    unitNumber: 10,
    strandId: 'excel_charts',
    title: 'Charts in Microsoft Excel',
    summary:
      'Charts turn spreadsheet summary tables into clear visual pictures so differences and proportions are easy to see.',
    keyPoints: [
      'Pie chart: shows parts of a whole using slices to understand proportions.',
      'Bar chart: uses horizontal bars to compare values.',
      'Column chart: uses vertical columns to compare values.',
      'Important chart components: Chart title, Legend/Key (explains colours), Data labels (actual values), Horizontal axis, Vertical axis, and Slices.',
      'Steps in Excel: Enter data in summary table -> Highlight table -> Click Insert tab -> Select chart type -> Add chart title & labels/legend.',
    ],
    examTip: 'Column charts stand tall vertically; Bar charts lie flat horizontally; Pie charts show slices of a whole total.',
  },
  {
    unitNumber: 11,
    strandId: 'data_problem_solving',
    title: 'Discrete Numerical Data',
    summary:
      'Discrete data is numerical data made up strictly of countable whole numbers.',
    keyPoints: [
      'Numerical means made up of numbers; discrete data uses countable whole-number values (no fractions or halves).',
      'Examples: number of students in a classroom, cars in a car park, people in a family, or runs scored in a cricket match.',
      'Discrete data can be organized in Excel tables and shown with column or bar charts.',
    ],
    comparisonTable: {
      headers: ['Player', 'Runs scored'],
      rows: [
        ['Jeremy', '10'],
        ['Ramon', '8'],
        ['Sid', '5'],
        ['Daniel', '9'],
      ],
    },
    examTip: 'You cannot have 2.5 students or 4.5 cars—things you count in whole numbers are Discrete Numerical Data.',
  },
  {
    unitNumber: 12,
    strandId: 'algorithms_scratch',
    title: 'Algorithms and Sequencing',
    summary:
      'An algorithm is a systematic set of clear, step-by-step instructions used to solve a problem or complete a task.',
    keyPoints: [
      'A good algorithm has clear instructions, follows the correct order, has no missing steps, and is easy to understand.',
      'An efficient algorithm uses fewer unnecessary steps to achieve the same result.',
      'A concise algorithm is short and clear—for example, using a Repeat block instead of writing the same instruction 4 times.',
    ],
    examTip: 'If two algorithms reach the same goal, the one using fewer repeated blocks is more efficient and concise.',
  },
  {
    unitNumber: 13,
    strandId: 'algorithms_scratch',
    title: 'Scratch and Repeat Blocks',
    summary:
      'Scratch is a visual programming tool where sprites perform actions on the Stage using ordered instruction blocks.',
    keyPoints: [
      'Sprite: a character or object in Scratch. Stage: the area where the project runs. Green Flag: starts the program.',
      'A Repeat block loops the instructions inside it a set number of times (e.g., Repeat 4 with one Move Right block).',
      'Resetting a sprite under "When Green Flag Clicked": use Go to x: 0 y: 0 (resets position) and Set size to 100% (resets size).',
    ],
    examTip: 'Always check what goes under When Green Flag Clicked so your sprite starts in the middle (x: 0, y: 0) at normal size (100%).',
  },
  {
    unitNumber: 14,
    strandId: 'game_debugging',
    title: 'Scratch – Catch the Apple Game',
    summary:
      'In the Catch the Apple game, variables and conditional statements control movement, falling speed, and scoring.',
    keyPoints: [
      'The basket moves left and right with arrow keys; the apple starts at the top and falls down.',
      'A variable stores information that can change while a program runs (Score variable and Speed variable).',
      'When the game starts: Set Score to 0 and Set Speed to -5 (negative y moves downward).',
      'When the basket catches the apple, Score increases and the apple returns to the top.',
      'A conditional statement makes decisions based on a condition—for example: If Score > 20, then increase the falling speed.',
    ],
    examTip: 'Remember why Speed starts at -5: moving DOWN on the Scratch Stage uses negative numbers!',
  },
  {
    unitNumber: 15,
    strandId: 'algorithms_scratch',
    title: 'Scratch – Editing Sprites and Backgrounds',
    summary:
      'The Scratch Paint Editor lets students customize sprite costumes and Stage backdrops, such as creating a Night Mode scene.',
    keyPoints: [
      'Costumes tab changes the appearance of a sprite; Backdrops tab creates or edits the Stage background.',
      'Paint Editor tools: Fill tool (changes colour of an area), Select tool (selects an object/part), Reshape tool (changes shape).',
      'You can copy edited artwork from Costumes, open Stage -> Backdrops, paste it, and resize it to fill the Stage.',
    ],
    examTip: 'To change how a character looks, click Costumes. To change the scene behind the character, click Stage and then Backdrops.',
  },
  {
    unitNumber: 16,
    strandId: 'game_debugging',
    title: 'Debugging and Problem-Solving',
    summary:
      'A bug is a mistake in a program, and debugging is the 6-step process of finding and fixing that mistake.',
    keyPoints: [
      'Step 1: Run the program.',
      'Step 2: Observe what happens.',
      'Step 3: Compare the result with what you expected.',
      'Step 4: Find the mistake.',
      'Step 5: Correct the mistake.',
      'Step 6: Run the program again to test it.',
    ],
    examTip: 'Never skip Step 6! After fixing a bug, you must run the program again to verify the fix worked.',
  },
];

export const VOCABULARY_GLOSSARY: VocabularyTerm[] = [
  { term: 'Hardware', meaning: 'Physical parts of a computer', strandId: 'hardware_input' },
  { term: 'Software', meaning: 'Programs that run on a computer', strandId: 'software_design' },
  { term: 'Input', meaning: 'Information sent into a computer', strandId: 'hardware_input' },
  { term: 'Output', meaning: 'Information produced by a computer', strandId: 'hardware_input' },
  { term: 'Storage', meaning: 'Keeping information for future use', strandId: 'hardware_input' },
  { term: 'Algorithm', meaning: 'Step-by-step instructions', strandId: 'algorithms_scratch' },
  { term: 'Concise', meaning: 'Short and clear', strandId: 'algorithms_scratch' },
  { term: 'Efficient', meaning: 'Achieving a result with fewer unnecessary steps', strandId: 'algorithms_scratch' },
  { term: 'Data', meaning: 'Facts or information', strandId: 'data_problem_solving' },
  { term: 'Categorical data', meaning: 'Data grouped into categories', strandId: 'data_problem_solving' },
  { term: 'Discrete data', meaning: 'Numerical data consisting of whole numbers', strandId: 'data_problem_solving' },
  { term: 'Spreadsheet', meaning: 'A document containing rows and columns', strandId: 'excel_charts' },
  { term: 'Cell', meaning: 'A box in a spreadsheet', strandId: 'excel_charts' },
  { term: 'Variable', meaning: 'A named storage location for information', strandId: 'game_debugging' },
  { term: 'Sprite', meaning: 'A character or object in Scratch', strandId: 'algorithms_scratch' },
  { term: 'Loop', meaning: 'An instruction that repeats actions', strandId: 'algorithms_scratch' },
  { term: 'Conditional', meaning: 'An instruction that makes a decision based on a condition', strandId: 'game_debugging' },
  { term: 'Debugging', meaning: 'Finding and correcting program errors', strandId: 'game_debugging' },
];

export const REVISION_CHECKLIST: ChecklistItem[] = [
  { id: 'chk-1', text: 'Explain the difference between hardware and software.', strandId: 'hardware_input', unitNumber: 1 },
  { id: 'chk-2', text: 'Classify hardware into input, output and storage devices.', strandId: 'hardware_input', unitNumber: 2 },
  { id: 'chk-3', text: 'Differentiate manual and automatic input devices.', strandId: 'hardware_input', unitNumber: 4 },
  { id: 'chk-4', text: 'Identify different categories of software.', strandId: 'software_design', unitNumber: 3 },
  { id: 'chk-5', text: 'Format documents in Microsoft Word.', strandId: 'software_design', unitNumber: 5 },
  { id: 'chk-6', text: 'Insert, resize and position images.', strandId: 'software_design', unitNumber: 5 },
  { id: 'chk-7', text: 'Create bulleted and numbered lists.', strandId: 'software_design', unitNumber: 5 },
  { id: 'chk-8', text: 'Design and edit posters in Canva.', strandId: 'software_design', unitNumber: 6 },
  { id: 'chk-9', text: 'Explain how data helps solve problems.', strandId: 'data_problem_solving', unitNumber: 7 },
  { id: 'chk-10', text: 'Enter and organise data in Microsoft Excel.', strandId: 'excel_charts', unitNumber: 8 },
  { id: 'chk-11', text: 'Create summary tables.', strandId: 'excel_charts', unitNumber: 8 },
  { id: 'chk-12', text: 'Differentiate categorical and discrete data.', strandId: 'data_problem_solving', unitNumber: 9 },
  { id: 'chk-13', text: 'Create pie, bar and column charts.', strandId: 'excel_charts', unitNumber: 10 },
  { id: 'chk-14', text: 'Write and optimise algorithms.', strandId: 'algorithms_scratch', unitNumber: 12 },
  { id: 'chk-15', text: 'Use Repeat blocks in Scratch.', strandId: 'algorithms_scratch', unitNumber: 13 },
  { id: 'chk-16', text: 'Reset sprite position and size.', strandId: 'algorithms_scratch', unitNumber: 13 },
  { id: 'chk-17', text: 'Create a Catch the Apple game.', strandId: 'game_debugging', unitNumber: 14 },
  { id: 'chk-18', text: 'Use Score and Speed variables.', strandId: 'game_debugging', unitNumber: 14 },
  { id: 'chk-19', text: 'Apply conditional statements.', strandId: 'game_debugging', unitNumber: 14 },
  { id: 'chk-20', text: 'Edit sprites and create Stage backgrounds.', strandId: 'algorithms_scratch', unitNumber: 15 },
  { id: 'chk-21', text: 'Identify and correct bugs in programs.', strandId: 'game_debugging', unitNumber: 16 },
];
