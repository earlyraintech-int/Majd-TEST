import { ChecklistItem, RevisionUnit, StrandInfo, VocabularyTerm } from '../types/assessment';

export const GRADE6_STRANDS: StrandInfo[] = [
  {
    id: 'g6_canva_word',
    code: 'S1',
    title: 'Canva Design & Word Layout',
    shortTitle: 'Canva & Word',
    units: [1, 2, 3, 4],
    description:
      'Canva design principles (headline, palette, max 2 fonts, alignment, contrast), practical Canva skills, Word formatting/hyperlinks, and page layout (2 cm margins, Page X of Y, Different First Page).',
  },
  {
    id: 'g6_flowcharts_algorithms',
    code: 'S2',
    title: 'Flowcharts & Algorithms in Word',
    shortTitle: 'Flowcharts',
    units: [5, 6],
    description:
      'Algorithms, the 5 flowchart symbols (Start/End, Arrow, Input/Output, Process, Decision Yes/No), tracing decisions, and drawing aligned flowcharts in Word.',
  },
  {
    id: 'g6_hardware_data',
    code: 'S3',
    title: 'Hardware, Components & Raw Data',
    shortTitle: 'Hardware & Raw Data',
    units: [7, 8, 9],
    description:
      'Hardware vs. system/application software, computer components (CPU, motherboard, GPU, barcode scanner, 3D printer), raw data, digitisation, OCR, and manual/automated/hybrid input.',
  },
  {
    id: 'g6_spreadsheets_stats',
    code: 'S4',
    title: 'Spreadsheets & Statistical Data',
    shortTitle: 'Sheets & Stats',
    units: [10, 11, 12],
    description:
      'Spreadsheets using =SUM(), =AVERAGE(), =MAX(), =MIN(), score range =MAX()-MIN(), ascending/descending sorting of complete tables, 5 investigation stages, and primary vs. secondary data.',
  },
  {
    id: 'g6_arduino_analog',
    code: 'S5',
    title: 'Arduino Inputs, PWM, Potentiometer & Serial',
    shortTitle: 'Arduino & Analog',
    units: [13, 14, 15, 16, 17, 18, 19],
    description:
      'Arduino IDE, variables and // comments, INPUT push button (LOW when pressed), if/if-else (== vs =), PWM analogWrite() 0–255 (pins 3,5,6,9,10,11), analogRead(A0) 0–1023, map(), and Serial Monitor/Plotter.',
  },
  {
    id: 'g6_melodies_circuits',
    code: 'S6',
    title: 'Buzzer Melodies, Arrays & Circuit Safety',
    shortTitle: 'Melodies & Safety',
    units: [20, 21, 22, 23],
    description:
      'Passive piezo buzzer melodies with pitches.h, tone()/noTone(), melody[] & noteDurations[] arrays with for loops, synchronised LEDs, tempo/delay control, and circuit safety troubleshooting.',
  },
];

