// Fun & Entertainment Arena — 100 Unique Verified Questions across 16 Subtopics
// Includes Interactive SVG Visual Cards, Real Starline Activity Photos, Memory Flash Challenges,
// Emoji Quizzes, Spot-the-Difference Visuals, Pop Culture, Sports & Word/Number Games.

const FUN_ENTERTAINMENT_QUESTIONS = [
  // 1. Brain Teasers (7)
  {
    id: 'fun-brn-001',
    category: 'fun-entertainment',
    subject: 'Brain Teasers',
    topic: 'Age Puzzle',
    question: 'A boy is 4 years old and his sister is three times his age. When the boy turns 12, how old will his sister be?',
    options: ['20', '24', '36', '16'],
    correctAnswer: 0,
    explanation: 'The age gap stays constant at 8 years (12 − 4). When he is 12, his sister is 12 + 8 = 20!',
    difficulty: 'Medium'
  },
  {
    id: 'fun-brn-002',
    category: 'fun-entertainment',
    subject: 'Brain Teasers',
    topic: 'Clock Angle',
    question: 'An analogue clock shows 3:15. What is the acute angle between the hour hand and minute hand?',
    options: ['0°', '7.5°', '15°', '22.5°'],
    correctAnswer: 1,
    explanation: 'At 3:15, the minute hand sits at 90°, while the hour hand moved a quarter of 30° past 3 (97.5°). Difference = 7.5°.',
    difficulty: 'Hard'
  },
  {
    id: 'fun-brn-003',
    category: 'fun-entertainment',
    subject: 'Brain Teasers',
    topic: 'Mass Trick',
    question: 'Which weighs more: 1 kilogram of solid steel carabiners or 1 kilogram of loose goose feathers?',
    options: ['Steel carabiners', 'Goose feathers', 'Both weigh exactly the same (1 kg)', 'Depends on altitude'],
    correctAnswer: 2,
    explanation: 'Both share an identical mass of 1 kilogram—only the feathers occupy far greater volume!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-brn-004',
    category: 'fun-entertainment',
    subject: 'Brain Teasers',
    topic: 'Race Position',
    question: 'In a marathon sprint, if you overtake the runner currently in 2nd place right before the tape, what place do you finish in?',
    options: ['1st place', '2nd place', '3rd place', '4th place'],
    correctAnswer: 1,
    explanation: 'You step into 2nd place—the leader in 1st place is still ahead of you!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-brn-005',
    category: 'fun-entertainment',
    subject: 'Brain Teasers',
    topic: 'Parallel Work',
    question: 'If 3 cats catch 3 mice in 3 minutes, how many minutes does it take 100 cats working together to catch 100 mice?',
    options: ['1 minute', '3 minutes', '33 minutes', '100 minutes'],
    correctAnswer: 1,
    explanation: 'Each cat chases its own single mouse simultaneously, taking the same 3 minutes!',
    difficulty: 'Medium'
  },
  {
    id: 'fun-brn-006',
    category: 'fun-entertainment',
    subject: 'Brain Teasers',
    topic: 'Climb & Slip',
    question: 'A frog climbs 3 metres up a 10-metre slippery well every daytime and slides back 2 metres each night. On which day does it jump out the top?',
    options: ['7th day', '8th day', '9th day', '10th day'],
    correctAnswer: 1,
    explanation: 'After 7 full day-night cycles it stands at 7 m. On Day 8 morning it leaps +3 m straight to 10 m and exits!',
    difficulty: 'Hard'
  },
  {
    id: 'fun-brn-007',
    category: 'fun-entertainment',
    subject: 'Brain Teasers',
    topic: 'Handshakes',
    question: 'Five friends reunite at a resort and everyone shakes hands with every other friend exactly once. How many handshakes happen in total?',
    options: ['5', '10', '15', '20'],
    correctAnswer: 1,
    explanation: 'Handshake formula = n(n − 1) / 2 = 5 × 4 / 2 = 10.',
    difficulty: 'Medium'
  },

  // 2. Riddles (7)
  {
    id: 'fun-rid-001',
    category: 'fun-entertainment',
    subject: 'Riddles',
    topic: 'Classic Riddle',
    question: 'I have cities, yet no houses; mountains, yet no trees; and water, yet no fish. What am I?',
    options: ['A dream', 'A map', 'A mirror', 'A cloud'],
    correctAnswer: 1,
    explanation: 'A paper or digital geographical map depicts landmarks symbolically without physical residents.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-rid-002',
    category: 'fun-entertainment',
    subject: 'Riddles',
    topic: 'Wordplay Riddle',
    question: 'What gets wetter and wetter the more it dries?',
    options: ['A sponge cake', 'A river', 'A towel', 'Soap'],
    correctAnswer: 2,
    explanation: 'As a bath towel dries your hair or hands, it soaks up moisture and gets wetter.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-rid-003',
    category: 'fun-entertainment',
    subject: 'Riddles',
    topic: 'Echo Riddle',
    question: 'I speak without a mouth and hear without ears. I have no body, yet I come alive with canyon wind. What am I?',
    options: ['A shadow', 'An echo', 'A whistle', 'Lightning'],
    correctAnswer: 1,
    explanation: 'Sound reflections bounce off rocky cliffs creating an echo without vocal cords.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-rid-004',
    category: 'fun-entertainment',
    subject: 'Riddles',
    topic: 'Digging Riddle',
    question: 'The more you take away from me, the bigger I grow. What am I?',
    options: ['A bank account', 'A hole', 'A candle', 'A glacier'],
    correctAnswer: 1,
    explanation: 'Removing extra soil from a hole increases its size!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-rid-005',
    category: 'fun-entertainment',
    subject: 'Riddles',
    topic: 'Tech Riddle',
    question: 'I have keys that open zero locks, space with no room, and you can enter yet never step inside. What am I?',
    options: ['A piano', 'A computer keyboard', 'A safe box', 'A compass'],
    correctAnswer: 1,
    explanation: 'A keyboard features letter keys, a Spacebar, and an Enter key!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-rid-006',
    category: 'fun-entertainment',
    subject: 'Riddles',
    topic: 'Object Riddle',
    question: 'What has hands and a bright round face, yet cannot clap or smile?',
    options: ['A statue', 'An analogue clock', 'A mannequin', 'A painting'],
    correctAnswer: 1,
    explanation: 'A clock has hour and minute hands moving around a numbered dial face.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-rid-007',
    category: 'fun-entertainment',
    subject: 'Riddles',
    topic: 'Spelling Trick',
    question: 'Which five-letter English word literally becomes "shorter" when you add two more letters onto the end?',
    options: ['Small', 'Brief', 'Short', 'Quick'],
    correctAnswer: 2,
    explanation: 'Add "-er" to "Short" and it spells "Shorter"!',
    difficulty: 'Medium'
  },

  // 3. Logical Reasoning (7)
  {
    id: 'fun-log-001',
    category: 'fun-entertainment',
    subject: 'Logical Reasoning',
    topic: 'Number Sequence',
    question: 'Find the next number in the sequence: 2, 6, 12, 20, 30, ?',
    options: ['38', '40', '42', '44'],
    correctAnswer: 2,
    explanation: 'Gaps grow by +2 each step: +4, +6, +8, +10, +12 → 30 + 12 = 42.',
    difficulty: 'Medium'
  },
  {
    id: 'fun-log-002',
    category: 'fun-entertainment',
    subject: 'Logical Reasoning',
    topic: 'Letter Shift Cipher',
    question: 'If STAR is coded as TUBS (each letter shifted +1 forward), how is CAMP coded?',
    options: ['DBNQ', 'BZLO', 'DCOR', 'EBNQ'],
    correctAnswer: 0,
    explanation: 'C→D, A→B, M→N, P→Q produces DBNQ.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-log-003',
    category: 'fun-entertainment',
    subject: 'Logical Reasoning',
    topic: 'Compass Directions',
    question: 'Riya walks 5 km North, turns right and walks 3 km, then turns right again and walks 5 km. Where is she relative to her starting spot?',
    options: ['5 km North', '3 km South', '3 km East', '3 km West'],
    correctAnswer: 2,
    explanation: 'North 5 km → East 3 km → South 5 km lands her directly 3 km due East of origin.',
    difficulty: 'Medium'
  },
  {
    id: 'fun-log-004',
    category: 'fun-entertainment',
    subject: 'Logical Reasoning',
    topic: 'Odd One Out',
    question: 'Pick the odd one out: Triangle, Square, Cube, Pentagon.',
    options: ['Triangle', 'Square', 'Cube', 'Pentagon'],
    correctAnswer: 2,
    explanation: 'Cube is a 3-dimensional solid, whereas Triangle, Square, and Pentagon are flat 2D polygons.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-log-005',
    category: 'fun-entertainment',
    subject: 'Logical Reasoning',
    topic: 'Deduction',
    question: 'All sky-cyclists wear safety helmets. Rohan is riding a sky-cycle. Which statement MUST be true?',
    options: [
      'Everyone wearing a helmet rides sky-cycles',
      'Rohan is wearing a safety helmet',
      'Rohan dislikes cycling',
      'Only Rohan wears helmets'
    ],
    correctAnswer: 1,
    explanation: 'Since Rohan belongs inside the group of sky-cyclists, he satisfies the universal rule of wearing a helmet.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-log-006',
    category: 'fun-entertainment',
    subject: 'Logical Reasoning',
    topic: 'Family Tree',
    question: 'Looking at a photo, Aarav says: "He is the only son of my father’s father." Who is in the photo if Aarav’s father is an only child?',
    options: ['Aarav himself', 'Aarav’s father', 'Aarav’s cousin', 'Aarav’s grandfather'],
    correctAnswer: 1,
    explanation: 'My father’s father = paternal grandfather; his only son = Aarav’s father.',
    difficulty: 'Medium'
  },
  {
    id: 'fun-log-007',
    category: 'fun-entertainment',
    subject: 'Logical Reasoning',
    topic: 'Verbal Analogies',
    question: 'Thermometer : Temperature :: Anemometer : ?',
    options: ['Rainfall', 'Wind speed', 'Humidity', 'Barometric pressure'],
    correctAnswer: 1,
    explanation: 'A thermometer measures temperature; an anemometer measures wind speed.',
    difficulty: 'Medium'
  },

  // 4. Guess the Picture (7 — visual cards!)
  {
    id: 'fun-pic-001',
    category: 'fun-entertainment',
    subject: 'Guess the Picture',
    topic: 'Visual Silhouette',
    visualType: 'picture',
    visualKey: 'zipline-rider',
    question: 'Look at the action silhouette shown above. Which thrilling ride is depicted?',
    options: ['Bungee Jumping', 'Zipline', 'Archery Range', 'Mechanical Bull'],
    correctAnswer: 1,
    explanation: 'A harnessed passenger hanging below a twin-wheel pulley gliding down an inclined cable depicts a Zipline.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-pic-002',
    category: 'fun-entertainment',
    subject: 'Guess the Picture',
    topic: 'Visual Silhouette',
    visualType: 'picture',
    visualKey: 'compass-rose',
    question: 'Identify the explorer’s instrument illustrated in the visual card above:',
    options: ['Barometer', 'Magnetic Compass', 'Sundial', 'Periscope'],
    correctAnswer: 1,
    explanation: 'Cardinal N-E-S-W markers and a needle pointer symbolize a Magnetic Compass.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-pic-003',
    category: 'fun-entertainment',
    subject: 'Guess the Picture',
    topic: 'Visual Silhouette',
    visualType: 'picture',
    visualKey: 'climbing-carabiner',
    question: 'Name the D-shaped climbing hardware illustrated in the diagram:',
    options: ['Bicycle chain link', 'Locking Carabiner', 'Tent stake', 'Anchor buoy'],
    correctAnswer: 1,
    explanation: 'Carabiners connect ropes, slings, and harnesses securely with spring-loaded locking gates.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-pic-004',
    category: 'fun-entertainment',
    subject: 'Guess the Picture',
    topic: 'Visual Silhouette',
    visualType: 'picture',
    visualKey: 'prism-rainbow',
    question: 'Which optical light effect is depicted in the visual illustration?',
    options: ['Nuclear fission', 'Dispersion of white light through a glass prism', 'Sound echoes', 'Static electricity'],
    correctAnswer: 1,
    explanation: 'Refraction splits white sunlight into the continuous rainbow spectrum VIBGYOR.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-pic-005',
    category: 'fun-entertainment',
    subject: 'Guess the Picture',
    topic: 'Visual Silhouette',
    visualType: 'picture',
    visualKey: 'satellite-orbit',
    question: 'Identify the technological object circling Earth in the diagram:',
    options: ['Submarine', 'Artificial Satellite', 'Hot Air Balloon', 'Windmill'],
    correctAnswer: 1,
    explanation: 'Twin photovoltaic solar wings flanking a parabolic dish mark an orbital communication or weather satellite.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-pic-006',
    category: 'fun-entertainment',
    subject: 'Guess the Picture',
    topic: 'Visual Silhouette',
    visualType: 'picture',
    visualKey: 'dna-helix',
    question: 'What famous twisted-ladder biological structure is pictured above?',
    options: ['Glucose crystal', 'DNA Double Helix', 'Starch chain', 'Iron lattice'],
    correctAnswer: 1,
    explanation: 'Watson, Crick, and Rosalind Franklin revealed DNA’s double-helix genetic blueprint.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-pic-007',
    category: 'fun-entertainment',
    subject: 'Guess the Picture',
    topic: 'Visual Silhouette',
    visualType: 'picture',
    visualKey: 'suspension-bridge',
    question: 'Identify the architectural engineering marvel illustrated with tall towers and sweeping cables:',
    options: ['Arch Dam', 'Suspension Bridge', 'Lighthouse', 'Aqueduct'],
    correctAnswer: 1,
    explanation: 'Iconic bridges like the Golden Gate and Howrah/Atal links use sweeping suspension or cable-stayed geometry.',
    difficulty: 'Easy'
  },

  // 5. Guess the Logo (7 — crisp SVG logos!)
  {
    id: 'fun-lgo-001',
    category: 'fun-entertainment',
    subject: 'Guess the Logo',
    topic: 'Global Emblems',
    visualType: 'logo',
    visualKey: 'olympic-rings',
    question: 'Five interlocking rings in blue, yellow, black, green, and red form the official mark of:',
    options: ['FIFA World Cup', 'The Olympic Games', 'Formula 1', 'Wimbledon'],
    correctAnswer: 1,
    explanation: 'Designed in 1913 by Baron Pierre de Coubertin, the five rings unite athletes from all inhabited continents.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-lgo-002',
    category: 'fun-entertainment',
    subject: 'Guess the Logo',
    topic: 'Global Emblems',
    visualType: 'logo',
    visualKey: 'recycling-loop',
    question: 'What does the triangular three-chasing-arrows emblem universally represent?',
    options: ['High Voltage Hazard', 'Recycling / Circular Reuse', 'Biohazard Lab', 'Flammable Gas'],
    correctAnswer: 1,
    explanation: 'Created by Gary Anderson in 1970, the Möbius arrow loop symbolizes Reduce, Reuse, and Recycle.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-lgo-003',
    category: 'fun-entertainment',
    subject: 'Guess the Logo',
    topic: 'Tech Symbols',
    visualType: 'logo',
    visualKey: 'wifi-waves',
    question: 'Three curved radiating signal arcs above a dot represent which wireless technology?',
    options: ['Bluetooth', 'Wi-Fi', 'USB', 'HDMI'],
    correctAnswer: 1,
    explanation: 'The radiating wave icon connects billions of phones and laptops to local wireless routers.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-lgo-004',
    category: 'fun-entertainment',
    subject: 'Guess the Logo',
    topic: 'Tech Symbols',
    visualType: 'logo',
    visualKey: 'bluetooth-rune',
    question: 'Which short-range wireless standard merges the ancient Nordic runes Hagall and Berkana into its angular emblem?',
    options: ['Infrared', 'Bluetooth', 'Ethernet', 'NFC'],
    correctAnswer: 1,
    explanation: 'Bluetooth honours King Harald "Bluetooth" Gormsson with his initials written in Nordic runes.',
    difficulty: 'Medium'
  },
  {
    id: 'fun-lgo-005',
    category: 'fun-entertainment',
    subject: 'Guess the Logo',
    topic: 'Device Icons',
    visualType: 'logo',
    visualKey: 'power-symbol',
    question: 'A circle broken at the top by a vertical bar represents IEC 60417:',
    options: ['Mute Sound', 'Power On / Standby Button', 'Airplane Mode', 'Battery Low'],
    correctAnswer: 1,
    explanation: 'The symbol blends binary "1" (power on) and "0" (power off).',
    difficulty: 'Easy'
  },
  {
    id: 'fun-lgo-006',
    category: 'fun-entertainment',
    subject: 'Guess the Logo',
    topic: 'Humanitarian Marks',
    visualType: 'logo',
    visualKey: 'red-cross',
    question: 'A bold red cross on a white shield identifies which worldwide medical and humanitarian movement?',
    options: ['International Red Cross', 'World Chess Federation', 'ISO Audit', 'Rotary Club'],
    correctAnswer: 0,
    explanation: 'Protected under the Geneva Conventions, the Red Cross shields disaster medics and hospitals globally.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-lgo-007',
    category: 'fun-entertainment',
    subject: 'Guess the Logo',
    topic: 'Adventure Mark',
    visualType: 'logo',
    visualKey: 'starline-crest',
    question: 'Identify the twin mountain peaks and soaring orange cable crest displayed above:',
    options: ['Starline Adventures', 'Indian Railways', 'ISRO', 'Forest Rangers'],
    correctAnswer: 0,
    explanation: 'Starline Adventures designs, manufactures, and builds adventure parks, ziplines, and rope courses across India.',
    difficulty: 'Easy'
  },

  // 6. Guess the Celebrity (6)
  {
    id: 'fun-cel-001',
    category: 'fun-entertainment',
    subject: 'Guess the Celebrity',
    topic: 'Music Legend',
    question: 'Who became the first Indian composer to win two Academy Awards (Oscars) in 2009 for "Jai Ho" and Best Original Score ("Slumdog Millionaire")?',
    options: ['Ilaiyaraaja', 'A. R. Rahman', 'M. M. Keeravani', 'Shankar Mahadevan'],
    correctAnswer: 1,
    explanation: 'Known fondly as the "Mozart of Madras", A. R. Rahman won double Oscars, Grammys, and BAFTA honours.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-cel-002',
    category: 'fun-entertainment',
    subject: 'Guess the Celebrity',
    topic: 'Cinema Icon',
    question: 'Which legendary Indian playback singer, honoured with the Bharat Ratna, was celebrated for decades as the "Nightingale of India"?',
    options: ['Asha Bhosle', 'Lata Mangeshkar', 'M. S. Subbulakshmi', 'Shreya Ghoshal'],
    correctAnswer: 1,
    explanation: 'Lata Mangeshkar recorded tens of thousands of beloved songs in over 36 Indian and foreign languages.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-cel-003',
    category: 'fun-entertainment',
    subject: 'Guess the Celebrity',
    topic: 'Cricket Star',
    question: 'Nicknamed "King" and "Chase Master", which Indian batter broke Sachin Tendulkar’s record by crossing 50 ODI centuries during the 2023 World Cup?',
    options: ['Rohit Sharma', 'Virat Kohli', 'Shubman Gill', 'KL Rahul'],
    correctAnswer: 1,
    explanation: 'Virat Kohli struck his historic 50th ODI century at Wankhede Stadium in the 2023 World Cup semifinal.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-cel-004',
    category: 'fun-entertainment',
    subject: 'Guess the Celebrity',
    topic: 'Tech Visionary',
    question: 'Co-founder of Apple Inc., who wore iconic black turtlenecks and unveiled the original iPhone in 2007?',
    options: ['Bill Gates', 'Steve Jobs', 'Larry Page', 'Tim Cook'],
    correctAnswer: 1,
    explanation: 'Steve Jobs famously introduced the iPhone as "a widescreen iPod, a revolutionary mobile phone, and a breakthrough internet communicator."',
    difficulty: 'Easy'
  },
  {
    id: 'fun-cel-005',
    category: 'fun-entertainment',
    subject: 'Guess the Celebrity',
    topic: 'Wildlife Storyteller',
    question: 'Which British broadcaster and natural historian has narrated iconic BBC series like "Planet Earth" and "Blue Planet" well into his 90s?',
    options: ['Bear Grylls', 'Sir David Attenborough', 'Steve Irwin', 'Jane Goodall'],
    correctAnswer: 1,
    explanation: 'Sir David Attenborough’s unmistakable voice has inspired environmental conservation across generations.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-cel-006',
    category: 'fun-entertainment',
    subject: 'Guess the Celebrity',
    topic: 'Oscars History',
    question: 'Which Indian composer won the 2023 Academy Award for Best Original Song for the energetic dance anthem "Naatu Naatu"?',
    options: ['Pritam', 'M. M. Keeravani', 'Anirudh Ravichander', 'Amit Trivedi'],
    correctAnswer: 1,
    explanation: 'M. M. Keeravani (music) and Chandrabose (lyrics) won the Oscar for RRR’s global sensation "Naatu Naatu".',
    difficulty: 'Medium'
  },

  // 7. Guess the Movie (6)
  {
    id: 'fun-mov-001',
    category: 'fun-entertainment',
    subject: 'Guess the Movie',
    topic: 'Classic Bollywood',
    question: 'Three engineering students—Rancho, Farhan, and Raju—navigate college pressure and shout "Aal Izz Well!" in which beloved 2009 film?',
    options: ['Taare Zameen Par', '3 Idiots', 'Chhichhore', 'Munna Bhai M.B.B.S.'],
    correctAnswer: 1,
    explanation: 'Rajkumar Hirani’s "3 Idiots" popularized joyful curiosity over rote memorization.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-mov-002',
    category: 'fun-entertainment',
    subject: 'Guess the Movie',
    topic: 'Animated Hit',
    question: 'A lonely waste-compacting robot on abandoned Earth falls in love with a sleek white probe named EVE in which Pixar classic?',
    options: ['Up', 'WALL-E', 'Finding Nemo', 'Big Hero 6'],
    correctAnswer: 1,
    explanation: '"WALL-E" (2008) tells an unforgettable ecological story with barely any spoken dialogue in its opening half.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-mov-003',
    category: 'fun-entertainment',
    subject: 'Guess the Movie',
    topic: 'Indian Sports Drama',
    question: 'Villagers in 1893 colonial Gujarat unite under Bhuvan to defeat British officers at an unfamiliar game of cricket to cancel heavy taxes in:',
    options: ['Chak De! India', 'Lagaan', '83', 'Dangal'],
    correctAnswer: 1,
    explanation: '"Lagaan" (2001), directed by Ashutosh Gowariker, earned an Oscar nomination for Best Foreign Language Film.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-mov-004',
    category: 'fun-entertainment',
    subject: 'Guess the Movie',
    topic: 'Family Adventure',
    question: 'Elderly balloon salesman Carl Fredricksen ties thousands of helium balloons to his house to fly to Paradise Falls in:',
    options: ['Inside Out', 'Up', 'Coco', 'Toy Story 3'],
    correctAnswer: 1,
    explanation: 'Wilderness Explorer Russell and Carl’s floating house became one of Pixar’s most joyful adventures.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-mov-005',
    category: 'fun-entertainment',
    subject: 'Guess the Movie',
    topic: 'Indian Epic Cinema',
    question: '"Why did Kattappa kill Amarendra Baahubali?" became India’s biggest cliffhanger mystery between 2015 and 2017 in which two-part blockbuster?',
    options: ['KGF', 'Baahubali', 'Ponniyin Selvan', 'Kantara'],
    correctAnswer: 1,
    explanation: 'S. S. Rajamouli’s "Baahubali: The Beginning" and "The Conclusion" shattered Indian box-office records.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-mov-006',
    category: 'fun-entertainment',
    subject: 'Guess the Movie',
    topic: 'Sci-Fi Masterpiece',
    question: 'Astronauts fly through a wormhole near Saturn past the gargantuan black hole Gargantua to save humanity from crop blight in:',
    options: ['Gravity', 'The Martian', 'Interstellar', 'Inception'],
    correctAnswer: 2,
    explanation: 'Christopher Nolan’s "Interstellar" worked with Nobel physicist Kip Thorne to visualize relativistic time dilation accurately.',
    difficulty: 'Medium'
  },

  // 8. Guess the Animal (6)
  {
    id: 'fun-ani-001',
    category: 'fun-entertainment',
    subject: 'Guess the Animal',
    topic: 'Visual Wildlife',
    visualType: 'picture',
    visualKey: 'peacock-plume',
    question: 'Look at the eye-spotted emerald fan above. Which bird dances dramatically before monsoon rains to show off these tail coverts?',
    options: ['Emu', 'Indian Peacock', 'Swan', 'Kiwi'],
    correctAnswer: 1,
    explanation: 'Male peacocks flare a colourful train of over 150 iridescent eye-spotted feathers.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-ani-002',
    category: 'fun-entertainment',
    subject: 'Guess the Animal',
    topic: 'Deep Ocean',
    question: 'This clever ocean mollusc has THREE hearts, blue copper-rich blood, and can squirt dark ink while squeezing through coin-sized gaps:',
    options: ['Starfish', 'Octopus', 'Seahorse', 'Jellyfish'],
    correctAnswer: 1,
    explanation: 'Octopuses solve complex jar-opening puzzles, camouflage skin colour instantly, and carry neurons even inside their arms!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-ani-003',
    category: 'fun-entertainment',
    subject: 'Guess the Animal',
    topic: 'Australian Quirks',
    question: 'Which peaceful eucalyptus-eating Australian marsupial sleeps up to 18–22 hours a day in treetops and leaves fingerprints nearly identical to humans?',
    options: ['Kangaroo', 'Koala', 'Platypus', 'Wombat'],
    correctAnswer: 1,
    explanation: 'Koalas digest tough fibrous eucalyptus leaves slowly while resting high in gum trees.',
    difficulty: 'Medium'
  },
  {
    id: 'fun-ani-004',
    category: 'fun-entertainment',
    subject: 'Guess the Animal',
    topic: 'Night Flyers',
    question: 'Despite having good eyesight, this flying mammal emits high-pitched ultrasonic echoes to snatch moths accurately in pitch darkness:',
    options: ['Owl', 'Bat', 'Sugar glider', 'Puffin'],
    correctAnswer: 1,
    explanation: 'Bats are the only mammals capable of true sustained powered flight.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-ani-005',
    category: 'fun-entertainment',
    subject: 'Guess the Animal',
    topic: 'Camouflage Artists',
    question: 'Able to rotate its two eyes independently in opposite directions while changing skin patterns across rocky branches, which reptile shoots a sticky tongue longer than its body?',
    options: ['Gecko', 'Chameleon', 'Cobra', 'Crocodile'],
    correctAnswer: 1,
    explanation: 'Chameleons shift special guanine nanocrystals inside skin cells to communicate mood, temperature, and camouflage.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-ani-006',
    category: 'fun-entertainment',
    subject: 'Guess the Animal',
    topic: 'Alpine Giants',
    question: 'Nicknamed the "Ghost of the Mountains", which elusive cream-and-grey spotted cat leaps effortlessly across rocky cliffs in Ladakh and Spiti?',
    options: ['Bengal Tiger', 'Snow Leopard', 'Puma', 'Caracal'],
    correctAnswer: 1,
    explanation: 'Thick bushy tails act as balance rudders and warm face blankets for Snow Leopards at freezing heights.',
    difficulty: 'Easy'
  },

  // 9. Memory Challenge (7 — interactive timed memory flash!)
  {
    id: 'fun-mem-001',
    category: 'fun-entertainment',
    subject: 'Memory Challenge',
    topic: 'Word Order',
    visualType: 'memory',
    memorySequence: ['ORANGE', 'PEAK', 'ROPE', 'SUMMIT'],
    question: 'Memory Flash Challenge: In the 4-word sequence flashed briefly, which word appeared in the THIRD slot?',
    options: ['ORANGE', 'PEAK', 'ROPE', 'SUMMIT'],
    correctAnswer: 2,
    explanation: '1. ORANGE → 2. PEAK → 3. ROPE → 4. SUMMIT. ROPE occupied slot 3.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-mem-002',
    category: 'fun-entertainment',
    subject: 'Memory Challenge',
    topic: 'Digit Addition',
    visualType: 'memory',
    memorySequence: ['7', '4', '9', '2', '6'],
    question: 'Memory Flash Challenge: What was the SUM of the FIRST and LAST digits in the 5-digit code shown?',
    options: ['11', '13', '15', '9'],
    correctAnswer: 1,
    explanation: 'The code was 7 - 4 - 9 - 2 - 6; First (7) + Last (6) = 13.',
    difficulty: 'Medium'
  },
  {
    id: 'fun-mem-003',
    category: 'fun-entertainment',
    subject: 'Memory Challenge',
    topic: 'Colour Sequence',
    visualType: 'memory',
    memorySequence: ['RED', 'BLUE', 'GREEN', 'AMBER', 'PURPLE'],
    question: 'Memory Flash Challenge: Which colour came immediately AFTER GREEN in the sequence?',
    options: ['RED', 'BLUE', 'AMBER', 'PURPLE'],
    correctAnswer: 2,
    explanation: 'Sequence: RED → BLUE → GREEN → AMBER → PURPLE.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-mem-004',
    category: 'fun-entertainment',
    subject: 'Memory Challenge',
    topic: 'Shape Anchor',
    visualType: 'memory',
    memorySequence: ['▲', '●', '■', '◆', '★'],
    question: 'Memory Flash Challenge: Which symbol stood right in the EXACT MIDDLE (3rd out of 5)?',
    options: ['▲', '●', '■', '★'],
    correctAnswer: 2,
    explanation: 'The middle symbol in ▲ ● ■ ◆ ★ was the solid square ■.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-mem-005',
    category: 'fun-entertainment',
    subject: 'Memory Challenge',
    topic: 'Code Reverse',
    visualType: 'memory',
    memorySequence: ['K', '9', 'M', '3', 'Z'],
    question: 'Memory Flash Challenge: Spell the flashed 5-character security code BACKWARDS:',
    options: ['Z3M9K', 'K9M3Z', 'Z9M3K', '3Z9MK'],
    correctAnswer: 0,
    explanation: 'Forward K-9-M-3-Z becomes Z-3-M-9-K when read backwards.',
    difficulty: 'Medium'
  },
  {
    id: 'fun-mem-006',
    category: 'fun-entertainment',
    subject: 'Memory Challenge',
    topic: 'Frequency Count',
    visualType: 'memory',
    memorySequence: ['STAR', 'MOON', 'STAR', 'SUN', 'STAR', 'CLOUD'],
    question: 'Memory Flash Challenge: How many times did the word "STAR" appear in the flashed list?',
    options: ['1', '2', '3', '4'],
    correctAnswer: 2,
    explanation: 'Positions 1, 3, and 5 all displayed STAR (3 times total).',
    difficulty: 'Easy'
  },
  {
    id: 'fun-mem-007',
    category: 'fun-entertainment',
    subject: 'Memory Challenge',
    topic: 'Spot Missing',
    visualType: 'memory',
    memorySequence: ['MERCURY', 'VENUS', 'MARS', 'JUPITER'],
    question: 'Memory Flash Challenge: Which rocky planet was SKIPPED between Venus and Mars in the flashed planetary sequence?',
    options: ['Earth', 'Saturn', 'Uranus', 'Neptune'],
    correctAnswer: 0,
    explanation: 'Earth sits 3rd from the Sun directly between Venus and Mars.',
    difficulty: 'Easy'
  },

  // 10. Word Games (6)
  {
    id: 'fun-wrd-001',
    category: 'fun-entertainment',
    subject: 'Word Games',
    topic: 'Palindromes',
    question: 'Which geographical place-name is a PALINDROME (reads identically forwards and backwards)?',
    options: ['KERALA', 'MALAYALAM', 'KONKAN', 'MUMBAI'],
    correctAnswer: 1,
    explanation: 'M-A-L-A-Y-A-L-A-M spells the exact same language name both forward and backward!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-wrd-002',
    category: 'fun-entertainment',
    subject: 'Word Games',
    topic: 'Anagrams',
    question: 'Rearrange all letters of the word "LISTEN" to form another meaningful word describing what good explorers stay:',
    options: ['TINSEL / SILENT', 'LISTENED', 'SILVER', 'SIMPLE'],
    correctAnswer: 0,
    explanation: 'LISTEN, SILENT, and TINSEL share the exact six letters E-I-L-N-S-T.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-wrd-003',
    category: 'fun-entertainment',
    subject: 'Word Games',
    topic: 'Word Scramble',
    question: 'Unscramble the adventure letters "E - Z - P - I - L - I - N" to find a classic park aerial ride:',
    options: ['ZIPPER', 'ZIPLINE', 'AIRPLANE', 'ZENITH'],
    correctAnswer: 1,
    explanation: 'Z-I-P-L-I-N-E uses all seven letters!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-wrd-004',
    category: 'fun-entertainment',
    subject: 'Word Games',
    topic: 'Pangrams',
    question: 'What is a sentence like "The quick brown fox jumps over the lazy dog" called because it contains every single letter A–Z?',
    options: ['Anagram', 'Pangram', 'Oxymoron', 'Homophone'],
    correctAnswer: 1,
    explanation: 'Pangrams test keyboards and display fonts by including all 26 English letters.',
    difficulty: 'Medium'
  },
  {
    id: 'fun-wrd-005',
    category: 'fun-entertainment',
    subject: 'Word Games',
    topic: 'Portmanteau',
    question: 'Which everyday travel word is a portmanteau blending "Motor" + "Hotel"?',
    options: ['Hostel', 'Motel', 'Resort', 'Chalet'],
    correctAnswer: 1,
    explanation: 'Motels began as roadside motor hotels welcoming road-trip motorists.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-wrd-006',
    category: 'fun-entertainment',
    subject: 'Word Games',
    topic: 'Vowel Count',
    question: 'Which common English word contains all five vowels A-E-I-O-U in strict alphabetical order?',
    options: ['EQUATION', 'FACETIOUS', 'AUDIO', 'EDUCATION'],
    correctAnswer: 1,
    explanation: 'Look at f-A-c-E-t-I-O-U-s: A, E, I, O, U appear once each in exact alphabetical order!',
    difficulty: 'Hard'
  },

  // 11. Number Puzzles (6)
  {
    id: 'fun-num-001',
    category: 'fun-entertainment',
    subject: 'Number Puzzles',
    topic: 'Fibonacci Sequence',
    question: 'What comes next in the famous Fibonacci sequence: 1, 1, 2, 3, 5, 8, 13, 21, ?',
    options: ['29', '32', '34', '36'],
    correctAnswer: 2,
    explanation: 'Each term equals the sum of the two previous numbers: 13 + 21 = 34.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-num-002',
    category: 'fun-entertainment',
    subject: 'Number Puzzles',
    topic: 'Digital Sum',
    question: 'How many total times does the digit "9" appear when writing out all whole integers from 1 to 100?',
    options: ['10 times', '19 times', '20 times', '21 times'],
    correctAnswer: 2,
    explanation: 'Ten times in the ones place (9, 19... 99) plus ten times in the tens place (90, 91... 99) = 20 digits of "9"!',
    difficulty: 'Hard'
  },
  {
    id: 'fun-num-003',
    category: 'fun-entertainment',
    subject: 'Number Puzzles',
    topic: 'Pattern Grids',
    question: 'If 4 ⊕ 3 = 19, and 5 ⊕ 4 = 29, following the same rule (a × b + a + b), what does 6 ⊕ 5 equal?',
    options: ['35', '41', '45', '39'],
    correctAnswer: 1,
    explanation: '6 × 5 + 6 + 5 = 30 + 11 = 41!',
    difficulty: 'Medium'
  },
  {
    id: 'fun-num-004',
    category: 'fun-entertainment',
    subject: 'Number Puzzles',
    topic: 'Quick Multiplication',
    question: 'What is the product of all whole numbers from 0 through 999 multiplied together: 0 × 1 × 2 × ... × 999?',
    options: ['999,000', '9,999', '0', '1'],
    correctAnswer: 2,
    explanation: 'Multiplying anything by 0 immediately turns the entire product into 0!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-num-005',
    category: 'fun-entertainment',
    subject: 'Number Puzzles',
    topic: 'Square Logic',
    question: 'Find the missing square number in the sequence: 1, 4, 9, 16, ?, 36, 49.',
    options: ['20', '24', '25', '28'],
    correctAnswer: 2,
    explanation: 'Squares of 1, 2, 3, 4, 5, 6, 7 give 5² = 25.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-num-006',
    category: 'fun-entertainment',
    subject: 'Number Puzzles',
    topic: 'Roman Numerals',
    question: 'What number does the Roman Numeral expression "XLIV" represent?',
    options: ['64', '44', '46', '54'],
    correctAnswer: 1,
    explanation: 'XL = 50 − 10 = 40, and IV = 5 − 1 = 4, giving 44.',
    difficulty: 'Medium'
  },

  // 12. Emoji Quiz (6 — rendered as crisp visual cards!)
  {
    id: 'fun-emo-001',
    category: 'fun-entertainment',
    subject: 'Emoji Quiz',
    topic: 'Adventure Clues',
    visualType: 'emoji',
    visualKey: '🧗 + 🪨 + 🪢',
    question: 'Decode the emoji clue card shown above to name the outdoor sport:',
    options: ['Ice Hockey', 'Rock Climbing', 'Bowling', 'Surfing'],
    correctAnswer: 1,
    explanation: 'Climber + Rock + Rope spells out Rock Climbing!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-emo-002',
    category: 'fun-entertainment',
    subject: 'Emoji Quiz',
    topic: 'Famous Monuments',
    visualType: 'emoji',
    visualKey: '🗼 + 🥐 + 🎨',
    question: 'Which famous European capital city do these three iconic emojis represent?',
    options: ['Rome', 'Paris', 'London', 'Berlin'],
    correctAnswer: 1,
    explanation: 'Eiffel Tower + Croissant + Louvre Art points directly to Paris, France!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-emo-003',
    category: 'fun-entertainment',
    subject: 'Emoji Quiz',
    topic: 'Movie Clue',
    visualType: 'emoji',
    visualKey: '🦁 + 👑 + 🌅',
    question: 'Decode this emoji combo to name the classic animated film:',
    options: ['Jungle Book', 'The Lion King', 'Madagascar', 'Finding Nemo'],
    correctAnswer: 1,
    explanation: 'Lion + Crown + African Sunrise represents "The Lion King"!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-emo-004',
    category: 'fun-entertainment',
    subject: 'Emoji Quiz',
    topic: 'Space Clue',
    visualType: 'emoji',
    visualKey: '🚀 + 🌙 + 🇮🇳',
    question: 'Which proud 2023 scientific milestone does this emoji trio represent?',
    options: ['Apollo 11', 'Chandrayaan-3 Moon Landing', 'Sputnik 1', 'Mars Express'],
    correctAnswer: 1,
    explanation: 'Rocket + Moon + India flag celebrates ISRO’s Chandrayaan-3 lunar touchdown!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-emo-005',
    category: 'fun-entertainment',
    subject: 'Emoji Quiz',
    topic: 'Agro Food Clue',
    visualType: 'emoji',
    visualKey: '🥭 + 🌊 + 🏖️',
    question: 'Which Maharashtra coastal fruit & tourism belt does Mango + Ocean Waves + Beach evoke?',
    options: ['Shimla Apple Hills', 'Konkan / Devgad Alphonso Coast', 'Thar Sand Dunes', 'Ladakh Monasteries'],
    correctAnswer: 1,
    explanation: 'Devgad & Ratnagiri on the Konkan coast pair golden Alphonso mangoes with pristine beaches and sea ziplines!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-emo-006',
    category: 'fun-entertainment',
    subject: 'Emoji Quiz',
    topic: 'Phrase Puzzle',
    visualType: 'emoji',
    visualKey: '🧠 + ⚡ + 💡',
    question: 'Combine these three emojis to name the creative group activity:',
    options: ['Sleepwalking', 'Brainstorming', 'Daydreaming', 'Weightlifting'],
    correctAnswer: 1,
    explanation: 'Brain + Lightning Storm + Lightbulb Idea = Brainstorming!',
    difficulty: 'Easy'
  },

  // 13. Spot the Difference (6 — interactive side-by-side SVG cards!)
  {
    id: 'fun-dif-001',
    category: 'fun-entertainment',
    subject: 'Spot the Difference',
    topic: 'Camp Scene',
    visualType: 'spot-diff',
    visualKey: 'camp-scene',
    question: 'Compare Scene A (Left) and Scene B (Right) carefully! What crucial element CHANGED in Scene B?',
    options: [
      'A star disappeared from the night sky',
      'The campfire vanished and a bright crescent moon switched side / tent flag changed colour',
      'Two mountains grew taller',
      'All trees vanished'
    ],
    correctAnswer: 1,
    explanation: 'Careful visual inspection reveals the golden tent pennant switched to blue and the crackling campfire flames disappeared in Scene B!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-dif-002',
    category: 'fun-entertainment',
    subject: 'Spot the Difference',
    topic: 'Zipline Tower',
    visualType: 'spot-diff',
    visualKey: 'zipline-scene',
    question: 'Inspect Left Scene A vs Right Scene B carefully! Spot the exact safety & scenery difference in Scene B:',
    options: [
      'The steel zipline cable snapped',
      'The rider is missing their orange helmet and one soaring bird disappeared in Scene B',
      'The landing platform vanished',
      'Three extra towers appeared'
    ],
    correctAnswer: 1,
    explanation: 'In Scene B, the helmet is missing (never skip PPE!) and the second bird in the upper sky disappeared.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-dif-003',
    category: 'fun-entertainment',
    subject: 'Spot the Difference',
    topic: 'Farm Tractor',
    visualType: 'spot-diff',
    visualKey: 'farm-scene',
    question: 'Examine both Agro-Farm illustrations side-by-side. What changed between Picture A and Picture B?',
    options: [
      'The barn roof changed shape',
      'An extra cloud floated over the silo and two ripe oranges vanished from the orchard tree',
      'The tractor wheels turned square',
      'The sun disappeared completely'
    ],
    correctAnswer: 1,
    explanation: 'Scene B loses two golden oranges on the orchard tree and reveals an extra puffy cloud above the barn!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-dif-004',
    category: 'fun-entertainment',
    subject: 'Spot the Difference',
    topic: 'Climbing Wall',
    visualType: 'spot-diff',
    visualKey: 'wall-scene',
    question: 'Compare Climbing Wall A vs Climbing Wall B carefully. Which difference do sharp eyes catch?',
    options: [
      'The crash pad melted',
      'One purple climbing hold swapped to green and the victory bell at the top disappeared',
      'The wall doubled in width',
      'Ten ropes vanished'
    ],
    correctAnswer: 1,
    explanation: 'Looking closely at the climbing route reveals a purple hold became green and the summit bell is absent in Wall B!',
    difficulty: 'Medium'
  },
  {
    id: 'fun-dif-005',
    category: 'fun-entertainment',
    subject: 'Spot the Difference',
    topic: 'Resort Poolside',
    visualType: 'spot-diff',
    visualKey: 'resort-scene',
    question: 'Inspect Resort Deck A vs Resort Deck B. What changed beside the swimming pool in Deck B?',
    options: [
      'The entire pool dried up',
      'The striped beach umbrella flipped colours and a coconut palm tree moved / lost coconuts',
      'All chairs turned red',
      'Mountains turned upside down'
    ],
    correctAnswer: 1,
    explanation: 'Scene B shows the beach umbrella stripes recoloured blue-grey and missing coconuts beneath the palm fronds.',
    difficulty: 'Medium'
  },
  {
    id: 'fun-dif-006',
    category: 'fun-entertainment',
    subject: 'Spot the Difference',
    topic: 'Clock Face',
    visualType: 'spot-diff',
    visualKey: 'clock-scene',
    question: 'Look closely at Clock Tower A vs Clock Tower B. What tiny detail differs in Tower B?',
    options: [
      'Numbers disappeared completely',
      'The minute hand shifted from 12 to 3 AND the weathervane arrow reversed direction',
      'The clock tower turned circular',
      'Two clocks appeared'
    ],
    correctAnswer: 1,
    explanation: 'Tower A reads 3:00 with a right-pointing vane, while Tower B reads 3:15 with the arrow pointing left!',
    difficulty: 'Medium'
  },

  // 14. Personality Trivia (6)
  {
    id: 'fun-ptr-001',
    category: 'fun-entertainment',
    subject: 'Personality Trivia',
    topic: 'Leadership Quotes',
    question: '"Arise, awake, and stop not until the goal is reached!" was popularized globally by which inspiring Indian philosopher?',
    options: ['Rabindranath Tagore', 'Swami Vivekananda', 'Sri Aurobindo', 'Chanakya'],
    correctAnswer: 1,
    explanation: 'Swami Vivekananda echoed this Katha Upanishad verse to ignite youth confidence and purpose.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-ptr-002',
    category: 'fun-entertainment',
    subject: 'Personality Trivia',
    topic: 'Explorer Spirit',
    question: '"It is not the mountain we conquer, but ourselves," wrote which legendary mountaineer who summited Everest in 1953 alongside Tenzing Norgay?',
    options: ['Reinhold Messner', 'Sir Edmund Hillary', 'Mallory', 'Roald Amundsen'],
    correctAnswer: 1,
    explanation: 'Sir Edmund Hillary and Sherpa Tenzing Norgay reached the summit of Mount Everest on 29 May 1953.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-ptr-003',
    category: 'fun-entertainment',
    subject: 'Personality Trivia',
    topic: 'Science Curiosity',
    question: 'Which physicist famously remarked, "Imagination is more important than knowledge. Knowledge is limited. Imagination encircles the world"?',
    options: ['Isaac Newton', 'Albert Einstein', 'Richard Feynman', 'Galileo Galilei'],
    correctAnswer: 1,
    explanation: 'Albert Einstein used thought experiments ("Gedankenexperiment") like riding beside a light beam to unlock relativity.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-ptr-004',
    category: 'fun-entertainment',
    subject: 'Personality Trivia',
    topic: 'Teamwork Philosophy',
    question: 'Which iconic Indian cricketer famously stayed calm under extreme final-over tension, earning the nickname "Captain Cool"?',
    options: ['Sourav Ganguly', 'MS Dhoni', 'Rahul Dravid', 'Kapil Dev'],
    correctAnswer: 1,
    explanation: 'Mahendra Singh Dhoni captained India to all three major ICC white-ball trophies (2007 T20 WC, 2011 ODI WC, 2013 Champions Trophy).',
    difficulty: 'Easy'
  },
  {
    id: 'fun-ptr-005',
    category: 'fun-entertainment',
    subject: 'Personality Trivia',
    topic: 'Resilience',
    question: 'Which Indian amputee mountaineer climbed Mount Everest in 2013 with a prosthetic leg, becoming the first female amputee to conquer it?',
    options: ['Bachendri Pal', 'Arunima Sinha', 'Premlata Agarwal', 'Malavath Purna'],
    correctAnswer: 1,
    explanation: 'Former national volleyball player Arunima Sinha went on to scale the highest peaks on six continents!',
    difficulty: 'Medium'
  },
  {
    id: 'fun-ptr-006',
    category: 'fun-entertainment',
    subject: 'Personality Trivia',
    topic: 'Literature & Wisdom',
    question: 'Who became the first non-European writer to win the Nobel Prize in Literature in 1913 for "Gitanjali"?',
    options: ['Premchand', 'Rabindranath Tagore', 'R. K. Narayan', 'Sarojini Naidu'],
    correctAnswer: 1,
    explanation: 'Gurudev Rabindranath Tagore founded Visva-Bharati University at Santiniketan and authored India’s and Bangladesh’s national anthems.',
    difficulty: 'Easy'
  },

  // 15. Cricket Quiz (5)
  {
    id: 'fun-cri-001',
    category: 'fun-entertainment',
    subject: 'Cricket Quiz',
    topic: 'World Cup History',
    question: 'In which year did India win its first Men’s Cricket World Cup at Lord’s under Kapil Dev?',
    options: ['1979', '1983', '1987', '2003'],
    correctAnswer: 1,
    explanation: 'On 25 June 1983, Kapil Dev’s underdog squad stunned two-time champion West Indies by 43 runs.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-cri-002',
    category: 'fun-entertainment',
    subject: 'Cricket Quiz',
    topic: 'Centuries Record',
    question: 'Who remains the only cricketer in international history to score 100 international centuries (51 Test + 49 ODI)?',
    options: ['Virat Kohli', 'Ricky Ponting', 'Sachin Tendulkar', 'Brian Lara'],
    correctAnswer: 2,
    explanation: 'Master Blaster Sachin Tendulkar reached his 100th international hundred in March 2012.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-cri-003',
    category: 'fun-entertainment',
    subject: 'Cricket Quiz',
    topic: 'T20 Champions',
    question: 'Which country won BOTH the inaugural 2007 ICC Men’s T20 World Cup and the thrilling 2024 edition in Barbados?',
    options: ['Australia', 'England', 'India', 'West Indies'],
    correctAnswer: 2,
    explanation: 'India lifted the 2007 trophy under MS Dhoni and went undefeated in 2024 under Rohit Sharma!',
    difficulty: 'Easy'
  },
  {
    id: 'fun-cri-004',
    category: 'fun-entertainment',
    subject: 'Cricket Quiz',
    topic: 'Pitch Dimensions',
    question: 'What is the official standardized length of a cricket pitch from bowling crease to bowling crease (stump to stump)?',
    options: ['18 yards', '20 yards', '22 yards', '24 yards'],
    correctAnswer: 2,
    explanation: 'Known historically as "22 yards of glory" (20.12 metres), unchanged since cricket’s earliest Laws.',
    difficulty: 'Medium'
  },
  {
    id: 'fun-cri-005',
    category: 'fun-entertainment',
    subject: 'Cricket Quiz',
    topic: 'Highest ODI Knock',
    question: 'What is the highest individual score ever struck in Men’s ODI cricket, achieved by Rohit Sharma at Eden Gardens in 2014?',
    options: ['219', '237*', '264', '275'],
    correctAnswer: 2,
    explanation: 'Rohit Sharma blistered 264 off 173 deliveries against Sri Lanka, including 33 fours and 9 sixes!',
    difficulty: 'Easy'
  },

  // 16. Football Quiz (5)
  {
    id: 'fun-ftb-001',
    category: 'fun-entertainment',
    subject: 'Football Quiz',
    topic: 'FIFA Champions',
    question: 'Which South American football powerhouse holds the all-time record of FIVE FIFA Men’s World Cup titles?',
    options: ['Germany', 'Argentina', 'Brazil', 'Italy'],
    correctAnswer: 2,
    explanation: 'Pelé, Ronaldo, and Brazil captured the World Cup in 1958, 1962, 1970, 1994, and 2002.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-ftb-002',
    category: 'fun-entertainment',
    subject: 'Football Quiz',
    topic: 'Indian Icon',
    question: 'Who is India’s all-time leading men’s international goal scorer with 94 goals, admired as "Captain Fantastic"?',
    options: ['Bhaichung Bhutia', 'Sunil Chhetri', 'I. M. Vijayan', 'Gurpreet Singh Sandhu'],
    correctAnswer: 1,
    explanation: 'Sunil Chhetri represented India with distinction for 19 years before hanging up his international boots in 2024.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-ftb-003',
    category: 'fun-entertainment',
    subject: 'Football Quiz',
    topic: 'Qatar 2022 Final',
    question: 'Which nation won the dramatic 2022 FIFA World Cup final on penalties after a classic 3–3 battle against France?',
    options: ['Brazil', 'Argentina', 'Croatia', 'Spain'],
    correctAnswer: 1,
    explanation: 'Lionel Messi scored twice in the final as Argentina claimed its third World Cup star in Lusail.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-ftb-004',
    category: 'fun-entertainment',
    subject: 'Football Quiz',
    topic: 'Match Rules',
    question: 'How long is a standard regulation football match before injury time or knockout extra time?',
    options: ['60 minutes', '80 minutes', '90 minutes (two 45-minute halves)', '100 minutes'],
    correctAnswer: 2,
    explanation: 'Matches consist of two 45-minute halves separated by a 15-minute half-time interval.',
    difficulty: 'Easy'
  },
  {
    id: 'fun-ftb-005',
    category: 'fun-entertainment',
    subject: 'Football Quiz',
    topic: 'Awards',
    question: 'What is the name of the golden trophy presented annually by France Football to the world’s top footballer?',
    options: ['Golden Boot', 'Ballon d’Or', 'Puskás Cup', 'Laureus Ring'],
    correctAnswer: 1,
    explanation: 'Ballon d’Or ("Golden Ball") has honoured legendary male and female players since 1956.',
    difficulty: 'Easy'
  }
];

module.exports = FUN_ENTERTAINMENT_QUESTIONS;
