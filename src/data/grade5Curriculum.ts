import { ChecklistItem, RevisionUnit, StrandInfo, VocabularyTerm } from '../types/assessment';

export const GRADE5_STRANDS: StrandInfo[] = [
  {
    id: 'g5_os_storage',
    code: 'S1',
    title: 'OS, Task Manager & Digital Storage',
    shortTitle: 'OS & Storage',
    units: [1, 2, 3, 4, 5],
    description:
      'RAM and operating systems, Task Manager (Ctrl+Shift+Esc), files/folders, storage units (Bit to TB), and internal, cloud, magnetic, optical, and solid-state storage.',
  },
  {
    id: 'g5_canva_word',
    code: 'S2',
    title: 'Canva & Word Document Design',
    shortTitle: 'Canva & Word',
    units: [6, 7, 8, 9, 10],
    description:
      'Canva layers and exports, Word margins/page breaks, Heading 1–3 styles, dynamic page numbers, automatic Table of Contents, pictures/shapes, and bulleted vs. numbered lists.',
  },
  {
    id: 'g5_spreadsheets_data',
    code: 'S3',
    title: 'Spreadsheets & Statistical Data',
    shortTitle: 'Sheets & Data',
    units: [11, 12, 13, 14],
    description:
      'Spreadsheets using =SUM() and =AVERAGE(), sorting complete tables descending without summary rows, the 5 stages of statistical investigation, and primary vs. secondary data.',
  },
  {
    id: 'g5_arduino_pwm',
    code: 'S4',
    title: 'Arduino Structure, Loops & PWM',
    shortTitle: 'Arduino & PWM',
    units: [15, 16, 17],
    description:
      'Arduino hardware and IDE, setup()/loop(), pinMode/digitalWrite/delay, C++ syntax (;, {}, //), variables, for loops, and analogWrite() PWM values (0–255).',
  },
  {
    id: 'g5_circuits_inputs',
    code: 'S5',
    title: 'Circuits, Pushbuttons & IF-ELSE',
    shortTitle: 'Circuits & IF-ELSE',
    units: [18, 19, 20],
    description:
      'Series vs. parallel circuits, digitalRead() with INPUT_PULLUP (pressed = LOW, released = HIGH), two-button control, and if/if-else logic (= vs ==).',
  },
  {
    id: 'g5_breadboard_potentiometer',
    code: 'S6',
    title: 'Breadboards, Potentiometer & Buzzer',
    shortTitle: 'Breadboard & Pot',
    units: [21, 22, 23],
    description:
      'Breadboard rails, LED polarity (anode/cathode) with 220-ohm resistors, potentiometer outer terminals and middle wiper, parallel LEDs + buzzer wiring, and troubleshooting.',
  },
];

