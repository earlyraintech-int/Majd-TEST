import { ChecklistItem, RevisionUnit, StrandInfo, VocabularyTerm } from '../types/assessment';

export const GRADE4_STRANDS: StrandInfo[] = [
  {
    id: 'g4_office_design',
    code: 'S1',
    title: 'Keyboard, Canva & Word Layout',
    shortTitle: 'Keyboard & Docs',
    units: [1, 2, 3, 4],
    description:
      'Keyboard keys and shortcuts, Canva design layers/formats, and Microsoft Word page layout, styles, and tables.',
  },
  {
    id: 'g4_safety_networks',
    code: 'S2',
    title: 'Online Safety & Computer Networks',
    shortTitle: 'Safety & Networks',
    units: [5, 6, 7],
    description:
      'Protecting personal data against cyberbullying, client-server communication, server types, and LAN vs. WAN.',
  },
  {
    id: 'g4_wired_web',
    code: 'S3',
    title: 'Wired/Wireless, Internet & WWW',
    shortTitle: 'Wi-Fi & Web',
    units: [8, 9],
    description:
      'Comparing Ethernet vs. Wi-Fi, distinguishing the Internet from the World Wide Web, browsers, URLs, and hyperlinks.',
  },
  {
    id: 'g4_arduino_basics',
    code: 'S4',
    title: 'Arduino, Blinking LED & Variables',
    shortTitle: 'Arduino Basics',
    units: [10, 11, 12, 13],
    description:
      'Arduino components, LED polarity, safety rules, setup()/loop(), variables, decomposition, and the traffic light project.',
  },
  {
    id: 'g4_inputs_conditionals',
    code: 'S5',
    title: 'Digital Inputs, IF/ELSE & PWM',
    shortTitle: 'Inputs & PWM',
    units: [14, 15, 16],
    description:
      'Reading pushbuttons with digitalRead(), Serial Monitor, IF/IF-ELSE decisions (= vs ==), and analogWrite() brightness.',
  },
  {
    id: 'g4_tinkercad_circuits',
    code: 'S6',
    title: 'Tinkercad 3D & Pull-Up/Down Circuits',
    shortTitle: 'Tinkercad & Circuits',
    units: [17, 18],
    description:
      '3D modeling tools in Tinkercad (Workplane, Group, Rotate) and 10k-ohm pull-down vs. INPUT_PULLUP inverted logic.',
  },
];

