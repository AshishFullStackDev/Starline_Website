// Zone 2: Resort & Hotel Arena — 100 Verified Unique Questions
// Subtopics: World Tourism, Famous Tourist Destinations, Indian Tourism,
// Hotel & Hospitality Knowledge, Food & Cuisine, Travel Trivia,
// Luxury Resorts, Famous Hotels, Identify the Destination,
// Guess the Famous Landmark, Family Fun Quiz, Travel Riddles

const RESORT_HOTEL_QUESTIONS = [
  // World Tourism (9)
  {
    id: 'rsh-wt-001',
    category: 'resort-hotel',
    subject: 'World Tourism',
    topic: 'Global Tourism Hubs',
    question: 'Which European country consistently ranks as the most visited international tourist destination by annual arrivals?',
    options: ['Spain', 'France', 'Italy', 'Greece'],
    correctAnswer: 1,
    explanation: 'France welcomes more international tourist arrivals annually than any other country, led by Paris, the French Riviera, and the Loire Valley.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-wt-002',
    category: 'resort-hotel',
    subject: 'World Tourism',
    topic: 'Natural Wonders',
    question: 'Which island nation is famous for geothermal lagoons like the Blue Lagoon and views of the Northern Lights?',
    options: ['Ireland', 'Iceland', 'New Zealand', 'Fiji'],
    correctAnswer: 1,
    explanation: 'Iceland sits along the Mid-Atlantic Ridge, creating geothermal hot springs alongside auroral night skies.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-wt-003',
    category: 'resort-hotel',
    subject: 'World Tourism',
    topic: 'UNESCO World Heritage',
    question: 'Angkor Wat, the largest religious monument in the world, draws millions of travellers to which Southeast Asian country?',
    options: ['Thailand', 'Cambodia', 'Vietnam', 'Laos'],
    correctAnswer: 1,
    explanation: 'Angkor Wat stands in Siem Reap Province, Cambodia, and is a 12th-century architectural masterpiece.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-wt-004',
    category: 'resort-hotel',
    subject: 'World Tourism',
    topic: 'Island Resorts',
    question: 'Which Indonesian island is widely nicknamed the "Island of the Gods" for its cliffside resorts, rice terraces, and temples?',
    options: ['Java', 'Bali', 'Sumatra', 'Lombok'],
    correctAnswer: 1,
    explanation: 'Bali is Indonesia’s premier resort destination known for Ubud’s rice terraces, Uluwatu cliffs, and beach retreats.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-wt-005',
    category: 'resort-hotel',
    subject: 'World Tourism',
    topic: 'Cruises & Waterways',
    question: 'Which city in northern Italy has no motorable roads in its historic centre and relies on gondolas and vaporetti?',
    options: ['Florence', 'Venice', 'Milan', 'Naples'],
    correctAnswer: 1,
    explanation: 'Venice is built across more than 100 small islands in a lagoon of the Adriatic Sea linked by canals and bridges.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-wt-006',
    category: 'resort-hotel',
    subject: 'World Tourism',
    topic: 'Desert & Oasis',
    question: 'Petra, the ancient Nabataean city carved directly into rose-red sandstone cliffs, is located in:',
    options: ['Egypt', 'Jordan', 'Oman', 'Morocco'],
    correctAnswer: 1,
    explanation: 'Petra in southern Jordan is renowned for Al-Khazneh (The Treasury) sculpted into pink canyon rock.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-wt-007',
    category: 'resort-hotel',
    subject: 'World Tourism',
    topic: 'Alpine Tourism',
    question: 'The Glacier Express panoramic mountain train connects Zermatt and St. Moritz in which Alpine country?',
    options: ['Austria', 'Switzerland', 'Germany', 'Slovenia'],
    correctAnswer: 1,
    explanation: 'Switzerland’s Glacier Express crosses 291 bridges and 91 tunnels between the ski resorts of Zermatt and St. Moritz.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-wt-008',
    category: 'resort-hotel',
    subject: 'World Tourism',
    topic: 'Wildlife Tourism',
    question: 'Which African archipelago off Tanzania is famous for spice tours, Stone Town heritage, and white coral beaches?',
    options: ['Mauritius', 'Zanzibar', 'Seychelles', 'Madagascar'],
    correctAnswer: 1,
    explanation: 'Zanzibar’s historic Stone Town is a UNESCO World Heritage Site surrounded by turquoise Indian Ocean reefs.',
    difficulty: 'Hard'
  },
  {
    id: 'rsh-wt-009',
    category: 'resort-hotel',
    subject: 'World Tourism',
    topic: 'Global Tourism Day',
    question: 'On which date does the UN World Tourism Organization celebrate World Tourism Day each year?',
    options: ['5 June', '27 September', '15 August', '11 December'],
    correctAnswer: 1,
    explanation: 'World Tourism Day is observed every year on 27 September to highlight tourism’s cultural and economic value.',
    difficulty: 'Medium'
  },

  // Famous Tourist Destinations (8)
  {
    id: 'rsh-ftd-001',
    category: 'resort-hotel',
    subject: 'Famous Tourist Destinations',
    topic: 'Mountain Retreats',
    question: 'Machu Picchu, the 15th-century Inca citadel perched high in the Andes Mountains, is situated in:',
    options: ['Chile', 'Peru', 'Bolivia', 'Ecuador'],
    correctAnswer: 1,
    explanation: 'Machu Picchu overlooks the Urubamba River valley near Cusco in southern Peru.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ftd-002',
    category: 'resort-hotel',
    subject: 'Famous Tourist Destinations',
    topic: 'Coastal Icons',
    question: 'Whitewashed cave houses topped with blue domes overlooking a volcanic caldera characterize which Greek island?',
    options: ['Rhodes', 'Santorini', 'Corfu', 'Crete'],
    correctAnswer: 1,
    explanation: 'Santorini (Thira) in the Cyclades islands is famous for sunset cliffs at Oia and Fira.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ftd-003',
    category: 'resort-hotel',
    subject: 'Famous Tourist Destinations',
    topic: 'City Skylines',
    question: 'Which iconic waterfront bay in Singapore features the Supertree Grove, Flower Dome, and Cloud Forest?',
    options: ['Sentosa Cove', 'Gardens by the Bay (Marina Bay)', 'Clarke Quay', 'Jurong Lake'],
    correctAnswer: 1,
    explanation: 'Gardens by the Bay sits beside Marina Bay in Singapore and showcases towering solar-powered Supertrees.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ftd-004',
    category: 'resort-hotel',
    subject: 'Famous Tourist Destinations',
    topic: 'Natural Attractions',
    question: 'Banff National Park, celebrated for turquoise glacial Lake Louise and Lake Moraine, lies in which mountain range?',
    options: ['Appalachians', 'Canadian Rockies', 'Sierra Nevada', 'Ural Mountains'],
    correctAnswer: 1,
    explanation: 'Banff National Park is Canada’s oldest national park, nestled in the Alberta Rocky Mountains.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-ftd-005',
    category: 'resort-hotel',
    subject: 'Famous Tourist Destinations',
    topic: 'Cultural Cities',
    question: 'Which Japanese city is renowned for traditional wooden machiya inns, Arashiyama bamboo grove, and Fushimi Inari torii gates?',
    options: ['Osaka', 'Kyoto', 'Sapporo', 'Nagasaki'],
    correctAnswer: 1,
    explanation: 'Kyoto served as Japan’s imperial capital for over a thousand years and preserves hundreds of historic shrines and ryokans.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ftd-006',
    category: 'resort-hotel',
    subject: 'Famous Tourist Destinations',
    topic: 'Hot Air Ballooning',
    question: 'Cappadocia, famous for cave boutique hotels and sunrise hot-air balloon flights over "fairy chimneys", is in:',
    options: ['Greece', 'Turkey', 'Armenia', 'Cyprus'],
    correctAnswer: 1,
    explanation: 'Cappadocia in central Turkey is renowned for soft volcanic tuff rock formations and subterranean cave resorts.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-ftd-007',
    category: 'resort-hotel',
    subject: 'Famous Tourist Destinations',
    topic: 'Indian Ocean Atolls',
    question: 'Which country consists of 26 coral atolls famous for overwater bungalows accessible by seaplane?',
    options: ['Sri Lanka', 'Maldives', 'Bahamas', 'Malta'],
    correctAnswer: 1,
    explanation: 'The Maldives spans 26 coral atolls in the Indian Ocean and pioneered luxury overwater resort villas.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ftd-008',
    category: 'resort-hotel',
    subject: 'Famous Tourist Destinations',
    topic: 'Fjord Destinations',
    question: 'Geirangerfjord and the Flåm Scenic Railway are signature tourist experiences in which Scandinavian nation?',
    options: ['Denmark', 'Norway', 'Finland', 'Estonia'],
    correctAnswer: 1,
    explanation: 'Norway’s western coast is carved by deep glacial fjords surrounded by steep waterfalls.',
    difficulty: 'Medium'
  },

  // Indian Tourism (10)
  {
    id: 'rsh-ind-001',
    category: 'resort-hotel',
    subject: 'Indian Tourism',
    topic: 'Hill Stations',
    question: 'Which hill station in Maharashtra’s Western Ghats is known for Venna Lake, Pratapgad view, and fresh strawberries?',
    options: ['Lonavala', 'Mahabaleshwar', 'Matheran', 'Panchgani'],
    correctAnswer: 1,
    explanation: 'Mahabaleshwar is famous for its cool plateau weather, Venna Lake boating, and strawberry farms.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ind-002',
    category: 'resort-hotel',
    subject: 'Indian Tourism',
    topic: 'Backwaters',
    question: 'Traditional wooden ketuvallam houseboats cruise through serene backwaters around Alleppey and Kumarakom in:',
    options: ['Goa', 'Kerala', 'Karnataka', 'Odisha'],
    correctAnswer: 1,
    explanation: 'Kerala’s Vembanad Lake and Alappuzha canals offer iconic houseboat resort stays.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ind-003',
    category: 'resort-hotel',
    subject: 'Indian Tourism',
    topic: 'Coastal Forts',
    question: 'Sindhudurg sea fort and Tarkarli’s clear coral beaches are coastal gems in which Maharashtra region?',
    options: ['Vidarbha', 'Konkan', 'Marathwada', 'Khandesh'],
    correctAnswer: 1,
    explanation: 'The Konkan coast stretches along Maharashtra’s Arabian Sea shoreline, famous for Devgad, Tarkarli, and Sindhudurg.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ind-004',
    category: 'resort-hotel',
    subject: 'Indian Tourism',
    topic: 'Heritage Cities',
    question: 'Which city in Rajasthan is celebrated as the "City of Lakes" with Lake Pichola and the Lake Palace Hotel?',
    options: ['Jodhpur', 'Udaipur', 'Bikaner', 'Ajmer'],
    correctAnswer: 1,
    explanation: 'Udaipur’s Lake Pichola houses the marble Jag Niwas (Taj Lake Palace) floating in the lake.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ind-005',
    category: 'resort-hotel',
    subject: 'Indian Tourism',
    topic: 'Eco Hill Station',
    question: 'Which tiny hill station near Mumbai prohibits all private motorised vehicles inside town limits?',
    options: ['Khandala', 'Matheran', 'Igatpuri', 'Lavasa'],
    correctAnswer: 1,
    explanation: 'Matheran is Asia’s only automobile-free hill station, explored on foot, horseback, or the heritage narrow-gauge toy train.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-ind-006',
    category: 'resort-hotel',
    subject: 'Indian Tourism',
    topic: 'Beach Tourism',
    question: 'Radhanagar Beach on Havelock Island (Swaraj Dweep), prized for powder-white sand, lies in:',
    options: ['Lakshadweep', 'Andaman and Nicobar Islands', 'Puducherry', 'Daman and Diu'],
    correctAnswer: 1,
    explanation: 'Swaraj Dweep (Havelock Island) in the Andaman Islands is home to the world-famous Radhanagar Beach.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-ind-007',
    category: 'resort-hotel',
    subject: 'Indian Tourism',
    topic: 'Coffee Hills',
    question: 'Known as the "Scotland of India", which misty coffee-plantation district in Karnataka attracts eco-resort visitors?',
    options: ['Hampi', 'Coorg (Kodagu)', 'Badami', 'Belur'],
    correctAnswer: 1,
    explanation: 'Kodagu (Coorg) is famous for lush coffee estates, Abbey Falls, and homestay tourism.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-ind-008',
    category: 'resort-hotel',
    subject: 'Indian Tourism',
    topic: 'Desert Festivals',
    question: 'The Rann Utsav tent city celebration takes place each winter on the white salt flats of:',
    options: ['Thar, Bikaner', 'Kutch, Gujarat', 'Spiti Valley', 'Ladakh'],
    correctAnswer: 1,
    explanation: 'The Great Rann of Kutch transforms into a moonlit white salt desert hosting luxury tent resorts during Rann Utsav.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ind-009',
    category: 'resort-hotel',
    subject: 'Indian Tourism',
    topic: 'North East India',
    question: 'Which river island in Assam is recognized as one of the largest inhabited river islands in the world?',
    options: ['Peacock Island', 'Majuli', 'Divar Island', 'Munroe Island'],
    correctAnswer: 1,
    explanation: 'Majuli in the Brahmaputra River is Assam’s cultural capital of neo-Vaishnavite satras and bamboo craft.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-ind-010',
    category: 'resort-hotel',
    subject: 'Indian Tourism',
    topic: 'Mountain Railways',
    question: 'Which Indian state hosts the Darjeeling Himalayan Railway, a UNESCO-listed mountain toy train?',
    options: ['Sikkim', 'West Bengal', 'Himachal Pradesh', 'Uttarakhand'],
    correctAnswer: 1,
    explanation: 'The Darjeeling Himalayan Railway runs from New Jalpaiguri to Darjeeling in northern West Bengal.',
    difficulty: 'Easy'
  },

  // Hotel and Hospitality Knowledge (9)
  {
    id: 'rsh-hhk-001',
    category: 'resort-hotel',
    subject: 'Hotel and Hospitality Knowledge',
    topic: 'Concierge & Front Office',
    question: 'In hospitality, what is the role of a hotel "Concierge"?',
    options: ['Auditing kitchen supplies', 'Assisting guests with tours, dining bookings, transport, and local guidance', 'Inspecting swimming pool chlorine', 'Managing laundry inventory'],
    correctAnswer: 1,
    explanation: 'A concierge acts as the guest’s local expert, arranging curated excursions, restaurant tables, and personalized requests.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-hhk-002',
    category: 'resort-hotel',
    subject: 'Hotel and Hospitality Knowledge',
    topic: 'Meal Plans',
    question: 'In hotel booking terminology, what does "MAP" (Modified American Plan) include?',
    options: ['Room only with no meals', 'Room, breakfast, and one major meal (lunch or dinner)', 'Room with all three meals plus unlimited beverages', 'Breakfast only'],
    correctAnswer: 1,
    explanation: 'Modified American Plan (MAP / Half Board) covers accommodation plus daily breakfast and either lunch or dinner.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-hhk-003',
    category: 'resort-hotel',
    subject: 'Hotel and Hospitality Knowledge',
    topic: 'Room Plans',
    question: 'Which international hotel meal plan code stands for "Bed and Breakfast" (room plus morning breakfast)?',
    options: ['EP (European Plan)', 'CP (Continental Plan)', 'AP (American Plan)', 'AI (All Inclusive)'],
    correctAnswer: 1,
    explanation: 'CP (Continental Plan) includes room tariff plus breakfast; EP is room only; AP includes all three meals.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-hhk-004',
    category: 'resort-hotel',
    subject: 'Hotel and Hospitality Knowledge',
    topic: 'Guest Rooms',
    question: 'What is a "Cabana" room at a beach or leisure resort?',
    options: ['An attic storage loft', 'A room located beside the swimming pool or beach with direct deck access', 'A windowless basement suite', 'A conference auditorium'],
    correctAnswer: 1,
    explanation: 'Cabana rooms face or open straight onto the pool terrace or shoreline for resort leisure convenience.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-hhk-005',
    category: 'resort-hotel',
    subject: 'Hotel and Hospitality Knowledge',
    topic: 'Service Metrics',
    question: 'In hotel operations, what does "RevPAR" measure?',
    options: ['Reverse Parking capacity', 'Revenue Per Available Room', 'Reservation Cancellation Ratio', 'Review Rating Average'],
    correctAnswer: 1,
    explanation: 'RevPAR = Total Room Revenue ÷ Total Available Rooms (or Occupancy × ADR), a key hospitality performance indicator.',
    difficulty: 'Hard'
  },
  {
    id: 'rsh-hhk-006',
    category: 'resort-hotel',
    subject: 'Hotel and Hospitality Knowledge',
    topic: 'Housekeeping Standards',
    question: 'What does "Turndown Service" mean in upscale hotels and resorts?',
    options: ['Declining a reservation', 'Evening room refresh folding bed linen neatly, dimming lights, and placing slippers/chocolates', 'Shutting down room Wi-Fi', 'Check-out inspection'],
    correctAnswer: 1,
    explanation: 'Evening turndown service prepares the guest’s room for restful sleep with drawn curtains, fresh towels, and bed setup.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-hhk-007',
    category: 'resort-hotel',
    subject: 'Hotel and Hospitality Knowledge',
    topic: 'Indian Ethos',
    question: 'Which traditional Sanskrit phrase inspires Indian hospitality, meaning "The guest is equivalent to God"?',
    options: ['Satyameva Jayate', 'Atithi Devo Bhava', 'Vasudhaiva Kutumbakam', 'Ahimsa Paramo Dharma'],
    correctAnswer: 1,
    explanation: '"Atithi Devo Bhava" from the Taittiriya Upanishad underpins India’s warm hospitality culture.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-hhk-008',
    category: 'resort-hotel',
    subject: 'Hotel and Hospitality Knowledge',
    topic: 'Resort Design',
    question: 'What does "Glamping" combine?',
    options: ['Glacier climbing + kayaking', 'Glamorous luxury amenities with outdoor camping', 'Glass blowing + painting', 'Golfing + mountain biking'],
    correctAnswer: 1,
    explanation: 'Glamping blends luxury resort comfort (proper beds, en-suite baths) with canvas tents or eco-pods in nature.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-hhk-009',
    category: 'resort-hotel',
    subject: 'Hotel and Hospitality Knowledge',
    topic: 'Front Desk Terms',
    question: 'What does "Adjoining Rooms" versus "Connecting Rooms" mean in hotel floor plans?',
    options: ['Connecting rooms share an internal lockable door; adjoining rooms sit side-by-side without an internal door', 'They are identical terms', 'Adjoining rooms are on different floors', 'Connecting rooms lack bathrooms'],
    correctAnswer: 0,
    explanation: 'Families travelling with kids often request Connecting Rooms because an interior doorway links the two rooms directly.',
    difficulty: 'Hard'
  },

  // Food and Cuisine (9)
  {
    id: 'rsh-fc-001',
    category: 'resort-hotel',
    subject: 'Food and Cuisine',
    topic: 'Maharashtra Cuisine',
    question: 'Which festive Maharashtrian sweet flatbread stuffed with chana dal and jaggery is served warm with ghee?',
    options: ['Modak', 'Puran Poli', 'Shrikhand', 'Kharvas'],
    correctAnswer: 1,
    explanation: 'Puran Poli is Maharashtra’s beloved traditional flatbread filled with sweet cooked lentil-jaggery puran.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-fc-002',
    category: 'resort-hotel',
    subject: 'Food and Cuisine',
    topic: 'Italian Dining',
    question: 'Which classic Italian dessert layers espresso-soaked ladyfinger biscuits with mascarpone cream and cocoa?',
    options: ['Panna Cotta', 'Tiramisu', 'Gelato', 'Cannoli'],
    correctAnswer: 1,
    explanation: 'Tiramisu literally means "pick me up" in Italian due to its espresso and cocoa flavour.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-fc-003',
    category: 'resort-hotel',
    subject: 'Food and Cuisine',
    topic: 'Konkan Coastal Food',
    question: 'What vibrant pink-purple digestive drink made from Garcinia indica fruit and coconut milk accompanies Konkan resort meals?',
    options: ['Aam Panna', 'Solkadhi', 'Thandai', 'Jaljeera'],
    correctAnswer: 1,
    explanation: 'Solkadhi is crafted from kokum extract and fresh coconut milk seasoned with garlic, chilli, and coriander.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-fc-004',
    category: 'resort-hotel',
    subject: 'Food and Cuisine',
    topic: 'Japanese Cuisine',
    question: 'What vinegared rice and fresh topping dish originated as a preservation method in Southeast Asia before flourishing in Japan?',
    options: ['Ramen', 'Sushi', 'Tempura', 'Udon'],
    correctAnswer: 1,
    explanation: 'Sushi combines seasoned shari (vinegared rice) with seafood, vegetables, or tamago.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-fc-005',
    category: 'resort-hotel',
    subject: 'Food and Cuisine',
    topic: 'French Pastries',
    question: 'Which crescent-shaped flaky laminated French breakfast pastry is a staple of hotel continental buffets?',
    options: ['Baguette', 'Croissant', 'Macaron', 'Éclair'],
    correctAnswer: 1,
    explanation: 'Croissants get their crisp honeycomb layers by folding cold butter repeatedly into yeast dough.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-fc-006',
    category: 'resort-hotel',
    subject: 'Food and Cuisine',
    topic: 'Spanish Flavours',
    question: 'Paella, a saffron-infused rice dish cooked in a wide shallow pan, originated in which Spanish coastal region?',
    options: ['Madrid', 'Valencia', 'Bilbao', 'Toledo'],
    correctAnswer: 1,
    explanation: 'Valencian paella traditionally uses short-grain rice, saffron, olive oil, and seasonal regional ingredients.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-fc-007',
    category: 'resort-hotel',
    subject: 'Food and Cuisine',
    topic: 'Breakfast Buffets',
    question: 'In resort culinary terms, what does "À la carte" mean compared to a buffet?',
    options: ['Free complimentary snacks', 'Ordering individual dishes separately from a priced menu', 'Serving food in clay pots', 'Outdoor barbecue only'],
    correctAnswer: 1,
    explanation: 'À la carte ("by the card") allows guests to pick each dish individually rather than selecting a fixed set meal.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-fc-008',
    category: 'resort-hotel',
    subject: 'Food and Cuisine',
    topic: 'Indian Thali',
    question: 'Which chilled green mango and roasted cumin summer cooler is widely served as a welcome drink at Indian heritage resorts?',
    options: ['Lassi', 'Aam Panna', 'Badam Milk', 'Kahwa'],
    correctAnswer: 1,
    explanation: 'Aam Panna blends boiled raw green mangoes, jaggery, mint, and black salt to refresh travellers in summer.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-fc-009',
    category: 'resort-hotel',
    subject: 'Food and Cuisine',
    topic: 'Culinary Awards',
    question: 'Which prestigious tyre company publishes the annual Star rating guide for fine-dining restaurants worldwide?',
    options: ['Goodyear', 'Michelin', 'Bridgestone', 'Pirelli'],
    correctAnswer: 1,
    explanation: 'The Michelin Guide began in 1900 to encourage road travel in France and awards 1 to 3 Michelin Stars.',
    difficulty: 'Medium'
  },

  // Travel Trivia (8)
  {
    id: 'rsh-tt-001',
    category: 'resort-hotel',
    subject: 'Travel Trivia',
    topic: 'Time Zones',
    question: 'Which large Asian country spans five geographical longitudes yet operates on a single official national time zone?',
    options: ['Russia', 'China', 'Indonesia', 'Kazakhstan'],
    correctAnswer: 1,
    explanation: 'All of mainland China follows Beijing Standard Time (UTC+8) officially.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-tt-002',
    category: 'resort-hotel',
    subject: 'Travel Trivia',
    topic: 'Aviation Codes',
    question: 'What is the three-letter IATA airport code for Chhatrapati Shivaji Maharaj International Airport in Mumbai?',
    options: ['MUM', 'BOM', 'DEL', 'PNQ'],
    correctAnswer: 1,
    explanation: 'Mumbai retains the historic IATA code BOM (from Bombay), while Pune is PNQ and Delhi is DEL.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-tt-003',
    category: 'resort-hotel',
    subject: 'Travel Trivia',
    topic: 'Passports & Visas',
    question: 'A single Schengen tourist visa allows seamless travel across how many European member states (including recent entrants)?',
    options: ['10 countries', '29 countries', '5 countries', '50 countries'],
    correctAnswer: 1,
    explanation: 'With Bulgaria and Romania joining air/sea (and full border lifting), the Schengen Area covers 29 European nations.',
    difficulty: 'Hard'
  },
  {
    id: 'rsh-tt-004',
    category: 'resort-hotel',
    subject: 'Travel Trivia',
    topic: 'Rail Heritage',
    question: 'India’s luxury heritage tourist train "Deccan Odyssey" starts its signature Maharashtra circuit from which city?',
    options: ['Nagpur', 'Mumbai', 'Pune', 'Kolhapur'],
    correctAnswer: 1,
    explanation: 'The Deccan Odyssey departs from Mumbai CSMT, taking guests across Ratnagiri, Ellora, Ajanta, and Nashik.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-tt-005',
    category: 'resort-hotel',
    subject: 'Travel Trivia',
    topic: 'Road Trips',
    question: 'Which scenic highway stretch along Australia’s southeastern coast features the Twelve Apostles sea stacks?',
    options: ['Pacific Coast Highway', 'Great Ocean Road', 'Garden Route', 'Atlantic Road'],
    correctAnswer: 1,
    explanation: 'Victoria’s Great Ocean Road runs for ~243 km past dramatic limestone cliffs and the Twelve Apostles.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-tt-006',
    category: 'resort-hotel',
    subject: 'Travel Trivia',
    topic: 'Currency Exchange',
    question: 'If you check into a resort in Bangkok or Phuket, which local currency will your bill be quoted in?',
    options: ['Malaysian Ringgit', 'Thai Baht', 'Vietnamese Dong', 'Singapore Dollar'],
    correctAnswer: 1,
    explanation: 'Thailand’s official currency is the Thai Baht (THB / ฿).',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-tt-007',
    category: 'resort-hotel',
    subject: 'Travel Trivia',
    topic: 'Packing Smart',
    question: 'When flying internationally, why must power banks and spare lithium batteries always go inside cabin hand luggage?',
    options: ['They are too heavy for cargo', 'Flight crew can respond immediately if a lithium cell overheats', 'Airport scanners cannot read checked bags', 'They lose charge in cargo'],
    correctAnswer: 1,
    explanation: 'Aviation safety rules require spare lithium batteries in the cabin so trained crew can extinguish thermal runaway immediately.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-tt-008',
    category: 'resort-hotel',
    subject: 'Travel Trivia',
    topic: 'Country Borders',
    question: 'Which South American country shares no ocean coastline at all and is famous for the Salar de Uyuni salt flats?',
    options: ['Peru', 'Bolivia', 'Colombia', 'Chile'],
    correctAnswer: 1,
    explanation: 'Bolivia is landlocked and contains Salar de Uyuni, the world’s largest mirror-like salt flat.',
    difficulty: 'Medium'
  },

  // Luxury Resorts (8)
  {
    id: 'rsh-lr-001',
    category: 'resort-hotel',
    subject: 'Luxury Resorts',
    topic: 'Architectural Pools',
    question: 'Which luxury resort concept places a swimming pool’s far edge flush with the skyline so water appears to merge into the sea or horizon?',
    options: ['Plunge pool', 'Infinity pool', 'Lap lane pool', 'Wave pool'],
    correctAnswer: 1,
    explanation: 'An infinity (negative-edge) pool lets water spill gently over a weir edge to create a seamless horizon illusion.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-lr-002',
    category: 'resort-hotel',
    subject: 'Luxury Resorts',
    topic: 'Wellness Retreats',
    question: 'What does the Latin-linked word "SPA" in luxury spa resorts traditionally symbolize?',
    options: ['Special Pool Area', 'Sanus Per Aquam ("Health Through Water")', 'Sun Protection Architecture', 'Silent Pavilion Retreat'],
    correctAnswer: 1,
    explanation: '"Sanus Per Aquam" refers to hydrotherapy, thermal springs, and water-based wellness rituals.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-lr-003',
    category: 'resort-hotel',
    subject: 'Luxury Resorts',
    topic: 'Palace Hotels',
    question: 'Umaid Bhawan Palace, one of the world’s largest private residences and a flagship heritage palace hotel, stands in:',
    options: ['Jaipur', 'Jodhpur', 'Bhopal', 'Mysuru'],
    correctAnswer: 1,
    explanation: 'Perched on Chittar Hill in Jodhpur, Umaid Bhawan Palace blends Indo-Deco architecture with royal suites.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-lr-004',
    category: 'resort-hotel',
    subject: 'Luxury Resorts',
    topic: 'Ski Resorts',
    question: 'What does "Ski-in / Ski-out" mean when booking a mountain resort chalet?',
    options: ['Free ski rental included', 'Guests can clip on skis right outside the resort door onto groomed slopes', 'Indoor artificial snow hall', 'Only snowboarders allowed'],
    correctAnswer: 1,
    explanation: 'Ski-in / ski-out properties sit directly beside trail slopes so guests bypass shuttle buses.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-lr-005',
    category: 'resort-hotel',
    subject: 'Luxury Resorts',
    topic: 'Eco-Luxury',
    question: 'Eco-resorts near Pench or Tadoba Tiger Reserves emphasize "zero-plastic" and "greywater recycling" primarily to:',
    options: ['Increase neon lighting', 'Protect sensitive wildlife habitats and local groundwater tables', 'Speed up elevator travel', 'Reduce room sizes'],
    correctAnswer: 1,
    explanation: 'Sustainable wildlife lodges minimize waste, single-use plastics, and water draw around national parks.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-lr-006',
    category: 'resort-hotel',
    subject: 'Luxury Resorts',
    topic: 'Service Excellence',
    question: 'Which hospitality organization awards the global "Five-Star" luxury rating specifically by incognito guest inspections across 900+ criteria?',
    options: ['Forbes Travel Guide', 'World Bank', 'FIFA Council', 'UNESCO Committee'],
    correctAnswer: 0,
    explanation: 'Forbes Travel Guide sends anonymous inspectors to evaluate service, wellness, and physical detail at luxury hotels.',
    difficulty: 'Hard'
  },
  {
    id: 'rsh-lr-007',
    category: 'resort-hotel',
    subject: 'Luxury Resorts',
    topic: 'Adventure Resorts',
    question: 'Many modern hillside resorts partner with Starline Adventures to add high-engagement outdoor attractions such as:',
    options: ['Subway tunnels', 'Ziplines, Sky Cycling, Giant Swings, and Rope Courses', 'Nuclear generators', 'Cargo ship docks'],
    correctAnswer: 1,
    explanation: 'Destination resorts add certified aerial rides like ziplines, sky cycling, and adventure towers to elevate guest stays.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-lr-008',
    category: 'resort-hotel',
    subject: 'Luxury Resorts',
    topic: 'Suite Categories',
    question: 'On the top floor of a luxury resort hotel, which signature suite typically features a private terrace and panoramic views?',
    options: ['Standard Interior', 'Penthouse Suite', 'Dormitory Pod', 'Service Mezzanine'],
    correctAnswer: 1,
    explanation: 'The Penthouse Suite occupies the highest floor, offering expansive views and bespoke private amenities.',
    difficulty: 'Easy'
  },

  // Famous Hotels (8)
  {
    id: 'rsh-fh-001',
    category: 'resort-hotel',
    subject: 'Famous Hotels',
    topic: 'Mumbai Icon',
    question: 'Opened in 1903 facing the Gateway of India, which legendary heritage hotel defines Mumbai’s Apollo Bunder waterfront?',
    options: ['Rambagh Palace', 'The Taj Mahal Palace', 'Falaknuma Palace', 'Lalit Grand'],
    correctAnswer: 1,
    explanation: 'Jamsetji Tata opened The Taj Mahal Palace in 1903, renowned for its iconic red Florentine dome.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-fh-002',
    category: 'resort-hotel',
    subject: 'Famous Hotels',
    topic: 'Dubai Architecture',
    question: 'Shaped like the billowing white sail of an Arabian dhow on its own artificial island, which Dubai hotel is an engineering landmark?',
    options: ['Atlantis The Palm', 'Burj Al Arab', 'Emirates Palace', 'Marina Bay Sands'],
    correctAnswer: 1,
    explanation: 'Burj Al Arab Jumeirah stands 321 metres tall off Jumeirah Beach like a giant yacht sail.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-fh-003',
    category: 'resort-hotel',
    subject: 'Famous Hotels',
    topic: 'Singapore Icon',
    question: 'Which famous resort hotel features three skyscrapers topped by a boat-shaped SkyPark with the world’s largest rooftop infinity pool?',
    options: ['Raffles Hotel', 'Marina Bay Sands', 'Fullerton Bay', 'Capella Sentosa'],
    correctAnswer: 1,
    explanation: 'Marina Bay Sands in Singapore connects three 55-storey hotel towers with the dramatic Sands SkyPark.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-fh-004',
    category: 'resort-hotel',
    subject: 'Famous Hotels',
    topic: 'Heritage Singapore',
    question: 'Which colonial-era Singapore hotel opened in 1887 and was named after Sir Stamford Raffles?',
    options: ['Raffles Hotel', 'Savoy Hotel', 'Plaza Hotel', 'Peninsula Hotel'],
    correctAnswer: 0,
    explanation: 'Raffles Hotel Singapore is a national monument celebrated for tropical courtyard suites and heritage charm.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-fh-005',
    category: 'resort-hotel',
    subject: 'Famous Hotels',
    topic: 'London Tradition',
    question: 'Located overlooking Hyde Park and Knightsbridge or on The Strand, which famous London hotel pioneered electric lighting in 1889?',
    options: ['The Savoy', 'The Peninsula Tokyo', 'Hotel Danieli', 'Bellagio'],
    correctAnswer: 0,
    explanation: 'The Savoy on London’s Strand was Britain’s first luxury hotel lit throughout by electricity and equipped with lifts.',
    difficulty: 'Hard'
  },
  {
    id: 'rsh-fh-006',
    category: 'resort-hotel',
    subject: 'Famous Hotels',
    topic: 'Ice Architecture',
    question: 'In Jukkasjärvi, Sweden, the world’s first Icehotel is rebuilt every winter using giant blocks of frozen water from:',
    options: ['Antarctic bergs', 'The Torne River', 'Baltic seawater', 'Artificial tap moulds'],
    correctAnswer: 1,
    explanation: 'Artisans harvest crystal-clear ice blocks from the pure Torne River each winter to sculpt Icehotel suites.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-fh-007',
    category: 'resort-hotel',
    subject: 'Famous Hotels',
    topic: 'Las Vegas Spectacle',
    question: 'Inspired by Lake Como in Italy, which famous Las Vegas resort hotel is celebrated for its choreographed musical water fountains?',
    options: ['Caesars Palace', 'Bellagio', 'Luxor', 'Excalibur'],
    correctAnswer: 1,
    explanation: 'Bellagio’s 8-acre artificial lake features over 1,200 water nozzles dancing in sync with music and lights.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-fh-008',
    category: 'resort-hotel',
    subject: 'Famous Hotels',
    topic: 'Hyderabad Royalty',
    question: 'Built 2,000 feet above Hyderabad in the shape of a scorpion, which Nizam palace was restored into a grand luxury hotel?',
    options: ['Taj Falaknuma Palace', 'Hawa Mahal', 'Mysore Palace', 'Laxmi Vilas'],
    correctAnswer: 0,
    explanation: 'Taj Falaknuma Palace overlooks Hyderabad and houses one of the world’s longest royal dining tables.',
    difficulty: 'Medium'
  },

  // Identify the Destination (8 — visualType picture cards!)
  {
    id: 'rsh-id-001',
    category: 'resort-hotel',
    subject: 'Identify the Destination',
    topic: 'Picture Quiz',
    visualType: 'picture',
    visualKey: 'resort-overwater-villa',
    question: 'Look at the picture card showing thatched-roof villas connected by a wooden pier over a turquoise lagoon. Which resort style does this depict?',
    options: ['Alpine Ski Lodge', 'Tropical Overwater Lagoon Resort', 'Desert Caravan Camp', 'Urban Business Tower'],
    correctAnswer: 1,
    explanation: 'Stilt overwater bungalows above clear coral reefs are iconic of Maldives and Bora Bora tropical resorts.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-id-002',
    category: 'resort-hotel',
    subject: 'Identify the Destination',
    topic: 'Picture Quiz',
    visualType: 'picture',
    visualKey: 'santorini-domes',
    question: 'Identify the famous Mediterranean destination depicted in this visual card of white cliff buildings and bright blue domes:',
    options: ['Santorini, Greece', 'Jaipur, India', 'Zermatt, Switzerland', 'Cairo, Egypt'],
    correctAnswer: 0,
    explanation: 'Cobalt-blue church domes contrasting against whitewashed caldera walls define Santorini’s cliffside towns.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-id-003',
    category: 'resort-hotel',
    subject: 'Identify the Destination',
    topic: 'Picture Quiz',
    visualType: 'picture',
    visualKey: 'houseboat-palm',
    question: 'Which famous Indian tourism experience is illustrated in this visual of a curved thatched boat drifting past coconut palms?',
    options: ['Dal Lake Shikara in Kashmir', 'Kerala Backwater Houseboat Cruise', 'Ganga Boat Ride in Varanasi', 'Chilika Sailing Boat'],
    correctAnswer: 1,
    explanation: 'A curved woven-coir ketuvallam roof lined by tall coconut palms depicts Kerala’s famous backwaters.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-id-004',
    category: 'resort-hotel',
    subject: 'Identify the Destination',
    topic: 'Picture Quiz',
    visualType: 'picture',
    visualKey: 'hot-air-balloons',
    question: 'Look at the sunrise picture card filled with colourful hot-air balloons floating over sculpted rock valleys. Name this destination:',
    options: ['Cappadocia, Turkey', 'Venice, Italy', 'Singapore Harbor', 'London Thames'],
    correctAnswer: 0,
    explanation: 'Dozens of hot-air balloons ascending at dawn over rocky fairy-chimney valleys represent Cappadocia.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-id-005',
    category: 'resort-hotel',
    subject: 'Identify the Destination',
    topic: 'Picture Quiz',
    question: 'A visitor photographs colourful pastel buildings stacked on steep seaside cliffs along Cinque Terre. Which country are they visiting?',
    options: ['Portugal', 'Italy', 'Spain', 'Croatia'],
    correctAnswer: 1,
    explanation: 'Cinque Terre ("Five Lands") is a dramatic string of five coastal fishing villages along the Italian Riviera.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-id-006',
    category: 'resort-hotel',
    subject: 'Identify the Destination',
    topic: 'Picture Quiz',
    question: 'Travellers take wooden boats past steep limestone karst pillars rising out of emerald water at Ha Long Bay in:',
    options: ['Philippines', 'Vietnam', 'Malaysia', 'Myanmar'],
    correctAnswer: 1,
    explanation: 'Ha Long Bay in northern Vietnam features over 1,600 limestone islands and islets topped by rainforest.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-id-007',
    category: 'resort-hotel',
    subject: 'Identify the Destination',
    topic: 'Picture Quiz',
    question: 'A postcard depicts orange sand dunes towering above camel silhouettes near Jaisalmer in:',
    options: ['The Great Thar Desert', 'The Rann Salt Flats', 'Ladakh Cold Desert', 'Sundarbans Delta'],
    correctAnswer: 0,
    explanation: 'Sam Sand Dunes near Jaisalmer lie inside India’s Thar Desert, famed for desert camps and folk nights.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-id-008',
    category: 'resort-hotel',
    subject: 'Identify the Destination',
    topic: 'Picture Quiz',
    question: 'Lush bright-green stepped terraces filled with water reflecting palm trees at Tegallalang belong to which island destination?',
    options: ['Bali, Indonesia', 'Ibiza, Spain', 'Tasmania, Australia', 'Cyprus'],
    correctAnswer: 0,
    explanation: 'Tegallalang Rice Terraces near Ubud in Bali showcase ancient Balinese Subak irrigation steps.',
    difficulty: 'Medium'
  },

  // Guess the Famous Landmark (8 — with SVG visual cards!)
  {
    id: 'rsh-gfl-001',
    category: 'resort-hotel',
    subject: 'Guess the Famous Landmark',
    topic: 'Visual Landmark',
    visualType: 'picture',
    visualKey: 'eiffel-silhouette',
    question: 'Identify the famous wrought-iron lattice landmark illustrated in this silhouette card:',
    options: ['Space Needle, Seattle', 'Eiffel Tower, Paris', 'Tokyo Skytree', 'CN Tower, Toronto'],
    correctAnswer: 1,
    explanation: 'Built by Gustave Eiffel for the 1889 World’s Fair, the Eiffel Tower stands at the heart of Paris.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-gfl-002',
    category: 'resort-hotel',
    subject: 'Guess the Famous Landmark',
    topic: 'Visual Landmark',
    visualType: 'picture',
    visualKey: 'taj-dome',
    question: 'Identify the marble monument silhouette featuring a central onion dome and four corner minarets:',
    options: ['Hawa Mahal, Jaipur', 'Taj Mahal, Agra', 'Gateway of India, Mumbai', 'Victoria Memorial, Kolkata'],
    correctAnswer: 1,
    explanation: 'The Taj Mahal along the Yamuna River in Agra is celebrated globally as a UNESCO World Heritage jewel.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-gfl-003',
    category: 'resort-hotel',
    subject: 'Guess the Famous Landmark',
    topic: 'Visual Landmark',
    visualType: 'picture',
    visualKey: 'pyramids-giza',
    question: 'Three desert triangular silhouettes standing beside the Nile delta belong to which ancient wonder site?',
    options: ['Chichen Itza, Mexico', 'Pyramids of Giza, Egypt', 'Angkor Thom, Cambodia', 'Hampi Temples, India'],
    correctAnswer: 1,
    explanation: 'The Great Pyramid of Khufu and its two companions at Giza remain the oldest Wonder of the Ancient World.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-gfl-004',
    category: 'resort-hotel',
    subject: 'Guess the Famous Landmark',
    topic: 'Visual Landmark',
    visualType: 'picture',
    visualKey: 'sydney-sails',
    question: 'Look at the interlocking white shell-shaped roofs overlooking a harbour. Name this landmark:',
    options: ['Lotus Temple, Delhi', 'Sydney Opera House, Australia', 'Burj Al Arab, Dubai', 'Walt Disney Hall, LA'],
    correctAnswer: 1,
    explanation: 'Designed by Jørn Utzon, the Sydney Opera House sits on Bennelong Point in Sydney Harbour.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-gfl-005',
    category: 'resort-hotel',
    subject: 'Guess the Famous Landmark',
    topic: 'World Heritage',
    question: 'Known as "The Colosseum", which ancient elliptical amphitheatre draws millions of tourists to the centre of:',
    options: ['Athens', 'Rome', 'Istanbul', 'Barcelona'],
    correctAnswer: 1,
    explanation: 'Completed in 80 AD, the Flavian Amphitheatre (Colosseum) stands in the heart of Rome, Italy.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-gfl-006',
    category: 'resort-hotel',
    subject: 'Guess the Famous Landmark',
    topic: 'Indian Heritage',
    question: 'Which 26-metre basalt arch standing on Mumbai’s waterfront was built to commemorate the 1911 landing of King George V?',
    options: ['India Gate', 'Gateway of India', 'Charminar', 'Buland Darwaza'],
    correctAnswer: 1,
    explanation: 'The Gateway of India faces Mumbai Harbour right beside the iconic Taj Mahal Palace hotel.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-gfl-007',
    category: 'resort-hotel',
    subject: 'Guess the Famous Landmark',
    topic: 'Art Deco Icon',
    question: 'Christ the Redeemer stands atop Mount Corcovado overlooking beaches and bays in which city?',
    options: ['Buenos Aires', 'Rio de Janeiro', 'Lisbon', 'Lima'],
    correctAnswer: 1,
    explanation: 'The 30-metre Art Deco statue overlooks Rio de Janeiro, Copacabana, and Sugarloaf Mountain in Brazil.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-gfl-008',
    category: 'resort-hotel',
    subject: 'Guess the Famous Landmark',
    topic: 'Jaipur Architecture',
    question: 'Which pink-sandstone facade in Jaipur has 953 small lattice windows (jharokhas) designed so breezes cool the palace?',
    options: ['Amer Fort', 'Hawa Mahal', 'City Palace', 'Jantar Mantar'],
    correctAnswer: 1,
    explanation: 'Hawa Mahal ("Palace of Winds"), shaped like Krishna’s crown, channels cool air through its honeycombed windows.',
    difficulty: 'Easy'
  },

  // Family Fun Quiz (8)
  {
    id: 'rsh-ffq-001',
    category: 'resort-hotel',
    subject: 'Family Fun Quiz',
    topic: 'Holiday Games',
    question: 'On a sunny resort evening, which classic family lawn game challenges players to knock wooden pins down with a rolling ball?',
    options: ['Chess', 'Lawn Bowling / Skittles', 'Ping Pong', 'Carrom'],
    correctAnswer: 1,
    explanation: 'Lawn skittles and bowls are low-impact family favourites played together by grandparents and kids.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ffq-002',
    category: 'resort-hotel',
    subject: 'Family Fun Quiz',
    topic: 'Campfire Nights',
    question: 'Around a family resort bonfire, which sweet American-inspired treat is made by roasting a marshmallow between biscuits and chocolate?',
    options: ['Fondue', 'S’more', 'Churro', 'Waffle'],
    correctAnswer: 1,
    explanation: 'S’mores (from "some more!") sandwich toasted marshmallows and melted chocolate between crisp crackers.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ffq-003',
    category: 'resort-hotel',
    subject: 'Family Fun Quiz',
    topic: 'Water Parks',
    question: 'Before sliding down a tall resort water slide, which simple safety posture should families always follow?',
    options: ['Standing upright while sliding', 'Feet first, arms crossed, one rider per lane unless specified', 'Head-first diving without lifeguards', 'Carrying glass bottles'],
    correctAnswer: 1,
    explanation: 'Crossing arms over the chest and riding feet-first as directed by lifeguards keeps water slides safe and fun.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ffq-004',
    category: 'resort-hotel',
    subject: 'Family Fun Quiz',
    topic: 'Road Trip Fun',
    question: 'In a classic family car game on the way to a resort, players look out the window to spot:',
    options: ['Microscopic cells', 'Alphabet signs or specific coloured cars ("I Spy")', 'Deep sea fish', 'Subway trains'],
    correctAnswer: 1,
    explanation: '"I Spy" and Licence Plate / Alphabet Hunt keep families entertained on scenic drives.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ffq-005',
    category: 'resort-hotel',
    subject: 'Family Fun Quiz',
    topic: 'Buffet Etiquette',
    question: 'At a grand Sunday resort brunch buffet, why do hotels ask guests to take fresh clean plates on return trips?',
    options: ['To show off porcelain', 'To keep shared serving spoons hygienic for every family', 'To reduce kitchen washing', 'To make queues longer'],
    correctAnswer: 1,
    explanation: 'Using a fresh plate prevents cross-contamination with serving utensils at communal food stations.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-ffq-006',
    category: 'resort-hotel',
    subject: 'Family Fun Quiz',
    topic: 'Stargazing',
    question: 'Away from city streetlights at a countryside resort, which bright constellation with a three-star "belt" helps families spot the winter sky?',
    options: ['Orion', 'Scorpius', 'Southern Cross', 'Ursa Minor'],
    correctAnswer: 0,
    explanation: 'Orion the Hunter is easily identified on winter nights by the neat straight line of three bright stars forming Orion’s Belt.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-ffq-007',
    category: 'resort-hotel',
    subject: 'Family Fun Quiz',
    topic: 'Poolside Trivia',
    question: 'Why do resort swimming pools glow soothing blue even when filled with crystal-clear water?',
    options: ['Blue food dye', 'Water naturally absorbs red wavelengths and scatters blue light, enhanced by pool tiles', 'Pool chlorine turns water blue', 'Cold temperatures freeze blue crystals'],
    correctAnswer: 1,
    explanation: 'Water absorbs long red light waves and reflects shorter blue wavelengths, amplified by light-coloured pool interiors.',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-ffq-008',
    category: 'resort-hotel',
    subject: 'Family Fun Quiz',
    topic: 'Holiday Memories',
    question: 'A resort "Treasure Hunt" using QR clues teaches children teamwork, observation, and:',
    options: ['Map reading & problem-solving together', 'Sitting silently alone', 'Memorizing tax codes', 'Skipping meals'],
    correctAnswer: 0,
    explanation: 'QR-driven treasure hunts turn resort grounds into playful interactive exploration for whole families.',
    difficulty: 'Easy'
  },

  // Travel Riddles (7)
  {
    id: 'rsh-tr-001',
    category: 'resort-hotel',
    subject: 'Travel Riddles',
    topic: 'Tourism Wordplay',
    question: 'Travel Riddle: I have cities, but no houses; mountains, but no trees; and water, but no fish. Every tourist carries me. What am I?',
    options: ['A Suitcase', 'A Map', 'A Passport', 'A Compass'],
    correctAnswer: 1,
    explanation: 'A Map displays cities, mountains, and oceans without holding physical houses, trees, or fish!',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-tr-002',
    category: 'resort-hotel',
    subject: 'Travel Riddles',
    topic: 'Hospitality Riddles',
    question: 'Travel Riddle: I stay in one corner of the globe yet travel around the entire world on postcards from every resort. What am I?',
    options: ['A Bellboy', 'A Postage Stamp', 'A Lighthouse', 'An Anchor'],
    correctAnswer: 1,
    explanation: 'A postage stamp sticks to the top corner of a postcard and journeys worldwide!',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-tr-003',
    category: 'resort-hotel',
    subject: 'Travel Riddles',
    topic: 'Hotel Riddles',
    question: 'Travel Riddle: Every hotel guest uses me to unlock their suite without a single metal key today, yet I look flat like a credit card. What am I?',
    options: ['A Baggage Tag', 'An RFID Keycard', 'A Coaster', 'A Boarding Pass'],
    correctAnswer: 1,
    explanation: 'Contactless RFID keycards unlock modern hotel doors with a quick tap.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-tr-004',
    category: 'resort-hotel',
    subject: 'Travel Riddles',
    topic: 'Geography Riddles',
    question: 'Travel Riddle: You can cross me between two countries without getting wet if you take a bridge, yet I never stop running toward the sea. What am I?',
    options: ['A Highway', 'A River', 'A Glacier', 'A Mountain Pass'],
    correctAnswer: 1,
    explanation: 'A river runs day and night toward the ocean while bridges carry travellers cleanly across.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-tr-005',
    category: 'resort-hotel',
    subject: 'Travel Riddles',
    topic: 'Resort Riddles',
    question: 'Travel Riddle: The more you pack into me before a holiday, the heavier I get — yet on wheels I glide effortlessly beside you. What am I?',
    options: ['A Tent', 'A Trolley Suitcase', 'A Sun Hat', 'A Hammock'],
    correctAnswer: 1,
    explanation: 'Rolling trolley luggage carries clothes, souvenirs, and gear smoothly across airport terminals and hotel lobbies.',
    difficulty: 'Easy'
  },
  {
    id: 'rsh-tr-006',
    category: 'resort-hotel',
    subject: 'Travel Riddles',
    topic: 'Holiday Puzzle',
    question: 'Travel Riddle: A family checks into a resort on Friday, stays three nights, and checks out on Friday. How is that possible?',
    options: ['They stayed 7 nights', 'Their pet horse/caravan or resort mascot is named "Friday"!', 'They missed a day', 'The calendar broke'],
    correctAnswer: 1,
    explanation: 'Just like the classic riddle, "Friday" was the name of their horse or ride!',
    difficulty: 'Medium'
  },
  {
    id: 'rsh-tr-007',
    category: 'resort-hotel',
    subject: 'Travel Riddles',
    topic: 'Flight Riddles',
    question: 'Travel Riddle: What has wings like a bird, carries 200 hotel tourists above the clouds, yet never flaps once?',
    options: ['A Helicopter', 'A Commercial Aeroplane', 'A Kite', 'A Penguin'],
    correctAnswer: 1,
    explanation: 'Fixed-wing aeroplanes use aerodynamic lift across rigid wings rather than flapping.',
    difficulty: 'Easy'
  }
];

module.exports = RESORT_HOTEL_QUESTIONS;
