import { GradeLevel } from '../types/assessment';

export interface SorterChallenge {
  id: string;
  title: string;
  instruction: string;
  leftBucket: string;
  rightBucket: string;
  items: Array<{
    label: string;
    bucket: 'left' | 'right';
    reason: string;
  }>;
}

export const GRADE_SORTER_CHALLENGES: Record<GradeLevel, SorterChallenge[]> = {
  grade1: [
    {
      id: 'g1-sort-1',
      title: 'Computer Parts vs. Paint Tools',
      instruction: 'Sort each item into Hardware (Computer Part) or Drawing Tool (Paint / Tux Paint).',
      leftBucket: 'Computer Part (Hardware)',
      rightBucket: 'Paint / Tux Paint Tool',
      items: [
        { label: 'Monitor', bucket: 'left', reason: 'The Monitor is a physical part of the computer that shows pictures and words.' },
        { label: 'Stamps', bucket: 'right', reason: 'Stamps add ready-made pictures inside Tux Paint.' },
        { label: 'CPU (system unit)', bucket: 'left', reason: 'The CPU processes information like the computer\'s brain.' },
        { label: 'Fill tool', bucket: 'right', reason: 'The Fill tool colours inside a shape in Paint or Tux Paint.' },
        { label: 'Speakers', bucket: 'left', reason: 'Speakers are hardware parts that let us hear sounds.' },
        { label: 'Eraser', bucket: 'right', reason: 'The Eraser removes unwanted parts of a picture in Paint.' },
      ],
    },
    {
      id: 'g1-sort-2',
      title: 'ICT Basics vs. Coding & STEM',
      instruction: 'Decide whether each topic is part of ICT Skills or STEM Coding.',
      leftBucket: 'ICT Skills',
      rightBucket: 'STEM & Coding',
      items: [
        { label: 'Creating a Folder', bucket: 'left', reason: 'Folders keep computer files organised together.' },
        { label: 'Green Flag (ScratchJr)', bucket: 'right', reason: 'The Green Flag starts a ScratchJr coding program.' },
        { label: 'Softros LAN Messenger', bucket: 'left', reason: 'Softros LAN Messenger sends friendly messages over a network.' },
        { label: 'Debugging a bug', bucket: 'right', reason: 'Debugging means finding and fixing mistakes in code.' },
        { label: 'Excel Bar Graph', bucket: 'left', reason: 'Excel arranges tables and draws bar graphs.' },
        { label: 'Lightbot Jump & Light Up', bucket: 'right', reason: 'Lightbot teaches robot coding commands on a grid.' },
      ],
    },
  ],
  grade2: [
    {
      id: 'g2-sort-1',
      title: 'Input Devices vs. Output Devices',
      instruction: 'Sort each device by whether it sends info INTO the computer or gives info OUT.',
      leftBucket: 'Input Device (IN)',
      rightBucket: 'Output Device (OUT)',
      items: [
        { label: 'Keyboard', bucket: 'left', reason: 'A keyboard sends typed letters and numbers into the computer.' },
        { label: 'Monitor', bucket: 'right', reason: 'A monitor displays words, pictures, and videos out to you.' },
        { label: 'Microphone', bucket: 'left', reason: 'A microphone sends voice and sound into the computer.' },
        { label: 'Speakers', bucket: 'right', reason: 'Speakers play sound out of the computer.' },
        { label: 'Camera', bucket: 'left', reason: 'A camera captures pictures or video and sends them into the computer.' },
        { label: 'Printer', bucket: 'right', reason: 'A printer produces a paper copy out of the computer.' },
      ],
    },
    {
      id: 'g2-sort-2',
      title: 'Hardware vs. Software / Apps',
      instruction: 'Sort what you can physically touch (Hardware) from programs & coding tools (Software).',
      leftBucket: 'Hardware (Physical)',
      rightBucket: 'Software / Coding App',
      items: [
        { label: 'Hard drive', bucket: 'left', reason: 'The hard drive is a physical storage part inside the computer.' },
        { label: 'Canva', bucket: 'right', reason: 'Canva is a design app used to edit templates and posters.' },
        { label: 'Computer Mouse', bucket: 'left', reason: 'You can hold a mouse in your hand to click and drag.' },
        { label: 'ScratchJr', bucket: 'right', reason: 'ScratchJr is a block-coding app with sprites and Repeat blocks.' },
        { label: 'USB Flash Drive', bucket: 'left', reason: 'A USB flash drive is physical hardware for saving backups.' },
        { label: 'Rapid Router', bucket: 'right', reason: 'Rapid Router is a coding game for routing a delivery van.' },
      ],
    },
  ],
  grade3: [
    {
      id: 'g3-sort-1',
      title: 'Manual Input vs. Automatic Input',
      instruction: 'Sort devices that need human typing/clicking from devices that capture data automatically.',
      leftBucket: 'Manual Input',
      rightBucket: 'Automatic Input',
      items: [
        { label: 'Keyboard', bucket: 'left', reason: 'A person must press keys to enter text manually.' },
        { label: 'Barcode Scanner', bucket: 'right', reason: 'Scans product barcodes automatically at checkouts.' },
        { label: 'Touchscreen Tap', bucket: 'left', reason: 'Requires a user to tap or swipe the screen.' },
        { label: 'RFID Contactless Card', bucket: 'right', reason: 'Reads card data automatically with little or no human effort.' },
        { label: 'Computer Mouse', bucket: 'left', reason: 'Moved and clicked manually by the user.' },
        { label: 'Temperature Sensor', bucket: 'right', reason: 'Collects temperature readings automatically.' },
      ],
    },
    {
      id: 'g3-sort-2',
      title: 'Categorical Data vs. Discrete Numerical Data',
      instruction: 'Sort word/group labels (Categorical) from countable whole numbers (Discrete).',
      leftBucket: 'Categorical Data',
      rightBucket: 'Discrete Data',
      items: [
        { label: 'Favourite Fruit (Apple, Mango)', bucket: 'left', reason: 'Words or categories belong to categorical data.' },
        { label: 'Cricket Runs Scored (10, 8, 5)', bucket: 'right', reason: 'Countable whole numbers are discrete data.' },
        { label: 'Birth Month (March, July)', bucket: 'left', reason: 'Months are category labels, not counted totals.' },
        { label: 'Number of Siblings (2, 3, 1)', bucket: 'right', reason: 'Countable whole numbers of people are discrete data.' },
        { label: 'Favourite Colour (Blue, Green)', bucket: 'left', reason: 'Colours are distinct group labels.' },
        { label: 'Goals in a Match (4, 1, 0)', bucket: 'right', reason: 'Goals are countable whole numbers.' },
      ],
    },
  ],
  grade4: [
    {
      id: 'g4-sort-1',
      title: 'LAN vs. WAN & Ethernet vs. Wi-Fi',
      instruction: 'Sort each networking feature into Local / Wired or Wide / Wireless.',
      leftBucket: 'LAN / Wired Ethernet',
      rightBucket: 'WAN / Wireless Wi-Fi',
      items: [
        { label: 'Connects one school computer lab', bucket: 'left', reason: 'A LAN (Local Area Network) covers a small area like one lab or home.' },
        { label: 'The Internet across countries', bucket: 'right', reason: 'A WAN (Wide Area Network) spans cities and countries.' },
        { label: 'Uses physical copper cables', bucket: 'left', reason: 'Wired Ethernet uses copper cables for reliable, fast connections.' },
        { label: 'Uses radio waves for mobility', bucket: 'right', reason: 'Wi-Fi uses radio waves so phones and laptops can move freely.' },
        { label: 'Best stability for stationary desktops', bucket: 'left', reason: 'Desktops and servers use Ethernet for top reliability and security.' },
        { label: 'Easy connection without running wires', bucket: 'right', reason: 'Wi-Fi connects mobile devices wirelessly.' },
      ],
    },
    {
      id: 'g4-sort-2',
      title: 'Arduino Hardware vs. Arduino Code',
      instruction: 'Sort physical circuit parts from Arduino programming functions and keywords.',
      leftBucket: 'Circuit Hardware',
      rightBucket: 'Arduino Code / Logic',
      items: [
        { label: '220-ohm Resistor', bucket: 'left', reason: 'Protects an LED from too much electrical current.' },
        { label: 'digitalRead(pin)', bucket: 'right', reason: 'Code function that reads HIGH or LOW from an input pin.' },
        { label: 'Breadboard', bucket: 'left', reason: 'Solderless board for building and testing circuits.' },
        { label: 'analogWrite(pin, 128)', bucket: 'right', reason: 'Outputs a PWM signal (0–255) for brightness control.' },
        { label: 'LED Anode (+ long leg)', bucket: 'left', reason: 'The positive leg of an LED connected toward the signal/resistor.' },
        { label: 'if / else statement', bucket: 'right', reason: 'Runs different blocks of code depending on a condition.' },
      ],
    },
  ],
  grade5: [
    {
      id: 'g5-sort-1',
      title: 'Temporary RAM vs. Permanent Storage',
      instruction: 'Sort each fact into RAM (Temporary) or Storage Units / Files (Permanent).',
      leftBucket: 'RAM & Running Tasks',
      rightBucket: 'Permanent Storage & Units',
      items: [
        { label: 'Erased when power turns off', bucket: 'left', reason: 'RAM is temporary memory cleared when the computer shuts down.' },
        { label: 'Terabyte (TB) hard drive', bucket: 'right', reason: 'TB measures large permanent storage drives.' },
        { label: 'Ctrl + Shift + Esc (Task Manager)', bucket: 'left', reason: 'Task Manager monitors running programs and memory use.' },
        { label: 'Folders & File Explorer', bucket: 'right', reason: 'File systems organise saved files permanently into folders.' },
        { label: 'Keeps open apps running smoothly', bucket: 'left', reason: 'More RAM lets more open programs run smoothly at once.' },
        { label: '8 Bits = 1 Byte', bucket: 'right', reason: 'Bytes, KB, MB, GB, and TB measure digital file sizes.' },
      ],
    },
    {
      id: 'g5-sort-2',
      title: 'Digital Input/Output vs. Analog / PWM',
      instruction: 'Sort ON/OFF digital signals from variable-level analog/PWM controls.',
      leftBucket: 'Digital (HIGH / LOW)',
      rightBucket: 'Analog / PWM (0–255 / 0–1023)',
      items: [
        { label: 'Pushbutton pressed or released', bucket: 'left', reason: 'A pushbutton reads two states only: HIGH or LOW.' },
        { label: 'Potentiometer knob dial', bucket: 'right', reason: 'A potentiometer varies voltage smoothly (0–1023 via analogRead).' },
        { label: 'digitalWrite(13, HIGH)', bucket: 'left', reason: 'Turns an LED fully ON or fully OFF.' },
        { label: 'analogWrite(9, 128)', bucket: 'right', reason: 'Uses PWM (~ pins) to dim an LED to ~50% brightness.' },
        { label: 'INPUT_PULLUP button check', bucket: 'left', reason: 'Reads LOW when pressed and HIGH when unpressed.' },
        { label: 'map(val, 0, 1023, 0, 255)', bucket: 'right', reason: 'Scales a 10-bit analog sensor reading to an 8-bit PWM range.' },
      ],
    },
  ],
  grade6: [
    {
      id: 'g6-sort-1',
      title: 'Excel Statistics vs. Flowchart Symbols',
      instruction: 'Sort Excel formulas from Flowchart diagram shapes.',
      leftBucket: 'Excel Formula',
      rightBucket: 'Flowchart Symbol',
      items: [
        { label: '=AVERAGE(B2:B10)', bucket: 'left', reason: 'Calculates the mean (average) of values in Excel.' },
        { label: 'Diamond (Decision)', bucket: 'right', reason: 'A diamond represents a Yes/No condition in a flowchart.' },
        { label: '=MAX(C2:C10)', bucket: 'left', reason: 'Finds the highest value in a cell range.' },
        { label: 'Oval (Start / Stop)', bucket: 'right', reason: 'An oval marks the beginning or end of a flowchart.' },
        { label: '=MIN(C2:C10)', bucket: 'left', reason: 'Finds the lowest value in a cell range.' },
        { label: 'Rectangle (Process)', bucket: 'right', reason: 'A rectangle shows an action or calculation step.' },
      ],
    },
    {
      id: 'g6-sort-2',
      title: 'Arduino Sound (tone) vs. Analog Light/Sensing',
      instruction: 'Sort sound-melody functions from analog sensor/brightness commands.',
      leftBucket: 'Piezo Buzzer & Melodies',
      rightBucket: 'Analog Sensing & PWM',
      items: [
        { label: 'tone(pin, frequency, duration)', bucket: 'left', reason: 'Plays a musical note at a frequency in Hz on a buzzer.' },
        { label: 'analogRead(A0)', bucket: 'right', reason: 'Reads a value from 0 to 1023 on analog pin A0.' },
        { label: 'noTone(pin)', bucket: 'left', reason: 'Stops the sound playing on the piezo buzzer.' },
        { label: 'analogWrite(pin, brightness)', bucket: 'right', reason: 'Controls LED brightness using PWM (0–255).' },
        { label: 'Notes & Durations Arrays', bucket: 'left', reason: 'Arrays store sequences of musical pitches and beat lengths.' },
        { label: 'LDR / Potentiometer', bucket: 'right', reason: 'Variable sensors connected to analog input pins.' },
      ],
    },
  ],
};