export const GRADE4_REVISION_UNITS: RevisionUnit[] = [
  {
    unitNumber: 1,
    strandId: 'g4_office_design',
    part: 'ICT',
    title: 'Keyboard Keys and Their Functions',
    summary:
      'A keyboard is an input device used to enter letters, numbers, and instructions into a computer quickly using keys and shortcuts.',
    keyPoints: [
      'Backspace deletes the character BEFORE the cursor; Delete removes the character AFTER the cursor.',
      'Caps Lock toggles capital/small letters; Shift types capital letters or top symbols with another key.',
      'Ctrl + S saves a document; Ctrl + Z undoes an action; Ctrl + Y redoes an action; Ctrl + B makes text bold.',
      'Tab moves the cursor forward or between boxes; Esc cancels an action or closes a menu.',
    ],
    comparisonTable: {
      headers: ['Key / Shortcut', 'Function'],
      rows: [
        ['Spacebar / Enter', 'Spaces between words / New line or confirm'],
        ['Backspace / Delete', 'Deletes before cursor / Removes after cursor'],
        ['Ctrl + S / Ctrl + Z', 'Save document / Undo an action'],
        ['Ctrl + Y / Ctrl + B', 'Redo an action / Make text bold'],
      ],
    },
    examTip: 'Remember the cursor rule: Backspace looks BACK (before cursor), Delete removes what is in front (after cursor).',
  },
  {
    unitNumber: 2,
    strandId: 'g4_office_design',
    part: 'ICT',
    title: 'Canva – Graphic Design',
    summary:
      'Canva is an online design application used to create posters, presentations, cards, and graphics using editable templates and layers.',
    keyPoints: [
      'Templates are ready-made editable designs; Text boxes add words; Elements provide shapes, lines, icons, and stickers; Uploads add pictures from your computer.',
      'Layers arrange objects in front of or behind one another: Bring Forward moves in front, Send Backward moves behind.',
      'Resize images by dragging a corner handle inward or outward to keep proportions and avoid stretching.',
      'Download finished designs to save onto a computer in PNG, JPG, or PDF format.',
    ],
    examTip: 'Always use corner handles when resizing pictures in Canva, and choose PNG, JPG, or PDF when downloading.',
  },
  {
    unitNumber: 3,
    strandId: 'g4_office_design',
    part: 'ICT',
    title: 'Microsoft Word – Page Layout and Formatting',
    summary:
      'Microsoft Word controls page appearance with margins, line spacing, page breaks, headers/footers, and consistent heading styles.',
    keyPoints: [
      'Margins are blank spaces around page edges (Normal, Narrow, Wide, Custom—e.g. 2.5 cm on all sides).',
      'Line spacing controls space between lines: 1.0 (single), 1.5 (one-and-a-half), 2.0 (double).',
      'Page break (Ctrl + Enter) moves text to a new page without pressing Enter repeatedly.',
      'Header appears at the top, Footer at the bottom, and Different First Page gives the cover page its own header/footer.',
      'Heading 1 (main headings), Heading 2 (subheadings), and Normal (body text) live in the Styles Gallery on the Home tab.',
    ],
    comparisonTable: {
      headers: ['Layout Feature', 'Purpose'],
      rows: [
        ['Ctrl + Enter', 'Inserts a Page Break'],
        ['Different First Page', 'Separate header/footer on cover page'],
        ['Line spacing 1.5 / 2.0', 'One-and-a-half / Double spacing'],
        ['Styles Gallery (Home tab)', 'Applies Heading 1, Heading 2, Normal'],
      ],
    },
    examTip: 'Use Ctrl + Enter for a clean new page instead of tapping Enter ten times!',
  },
  {
    unitNumber: 4,
    strandId: 'g4_office_design',
    part: 'ICT',
    title: 'Microsoft Word – Creating and Editing Tables',
    summary:
      'A table organizes information into horizontal rows, vertical columns, and individual cells.',
    keyPoints: [
      'Row = horizontal arrangement of cells; Column = vertical arrangement of cells; Cell = a single box for information.',
      'Merge combines two or more cells into one larger cell.',
      'Steps to insert: Open Word -> Click Insert tab -> Select Table -> Choose number of rows and columns -> Enter data.',
    ],
    examTip: 'To insert a table, always start on the Insert tab—not the Home tab.',
  },
  {
    unitNumber: 5,
    strandId: 'g4_safety_networks',
    part: 'ICT',
    title: 'Staying Safe Online',
    summary:
      'Online safety protects our personal information and well-being when using websites, games, and messaging platforms.',
    keyPoints: [
      'Keep personal information private, never share passwords with strangers, and think before clicking unknown links.',
      'Cyberbullying is using digital devices or online platforms to hurt, threaten, or embarrass someone.',
      'If someone is unkind online: do NOT reply with insults—save evidence, block or report the person, and tell a trusted adult.',
    ],
    examTip: 'Never fight back with insults against cyberbullying. Save evidence, block/report, and tell a trusted adult.',
  },
  {
    unitNumber: 6,
    strandId: 'g4_safety_networks',
    part: 'ICT',
    title: 'Computer Networks',
    summary:
      'A computer network connects computers and devices so they can communicate, share information, and use server services.',
    keyPoints: [
      'Server: provides services, stores data, or responds to requests. Client: requests information or services from a server.',
      'Client-server steps: (1) Client makes request -> (2) Server receives/checks request -> (3) Server finds info/runs task -> (4) Server sends response.',
      'Server types: File server (files), Application server (apps), Web server (web pages), Print server (printing), Mail server (email).',
    ],
    comparisonTable: {
      headers: ['Server Type', 'Function'],
      rows: [
        ['File server', 'Stores and sends files'],
        ['Application server', 'Provides applications to clients'],
        ['Web server', 'Stores and sends web pages'],
        ['Print server', 'Manages printing requests'],
        ['Mail server', 'Handles email messages'],
      ],
    },
    examTip: 'Remember who asks and who answers: the Client asks (requests), and the Server serves (responds).',
  },
  {
    unitNumber: 7,
    strandId: 'g4_safety_networks',
    part: 'ICT',
    title: 'LAN and WAN',
    summary:
      'Computer networks differ in geographical size: LANs cover small local buildings while WANs connect distant cities or countries.',
    keyPoints: [
      'LAN (Local Area Network) connects nearby devices in a small area such as a school computer lab, office, or home.',
      'WAN (Wide Area Network) connects computers across towns, cities, or countries (like a bank network).',
      'A WAN can connect many LANs together.',
    ],
    comparisonTable: {
      headers: ['LAN', 'WAN'],
      rows: [
        ['Covers a small area', 'Covers a large geographical area'],
        ['Connects nearby devices', 'Connects devices over long distances'],
        ['Example: School lab network', 'Example: Bank network across cities'],
      ],
    },
    examTip: 'Local = Little area (school/home). Wide = World/cities (many LANs joined together).',
  },
  {
    unitNumber: 8,
    strandId: 'g4_wired_web',
    part: 'ICT',
    title: 'Wired and Wireless Networks',
    summary:
      'Networks connect devices using physical Ethernet cables (wired) or radio waves through Wi-Fi (wireless).',
    keyPoints: [
      'Wired Ethernet uses physical copper cables: faster, more reliable, and generally more secure, but limits movement.',
      'Wireless Wi-Fi uses radio waves: allows smartphones, tablets, and laptops to move freely, but may be slower, face interference, and have limited range.',
    ],
    comparisonTable: {
      headers: ['Wired Ethernet', 'Wireless Wi-Fi'],
      rows: [
        ['Uses physical copper cables', 'Uses radio waves'],
        ['Usually faster & more reliable', 'May be slower & face interference'],
        ['Generally more secure', 'Easier to intercept'],
        ['Limits movement (stationary PCs)', 'Allows free movement (laptops/tablets)'],
      ],
    },
    examTip: 'Need maximum speed and reliability for a desktop lab computer? Choose Wired Ethernet. Moving around with a tablet? Choose Wi-Fi.',
  },
  {
    unitNumber: 9,
    strandId: 'g4_wired_web',
    part: 'ICT',
    title: 'Internet and World Wide Web',
    summary:
      'The Internet is the global hardware network infrastructure, while the World Wide Web (WWW) is the collection of linked web pages accessed over it.',
    keyPoints: [
      'Invented by Tim Berners-Lee in 1989.',
      'Web page = single page; Website = collection of related pages; Browser = software like Chrome, Edge, Firefox, Safari; URL = web page address; Hyperlink = clickable link.',
      'Browser workflow: Enter URL/click link -> Browser sends request to Web server -> Server finds page -> Server sends page back -> Browser displays it.',
      'A native app is installed directly on a device, while a website is opened inside a web browser.',
    ],
    examTip: 'Internet = the roads and cables. World Wide Web = the pages/shops you visit using a browser!',
  },
  {
    unitNumber: 10,
    strandId: 'g4_arduino_basics',
    part: 'STEM',
    title: 'Introduction to Arduino',
    summary:
      'Arduino is a programmable electronic development board used to control LEDs, pushbuttons, and sensors built safely on a solderless breadboard.',
    keyPoints: [
      'Key parts: Arduino board (controller), Breadboard (solderless circuit building), LED (light), Resistor (limits current), Jumper wires (connections), USB cable (power & upload).',
      'LED polarity: Long leg (+) is the anode; Short leg (-) is the cathode.',
      'Safety rules: Always use a resistor with an LED, disconnect USB before changing wires, ask the teacher to check circuits before power, and keep liquids away.',
    ],
    examTip: 'Long leg = Positive (+) = Anode. Never connect an LED directly without a resistor!',
  },
  {
    unitNumber: 11,
    strandId: 'g4_arduino_basics',
    part: 'STEM',
    title: 'Arduino IDE and Blinking LED',
    summary:
      'The Arduino IDE writes and uploads programs built around setup() (runs once) and loop() (repeats continuously).',
    keyPoints: [
      'void setup() runs once when Arduino starts; void loop() repeats continuously.',
      'pinMode(pin, OUTPUT) configures a pin; digitalWrite(pin, HIGH/LOW) turns output ON or OFF.',
      'delay(1000) pauses the program for 1000 milliseconds (1 second).',
    ],
    codeSnippet: {
      title: 'Blinking LED Program',
      lines: [
        'int ledPin = 8;',
        'void setup() {',
        '  pinMode(ledPin, OUTPUT);',
        '}',
        'void loop() {',
        '  digitalWrite(ledPin, HIGH);',
        '  delay(1000);',
        '  digitalWrite(ledPin, LOW);',
        '  delay(1000);',
        '}',
      ],
    },
    examTip: 'Remember: 1000 milliseconds = 1 second, and setup() runs once while loop() repeats forever.',
  },
  {
    unitNumber: 12,
    strandId: 'g4_arduino_basics',
    part: 'STEM',
    title: 'Variables and Decomposition',
    summary:
      'Variables store changeable values like pin numbers or wait times in one place, and decomposition breaks big tasks into smaller steps.',
    keyPoints: [
      'Example: int ledPin = 8; and int waitTime = 1000; allow updating timing or pins in one single line.',
      'Decomposition breaks a big project (like a 3-LED traffic light) into smaller, testable parts.',
      'Decomposition makes programs easier to understand, build, and debug.',
    ],
    examTip: 'If a question asks about splitting a traffic light project into testing green, yellow, and red separately, that is Decomposition.',
  },
  {
    unitNumber: 13,
    strandId: 'g4_arduino_basics',
    part: 'STEM',
    title: 'Arduino Traffic Light Project',
    summary:
      'The traffic light circuit connects Green (pin 8), Yellow (pin 9), and Red (pin 10) LEDs—each with its own resistor—in a timed sequence.',
    keyPoints: [
      'Red = Stop (pin 10); Yellow/Amber = Prepare/get ready (pin 9); Green = Go (pin 8).',
      'Each LED requires its own protective resistor and is configured with pinMode(..., OUTPUT).',
      'digitalWrite() and delay() control the exact order and timing of the three lights.',
    ],
    examTip: 'Every LED in the traffic light needs its own separate resistor—never share one resistor poorly or omit it.',
  },
  {
    unitNumber: 14,
    strandId: 'g4_inputs_conditionals',
    part: 'STEM',
    title: 'Digital Inputs and Outputs – digitalRead()',
    summary:
      'Pushbuttons act as digital inputs read with digitalRead(), returning HIGH (1) or LOW (0), which can be inspected in the Serial Monitor.',
    keyPoints: [
      'Pushbutton = Input; LED = Output.',
      'digitalRead(buttonPin) checks a digital input pin and returns HIGH (1) or LOW (0).',
      'In a standard pull-down circuit, HIGH means pressed and LOW means not pressed.',
      'Serial.println(buttonState); displays the live state in the Serial Monitor.',
    ],
    examTip: 'Use pinMode(buttonPin, INPUT) for a pushbutton and digitalRead() to check if it is HIGH or LOW.',
  },
  {
    unitNumber: 15,
    strandId: 'g4_inputs_conditionals',
    part: 'STEM',
    title: 'Conditional Statements – IF and IF-ELSE',
    summary:
      'Conditional statements let Arduino make decisions based on conditions, using == to compare values and = to assign values.',
    keyPoints: [
      'An IF statement runs code only when its condition is true.',
      'An IF-ELSE statement picks between two actions: one when true, another when false.',
      '= assigns a value (int score = 10;), whereas == checks if two values are equal (if (score == 10)).',
    ],
    codeSnippet: {
      title: 'IF-ELSE Button Decision',
      lines: [
        'if (digitalRead(2) == HIGH) {',
        '  digitalWrite(13, HIGH);',
        '} else {',
        '  digitalWrite(13, LOW);',
        '}',
      ],
    },
    examTip: 'Watch out for = vs ==! Single = stores a value; double == asks a question ("is it equal?").',
  },
  {
    unitNumber: 16,
    strandId: 'g4_inputs_conditionals',
    part: 'STEM',
    title: 'Digital Output and analogWrite() (PWM)',
    summary:
      'Pulse Width Modulation (PWM) lets analogWrite() vary LED brightness from 0 (OFF) to 255 (Full) on pins marked with ~.',
    keyPoints: [
      'digitalWrite() only does ON (HIGH) or OFF (LOW); analogWrite() controls apparent brightness using PWM.',
      'PWM values range from 0 to 255: 0 = OFF, 64 = Low, 127 = ~Half, 191 = ~75%, 255 = Full brightness.',
      'Only supported PWM pins marked with ~ can output analogWrite() levels.',
    ],
    comparisonTable: {
      headers: ['analogWrite() Value', 'LED Brightness'],
      rows: [
        ['0', 'OFF'],
        ['64', 'Low brightness'],
        ['127', 'Approximately half brightness'],
        ['191', 'Approximately 75% brightness'],
        ['255', 'Full brightness'],
      ],
    },
    examTip: 'Remember the PWM range: 0 to 255 (half brightness is ~127), and look for the ~ symbol on the Arduino pin!',
  },
  {
    unitNumber: 17,
    strandId: 'g4_tinkercad_circuits',
    part: 'STEM',
    title: 'Tinkercad – Introduction to 3D Design',
    summary:
      'Tinkercad is an online tool for building 3D models (length, width, height) on a Workplane and simulating Arduino circuits.',
    keyPoints: [
      'A 3D model has three dimensions: length, width, and height.',
      'Core tools: Workplane (design area), Shapes (basic blocks), Move, Resize, Rotate, Colour, and Group (combines multiple shapes into one).',
      'Tinkercad also includes a Circuits section to test Arduino boards and components virtually.',
    ],
    examTip: 'Use the Group tool in Tinkercad to combine separate shapes (like robot body parts) into one single object.',
  },
  {
    unitNumber: 18,
    strandId: 'g4_tinkercad_circuits',
    part: 'STEM',
    title: 'Pushbutton Circuits and Resistors',
    summary:
      'Pushbuttons use either an external 10k-ohm pull-down resistor (normal logic) or Arduino’s built-in INPUT_PULLUP resistor (inverted logic).',
    keyPoints: [
      'A 10k-ohm pull-down resistor connects the input pin to GND so it reads LOW cleanly when released and avoids random floating signals.',
      'The Week 12 circuit uses a 10k-ohm pull-down resistor for the button and a 220-ohm resistor for the LED.',
      'INPUT_PULLUP uses an internal pull-up resistor: released = HIGH, pressed = LOW (inverted logic).',
    ],
    comparisonTable: {
      headers: ['Normal INPUT (10k pull-down)', 'INPUT_PULLUP (Internal)'],
      rows: [
        ['Button released = LOW', 'Button released = HIGH'],
        ['Button pressed = HIGH', 'Button pressed = LOW (Inverted logic)'],
        ['Needs external 10k-ohm resistor', 'Uses built-in pull-up resistor'],
        ['Connects to 5V when pressed', 'Connects to GND when pressed'],
      ],
    },
    examTip: 'With INPUT_PULLUP, logic is inverted: check if (digitalRead(2) == LOW) to detect a button press!',
  },
];