export const GRADE5_REVISION_UNITS: RevisionUnit[] = [
  {
    unitNumber: 1,
    strandId: 'g5_os_storage',
    part: 'ICT',
    title: 'RAM and Operating Systems',
    summary:
      'RAM temporarily holds active programs and files while a computer is on, while the operating system (OS) manages hardware, runs programs, and provides the user interface.',
    keyPoints: [
      'RAM (Random Access Memory) is temporary memory: everything stored in RAM is erased when the computer is turned off.',
      'More RAM allows a computer to keep more programs open and running smoothly at the same time.',
      'An operating system (OS) manages hardware, runs other software, and gives us the screen, icons, and menus to control the device.',
    ],
    comparisonTable: {
      headers: ['Operating System', 'Common Device'],
      rows: [
        ['Windows', 'Many desktop and laptop computers'],
        ['macOS', 'Apple computers'],
        ['iOS', 'Apple phones and tablets'],
        ['Android', 'Many phones and tablets'],
      ],
    },
    examTip: 'Remember: RAM is temporary (clears on power off), whereas the OS is the main system software that runs the device.',
  },
  {
    unitNumber: 2,
    strandId: 'g5_os_storage',
    part: 'ICT',
    title: 'Task Manager and Background Tasks',
    summary:
      'Task Manager shows running programs, background processes, and how much memory and processing power the computer is using.',
    keyPoints: [
      'Open Task Manager directly by pressing Ctrl + Shift + Esc.',
      'The Processes section lists running programs and processes, including minimised programs.',
      'If a program freezes or stops responding, select it in Task Manager and choose End Task.',
      'A background task runs behind the scenes while we work; the OS shares computer resources between programs.',
    ],
    examTip: 'Memorise the shortcut Ctrl + Shift + Esc to open Task Manager directly and End Task to stop a frozen program.',
  },
  {
    unitNumber: 3,
    strandId: 'g5_os_storage',
    part: 'ICT',
    title: 'Files, Folders and File Systems',
    summary:
      'A file system is the method an operating system uses to organise, name, store, and locate files inside folders and subfolders on a storage device.',
    keyPoints: [
      'A file is saved information such as a document, picture, video, or program.',
      'A folder groups and organises related files (and can hold subfolders).',
      'Clear, descriptive file names make saved work much easier to find later.',
      'File Explorer is used in Windows to browse files, folders, and storage locations.',
    ],
    examTip: 'Distinguish between a file (saved data), a folder (a container for files), and File Explorer (the Windows browsing tool).',
  },
  {
    unitNumber: 4,
    strandId: 'g5_os_storage',
    part: 'ICT',
    title: 'Measuring Digital Storage',
    summary:
      'Digital storage is measured from bits and bytes up to kilobytes, megabytes, gigabytes, and terabytes depending on file or drive size.',
    keyPoints: [
      'Order from smallest to largest: Bit → Byte (B) → Kilobyte (KB) → Megabyte (MB) → Gigabyte (GB) → Terabyte (TB).',
      'A bit is a single 0 or 1; a byte (B) is a group of 8 bits and is the basic unit of digital storage.',
      'Typical file sizes: short text file = a few KB; photograph = a few MB; movie = a few GB; large drives = TB.',
    ],
    comparisonTable: {
      headers: ['Unit', 'Meaning / Typical Use'],
      rows: [
        ['Bit', 'Smallest unit of data; a 0 or 1'],
        ['Byte (B)', 'A group of 8 bits'],
        ['Kilobyte (KB)', 'Small files such as short text documents'],
        ['Megabyte (MB)', 'Photographs and music files'],
        ['Gigabyte (GB)', 'Videos, apps, and device storage'],
        ['Terabyte (TB)', 'Very large storage capacities'],
      ],
    },
    examTip: 'Always check the order Bit < Byte < KB < MB < GB < TB and remember 1 Byte = 8 bits.',
  },
  {
    unitNumber: 5,
    strandId: 'g5_os_storage',
    part: 'ICT',
    title: 'Types of Storage',
    summary:
      'Storage can be grouped by location (internal, removable USB, cloud) and by technology (magnetic HDD, optical disc, solid-state SSD/flash).',
    keyPoints: [
      'Internal storage is fitted inside the computer (fast, not easy to carry); USB flash drives are portable but can be lost or damaged; Cloud storage saves on online servers (accessible anywhere, needs Internet).',
      'Magnetic storage (HDD) holds large data at low cost but has spinning moving parts that can break.',
      'Optical storage (CD, DVD, Blu-ray) uses a laser; inexpensive and portable, but holds less data and can be scratched.',
      'Solid-state storage (SSD, USB flash drive, memory card) uses electronic memory with no moving parts, making an SSD faster and more durable than an HDD.',
    ],
    comparisonTable: {
      headers: ['Technology', 'Examples', 'Key Advantage / Limitation'],
      rows: [
        ['Magnetic', 'Hard disk drive (HDD)', 'Large capacity; has moving parts that can break'],
        ['Optical', 'CD, DVD, Blu-ray disc', 'Portable & inexpensive; lower capacity & can scratch'],
        ['Solid-state', 'SSD, USB flash drive, memory card', 'Fast & durable (no moving parts); costs more per GB'],
      ],
    },
    examTip: 'Know WHY an SSD is faster than an HDD: electronic memory with no spinning disks or moving read/write parts.',
  },
  {
    unitNumber: 6,
    strandId: 'g5_canva_word',
    part: 'ICT',
    title: 'Canva – Design Skills',
    summary:
      'Canva lets you build posters, presentations, and cards using templates, uploads, text boxes, elements, layered objects, and image exports.',
    keyPoints: [
      'Use Templates for ready-made editable layouts, Uploads to add pictures from your computer, Text boxes for writing, and Elements for shapes, icons, lines, and stickers.',
      'Drag a corner handle when resizing to keep an image’s proportions and avoid stretching it.',
      'Layers stack objects like sheets of paper; Bring Forward moves an item in front, while Send Backward moves it behind.',
      'Download finished Canva designs as PNG, JPG, or PDF files.',
    ],
    examTip: 'Corner handles protect proportions; Bring Forward / Send Backward control layer order.',
  },
  {
    unitNumber: 7,
    strandId: 'g5_canva_word',
    part: 'ICT',
    title: 'Microsoft Word – Formatting and Page Layout',
    summary:
      'Microsoft Word provides text formatting (bold, italics, underline, alignment) and page layout controls (margins, line spacing, page breaks, headers, footers).',
    keyPoints: [
      'Bold makes text darker/thicker; Italics makes text slanted; Underline places a line below text; Alignment positions text left, centre, right, or justified.',
      'Line spacing controls the gap between lines; Margins are blank spaces around the edges (students practised 2.5 cm custom margins on all sides).',
      'A page break (shortcut Ctrl + Enter) moves text cleanly to the top of a new page without pressing Enter repeatedly.',
      'Headers appear at the top of a page and Footers appear at the bottom.',
    ],
    comparisonTable: {
      headers: ['Feature', 'Meaning'],
      rows: [
        ['Margins', 'Blank spaces around page edges (e.g., 2.5 cm all sides)'],
        ['Page break (Ctrl + Enter)', 'Moves text to the start of a new page'],
        ['Header / Footer', 'Text at the top / bottom of a page'],
        ['Line spacing', 'Vertical gap between lines of text'],
      ],
    },
    examTip: 'Use Ctrl + Enter for a clean page break, never repeated Enter presses.',
  },
  {
    unitNumber: 8,
    strandId: 'g5_canva_word',
    part: 'ICT',
    title: 'Microsoft Word – Headings, Page Numbers and Table of Contents',
    summary:
      'Applying Heading 1, Heading 2, and Heading 3 styles lets Word generate an automatic Table of Contents alongside dynamic page numbers.',
    keyPoints: [
      'Heading 1 is used for main headings, Heading 2 for subheadings, and Heading 3 for smaller sections under subheadings.',
      'Dynamic page numbers in an automatic footer update themselves automatically whenever pages are added or removed.',
      'The Different First Page option lets the cover page have a different header or footer from the rest of the document.',
      'To insert an automatic Table of Contents: first apply Heading styles to headings, then open the References tab to insert the Table of Contents.',
    ],
    examTip: 'Remember the two-step rule for an automatic Table of Contents: apply Heading styles FIRST, then insert via the References tab.',
  },
  {
    unitNumber: 9,
    strandId: 'g5_canva_word',
    part: 'ICT',
    title: 'Microsoft Word – Images and Shapes',
    summary:
      'Pictures and shapes from the Insert tab enhance Word documents when properly resized, cropped, wrapped with text, and formatted.',
    keyPoints: [
      'Insert pictures and shapes using the Insert tab.',
      'Resize pictures using a corner handle to keep proportions; use Crop to remove unwanted parts of a picture.',
      'Text wrapping controls how writing flows around a picture.',
      'Shapes can have custom fill colours and outlines, contain text typed inside them, and be resized or rotated.',
    ],
    examTip: 'Distinguish Crop (cutting away unwanted outer parts of an image) from Resize (making the whole image larger or smaller).',
  },
  {
    unitNumber: 10,
    strandId: 'g5_canva_word',
    part: 'ICT',
    title: 'Bulleted and Numbered Lists',
    summary:
      'Bulleted lists present unordered items with symbols, while numbered lists show steps or items that must follow a strict sequence.',
    keyPoints: [
      'Use a bulleted list (symbols) when the order of items does not matter (e.g., packing items or ingredients).',
      'Use a numbered list (1, 2, 3...) when order matters or steps must be followed in sequence.',
      'Example numbered steps to insert a picture in Word: 1. Click Insert → 2. Choose Picture → 3. Select the image file → 4. Click Insert again.',
    ],
    examTip: 'Order does not matter = Bulleted list. Sequential steps = Numbered list.',
  },
  {
    unitNumber: 11,
    strandId: 'g5_spreadsheets_data',
    part: 'ICT',
    title: 'Spreadsheets – SUM and AVERAGE',
    summary:
      'Spreadsheets organise datasets in rows and columns of cells and use functions starting with = to calculate totals and averages automatically.',
    keyPoints: [
      'A cell is where a row and column meet; a cell range like B2:B10 selects multiple cells together.',
      'Every spreadsheet formula or function begins with an equals sign (=).',
      '=SUM(B2:B10) adds all numbers in cells B2 through B10.',
      '=AVERAGE(B2:B10) calculates the mean (average) of cells B2 through B10 and recalculates automatically when values change.',
    ],
    examTip: 'Never forget the leading equals sign (=) and colon range syntax like =SUM(B2:B10) or =AVERAGE(B2:B10).',
  },
  {
    unitNumber: 12,
    strandId: 'g5_spreadsheets_data',
    part: 'ICT',
    title: 'Sorting Spreadsheet Records',
    summary:
      'Sorting arranges complete spreadsheet records (rows) in order—such as descending (highest to lowest)—without separating names from scores or including summary rows.',
    keyPoints: [
      'A record is a complete row of related data (e.g., a student’s name and scores); a field is one column category; the header row holds column titles.',
      'Descending order arranges values from highest to lowest (Largest to Smallest).',
      'Select the ENTIRE data table including headers, but do NOT include summary rows like SUM or AVERAGE.',
      'Open the Data tab → Sort, confirm "My data has headers", choose the column (e.g., Total Score), select Largest to Smallest, and verify names stay beside their scores.',
    ],
    examTip: 'Sorting only one column breaks student records! Always select the whole table (excluding SUM/AVERAGE summary rows).',
  },
  {
    unitNumber: 13,
    strandId: 'g5_spreadsheets_data',
    part: 'ICT',
    title: 'Statistical Investigation – The Five Stages',
    summary:
      'A statistical investigation follows five structured stages—Plan, Collect, Inspect, Understand, and Conclude—to answer a question with evidence.',
    keyPoints: [
      'A hypothesis is a prediction to test; a variable is something measured or changing; an outlier is a value far different from the rest.',
      '1. Plan: define the investigative question, variables, and target group.',
      '2. Collect: gather raw data accurately via polls, tallies, or measurements.',
      '3. Inspect: check for missing entries, typos, duplicates, or impossible outliers.',
      '4. Understand & 5. Conclude: summarise patterns in tables/charts, then answer the question with evidence and limitations.',
    ],
    comparisonTable: {
      headers: ['Stage', 'What Happens'],
      rows: [
        ['1. Plan', 'Define question, variables, and target group'],
        ['2. Collect', 'Gather raw data (polls, tallies, measurements)'],
        ['3. Inspect', 'Check for missing data, typos, duplicates, outliers'],
        ['4. Understand', 'Organise patterns with tables, averages, charts'],
        ['5. Conclude', 'Answer the question using evidence & note limitations'],
      ],
    },
    examTip: 'Memorise the exact 5-stage order: Plan → Collect → Inspect → Understand → Conclude.',
  },
  {
    unitNumber: 14,
    strandId: 'g5_spreadsheets_data',
    part: 'ICT',
    title: 'Primary and Secondary Data',
    summary:
      'Primary data is fresh, first-hand data you collect yourself, whereas secondary data has already been gathered and published by someone else.',
    keyPoints: [
      'Primary data examples: running a class poll, counting cars at the school gate, measuring classroom temperature, or recording students’ step counts.',
      'Secondary data examples: an encyclopedia population table, published football league standings, or a national weather archive.',
      'Choose primary data for fresh, specific current questions; choose secondary data for existing or historical records.',
    ],
    comparisonTable: {
      headers: ['Primary Data', 'Secondary Data'],
      rows: [
        ['Collected directly by the investigator', 'Already collected by someone else'],
        ['Answers a current, specific question', 'Provides existing or historical records'],
        ['Examples: class survey, live traffic tally', 'Examples: encyclopedia table, weather archive'],
      ],
    },
    examTip: 'Ask yourself: "Did I gather this myself right now?" If yes → Primary data. If published by someone else → Secondary data.',
  },
  {
    unitNumber: 15,
    strandId: 'g5_arduino_pwm',
    part: 'STEM',
    title: 'Arduino and the Arduino IDE',
    summary:
      'Arduino is a programmable electronic development board, and the Arduino IDE is the software used to write, verify, and upload programs to control circuits.',
    keyPoints: [
      'Arduino board: the main electronic controller board.',
      'Arduino IDE (Integrated Development Environment): software used to write, check, and upload code.',
      'Breadboard: builds solderless circuits; Jumper wires: connect components; LED: Light Emitting Diode; Resistor: limits electrical current; USB cable: connects to computer and supplies power.',
    ],
    examTip: 'Remember what IDE stands for (Integrated Development Environment) and that a resistor limits electrical current.',
  },
  {
    unitNumber: 16,
    strandId: 'g5_arduino_pwm',
    part: 'STEM',
    title: 'Basic Arduino Program Structure',
    summary:
      'Every Arduino sketch uses void setup() to run once on startup and void loop() to repeat continuously, following strict C++ syntax rules.',
    keyPoints: [
      'void setup() runs once at startup (used for pinMode(pin, OUTPUT) or pinMode(pin, INPUT)); void loop() repeats forever.',
      'digitalWrite(pin, HIGH/LOW) turns a digital output on or off; delay(1000) pauses for 1000 milliseconds (1 second).',
      'C++ syntax: semicolons (;) end instructions, curly braces { } enclose code blocks, and // starts a single-line comment ignored by the board.',
    ],
    codeSnippet: {
      title: 'Blink LED on Pin 8 (Arduino C++)',
      lines: [
        '// Example: set pin 8 as an output',
        'int ledPin = 8;',
        '',
        'void setup() {',
        '  pinMode(ledPin, OUTPUT);',
        '}',
        '',
        'void loop() {',
        '  digitalWrite(ledPin, HIGH);',
        '  delay(1000);',
        '  digitalWrite(ledPin, LOW);',
        '  delay(1000);',
        '}',
      ],
    },
    examTip: '1000 milliseconds = 1 second. Do not forget semicolons (;) at the end of instructions inside { }.',
  },
  {
    unitNumber: 17,
    strandId: 'g5_arduino_pwm',
    part: 'STEM',
    title: 'Variables, Loops and analogWrite()',
    summary:
      'Variables store changing numbers, for loops repeat code cleanly, and analogWrite(pin, value) uses PWM (~ pins) with values 0–255 to control LED brightness.',
    keyPoints: [
      'A variable (e.g., int brightness = 0;) is a named place in memory whose value can be read and updated.',
      'A for loop repeats a block of instructions automatically (e.g., increasing brightness from 0 to 255 in steps of 5).',
      'analogWrite(pin, value) works on PWM pins marked with ~ (Pulse Width Modulation) by switching rapidly between on and off.',
    ],
    comparisonTable: {
      headers: ['analogWrite Value', 'LED Appearance'],
      rows: [
        ['0', 'Off'],
        ['64', 'Low brightness'],
        ['127', 'About half brightness'],
        ['191', 'About three-quarter brightness'],
        ['255', 'Full brightness'],
      ],
    },
    codeSnippet: {
      title: 'PWM Fade Using for Loop on Pin 9',
      lines: [
        'int brightness = 0;',
        'void setup() {',
        '  pinMode(9, OUTPUT);',
        '}',
        'void loop() {',
        '  for (brightness = 0; brightness <= 255; brightness += 5) {',
        '    analogWrite(9, brightness);',
        '    delay(30);',
        '  }',
        '}',
      ],
    },
    examTip: 'PWM range is 0 to 255 (127 ≈ half brightness, 255 = full). Only pins marked ~ support analogWrite().',
  },
  {
    unitNumber: 18,
    strandId: 'g5_circuits_inputs',
    part: 'STEM',
    title: 'Series and Parallel Circuits',
    summary:
      'Series circuits connect components in a single loop with one path for current, while parallel circuits place components on separate branches between power and ground.',
    keyPoints: [
      'Series circuit: one path for electricity; components share the same current; a break anywhere stops the entire circuit.',
      'Parallel circuit: multiple paths on separate branches; one branch can be turned off or break without stopping the other branches.',
    ],
    comparisonTable: {
      headers: ['Series Circuit', 'Parallel Circuit'],
      rows: [
        ['One path for current', 'More than one path for current'],
        ['Connected one after another', 'Connected on separate branches'],
        ['A break stops the whole circuit', 'Other branches keep working if one stops'],
      ],
    },
    examTip: 'If one LED failing turns ALL LEDs off → Series. If the other LEDs stay lit → Parallel.',
  },
  {
    unitNumber: 19,
    strandId: 'g5_circuits_inputs',
    part: 'STEM',
    title: 'Digital Inputs – Pushbuttons and digitalRead()',
    summary:
      'digitalRead(pin) reads a pushbutton input as HIGH (1) or LOW (0). With INPUT_PULLUP, a released button reads HIGH and a pressed button reads LOW.',
    keyPoints: [
      'pinMode(buttonPin, INPUT_PULLUP) activates Arduino’s built-in pull-up resistor.',
      'Under INPUT_PULLUP: Button released = HIGH; Button pressed = LOW.',
      'In the two-button activity, separate digitalRead() checks control LED 1 and LED 2 independently, or turn on LED 3 only when both buttons read LOW.',
    ],
    codeSnippet: {
      title: 'Pushbutton Control with INPUT_PULLUP',
      lines: [
        'int buttonPin = 2;',
        'int ledPin = 13;',
        'void setup() {',
        '  pinMode(buttonPin, INPUT_PULLUP);',
        '  pinMode(ledPin, OUTPUT);',
        '}',
        'void loop() {',
        '  if (digitalRead(buttonPin) == LOW) {',
        '    digitalWrite(ledPin, HIGH);',
        '  } else {',
        '    digitalWrite(ledPin, LOW);',
        '  }',
        '}',
      ],
    },
    examTip: 'Remember INPUT_PULLUP inversion: Released = HIGH, Pressed = LOW.',
  },
  {
    unitNumber: 20,
    strandId: 'g5_circuits_inputs',
    part: 'STEM',
    title: 'IF and IF-ELSE Statements',
    summary:
      'Conditional statements let an Arduino choose actions based on true/false checks, using == to compare equality and = to assign values.',
    keyPoints: [
      'An if statement runs its block only when the condition inside ( ) is true.',
      'An if-else statement chooses between two blocks: the first runs if true; the else block runs if false.',
      'Single equals (=) assigns a value to a variable (e.g., int x = 5;); double equals (==) checks if two values are equal (e.g., digitalRead(2) == LOW).',
    ],
    comparisonTable: {
      headers: ['Symbol', 'Meaning'],
      rows: [
        ['=', 'Assigns a value to a variable'],
        ['==', 'Checks whether two values are equal'],
      ],
    },
    examTip: 'Never write = inside an if condition when comparing values—always use ==.',
  },
  {
    unitNumber: 21,
    strandId: 'g5_breadboard_potentiometer',
    part: 'STEM',
    title: 'Breadboards, Resistors and LED Polarity',
    summary:
      'Safe breadboard wiring uses side power (+5V) and ground (GND) rails, correct LED anode/cathode orientation, and a 220-ohm series resistor.',
    keyPoints: [
      'LED long leg = anode (+); LED short leg = cathode (−).',
      'Always connect a 220-ohm resistor in series with each LED to limit current and prevent burning it out.',
      'Unplug the USB power cable before changing any wiring, and double-check polarity and connections before reconnecting power.',
    ],
    examTip: 'Long leg = Anode (+), Short leg = Cathode (−), and always unplug USB before moving wires.',
  },
  {
    unitNumber: 22,
    strandId: 'g5_breadboard_potentiometer',
    part: 'STEM',
    title: 'Potentiometer – Variable Resistance',
    summary:
      'A potentiometer is a variable resistor whose knob adjusts the electrical output at its middle wiper terminal between 5V and GND.',
    keyPoints: [
      'One outer terminal connects to the 5V power rail; the other outer terminal connects to the GND rail.',
      'The middle terminal is called the wiper and sends a variable electrical output to the circuit.',
      'In Weeks 12–13, the Arduino supplied 5V and GND power directly to the breadboard without needing uploaded code.',
    ],
    comparisonTable: {
      headers: ['Potentiometer Terminal', 'Circuit Connection'],
      rows: [
        ['Outer terminal 1', '5V power rail'],
        ['Middle terminal (wiper)', 'Variable output sent to LED / buzzer branches'],
        ['Outer terminal 2', 'GND rail'],
      ],
    },
    examTip: 'The middle pin is the WIPER (variable output); the two outer pins go to 5V and GND.',
  },
  {
    unitNumber: 23,
    strandId: 'g5_breadboard_potentiometer',
    part: 'STEM',
    title: 'Connecting LEDs and a Buzzer with a Potentiometer',
    summary:
      'A potentiometer’s middle wiper can feed three parallel LED branches (each with its own 220-ohm resistor) plus a parallel buzzer sharing a common GND rail.',
    keyPoints: [
      'Trace the circuit path: Arduino 5V → + rail → potentiometer → middle wiper → parallel LED & buzzer branches → shared GND rail → Arduino GND.',
      'Each LED branch needs its own 220-ohm resistor, with the LED long leg (+) after the resistor and short leg (−) on the GND rail.',
      'If LEDs light up but the buzzer stays silent, check the buzzer’s + / − polarity and verify its legs sit in the correct breadboard rows.',
    ],
    examTip: 'Every LED gets its own 220-ohm resistor in parallel; check buzzer polarity and row alignment first if it makes no sound.',
  },
];

