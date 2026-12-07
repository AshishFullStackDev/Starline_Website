// General Knowledge Arena — 100 Unique Verified Questions across 11 Subtopics
// Covers Indian GK, World GK, History, Geography, Science, Current Affairs,
// Indian Constitution, Famous Personalities, Inventions & Discoveries, Space & Universe, World Records.

const GENERAL_KNOWLEDGE_QUESTIONS = [
  // 1. Indian GK (10)
  {
    id: 'gk-ind-001',
    category: 'general-knowledge',
    subject: 'Indian GK',
    topic: 'National Symbols',
    question: 'How many spokes are there in the navy-blue Ashoka Chakra on India’s National Flag?',
    options: ['16', '20', '24', '32'],
    correctAnswer: 2,
    explanation: 'The Ashoka Chakra has 24 spokes representing the 24 hours of continuous progress and righteousness.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-ind-002',
    category: 'general-knowledge',
    subject: 'Indian GK',
    topic: 'States & Capitals',
    question: 'Which city serves as the joint capital of both Punjab and Haryana?',
    options: ['Amritsar', 'Chandigarh', 'Ludhiana', 'Gurugram'],
    correctAnswer: 1,
    explanation: 'Chandigarh is a Union Territory and serves as the shared capital of Punjab and Haryana.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-ind-003',
    category: 'general-knowledge',
    subject: 'Indian GK',
    topic: 'Constitutional Posts',
    question: 'Who was the first woman Prime Minister of India?',
    options: ['Sarojini Naidu', 'Indira Gandhi', 'Pratibha Patil', 'Sucheta Kripalani'],
    correctAnswer: 1,
    explanation: 'Indira Gandhi became India’s first female Prime Minister in January 1966.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-ind-004',
    category: 'general-knowledge',
    subject: 'Indian GK',
    topic: 'Institutions',
    question: 'Which constitutional body replaced the Planning Commission of India on 1 January 2015?',
    options: ['Finance Commission', 'NITI Aayog', 'SEBI', 'Reserve Bank Board'],
    correctAnswer: 1,
    explanation: 'NITI Aayog (National Institution for Transforming India) replaced the Planning Commission in 2015.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-ind-005',
    category: 'general-knowledge',
    subject: 'Indian GK',
    topic: 'Monuments',
    question: 'In which Indian state is the famous Sun Temple of Konark located?',
    options: ['Tamil Nadu', 'Odisha', 'Gujarat', 'Karnataka'],
    correctAnswer: 1,
    explanation: 'The 13th-century Konark Sun Temple, built like a giant stone chariot, stands in Odisha.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-ind-006',
    category: 'general-knowledge',
    subject: 'Indian GK',
    topic: 'Languages',
    question: 'How many languages are currently listed in the Eighth Schedule of the Indian Constitution?',
    options: ['14', '18', '22', '28'],
    correctAnswer: 2,
    explanation: 'The Eighth Schedule officially recognizes 22 scheduled languages of India.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-ind-007',
    category: 'general-knowledge',
    subject: 'Indian GK',
    topic: 'Awards',
    question: 'Which is the highest civilian honour awarded by the Republic of India?',
    options: ['Padma Vibhushan', 'Bharat Ratna', 'Param Vir Chakra', 'Padma Bhushan'],
    correctAnswer: 1,
    explanation: 'Bharat Ratna is India’s highest civilian award for exceptional national service.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-ind-008',
    category: 'general-knowledge',
    subject: 'Indian GK',
    topic: 'Economy & Currency',
    question: 'Which Indian monument is depicted on the reverse side of the ₹200 banknote?',
    options: ['Red Fort', 'Sanchi Stupa', 'Hampi Chariot', 'Rani ki Vav'],
    correctAnswer: 1,
    explanation: 'The ₹200 currency note features the Sanchi Stupa of Madhya Pradesh.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-ind-009',
    category: 'general-knowledge',
    subject: 'Indian GK',
    topic: 'National Anthem',
    question: 'Who composed India’s National Anthem "Jana Gana Mana", originally written in Bengali?',
    options: ['Bankim Chandra Chatterjee', 'Rabindranath Tagore', 'Subramania Bharati', 'Muhammad Iqbal'],
    correctAnswer: 1,
    explanation: 'Nobel laureate Rabindranath Tagore wrote "Jana Gana Mana", adopted as the National Anthem on 24 January 1950.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-ind-010',
    category: 'general-knowledge',
    subject: 'Indian GK',
    topic: 'Classical Dance',
    question: 'Bharatanatyam, one of India’s oldest classical dance traditions, originated in which southern state?',
    options: ['Kerala', 'Tamil Nadu', 'Odisha', 'Manipur'],
    correctAnswer: 1,
    explanation: 'Bharatanatyam evolved in the temples and courts of Tamil Nadu over two millennia.',
    difficulty: 'Easy'
  },

  // 2. World GK (10)
  {
    id: 'gk-wld-001',
    category: 'general-knowledge',
    subject: 'World GK',
    topic: 'Countries & Capitals',
    question: 'What is the capital city of Australia?',
    options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'],
    correctAnswer: 2,
    explanation: 'Canberra was purpose-built as Australia’s capital between Sydney and Melbourne.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-wld-002',
    category: 'general-knowledge',
    subject: 'World GK',
    topic: 'Currencies',
    question: 'Which currency is used as the official legal tender in South Korea?',
    options: ['Baht', 'South Korean Won', 'Ringgit', 'Rupiah'],
    correctAnswer: 1,
    explanation: 'South Korea uses the South Korean Won (₩ / KRW) as its official currency.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-wld-003',
    category: 'general-knowledge',
    subject: 'World GK',
    topic: 'International Bodies',
    question: 'Which United Nations agency works globally for education, science, and culture heritage?',
    options: ['UNICEF', 'UNESCO', 'WHO', 'WTO'],
    correctAnswer: 1,
    explanation: 'UNESCO (United Nations Educational, Scientific and Cultural Organization) is headquartered in Paris.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-wld-004',
    category: 'general-knowledge',
    subject: 'World GK',
    topic: 'Landmarks',
    question: 'In which country would you visit Machu Picchu, the ancient 15th-century Inca citadel?',
    options: ['Mexico', 'Peru', 'Chile', 'Bolivia'],
    correctAnswer: 1,
    explanation: 'Machu Picchu sits high in the Andes Mountains of Peru.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-wld-005',
    category: 'general-knowledge',
    subject: 'World GK',
    topic: 'Nobel Prize',
    question: 'Which city hosts the annual Nobel Peace Prize award ceremony?',
    options: ['Stockholm', 'Oslo', 'Geneva', 'Vienna'],
    correctAnswer: 1,
    explanation: 'While other Nobel Prizes are awarded in Stockholm, the Nobel Peace Prize is presented in Oslo, Norway.',
    difficulty: 'Hard'
  },
  {
    id: 'gk-wld-006',
    category: 'general-knowledge',
    subject: 'World GK',
    topic: 'Records',
    question: 'Which country is the smallest sovereign nation in the world by both area and population?',
    options: ['Monaco', 'San Marino', 'Vatican City', 'Liechtenstein'],
    correctAnswer: 2,
    explanation: 'Vatican City covers just 0.49 square kilometres inside Rome.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-wld-007',
    category: 'general-knowledge',
    subject: 'World GK',
    topic: 'Nicknames',
    question: 'Which country is famously called the "Land of the Midnight Sun"?',
    options: ['Iceland', 'Norway', 'Switzerland', 'Austria'],
    correctAnswer: 1,
    explanation: 'Northern Norway lies above the Arctic Circle, where the sun stays visible at midnight in summer.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-wld-008',
    category: 'general-knowledge',
    subject: 'World GK',
    topic: 'World Capitals',
    question: 'What is the capital city of Japan?',
    options: ['Kyoto', 'Osaka', 'Tokyo', 'Hiroshima'],
    correctAnswer: 2,
    explanation: 'Tokyo has been Japan’s capital since 1868 (formerly known as Edo).',
    difficulty: 'Easy'
  },
  {
    id: 'gk-wld-009',
    category: 'general-knowledge',
    subject: 'World GK',
    topic: 'UN Headquarters',
    question: 'Where is the main Headquarters of the United Nations (UN) located?',
    options: ['Geneva, Switzerland', 'New York City, USA', 'London, UK', 'Vienna, Austria'],
    correctAnswer: 1,
    explanation: 'The UN Headquarters complex sits along the East River in Manhattan, New York City.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-wld-010',
    category: 'general-knowledge',
    subject: 'World GK',
    topic: 'Global Waterways',
    question: 'Which artificial waterway in Egypt connects the Mediterranean Sea to the Red Sea, cutting Europe-to-Asia shipping distance drastically?',
    options: ['Panama Canal', 'Suez Canal', 'Kiel Canal', 'Grand Canal'],
    correctAnswer: 1,
    explanation: 'Opened in 1869, the 193 km Suez Canal links Port Said and Suez without locks.',
    difficulty: 'Medium'
  },

  // 3. History (10)
  {
    id: 'gk-his-001',
    category: 'general-knowledge',
    subject: 'History',
    topic: 'Ancient Civilizations',
    question: 'Which ancient civilization built the pyramids of Giza near the Nile River?',
    options: ['Mesopotamian', 'Egyptian', 'Indus Valley', 'Greek'],
    correctAnswer: 1,
    explanation: 'The Old Kingdom pharaohs of Ancient Egypt constructed the Great Pyramids at Giza.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-his-002',
    category: 'general-knowledge',
    subject: 'History',
    topic: 'Indian Freedom Movement',
    question: 'On which date did Mahatma Gandhi launch the historic Dandi Salt March in 1930?',
    options: ['26 January 1930', '12 March 1930', '15 August 1930', '8 August 1942'],
    correctAnswer: 1,
    explanation: 'Gandhiji began the 24-day march from Sabarmati Ashram to Dandi on 12 March 1930.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-his-003',
    category: 'general-knowledge',
    subject: 'History',
    topic: 'Medieval India',
    question: 'In which year was Chhatrapati Shivaji Maharaj crowned at Raigad Fort?',
    options: ['1646', '1664', '1674', '1680'],
    correctAnswer: 2,
    explanation: 'Chhatrapati Shivaji Maharaj’s coronation (Rajyabhishek) took place at Raigad Fort on 6 June 1674.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-his-004',
    category: 'general-knowledge',
    subject: 'History',
    topic: 'World History',
    question: 'Who invented the movable-type printing press in Europe around 1440?',
    options: ['Johannes Gutenberg', 'Galileo Galilei', 'Isaac Newton', 'James Watt'],
    correctAnswer: 0,
    explanation: 'Johannes Gutenberg’s mechanical movable-type press sparked a revolution in books and literacy.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-his-005',
    category: 'general-knowledge',
    subject: 'History',
    topic: 'Indian History',
    question: 'Which ancient university in Bihar attracted scholars from China, Korea, and Tibet between the 5th and 12th centuries CE?',
    options: ['Takshashila', 'Nalanda', 'Vallabhi', 'Vikramashila'],
    correctAnswer: 1,
    explanation: 'Nalanda Mahavihara in Bihar was one of the world’s earliest residential universities.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-his-006',
    category: 'general-knowledge',
    subject: 'History',
    topic: 'Modern World History',
    question: 'In which year did the Berlin Wall fall, symbolizing the end of Cold War division in Europe?',
    options: ['1985', '1989', '1993', '1997'],
    correctAnswer: 1,
    explanation: 'Citizens dismantled the Berlin Wall on 9 November 1989, paving the way for German reunification.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-his-007',
    category: 'general-knowledge',
    subject: 'History',
    topic: 'Indian Reformers',
    question: 'Who founded the Satyashodhak Samaj in Pune in 1873 to champion social equality and education?',
    options: ['Mahatma Jyotirao Phule', 'Gopal Krishna Gokhale', 'Raja Ram Mohan Roy', 'Swami Vivekananda'],
    correctAnswer: 0,
    explanation: 'Mahatma Jyotirao Phule founded Satyashodhak Samaj in 1873 to uplift oppressed communities.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-his-008',
    category: 'general-knowledge',
    subject: 'History',
    topic: 'Exploration',
    question: 'Which Portuguese navigator reached Calicut (Kozhikode) in India via the Cape of Good Hope in 1498?',
    options: ['Christopher Columbus', 'Ferdinand Magellan', 'Vasco da Gama', 'Marco Polo'],
    correctAnswer: 2,
    explanation: 'Vasco da Gama arrived at Kappad near Calicut in May 1498.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-his-009',
    category: 'general-knowledge',
    subject: 'History',
    topic: 'Indus Valley',
    question: 'Which Bronze Age Indus Valley city in Gujarat was excavated as an advanced ancient maritime dockyard?',
    options: ['Lothal', 'Mohenjo-daro', 'Kalibangan', 'Pataliputra'],
    correctAnswer: 0,
    explanation: 'Lothal in Gujarat featured one of the world’s earliest brick-lined tidal dockyards around 2400 BCE.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-his-010',
    category: 'general-knowledge',
    subject: 'History',
    topic: 'Mauryan Empire',
    question: 'Which Mauryan Emperor renounced warfare after the devastating Kalinga War and spread messages of peace and Dharma on rock edicts?',
    options: ['Chandragupta Maurya', 'Bindusara', 'Emperor Ashoka', 'Harshavardhana'],
    correctAnswer: 2,
    explanation: 'Ashoka the Great carved edicts across the Indian subcontinent promoting tolerance, medical care, and non-violence.',
    difficulty: 'Easy'
  },

  // 4. Geography (10)
  {
    id: 'gk-geo-001',
    category: 'general-knowledge',
    subject: 'Geography',
    topic: 'Oceans & Continents',
    question: 'Which is the deepest oceanic trench on Earth, located in the western Pacific Ocean?',
    options: ['Java Trench', 'Puerto Rico Trench', 'Mariana Trench', 'Tonga Trench'],
    correctAnswer: 2,
    explanation: 'Challenger Deep in the Mariana Trench plunges nearly 11,000 metres below sea level.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-geo-002',
    category: 'general-knowledge',
    subject: 'Geography',
    topic: 'Rivers',
    question: 'Which river is known as "Dakshin Ganga" (Ganga of the South) and originates at Trimbakeshwar in Maharashtra?',
    options: ['Krishna', 'Kaveri', 'Godavari', 'Tungabhadra'],
    correctAnswer: 2,
    explanation: 'The Godavari originates in Nashik district, Maharashtra and is the longest peninsular river in India.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-geo-003',
    category: 'general-knowledge',
    subject: 'Geography',
    topic: 'Mountains',
    question: 'Which is the longest continental mountain range in the world, stretching along western South America?',
    options: ['Himalayas', 'Rockies', 'Andes', 'Alps'],
    correctAnswer: 2,
    explanation: 'The Andes span roughly 7,000 km across seven South American countries.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-geo-004',
    category: 'general-knowledge',
    subject: 'Geography',
    topic: 'Deserts',
    question: 'Which is the largest hot desert in the world?',
    options: ['Gobi Desert', 'Thar Desert', 'Sahara Desert', 'Kalahari Desert'],
    correctAnswer: 2,
    explanation: 'The Sahara Desert stretches across roughly 9.2 million sq km of North Africa.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-geo-005',
    category: 'general-knowledge',
    subject: 'Geography',
    topic: 'Waterfalls',
    question: 'Which waterfall in Venezuela is the world’s highest uninterrupted waterfall?',
    options: ['Niagara Falls', 'Victoria Falls', 'Angel Falls', 'Jog Falls'],
    correctAnswer: 2,
    explanation: 'Angel Falls (Salto Ángel) drops 979 metres from Auyán-tepui mountain.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-geo-006',
    category: 'general-knowledge',
    subject: 'Geography',
    topic: 'Indian Geography',
    question: 'Which city in India is famously known as the "Orange City" and serves as the geographical centre zero-mile marker?',
    options: ['Pune', 'Nagpur', 'Nashik', 'Indore'],
    correctAnswer: 1,
    explanation: 'Nagpur in Maharashtra is renowned for Nagpur oranges and houses the historic Zero Mile Stone.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-geo-007',
    category: 'general-knowledge',
    subject: 'Geography',
    topic: 'Islands',
    question: 'What is the world’s largest island (not counting continental Australia)?',
    options: ['Madagascar', 'Greenland', 'Borneo', 'New Guinea'],
    correctAnswer: 1,
    explanation: 'Greenland covers approximately 2.16 million square kilometres.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-geo-008',
    category: 'general-knowledge',
    subject: 'Geography',
    topic: 'Tectonics',
    question: 'What is the horseshoe-shaped zone around the Pacific Ocean known for frequent earthquakes and active volcanoes?',
    options: ['Mid-Atlantic Ridge', 'Ring of Fire', 'Great Rift Valley', 'Roaring Forties'],
    correctAnswer: 1,
    explanation: 'About 75% of the world’s active volcanoes lie along the Pacific Ring of Fire.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-geo-009',
    category: 'general-knowledge',
    subject: 'Geography',
    topic: 'Tropic of Cancer',
    question: 'How many Indian states does the Tropic of Cancer (23.5° North latitude) pass through?',
    options: ['4', '6', '8', '12'],
    correctAnswer: 2,
    explanation: 'The Tropic of Cancer passes through 8 states: Gujarat, Rajasthan, MP, Chhattisgarh, Jharkhand, West Bengal, Tripura, and Mizoram.',
    difficulty: 'Hard'
  },
  {
    id: 'gk-geo-010',
    category: 'general-knowledge',
    subject: 'Geography',
    topic: 'Indian Straits',
    question: 'Which narrow strait separates southern India (Tamil Nadu) from northern Sri Lanka?',
    options: ['Malacca Strait', 'Palk Strait', 'Gibraltar Strait', 'Bering Strait'],
    correctAnswer: 1,
    explanation: 'The Palk Strait connects the Bay of Bengal with Palk Bay and the Gulf of Mannar.',
    difficulty: 'Medium'
  },

  // 5. Science (10)
  {
    id: 'gk-sci-001',
    category: 'general-knowledge',
    subject: 'Science',
    topic: 'Chemistry',
    question: 'What is the chemical symbol for Gold on the Periodic Table?',
    options: ['Gd', 'Go', 'Au', 'Ag'],
    correctAnswer: 2,
    explanation: 'Au comes from the Latin word for gold, "aurum" (whereas Ag is silver, "argentum").',
    difficulty: 'Easy'
  },
  {
    id: 'gk-sci-002',
    category: 'general-knowledge',
    subject: 'Science',
    topic: 'Human Body',
    question: 'How many bones are present in a healthy adult human skeleton?',
    options: ['106', '206', '256', '306'],
    correctAnswer: 1,
    explanation: 'Babies are born with around 270–300 soft bones that fuse over childhood down to 206 adult bones.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-sci-003',
    category: 'general-knowledge',
    subject: 'Science',
    topic: 'Earth Atmosphere',
    question: 'Which gas makes up roughly 78% of Earth’s dry atmosphere?',
    options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Argon'],
    correctAnswer: 1,
    explanation: 'Earth’s atmosphere is about 78% Nitrogen (N₂), 21% Oxygen (O₂), and 1% Argon and trace gases.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-sci-004',
    category: 'general-knowledge',
    subject: 'Science',
    topic: 'Physics Units',
    question: 'What is the SI unit used to measure electrical resistance?',
    options: ['Volt', 'Ampere', 'Ohm (Ω)', 'Watt'],
    correctAnswer: 2,
    explanation: 'Named after physicist Georg Simon Ohm, resistance R = Voltage / Current is measured in Ohms (Ω).',
    difficulty: 'Easy'
  },
  {
    id: 'gk-sci-005',
    category: 'general-knowledge',
    subject: 'Science',
    topic: 'Biology Cell',
    question: 'Which organelle inside plant and animal cells is popularly called the "Powerhouse of the Cell" because it generates ATP energy?',
    options: ['Ribosome', 'Mitochondria', 'Golgi body', 'Vacuole'],
    correctAnswer: 1,
    explanation: 'Mitochondria carry out aerobic cellular respiration to produce ATP molecules.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-sci-006',
    category: 'general-knowledge',
    subject: 'Science',
    topic: 'Speed of Light',
    question: 'Approximately how fast does light travel through a vacuum?',
    options: ['3,000 km/s', '30,000 km/s', '300,000 km/s (3 × 10⁸ m/s)', '3,000,000 km/s'],
    correctAnswer: 2,
    explanation: 'Sunlight travelling at ~299,792 km/s takes roughly 8 minutes 20 seconds to reach Earth.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-sci-007',
    category: 'general-knowledge',
    subject: 'Science',
    topic: 'Human Blood',
    question: 'Which blood type is widely known as the "Universal Red Cell Donor" in emergency transfusions?',
    options: ['AB Positive', 'O Negative', 'B Positive', 'A Negative'],
    correctAnswer: 1,
    explanation: 'O-negative red blood cells lack A, B, and Rh antigens, minimizing immune reactions.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-sci-008',
    category: 'general-knowledge',
    subject: 'Science',
    topic: 'Metals & Liquids',
    question: 'Which is the only metallic element that exists as a shiny liquid at standard room temperature (25°C)?',
    options: ['Sodium', 'Mercury', 'Aluminium', 'Zinc'],
    correctAnswer: 1,
    explanation: 'Mercury melts at −38.8°C; gallium melts slightly above room temp (~29.8°C) in your hand.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-sci-009',
    category: 'general-knowledge',
    subject: 'Science',
    topic: 'Vitamins',
    question: 'Deficiency of Vitamin C (Ascorbic Acid), abundant in amla and citrus fruits, causes which bleeding-gum condition?',
    options: ['Rickets', 'Scurvy', 'Goitre', 'Beriberi'],
    correctAnswer: 1,
    explanation: 'Vitamin C is required for collagen synthesis; sailors historically suffered scurvy without fresh citrus.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-sci-010',
    category: 'general-knowledge',
    subject: 'Science',
    topic: 'Sound Waves',
    question: 'Why can astronauts floating outside a space station NOT hear loud claps through open outer space without radio headsets?',
    options: [
      'Helmets absorb noise',
      'Sound is a mechanical wave requiring air or solid molecules to travel, and space is a near-vacuum',
      'Space is too cold for sound',
      'Microgravity slows eardrums'
    ],
    correctAnswer: 1,
    explanation: 'Unlike electromagnetic light waves, sound waves cannot propagate through a vacuum.',
    difficulty: 'Easy'
  },

  // 6. Current Affairs (10)
  {
    id: 'gk-cur-001',
    category: 'general-knowledge',
    subject: 'Current Affairs',
    topic: 'Indian Space Missions',
    question: 'What is the name of India’s first dedicated solar observation mission stationed at Lagrange Point L1?',
    options: ['Surya-1', 'Aditya-L1', 'Pragyan', 'Gaganyaan-1'],
    correctAnswer: 1,
    explanation: 'ISRO launched Aditya-L1 in September 2023 to study the Sun’s corona and solar winds.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-cur-002',
    category: 'general-knowledge',
    subject: 'Current Affairs',
    topic: 'Infrastructure',
    question: 'Which sea bridge in Mumbai, inaugurated in January 2024, became India’s longest sea bridge at 21.8 km?',
    options: ['Bandra-Worli Sea Link', 'Atal Setu (MTHL)', 'Pamban Bridge', 'Bogibeel Bridge'],
    correctAnswer: 1,
    explanation: 'Mumbai Trans Harbour Link (Atal Bihari Vajpayee Sewri-Nhava Sheva Atal Setu) spans 21.8 km.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-cur-003',
    category: 'general-knowledge',
    subject: 'Current Affairs',
    topic: 'Digital Public Infrastructure',
    question: 'What does UPI stand for in India’s real-time digital payments ecosystem?',
    options: [
      'Universal Payment Index',
      'Unified Payments Interface',
      'United Personal Identity',
      'Urban Payment Integration'
    ],
    correctAnswer: 1,
    explanation: 'Unified Payments Interface (UPI), developed by NPCI, powers instant bank-to-bank mobile payments.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-cur-004',
    category: 'general-knowledge',
    subject: 'Current Affairs',
    topic: 'International Summits',
    question: 'Which regional group was admitted as a permanent member of the G20 during India’s 2023 G20 Presidency in New Delhi?',
    options: ['ASEAN', 'African Union', 'SAARC', 'Arab League'],
    correctAnswer: 1,
    explanation: 'The 55-nation African Union became a permanent G20 member at the September 2023 New Delhi Summit.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-cur-005',
    category: 'general-knowledge',
    subject: 'Current Affairs',
    topic: 'Global Culture',
    question: 'Which annual international observance adopted by the UN takes place on 21 June every year?',
    options: ['World Environment Day', 'International Day of Yoga', 'Earth Day', 'World Water Day'],
    correctAnswer: 1,
    explanation: 'Since 2015, 21 June (summer solstice) is celebrated globally as International Day of Yoga.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-cur-006',
    category: 'general-knowledge',
    subject: 'Current Affairs',
    topic: 'Science Milestones',
    question: 'What is the name of the rover deployed by Chandrayaan-3 on the lunar surface?',
    options: ['Vikram', 'Pragyan', 'Dhruv', 'Rohini'],
    correctAnswer: 1,
    explanation: 'Vikram was the lander and Pragyan was the six-wheeled lunar rover of Chandrayaan-3.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-cur-007',
    category: 'general-knowledge',
    subject: 'Current Affairs',
    topic: 'Clean Energy',
    question: 'Where is the headquarters of the International Solar Alliance (ISA), co-founded by India and France?',
    options: ['Paris', 'Gurugram, India', 'Nairobi', 'Abu Dhabi'],
    correctAnswer: 1,
    explanation: 'The International Solar Alliance Secretariat is headquartered in Gurugram, Haryana.',
    difficulty: 'Hard'
  },
  {
    id: 'gk-cur-008',
    category: 'general-knowledge',
    subject: 'Current Affairs',
    topic: 'Global Diplomacy',
    question: 'How many founding members originally expanded BRICS into BRICS+ in January 2024 by adding new partner nations?',
    options: ['4 original members', '5 original members (Brazil, Russia, India, China, South Africa)', '6 original members', '8 original members'],
    correctAnswer: 1,
    explanation: 'BRICS originally comprised Brazil, Russia, India, China, and South Africa before welcoming new members.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-cur-009',
    category: 'general-knowledge',
    subject: 'Current Affairs',
    topic: 'National Space Day',
    question: 'India officially celebrates National Space Day every year on 23 August to commemorate:',
    options: [
      'Launch of Aryabhata in 1975',
      'Chandrayaan-3 Vikram lander’s historic touchdown near the Moon’s South Pole in 2023',
      'First test of Agni missile',
      'Inauguration of Thumba station'
    ],
    correctAnswer: 1,
    explanation: 'India became the first nation to achieve a soft landing near the lunar South Pole on 23 August 2023 (Shiv Shakti Point).',
    difficulty: 'Easy'
  },
  {
    id: 'gk-cur-010',
    category: 'general-knowledge',
    subject: 'Current Affairs',
    topic: 'Olympic Host',
    question: 'Which American city is scheduled to host the 2028 Summer Olympic and Paralympic Games?',
    options: ['Chicago', 'Los Angeles', 'New York', 'Miami'],
    correctAnswer: 1,
    explanation: 'Los Angeles (LA28) will host its third Summer Olympics in 2028 (after 1932 and 1984), featuring Cricket T20.',
    difficulty: 'Easy'
  },

  // 7. Indian Constitution (8)
  {
    id: 'gk-con-001',
    category: 'general-knowledge',
    subject: 'Indian Constitution',
    topic: 'Drafting Committee',
    question: 'Who served as the Chairman of the Drafting Committee of the Indian Constitution, revered as its Chief Architect?',
    options: ['Dr. Rajendra Prasad', 'Dr. B. R. Ambedkar', 'Sardar Vallabhbhai Patel', 'C. Rajagopalachari'],
    correctAnswer: 1,
    explanation: 'Dr. Bhimrao Ramji Ambedkar guided the Drafting Committee through exhaustive debates to frame India’s Constitution.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-con-002',
    category: 'general-knowledge',
    subject: 'Indian Constitution',
    topic: 'Adoption & Enforcement',
    question: 'On which exact date was the Constitution of India adopted by the Constituent Assembly (celebrated as Constitution Day)?',
    options: ['15 August 1947', '26 November 1949', '26 January 1950', '2 October 1948'],
    correctAnswer: 1,
    explanation: 'Adopted on 26 November 1949, the Constitution came into full force two months later on 26 January 1950 (Republic Day).',
    difficulty: 'Easy'
  },
  {
    id: 'gk-con-003',
    category: 'general-knowledge',
    subject: 'Indian Constitution',
    topic: 'Fundamental Rights',
    question: 'Which Article of the Indian Constitution did Dr. B. R. Ambedkar call the "Heart and Soul of the Constitution" because it empowers citizens to petition the Supreme Court directly for Fundamental Rights?',
    options: ['Article 14', 'Article 19', 'Article 32 (Right to Constitutional Remedies)', 'Article 370'],
    correctAnswer: 2,
    explanation: 'Article 32 empowers the Supreme Court to issue writs (Habeas Corpus, Mandamus, etc.) enforcing Fundamental Rights.',
    difficulty: 'Hard'
  },
  {
    id: 'gk-con-004',
    category: 'general-knowledge',
    subject: 'Indian Constitution',
    topic: 'Parliament Structure',
    question: 'What is the maximum strength of elected members in India’s Lok Sabha (House of the People) today?',
    options: ['250', '543', '600', '400'],
    correctAnswer: 1,
    explanation: 'After abolishing the two nominated Anglo-Indian seats (104th Amendment), the Lok Sabha has 543 directly elected seats.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-con-005',
    category: 'general-knowledge',
    subject: 'Indian Constitution',
    topic: 'Preamble Ideals',
    question: 'Which three words were inserted into the Preamble of the Indian Constitution by the 42nd Constitutional Amendment Act of 1976?',
    options: [
      'Federal, Union, Parliamentary',
      'Socialist, Secular, and Integrity',
      'Wealth, Power, Harmony',
      'Free, Modern, United'
    ],
    correctAnswer: 1,
    explanation: 'The 42nd Amendment expanded "Sovereign Democratic Republic" to "Sovereign Socialist Secular Democratic Republic" and added "Integrity".',
    difficulty: 'Hard'
  },
  {
    id: 'gk-con-006',
    category: 'general-knowledge',
    subject: 'Indian Constitution',
    topic: 'Voting Age',
    question: 'Which Constitutional Amendment lowered India’s minimum voting age in general elections from 21 years to 18 years?',
    options: ['44th Amendment', '61st Amendment (1988/1989)', '73rd Amendment', '86th Amendment'],
    correctAnswer: 1,
    explanation: 'The 61st Amendment lowered the voting age under Article 326 to empower young citizens at age 18.',
    difficulty: 'Hard'
  },
  {
    id: 'gk-con-007',
    category: 'general-knowledge',
    subject: 'Indian Constitution',
    topic: 'Right to Education',
    question: 'Under Article 21A of the Indian Constitution, free and compulsory education is a Fundamental Right for all children aged:',
    options: ['3 to 10 years', '6 to 14 years', '10 to 18 years', '5 to 12 years'],
    correctAnswer: 1,
    explanation: 'Added by the 86th Amendment (2002), Article 21A guarantees elementary schooling for every child aged 6 to 14.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-con-008',
    category: 'general-knowledge',
    subject: 'Indian Constitution',
    topic: 'Original Calligrapher',
    question: 'Who handwritten-calligraphed the original English manuscript of the Indian Constitution in flowing italic style?',
    options: ['Nandalal Bose', 'Prem Behari Narain Raizada', 'M. F. Husain', 'Raja Ravi Varma'],
    correctAnswer: 1,
    explanation: 'Prem Behari Narain Raizada hand-lettered the entire Constitution without charging any fee, asking only to sign his grandfather’s name alongside his.',
    difficulty: 'Hard'
  },

  // 8. Famous Personalities (8)
  {
    id: 'gk-per-001',
    category: 'general-knowledge',
    subject: 'Famous Personalities',
    topic: 'Missile Man of India',
    question: 'Which aerospace scientist served as India’s 11th President and was affectionately known as the "Missile Man of India"?',
    options: ['Dr. Homi Bhabha', 'Dr. A. P. J. Abdul Kalam', 'Dr. Vikram Sarabhai', 'C. V. Raman'],
    correctAnswer: 1,
    explanation: 'Dr. A. P. J. Abdul Kalam led SLV-3, Agni, and Prithvi programmes before becoming the beloved "People’s President".',
    difficulty: 'Easy'
  },
  {
    id: 'gk-per-002',
    category: 'general-knowledge',
    subject: 'Famous Personalities',
    topic: 'Indian Physics Nobel',
    question: 'Who became the first Asian scientist to win the Nobel Prize in Physics in 1930 for discovering light scattering ("Raman Effect")?',
    options: ['Satyendra Nath Bose', 'Sir C. V. Raman', 'Jagadish Chandra Bose', 'Subrahmanyan Chandrasekhar'],
    correctAnswer: 1,
    explanation: 'C. V. Raman discovered the Raman Effect on 28 February 1928—celebrated annually as India’s National Science Day.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-per-003',
    category: 'general-knowledge',
    subject: 'Famous Personalities',
    topic: 'Mathematics Prodigy',
    question: 'India celebrates National Mathematics Day on 22 December to honour which self-taught mathematical genius from Tamil Nadu?',
    options: ['Aryabhata', 'Srinivasa Ramanujan', 'Bhaskaracharya', 'Shakuntala Devi'],
    correctAnswer: 1,
    explanation: 'Srinivasa Ramanujan produced nearly 3,900 groundbreaking theorems in number theory, infinite series, and mock theta functions.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-per-004',
    category: 'general-knowledge',
    subject: 'Famous Personalities',
    topic: 'Women’s Education Pioneer',
    question: 'Who opened India’s first modern girls’ school in Pune at Bhide Wada in 1848 alongside Jyotirao Phule?',
    options: ['Kasturba Gandhi', 'Savitribai Phule', 'Anandibai Joshi', 'Sarojini Naidu'],
    correctAnswer: 1,
    explanation: 'Savitribai Phule is celebrated as India’s first female teacher and a courageous pioneer of women’s education.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-per-005',
    category: 'general-knowledge',
    subject: 'Famous Personalities',
    topic: 'Science Twin Nobel',
    question: 'Who remains the ONLY person in history to win Nobel Prizes in TWO different scientific fields (Physics and Chemistry)?',
    options: ['Albert Einstein', 'Marie Curie', 'Rosalind Franklin', 'Linus Pauling'],
    correctAnswer: 1,
    explanation: 'Marie Skłodowska Curie won the 1903 Nobel Prize in Physics (radiation) and 1911 Nobel Prize in Chemistry (radium & polonium).',
    difficulty: 'Easy'
  },
  {
    id: 'gk-per-006',
    category: 'general-knowledge',
    subject: 'Famous Personalities',
    topic: 'Father of Indian Space',
    question: 'Who established INCOSPAR (precursor to ISRO) in 1962 and is known as the "Father of the Indian Space Programme"?',
    options: ['Satish Dhawan', 'Dr. Vikram Sarabhai', 'Udupi Ramachandra Rao', 'K. Sivan'],
    correctAnswer: 1,
    explanation: 'Dr. Vikram Sarabhai set up Thumba Equatorial Rocket Launching Station and envisioned satellites serving Indian villages.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-per-007',
    category: 'general-knowledge',
    subject: 'Famous Personalities',
    topic: 'Civil Rights Leader',
    question: 'Who spent 27 years imprisoned on Robben Island and elsewhere before ending Apartheid to become South Africa’s first Black President?',
    options: ['Desmond Tutu', 'Nelson Mandela', 'Kwame Nkrumah', 'Kofi Annan'],
    correctAnswer: 1,
    explanation: 'Nelson Mandela ("Madiba") led South Africa’s peaceful transition to multiracial democracy in 1994.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-per-008',
    category: 'general-knowledge',
    subject: 'Famous Personalities',
    topic: 'Aviation Pioneer',
    question: 'Who founded India’s first commercial airline Tata Airlines in 1932 and piloted the inaugural mail flight from Karachi to Bombay?',
    options: ['G. D. Birla', 'J. R. D. Tata', 'Jamsetji Tata', 'Vikram Seth'],
    correctAnswer: 1,
    explanation: 'Jehangir Ratanji Dadabhoy Tata obtained India’s very first pilot licence (#1) and pioneered Indian civil aviation.',
    difficulty: 'Medium'
  },

  // 9. Inventions and Discoveries (8)
  {
    id: 'gk-inv-001',
    category: 'general-knowledge',
    subject: 'Inventions and Discoveries',
    topic: 'Medicine',
    question: 'Who accidentally discovered the world’s first true antibiotic, Penicillin, from mould in 1928?',
    options: ['Louis Pasteur', 'Sir Alexander Fleming', 'Edward Jenner', 'Robert Koch'],
    correctAnswer: 1,
    explanation: 'Penicillium notatum mould contaminated Alexander Fleming’s Petri dish, killing surrounding Staphylococcus bacteria.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-inv-002',
    category: 'general-knowledge',
    subject: 'Inventions and Discoveries',
    topic: 'Communication',
    question: 'Who was granted the landmark 1876 patent for inventing the practical Telephone?',
    options: ['Thomas Edison', 'Alexander Graham Bell', 'Nikola Tesla', 'Guglielmo Marconi'],
    correctAnswer: 1,
    explanation: 'Bell spoke the famous words "Mr. Watson—come here—I want to see you" over the first working telephone line.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-inv-003',
    category: 'general-knowledge',
    subject: 'Inventions and Discoveries',
    topic: 'Aviation',
    question: 'Which American brothers achieved the first sustained, controlled, powered heavier-than-air aeroplane flight at Kitty Hawk in 1903?',
    options: ['Lumière Brothers', 'Orville and Wilbur Wright', 'Montgolfier Brothers', 'Grimm Brothers'],
    correctAnswer: 1,
    explanation: 'The Wright Flyer stayed airborne for 12 seconds (36 m) on its historic first flight on 17 December 1903.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-inv-004',
    category: 'general-knowledge',
    subject: 'Inventions and Discoveries',
    topic: 'Vaccination',
    question: 'Which English physician pioneered the world’s first successful Vaccine (against Smallpox) in 1796 using harmless cowpox inoculation?',
    options: ['Jonas Salk', 'Edward Jenner', 'Joseph Lister', 'William Harvey'],
    correctAnswer: 1,
    explanation: 'Edward Jenner’s discovery eventually led to the total global eradication of smallpox in 1980.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-inv-005',
    category: 'general-knowledge',
    subject: 'Inventions and Discoveries',
    topic: 'Medical Imaging',
    question: 'Which German physicist discovered X-rays in 1895, earning the very first Nobel Prize in Physics in 1901?',
    options: ['Max Planck', 'Wilhelm Conrad Röntgen', 'Heinrich Hertz', 'Werner Heisenberg'],
    correctAnswer: 1,
    explanation: 'Röntgen photographed the bones inside his wife’s hand, revolutionizing non-invasive medical diagnostics.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-inv-006',
    category: 'general-knowledge',
    subject: 'Inventions and Discoveries',
    topic: 'Electrical Grid',
    question: 'Which Serbian-American inventor championed Alternating Current (AC) induction motors and polyphase power transmission?',
    options: ['Thomas Edison', 'Nikola Tesla', 'Michael Faraday', 'Alessandro Volta'],
    correctAnswer: 1,
    explanation: 'Nikola Tesla’s AC system allows high-voltage electricity to travel efficiently across hundreds of kilometres.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-inv-007',
    category: 'general-knowledge',
    subject: 'Inventions and Discoveries',
    topic: 'Wireless Radio',
    question: 'Which Indian polymath demonstrated wireless radio-wave signalling in Calcutta in 1895—years before Marconi’s commercial patent—and also invented the Crescograph to study plants?',
    options: ['Meghnad Saha', 'Sir Jagadish Chandra Bose', 'Prafulla Chandra Ray', 'S. Chandrasekhar'],
    correctAnswer: 1,
    explanation: 'J. C. Bose pioneered millimetre-wave semiconductor detectors and proved plants respond electrically to stimuli.',
    difficulty: 'Hard'
  },
  {
    id: 'gk-inv-008',
    category: 'general-knowledge',
    subject: 'Inventions and Discoveries',
    topic: 'Web Protocol',
    question: 'What foundational trio of technologies did Tim Berners-Lee release in 1989–1991 to create the World Wide Web?',
    options: ['Bluetooth, NFC, USB', 'HTTP, HTML, and URLs', 'Linux, Git, Docker', 'CPU, RAM, BIOS'],
    correctAnswer: 1,
    explanation: 'Berners-Lee gifted the open web standards royalty-free to humanity.',
    difficulty: 'Easy'
  },

  // 10. Space and Universe (8)
  {
    id: 'gk-spc-001',
    category: 'general-knowledge',
    subject: 'Space and Universe',
    topic: 'Solar System Extremes',
    question: 'Which planet in our Solar System is the hottest on average (~465°C) due to a thick, runaway carbon-dioxide greenhouse atmosphere?',
    options: ['Mercury', 'Venus', 'Mars', 'Jupiter'],
    correctAnswer: 1,
    explanation: 'Although Mercury sits closer to the Sun, Venus’s dense CO₂ blanket traps heat fiercely hot enough to melt lead.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-spc-002',
    category: 'general-knowledge',
    subject: 'Space and Universe',
    topic: 'Planetary Moons',
    question: 'Which enormous volcano on Mars stands roughly three times taller than Mount Everest (~21.9 km high)?',
    options: ['Mauna Kea', 'Olympus Mons', 'Valles Marineris', 'Caloris Basin'],
    correctAnswer: 1,
    explanation: 'Olympus Mons is the largest known shield volcano in the Solar System.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-spc-003',
    category: 'general-knowledge',
    subject: 'Space and Universe',
    topic: 'First Astronauts',
    question: 'Who became the first human to travel into outer space in April 1961 aboard Vostok 1?',
    options: ['Neil Armstrong', 'Yuri Gagarin', 'Buzz Aldrin', 'Alan Shepard'],
    correctAnswer: 1,
    explanation: 'Soviet cosmonaut Yuri Gagarin completed one orbit of Earth on 12 April 1961.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-spc-004',
    category: 'general-knowledge',
    subject: 'Space and Universe',
    topic: 'India in Space',
    question: 'Who became the first Indian citizen to fly into outer space in April 1984 aboard Soyuz T-11?',
    options: ['Kalpana Chawla', 'Wing Commander Rakesh Sharma', 'Sunita Williams', 'Ravish Malhotra'],
    correctAnswer: 1,
    explanation: 'When asked how India looked from space, Rakesh Sharma famously replied, "Saare Jahan Se Achha!"',
    difficulty: 'Easy'
  },
  {
    id: 'gk-spc-005',
    category: 'general-knowledge',
    subject: 'Space and Universe',
    topic: 'Giant Planets',
    question: 'Which gas giant has the iconic Great Red Spot—a colossal anticyclonic storm larger than Earth itself?',
    options: ['Saturn', 'Jupiter', 'Uranus', 'Neptune'],
    correctAnswer: 1,
    explanation: 'Jupiter’s Great Red Spot has been observed swirling continuously for over 300 years.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-spc-006',
    category: 'general-knowledge',
    subject: 'Space and Universe',
    topic: 'Deep-Space Observatories',
    question: 'Launched on 25 December 2021, which infrared space telescope sits 1.5 million km away at L2 peering back at the earliest galaxies?',
    options: ['Hubble Telescope', 'James Webb Space Telescope (JWST)', 'Chandra Observatory', 'Voyager 1'],
    correctAnswer: 1,
    explanation: 'JWST’s 6.5-metre gold-coated segmented beryllium mirror captures ancient redshifted infrared light.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-spc-007',
    category: 'general-knowledge',
    subject: 'Space and Universe',
    topic: 'Light Year',
    question: 'What quantity does one "Light-Year" measure in astronomy?',
    options: [
      'A unit of time (365 days)',
      'The distance light travels in a vacuum during one Earth year (~9.46 trillion km)',
      'Brightness of a star',
      'Mass of a black hole'
    ],
    correctAnswer: 1,
    explanation: 'Proxima Centauri, our Sun’s nearest stellar neighbour, lies 4.24 light-years away.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-spc-008',
    category: 'general-knowledge',
    subject: 'Space and Universe',
    topic: 'Voyager Record',
    question: 'Which human-made spacecraft launched in 1977 holds the distance record as the farthest object from Earth, cruising through interstellar space?',
    options: ['Apollo 11', 'Voyager 1', 'Cassini', 'New Horizons'],
    correctAnswer: 1,
    explanation: 'Over 24 billion km away, Voyager 1 carries the Golden Record filled with music, greetings, and Earth’s location.',
    difficulty: 'Medium'
  },

  // 11. World Records (8)
  {
    id: 'gk-rec-001',
    category: 'general-knowledge',
    subject: 'World Records',
    topic: 'Tallest Skyscraper',
    question: 'Standing at 828 metres (163 floors) in Dubai, which skyscraper remains the tallest man-made structure in the world?',
    options: ['Shanghai Tower', 'Burj Khalifa', 'Taipei 101', 'Petronas Twin Towers'],
    correctAnswer: 1,
    explanation: 'Completed in 2010 in Dubai, Burj Khalifa holds records for tallest building and highest outdoor observation deck.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-rec-002',
    category: 'general-knowledge',
    subject: 'World Records',
    topic: 'Tallest Statue',
    question: 'Measuring 182 metres in height on the Narmada River in Gujarat, what is the tallest statue in the world?',
    options: ['Statue of Liberty', 'Statue of Unity (Sardar Vallabhbhai Patel)', 'Spring Temple Buddha', 'Christ the Redeemer'],
    correctAnswer: 1,
    explanation: 'Unveiled in 2018 at Kevadia (Ekta Nagar), the Statue of Unity stands nearly twice as tall as the Statue of Liberty.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-rec-003',
    category: 'general-knowledge',
    subject: 'World Records',
    topic: 'Living Mammals',
    question: 'What is the largest and heaviest animal known to have ever lived on Earth—heavier than even the biggest dinosaurs?',
    options: ['African Bush Elephant', 'Antarctic Blue Whale', 'Colossal Squid', 'Giraffe'],
    correctAnswer: 1,
    explanation: 'Adult Blue Whales can exceed 30 metres in length and weigh up to 180–200 metric tonnes.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-rec-004',
    category: 'general-knowledge',
    subject: 'World Records',
    topic: 'High Railway Bridge',
    question: 'Towering 359 metres above the river bed in Jammu & Kashmir, which bridge is the world’s highest railway arch bridge?',
    options: ['Howrah Bridge', 'Chenab Rail Bridge', 'Godavari Arch Bridge', 'Millau Viaduct'],
    correctAnswer: 1,
    explanation: 'The Chenab Rail Bridge spans 1,315 m across the Chenab gorge, standing 35 m higher than the Eiffel Tower.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-rec-005',
    category: 'general-knowledge',
    subject: 'World Records',
    topic: 'Fastest Land Animal',
    question: 'Which mammal can accelerate from 0 to ~100 km/h in about 3 seconds, holding the land speed record?',
    options: ['Pronghorn Antelope', 'Cheetah', 'Greyhound', 'Thomson’s Gazelle'],
    correctAnswer: 1,
    explanation: 'Flexible spines and non-retractable cleat-like claws propel Cheetahs to top bursts around 110–120 km/h.',
    difficulty: 'Easy'
  },
  {
    id: 'gk-rec-006',
    category: 'general-knowledge',
    subject: 'World Records',
    topic: 'Tallest Trees',
    question: 'Coastal Redwood (Sequoia sempervirens) trees like Hyperion in California hold the record as the:',
    options: ['Fastest-blooming herbs', 'World’s tallest living trees (reaching 115+ metres)', 'Smallest dwarf shrubs', 'Deepest ocean kelp'],
    correctAnswer: 1,
    explanation: 'Hyperion stands nearly 116 metres tall, towering above modern 35-storey buildings.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-rec-007',
    category: 'general-knowledge',
    subject: 'World Records',
    topic: 'Wettest Place',
    question: 'Which village in the East Khasi Hills of Meghalaya holds the Guinness record as the wettest inhabited place on Earth by average annual rainfall?',
    options: ['Cherrapunji', 'Mawsynram', 'Mahabaleshwar', 'Agumbe'],
    correctAnswer: 1,
    explanation: 'Mawsynram averages roughly 11,872 mm of monsoon rain per year funnelled up the Khasi hillside.',
    difficulty: 'Medium'
  },
  {
    id: 'gk-rec-008',
    category: 'general-knowledge',
    subject: 'World Records',
    topic: 'Longest Highway Tunnel',
    question: 'Inaugurated at over 3,000 metres elevation in Himachal Pradesh, which 9.02-km tunnel is the world’s longest single-tube highway tunnel above 10,000 feet?',
    options: ['Jawahar Tunnel', 'Atal Tunnel (Rohtang)', 'Zojila Tunnel', 'Sela Tunnel'],
    correctAnswer: 1,
    explanation: 'The Atal Tunnel connects Manali to Lahaul-Spiti year-round beneath the Pir Panjal range.',
    difficulty: 'Medium'
  }
];

module.exports = GENERAL_KNOWLEDGE_QUESTIONS;