export const GRADE4_VOCABULARY: VocabularyTerm[] = [
  { term: 'Hardware', meaning: 'Physical parts of a computer.', strandId: 'g4_office_design' },
  { term: 'Software', meaning: 'Programs that tell a computer what to do.', strandId: 'g4_office_design' },
  { term: 'Network', meaning: 'Connected computers and devices.', strandId: 'g4_safety_networks' },
  { term: 'Server', meaning: 'A computer that provides services to clients.', strandId: 'g4_safety_networks' },
  { term: 'Client', meaning: 'A computer that requests services.', strandId: 'g4_safety_networks' },
  { term: 'LAN', meaning: 'Local Area Network.', strandId: 'g4_safety_networks' },
  { term: 'WAN', meaning: 'Wide Area Network.', strandId: 'g4_safety_networks' },
  { term: 'Ethernet', meaning: 'Technology used for wired network connections.', strandId: 'g4_wired_web' },
  { term: 'Wi-Fi', meaning: 'Technology used for wireless network connections.', strandId: 'g4_wired_web' },
  { term: 'Internet', meaning: 'Worldwide network of connected networks.', strandId: 'g4_wired_web' },
  { term: 'WWW', meaning: 'World Wide Web.', strandId: 'g4_wired_web' },
  { term: 'Browser', meaning: 'Software used to access websites.', strandId: 'g4_wired_web' },
  { term: 'Hyperlink', meaning: 'A clickable link to another resource.', strandId: 'g4_wired_web' },
  { term: 'URL', meaning: 'Address of a web page.', strandId: 'g4_wired_web' },
  { term: 'Arduino', meaning: 'Electronic board used for programming and controlling circuits.', strandId: 'g4_arduino_basics' },
  { term: 'LED', meaning: 'Light Emitting Diode.', strandId: 'g4_arduino_basics' },
  { term: 'Resistor', meaning: 'Component that limits electrical current.', strandId: 'g4_arduino_basics' },
  { term: 'Breadboard', meaning: 'Board used to build circuits without soldering.', strandId: 'g4_arduino_basics' },
  { term: 'Variable', meaning: 'Named storage location for information.', strandId: 'g4_arduino_basics' },
  { term: 'Decomposition', meaning: 'Breaking a large problem into smaller tasks.', strandId: 'g4_arduino_basics' },
  { term: 'digitalRead()', meaning: 'Reads the state of a digital input pin.', strandId: 'g4_inputs_conditionals' },
  { term: 'digitalWrite()', meaning: 'Controls a digital output.', strandId: 'g4_arduino_basics' },
  { term: 'analogWrite()', meaning: 'Controls PWM output values.', strandId: 'g4_inputs_conditionals' },
  { term: 'PWM', meaning: 'Pulse Width Modulation.', strandId: 'g4_inputs_conditionals' },
  { term: 'HIGH', meaning: 'Digital state 1.', strandId: 'g4_inputs_conditionals' },
  { term: 'LOW', meaning: 'Digital state 0.', strandId: 'g4_inputs_conditionals' },
  { term: 'Conditional', meaning: 'Instruction that makes a decision.', strandId: 'g4_inputs_conditionals' },
  { term: 'INPUT_PULLUP', meaning: 'Arduino setting that activates an internal pull-up resistor.', strandId: 'g4_tinkercad_circuits' },
  { term: 'Debugging', meaning: 'Finding and correcting mistakes.', strandId: 'g4_tinkercad_circuits' },
  { term: 'Tinkercad', meaning: 'Application for 3D design and circuit simulation.', strandId: 'g4_tinkercad_circuits' },
];