export const GRADE6_REVISION_UNITS: RevisionUnit[] = [
  {
    unitNumber: 1,
    strandId: 'g6_canva_word',
    part: 'ICT',
    title: 'Canva – Graphic Design Principles',
    summary:
      'Good graphic design makes information clear, attractive, and easy to understand using strong headlines, consistent colours, readable fonts, neat alignment, and clear contrast.',
    keyPoints: [
      'Headline: the biggest and boldest text communicating the main message at a glance.',
      'Colour palette: a small set of 2 or 3 colours used consistently throughout a design.',
      'Matching fonts: use no more than 2 fonts in one design so it stays neat and readable.',
      'Alignment & Contrast: line up elements neatly in rows/columns, and pair text and background colours that stand out clearly.',
    ],
    comparisonTable: {
      headers: ['Design Principle', 'Meaning and How to Use It'],
      rows: [
        ['Headline', 'Biggest, boldest text showing the main message at a glance'],
        ['Colour palette', '2–3 consistent colours used across the whole design'],
        ['Matching fonts', 'Maximum of 2 fonts for neatness and readability'],
        ['Alignment', 'Line up text and elements in tidy rows or columns'],
        ['Contrast', 'Text and background colours stand out clearly from each other'],
      ],
    },
    examTip: 'Remember the two limits: 2–3 colours in a palette and NO MORE THAN 2 fonts in one design.',
  },
  {
    unitNumber: 2,
    strandId: 'g6_canva_word',
    part: 'ICT',
    title: 'Canva – Practical Skills',
    summary:
      'Canva combines templates, text boxes, elements, uploaded pictures, proportional corner resizing, layer ordering, and PNG/JPG/PDF downloads.',
    keyPoints: [
      'Use Templates for ready-made editable layouts, Text boxes for titles/body text, Elements for icons/shapes/lines, and Uploads for pictures from your computer.',
      'Drag a corner handle when resizing to keep an image’s proportions without stretching.',
      'Use Layers / position controls to move an object forward or backward relative to overlapping objects.',
      'Download finished designs as PNG, JPG, or PDF for printing, sharing, or reuse.',
    ],
    examTip: 'Always check the Good Design Checklist: visible headline, consistent palette, <= 2 fonts, neat alignment, and strong contrast.',
  },
  {
    unitNumber: 3,
    strandId: 'g6_canva_word',
    part: 'ICT',
    title: 'Microsoft Word – Text Formatting',
    summary:
      'Microsoft Word formats text with emphasis styles, alignment, line spacing, ordered/unordered lists, and clickable hyperlinks.',
    keyPoints: [
      'Bold makes text darker/thicker; Italic slants text; Underline places a line underneath; Alignment sets left, centre, right, or justified.',
      'Line spacing controls the vertical gap between lines of text.',
      'Bulleted lists use symbols when order does not matter; Numbered lists use numbers when order or steps matter.',
      'A Hyperlink is a clickable link to a web page, email, or document location (select text → Insert > Link / Hyperlink).',
    ],
    examTip: 'To insert a hyperlink in Word: select text first, then go to Insert > Link (or Hyperlink).',
  },
  {
    unitNumber: 4,
    strandId: 'g6_canva_word',
    part: 'ICT',
    title: 'Microsoft Word – Page Layout',
    summary:
      'Page layout tools in Word control margins, headers, footers, dynamic page numbers, Page X of Y numbering, and cover-page differences.',
    keyPoints: [
      'Margins are the blank spaces around page edges (Layout > Margins; Week 7 practical used 2 cm custom margins on all sides).',
      'Headers appear at the top of pages (Insert > Header); Footers appear at the bottom (Insert > Footer).',
      'Automatic page numbers (Insert > Page Number) update when pages are added or removed; Page X of Y shows current page and total pages.',
      'Different First Page allows the cover page to have a different header or footer from the rest of the document.',
    ],
    examTip: 'Page X of Y shows both the current page number and total pages; Margins live under Layout > Margins.',
  },
  {
    unitNumber: 5,
    strandId: 'g6_flowcharts_algorithms',
    part: 'ICT',
    title: 'Flowcharts and Algorithms',
    summary:
      'An algorithm is a clear, ordered set of instructions, and a flowchart represents an algorithm visually using standard shapes connected by directional arrows.',
    keyPoints: [
      'Oval / rounded rectangle = Start or End; Arrow = Connector / flow line showing direction and order.',
      'Parallelogram = Input or Output (entering or displaying information); Rectangle = Process (an action or calculation).',
      'Diamond = Decision (a question with two outgoing paths, labelled Yes and No).',
      'Example: Ask user for age → Diamond checks "Age >= 10?" → Yes displays "Welcome", No displays "Too young" → End.',
    ],
    comparisonTable: {
      headers: ['Flowchart Shape', 'Name', 'Purpose'],
      rows: [
        ['Oval / rounded rectangle', 'Start or End', 'Where the algorithm begins or finishes'],
        ['Arrow', 'Connector / flow line', 'Direction and order of steps'],
        ['Parallelogram', 'Input or Output', 'Information entered or displayed'],
        ['Rectangle', 'Process', 'Action or instruction carried out'],
        ['Diamond', 'Decision', 'Question with Yes and No paths'],
      ],
    },
    examTip: 'Memorise all 5 shapes—especially Parallelogram (Input/Output), Rectangle (Process), and Diamond (Decision with Yes/No arrows).',
  },
  {
    unitNumber: 6,
    strandId: 'g6_flowcharts_algorithms',
    part: 'ICT',
    title: 'Drawing Flowcharts in Microsoft Word',
    summary:
      'In Microsoft Word, flowcharts are built from Insert > Shapes, aligned neatly, annotated with Yes/No labels, and finished with headers, footers, and clear filenames.',
    keyPoints: [
      'Open Insert > Shapes and select rounded rectangle, parallelogram, rectangle, diamond, and arrow connectors.',
      'Type each instruction or question inside its shape, and label both arrows leaving a decision diamond as Yes and No.',
      'Use Align to line up shapes neatly, add a header (title & name) and footer (automatic page number), set margins, and save clearly (e.g., YourName_Flowchart).',
    ],
    examTip: 'Check the 5-step age-check table: 1. Start (Oval) → 2. Enter age (Parallelogram) → 3. Age >= 10? (Diamond) → 4. Display result (Parallelogram) → 5. End (Oval).',
  },
  {
    unitNumber: 7,
    strandId: 'g6_hardware_data',
    part: 'ICT',
    title: 'Computer Hardware and Software',
    summary:
      'Hardware includes the physical parts you can touch, while software includes system software (operating system) and application software that instruct the hardware.',
    keyPoints: [
      'Hardware examples: keyboard, monitor, mouse, printer, processor, motherboard, and hard drive.',
      'Software examples: operating system, web browser, word processor, and game application.',
      'System software (the operating system) manages the hardware; application software performs user tasks and relies on the operating system.',
    ],
    comparisonTable: {
      headers: ['Hardware', 'Software'],
      rows: [
        ['Physical parts you can see and touch', 'Programs and instructions for the hardware'],
        ['Keyboard, monitor, CPU, motherboard, hard drive', 'Operating system, web browser, Word, games'],
      ],
    },
    examTip: 'Remember the hierarchy: Application software needs the Operating System (system software), and the OS manages Hardware.',
  },
  {
    unitNumber: 8,
    strandId: 'g6_hardware_data',
    part: 'ICT',
    title: 'Main Components of a Computer',
    summary:
      'Internal components work together inside the computer case alongside specialised external devices like barcode scanners (input) and 3D printers (output).',
    keyPoints: [
      'Processor (CPU): carries out instructions and calculations; Motherboard: connects components so they can communicate.',
      'Hard drive: stores data such as programs and files; Power supply: provides electrical power; Graphics card: displays pictures/images on screen; Case: houses and protects internal parts.',
      'Barcode scanner is an INPUT device (reads barcodes into the computer); 3D printer is an OUTPUT device (builds physical objects from digital designs).',
    ],
    comparisonTable: {
      headers: ['Component', 'Function'],
      rows: [
        ['Processor (CPU)', 'Carries out instructions and calculations'],
        ['Motherboard', 'Connects internal components to communicate'],
        ['Hard drive', 'Stores programs and files'],
        ['Power supply', 'Supplies electrical power to components'],
        ['Graphics card', 'Renders pictures and images on the screen'],
        ['Barcode scanner / 3D printer', 'Input device (reads codes) / Output device (creates 3D objects)'],
      ],
    },
    examTip: 'Do not mix up Motherboard (connects components) and CPU (processes instructions), or Barcode Scanner (Input) and 3D Printer (Output).',
  },
  {
    unitNumber: 9,
    strandId: 'g6_hardware_data',
    part: 'ICT',
    title: 'Raw Data and Digital Formats',
    summary:
      'Raw data becomes useful when digitised via manual, automated, or hybrid input (including OCR) and stored in structured spreadsheet rows and columns or CSV files.',
    keyPoints: [
      'Raw data is unorganised real-world information before processing; Digitisation converts information into digital form.',
      'Manual input: typing on a keyboard (flexible, slower, risk of typos); Automated input: barcode/QR scanner, RFID, digital sensors, online forms, or OCR (fast & consistent).',
      'Hybrid input: a person records data first (e.g., tally sheet) and later enters or scans it digitally.',
      'OCR (Optical Character Recognition) recognises printed or written text in an image and converts it into editable digital text, ready for CSV or spreadsheet analysis.',
    ],
    examTip: 'Know what OCR stands for (Optical Character Recognition) and why digitised data is saved in structured rows/columns (spreadsheet or CSV).',
  },
  {
    unitNumber: 10,
    strandId: 'g6_spreadsheets_stats',
    part: 'ICT',
    title: 'Spreadsheets – Formulas and Functions',
    summary:
      'Spreadsheets use cell references and built-in functions starting with = (SUM, AVERAGE, MAX, MIN) to analyse cell ranges and recalculate automatically.',
    keyPoints: [
      'A cell is where a row and column meet (e.g., B2); a cell range like B2:B16 selects multiple cells.',
      'Every formula or function begins with an equals sign (=) and recalculates automatically if data changes.',
      '=SUM(B2:B16) adds values; =AVERAGE(B2:B16) finds the mean; =MAX(B2:B16) finds the highest; =MIN(B2:B16) finds the lowest.',
      'Score range formula: =MAX(B2:B16)-MIN(B2:B16) subtracts the lowest score from the highest score.',
    ],
    comparisonTable: {
      headers: ['Function', 'Purpose', 'Example'],
      rows: [
        ['SUM', 'Adds numbers in a range', '=SUM(B2:B16)'],
        ['AVERAGE', 'Finds the mean in a range', '=AVERAGE(B2:B16)'],
        ['MAX / MIN', 'Highest / Lowest value in a range', '=MAX(B2:B16) / =MIN(B2:B16)'],
        ['Score Range', 'Difference between highest and lowest', '=MAX(B2:B16)-MIN(B2:B16)'],
      ],
    },
    examTip: 'Remember the range formula =MAX(B2:B16)-MIN(B2:B16) and never omit the leading = sign.',
  },
  {
    unitNumber: 11,
    strandId: 'g6_spreadsheets_stats',
    part: 'ICT',
    title: 'Spreadsheet Sorting and Data Organisation',
    summary:
      'Sorting arranges complete spreadsheet records in ascending (smallest to largest) or descending (largest to smallest) order while keeping student names aligned with scores.',
    keyPoints: [
      'A record is one complete row (student name + scores); a field is one column category; the header row holds column titles.',
      'Ascending order = smallest to largest; Descending order = largest to smallest (highest to lowest).',
      'Always select the complete table (including headers, keeping names with their scores) before choosing Largest to Smallest on the score column.',
    ],
    examTip: 'Ascending goes UP (smallest → largest); Descending goes DOWN (largest → smallest). Select the whole table before sorting!',
  },
  {
    unitNumber: 12,
    strandId: 'g6_spreadsheets_stats',
    part: 'ICT',
    title: 'Statistical Investigation and Data Sources',
    summary:
      'Statistical investigations progress through Plan, Collect, Inspect, Understand, and Conclude using primary or secondary data while watching for outliers.',
    keyPoints: [
      'Five stages: 1. Plan (question & data needed) → 2. Collect (surveys/tallies/measurements) → 3. Inspect (missing values, typos, duplicates, outliers) → 4. Understand (tables, averages, charts) → 5. Conclude (answer with evidence).',
      'Primary data is gathered first-hand by the investigator (class survey, school-gate vehicle count); Secondary data is already collected by others (published report, encyclopedia, weather archive).',
      'A hypothesis is a prediction that can be investigated; an outlier is a value very different from most others in a dataset.',
    ],
    examTip: 'Remember: Inspect comes right after Collect to catch typos, duplicates, and outliers before building charts.',
  },
  {
    unitNumber: 13,
    strandId: 'g6_arduino_analog',
    part: 'STEM',
    title: 'Arduino and the Arduino IDE',
    summary:
      'Arduino is a programmable microcontroller board, and the Arduino IDE is used to write, verify, and upload sketches that control breadboard circuits.',
    keyPoints: [
      'Arduino board runs the uploaded program; Arduino IDE is the software used to write, check, and upload code.',
      'Breadboard builds solderless circuits; Jumper wires connect parts; Resistor limits current; LED emits light; Buzzer makes sound.',
      'GND is the ground (0V) connection; the USB cable connects the Arduino to a computer and can supply power.',
    ],
    examTip: 'Know every basic component role: Resistor limits current, Buzzer produces sound, GND is ground, Breadboard needs no soldering.',
  },
  {
    unitNumber: 14,
    strandId: 'g6_arduino_analog',
    part: 'STEM',
    title: 'Arduino Programs – Variables and Comments',
    summary:
      'Variables name stored values (like pin numbers) so they are easy to reuse and update, while // comments add human notes ignored by the Arduino.',
    keyPoints: [
      'Example variable: int redLED = 10; stores pin 10 so changing the pin only requires editing one line.',
      'A single-line comment starts with // and helps humans understand the code; the Arduino ignores comments.',
    ],
    examTip: 'Comments starting with // do not run on the Arduino—they are notes for programmers.',
  },
  {
    unitNumber: 15,
    strandId: 'g6_arduino_analog',
    part: 'STEM',
    title: 'Inputs, Outputs and Push Buttons',
    summary:
      'Arduino reads inputs like push buttons with digitalRead() and controls outputs like LEDs with if-else decisions using == for comparison.',
    keyPoints: [
      'pinMode(buttonPin, INPUT) configures a pin to read a button wired between the input pin and GND.',
      'With the lesson’s INPUT wiring, digitalRead(buttonPin) returns LOW when pressed and HIGH when not pressed.',
      'Use == to check if two values are equal in an if/if-else condition; single = assigns a value to a variable.',
      'Safety: always disconnect the USB cable before wiring or changing a button or circuit.',
    ],
    codeSnippet: {
      title: 'Push Button with IF-ELSE (Pin 2 → Pin 10)',
      lines: [
        'int buttonPin = 2;',
        'int redLED = 10;',
        'void setup() {',
        '  pinMode(buttonPin, INPUT);',
        '  pinMode(redLED, OUTPUT);',
        '}',
        'void loop() {',
        '  if (digitalRead(buttonPin) == LOW) {',
        '    digitalWrite(redLED, HIGH);',
        '  } else {',
        '    digitalWrite(redLED, LOW);',
        '  }',
        '}',
      ],
    },
    examTip: 'Pressed button = LOW, released = HIGH in the lesson circuit; always use == inside if (...) comparisons.',
  },
  {
    unitNumber: 16,
    strandId: 'g6_arduino_analog',
    part: 'STEM',
    title: 'Digital Output and PWM – analogWrite()',
    summary:
      'PWM (Pulse Width Modulation) rapidly switches supported ~ pins on and off using analogWrite(pin, value) from 0 to 255 to control LED brightness.',
    keyPoints: [
      'digitalWrite() is only fully ON or OFF; analogWrite(pin, value) uses values 0 (off) to 255 (full brightness).',
      'On an Arduino Uno, PWM pins are marked with ~ (pins 3, 5, 6, 9, 10, and 11).',
      'Brightness landmarks: 0 = Off, 64 = Low, 127 = Half, 191 = Three-quarter, 255 = Full brightness.',
    ],
    comparisonTable: {
      headers: ['PWM Value', 'LED Appearance'],
      rows: [
        ['0', 'Off'],
        ['64', 'Low brightness'],
        ['127', 'About half brightness'],
        ['191', 'About three-quarter brightness'],
        ['255', 'Full brightness'],
      ],
    },
    examTip: 'Uno PWM (~) pins are 3, 5, 6, 9, 10, and 11, and analogWrite() range is 0–255.',
  },
  {
    unitNumber: 17,
    strandId: 'g6_arduino_analog',
    part: 'STEM',
    title: 'Potentiometer and analogRead()',
    summary:
      'A potentiometer wired to 5V, GND, and analogue pin A0 produces smooth analogRead(A0) values from 0 to 1023.',
    keyPoints: [
      'Outer pins connect to 5V and GND; middle pin connects to analogue input A0.',
      'analogRead(A0) returns values from 0 to 1023 (far more steps than a digital button’s HIGH/LOW).',
      'Use Serial.begin(9600) in setup() and Serial.println(sensorValue) in loop() to inspect readings in the Serial Monitor.',
    ],
    codeSnippet: {
      title: 'Reading a Potentiometer on A0',
      lines: [
        'int sensorValue = 0;',
        'void setup() {',
        '  Serial.begin(9600);',
        '}',
        'void loop() {',
        '  sensorValue = analogRead(A0);',
        '  Serial.println(sensorValue);',
        '  delay(100);',
        '}',
      ],
    },
    examTip: 'analogRead() returns 0–1023 (NOT 0–255!), and the potentiometer middle pin goes to A0.',
  },
  {
    unitNumber: 18,
    strandId: 'g6_arduino_analog',
    part: 'STEM',
    title: 'Using map() to Control LED Brightness',
    summary:
      'The map() function converts a potentiometer’s 0–1023 analogRead() range into the 0–255 analogWrite() PWM range.',
    keyPoints: [
      'Syntax: brightness = map(sensorValue, 0, 1023, 0, 255);',
      'Halfway input (~512) maps to halfway PWM output (~128).',
      'Changing the output range can cap maximum brightness, and reversing it (255, 0) reverses how the knob dims or brightens the LED.',
    ],
    codeSnippet: {
      title: 'Potentiometer to PWM LED with map()',
      lines: [
        'int sensorValue;',
        'int brightness;',
        'void setup() { pinMode(9, OUTPUT); }',
        'void loop() {',
        '  sensorValue = analogRead(A0);',
        '  brightness = map(sensorValue, 0, 1023, 0, 255);',
        '  analogWrite(9, brightness);',
        '}',
      ],
    },
    examTip: 'Remember map(value, fromLow, fromHigh, toLow, toHigh): 512 out of 0–1023 maps to ~128 out of 0–255.',
  },
  {
    unitNumber: 19,
    strandId: 'g6_arduino_analog',
    part: 'STEM',
    title: 'Serial Monitor and Serial Plotter',
    summary:
      'Serial communication over USB lets students inspect sensor numbers as text in the Serial Monitor or as a live graph in the Serial Plotter.',
    keyPoints: [
      'Serial.begin(9600) starts serial communication; the baud rate selected in the IDE must match 9600.',
      'Serial Monitor displays text and numbers; Serial Plotter displays changing numerical values as a graph/line.',
      'If the display is blank or garbled, check USB cable, selected COM/port, matching baud rate, and code.',
    ],
    examTip: 'Serial Monitor = text & numbers; Serial Plotter = live graph; both require matching baud rate (9600).',
  },
  {
    unitNumber: 20,
    strandId: 'g6_melodies_circuits',
    part: 'STEM',
    title: 'Arduino Buzzer Melodies and pitches.h',
    summary:
      'A passive piezo buzzer plays musical notes using #include "pitches.h", readable constants like NOTE_C4, tone(), and noTone().',
    keyPoints: [
      '#include "pitches.h" imports named musical note frequencies (NOTE_C4, NOTE_D4, NOTE_E4); pitches.h must be saved in the same sketch folder.',
      'tone(pin, frequency, duration) plays a note on the buzzer; noTone(pin) stops the tone.',
      'delay() controls waiting time between notes.',
    ],
    codeSnippet: {
      title: 'Buzzer Melody with pitches.h',
      lines: [
        '#include "pitches.h"',
        'int buzzerPin = 8;',
        'void setup() {}',
        'void loop() {',
        '  tone(buzzerPin, NOTE_C4, 300);',
        '  delay(350);',
        '  noTone(buzzerPin);',
        '}',
      ],
    },
    examTip: 'pitches.h MUST be saved in the same sketch folder as your main .ino sketch.',
  },
  {
    unitNumber: 21,
    strandId: 'g6_melodies_circuits',
    part: 'STEM',
    title: 'Arrays, Loops and Synchronised LEDs',
    summary:
      'Arrays like melody[] and noteDurations[] store sequences under one name so a for loop can play notes and flash synchronised LEDs.',
    keyPoints: [
      'An array stores multiple related values under one name: melody[] holds note frequencies and noteDurations[] holds note lengths.',
      'A for loop steps through each index, playing tone() and turning matching LEDs on/off with digitalWrite().',
      'Week 13 practical: buzzer on pin 8; red, yellow, green LEDs on pins 9, 10, 11 with 220-ohm resistors and a common GND connection.',
    ],
    comparisonTable: {
      headers: ['Arduino Item', 'Purpose'],
      rows: [
        ['melody[]', 'Stores musical note frequencies'],
        ['noteDurations[]', 'Stores duration information for notes'],
        ['for loop', 'Steps through and repeats instructions for each note'],
        ['tone() / noTone()', 'Plays / stops a buzzer note'],
        ['digitalWrite()', 'Switches synchronised LEDs ON or OFF'],
      ],
    },
    examTip: 'Each LED on pins 9, 10, 11 needs its own 220-ohm resistor in series and shares a common GND.',
  },
  {
    unitNumber: 22,
    strandId: 'g6_melodies_circuits',
    part: 'STEM',
    title: 'Melody Tempo and Delay',
    summary:
      'Tempo is the speed of music; shorter delays speed up a melody while longer delays slow it down and separate notes cleanly.',
    keyPoints: [
      'A shorter delay makes the melody play faster (e.g., changing 1000 to 500); a longer delay makes it slower (e.g., changing 1000 to 2000).',
      'Keeping a brief pause between notes separates them clearly; removing the delay between tone() calls makes notes blur together or skip.',
    ],
    examTip: 'Smaller delay (500) = FASTER tempo; larger delay (2000) = SLOWER tempo.',
  },
  {
    unitNumber: 23,
    strandId: 'g6_melodies_circuits',
    part: 'STEM',
    title: 'Circuit Safety and Troubleshooting',
    summary:
      'Systematic safety and wiring checks prevent short circuits and fix common problems with LEDs, potentiometers, and buzzers.',
    keyPoints: [
      'Disconnect the USB cable before changing any circuit wiring, and ask the teacher to inspect before reconnecting power.',
      'Match Arduino pin numbers in code, check LED polarity/direction, and ensure a 220-ohm resistor is in series with every LED.',
      'Verify potentiometer pins (outer to 5V & GND, middle to A0), buzzer signal & GND pins, and shared common GND connections.',
    ],
    examTip: 'Always trace: 1) USB unplugged while wiring, 2) pins match code, 3) 220-ohm resistors & LED direction, 4) common GND.',
  },
];

