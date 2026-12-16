import { GradeLevel } from '../types/assessment';

export interface WorksheetTrueFalseItem {
  id: string;
  statement: string;
  answer: boolean;
  explanation: string;
}

export interface WorksheetMcqItem {
  id: string;
  prompt: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
}

export interface WorksheetGapItem {
  id: string;
  beforeBlank: string;
  afterBlank: string;
  answer: string;
  explanation: string;
}

export interface GradeExamWorksheet {
  gradeLevel: GradeLevel;
  defaultTitle: string;
  subtitle: string;
  totalMarks: 20;
  section1Marks: 6;
  section2Marks: 7;
  section3Marks: 7;
  trueFalse: WorksheetTrueFalseItem[];
  multipleChoice: WorksheetMcqItem[];
  wordBank: string[];
  unusedWord: string;
  fillInGaps: WorksheetGapItem[];
}

export const GRADE_EXAM_WORKSHEETS: Record<GradeLevel, GradeExamWorksheet> = {
  grade1: {
    gradeLevel: 'grade1',
    defaultTitle: 'Grade 1 ICT & STEM Revision Worksheet',
    subtitle: 'Term Assessment Practice · Computer Parts, Paint, Data, Networks & Coding',
    totalMarks: 20,
    section1Marks: 6,
    section2Marks: 7,
    section3Marks: 7,
    trueFalse: [
      {
        id: 'g1-tf-1',
        statement: 'A monitor shows pictures, words, and videos on the screen.',
        answer: true,
        explanation: 'The monitor is the display screen that shows pictures, words, and videos.',
      },
      {
        id: 'g1-tf-2',
        statement: 'A mouse is used to type long stories and numbers.',
        answer: false,
        explanation: 'A keyboard is used to type letters and numbers; a mouse points, clicks, and selects.',
      },
      {
        id: 'g1-tf-3',
        statement: 'The Stamps tool in Tux Paint puts ready-made pictures onto a drawing.',
        answer: true,
        explanation: 'Tux Paint Stamps add ready-made pictures such as animals onto your canvas.',
      },
      {
        id: 'g1-tf-4',
        statement: 'Debugging means leaving a mistake inside a program without fixing it.',
        answer: false,
        explanation: 'Debugging means finding a bug (mistake) and fixing it, then running the program again.',
      },
      {
        id: 'g1-tf-5',
        statement: 'In Lightbot, the Jump block helps the robot climb up or down tiles.',
        answer: true,
        explanation: 'Lightbot uses the Jump block to move up onto higher tiles or down onto lower tiles.',
      },
      {
        id: 'g1-tf-6',
        statement: 'One single computer by itself makes a computer network.',
        answer: false,
        explanation: 'A network needs two or more computers connected together so they can communicate.',
      },
    ],
    multipleChoice: [
      {
        id: 'g1-mc-1',
        prompt: 'Which key deletes the letter right before the cursor?',
        options: ['Backspace', 'Spacebar', 'Caps Lock'],
        correctIndex: 0,
        explanation: 'Backspace erases the letter directly before the cursor.',
      },
      {
        id: 'g1-mc-2',
        prompt: 'Which part acts like the computer’s brain because it processes information?',
        options: ['Speakers', 'CPU', 'Mouse'],
        correctIndex: 1,
        explanation: 'The CPU (system unit) processes information and works like the brain of the computer.',
      },
      {
        id: 'g1-mc-3',
        prompt: 'Which Paint tool removes unwanted marks from a picture?',
        options: ['Fill', 'Shapes', 'Eraser'],
        correctIndex: 2,
        explanation: 'The Eraser tool removes unwanted lines or parts of a picture.',
      },
      {
        id: 'g1-mc-4',
        prompt: 'In an Excel table, what do we call one single box where data goes?',
        options: ['cell', 'stamp', 'folder'],
        correctIndex: 0,
        explanation: 'Each single box formed by a row and a column in a table is called a cell.',
      },
      {
        id: 'g1-mc-5',
        prompt: 'Which ScratchJr block makes a character look bigger on the stage?',
        options: ['Shrink', 'Grow', 'Go to Page'],
        correctIndex: 1,
        explanation: 'The Grow block increases a sprite’s size; Shrink makes it smaller.',
      },
      {
        id: 'g1-mc-6',
        prompt: 'In Lightbot, which command lights up a special blue tile?',
        options: ['Turn Right', 'Walk Forward', 'Light Up'],
        correctIndex: 2,
        explanation: 'Light Up turns on the light when the robot stands on a blue tile.',
      },
      {
        id: 'g1-mc-7',
        prompt: 'Which message is polite to send on Softros LAN Messenger?',
        options: ['“Please check my work!”', '“You are too slow!”', '“Stop messaging!”'],
        correctIndex: 0,
        explanation: 'Using kind, polite words like “Please check my work!” keeps class messaging friendly.',
      },
    ],
    wordBank: ['touchpad', 'Caps Lock', 'folder', 'app', 'bar graph', 'sequencing', 'bug', 'network'],
    unusedWord: 'network',
    fillInGaps: [
      {
        id: 'g1-gap-1',
        beforeBlank: 'On a laptop, we slide a finger on the ',
        afterBlank: ' to move the pointer.',
        answer: 'touchpad',
        explanation: 'A laptop uses a flat touchpad to move the pointer on screen.',
      },
      {
        id: 'g1-gap-2',
        beforeBlank: 'Pressing ',
        afterBlank: ' lets us type big CAPITAL letters.',
        answer: 'Caps Lock',
        explanation: 'Caps Lock switches typing between capital and small letters.',
      },
      {
        id: 'g1-gap-3',
        beforeBlank: 'We right-click, choose New, and click ',
        afterBlank: ' to keep saved files tidy.',
        answer: 'folder',
        explanation: 'Folders hold and organise saved computer files.',
      },
      {
        id: 'g1-gap-4',
        beforeBlank: 'Another name for a computer program is an ',
        afterBlank: '.',
        answer: 'app',
        explanation: 'App is short for application — another word for a program.',
      },
      {
        id: 'g1-gap-5',
        beforeBlank: 'In a ',
        afterBlank: ', a taller bar shows a greater number.',
        answer: 'bar graph',
        explanation: 'A bar graph compares numbers visually with bar heights.',
      },
      {
        id: 'g1-gap-6',
        beforeBlank: 'Putting instructions in the exact correct order is called ',
        afterBlank: '.',
        answer: 'sequencing',
        explanation: 'Sequencing means placing steps in the exact order needed to work.',
      },
      {
        id: 'g1-gap-7',
        beforeBlank: 'A mistake inside a computer program is called a ',
        afterBlank: '.',
        answer: 'bug',
        explanation: 'Coders call an error or mistake in a program a bug.',
      },
    ],
  },

  grade2: {
    gradeLevel: 'grade2',
    defaultTitle: 'Grade 2 ICT & STEM Revision Worksheet',
    subtitle: 'Term Assessment Practice · Hardware, Software, Canva, Data & Loops',
    totalMarks: 20,
    section1Marks: 6,
    section2Marks: 7,
    section3Marks: 7,
    trueFalse: [
      {
        id: 'g2-tf-1',
        statement: 'Hardware means the physical parts of a computer that we can touch.',
        answer: true,
        explanation: 'Physical parts like the monitor, keyboard, mouse, and hard drive are hardware.',
      },
      {
        id: 'g2-tf-2',
        statement: 'A printer is an input device because it sends sound into the computer.',
        answer: false,
        explanation: 'A printer is an output device that produces paper copies; a microphone inputs sound.',
      },
      {
        id: 'g2-tf-3',
        statement: 'A touchscreen acts as both an input device and an output device.',
        answer: true,
        explanation: 'You touch the screen to give input and look at it to see output.',
      },
      {
        id: 'g2-tf-4',
        statement: 'Real-world robots think for themselves without following any computer code.',
        answer: false,
        explanation: 'Real robots use sensors and follow computer programs written by humans.',
      },
      {
        id: 'g2-tf-5',
        statement: 'Keeping a backup copy protects your work if the main file is lost.',
        answer: true,
        explanation: 'A backup copy lets you recover important files if the original gets deleted or damaged.',
      },
      {
        id: 'g2-tf-6',
        statement: 'A Repeat loop makes a program much longer than writing every step separately.',
        answer: false,
        explanation: 'Repeat blocks keep code shorter and neater by repeating actions automatically.',
      },
    ],
    multipleChoice: [
      {
        id: 'g2-mc-1',
        prompt: 'Which part stores files and data permanently inside the computer for later use?',
        options: ['Hard drive', 'Speakers', 'Microphone'],
        correctIndex: 0,
        explanation: 'The hard drive stores files and programs so they remain saved for later.',
      },
      {
        id: 'g2-mc-2',
        prompt: 'Which item is an example of software?',
        options: ['Mouse', 'Canva', 'Keyboard'],
        correctIndex: 1,
        explanation: 'Canva is a program/app (software), while mouse and keyboard are hardware.',
      },
      {
        id: 'g2-mc-3',
        prompt: 'In Canva, which option lets you start from a ready-made poster layout?',
        options: ['Backspace', 'Printer', 'Templates'],
        correctIndex: 2,
        explanation: 'Canva templates give ready-made designs you can customize with text and pictures.',
      },
      {
        id: 'g2-mc-4',
        prompt: 'Which device lets a user point and tap directly on the display with a finger?',
        options: ['Touchscreen', 'Tower CPU', 'Hard drive'],
        correctIndex: 0,
        explanation: 'Touchscreens respond to finger taps directly on the display.',
      },
      {
        id: 'g2-mc-5',
        prompt: 'Which ScratchJr block repeats the blocks inside it without retyping them?',
        options: ['Delete', 'Repeat', 'End'],
        correctIndex: 1,
        explanation: 'The Repeat block runs a group of instructions multiple times.',
      },
      {
        id: 'g2-mc-6',
        prompt: 'What helps a real robot notice walls, light, or objects around it?',
        options: ['Paint brush', 'Mouse pad', 'Sensors'],
        correctIndex: 2,
        explanation: 'Robots use sensors to gather information from their surroundings.',
      },
      {
        id: 'g2-mc-7',
        prompt: 'Which posture habit is safest while typing at a computer?',
        options: ['Sit up straight', 'Lean onto the screen', 'Twist sideways'],
        correctIndex: 0,
        explanation: 'Sitting up straight keeps your back, neck, and wrists comfortable while typing.',
      },
    ],
    wordBank: ['software', 'output', 'sensors', 'backup', 'loop', 'debugging', 'folder', 'template'],
    unusedWord: 'template',
    fillInGaps: [
      {
        id: 'g2-gap-1',
        beforeBlank: 'Programs and apps that tell hardware what to do are called ',
        afterBlank: '.',
        answer: 'software',
        explanation: 'Software is the set of instructions and programs running on hardware.',
      },
      {
        id: 'g2-gap-2',
        beforeBlank: 'Speakers and printers are ',
        afterBlank: ' devices because they share results from the computer.',
        answer: 'output',
        explanation: 'Output devices display, play sound from, or print information.',
      },
      {
        id: 'g2-gap-3',
        beforeBlank: 'A factory robot uses ',
        afterBlank: ' to detect where an object is.',
        answer: 'sensors',
        explanation: 'Sensors let robots measure and react to their environment.',
      },
      {
        id: 'g2-gap-4',
        beforeBlank: 'Saving an extra copy of a file on another drive creates a ',
        afterBlank: '.',
        answer: 'backup',
        explanation: 'A backup protects against accidental deletion or hardware failure.',
      },
      {
        id: 'g2-gap-5',
        beforeBlank: 'Putting files inside a named ',
        afterBlank: ' makes them quick to search and find.',
        answer: 'folder',
        explanation: 'Folders group related files together cleanly.',
      },
      {
        id: 'g2-gap-6',
        beforeBlank: 'Repeating steps automatically with a Repeat block is called a ',
        afterBlank: '.',
        answer: 'loop',
        explanation: 'A loop repeats a block of instructions multiple times.',
      },
      {
        id: 'g2-gap-7',
        beforeBlank: 'Checking what went wrong and fixing a coding mistake is ',
        afterBlank: '.',
        answer: 'debugging',
        explanation: 'Debugging finds and repairs mistakes in a program.',
      },
    ],
  },

  grade3: {
    gradeLevel: 'grade3',
    defaultTitle: 'Grade 3 ICT & STEM Revision Worksheet',
    subtitle: 'Term Assessment Practice · Hardware, Excel Charts, Scratch Logic & Debugging',
    totalMarks: 20,
    section1Marks: 6,
    section2Marks: 7,
    section3Marks: 7,
    trueFalse: [
      {
        id: 'g3-tf-1',
        statement: 'Software can be physically picked up and held in your hand.',
        answer: false,
        explanation: 'Hardware can be touched; software consists of digital programs and instructions.',
      },
      {
        id: 'g3-tf-2',
        statement: 'A barcode scanner at a shop is an automatic input device.',
        answer: true,
        explanation: 'A barcode scanner reads product codes automatically without typing each digit.',
      },
      {
        id: 'g3-tf-3',
        statement: 'In Microsoft Word, Ctrl + B turns selected text bold.',
        answer: true,
        explanation: 'Ctrl + B applies bold styling to make titles or keywords stand out.',
      },
      {
        id: 'g3-tf-4',
        statement: 'Categorical data consists strictly of numbers that you add together with AutoSum.',
        answer: false,
        explanation: 'Categorical data uses labels or groups (like favourite fruits), while discrete data counts whole numbers.',
      },
      {
        id: 'g3-tf-5',
        statement: 'In Excel, AutoSum quickly adds up a column or row of numbers.',
        answer: true,
        explanation: 'AutoSum inserts a =SUM() formula to total numbers automatically.',
      },
      {
        id: 'g3-tf-6',
        statement: 'In Scratch, a variable like Score stays fixed and can never change while playing.',
        answer: false,
        explanation: 'Variables are boxes that store changing values such as Score or Speed during a game.',
      },
    ],
    multipleChoice: [
      {
        id: 'g3-mc-1',
        prompt: 'Which device belongs in the Storage hardware group?',
        options: ['USB flash drive', 'Microphone', 'Printer'],
        correctIndex: 0,
        explanation: 'A USB flash drive stores files for future use; microphone is input and printer is output.',
      },
      {
        id: 'g3-mc-2',
        prompt: 'In Canva, which handles keep a picture’s shape neat without stretching when resizing?',
        options: ['Side handles', 'Corner handles', 'Top handle'],
        correctIndex: 1,
        explanation: 'Dragging corner handles scales width and height proportionally.',
      },
      {
        id: 'g3-mc-3',
        prompt: 'Which chart is best for showing parts of a whole out of 100%?',
        options: ['Line table', 'Flowchart', 'Pie chart'],
        correctIndex: 2,
        explanation: 'A pie chart displays slices making up a whole dataset.',
      },
      {
        id: 'g3-mc-4',
        prompt: 'In Excel, what is the name of the cell at column B and row 4?',
        options: ['B4', '4B', 'B+4'],
        correctIndex: 0,
        explanation: 'Cell references always put the column letter first, then the row number (B4).',
      },
      {
        id: 'g3-mc-5',
        prompt: 'Which Scratch block helps shorten code when an action happens 10 times?',
        options: ['Say hello', 'Repeat 10', 'Stop all'],
        correctIndex: 1,
        explanation: 'A Repeat block runs the inside steps multiple times concisely.',
      },
      {
        id: 'g3-mc-6',
        prompt: 'In Catch the Apple, what happens if we forget to reset Score to 0 at the start?',
        options: ['The sprite disappears', 'The backdrop deletes', 'Old points remain from the last game'],
        correctIndex: 2,
        explanation: 'Resetting Score to 0 when Green Flag is clicked ensures every new game starts fairly.',
      },
      {
        id: 'g3-mc-7',
        prompt: 'Which type of data counts whole items such as “14 students”?',
        options: ['Discrete data', 'Categorical data', 'Graphic data'],
        correctIndex: 0,
        explanation: 'Discrete data counts exact whole-number quantities.',
      },
    ],
    wordBank: ['storage', 'AutoSum', 'variable', 'categorical', 'costume', 'conditional', 'debugging', 'Repeat'],
    unusedWord: 'Repeat',
    fillInGaps: [
      {
        id: 'g3-gap-1',
        beforeBlank: 'A hard drive or memory card is a ',
        afterBlank: ' device that keeps files saved.',
        answer: 'storage',
        explanation: 'Storage hardware holds files safely for later.',
      },
      {
        id: 'g3-gap-2',
        beforeBlank: 'Survey answers such as “Red, Blue, Green” are examples of ',
        afterBlank: ' data.',
        answer: 'categorical',
        explanation: 'Categorical data sorts information into named labels or groups.',
      },
      {
        id: 'g3-gap-3',
        beforeBlank: 'In Microsoft Excel, ',
        afterBlank: ' adds up a selected list of numbers quickly.',
        answer: 'AutoSum',
        explanation: 'AutoSum calculates the sum of selected cells automatically.',
      },
      {
        id: 'g3-gap-4',
        beforeBlank: 'Changing a Scratch sprite’s ',
        afterBlank: ' makes it look like it is walking or waving.',
        answer: 'costume',
        explanation: 'Switching costumes creates animation for a Scratch sprite.',
      },
      {
        id: 'g3-gap-5',
        beforeBlank: 'In Scratch, Score is a ',
        afterBlank: ' that stores points during the game.',
        answer: 'variable',
        explanation: 'A variable holds a number or value that updates while a program runs.',
      },
      {
        id: 'g3-gap-6',
        beforeBlank: 'An “if touching bowl” block is a ',
        afterBlank: ' statement that checks a rule.',
        answer: 'conditional',
        explanation: 'Conditionals make decisions based on whether a condition is true.',
      },
      {
        id: 'g3-gap-7',
        beforeBlank: 'Testing a game, spotting why apples fall too fast, and fixing it is ',
        afterBlank: '.',
        answer: 'debugging',
        explanation: 'Debugging means locating and fixing errors in code.',
      },
    ],
  },

  grade4: {
    gradeLevel: 'grade4',
    defaultTitle: 'Grade 4 ICT & STEM Revision Worksheet',
    subtitle: 'Term Assessment Practice · Networks, Web, Arduino, Inputs & Tinkercad',
    totalMarks: 20,
    section1Marks: 6,
    section2Marks: 7,
    section3Marks: 7,
    trueFalse: [
      {
        id: 'g4-tf-1',
        statement: 'Pressing Delete erases the character after the cursor, while Backspace erases before it.',
        answer: true,
        explanation: 'Backspace deletes backward (left of cursor); Delete removes forward (right of cursor).',
      },
      {
        id: 'g4-tf-2',
        statement: 'A WAN covers only one small classroom or home, while a LAN spans across countries.',
        answer: false,
        explanation: 'LAN is a Local Area Network (one room/building); WAN is a Wide Area Network spanning cities or countries.',
      },
      {
        id: 'g4-tf-3',
        statement: 'The Internet and the World Wide Web are the exact same thing.',
        answer: false,
        explanation: 'The Internet is the global network of connected computers; the World Wide Web is the collection of webpages accessed over it.',
      },
      {
        id: 'g4-tf-4',
        statement: 'In Arduino, the longer leg of an LED is the positive anode and connects toward power.',
        answer: true,
        explanation: 'An LED has polarity: the longer leg is positive (+) anode and the shorter leg is negative (-) cathode.',
      },
      {
        id: 'g4-tf-5',
        statement: 'Code inside void setup() repeats endlessly over and over while Arduino is powered.',
        answer: false,
        explanation: 'setup() runs only once at startup; loop() repeats continuously.',
      },
      {
        id: 'g4-tf-6',
        statement: 'When using pinMode(pin, INPUT_PULLUP), pressing the button reads LOW.',
        answer: true,
        explanation: 'INPUT_PULLUP keeps the pin HIGH when released and pulls it LOW when pressed to GND.',
      },
    ],
    multipleChoice: [
      {
        id: 'g4-mc-1',
        prompt: 'Which keyboard shortcut saves your current document quickly?',
        options: ['Ctrl + S', 'Ctrl + Z', 'Ctrl + Y'],
        correctIndex: 0,
        explanation: 'Ctrl + S saves; Ctrl + Z undoes and Ctrl + Y redoes.',
      },
      {
        id: 'g4-mc-2',
        prompt: 'Which connection uses a physical cable for fast, stable classroom networking?',
        options: ['Bluetooth', 'Ethernet', 'Wi-Fi'],
        correctIndex: 1,
        explanation: 'Ethernet uses a wired cable; Wi-Fi and Bluetooth are wireless.',
      },
      {
        id: 'g4-mc-3',
        prompt: 'In Arduino C++, which symbol compares whether two values are equal inside an if statement?',
        options: ['=', '->', '=='],
        correctIndex: 2,
        explanation: 'Single = assigns a value; double == compares equality inside conditions.',
      },
      {
        id: 'g4-mc-4',
        prompt: 'What is the maximum brightness value accepted by analogWrite(pin, value) on an Arduino?',
        options: ['255', '100', '1023'],
        correctIndex: 0,
        explanation: 'PWM analogWrite() accepts values from 0 (off) to 255 (full brightness).',
      },
      {
        id: 'g4-mc-5',
        prompt: 'What is the unique web address typed into a browser to open a page?',
        options: ['CPU', 'URL', 'RAM'],
        correctIndex: 1,
        explanation: 'URL (Uniform Resource Locator) is the address of a webpage.',
      },
      {
        id: 'g4-mc-6',
        prompt: 'In Tinkercad 3D, which button combines separate shapes into one unified model?',
        options: ['Duplicate', 'Workplane', 'Group'],
        correctIndex: 2,
        explanation: 'Group merges selected 3D shapes into a single combined object.',
      },
      {
        id: 'g4-mc-7',
        prompt: 'Which Arduino function checks whether a pushbutton is HIGH or LOW?',
        options: ['digitalRead()', 'analogWrite()', 'delay()'],
        correctIndex: 0,
        explanation: 'digitalRead(pin) reads a digital HIGH or LOW signal from an input pin.',
      },
    ],
    wordBank: ['Wi-Fi', 'URL', 'hyperlink', 'variable', 'decomposition', 'Serial Monitor', 'PWM', 'Ethernet'],
    unusedWord: 'Ethernet',
    fillInGaps: [
      {
        id: 'g4-gap-1',
        beforeBlank: 'Wireless internet access across a school uses ',
        afterBlank: ' signals instead of cables.',
        answer: 'Wi-Fi',
        explanation: 'Wi-Fi connects laptops and tablets wirelessly.',
      },
      {
        id: 'g4-gap-2',
        beforeBlank: 'A clickable link that jumps from one webpage to another is a ',
        afterBlank: '.',
        answer: 'hyperlink',
        explanation: 'Hyperlinks connect pages across the World Wide Web.',
      },
      {
        id: 'g4-gap-3',
        beforeBlank: 'Every webpage has a unique address called a ',
        afterBlank: '.',
        answer: 'URL',
        explanation: 'Browsers open websites using their URL.',
      },
      {
        id: 'g4-gap-4',
        beforeBlank: 'Breaking a big project like a traffic light into smaller tasks is ',
        afterBlank: '.',
        answer: 'decomposition',
        explanation: 'Decomposition splits complex problems into manageable steps.',
      },
      {
        id: 'g4-gap-5',
        beforeBlank: 'A named container such as int waitTime = 500; is an Arduino ',
        afterBlank: '.',
        answer: 'variable',
        explanation: 'Variables store values like pin numbers or wait durations.',
      },
      {
        id: 'g4-gap-6',
        beforeBlank: 'The ',
        afterBlank: ' displays live messages and button values sent by the Arduino.',
        answer: 'Serial Monitor',
        explanation: 'Serial.println() prints live readings to the Serial Monitor.',
      },
      {
        id: 'g4-gap-7',
        beforeBlank: 'Fading an LED smoothly from dim to bright uses ',
        afterBlank: ' on pins marked with ~.',
        answer: 'PWM',
        explanation: 'Pulse Width Modulation (PWM) lets analogWrite() vary LED brightness.',
      },
    ],
  },

  grade5: {
    gradeLevel: 'grade5',
    defaultTitle: 'Grade 5 ICT & STEM Revision Worksheet',
    subtitle: 'Term Assessment Practice · OS, Storage, Word, Spreadsheets, Arduino & Breadboards',
    totalMarks: 20,
    section1Marks: 6,
    section2Marks: 7,
    section3Marks: 7,
    trueFalse: [
      {
        id: 'g5-tf-1',
        statement: 'RAM is permanent storage that keeps all files saved even when power is turned off.',
        answer: false,
        explanation: 'RAM is temporary working memory that clears when the computer powers off.',
      },
      {
        id: 'g5-tf-2',
        statement: 'In Microsoft Word, Heading 1, Heading 2, and Heading 3 styles let Word build an automatic Table of Contents.',
        answer: true,
        explanation: 'Applying built-in Heading styles enables automatic Table of Contents generation.',
      },
      {
        id: 'g5-tf-3',
        statement: 'When sorting a spreadsheet table, you should include the Totals row at the bottom inside the sort.',
        answer: false,
        explanation: 'Exclude summary/Totals rows before sorting data rows so totals stay at the bottom.',
      },
      {
        id: 'g5-tf-4',
        statement: 'An LED should be connected in series with a 220-ohm resistor to prevent excess current damage.',
        answer: true,
        explanation: 'A 220-ohm current-limiting resistor protects LEDs from burning out.',
      },
      {
        id: 'g5-tf-5',
        statement: 'In a series circuit, if one bulb breaks, the other bulbs still stay lit brightly.',
        answer: false,
        explanation: 'A break in a series loop stops current everywhere; parallel circuits keep other branches working.',
      },
      {
        id: 'g5-tf-6',
        statement: 'Arduino uses // at the start of a line to add human-readable comments that the board ignores.',
        answer: true,
        explanation: 'Comments starting with // document code for humans without affecting execution.',
      },
    ],
    multipleChoice: [
      {
        id: 'g5-mc-1',
        prompt: 'Which shortcut opens Task Manager directly in Windows?',
        options: ['Ctrl + Shift + Esc', 'Ctrl + S', 'Alt + Tab'],
        correctIndex: 0,
        explanation: 'Ctrl + Shift + Esc opens Task Manager directly so you can inspect processes or End Task.',
      },
      {
        id: 'g5-mc-2',
        prompt: 'Which storage unit is larger than a Megabyte (MB) and smaller than a Terabyte (TB)?',
        options: ['Kilobyte (KB)', 'Gigabyte (GB)', 'Byte'],
        correctIndex: 1,
        explanation: 'The order is Bit < Byte < KB < MB < GB < TB.',
      },
      {
        id: 'g5-mc-3',
        prompt: 'Which spreadsheet formula calculates the mean of cells B2 through B6?',
        options: ['=SUM(B2:B6)', '=TOTAL(B2:B6)', '=AVERAGE(B2:B6)'],
        correctIndex: 2,
        explanation: '=AVERAGE(B2:B6) computes the arithmetic mean of that range.',
      },
      {
        id: 'g5-mc-4',
        prompt: 'Data you collect yourself through a class survey is called:',
        options: ['Primary data', 'Secondary data', 'Optical data'],
        correctIndex: 0,
        explanation: 'Primary data is collected firsthand; secondary data comes from existing sources.',
      },
      {
        id: 'g5-mc-5',
        prompt: 'Which Arduino loop runs a known number of repetitions cleanly with a counter?',
        options: ['if statement', 'for loop', 'pinMode()'],
        correctIndex: 1,
        explanation: 'A for loop repeats a block a set number of times using a counter.',
      },
      {
        id: 'g5-mc-6',
        prompt: 'On a potentiometer, which terminal connects to an Arduino analog input pin like A0?',
        options: ['Left outer leg', 'Right outer leg', 'Middle wiper pin'],
        correctIndex: 2,
        explanation: 'Outer legs connect to 5V and GND; the middle wiper outputs the varying voltage to A0.',
      },
      {
        id: 'g5-mc-7',
        prompt: 'Which Word feature keeps section headings starting cleanly at the top of a new page?',
        options: ['Page Break', 'Bullets', 'Font Colour'],
        correctIndex: 0,
        explanation: 'Inserting a Page Break moves text to the top of the next page cleanly.',
      },
    ],
    wordBank: ['operating system', 'cloud storage', 'semicolon', 'parallel', 'resistor', 'numbered', 'secondary', 'RAM'],
    unusedWord: 'RAM',
    fillInGaps: [
      {
        id: 'g5-gap-1',
        beforeBlank: 'Windows and macOS are examples of an ',
        afterBlank: ' that manages hardware and apps.',
        answer: 'operating system',
        explanation: 'An OS manages computer hardware, files, and running software.',
      },
      {
        id: 'g5-gap-2',
        beforeBlank: 'Saving files online so you can open them on another device uses ',
        afterBlank: '.',
        answer: 'cloud storage',
        explanation: 'Cloud storage keeps backups accessible over the Internet.',
      },
      {
        id: 'g5-gap-3',
        beforeBlank: 'Step-by-step instructions like a recipe should use a ',
        afterBlank: ' list in Word.',
        answer: 'numbered',
        explanation: 'Numbered lists show ordered steps; bulleted lists are for unordered items.',
      },
      {
        id: 'g5-gap-4',
        beforeBlank: 'Weather records downloaded from a government website are ',
        afterBlank: ' data.',
        answer: 'secondary',
        explanation: 'Secondary data was gathered earlier by someone else.',
      },
      {
        id: 'g5-gap-5',
        beforeBlank: 'Almost every statement in Arduino C++ must end with a ',
        afterBlank: ' (;).',
        answer: 'semicolon',
        explanation: 'Missing a semicolon causes a syntax compile error in Arduino IDE.',
      },
      {
        id: 'g5-gap-6',
        beforeBlank: 'When two LEDs sit on separate branches across 5V and GND, they are wired in ',
        afterBlank: '.',
        answer: 'parallel',
        explanation: 'Parallel branches each get full voltage independently.',
      },
      {
        id: 'g5-gap-7',
        beforeBlank: 'A 220-ohm ',
        afterBlank: ' limits electric current so the LED does not burn out.',
        answer: 'resistor',
        explanation: 'Resistors restrict current flow safely through LEDs.',
      },
    ],
  },

  grade6: {
    gradeLevel: 'grade6',
    defaultTitle: 'Grade 6 ICT & STEM Revision Worksheet',
    subtitle: 'Term Assessment Practice · Design, Flowcharts, Spreadsheets, Analog & Melodies',
    totalMarks: 20,
    section1Marks: 6,
    section2Marks: 7,
    section3Marks: 7,
    trueFalse: [
      {
        id: 'g6-tf-1',
        statement: 'Using more than two font families in a single Canva poster usually keeps the design clean and balanced.',
        answer: false,
        explanation: 'Good graphic design limits a layout to a maximum of 2 matching fonts.',
      },
      {
        id: 'g6-tf-2',
        statement: 'In a flowchart, a diamond shape shows a Decision with Yes and No branches.',
        answer: true,
        explanation: 'Standard flowcharts use a diamond for decisions, oval for Start/End, and rectangle for processes.',
      },
      {
        id: 'g6-tf-3',
        statement: 'OCR converts printed or scanned paper text into editable digital text automatically.',
        answer: true,
        explanation: 'Optical Character Recognition (OCR) recognises characters in scanned images as editable text.',
      },
      {
        id: 'g6-tf-4',
        statement: 'Arduino’s analogRead(A0) returns values between 0 and 255.',
        answer: false,
        explanation: 'analogRead() returns a 10-bit reading from 0 to 1023; analogWrite() uses 0 to 255.',
      },
      {
        id: 'g6-tf-5',
        statement: 'In Word, enabling “Different First Page” hides the header and footer on the cover page only.',
        answer: true,
        explanation: 'Different First Page keeps cover pages clean while numbering content pages starting from page 2.',
      },
      {
        id: 'g6-tf-6',
        statement: 'A passive piezo buzzer can play different musical pitches without using tone().',
        answer: false,
        explanation: 'A passive buzzer needs tone(pin, frequency) or pitches.h frequencies to produce musical notes.',
      },
    ],
    multipleChoice: [
      {
        id: 'g6-mc-1',
        prompt: 'Which flowchart symbol represents a calculation or step such as “Add 1 to Score”?',
        options: ['Rectangle (Process)', 'Diamond (Decision)', 'Oval (Terminator)'],
        correctIndex: 0,
        explanation: 'A rectangle represents a process or action step inside a flowchart.',
      },
      {
        id: 'g6-mc-2',
        prompt: 'Which spreadsheet formula finds the spread (range) of scores in C2:C10?',
        options: ['=SUM(C2:C10)', '=MAX(C2:C10)-MIN(C2:C10)', '=AVERAGE(C2:C10)'],
        correctIndex: 1,
        explanation: 'Range equals highest score minus lowest score: =MAX(C2:C10)-MIN(C2:C10).',
      },
      {
        id: 'g6-mc-3',
        prompt: 'Which component processes graphics and heavy visual rendering on a computer?',
        options: ['Barcode scanner', '3D printer', 'GPU'],
        correctIndex: 2,
        explanation: 'The Graphics Processing Unit (GPU) accelerates visual rendering and graphics tasks.',
      },
      {
        id: 'g6-mc-4',
        prompt: 'Which Arduino function scales a 0–1023 sensor reading cleanly down to a 0–255 PWM range?',
        options: ['map()', 'noTone()', 'pinMode()'],
        correctIndex: 0,
        explanation: 'map(val, 0, 1023, 0, 255) converts analog input range to PWM output range.',
      },
      {
        id: 'g6-mc-5',
        prompt: 'Which Arduino tool draws live line graphs of sensor readings over time?',
        options: ['Canva Layers', 'Serial Plotter', 'Page X of Y'],
        correctIndex: 1,
        explanation: 'Serial Plotter graphs numeric Serial.println() streams visually in real time.',
      },
      {
        id: 'g6-mc-6',
        prompt: 'Which two arrays work together to store a buzzer song’s pitch sequence and timing?',
        options: ['setup[] and loop[]', 'high[] and low[]', 'melody[] and noteDurations[]'],
        correctIndex: 2,
        explanation: 'melody[] holds note frequencies and noteDurations[] holds each note’s beat length.',
      },
      {
        id: 'g6-mc-7',
        prompt: 'Which Canva principle ensures dark text stands out clearly against a light background?',
        options: ['Contrast', 'Rotation', 'Grouping'],
        correctIndex: 0,
        explanation: 'Strong contrast between text and background keeps designs easy to read.',
      },
    ],
    wordBank: ['motherboard', 'alignment', 'digitisation', 'analogRead', 'noTone', 'for', 'diamond', 'MAX'],
    unusedWord: 'MAX',
    fillInGaps: [
      {
        id: 'g6-gap-1',
        beforeBlank: 'Lining up headings, images, and text boxes in tidy columns creates good ',
        afterBlank: '.',
        answer: 'alignment',
        explanation: 'Alignment keeps elements neatly lined up along edges or columns.',
      },
      {
        id: 'g6-gap-2',
        beforeBlank: 'The main circuit board that connects the CPU, RAM, and storage is the ',
        afterBlank: '.',
        answer: 'motherboard',
        explanation: 'The motherboard links all core computer components together.',
      },
      {
        id: 'g6-gap-3',
        beforeBlank: 'Turning paper photos or handwritten forms into digital computer files is ',
        afterBlank: '.',
        answer: 'digitisation',
        explanation: 'Digitisation converts physical information into digital data.',
      },
      {
        id: 'g6-gap-4',
        beforeBlank: 'A ',
        afterBlank: ' flowchart box asks a Yes/No question before branching.',
        answer: 'diamond',
        explanation: 'Decisions in flowcharts are drawn as diamonds.',
      },
      {
        id: 'g6-gap-5',
        beforeBlank: 'Arduino reads a potentiometer’s voltage (0–1023) using ',
        afterBlank: '(A0).',
        answer: 'analogRead',
        explanation: 'analogRead(A0) measures continuous analog voltage levels.',
      },
      {
        id: 'g6-gap-6',
        beforeBlank: 'Calling ',
        afterBlank: '(buzzerPin) stops the note cleanly between beats.',
        answer: 'noTone',
        explanation: 'noTone() silences the buzzer after a note finishes.',
      },
      {
        id: 'g6-gap-7',
        beforeBlank: 'A ',
        afterBlank: ' loop steps through every note index in melody[] automatically.',
        answer: 'for',
        explanation: 'A for loop iterates through each element of the melody[] array.',
      },
    ],
  },
};