export const GRADE5_VOCABULARY: VocabularyTerm[] = [
  { term: 'RAM', meaning: 'Temporary memory used by programs and files currently in use.', strandId: 'g5_os_storage' },
  { term: 'Operating system', meaning: 'Main software that manages a computer.', strandId: 'g5_os_storage' },
  { term: 'Task Manager', meaning: 'Tool for viewing and managing running programs and processes.', strandId: 'g5_os_storage' },
  { term: 'Background task', meaning: 'A process running behind the scenes.', strandId: 'g5_os_storage' },
  { term: 'File system', meaning: 'Method used to organise and locate files.', strandId: 'g5_os_storage' },
  { term: 'Byte', meaning: 'Basic unit of digital storage; 8 bits.', strandId: 'g5_os_storage' },
  { term: 'HDD', meaning: 'Hard disk drive; magnetic storage.', strandId: 'g5_os_storage' },
  { term: 'SSD', meaning: 'Solid-state drive; storage with no moving parts.', strandId: 'g5_os_storage' },
  { term: 'Optical storage', meaning: 'Storage read using a laser, such as a CD or DVD.', strandId: 'g5_os_storage' },
  { term: 'Cell range', meaning: 'A group of spreadsheet cells.', strandId: 'g5_spreadsheets_data' },
  { term: 'Function', meaning: 'A built-in spreadsheet calculation.', strandId: 'g5_spreadsheets_data' },
  { term: 'Record', meaning: 'A complete row of related data.', strandId: 'g5_spreadsheets_data' },
  { term: 'Field', meaning: 'One category of information in a dataset.', strandId: 'g5_spreadsheets_data' },
  { term: 'Descending order', meaning: 'Arranging values from highest to lowest.', strandId: 'g5_spreadsheets_data' },
  { term: 'Statistical investigation', meaning: 'A planned process for collecting and analysing data.', strandId: 'g5_spreadsheets_data' },
  { term: 'Primary data', meaning: 'First-hand information collected directly.', strandId: 'g5_spreadsheets_data' },
  { term: 'Secondary data', meaning: 'Information already collected by another source.', strandId: 'g5_spreadsheets_data' },
  { term: 'Hypothesis', meaning: 'An idea or prediction that can be investigated.', strandId: 'g5_spreadsheets_data' },
  { term: 'Outlier', meaning: 'A value very different from the others.', strandId: 'g5_spreadsheets_data' },
  { term: 'Arduino IDE', meaning: 'Software used to write and upload Arduino programs.', strandId: 'g5_arduino_pwm' },
  { term: 'Variable', meaning: 'A named place to store information in a program.', strandId: 'g5_arduino_pwm' },
  { term: 'Loop', meaning: 'Instructions that repeat.', strandId: 'g5_arduino_pwm' },
  { term: 'PWM', meaning: 'Pulse Width Modulation, used to control apparent output levels.', strandId: 'g5_arduino_pwm' },
  { term: 'digitalRead()', meaning: 'Reads the state of a digital input pin.', strandId: 'g5_circuits_inputs' },
  { term: 'analogWrite()', meaning: 'Produces PWM output on supported pins.', strandId: 'g5_arduino_pwm' },
  { term: 'Potentiometer', meaning: 'A variable resistor with a middle wiper terminal.', strandId: 'g5_breadboard_potentiometer' },
  { term: 'Buzzer', meaning: 'An electronic component that produces sound.', strandId: 'g5_breadboard_potentiometer' },
  { term: 'Breadboard', meaning: 'A board for building circuits without soldering.', strandId: 'g5_breadboard_potentiometer' },
];