export const GRADE6_VOCABULARY: VocabularyTerm[] = [
  { term: 'Headline', meaning: 'The main, most noticeable text in a design.', strandId: 'g6_canva_word' },
  { term: 'Colour palette', meaning: 'A small set of colours used consistently.', strandId: 'g6_canva_word' },
  { term: 'Contrast', meaning: 'Difference between text and background that improves readability.', strandId: 'g6_canva_word' },
  { term: 'Alignment', meaning: 'Arranging objects neatly along a line or edge.', strandId: 'g6_canva_word' },
  { term: 'Layer', meaning: 'The front-to-back position of an object in a design.', strandId: 'g6_canva_word' },
  { term: 'Header / Footer', meaning: 'Information at the top / bottom of a document page.', strandId: 'g6_canva_word' },
  { term: 'Hyperlink', meaning: 'A clickable link to another location or resource.', strandId: 'g6_canva_word' },
  { term: 'Algorithm', meaning: 'A set of ordered instructions.', strandId: 'g6_flowcharts_algorithms' },
  { term: 'Flowchart', meaning: 'A diagram showing an algorithm using shapes and arrows.', strandId: 'g6_flowcharts_algorithms' },
  { term: 'Decision', meaning: 'A flowchart question that leads to different paths.', strandId: 'g6_flowcharts_algorithms' },
  { term: 'Hardware', meaning: 'Physical computer parts.', strandId: 'g6_hardware_data' },
  { term: 'Software', meaning: 'Programs and instructions used by a computer.', strandId: 'g6_hardware_data' },
  { term: 'Processor', meaning: 'Component that carries out instructions and calculations.', strandId: 'g6_hardware_data' },
  { term: 'Raw data', meaning: 'Information collected before it is organised or analysed.', strandId: 'g6_hardware_data' },
  { term: 'OCR', meaning: 'Optical Character Recognition; converts text in an image into digital text.', strandId: 'g6_hardware_data' },
  { term: 'Cell range', meaning: 'A group of spreadsheet cells.', strandId: 'g6_spreadsheets_stats' },
  { term: 'Function', meaning: 'A built-in spreadsheet calculation.', strandId: 'g6_spreadsheets_stats' },
  { term: 'Primary data', meaning: 'Information collected first-hand.', strandId: 'g6_spreadsheets_stats' },
  { term: 'Secondary data', meaning: 'Information already collected by another source.', strandId: 'g6_spreadsheets_stats' },
  { term: 'Variable', meaning: 'A named place in a program for storing a value.', strandId: 'g6_arduino_analog' },
  { term: 'PWM', meaning: 'Pulse Width Modulation; used to control apparent output levels.', strandId: 'g6_arduino_analog' },
  { term: 'Potentiometer', meaning: 'A variable resistor used as an analogue input.', strandId: 'g6_arduino_analog' },
  { term: 'analogRead()', meaning: 'Reads an analogue input value, 0 to 1023.', strandId: 'g6_arduino_analog' },
  { term: 'analogWrite()', meaning: 'Sets a PWM output value, 0 to 255.', strandId: 'g6_arduino_analog' },
  { term: 'map()', meaning: 'Changes a value from one range to another.', strandId: 'g6_arduino_analog' },
  { term: 'Serial Monitor', meaning: 'Displays messages and values sent by an Arduino.', strandId: 'g6_arduino_analog' },
  { term: 'Serial Plotter', meaning: 'Displays changing values as a graph.', strandId: 'g6_arduino_analog' },
  { term: 'Array', meaning: 'A collection of related values stored under one name.', strandId: 'g6_melodies_circuits' },
  { term: 'tone() / noTone()', meaning: 'Starts / stops a tone on a buzzer pin.', strandId: 'g6_melodies_circuits' },
  { term: 'Tempo', meaning: 'The speed of a piece of music.', strandId: 'g6_melodies_circuits' },
];

