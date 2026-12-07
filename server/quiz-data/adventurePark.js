// Adventure Park Arena — 100 Unique Verified Questions across 14 Subtopics
// Note: Safety questions promote general visitor awareness and never replace certified operator briefings.

const ADVENTURE_PARK_QUESTIONS = [
  // 1. Adventure Sports (8)
  {
    id: 'adv-asp-001',
    category: 'adventure-park',
    subject: 'Adventure Sports',
    topic: 'High Rope Activities',
    imageUrl: '/images/activities/giant-swing.jpeg',
    question: 'Look at the dual-tower aerial swing attraction in the photo. What physics energy conversion creates the thrilling swoop once the rider is released?',
    options: [
      'Chemical fuel combustion',
      'Gravitational potential energy converting rapidly into kinetic energy',
      'Hydraulic steam compression',
      'Magnetic levitation'
    ],
    correctAnswer: 1,
    explanation: 'Winched up to peak height, the rider gains gravitational potential energy which swings into high-speed kinetic motion upon release.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-asp-002',
    category: 'adventure-park',
    subject: 'Adventure Sports',
    topic: 'Aerial Cycling',
    imageUrl: '/images/activities/sky_cycle_square.jpeg',
    question: 'Look at the suspended bicycle track pictured above. How is a Sky Cycle kept balanced and secure while pedalling across high cables?',
    options: [
      'Tightrope acrobatic balance alone',
      'Counterweighted guide rollers on twin cables plus dual overhead safety lanyards clipped to the rider harness',
      'Invisible glass planks',
      'Training wheels on wooden beams'
    ],
    correctAnswer: 1,
    explanation: 'The bike frame rides on tensioned upper and lower cables with a counterweight, while the rider stays clipped into an independent lifeline.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-asp-003',
    category: 'adventure-park',
    subject: 'Adventure Sports',
    topic: '360 Cycling',
    imageUrl: '/images/activities/360_square.jpeg',
    question: 'In a 360-Degree Cycle ride shown in the image, what physical force helps keep a rider rotating smoothly through the inverted top of the loop?',
    options: [
      'Centripetal / centrifugal momentum combined with a locked full-body harness',
      'Electric jet thrusters',
      'Velcro shoes',
      'Wind gusts'
    ],
    correctAnswer: 0,
    explanation: 'Pedalling builds rotational momentum while a rigid shoulder-and-lap harness keeps the cyclist safely secured upside down.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-asp-004',
    category: 'adventure-park',
    subject: 'Adventure Sports',
    topic: 'Gyroscope',
    imageUrl: '/images/activities/gyro_square.jpeg',
    question: 'Originally inspired by astronaut spatial-orientation trainers, how many axes of rotation do nested Human Gyroscope rings allow?',
    options: ['1 vertical bounce axis', '3 independent axes (360° pitch, roll, and yaw)', 'Sideways linear sliding only', 'Forward walking only'],
    correctAnswer: 1,
    explanation: 'Concentric gimballed steel rings spin across three axes, creating a thrilling weightless sensation.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-asp-005',
    category: 'adventure-park',
    subject: 'Adventure Sports',
    topic: 'Bungee & Ejector',
    imageUrl: '/images/activities/ejector_square.jpeg',
    question: 'Unlike downward bungee jumping from a bridge, how does a Reverse Bungee / Bungee Ejector launch a seated rider?',
    options: [
      'Dropping them into a pool',
      'Stretching twin elastic bungee cords tight and releasing a ground latch to catapult skyward',
      'Using firework rockets',
      'Blowing air beneath a trampoline'
    ],
    correctAnswer: 1,
    explanation: 'Stored elastic energy in tensioned bungee cords rockets the harnessed capsule straight upward in seconds.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-asp-006',
    category: 'adventure-park',
    subject: 'Adventure Sports',
    topic: 'Target Sports',
    imageUrl: '/images/activities/archery.jpeg',
    question: 'In park Archery sessions shown above, which safety rule applies universally to every archer on the shooting line?',
    options: [
      'Shoot while someone collects arrows downrange',
      'Only nock and loose arrows when the range marshal signals clear and nobody is ahead of the firing line',
      'Aim arrows straight up into the sky',
      'Use metal darts in a bow'
    ],
    correctAnswer: 1,
    explanation: 'Strict whistle signals ensure zero people are downrange whenever bows are drawn or arrows collected.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-asp-007',
    category: 'adventure-park',
    subject: 'Adventure Sports',
    topic: 'Trampoline Parks',
    imageUrl: '/images/activities/trampoline.jpeg',
    question: 'Why do commercial Trampoline Parks allow only one jumper per jumping mat square at a time?',
    options: [
      'To save electricity',
      'To prevent double-bounce catapult injuries and mid-air collisions between jumpers of different weights',
      'Because mats hold only 20 kg',
      'To make queues longer'
    ],
    correctAnswer: 1,
    explanation: 'Double-bouncing multiplies rebound energy unpredictably, causing over 70% of shared-mat ankle/knee injuries.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-asp-008',
    category: 'adventure-park',
    subject: 'Adventure Sports',
    topic: 'Rodeo Simulation',
    imageUrl: '/images/activities/bull_ride.jpeg',
    question: 'What crucial ground feature surrounds a Mechanical Bull Ride to protect riders when they get bucked off?',
    options: [
      'Concrete pavers',
      'A thick inflated cushioned air-bed ring around the entire spin radius',
      'Wooden benches',
      'Gravel stones'
    ],
    correctAnswer: 1,
    explanation: 'Wide multi-chamber inflatable safety mats cushion every fall smoothly from the rotating bull platform.',
    difficulty: 'Easy'
  },

  // 2. Zipline Knowledge (8)
  {
    id: 'adv-zip-001',
    category: 'adventure-park',
    subject: 'Zipline Knowledge',
    topic: 'Mechanics',
    imageUrl: '/images/activities/zipline_square.jpeg',
    question: 'What causes a rider suspended on a commercial Zipline cable to glide smoothly from the launch deck to the arrival platform?',
    options: [
      'An electric motor inside the helmet',
      'Gravity pulling a low-friction ball-bearing trolley down a carefully calculated cable slope',
      'Water pressure inside the cable',
      'Manual pushing all the way across'
    ],
    correctAnswer: 1,
    explanation: 'Engineers calculate precise cable tension and sag slope (typically 4–8% grade) for smooth, thrilling speed.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-zip-002',
    category: 'adventure-park',
    subject: 'Zipline Knowledge',
    topic: 'Trolley Design',
    question: 'Why do modern high-speed zipline trolleys feature dual sealed steel sheaves (wheels) along the wire rope?',
    options: [
      'For musical vibration',
      'To distribute load smoothly, reduce rolling friction, and keep the trolley stable without tipping',
      'To cut the wire rope',
      'Only for decorative shine'
    ],
    correctAnswer: 1,
    explanation: 'Tandem sheaves balance the rider’s weight evenly and maintain straight alignment along the galvanized cable.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-zip-003',
    category: 'adventure-park',
    subject: 'Zipline Knowledge',
    topic: 'Braking Technology',
    question: 'How does an Eddy-Current Magnetic Zipline Brake decelerate arriving riders reliably without touching friction pads?',
    options: [
      'By spraying soap',
      'As strong magnets pass an aluminium brake bar, induced eddy currents create smooth opposing magnetic drag proportional to speed',
      'By cutting the harness lanyard',
      'By reversing gravity'
    ],
    correctAnswer: 1,
    explanation: 'Magnetic eddy-current brakes automatically apply stronger resistance to heavier/faster riders and zero resistance once stopped.',
    difficulty: 'Hard'
  },
  {
    id: 'adv-zip-004',
    category: 'adventure-park',
    subject: 'Zipline Knowledge',
    topic: 'Wire Rope Selection',
    question: 'Which wire rope type is favoured for high-throughput ziplines because its outer smooth surface minimizes sheave vibration and wear?',
    options: [
      'Cotton twine',
      'Swaged or compacted galvanized steel wire rope (commonly 12 mm–14 mm diameter)',
      'Garden hose',
      'Thin copper bell wire'
    ],
    correctAnswer: 1,
    explanation: 'Compacted galvanized steel cables offer high breaking strength (~100+ kN) and smooth trolley travel.',
    difficulty: 'Hard'
  },
  {
    id: 'adv-zip-005',
    category: 'adventure-park',
    subject: 'Zipline Knowledge',
    topic: 'Riding Posture',
    question: 'While flying on a standard seated-harness zipline, where should the rider keep their hands and legs during arrival?',
    options: [
      'Grab the live wire rope ahead of the pulley',
      'Hold the designated lanyard handle/loops and lift knees slightly forward as instructed for arrival',
      'Stand straight down trying to scrape the wooden platform',
      'Wave arms into spinning sheaves'
    ],
    correctAnswer: 1,
    explanation: 'Never touch the moving cable above the pulley; holding designated hand grips keeps fingers safe from pinch points.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-zip-006',
    category: 'adventure-park',
    subject: 'Zipline Knowledge',
    topic: 'Sea & Canyon Lines',
    question: 'India’s thrilling coastal ziplines in places like Devgad (Sindhudurg) must inspect steel hardware even more frequently due to:',
    options: [
      'High-altitude snow',
      'Salty coastal sea spray accelerating metal corrosion unless stainless or marine-grade coatings are maintained',
      'Freshwater algae',
      'Lack of sunlight'
    ],
    correctAnswer: 1,
    explanation: 'Salt mist demands marine-grade galvanizing/stainless fittings and strict daily corrosion inspections.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-zip-007',
    category: 'adventure-park',
    subject: 'Zipline Knowledge',
    topic: 'Redundant Attachment',
    question: 'Why are riders typically clipped onto a zipline trolley using BOTH a primary load lanyard AND a secondary backup tether?',
    options: [
      'To carry extra groceries',
      'So if one connector ever fails or wears, the backup tether safely supports the rider',
      'To spin the rider upside down',
      'Only for children under 3'
    ],
    correctAnswer: 1,
    explanation: 'Redundancy is a golden rule of aerial engineering: two independent load paths protect every life-safety connection.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-zip-008',
    category: 'adventure-park',
    subject: 'Zipline Knowledge',
    topic: 'Weight Limits',
    question: 'Why do zipline operators strictly enforce both a MINIMUM and a MAXIMUM rider weight limit?',
    options: [
      'Purely for ticketing queues',
      'Too-light riders may stall before reaching the landing deck, while overweight riders stress braking zones',
      'Because harnesses shrink overnight',
      'Only tall people can zipline'
    ],
    correctAnswer: 1,
    explanation: 'Physics governs arrival velocity: wind resistance can stall very light riders mid-cable, while heavy loads raise impact kinetic energy.',
    difficulty: 'Medium'
  },

  // 3. Wall Climbing (7)
  {
    id: 'adv-wcl-001',
    category: 'adventure-park',
    subject: 'Wall Climbing',
    topic: 'Climbing Basics',
    imageUrl: '/images/activities/wall-climbing.jpeg',
    question: 'On an artificial outdoor Climbing Wall like the one pictured above, what are the bolted textured shapes gripped by hands and feet called?',
    options: ['Crampons', 'Climbing Holds (Jugs, Crimps, Slopers)', 'Pitons', 'Bollards'],
    correctAnswer: 1,
    explanation: 'Resin/polyurethane Climbing Holds mimic natural rock edges and come in routes coded by colour.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-wcl-002',
    category: 'adventure-park',
    subject: 'Wall Climbing',
    topic: 'Belay Systems',
    question: 'How does an Auto-Belay unit mounted at the top of a climbing wall work when a climber lets go at the top?',
    options: [
      'It drops them at freefall speed',
      'Magnetic eddy-current or centrifugal brakes automatically take up slack and lower the climber gently at a steady pace',
      'It reels them faster upward',
      'It detaches the rope'
    ],
    correctAnswer: 1,
    explanation: 'Auto-belays retract webbing slack during climbing and smoothly control descent speed automatically.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-wcl-003',
    category: 'adventure-park',
    subject: 'Wall Climbing',
    topic: 'Technique',
    question: 'Which efficient movement rule helps beginners avoid burning out their arm muscles too quickly on a climbing wall?',
    options: [
      'Pull up strictly with bent biceps',
      'Climb with straight arms where possible and push upward strongly using legs on footholds',
      'Close eyes while reaching',
      'Skip every second foothold'
    ],
    correctAnswer: 1,
    explanation: 'Leg muscles are far stronger than forearms; keeping arms straight conserves grip strength.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-wcl-004',
    category: 'adventure-park',
    subject: 'Wall Climbing',
    topic: 'Bouldering',
    question: 'How does "Bouldering" differ from Top-Rope Wall Climbing?',
    options: [
      'Bouldering is done underwater',
      'Bouldering involves shorter walls (<4.5 m) climbed WITHOUT ropes over thick padded crash mats',
      'Bouldering requires ladders',
      'Bouldering uses ice picks only'
    ],
    correctAnswer: 1,
    explanation: 'Bouldering focuses on short, dynamic puzzle routes above thick shock-absorbing crash pads.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-wcl-005',
    category: 'adventure-park',
    subject: 'Wall Climbing',
    topic: 'Grip Gear',
    question: 'Why do sport climbers dip their hands into white Magnesium Carbonate chalk before tackling a climbing route?',
    options: [
      'To paint the holds white',
      'To absorb palm sweat and boost dry friction on climbing holds',
      'To soften fingernails',
      'To lubricate carabiners'
    ],
    correctAnswer: 1,
    explanation: 'Chalk dries perspiration rapidly so fingertips keep reliable traction on smooth resin holds.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-wcl-006',
    category: 'adventure-park',
    subject: 'Wall Climbing',
    topic: 'Hold Types',
    question: 'In climbing terminology, what is a large, comfortable, deep handhold that almost anyone can easily grip?',
    options: ['Crimp', 'Jug', 'Sloper', 'Pinch'],
    correctAnswer: 1,
    explanation: 'A "Jug" is a generous positive hold you can wrap all fingers securely inside—like holding a pitcher jug handle.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-wcl-007',
    category: 'adventure-park',
    subject: 'Wall Climbing',
    topic: 'Olympic Recognition',
    question: 'In which year did Sport Climbing (Speed, Boulder & Lead) make its Olympic Games debut?',
    options: ['2008 Beijing', '2016 Rio', '2020 Tokyo (held 2021)', '1996 Atlanta'],
    correctAnswer: 2,
    explanation: 'Sport Climbing debuted at Tokyo 2020 and expanded to two medal events at Paris 2024.',
    difficulty: 'Medium'
  },

  // 4. Rope Courses (7)
  {
    id: 'adv-rpc-001',
    category: 'adventure-park',
    subject: 'Rope Courses',
    topic: 'Course Levels',
    imageUrl: '/images/activities/rope_course_square.jpeg',
    question: 'What is the main structural difference between a Low Rope Course and a High Rope Course?',
    options: [
      'Low courses are strictly underwater',
      'Low courses sit near ground level with human spotters/mats for team building, while High courses rise 4–15+ m requiring harnesses & belay lifelines',
      'High courses have no ropes',
      'Low courses use electricity'
    ],
    correctAnswer: 1,
    explanation: 'Low challenge elements emphasize group spotting close to the ground; high elements test individual courage at height with full PPE.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-rpc-002',
    category: 'adventure-park',
    subject: 'Rope Courses',
    topic: 'Continuous Belay',
    question: 'Why do modern adventure parks favour Continuous Belay Tracks over twin-lanyard clip-unclip hooks on busy high rope courses?',
    options: [
      'They look shinier',
      'A locked C-shuttle glides past bracket joints without the participant EVER needing to unclip or risking disconnecting both hooks',
      'They eliminate harnesses completely',
      'They work only indoors'
    ],
    correctAnswer: 1,
    explanation: 'Continuous belay systems remove user human error—guests stay permanently linked from entry tower to exit.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-rpc-003',
    category: 'adventure-park',
    subject: 'Rope Courses',
    topic: 'Bridge Elements',
    imageUrl: '/images/activities/suspension_bridge.jpg',
    question: 'On a High Rope Course, what makes a "Burma Bridge" challenging even though it looks simple?',
    options: [
      'It is heated to 60°C',
      'You walk along a single flexible steel foot cable while balancing between swaying twin hand cables',
      'It has smooth escalator steps',
      'It moves sideways on rails'
    ],
    correctAnswer: 1,
    explanation: 'As one foot steps forward, the wire vibrates side-to-side, demanding core balance and deliberate foot placement.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-rpc-004',
    category: 'adventure-park',
    subject: 'Rope Courses',
    topic: 'Vertical Obstacles',
    imageUrl: '/images/activities/tyre-wall.jpeg',
    question: 'In a Hanging Tyre Bridge or Tyre Wall obstacle, why are industrial rubber tyres drilled at the bottom edge?',
    options: [
      'To whistle in wind',
      'To drain rainwater immediately so stagnant water does not collect or breed mosquitoes',
      'To weigh less in space',
      'For tying shoe laces'
    ],
    correctAnswer: 1,
    explanation: 'Drain holes keep outdoor tyre obstacles dry, lightweight, slip-resistant, and mosquito-free.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-rpc-005',
    category: 'adventure-park',
    subject: 'Rope Courses',
    topic: 'Cargo Net Challenges',
    imageUrl: '/images/activities/net-climbing.jpeg',
    question: 'When climbing a tall suspended Cargo Net pictured above, what is the safest climbing habit?',
    options: [
      'Climb directly on top of another person’s hands',
      'Maintain three points of contact (two feet/one hand or two hands/one foot) while one person climbs each lane at a time',
      'Slide down head-first',
      'Cut knots with keys'
    ],
    correctAnswer: 1,
    explanation: 'Maintaining three points of contact stabilizes shifting rope grids and prevents stepping on teammates’ fingers.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-rpc-006',
    category: 'adventure-park',
    subject: 'Rope Courses',
    topic: 'Platform Etiquette',
    question: 'How many participants are normally allowed onto an elevated tree/pole Rope Course platform simultaneously unless a guide permits more?',
    options: ['As many as 20 people packed tightly', 'Usually 1 to 2 clipped participants per platform to avoid overcrowding', 'Only backwards walkers', 'Zero people'],
    correctAnswer: 1,
    explanation: 'Platform capacity rules keep clip-in anchors untangled and ensure every guest has clear footing.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-rpc-007',
    category: 'adventure-park',
    subject: 'Rope Courses',
    topic: 'Multi-Activity Towers',
    imageUrl: '/images/activities/tower_square.jpeg',
    question: 'Why do commercial parks like Starline engineer galvanized Multi-Activity Adventure Towers combining climbing, rappelling, zipline, and free-fall?',
    options: [
      'To block mobile phone signals',
      'To pack maximum adventure throughput onto a compact footprint with shared certified foundations and rescue access',
      'To grow climbing vines',
      'To store rainwater only'
    ],
    correctAnswer: 1,
    explanation: 'Modular steel adventure towers let resorts fit 4–8 thrill activities cleanly inside compact resort or park plots.',
    difficulty: 'Medium'
  },

  // 5. Rock Climbing (7)
  {
    id: 'adv-rck-001',
    category: 'adventure-park',
    subject: 'Rock Climbing',
    topic: 'Knot Craft',
    question: 'Which classic climbing knot is almost universally taught to tie a climbing rope directly into a climber’s harness tie-in points?',
    options: ['Granny knot', 'Figure-Eight Follow-Through (Figure-8 Loop)', 'Loose bowline with zero backup', 'Slip knot'],
    correctAnswer: 1,
    explanation: 'The Figure-Eight Follow-Through is extraordinarily strong, visually easy to verify, and resists slipping under heavy falls.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-rck-002',
    category: 'adventure-park',
    subject: 'Rock Climbing',
    topic: 'Rappelling',
    question: 'What does "Rappelling" (also called Abseiling) allow a mountaineer or adventurer to do?',
    options: [
      'Jump down without any rope',
      'Descend a vertical rock face under smooth friction control using a descender device clipped to a fixed rope',
      'Climb upside down on ice',
      'Launch a paraglider'
    ],
    correctAnswer: 1,
    explanation: 'Rappelling turns friction through a Figure-8 or tubular descender into a controlled, safe vertical descent.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-rck-003',
    category: 'adventure-park',
    subject: 'Rock Climbing',
    topic: 'Belay Commands',
    question: 'In traditional partner climbing, what does the climber shout out loud to signal "Watch out—a rock or piece of gear is falling from above!"?',
    options: ['"Timber!"', '"Rock!"', '"Pause!"', '"Clear!"'],
    correctAnswer: 1,
    explanation: 'Shouting "Rock!" alerts everyone below immediately so they tuck under shelter or avoid looking straight up.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-rck-004',
    category: 'adventure-park',
    subject: 'Rock Climbing',
    topic: 'Rope Physics',
    question: 'Why are Lead Rock Climbing ropes engineered as "Dynamic Ropes" rather than rigid static steel cables?',
    options: [
      'Steel is lighter than nylon',
      'Dynamic nylon ropes stretch slightly under fall shock to absorb impact force gently instead of snapping a climber’s spine',
      'Static ropes cannot hold weight',
      'Dynamic ropes float on lava'
    ],
    correctAnswer: 1,
    explanation: 'Controlled elongation (around 7–10% static / ~30% UIAA fall stretch) dramatically lowers peak shock force on fall arrest.',
    difficulty: 'Hard'
  },
  {
    id: 'adv-rck-005',
    category: 'adventure-park',
    subject: 'Rock Climbing',
    topic: 'Sahyadri Rock Faces',
    question: 'Which iconic basalt pinnacle near Lonavala and Rajmachi in Maharashtra is famous among rock climbers for a dramatic 90-metre sheer climb?',
    options: ['Duke’s Nose (Nagphani)', 'Marina Beach', 'Thar Dune', 'Kovalam Cliff'],
    correctAnswer: 0,
    explanation: 'Duke’s Nose (Nagphani) overlooks the Konkan valley near Lonavala and hosts popular Sahyadri rock climbing & rappelling routes.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-rck-006',
    category: 'adventure-park',
    subject: 'Rock Climbing',
    topic: 'Footwear',
    question: 'Why do dedicated rock climbing shoes fit snugly with downturned sticky-rubber soles?',
    options: [
      'For swimming faster',
      'So toes can exert precise force onto tiny 1 cm rock edges without twisting inside the shoe',
      'To collect pebbles',
      'To cushion marathon running'
    ],
    correctAnswer: 1,
    explanation: 'High-friction vulcanized rubber and a snug toe box allow edging and smearing on sloping granite or basalt.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-rck-007',
    category: 'adventure-park',
    subject: 'Rock Climbing',
    topic: 'Grading Systems',
    question: 'In climbing route grading (Yosemite Decimal System 5.6 to 5.15), what does a higher number after the decimal indicate?',
    options: [
      'Shorter wall height',
      'Greater technical difficulty, smaller holds, or steeper overhangs',
      'Warmer weather',
      'More rest benches'
    ],
    correctAnswer: 1,
    explanation: 'Routes start around 5.4 (easy ladder-like rock) and progress past 5.10 into 5.15 elite vertical mastery.',
    difficulty: 'Medium'
  },

  // 6. Trekking (7)
  {
    id: 'adv-trk-001',
    category: 'adventure-park',
    subject: 'Trekking',
    topic: 'Layering Rule',
    question: 'What is the smart "Three-Layer Clothing System" recommended for cool mountain treks?',
    options: [
      'Three heavy cotton jeans',
      'Moisture-wicking base layer + insulating mid layer (fleece) + windproof/waterproof outer shell',
      'Only a woolen sweater with no wind layer',
      'Silk pyjamas alone'
    ],
    correctAnswer: 1,
    explanation: 'Unlike cotton (which holds sweat and chills hikers), synthetic/merino base layers wick moisture cleanly under breathable insulation.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-trk-002',
    category: 'adventure-park',
    subject: 'Trekking',
    topic: 'Sahyadri Forts',
    question: 'Which steep rock-cut fortress trek near Nashik in Maharashtra is famous for vertical exposed stone steps ("panch-patti") beside Harihar peak?',
    options: ['Harihar Fort', 'Red Fort Delhi', 'Golconda Fort', 'Amer Fort'],
    correctAnswer: 0,
    explanation: 'Harihar Fort’s near-80-degree rock-cut steps attract seasoned monsoon and winter trekkers from across India.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-trk-003',
    category: 'adventure-park',
    subject: 'Trekking',
    topic: 'Altitude Safety',
    question: 'On high Himalayan treks above 3,000 metres, what is the golden rule for preventing Acute Mountain Sickness (AMS)?',
    options: [
      'Sprint rapidly straight from sea level to 5,000 m in one day',
      'Ascend gradually ("climb high, sleep low"), stay hydrated, and never ascend higher with worsening AMS symptoms',
      'Hold your breath',
      'Skip drinking water'
    ],
    correctAnswer: 1,
    explanation: 'Acclimatization days let red blood cells adapt to lower oxygen partial pressure safely.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-trk-004',
    category: 'adventure-park',
    subject: 'Trekking',
    topic: 'Foot Care',
    question: 'Why should trekkers "break in" brand-new trekking boots on shorter walks BEFORE heading out on a multi-day trek?',
    options: [
      'To dirty the laces',
      'To soften stiff uppers and identify rubbing hotspots before painful blisters ruin a trail day',
      'To wear down all tread rubber',
      'To shrink socks'
    ],
    correctAnswer: 1,
    explanation: 'Stiff new soles cause friction blisters rapidly on steep descents unless gradually broken in with thick trekking socks.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-trk-005',
    category: 'adventure-park',
    subject: 'Trekking',
    topic: 'Trail Poles',
    question: 'How do twin adjustable Trekking Poles benefit a hiker descending steep rocky mountain trails?',
    options: [
      'They only help measure puddle depth',
      'They reduce compressive impact on knees by ~20–25% and provide two extra stability points on loose scree',
      'They propel hikers uphill with batteries',
      'They make backpacks lighter in grams'
    ],
    correctAnswer: 1,
    explanation: 'Sharing descent loads across arms and shoulders spares knee cartilage and stops slips on wet leaves.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-trk-006',
    category: 'adventure-park',
    subject: 'Trekking',
    topic: 'Valley of Flowers',
    question: 'In which Himalayan state does the famed high-altitude "Valley of Flowers" national park trek bloom every July–September?',
    options: ['Sikkim', 'Uttarakhand', 'Jammu & Kashmir', 'Arunachal Pradesh'],
    correctAnswer: 1,
    explanation: 'Nestled in Chamoli district of Uttarakhand alongside Hemkund Sahib, the Valley of Flowers is a UNESCO World Heritage site.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-trk-007',
    category: 'adventure-park',
    subject: 'Trekking',
    topic: 'Team Pacing',
    question: 'In group treks, where should the experienced "Sweep" (tail leader) always walk?',
    options: [
      'Two kilometres ahead of everyone',
      'Behind the very last hiker so nobody gets left behind, injured, or lost on a trail fork',
      'Wait back at the railway station',
      'Climb trees along the path'
    ],
    correctAnswer: 1,
    explanation: 'A disciplined Lead + Sweep system keeps groups cohesive across fog, dusk, or branching jungle paths.',
    difficulty: 'Easy'
  },

  // 7. Camping (7)
  {
    id: 'adv-cmp-001',
    category: 'adventure-park',
    subject: 'Camping',
    topic: 'Tent Pitching',
    question: 'Why should you NEVER pitch a camping tent directly inside a dry riverbed or narrow valley depression during trek seasons?',
    options: [
      'Sand scratches zippers',
      'Sudden upstream rain can trigger dangerous flash floods through dry channels overnight',
      'Stars cannot be seen there',
      'Mosquitoes dislike rivers'
    ],
    correctAnswer: 1,
    explanation: 'Even under clear skies locally, heavy mountain showers kilometres upstream can rush down dry gorges without warning.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-cmp-002',
    category: 'adventure-park',
    subject: 'Camping',
    topic: 'Sleeping Insulation',
    question: 'Why does sleeping directly on cold ground inside a good sleeping bag still feel freezing without a Foam or Insulated Sleeping Pad?',
    options: [
      'Sleeping bags dislike grass',
      'Body weight crushes the bag’s underside loft, so conductive cold ground drains body heat unless a pad blocks it',
      'Zippers conduct electricity',
      'Pads generate fire'
    ],
    correctAnswer: 1,
    explanation: 'Trapped dead air provides insulation; once flattened underneath your hips, only a closed-cell pad stops conductive heat loss.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-cmp-003',
    category: 'adventure-park',
    subject: 'Camping',
    topic: 'Campfire Safety',
    question: 'What is the mandatory safety rule when packing up camp after lighting an outdoor campfire where permitted?',
    options: [
      'Kick dry leaves onto glowing coals',
      'Douse embers thoroughly with water, stir ash, and ensure coals feel cool to a hovered hand before leaving',
      'Throw plastic wrappers into coals',
      'Leave flames to burn out naturally'
    ],
    correctAnswer: 1,
    explanation: 'Buried embers can re-ignite wildfires hours later in wind; "drown, stir, and feel cold" prevents forest fires.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-cmp-004',
    category: 'adventure-park',
    subject: 'Camping',
    topic: 'Lighting Gear',
    question: 'Why do seasoned campers prefer a hands-free LED Headlamp with a Red-Light mode inside group tents?',
    options: [
      'Red light charges batteries',
      'Red light preserves human night vision outside and doesn’t blind tent-mates when checking gear at night',
      'Red beams attract tigers',
      'White light melts nylon'
    ],
    correctAnswer: 1,
    explanation: 'Low-lumen red LEDs keep pupils adapted to starlight while freeing both hands for cooking or lacing boots.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-cmp-005',
    category: 'adventure-park',
    subject: 'Camping',
    topic: 'Tent Parts',
    question: 'What is the outer waterproof fabric shell draped OVER a dome tent’s breathable inner mesh called?',
    options: ['Groundsheet', 'Rainfly', 'Peg collar', 'Guyline awning'],
    correctAnswer: 1,
    explanation: 'The Rainfly shields the tent from heavy rain and wind while leaving a gap that stops interior condensation drip.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-cmp-006',
    category: 'adventure-park',
    subject: 'Camping',
    topic: 'Carbon Monoxide Warning',
    question: 'Why is lighting a charcoal stove or gas camp-burner INSIDE a zipped-shut tent life-threatening?',
    options: [
      'It dulls tent colours',
      'Incomplete combustion traps silent, odourless Carbon Monoxide (CO) gas and risks rapid nylon tent fire',
      'It attracts rainclouds',
      'It bends aluminium poles'
    ],
    correctAnswer: 1,
    explanation: 'Always cook outdoors or in wide-open ventilated vestibules—enclosed combustion causes fatal CO poisoning within minutes.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-cmp-007',
    category: 'adventure-park',
    subject: 'Camping',
    topic: 'Glamping Trend',
    question: 'What does the hospitality term "Glamping" blend together?',
    options: [
      'Gliding + Jumping',
      'Glamorous + Camping (luxury beds, bathrooms & decks inside canvas/safari tents)',
      'Glass + Dampening',
      'Glacier + Rowing'
    ],
    correctAnswer: 1,
    explanation: 'Glamping lets resort families enjoy wilderness scenery without sacrificing comfortable mattresses or en-suite facilities.',
    difficulty: 'Easy'
  },

  // 8. Water Sports (7)
  {
    id: 'adv-wat-001',
    category: 'adventure-park',
    subject: 'Water Sports',
    topic: 'River Rafting',
    question: 'How are White-Water River Rafting rapids graded around the world?',
    options: [
      'A to Z by water temperature',
      'Class I (gentle ripples) to Class VI (extreme unrunnable waterfalls)',
      'Green to Purple only',
      'By raft colour'
    ],
    correctAnswer: 1,
    explanation: 'Class II–III rapids give thrilling splashes safe for families with guides; Class IV–V demand strong teamwork.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-wat-002',
    category: 'adventure-park',
    subject: 'Water Sports',
    topic: 'Life Jackets',
    question: 'What does PFD stand for in kayaking, rafting, and jet-ski safety regulations?',
    options: [
      'Paddle Float Direction',
      'Personal Flotation Device (buoyancy vest / life jacket)',
      'Plastic Fin Divider',
      'Portside Fuel Drum'
    ],
    correctAnswer: 1,
    explanation: 'A properly buckled PFD keeps your head above frothy aerated white water even if knocked from a boat.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-wat-003',
    category: 'adventure-park',
    subject: 'Water Sports',
    topic: 'Kayaking vs Canoeing',
    question: 'How do traditional Kayak paddles differ from Canoe paddles?',
    options: [
      'Kayak paddles have TWO blades (one at each end); canoe paddles usually have ONE blade',
      'Canoe paddles are 5 metres wide',
      'Kayaks are paddled with feet',
      'Both have three blades'
    ],
    correctAnswer: 0,
    explanation: 'Kayakers sit low and alternate strokes side-to-side using a double-bladed paddle.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-wat-004',
    category: 'adventure-park',
    subject: 'Water Sports',
    topic: 'Maharashtra Rafting',
    question: 'Which scenic river near Kolad in Raigad district is Maharashtra’s most famous year-round White-Water Rafting destination?',
    options: ['Kundalika River', 'Sabarmati River', 'Musi River', 'Hooghly River'],
    correctAnswer: 0,
    explanation: 'Dam water releases from Bhira onto the Kundalika River create reliable Class II–III rapids near Kolad.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-wat-005',
    category: 'adventure-park',
    subject: 'Water Sports',
    topic: 'Scuba Diving',
    question: 'What does the acronym SCUBA stand for?',
    options: [
      'Submarine Cable Underwater Breathing Aid',
      'Self-Contained Underwater Breathing Apparatus',
      'Deep Coral Buoyancy Anchor',
      'Surface Current Ultrasonic Boat Assist'
    ],
    correctAnswer: 1,
    explanation: 'Co-pioneered by Jacques Cousteau and Émile Gagnan, SCUBA lets divers carry compressed breathing gas underwater.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-wat-006',
    category: 'adventure-park',
    subject: 'Water Sports',
    topic: 'White-Water Survival',
    question: 'If tossed out of a raft into moving river rapids, which swimming position should you adopt?',
    options: [
      'Stand up vertically and wedge feet under rocks',
      'Defensive white-water position: float on your BACK, feet pointed DOWNSTREAM, toes just above surface to fend off boulders',
      'Dive straight to the riverbed',
      'Swim blindly upstream against current'
    ],
    correctAnswer: 1,
    explanation: 'Never stand up in swift rocky currents (foot entrapment hazard); floating feet-first downstream protects knees and head.',
    difficulty: 'Hard'
  },
  {
    id: 'adv-wat-007',
    category: 'adventure-park',
    subject: 'Water Sports',
    topic: 'Scuba Hubs India',
    question: 'Havelock Island (Swaraj Dweep) and Neil Island are India’s premier coral-reef Scuba Diving destinations located in:',
    options: ['Lakshadweep Sea only', 'Andaman & Nicobar Islands', 'Diu Coast', 'Chilika Lake'],
    correctAnswer: 1,
    explanation: 'Clear turquoise visibility and rich coral reefs in the Andaman archipelago draw PADI/SSI divers worldwide.',
    difficulty: 'Easy'
  },

  // 9. Outdoor Activities (7)
  {
    id: 'adv-out-001',
    category: 'adventure-park',
    subject: 'Outdoor Activities',
    topic: 'Navigation',
    question: 'When trekking or orienteering without mobile signal, what two low-tech tools let you locate your exact spot on terrain?',
    options: [
      'Binoculars and flashlight',
      'Topographic paper map and magnetized baseplate compass',
      'Stopwatch and whistle',
      'Thermometer and ruler'
    ],
    correctAnswer: 1,
    explanation: 'Map-and-compass orienteering requires zero batteries and works reliably inside dense forests or ravines.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-out-002',
    category: 'adventure-park',
    subject: 'Outdoor Activities',
    topic: 'Glass Skywalks',
    imageUrl: '/images/activities/glass_square.jpg',
    question: 'Look at the scenic Glass Bridge skywalk pictured above. What type of safety glass allows tourists to walk safely hundreds of feet above canyons?',
    options: [
      'Single thin window-pane glass',
      'Multi-ply laminated tempered structural glass engineered so even if one ply cracks, inner interlayers hold full load',
      'Transparent ice slabs',
      'Brittle soda-lime mirror'
    ],
    correctAnswer: 1,
    explanation: 'Triple-laminated tempered SGP glass panels carry huge safety factors far exceeding crowd weight limits.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-out-003',
    category: 'adventure-park',
    subject: 'Outdoor Activities',
    topic: 'Whistle Signals',
    question: 'Across mountains and adventure parks worldwide, what is the recognized emergency distress signal blown on an outdoor whistle?',
    options: [
      'One soft puff every hour',
      'Three sharp blasts repeated at regular intervals (SOS signal)',
      'Continuous buzzing for 20 minutes',
      'Musical tunes'
    ],
    correctAnswer: 1,
    explanation: 'Three blasts is universally recognized as a call for help; two blasts often serves as a reply "heard you".',
    difficulty: 'Easy'
  },
  {
    id: 'adv-out-004',
    category: 'adventure-park',
    subject: 'Outdoor Activities',
    topic: 'Precision Sports',
    imageUrl: '/images/activities/rifle_shooting.jpeg',
    question: 'In commercial adventure park Air-Rifle Shooting galleries (shown above), what propels the lightweight pellet?',
    options: ['Gunpowder explosives', 'Compressed air or spring piston (non-firearm)', 'Battery lasers', 'Water pressure'],
    correctAnswer: 1,
    explanation: '0.177-calibre recreational air rifles use spring or compressed air behind strict fixed firing stands and backstops.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-out-005',
    category: 'adventure-park',
    subject: 'Outdoor Activities',
    topic: 'Obstacle Races',
    imageUrl: '/images/activities/cup_square.jpg',
    question: 'Commando Nets, Monkey Bars, and Tyre Walls build fitness across which growing outdoor adventure discipline?',
    options: [
      'Indoor bowling',
      'Obstacle Course Racing (OCR) & Outdoor Functional Training',
      'Ice skating',
      'Rowing machine sprints'
    ],
    correctAnswer: 1,
    explanation: 'Obstacle parks challenge upper-body grip, agility, and teamwork across resorts, schools, and defence academies.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-out-006',
    category: 'adventure-park',
    subject: 'Outdoor Activities',
    topic: 'Hydration Rules',
    question: 'During sunny outdoor adventure games, why should participants sip water regularly BEFORE feeling thirsty?',
    options: [
      'Water tastes sweeter early',
      'Thirst lags behind actual mild dehydration, which slows reaction times and causes fatigue or heat cramps',
      'Water helps ropes slide faster',
      'Drinking cools metallic carabiners'
    ],
    correctAnswer: 1,
    explanation: 'Steady hydration + electrolytes prevent heat exhaustion during afternoon ziplines, climbing, and trekking.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-out-007',
    category: 'adventure-park',
    subject: 'Outdoor Activities',
    topic: 'Hot Air Ballooning',
    question: 'Why do commercial Hot Air Balloon safari rides (such as in Jaipur or Hampi) launch right around dawn?',
    options: [
      'To avoid bird migration',
      'Morning surface winds are calmest and cool ambient air maximizes lift efficiency for the heated balloon envelope',
      'Sunbeams inflate nylon automatically',
      'Ticket counters close by 8 AM'
    ],
    correctAnswer: 1,
    explanation: 'Afternoon solar thermals create gusty turbulence; gentle dawn air makes take-offs and landings smooth and predictable.',
    difficulty: 'Medium'
  },

  // 10. Adventure Equipment (7)
  {
    id: 'adv-eqp-001',
    category: 'adventure-park',
    subject: 'Adventure Equipment',
    topic: 'Harnesses',
    question: 'Why are Full-Body Harnesses (chest + waist + leg loops) required on Giant Swings, Bungees, and many young-rider courses instead of simple waist belts?',
    options: [
      'They hold more pockets',
      'They keep the centre of attachment high at the sternum/back so a rider cannot invert head-first out of the harness',
      'Waist belts look boring',
      'They cost less fabric'
    ],
    correctAnswer: 1,
    explanation: 'Especially for riders who flip or have narrow hips (children), chest-integrated harnesses keep posture upright.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-eqp-002',
    category: 'adventure-park',
    subject: 'Adventure Equipment',
    topic: 'Carabiner Locks',
    question: 'Why are Screwgate or Auto-Locking Carabiners mandatory for overhead lifeline attachments instead of plain snap-gate keyrings?',
    options: [
      'Plain snap gates break in rain',
      'Locking sleeves prevent accidental gate opening against cables, clothing, or twisting slings mid-air',
      'Keyrings are heavier',
      'Auto-lockers shine in dark'
    ],
    correctAnswer: 1,
    explanation: 'Every life-safety carabiner uses a threaded screw-sleeve or dual-action twist/triple-lock gate.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-eqp-003',
    category: 'adventure-park',
    subject: 'Adventure Equipment',
    topic: 'Pulley Bearings',
    question: 'What distinguishes a Zipline Speed Trolley from an ordinary hardware store rope pulley?',
    options: [
      'Plastic wheels for soft twine',
      'Stainless/steel precision ball-bearing sheaves rated for high RPM steel wire rope plus dual forged tie-in holes',
      'Wooden axle pins',
      'Paint colour only'
    ],
    correctAnswer: 1,
    explanation: 'Steel cable eats through soft aluminum or plastic pulleys within hours; engineered zipline trolleys use hardened stainless/alloy sheaves.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-eqp-004',
    category: 'adventure-park',
    subject: 'Adventure Equipment',
    topic: 'Impact Helmets',
    question: 'After a climbing helmet takes one heavy impact (such as catching a falling rock or violent collision), what should a park operator do with it?',
    options: [
      'Wipe off scratches and reuse for 10 years',
      'Immediately retire and destroy/replace it, as internal foam/shell integrity may be compromised',
      'Paint over cracks',
      'Loan it to lighter children'
    ],
    correctAnswer: 1,
    explanation: 'Crushed EPS foam liners absorb single-impact energy permanently even if the outer plastic shell looks unbroken.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-eqp-005',
    category: 'adventure-park',
    subject: 'Adventure Equipment',
    topic: 'Safety Nets',
    question: 'What material is preferred for UV-exposed outdoor Adventure Park catch nets and rope ladders?',
    options: [
      'Untreated jute twine',
      'UV-stabilized high-tenacity Polyamide (Nylon) or Polyester/PP marine-grade braided rope',
      'Cotton crochet yarn',
      'Thin paper strips'
    ],
    correctAnswer: 1,
    explanation: 'UV stabilization stops sunlight from brittling polymers over scorching Indian summers and monsoon rains.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-eqp-006',
    category: 'adventure-park',
    subject: 'Adventure Equipment',
    topic: 'Rigging Hardware',
    imageUrl: '/images/equipment/Steel%20Cables%2C%20Anchors%20%26%20Rigging%20Equipment.jpeg',
    question: 'Look at the steel cables and thimbles shown above. Why is a teardrop-shaped metal "Thimble" placed inside a wire rope loop eye?',
    options: [
      'To attach decorative flags',
      'To prevent tight bending kinks and abrasive crushing where shackles bite into steel cable strands',
      'To make the rope shorter',
      'To sharpen cable ends'
    ],
    correctAnswer: 1,
    explanation: 'Thimbles preserve safe bend radius and shield wire strands from steel-on-steel wear.',
    difficulty: 'Hard'
  },
  {
    id: 'adv-eqp-007',
    category: 'adventure-park',
    subject: 'Adventure Equipment',
    topic: 'Belay Devices',
    question: 'Why does an Assisted-Braking Belay Device (like a GriGri) help belayers on climbing walls?',
    options: [
      'It eliminates human attention',
      'An internal cam pinches the rope automatically if a sudden fall jerk occurs while the belayer keeps their brake hand on the rope',
      'It sprays water when climbing',
      'It pulls climbers up automatically'
    ],
    correctAnswer: 1,
    explanation: 'Cam-assisted devices add huge safety backup while still requiring the belayer’s brake hand at all times.',
    difficulty: 'Hard'
  },

  // 11. Safety Awareness (7 — educational awareness disclaimer reinforced)
  {
    id: 'adv-saf-001',
    category: 'adventure-park',
    subject: 'Safety Awareness',
    topic: 'Briefing Importance',
    question: 'Why must every first-time AND experienced guest listen attentively to the park marshal’s safety briefing before entering any course?',
    options: [
      'Just to pass 2 minutes',
      'Each park’s belay tracks, brake rules, and emergency stop commands are specific—compliance prevents avoidable mishaps',
      'So phones charge faster',
      'Only children need briefings'
    ],
    correctAnswer: 1,
    explanation: 'Safety quizzes create awareness, whereas live on-site operator instruction & gear verification govern real safety.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-saf-002',
    category: 'adventure-park',
    subject: 'Safety Awareness',
    topic: 'PPE Fit',
    question: 'If a participant loosens or unbuckles their leg straps after an instructor checks their harness because it "feels tight", what risk arises?',
    options: [
      'Zero risk',
      'Compromised fit can cause dangerous slipping or pelvic trauma during a fall or suspension—only an instructor should adjust PPE',
      'Better climbing speed',
      'Helmets fall off'
    ],
    correctAnswer: 1,
    explanation: 'Never alter buckled harnesses or helmets mid-course; immediately call a marshal if a strap feels uncomfortable.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-saf-003',
    category: 'adventure-park',
    subject: 'Safety Awareness',
    topic: 'Loose Objects',
    question: 'Before riding a Human Gyro, Giant Swing, or Zipline, why do staff ask riders to empty pockets and remove dangling scarves/dupatta?',
    options: [
      'For baggage inspection fees',
      'Loose phones can fall and injure bystanders below, while scarves risk catastrophic entanglement in spinning pulleys or rings',
      'Scarves block sunlight',
      'Pockets weigh 10 kg'
    ],
    correctAnswer: 1,
    explanation: 'Entanglement hazards and dropped projectiles from 15 m towers pose serious danger to guests below.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-saf-004',
    category: 'adventure-park',
    subject: 'Safety Awareness',
    topic: 'Medical Screening',
    question: 'Why do high-adrenaline rides display clear warnings for guests with heart conditions, recent surgeries, neck/back issues, or pregnancy?',
    options: [
      'To hide pricing',
      'Sudden G-forces, suspension pressure, and adrenaline spikes can worsen vulnerable medical conditions',
      'For decoration near queues',
      'Only to restrict photographers'
    ],
    correctAnswer: 1,
    explanation: 'Honest self-disclosure of health conditions lets park teams guide guests toward safe alternative attractions.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-saf-005',
    category: 'adventure-park',
    subject: 'Safety Awareness',
    topic: 'Footwear Rules',
    question: 'Which footwear choice is strictly UNSAFE on rope courses, climbing walls, and ziplines?',
    options: [
      'Laced athletic sneakers',
      'Loose flip-flops / chappals / high heels that slip off mid-air or snag in cargo nets',
      'Trail hiking shoes',
      'Closed-toe trainers'
    ],
    correctAnswer: 1,
    explanation: 'Closed-toe shoes protect toes from steel cables and stay firmly on feet during high-altitude landings.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-saf-006',
    category: 'adventure-park',
    subject: 'Safety Awareness',
    topic: 'Lightning Protocol',
    question: 'Why do adventure parks immediately suspend steel-tower rides when lightning or thunder approaches within ~10–15 km?',
    options: [
      'Rain rusts plastic helmets',
      'Elevated steel towers and long suspended cables act as conductive lightning paths putting riders at extreme risk',
      'Guests cannot take bright selfies',
      'Wind blows tickets away'
    ],
    correctAnswer: 1,
    explanation: 'Following the 30/30 lightning rule and storm shutdown procedures keeps guests safely inside grounded shelters.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-saf-007',
    category: 'adventure-park',
    subject: 'Safety Awareness',
    topic: 'Strength Ratings',
    question: 'On certified EN/UIAA adventure hardware, a stamp reading "25 kN" indicates a minimum breaking strength roughly equivalent to:',
    options: ['25 kilograms', '250 kilograms', '2,500+ kilograms (~2.5 tonnes)', '25 tonnes'],
    correctAnswer: 2,
    explanation: '1 kilonewton (kN) ≈ 102 kg-force, giving commercial climbing hardware massive safety margins over static human weight.',
    difficulty: 'Hard'
  },

  // 12. Identify Adventure Equipment (7 — ALL with real /images/equipment/* Starline photos!)
  {
    id: 'adv-ieq-001',
    category: 'adventure-park',
    subject: 'Identify Adventure Equipment',
    topic: 'Visual Gear ID',
    imageUrl: '/images/equipment/Safety%20Harness%20%26%20Belts.jpg',
    question: 'Identify the heavy-duty stitched webbing gear pictured above that fits around legs, waist, and shoulders to secure riders in mid-air:',
    options: ['Full-Body Safety Harness', 'Backpack shoulder strap', 'Scuba weight belt', 'Yoga stretch band'],
    correctAnswer: 0,
    explanation: 'Certified stitched polyester/nylon harnesses distribute fall-arrest loads safely across sturdy thigh and pelvic bones.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-ieq-002',
    category: 'adventure-park',
    subject: 'Identify Adventure Equipment',
    topic: 'Visual Gear ID',
    imageUrl: '/images/equipment/Climbing%20Ropes%20%26%20Carabiner.jpg',
    question: 'Look closely at the gear photo. Name the braided kernmantle cords and spring-gate metal connectors essential to climbing safety:',
    options: [
      'Climbing Ropes & Locking Carabiners',
      'Garden hose & padlock',
      'Fishing line & hook',
      'Bicycle brake wire'
    ],
    correctAnswer: 0,
    explanation: 'Kernmantle climbing ropes (core + protective sheath) paired with locking carabiners form the backbone of vertical belay.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-ieq-003',
    category: 'adventure-park',
    subject: 'Identify Adventure Equipment',
    topic: 'Visual Gear ID',
    imageUrl: '/images/equipment/Safety%20Helmets%20%26%20Fall-Arrest%20Systems.jpeg',
    question: 'Identify the essential cranial PPE and overhead fall-arrest assemblies shown in this equipment photograph:',
    options: [
      'Cricket batting pads',
      'Safety Helmets & Fall-Arrest Systems',
      'Welding masks',
      'Kitchen colanders'
    ],
    correctAnswer: 1,
    explanation: 'Impact-absorbing EN 12492 helmets paired with shock-absorbing lanyards/fall arresters protect aerial park guests.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-ieq-004',
    category: 'adventure-park',
    subject: 'Identify Adventure Equipment',
    topic: 'Visual Gear ID',
    imageUrl: '/images/equipment/Zipline%20Equipment.webp',
    question: 'Look at the dual-sheave rolling pulley hardware on steel cable above. Which park system uses this equipment?',
    options: [
      'Zipline Trolley & Braking Rig',
      'Mechanical Bull Motor',
      'Archery Bow String',
      'Trampoline Mat'
    ],
    correctAnswer: 0,
    explanation: 'A tandem steel-cable pulley trolley connects the rider’s lanyards safely onto high-tension zipline cables.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-ieq-005',
    category: 'adventure-park',
    subject: 'Identify Adventure Equipment',
    topic: 'Visual Gear ID',
    imageUrl: '/images/equipment/Climbing%20Holds%20%26%20Wall%20Panels.jpeg',
    question: 'Identify the colourful bolted grips and textured modular surfaces shown in this photo:',
    options: [
      'Climbing Holds & Wall Panels',
      'Bowling lane tiles',
      'Acoustic ceiling foam',
      'Playground slides'
    ],
    correctAnswer: 0,
    explanation: 'Modular marine-ply or FRP wall panels drilled with T-nuts hold custom resin climbing holds for custom difficulty routes.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-ieq-006',
    category: 'adventure-park',
    subject: 'Identify Adventure Equipment',
    topic: 'Visual Gear ID',
    imageUrl: '/images/equipment/Cargo%20Nets%20%26%20Net%20Bridges.jpeg',
    question: 'Name the woven suspended climbing and crossing obstacle shown in the image above:',
    options: [
      'Cargo Nets & Net Bridges',
      'Tennis court divider',
      'Glass skywalk',
      'Bungee elastic cord'
    ],
    correctAnswer: 0,
    explanation: 'UV-treated heavy rope Cargo Nets challenge grip, coordination, and team encouragement across adventure courses.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-ieq-007',
    category: 'adventure-park',
    subject: 'Identify Adventure Equipment',
    topic: 'Visual Gear ID',
    imageUrl: '/images/equipment/Adventure%20Park%20Ladders%20%26%20Bridges.jpeg',
    question: 'Identify the suspended wooden-plank and cable crossing structure depicted here:',
    options: [
      'Adventure Park Ladders & Suspension Bridges',
      'Skateboard ramp',
      'Railway sleeper track',
      'Diving springboard'
    ],
    correctAnswer: 0,
    explanation: 'Cable-tensioned hanging plank bridges and Jacob’s ladders form popular high-rope park obstacle courses.',
    difficulty: 'Easy'
  },

  // 13. Adventure World Records (7)
  {
    id: 'adv-wrec-001',
    category: 'adventure-park',
    subject: 'Adventure World Records',
    topic: 'Zipline Speed',
    question: 'Which country hosts Jebel Jais Flight, officially certified by Guinness World Records as the world’s longest zipline (2.83 km)?',
    options: ['Switzerland', 'United Arab Emirates (Ras Al Khaimah)', 'New Zealand', 'Costa Rica'],
    correctAnswer: 1,
    explanation: 'Jebel Jais Flight in Ras Al Khaimah spans 2,831.88 metres, letting riders hit speeds up to 150 km/h.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-wrec-002',
    category: 'adventure-park',
    subject: 'Adventure World Records',
    topic: 'Eight-Thousanders',
    question: 'Who became the first Nepali climber (alongside his team in January 2021) to summit K2 in the dead of winter?',
    options: ['Tenzing Norgay', 'Nirmal Purja (Nimsdai) & team of 10 Nepali climbers', 'Junko Tabei', 'George Mallory'],
    correctAnswer: 1,
    explanation: 'All ten Nepali mountaineers waited near the summit so they stepped onto K2’s winter peak together as a unified team.',
    difficulty: 'Hard'
  },
  {
    id: 'adv-wrec-003',
    category: 'adventure-park',
    subject: 'Adventure World Records',
    topic: 'Free Solo',
    question: 'Which American rock climber famously climbed Yosemite’s 900-metre El Capitan granite monolith completely without ropes ("Free Solo") in 2017?',
    options: ['Alex Honnold', 'Tommy Caldwell', 'Adam Ondra', 'Chris Sharma'],
    correctAnswer: 0,
    explanation: 'Alex Honnold climbed Freerider on El Capitan in 3 hours 56 minutes with zero ropes, captured in the Oscar-winning film Free Solo.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-wrec-004',
    category: 'adventure-park',
    subject: 'Adventure World Records',
    topic: 'Speed Climbing',
    question: 'At the Paris 2024 Olympics, Sam Watson set a blistering Speed Climbing world record up a 15-metre standardized wall in under:',
    options: ['12 seconds', '5 seconds (4.74 seconds)', '25 seconds', '18 seconds'],
    correctAnswer: 1,
    explanation: 'Elite speed climbers scale a 15 m vertical + overhanging wall in under 4.75 seconds—faster than most elevators!',
    difficulty: 'Medium'
  },
  {
    id: 'adv-wrec-005',
    category: 'adventure-park',
    subject: 'Adventure World Records',
    topic: 'Stratosphere Jump',
    question: 'In 2012, Felix Baumgartner broke the sound barrier during a skydiving freefall from roughly 39 km altitude above:',
    options: ['Roswell, New Mexico (USA)', 'Sahara Desert', 'Siberia', 'Amazon Basin'],
    correctAnswer: 0,
    explanation: 'Red Bull Stratos launched Baumgartner via helium balloon to the stratosphere, reaching Mach 1.25 in freefall.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-wrec-006',
    category: 'adventure-park',
    subject: 'Adventure World Records',
    topic: 'Everest Pioneer',
    question: 'Who became the first woman in the world to reach the summit of Mount Everest on 16 May 1975?',
    options: ['Bachendri Pal', 'Junko Tabei (Japan)', 'Arunima Sinha', 'Santosh Yadav'],
    correctAnswer: 1,
    explanation: 'Japanese mountaineer Junko Tabei summited Everest in 1975 and later became the first woman to complete all Seven Summits.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-wrec-007',
    category: 'adventure-park',
    subject: 'Adventure World Records',
    topic: 'Bungee Height',
    question: 'Commercial bungee jumping’s birthplace Kawarau Bridge (43 m) sits near Queenstown in New Zealand, whereas one of the highest commercial jumps today drops off:',
    options: [
      'Macau Tower (233 m) & Zhangjiajie Glass Bridge (260 m)',
      'Eiffel Tower 1st floor',
      'London Eye pod',
      'Gateway of India'
    ],
    correctAnswer: 0,
    explanation: 'China’s Zhangjiajie Grand Canyon Glass Bridge bungee (260 m) and Macau Tower (233 m) rank among the world’s loftiest jumps.',
    difficulty: 'Hard'
  },

  // 14. Famous Adventure Destinations (7)
  {
    id: 'adv-dst-001',
    category: 'adventure-park',
    subject: 'Famous Adventure Destinations',
    topic: 'World Capital',
    question: 'Which lakeside town on New Zealand’s South Island is widely hailed as the "Adventure Capital of the World" for commercial bungee, jet-boating & skydiving?',
    options: ['Auckland', 'Queenstown', 'Wellington', 'Christchurch'],
    correctAnswer: 1,
    explanation: 'Queenstown sits beside Lake Wakatipu and the Remarkables peaks, inventing modern commercial bungee jumping.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-dst-002',
    category: 'adventure-park',
    subject: 'Famous Adventure Destinations',
    topic: 'India’s Rafting Hub',
    question: 'Where in Uttarakhand can adventure seekers experience Class III–IV Ganga river rafting alongside India’s famous cliff-top bungee jumping at Mohan Chatti?',
    options: ['Nainital', 'Rishikesh', 'Haridwar', 'Dehradun'],
    correctAnswer: 1,
    explanation: 'Rishikesh is India’s adventure playground for white-water rafting, flying fox, giant swing, and bungee.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-dst-003',
    category: 'adventure-park',
    subject: 'Famous Adventure Destinations',
    topic: 'Konkan Coastal Thrills',
    question: 'On Maharashtra’s scenic Konkan coast, which seaside fortress belt near Devgad and Tarkarli pairs scuba/snorkelling with coastal ziplining?',
    options: ['Sindhudurg District', 'Vidarbha', 'Marathwada', 'Khandesh'],
    correctAnswer: 0,
    explanation: 'Sindhudurg blends Chhatrapati Shivaji Maharaj’s sea fortresses with coastal ziplines, parasailing, and coral reefs.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-dst-004',
    category: 'adventure-park',
    subject: 'Famous Adventure Destinations',
    topic: 'Canyon & Trekking',
    question: 'Interlaken in Switzerland earned its fame as Europe’s premier adventure base because it sits tucked directly between:',
    options: [
      'Two Mediterranean islands',
      'Lake Thun and Lake Brienz beneath the towering Eiger, Mönch, and Jungfrau Alps',
      'French vineyards',
      'Norwegian fjords'
    ],
    correctAnswer: 1,
    explanation: 'Interlaken ("between lakes") launches paragliders, canyoners, skydivers, and alpine hikers daily.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-dst-005',
    category: 'adventure-park',
    subject: 'Famous Adventure Destinations',
    topic: 'Bouldering Paradise',
    question: 'Which UNESCO World Heritage ruin-strewn boulder landscape in Karnataka draws international rock climbers every winter?',
    options: ['Hampi', 'Belgaum', 'Mangalore', 'Bidar'],
    correctAnswer: 0,
    explanation: 'Hampi’s thousands of surreal granite boulders make it one of the world’s most unique bouldering destinations.',
    difficulty: 'Medium'
  },
  {
    id: 'adv-dst-006',
    category: 'adventure-park',
    subject: 'Famous Adventure Destinations',
    topic: 'Glacier & Pass Cycling',
    question: 'Adventure cyclists flock to Ladakh every summer to ride over motorable mountain passes like Khardung La and Chang La above:',
    options: ['500 metres', '1,500 metres', '5,300 metres (17,500+ ft)', '50 metres'],
    correctAnswer: 2,
    explanation: 'Ladakh’s high-altitude passes challenge MTB riders and motorcyclists amidst dramatic Himalayan desert scenery.',
    difficulty: 'Easy'
  },
  {
    id: 'adv-dst-007',
    category: 'adventure-park',
    subject: 'Famous Adventure Destinations',
    topic: 'Western Ghats Canyoning',
    question: 'During monsoon months, adventure clubs organize waterfall rappelling down cascading basalt cliffs around Sandhan Valley and Vihigaon in:',
    options: ['Rajasthan', 'Maharashtra (Sahyadri Ranges)', 'Punjab', 'Gujarat Kutch'],
    correctAnswer: 1,
    explanation: 'The Sahyadri Western Ghats transform into dramatic canyons and waterfalls ideal for guided rappelling & treks.',
    difficulty: 'Easy'
  }
];

module.exports = ADVENTURE_PARK_QUESTIONS;