export const GRADE4_CHECKLIST: ChecklistItem[] = [
  // ICT (19 items)
  { id: 'g4-chk-1', section: 'ICT', text: 'Identify keyboard keys and their functions.', strandId: 'g4_office_design', unitNumber: 1 },
  { id: 'g4-chk-2', section: 'ICT', text: 'Design posters using Canva.', strandId: 'g4_office_design', unitNumber: 2 },
  { id: 'g4-chk-3', section: 'ICT', text: 'Upload, resize and download images.', strandId: 'g4_office_design', unitNumber: 2 },
  { id: 'g4-chk-4', section: 'ICT', text: 'Explain layers in Canva.', strandId: 'g4_office_design', unitNumber: 2 },
  { id: 'g4-chk-5', section: 'ICT', text: 'Format documents in Microsoft Word.', strandId: 'g4_office_design', unitNumber: 3 },
  { id: 'g4-chk-6', section: 'ICT', text: 'Set margins and line spacing.', strandId: 'g4_office_design', unitNumber: 3 },
  { id: 'g4-chk-7', section: 'ICT', text: 'Insert page breaks.', strandId: 'g4_office_design', unitNumber: 3 },
  { id: 'g4-chk-8', section: 'ICT', text: 'Create headers, footers and page numbers.', strandId: 'g4_office_design', unitNumber: 3 },
  { id: 'g4-chk-9', section: 'ICT', text: 'Apply Heading 1 and Heading 2 styles.', strandId: 'g4_office_design', unitNumber: 3 },
  { id: 'g4-chk-10', section: 'ICT', text: 'Insert and edit tables.', strandId: 'g4_office_design', unitNumber: 4 },
  { id: 'g4-chk-11', section: 'ICT', text: 'Explain online safety rules.', strandId: 'g4_safety_networks', unitNumber: 5 },
  { id: 'g4-chk-12', section: 'ICT', text: 'Differentiate servers and clients.', strandId: 'g4_safety_networks', unitNumber: 6 },
  { id: 'g4-chk-13', section: 'ICT', text: 'Identify different types of servers.', strandId: 'g4_safety_networks', unitNumber: 6 },
  { id: 'g4-chk-14', section: 'ICT', text: 'Explain LAN and WAN.', strandId: 'g4_safety_networks', unitNumber: 7 },
  { id: 'g4-chk-15', section: 'ICT', text: 'Differentiate wired and wireless networks.', strandId: 'g4_wired_web', unitNumber: 8 },
  { id: 'g4-chk-16', section: 'ICT', text: 'Explain Ethernet and Wi-Fi.', strandId: 'g4_wired_web', unitNumber: 8 },
  { id: 'g4-chk-17', section: 'ICT', text: 'Differentiate the Internet and WWW.', strandId: 'g4_wired_web', unitNumber: 9 },
  { id: 'g4-chk-18', section: 'ICT', text: 'Identify web browsers and hyperlinks.', strandId: 'g4_wired_web', unitNumber: 9 },
  { id: 'g4-chk-19', section: 'ICT', text: 'Explain how a browser communicates with a web server.', strandId: 'g4_wired_web', unitNumber: 9 },
  // STEM (18 items)
  { id: 'g4-chk-20', section: 'STEM', text: 'Identify Arduino components.', strandId: 'g4_arduino_basics', unitNumber: 10 },
  { id: 'g4-chk-21', section: 'STEM', text: 'Explain LED polarity.', strandId: 'g4_arduino_basics', unitNumber: 10 },
  { id: 'g4-chk-22', section: 'STEM', text: 'Explain the purpose of a resistor.', strandId: 'g4_arduino_basics', unitNumber: 10 },
  { id: 'g4-chk-23', section: 'STEM', text: 'Write a basic blinking LED program.', strandId: 'g4_arduino_basics', unitNumber: 11 },
  { id: 'g4-chk-24', section: 'STEM', text: 'Explain setup() and loop().', strandId: 'g4_arduino_basics', unitNumber: 11 },
  { id: 'g4-chk-25', section: 'STEM', text: 'Explain variables and decomposition.', strandId: 'g4_arduino_basics', unitNumber: 12 },
  { id: 'g4-chk-26', section: 'STEM', text: 'Build a three-LED traffic light.', strandId: 'g4_arduino_basics', unitNumber: 13 },
  { id: 'g4-chk-27', section: 'STEM', text: 'Explain digital inputs and outputs.', strandId: 'g4_inputs_conditionals', unitNumber: 14 },
  { id: 'g4-chk-28', section: 'STEM', text: 'Use digitalRead() and digitalWrite().', strandId: 'g4_inputs_conditionals', unitNumber: 14 },
  { id: 'g4-chk-29', section: 'STEM', text: 'Explain IF and IF-ELSE statements.', strandId: 'g4_inputs_conditionals', unitNumber: 15 },
  { id: 'g4-chk-30', section: 'STEM', text: 'Differentiate = and ==.', strandId: 'g4_inputs_conditionals', unitNumber: 15 },
  { id: 'g4-chk-31', section: 'STEM', text: 'Explain PWM and analogWrite().', strandId: 'g4_inputs_conditionals', unitNumber: 16 },
  { id: 'g4-chk-32', section: 'STEM', text: 'Control LED brightness.', strandId: 'g4_inputs_conditionals', unitNumber: 16 },
  { id: 'g4-chk-33', section: 'STEM', text: 'Create a basic 3D model in Tinkercad.', strandId: 'g4_tinkercad_circuits', unitNumber: 17 },
  { id: 'g4-chk-34', section: 'STEM', text: 'Build a pushbutton circuit.', strandId: 'g4_tinkercad_circuits', unitNumber: 18 },
  { id: 'g4-chk-35', section: 'STEM', text: 'Explain pull-down resistors.', strandId: 'g4_tinkercad_circuits', unitNumber: 18 },
  { id: 'g4-chk-36', section: 'STEM', text: 'Explain INPUT_PULLUP and inverted logic.', strandId: 'g4_tinkercad_circuits', unitNumber: 18 },
  { id: 'g4-chk-37', section: 'STEM', text: 'Identify and correct circuit and programming errors.', strandId: 'g4_tinkercad_circuits', unitNumber: 18 },
];