export const GRADE6_CHECKLIST: ChecklistItem[] = [
  // ICT (14 items)
  { id: 'g6-chk-1', section: 'ICT', unitNumber: 1, strandId: 'g6_canva_word', text: 'Explain the Canva design principles: headline, colour palette, matching fonts, alignment and contrast.' },
  { id: 'g6-chk-2', section: 'ICT', unitNumber: 2, strandId: 'g6_canva_word', text: 'Upload and resize images; use text, elements, templates and layers; download a finished design.' },
  { id: 'g6-chk-3', section: 'ICT', unitNumber: 3, strandId: 'g6_canva_word', text: 'Format text in Word using bold, italics, underline, alignment and line spacing.' },
  { id: 'g6-chk-4', section: 'ICT', unitNumber: 3, strandId: 'g6_canva_word', text: 'Use bulleted and numbered lists and insert a hyperlink.' },
  { id: 'g6-chk-5', section: 'ICT', unitNumber: 4, strandId: 'g6_canva_word', text: 'Set page margins and insert headers, footers and automatic page numbers.' },
  { id: 'g6-chk-6', section: 'ICT', unitNumber: 5, strandId: 'g6_flowcharts_algorithms', text: 'Explain the five main flowchart symbols and follow a flowchart using its arrows.' },
  { id: 'g6-chk-7', section: 'ICT', unitNumber: 6, strandId: 'g6_flowcharts_algorithms', text: 'Create an algorithm and draw its flowchart in Microsoft Word, labelling Yes and No paths.' },
  { id: 'g6-chk-8', section: 'ICT', unitNumber: 7, strandId: 'g6_hardware_data', text: 'Differentiate hardware, software, system software and application software.' },
  { id: 'g6-chk-9', section: 'ICT', unitNumber: 8, strandId: 'g6_hardware_data', text: 'Name the main computer components and describe their functions.' },
  { id: 'g6-chk-10', section: 'ICT', unitNumber: 9, strandId: 'g6_hardware_data', text: 'Compare manual, automated and hybrid data input.' },
  { id: 'g6-chk-11', section: 'ICT', unitNumber: 9, strandId: 'g6_hardware_data', text: 'Explain how raw data becomes structured digital information.' },
  { id: 'g6-chk-12', section: 'ICT', unitNumber: 10, strandId: 'g6_spreadsheets_stats', text: 'Use SUM, AVERAGE, MIN and MAX in a spreadsheet.' },
  { id: 'g6-chk-13', section: 'ICT', unitNumber: 11, strandId: 'g6_spreadsheets_stats', text: 'Explain ascending and descending sorting and select a complete table before sorting.' },
  { id: 'g6-chk-14', section: 'ICT', unitNumber: 12, strandId: 'g6_spreadsheets_stats', text: 'Describe the five stages of a statistical investigation and compare primary and secondary data.' },
  // STEM (15 items)
  { id: 'g6-chk-15', section: 'STEM', unitNumber: 13, strandId: 'g6_arduino_analog', text: 'Explain the purpose of the Arduino board and Arduino IDE.' },
  { id: 'g6-chk-16', section: 'STEM', unitNumber: 14, strandId: 'g6_arduino_analog', text: 'Use variables and comments in an Arduino sketch.' },
  { id: 'g6-chk-17', section: 'STEM', unitNumber: 15, strandId: 'g6_arduino_analog', text: 'Explain inputs, outputs, push buttons and digitalRead().' },
  { id: 'g6-chk-18', section: 'STEM', unitNumber: 15, strandId: 'g6_arduino_analog', text: 'Use if and if-else statements to control an LED.' },
  { id: 'g6-chk-19', section: 'STEM', unitNumber: 16, strandId: 'g6_arduino_analog', text: 'Explain PWM and the 0–255 range used by analogWrite().' },
  { id: 'g6-chk-20', section: 'STEM', unitNumber: 17, strandId: 'g6_arduino_analog', text: 'Connect a potentiometer to 5V, GND and A0.' },
  { id: 'g6-chk-21', section: 'STEM', unitNumber: 17, strandId: 'g6_arduino_analog', text: 'Explain the 0–1023 range returned by analogRead().' },
  { id: 'g6-chk-22', section: 'STEM', unitNumber: 18, strandId: 'g6_arduino_analog', text: 'Use map() to convert a sensor reading to an LED brightness value.' },
  { id: 'g6-chk-23', section: 'STEM', unitNumber: 19, strandId: 'g6_arduino_analog', text: 'Explain the difference between the Serial Monitor and Serial Plotter.' },
  { id: 'g6-chk-24', section: 'STEM', unitNumber: 19, strandId: 'g6_arduino_analog', text: 'Explain Serial.begin() and Serial.println().' },
  { id: 'g6-chk-25', section: 'STEM', unitNumber: 20, strandId: 'g6_melodies_circuits', text: 'Explain pitches.h, note constants, tone() and noTone().' },
  { id: 'g6-chk-26', section: 'STEM', unitNumber: 21, strandId: 'g6_melodies_circuits', text: 'Describe how arrays and for loops can play a melody.' },
  { id: 'g6-chk-27', section: 'STEM', unitNumber: 21, strandId: 'g6_melodies_circuits', text: 'Explain how LEDs can flash in time with buzzer notes.' },
  { id: 'g6-chk-28', section: 'STEM', unitNumber: 22, strandId: 'g6_melodies_circuits', text: 'Explain how delay values affect melody tempo.' },
  { id: 'g6-chk-29', section: 'STEM', unitNumber: 23, strandId: 'g6_melodies_circuits', text: 'Follow circuit safety rules and troubleshoot wiring.' },
];