export const GRADE5_CHECKLIST: ChecklistItem[] = [
  // ICT (19 items)
  { id: 'g5-chk-1', section: 'ICT', unitNumber: 1, strandId: 'g5_os_storage', text: 'Explain RAM and why it is temporary.' },
  { id: 'g5-chk-2', section: 'ICT', unitNumber: 1, strandId: 'g5_os_storage', text: 'Explain the purpose of an operating system.' },
  { id: 'g5-chk-3', section: 'ICT', unitNumber: 2, strandId: 'g5_os_storage', text: 'Open Task Manager and identify running processes.' },
  { id: 'g5-chk-4', section: 'ICT', unitNumber: 3, strandId: 'g5_os_storage', text: 'Explain background tasks and file organisation.' },
  { id: 'g5-chk-5', section: 'ICT', unitNumber: 4, strandId: 'g5_os_storage', text: 'Arrange storage units from smallest to largest.' },
  { id: 'g5-chk-6', section: 'ICT', unitNumber: 5, strandId: 'g5_os_storage', text: 'Compare internal, USB and cloud storage.' },
  { id: 'g5-chk-7', section: 'ICT', unitNumber: 5, strandId: 'g5_os_storage', text: 'Classify magnetic, optical and solid-state storage.' },
  { id: 'g5-chk-8', section: 'ICT', unitNumber: 6, strandId: 'g5_canva_word', text: 'Use Canva templates, images, text, elements and layers.' },
  { id: 'g5-chk-9', section: 'ICT', unitNumber: 7, strandId: 'g5_canva_word', text: 'Format text and set margins and line spacing in Word.' },
  { id: 'g5-chk-10', section: 'ICT', unitNumber: 8, strandId: 'g5_canva_word', text: 'Use Heading 1, Heading 2 and Heading 3 styles.' },
  { id: 'g5-chk-11', section: 'ICT', unitNumber: 8, strandId: 'g5_canva_word', text: 'Insert automatic headers, footers and dynamic page numbers.' },
  { id: 'g5-chk-12', section: 'ICT', unitNumber: 8, strandId: 'g5_canva_word', text: 'Create an automatic table of contents.' },
  { id: 'g5-chk-13', section: 'ICT', unitNumber: 9, strandId: 'g5_canva_word', text: 'Insert, resize, crop and wrap text around pictures in Word.' },
  { id: 'g5-chk-14', section: 'ICT', unitNumber: 9, strandId: 'g5_canva_word', text: 'Insert and format shapes in Word.' },
  { id: 'g5-chk-15', section: 'ICT', unitNumber: 10, strandId: 'g5_canva_word', text: 'Explain bulleted and numbered lists.' },
  { id: 'g5-chk-16', section: 'ICT', unitNumber: 11, strandId: 'g5_spreadsheets_data', text: 'Use SUM and AVERAGE functions with cell ranges.' },
  { id: 'g5-chk-17', section: 'ICT', unitNumber: 12, strandId: 'g5_spreadsheets_data', text: 'Sort a complete spreadsheet table from highest to lowest.' },
  { id: 'g5-chk-18', section: 'ICT', unitNumber: 13, strandId: 'g5_spreadsheets_data', text: 'Explain the five stages of a statistical investigation.' },
  { id: 'g5-chk-19', section: 'ICT', unitNumber: 14, strandId: 'g5_spreadsheets_data', text: 'Differentiate primary and secondary data.' },
  // STEM (16 items)
  { id: 'g5-chk-20', section: 'STEM', unitNumber: 15, strandId: 'g5_arduino_pwm', text: 'Identify the Arduino board, breadboard, LED, resistor and jumper wires.' },
  { id: 'g5-chk-21', section: 'STEM', unitNumber: 16, strandId: 'g5_arduino_pwm', text: 'Explain setup() and loop().' },
  { id: 'g5-chk-22', section: 'STEM', unitNumber: 16, strandId: 'g5_arduino_pwm', text: 'Use pinMode(), digitalWrite() and delay().' },
  { id: 'g5-chk-23', section: 'STEM', unitNumber: 16, strandId: 'g5_arduino_pwm', text: 'Follow C++ rules for semicolons, braces and comments.' },
  { id: 'g5-chk-24', section: 'STEM', unitNumber: 17, strandId: 'g5_arduino_pwm', text: 'Explain variables and for loops.' },
  { id: 'g5-chk-25', section: 'STEM', unitNumber: 17, strandId: 'g5_arduino_pwm', text: 'Use analogWrite() to fade an LED.' },
  { id: 'g5-chk-26', section: 'STEM', unitNumber: 18, strandId: 'g5_circuits_inputs', text: 'Differentiate series and parallel circuits.' },
  { id: 'g5-chk-27', section: 'STEM', unitNumber: 19, strandId: 'g5_circuits_inputs', text: 'Explain digital inputs and outputs.' },
  { id: 'g5-chk-28', section: 'STEM', unitNumber: 19, strandId: 'g5_circuits_inputs', text: 'Use digitalRead() with one or two pushbuttons.' },
  { id: 'g5-chk-29', section: 'STEM', unitNumber: 20, strandId: 'g5_circuits_inputs', text: 'Use if and if-else statements.' },
  { id: 'g5-chk-30', section: 'STEM', unitNumber: 20, strandId: 'g5_circuits_inputs', text: 'Explain the difference between = and ==.' },
  { id: 'g5-chk-31', section: 'STEM', unitNumber: 21, strandId: 'g5_breadboard_potentiometer', text: 'Identify LED polarity and use a 220-ohm resistor.' },
  { id: 'g5-chk-32', section: 'STEM', unitNumber: 22, strandId: 'g5_breadboard_potentiometer', text: 'Identify the potentiometer’s outer terminals and middle wiper.' },
  { id: 'g5-chk-33', section: 'STEM', unitNumber: 23, strandId: 'g5_breadboard_potentiometer', text: 'Wire a potentiometer to control multiple LEDs.' },
  { id: 'g5-chk-34', section: 'STEM', unitNumber: 23, strandId: 'g5_breadboard_potentiometer', text: 'Connect a buzzer and LEDs in parallel with a potentiometer.' },
  { id: 'g5-chk-35', section: 'STEM', unitNumber: 23, strandId: 'g5_breadboard_potentiometer', text: 'Check wiring, polarity and common ground before powering a circuit.' },
];
