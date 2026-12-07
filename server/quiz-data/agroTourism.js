// Zone 3: Agro Tourism Arena — 100 Verified Unique Questions
// Subtopics: Indian Agriculture, Types of Farming, Crops and Seeds,
// Fruits and Vegetables, Farm Animals, Birds and Wildlife, Organic Farming,
// Soil and Water, Rural Culture, Traditional Farming, Farm Equipment,
// Nature and Environment, Identify the Plant, Identify the Animal

const AGRO_TOURISM_QUESTIONS = [
  // Indian Agriculture (8)
  {
    id: 'agr-ia-001',
    category: 'agro-tourism',
    subject: 'Indian Agriculture',
    topic: 'Cropping Seasons',
    question: 'In Indian agriculture, crops sown with the arrival of the southwest monsoon in June–July and harvested in autumn are called:',
    options: ['Rabi crops', 'Kharif crops', 'Zaid crops', 'Perennial crops'],
    correctAnswer: 1,
    explanation: 'Kharif crops such as rice, cotton, soybean, and bajra depend heavily on monsoon rains between June and October.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ia-002',
    category: 'agro-tourism',
    subject: 'Indian Agriculture',
    topic: 'Rabi Harvest',
    question: 'Which major winter-season Rabi crop is harvested across northern and central India around March–April?',
    options: ['Jute', 'Wheat', 'Paddy (Rice)', 'Groundnut'],
    correctAnswer: 1,
    explanation: 'Wheat, gram (chickpea), and mustard are classic Rabi crops sown in October–November and harvested in spring.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ia-003',
    category: 'agro-tourism',
    subject: 'Indian Agriculture',
    topic: 'Green Revolution',
    question: 'Who is respectfully honoured as the Father of the Green Revolution in India for introducing high-yielding wheat varieties?',
    options: ['Dr. Verghese Kurien', 'Dr. M. S. Swaminathan', 'Dr. Homi Bhabha', 'Dr. C. V. Raman'],
    correctAnswer: 1,
    explanation: 'Dr. M. S. Swaminathan transformed Indian grain self-sufficiency during the 1960s Green Revolution.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ia-004',
    category: 'agro-tourism',
    subject: 'Indian Agriculture',
    topic: 'White Revolution',
    question: 'Operation Flood, which turned India into the world’s largest milk producer, was led by which cooperative pioneer?',
    options: ['Dr. Verghese Kurien', 'Sunderlal Bahuguna', 'Salim Ali', 'Rajendra Singh'],
    correctAnswer: 0,
    explanation: 'Dr. Verghese Kurien championed Amul and dairy cooperatives, earning the title Father of the White Revolution.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ia-005',
    category: 'agro-tourism',
    subject: 'Indian Agriculture',
    topic: 'Maharashtra Crops',
    question: 'Which district in Maharashtra is internationally famous as the "Wine Capital of India" due to its sprawling vineyards?',
    options: ['Satara', 'Nashik', 'Solapur', 'Amravati'],
    correctAnswer: 1,
    explanation: 'Nashik’s cool elevation and well-drained soils make it India’s leading grape and vineyard agro-tourism belt.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ia-006',
    category: 'agro-tourism',
    subject: 'Indian Agriculture',
    topic: 'Konkan Orchards',
    question: 'The coastal orchards of Devgad and Ratnagiri in Maharashtra hold a prestigious Geographical Indication (GI) tag for:',
    options: ['Kesar Saffron', 'Alphonso (Hapus) Mangoes', 'Darjeeling Tea', 'Nagpur Oranges'],
    correctAnswer: 1,
    explanation: 'Devgad and Ratnagiri Hapus (Alphonso) mangoes are prized globally for aroma, sweetness, and golden saffron pulp.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ia-007',
    category: 'agro-tourism',
    subject: 'Indian Agriculture',
    topic: 'Cash Crops',
    question: 'Which Indian state leads the country in sugarcane cultivation and cooperative sugar mills?',
    options: ['Uttar Pradesh (with Maharashtra close second)', 'Rajasthan', 'Sikkim', 'Kerala'],
    correctAnswer: 0,
    explanation: 'Uttar Pradesh and Maharashtra are India’s twin powerhouses in sugarcane cultivation and jaggery production.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-ia-008',
    category: 'agro-tourism',
    subject: 'Indian Agriculture',
    topic: 'Spice Cultivation',
    question: 'Known globally as "Black Gold", black pepper (kali mirch) grows best as a climbing vine in which warm humid region of India?',
    options: ['Western Ghats / Kerala & Karnataka', 'Ladakh plateau', 'Thar sand dunes', 'Sunderbans ice'],
    correctAnswer: 0,
    explanation: 'Tropical monsoon forests along the Western Ghats provide ideal humidity and shade trees for pepper vines.',
    difficulty: 'Medium'
  },

  // Types of Farming (7)
  {
    id: 'agr-tf-001',
    category: 'agro-tourism',
    subject: 'Types of Farming',
    topic: 'Hill Farming',
    question: 'Cutting flat step-like benches into steep mountain slopes to slow rainwater runoff and grow rice or tea is called:',
    options: ['Hydroponics', 'Terrace Farming', 'Dryland Farming', 'Monoculture'],
    correctAnswer: 1,
    explanation: 'Terrace farming prevents topsoil erosion on hills while trapping rainwater on level cultivated shelves.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-tf-002',
    category: 'agro-tourism',
    subject: 'Types of Farming',
    topic: 'Soilless Cultivation',
    question: 'Growing leafy greens and herbs with their roots suspended in nutrient-rich water without any soil is known as:',
    options: ['Apiculture', 'Hydroponics', 'Sericulture', 'Silviculture'],
    correctAnswer: 1,
    explanation: 'Hydroponics saves up to 80–90% water compared to open-field farming and avoids soil-borne weeds.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-tf-003',
    category: 'agro-tourism',
    subject: 'Types of Farming',
    topic: 'Integrated Farming',
    question: 'Combining fish ponds in tanks with vegetable beds fed by nutrient-rich fish waste water is called:',
    options: ['Aquaponics', 'Floriculture', 'Viticulture', 'Pisciculture alone'],
    correctAnswer: 0,
    explanation: 'In aquaponics, beneficial microbes convert fish ammonia into plant-usable nitrates, cleaning water for the fish.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-tf-004',
    category: 'agro-tourism',
    subject: 'Types of Farming',
    topic: 'Bee Keeping',
    question: 'What is the scientific branch of farming dedicated to rearing honeybee colonies for honey, beeswax, and crop pollination?',
    options: ['Pisciculture', 'Apiculture', 'Horticulture', 'Olericulture'],
    correctAnswer: 1,
    explanation: 'Apiculture (from Latin "apis", bee) boosts orchard fruit yields dramatically through natural pollination.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-tf-005',
    category: 'agro-tourism',
    subject: 'Types of Farming',
    topic: 'Multi-Tier Cropping',
    question: 'Planting coconut trees (top canopy), pepper vines (middle), and pineapple or turmeric (ground layer) together demonstrates:',
    options: ['Multi-storey / Multi-tier Intercropping', 'Slash-and-burn', 'Factory farming', 'Fallowing'],
    correctAnswer: 0,
    explanation: 'Multi-tier agroforestry maximizes sunlight capture across vertical layers while protecting soil moisture.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-tf-006',
    category: 'agro-tourism',
    subject: 'Types of Farming',
    topic: 'Silk Farming',
    question: 'The cultivation of mulberry leaves and rearing of silkworms to harvest raw silk cocoons is called:',
    options: ['Sericulture', 'Vermiculture', 'Aviculture', 'Mariculture'],
    correctAnswer: 0,
    explanation: 'Sericulture turns mulberry leaf nutrition into fine silk filament spun by Bombyx mori caterpillars.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-tf-007',
    category: 'agro-tourism',
    subject: 'Types of Farming',
    topic: 'Horticulture',
    question: 'Which branch of agriculture specifically focuses on growing flowers, ornamental plants, and decorative landscapes?',
    options: ['Agronomy', 'Floriculture', 'Pastoralism', 'Silviculture'],
    correctAnswer: 1,
    explanation: 'Floriculture supplies marigolds, roses, gerberas, and orchids to festive markets and garden resorts.',
    difficulty: 'Easy'
  },

  // Crops and Seeds (7)
  {
    id: 'agr-cs-001',
    category: 'agro-tourism',
    subject: 'Crops and Seeds',
    topic: 'Shree Anna (Millets)',
    question: 'Which nutritious drought-hardy millet grains (like Jowar, Bajra, and Ragi) are celebrated in India as "Shree Anna"?',
    options: ['Refined wheat flour', 'Nutri-cereals / Millets', 'Sugarcane stalks', 'Palm oil seeds'],
    correctAnswer: 1,
    explanation: 'Millets require far less water than paddy or wheat and provide rich iron, calcium, and dietary fibre.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-cs-002',
    category: 'agro-tourism',
    subject: 'Crops and Seeds',
    topic: 'Nitrogen Fixation',
    question: 'Why do wise farmers rotate cereals like wheat with legume pulse crops (soybean, tur dal, or moong)?',
    options: ['Legumes drain extra nitrogen', 'Rhizobium bacteria in legume root nodules naturally enrich soil nitrogen', 'Legumes grow only in snow', 'They need pesticides weekly'],
    correctAnswer: 1,
    explanation: 'Symbiotic Rhizobium bacteria fix atmospheric nitrogen into soil nitrates, cutting synthetic fertilizer needs.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-cs-003',
    category: 'agro-tourism',
    subject: 'Crops and Seeds',
    topic: 'Seed Conservation',
    question: 'Seeds saved by traditional farming communities from open-pollinated local varieties so farmers can replant them every season are called:',
    options: ['Terminator seeds', 'Heirloom / Desi native seeds', 'Plastic beads', 'Sterile hybrids'],
    correctAnswer: 1,
    explanation: 'Desi heirloom seeds preserve biodiversity, pest resilience, and authentic regional flavours.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-cs-004',
    category: 'agro-tourism',
    subject: 'Crops and Seeds',
    topic: 'Fibre Crops',
    question: 'Which soil type found widely across Maharashtra’s Deccan Plateau (Regur soil) is ideal for growing cotton?',
    options: ['Sandy desert soil', 'Black cotton soil (Regur)', 'Peaty bog soil', 'Glacial gravel'],
    correctAnswer: 1,
    explanation: 'Black basaltic Regur soil retains moisture deeply and swells/cracks naturally, ideal for rainfed cotton.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-cs-005',
    category: 'agro-tourism',
    subject: 'Crops and Seeds',
    topic: 'Oilseeds',
    question: 'Groundnut (peanut) is botanically fascinating on agro-farm tours because its pods develop and ripen:',
    options: ['At the top of tall branches', 'Underground beneath the soil surface', 'Inside watery ponds', 'Only after pruning'],
    correctAnswer: 1,
    explanation: 'After yellow groundnut flowers are pollinated above ground, a stalk ("peg") bends down into the soil to form pods!',
    difficulty: 'Medium'
  },
  {
    id: 'agr-cs-006',
    category: 'agro-tourism',
    subject: 'Crops and Seeds',
    topic: 'Germination',
    question: 'Which three basic natural conditions does almost every dormant farm seed need to sprout (germinate)?',
    options: ['Dark paint, frost, and salt', 'Moisture (water), oxygen, and suitable warmth', 'Bright flashlight only', 'Plastic wrapping'],
    correctAnswer: 1,
    explanation: 'Water activates enzymes inside the seed, oxygen fuels respiration, and warmth drives cell division.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-cs-007',
    category: 'agro-tourism',
    subject: 'Crops and Seeds',
    topic: 'Golden Spice',
    question: 'Which bright yellow underground stem (rhizome) grown widely in Sangli, Maharashtra, is prized for curcumin?',
    options: ['Ginger', 'Turmeric (Haldi)', 'Cardamom', 'Clove'],
    correctAnswer: 1,
    explanation: 'Sangli in Maharashtra is one of India’s premier turmeric trading and cultivation centres.',
    difficulty: 'Easy'
  },

  // Fruits and Vegetables (7)
  {
    id: 'agr-fv-001',
    category: 'agro-tourism',
    subject: 'Fruits and Vegetables',
    topic: 'Orchards of India',
    question: 'Which city in Maharashtra is popularly known as the "Orange City" for its sweet Mandarin orange orchards?',
    options: ['Pune', 'Nagpur', 'Aurangabad', 'Thane'],
    correctAnswer: 1,
    explanation: 'Nagpur and surrounding Vidarbha districts produce GI-tagged loose-jacket Nagpur Santra oranges.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-fv-002',
    category: 'agro-tourism',
    subject: 'Fruits and Vegetables',
    topic: 'Botany on the Farm',
    question: 'Which commonly sliced salad "vegetable" grows from pollinated blossoms and contains seeds, making it botanically a fruit?',
    options: ['Potato', 'Tomato', 'Carrot', 'Spinach'],
    correctAnswer: 1,
    explanation: 'Botanically, tomatoes, cucumbers, and brinjals develop from flower ovaries containing seeds and are fruits!',
    difficulty: 'Easy'
  },
  {
    id: 'agr-fv-003',
    category: 'agro-tourism',
    subject: 'Fruits and Vegetables',
    topic: 'Plant Anatomy',
    question: 'The edible starchy tuber of a potato plant is actually a modified:',
    options: ['Taproot', 'Underground stem', 'Leaf bud', 'Flower petal'],
    correctAnswer: 1,
    explanation: 'Potatoes are underground stems (tubers) whose "eyes" are nodes capable of sprouting new stems.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-fv-004',
    category: 'agro-tourism',
    subject: 'Fruits and Vegetables',
    topic: 'Konkan Fruits',
    question: 'Which huge spiky tropical tree fruit grows directly on the main tree trunk and turns golden-sweet inside when ripe?',
    options: ['Pineapple', 'Jackfruit (Phanas)', 'Guava', 'Custard apple'],
    correctAnswer: 1,
    explanation: 'Jackfruit (Artocarpus heterophyllus) is the world’s largest tree-borne fruit, thriving across Konkan and Kerala.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-fv-005',
    category: 'agro-tourism',
    subject: 'Fruits and Vegetables',
    topic: 'Citrus & Vitamin C',
    question: 'Indian Gooseberry (Amla), grown in dryland farm orchards, is celebrated in Ayurveda as an exceptionally rich natural source of:',
    options: ['Vitamin C', 'Vitamin B12', 'Calcium carbonate only', 'Caffeine'],
    correctAnswer: 0,
    explanation: 'Amla berries pack immense levels of stable Vitamin C and antioxidants.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-fv-006',
    category: 'agro-tourism',
    subject: 'Fruits and Vegetables',
    topic: 'Tropical Creeper',
    question: 'Which bright pink "Dragon Fruit" (Kamalam) cactus thrives even in semi-arid Indian farm blocks with minimal water?',
    options: ['Climbing cactus fruit', 'Submerged marsh berry', 'Alpine pine cone', 'Arctic moss berry'],
    correctAnswer: 0,
    explanation: 'Dragon fruit (Kamalam) is a climbing epiphytic cactus producing nutrient-rich fruit on concrete trellis posts.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-fv-007',
    category: 'agro-tourism',
    subject: 'Fruits and Vegetables',
    topic: 'Dryland Orchards',
    question: 'Solapur and Nashik districts are major producers of which jewel-seeded red fruit nicknamed "Anar"?',
    options: ['Pomegranate', 'Lychee', 'Plum', 'Kiwi'],
    correctAnswer: 0,
    explanation: 'Bhagwa pomegranates thrive in semi-arid Maharashtra regions, valued for juicy ruby-red arils.',
    difficulty: 'Easy'
  },

  // Farm Animals (7)
  {
    id: 'agr-fa-001',
    category: 'agro-tourism',
    subject: 'Farm Animals',
    topic: 'Indigenous Breeds',
    question: 'Gir, Sahiwal, and Red Sindhi are celebrated native Indian breeds of:',
    options: ['Dairy cattle (cows)', 'Sheep', 'Poultry hens', 'Draft camels'],
    correctAnswer: 0,
    explanation: 'Gir and Sahiwal cows are hardy indigenous Indian dairy breeds adapted to tropical heat and rich A2 milk.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-fa-002',
    category: 'agro-tourism',
    subject: 'Farm Animals',
    topic: 'Animal Care',
    question: 'Why do cattle, goats, and sheep chew "cud" calmly while resting in shaded farm barns?',
    options: ['To sharpen teeth', 'Their four-chambered stomach regurgitates partially digested grass for thorough chewing', 'They are hiding stones', 'To cool their horns'],
    correctAnswer: 1,
    explanation: 'Ruminants ferment tough plant cellulose inside their rumen and re-chew cud to absorb maximum nutrition.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-fa-003',
    category: 'agro-tourism',
    subject: 'Farm Animals',
    topic: 'Poultry',
    question: 'In a healthy farmyard, which black-feathered native chicken breed from Madhya Pradesh is famous for high iron content and GI status?',
    options: ['Leghorn', 'Kadaknath', 'Pekin Duck', 'Silkie'],
    correctAnswer: 1,
    explanation: 'Kadaknath (Kali Masi) is a prized indigenous breed native to Jhabua, Madhya Pradesh.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-fa-004',
    category: 'agro-tourism',
    subject: 'Farm Animals',
    topic: 'Farm Helpers',
    question: 'Which intelligent herding animal or guard companion has protected farm flocks from stray predators for thousands of years?',
    options: ['Goldfish', 'Farm Shepherd Dog', 'Silkworm', 'Iguana'],
    correctAnswer: 1,
    explanation: 'Working farm dogs assist shepherds in guiding goats and sheep safely back to pens at dusk.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-fa-005',
    category: 'agro-tourism',
    subject: 'Farm Animals',
    topic: 'Goat Farming',
    question: 'Osmanabadi and Jamunapari are popular hardy Indian breeds of:',
    options: ['Goats', 'Horses', 'Rabbits', 'Geese'],
    correctAnswer: 0,
    explanation: 'The Osmanabadi goat breed originated in Maharashtra’s Dharashiv (Osmanabad) region and thrives across rural farms.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-fa-006',
    category: 'agro-tourism',
    subject: 'Farm Animals',
    topic: 'Aquaculture',
    question: 'Why do many agro-tourism farms raise ducks over calm fish ponds?',
    options: ['Ducks eat pond mosquitoes and aerate water while duck droppings fertilize plankton for fish', 'Ducks catch eagles', 'Ducks sleep underwater', 'Ducks pull tractors'],
    correctAnswer: 0,
    explanation: 'Duck-cum-fish integrated farming creates a natural symbiotic food web without synthetic pond feed.',
    difficulty: 'Hard'
  },
  {
    id: 'agr-fa-007',
    category: 'agro-tourism',
    subject: 'Farm Animals',
    topic: 'Gentle Visits',
    question: 'When children visit an agro-farm petting corral, what is the safest rule when feeding goats or rabbits?',
    options: ['Shouting loudly near ears', 'Offering farm-approved greens on a flat open palm calmly', 'Feeding packaged plastic wrappers', 'Chasing calves across pens'],
    correctAnswer: 1,
    explanation: 'Keeping fingers flat and voices calm avoids startling animals and prevents accidental nibbles.',
    difficulty: 'Easy'
  },

  // Birds and Wildlife (7)
  {
    id: 'agr-bw-001',
    category: 'agro-tourism',
    subject: 'Birds and Wildlife',
    topic: 'Friends of Farmers',
    question: 'Why do farmers actively install bamboo T-shaped perches in fields for Barn Owls and Black Drongos?',
    options: ['For decoration only', 'They naturally hunt crop-damaging rodents and insect pests', 'To scare rain clouds away', 'To weigh grain sacks'],
    correctAnswer: 1,
    explanation: 'A single barn owl family can eat hundreds of field mice per season, reducing chemical rodenticides.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-bw-002',
    category: 'agro-tourism',
    subject: 'Birds and Wildlife',
    topic: 'Nest Builders',
    question: 'Which small yellow-crowned bird weaves hanging bottle-shaped grass nests suspended safely from acacia or palm branches?',
    options: ['Baya Weaver', 'Pigeon', 'Kingfisher', 'Vulture'],
    correctAnswer: 0,
    explanation: 'Male Baya Weavers craft intricate hanging woven nests with downward entrance tubes to deter snakes.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-bw-003',
    category: 'agro-tourism',
    subject: 'Birds and Wildlife',
    topic: 'Pollinators',
    question: 'Roughly what share of the world’s flowering food crops benefit directly from insect, bird, and bat pollinators?',
    options: ['Less than 1%', 'Over 75% (around 3 out of 4 food crops)', 'Zero', 'Only underwater kelp'],
    correctAnswer: 1,
    explanation: 'Bees, butterflies, sunbirds, and bats enable fruit, vegetable, oilseed, and nut harvests worldwide.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-bw-004',
    category: 'agro-tourism',
    subject: 'Birds and Wildlife',
    topic: 'State Bird',
    question: 'Which emerald-and-yellow pigeon found in Maharashtra’s sacred groves and orchards is the State Bird of Maharashtra?',
    options: ['Indian Peacock', 'Yellow-footed Green Pigeon (Hariyal)', 'Sarus Crane', 'Great Hornbill'],
    correctAnswer: 1,
    explanation: 'Hariyal (Treron phoenicopterus) feeds high in banyan and peepal fig trees across Maharashtra.',
    difficulty: 'Hard'
  },
  {
    id: 'agr-bw-005',
    category: 'agro-tourism',
    subject: 'Birds and Wildlife',
    topic: 'Wetland Visitors',
    question: 'Which tall pink wading bird gathers in huge flocks at Maharashtra’s Bhigwan Backwaters and Thane Creek every winter?',
    options: ['Greater Flamingo', 'Penguin', 'Ostrich', 'Albatross'],
    correctAnswer: 0,
    explanation: 'Migratory Greater and Lesser Flamingos visit shallow brackish wetlands across India every winter.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-bw-006',
    category: 'agro-tourism',
    subject: 'Birds and Wildlife',
    topic: 'Natural Pest Control',
    question: 'Bright red spotted Ladybird beetles (Ladybugs) on rose and vegetable leaves help organic farms because they eat:',
    options: ['Soil rocks', 'Sap-sucking aphids and mites', 'Ripe mangoes', 'Tractor oil'],
    correctAnswer: 1,
    explanation: 'Both adult ladybird beetles and their larvae devour soft-bodied aphid pests on garden crops.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-bw-007',
    category: 'agro-tourism',
    subject: 'Birds and Wildlife',
    topic: 'Indian Ornithology',
    question: 'Who is celebrated nationwide as the "Birdman of India" for his pioneering surveys and Bombay Natural History Society work?',
    options: ['Dr. Salim Ali', 'Dr. Hargobind Khorana', 'Dr. Vikram Sarabhai', 'Srinivasa Ramanujan'],
    correctAnswer: 0,
    explanation: 'Dr. Salim Ali mapped India’s bird biodiversity and inspired sanctuaries like Bharatpur (Keoladeo).',
    difficulty: 'Easy'
  },

  // Organic Farming (7)
  {
    id: 'agr-of-001',
    category: 'agro-tourism',
    subject: 'Organic Farming',
    topic: 'Natural Manure',
    question: 'Using earthworms such as Eisenia fetida to turn farm crop residue and cow dung into dark crumbly fertilizer is called:',
    options: ['Hydro-fracking', 'Vermicomposting', 'Thermal smelting', 'Bleaching'],
    correctAnswer: 1,
    explanation: 'Vermicompost (worm castings) is rich in beneficial microbes, humus, and slow-release plant nutrients.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-of-002',
    category: 'agro-tourism',
    subject: 'Organic Farming',
    topic: 'Bio-Pest Sprays',
    question: 'Oil and cake pressed from the seeds of which sacred Indian tree are widely used in organic farming as a natural pest repellent?',
    options: ['Eucalyptus', 'Neem (Azadirachta indica)', 'Pine', 'Cactus'],
    correctAnswer: 1,
    explanation: 'Azadirachtin in neem oil disrupts insect feeding without harming pollinators when sprayed responsibly.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-of-003',
    category: 'agro-tourism',
    subject: 'Organic Farming',
    topic: 'Soil Cover',
    question: 'Spreading dry straw, leaves, or husk around fruit tree bases to block weeds and slow water evaporation is called:',
    options: ['Mulching', 'Salinization', 'Tilling deeply', 'Staking'],
    correctAnswer: 0,
    explanation: 'Organic mulching keeps roots cool, cuts irrigation water loss, and decomposes into fertile topsoil humus.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-of-004',
    category: 'agro-tourism',
    subject: 'Organic Farming',
    topic: 'Zero-Budget Mix',
    question: 'In traditional Indian natural farming, "Jeevamrut" is fermented from native cow dung, urine, jaggery, pulse flour, and soil to:',
    options: ['Wash farm roads', 'Multiply beneficial soil microorganisms around crop roots', 'Paint fences', 'Fuel diesel pumps'],
    correctAnswer: 1,
    explanation: 'Jeevamrut acts as a microbial culture inoculant that wakes up earthworms and soil bacteria.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-of-005',
    category: 'agro-tourism',
    subject: 'Organic Farming',
    topic: 'Companion Planting',
    question: 'Planting bright orange Marigold flowers along tomato or vegetable borders naturally helps:',
    options: ['Attract pollinators and repel root-knot nematodes', 'Freeze tomato roots', 'Block sunlight', 'Dry the pond'],
    correctAnswer: 0,
    explanation: 'Marigold roots release compounds that deter microscopic nematodes while their blooms bring bees and hoverflies.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-of-006',
    category: 'agro-tourism',
    subject: 'Organic Farming',
    topic: 'Certified Organic State',
    question: 'Which northeastern Himalayan state became the first state in the world to achieve 100% certified organic farming status?',
    options: ['Sikkim', 'Tripura', 'Meghalaya', 'Mizoram'],
    correctAnswer: 0,
    explanation: 'Sikkim transitioned completely to organic agriculture in 2016, banning chemical fertilizers and synthetic pesticides.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-of-007',
    category: 'agro-tourism',
    subject: 'Organic Farming',
    topic: 'Green Manure',
    question: 'Growing Sunhemp or Dhaincha and ploughing it back into damp soil before flowering is known as:',
    options: ['Green manuring', 'Acid washing', 'Subsoil blasting', 'Sand mining'],
    correctAnswer: 0,
    explanation: 'Green manure crops add fresh organic biomass and fix nitrogen quickly into depleted fields.',
    difficulty: 'Medium'
  },

  // Soil and Water (7)
  {
    id: 'agr-sw-001',
    category: 'agro-tourism',
    subject: 'Soil and Water',
    topic: 'Water Efficiency',
    question: 'Which modern irrigation system delivers water drop-by-drop right at the plant root zone, saving up to 50–70% water?',
    options: ['Flood canal irrigation', 'Drip irrigation', 'Firehose spraying', 'Open trenching'],
    correctAnswer: 1,
    explanation: 'Drip irrigation eliminates surface evaporation and runoff while keeping weeds between rows dry.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-sw-002',
    category: 'agro-tourism',
    subject: 'Soil and Water',
    topic: 'Rainwater Harvesting',
    question: 'Small earthen or stone barriers built across seasonal village streams ("Check Dams" / Bandharas) primarily help:',
    options: ['Speed up flash floods', 'Slow monsoon runoff so water percolates down to recharge village wells', 'Block fish permanently', 'Dry aquifers faster'],
    correctAnswer: 1,
    explanation: 'Watershed check dams hold monsoon water long enough for groundwater tables and borewells to recharge.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-sw-003',
    category: 'agro-tourism',
    subject: 'Soil and Water',
    topic: 'Soil Health',
    question: 'Which balanced soil texture, blending sand, silt, and clay with organic matter, is ideal for most vegetables?',
    options: ['Pure gravel', 'Loamy soil', 'Solid clay slab', 'Salty crust'],
    correctAnswer: 1,
    explanation: 'Loamy soil drains excess rainwater cleanly yet holds enough moisture and air pockets for healthy roots.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-sw-004',
    category: 'agro-tourism',
    subject: 'Soil and Water',
    topic: 'Coastal Laterite',
    question: 'The reddish-orange porous Laterite rock soil of Maharashtra’s Konkan belt is rich in oxides of:',
    options: ['Silver and mercury', 'Iron and aluminium', 'Lead and neon', 'Gold dust'],
    correctAnswer: 1,
    explanation: 'Heavy tropical monsoon leaching leaves iron and aluminium oxides behind, giving Konkan soil its brick-red hue.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-sw-005',
    category: 'agro-tourism',
    subject: 'Soil and Water',
    topic: 'Soil pH',
    question: 'If a soil lab test shows farm soil is slightly too acidic, which natural mineral amendment is commonly added to balance pH?',
    options: ['Agricultural lime (calcium carbonate)', 'Vinegar', 'Battery acid', 'Table salt'],
    correctAnswer: 0,
    explanation: 'Powdered limestone raises acidic soil pH toward the sweet spot (6.0–7.0) where nutrients unlock.',
    difficulty: 'Hard'
  },
  {
    id: 'agr-sw-006',
    category: 'agro-tourism',
    subject: 'Soil and Water',
    topic: 'Contour Bunds',
    question: 'Ploughing across slope contours rather than straight up-and-down a hill prevents:',
    options: ['Earthworm survival', 'Gully erosion that washes fertile topsoil away during heavy rain', 'Sunlight reaching leaves', 'Seed sprouting'],
    correctAnswer: 1,
    explanation: 'Contour ridges act like miniature speed bumps slowing rainwater across sloping fields.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-sw-007',
    category: 'agro-tourism',
    subject: 'Soil and Water',
    topic: 'Farm Ponds',
    question: 'A "Shet-Tale" (lined farm pond) built at the lowest corner of an Indian farm stores:',
    options: ['Diesel fuel', 'Monsoon rainwater as insurance during dry spells', 'Scrap plastic', 'Lime powder'],
    correctAnswer: 1,
    explanation: 'Shet-Tale rainwater ponds rescue orchards and vegetables during mid-season monsoon breaks.',
    difficulty: 'Easy'
  },

  // Rural Culture (7)
  {
    id: 'agr-rc-001',
    category: 'agro-tourism',
    subject: 'Rural Culture',
    topic: 'Maharashtra Harvest',
    question: 'During "Hurda Party" winter agro-tourism festivals across Maharashtra, visitors gather around embers to enjoy freshly roasted:',
    options: ['Coffee beans', 'Tender green jowar (sorghum) grains', 'Pinecones', 'Raw potatoes'],
    correctAnswer: 1,
    explanation: 'Hurda (tender roasted sweet jowar) served with peanut/garlic chutneys and curd is a beloved rural winter tradition.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-rc-002',
    category: 'agro-tourism',
    subject: 'Rural Culture',
    topic: 'Cattle Thanksgiving',
    question: 'Which deeply cherished Maharashtra farmer festival honours bullocks and farm cattle with garlands, bells, and sweet Puran Poli?',
    options: ['Holi', 'Bail Pola (Pola)', 'Raksha Bandhan', 'Baisakhi'],
    correctAnswer: 1,
    explanation: 'Observed around Shravan Amavasya, Bail Pola expresses farmers’ gratitude to the bullocks that till their fields.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-rc-003',
    category: 'agro-tourism',
    subject: 'Rural Culture',
    topic: 'Folk Art',
    question: 'Using only white rice paste on red-ochre mud walls, which famous tribal geometric art originated in Maharashtra’s Palghar/Dahanu region?',
    options: ['Madhubani', 'Warli Painting', 'Pattachitra', 'Tanjore Glass'],
    correctAnswer: 1,
    explanation: 'Warli art uses circles, triangles, and squares to depict harvests, Tarpa dances, and harmony with nature.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-rc-004',
    category: 'agro-tourism',
    subject: 'Rural Culture',
    topic: 'Harvest Season',
    question: 'In Maharashtra, Makar Sankranti welcomes longer days with sesame-jaggery "Tilgul" and festive harvest cheers of:',
    options: ['Pongal!', 'Tilgul ghya, god god bola!', 'Onam Ashamsakal!', 'Happy New Year!'],
    correctAnswer: 1,
    explanation: '"Tilgul ghya, god god bola" ("Accept sesame-jaggery and speak sweetly") celebrates warmth and community.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-rc-005',
    category: 'agro-tourism',
    subject: 'Rural Culture',
    topic: 'Clay Pottery',
    question: 'Drinking cool water stored inside a porous terracotta earthen "Matka" feels naturally chilled because:',
    options: ['Clay has internal ice cubes', 'Water seeping through tiny pores evaporates, drawing heat away', 'Silver wires chill it', 'Sunlight cools clay'],
    correctAnswer: 1,
    explanation: 'Evaporative cooling through micro-pores drops water temperature gently without electricity.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-rc-006',
    category: 'agro-tourism',
    subject: 'Rural Culture',
    topic: 'Rural Architecture',
    question: 'Coating rustic cottage courtyard floors with a traditional mix of mud and dried cow dung slurry helps keep homes:',
    options: ['Sticky and smelly', 'Cool in summer, dust-free, and naturally insect-deterrent', 'Magnetic', 'Waterproof for oceans'],
    correctAnswer: 1,
    explanation: 'Once dry, traditional earthen lipai floors act as breathable natural thermal insulators.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-rc-007',
    category: 'agro-tourism',
    subject: 'Rural Culture',
    topic: 'Jaggery Making',
    question: 'At rural "Gulhal" (sugarcane jaggery) agro-tourism units, fresh cane juice boiled in wide iron pans solidifies into:',
    options: ['Refined white bleach', 'Golden chemical-free organic Jaggery (Gud)', 'Vinegar', 'Mustard paste'],
    correctAnswer: 1,
    explanation: 'Traditional Gulhal workshops turn fresh cane juice into mineral-rich kakvi (liquid syrup) and solid jaggery blocks.',
    difficulty: 'Easy'
  },

  // Traditional Farming (7)
  {
    id: 'agr-trf-001',
    category: 'agro-tourism',
    subject: 'Traditional Farming',
    topic: 'Water Lifting',
    question: 'What is the traditional pulley-and-bucket Persian Wheel ("Rahat") powered by bullocks used for on old farms?',
    options: ['Grinding wheat', 'Lifting water steadily from open wells into irrigation channels', 'Weaving cotton', 'Chopping timber'],
    correctAnswer: 1,
    explanation: 'A vertical wheel chain of clay or metal pots scoops well water up to elevated farm channels.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-trf-002',
    category: 'agro-tourism',
    subject: 'Traditional Farming',
    topic: 'Grain Storage',
    question: 'Why did traditional Indian farmers mix dried neem leaves with stored wheat or rice inside clay "Kothi" grain bins?',
    options: ['To colour grain green', 'To repel storage weevils and moths safely without toxic chemicals', 'To add weight', 'To cook grains early'],
    correctAnswer: 1,
    explanation: 'Dried neem leaf scent keeps stored grain free of beetles safely for months.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-trf-003',
    category: 'agro-tourism',
    subject: 'Traditional Farming',
    topic: 'Soil Prep',
    question: 'Before tractors arrived, which sturdy wooden wedge implement drawn by a pair of bullocks turned over soil before sowing?',
    options: ['Plough (Nangar)', 'Combine harvester', 'Rotavator engine', 'Laser leveller'],
    correctAnswer: 0,
    explanation: 'The traditional wooden plough (Nangar) loosened topsoil gently along contour furrows.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-trf-004',
    category: 'agro-tourism',
    subject: 'Traditional Farming',
    topic: 'Bamboo Irrigation',
    question: 'In Meghalaya, villagers ingeniously channel cool mountain spring water across valleys to black pepper and betel farms using:',
    options: ['Split hollow bamboo pipes', 'Copper cables', 'Ice chutes', 'Rubber balloons'],
    correctAnswer: 0,
    explanation: 'Meghalaya’s 200-year-old bamboo drip irrigation system carries spring water over kilometres with gravity alone.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-trf-005',
    category: 'agro-tourism',
    subject: 'Traditional Farming',
    topic: 'Winnowing',
    question: 'Tossing threshed grain gently from a woven bamboo "Soop" in a natural breeze separates heavy kernels from light chaff in a process called:',
    options: ['Sowing', 'Winnowing', 'Transplanting', 'Grafting'],
    correctAnswer: 1,
    explanation: 'Winnowing relies on gravity and wind to carry light straw husks away while pure grain falls straight onto the mat.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-trf-006',
    category: 'agro-tourism',
    subject: 'Traditional Farming',
    topic: 'Weather Lore',
    question: 'Before weather satellites, how did rural farmers often sense approaching monsoon humidity changes?',
    options: ['Reading smartphone alerts', 'Observing winged termite swarms, rain frogs, and nesting heights of weaver birds', 'Checking ocean tides in landlocked fields', 'Counting tractors'],
    correctAnswer: 1,
    explanation: 'Birds, insects, and amphibians respond rapidly to barometric drops and pre-monsoon moisture.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-trf-007',
    category: 'agro-tourism',
    subject: 'Traditional Farming',
    topic: 'Panchagavya',
    question: 'In traditional Indian dairy wisdom, churning fresh curd using a wooden "Ravi" (churner) separates butter from:',
    options: ['Cream cheese', 'Buttermilk (Taak / Chaas)', 'Coconut oil', 'Sugarcane syrup'],
    correctAnswer: 1,
    explanation: 'Traditional bilona churning yields golden makkhan (butter) and refreshing probiotic buttermilk.',
    difficulty: 'Easy'
  },

  // Farm Equipment (7)
  {
    id: 'agr-fe-001',
    category: 'agro-tourism',
    subject: 'Farm Equipment',
    topic: 'Modern Machinery',
    question: 'Which versatile multi-step agricultural machine reaps standing wheat, threshes the grain, and winnows chaff in a single pass?',
    options: ['Seed drill', 'Combine Harvester', 'Cultivator tine', 'Sprinkler nozzle'],
    correctAnswer: 1,
    explanation: 'A Combine Harvester combines reaping, threshing, and cleaning simultaneously to save harvest time.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-fe-002',
    category: 'agro-tourism',
    subject: 'Farm Equipment',
    topic: 'Precision Sowing',
    question: 'Compared to scattering seeds blindly by hand ("broadcasting"), a tractor-pulled "Seed Drill" helps crops because it:',
    options: ['Burns excess seeds', 'Places seeds at uniform depth and spacing, covering them neatly with soil', 'Removes all earthworms', 'Freezes soil'],
    correctAnswer: 1,
    explanation: 'Uniform seed spacing and depth improve germination rates and shield seeds from hungry birds.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-fe-003',
    category: 'agro-tourism',
    subject: 'Farm Equipment',
    topic: 'Hand Tools',
    question: 'Which curved crescent-shaped hand blade ("Vila" / Sickle) is traditionally used for harvesting grass, paddy, and fodder?',
    options: ['Sickle', 'Auger', 'Wrench', 'Trowel'],
    correctAnswer: 0,
    explanation: 'A serrated or smooth curved sickle cuts tough grass stalks cleanly near the base.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-fe-004',
    category: 'agro-tourism',
    subject: 'Farm Equipment',
    topic: 'Smart Agri-Tech',
    question: 'How are agricultural "Kisan Drones" transforming modern Indian orchards and paddy fields?',
    options: ['Ploughing stones', 'Mapping crop health with multispectral cameras and precision-spraying nutrients in minutes', 'Carrying heavy tractors', 'Digging tube wells'],
    correctAnswer: 1,
    explanation: 'Agri-drones cover acres rapidly with minimal water volume while spotting plant stress early.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-fe-005',
    category: 'agro-tourism',
    subject: 'Farm Equipment',
    topic: 'Solar Farming',
    question: 'A "Solar Water Pump" installed in sunny rural farms eliminates farmer dependence on:',
    options: ['Rainfall', 'Expensive diesel fuel and irregular daytime grid outages', 'Soil fertility', 'Seeds'],
    correctAnswer: 1,
    explanation: 'Photovoltaic panels power submersible irrigation pumps cleanly throughout sunny days.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-fe-006',
    category: 'agro-tourism',
    subject: 'Farm Equipment',
    topic: 'Soil Pulverizing',
    question: 'Which rotating L-shaped blade attachment breaks hard soil clods into a fine seedbed in one pass behind a tractor?',
    options: ['Rotavator (Rotary Tiller)', 'Baler', 'Silage pit', 'Milking claw'],
    correctAnswer: 0,
    explanation: 'A rotavator mixes crop residue and crumbles clods efficiently prior to sowing.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-fe-007',
    category: 'agro-tourism',
    subject: 'Farm Equipment',
    topic: 'Tractor Rides',
    question: 'During agro-tourism farm tours, why do heavy farm tractors feature oversized deep-lugged rear tyres?',
    options: ['For high-speed racing', 'For maximum traction grip and wide weight distribution on soft muddy fields', 'To float on oceans', 'To look flashy'],
    correctAnswer: 1,
    explanation: 'Wide deep treads keep heavy tractors from sinking into soft soil while delivering strong pulling torque.',
    difficulty: 'Easy'
  },

  // Nature and Environment (7)
  {
    id: 'agr-ne-001',
    category: 'agro-tourism',
    subject: 'Nature and Environment',
    topic: 'Forest Hubs',
    question: 'Which UNESCO biodiversity hotspot running along India’s western edge hosts lush agro-tourism valleys from Maharashtra to Kerala?',
    options: ['Eastern Steppes', 'The Western Ghats (Sahyadris)', 'Vindhya Salt Flats', 'Deccan Dunes'],
    correctAnswer: 1,
    explanation: 'The Sahyadri / Western Ghats rank among the world’s eight "hottest hotspots" of biological diversity.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ne-002',
    category: 'agro-tourism',
    subject: 'Nature and Environment',
    topic: 'Biogas Clean Energy',
    question: 'A "Gobar Gas" (biogas) plant on an agro-farm converts livestock manure and kitchen scraps into cooking methane and:',
    options: ['Plastic sheets', 'Nutrient-rich organic slurry fertilizer', 'Crude petrol', 'Coal ash'],
    correctAnswer: 1,
    explanation: 'Anaerobic digestion captures clean methane gas for cooking while leaving odour-free bio-slurry for crops.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ne-003',
    category: 'agro-tourism',
    subject: 'Nature and Environment',
    topic: 'Sacred Groves',
    question: 'What are "Devrais" preserved for centuries by rural villages across Maharashtra’s Konkan and Sahyadri hills?',
    options: ['Concrete parking decks', 'Community-protected sacred forest groves rich in rare medicinal plants', 'Mining quarries', 'Fish markets'],
    correctAnswer: 1,
    explanation: 'Devrais act as living gene banks protecting ancient trees, orchids, and hornbill habitats.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-ne-004',
    category: 'agro-tourism',
    subject: 'Nature and Environment',
    topic: 'Clean Air',
    question: 'What gas do thriving orchard trees absorb during daylight photosynthesis while releasing life-giving oxygen?',
    options: ['Carbon dioxide', 'Carbon monoxide only', 'Helium', 'Argon'],
    correctAnswer: 0,
    explanation: 'Plants capture atmospheric CO₂ to synthesize sugars and release oxygen through stomata.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ne-005',
    category: 'agro-tourism',
    subject: 'Nature and Environment',
    topic: 'Mangroves',
    question: 'Along coastal Konkan estuaries, tangled stilt-rooted Mangrove forests protect nearby coastal villages and farms by:',
    options: ['Increasing wave damage', 'Shielding shorelines against storm surges and sheltering baby fish & crabs', 'Draining rivers dry', 'Creating salt storms'],
    correctAnswer: 1,
    explanation: 'Mangroves absorb cyclone wave energy and serve as nurseries for coastal marine life.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-ne-006',
    category: 'agro-tourism',
    subject: 'Nature and Environment',
    topic: 'Fireflies',
    question: 'Before the monsoon rains in May–June, visitors witness magical synchronized glowing firefly festivals around Bhandardara and Purushwadi because:',
    options: ['Trees hold LED bulbs', 'Fireflies flash bioluminescent signals to attract mates in unpolluted forest patches', 'Glow paint washes off rocks', 'Moonlight reflects off glass'],
    correctAnswer: 1,
    explanation: 'Clean moisture-rich Sahyadri forests with zero light pollution nurture thousands of fireflies (kajva).',
    difficulty: 'Medium'
  },
  {
    id: 'agr-ne-007',
    category: 'agro-tourism',
    subject: 'Nature and Environment',
    topic: 'Miyawaki Forests',
    question: 'The "Miyawaki method" used on modern eco-farms plants native tree saplings densely together in order to:',
    options: ['Grow fast, self-sustaining multi-layered mini forests in 3–5 years', 'Prevent any birds from nesting', 'Harvest single-species timber only', 'Stop rain completely'],
    correctAnswer: 0,
    explanation: 'Dr. Akira Miyawaki’s dense native planting accelerates canopy formation and local biodiversity 10x faster.',
    difficulty: 'Hard'
  },

  // Identify the Plant (7 — includes SVG visual identification cards!)
  {
    id: 'agr-ip-001',
    category: 'agro-tourism',
    subject: 'Identify the Plant',
    topic: 'Visual Plant ID',
    visualType: 'picture',
    visualKey: 'sunflower-bloom',
    question: 'Look at the bright golden-petalled flower turning toward the sun with a dark seed-filled centre. Identify this crop:',
    options: ['Cotton', 'Sunflower', 'Sugarcane', 'Bamboo'],
    correctAnswer: 1,
    explanation: 'Young sunflowers track the sun east-to-west (heliotropism) and yield oil-rich edible seeds.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ip-002',
    category: 'agro-tourism',
    subject: 'Identify the Plant',
    topic: 'Visual Plant ID',
    visualType: 'picture',
    visualKey: 'coconut-palm',
    question: 'Look at the tall curving unbranched trunk crowned by feathery fronds and cluster nuts. Which coastal agro-crop is this?',
    options: ['Coconut Palm', 'Apple Tree', 'Pine Cedar', 'Mustard Herb'],
    correctAnswer: 0,
    explanation: 'Called "Kalpavriksha" (Tree of Life), coconut palms provide tender water, copra oil, coir rope, and thatch.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ip-003',
    category: 'agro-tourism',
    subject: 'Identify the Plant',
    topic: 'Visual Plant ID',
    visualType: 'picture',
    visualKey: 'tulsi-herb',
    question: 'Identify the fragrant purple-stemmed medicinal courtyard shrub grown beside almost every traditional Indian farmhouse:',
    options: ['Cactus', 'Tulsi (Holy Basil)', 'Pine', 'Oak'],
    correctAnswer: 1,
    explanation: 'Ocimum tenuiflorum (Tulsi) is cherished for aromatic herbal infusions, air freshness, and Ayurveda.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ip-004',
    category: 'agro-tourism',
    subject: 'Identify the Plant',
    topic: 'Crop Identification',
    question: 'Which tall grass crop grows in segmented sweet stalks chewed directly by agro-visitors during winter farm tours?',
    options: ['Soybean', 'Sugarcane', 'Groundnut', 'Coriander'],
    correctAnswer: 1,
    explanation: 'Sugarcane stores sucrose inside jointed green/purple stalks and is actually a giant tropical grass.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ip-005',
    category: 'agro-tourism',
    subject: 'Identify the Plant',
    topic: 'Crop Identification',
    question: 'Which climbing plant covers pergola frames with broad palm-shaped leaves and hanging clusters of green or purple berries?',
    options: ['Grapevine', 'Radish', 'Wheat', 'Onion'],
    correctAnswer: 0,
    explanation: 'Grapevines climb trellises using tendrils and produce table grapes, raisins, and fresh juice.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ip-006',
    category: 'agro-tourism',
    subject: 'Identify the Plant',
    topic: 'Tree Identification',
    question: 'Look for aerial prop roots dropping from wide horizontal branches to form pillar trunks. Which monumental Indian village shade tree is this?',
    options: ['Banyan Tree (Vad)', 'Banana Plant', 'Bamboo', 'Papaya'],
    correctAnswer: 0,
    explanation: 'India’s National Tree, the Banyan (Ficus benghalensis), spreads wide canopies supported by aerial prop roots.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ip-007',
    category: 'agro-tourism',
    subject: 'Identify the Plant',
    topic: 'Spices ID',
    question: 'Known as the "Queen of Spices", which aromatic green triangular pods grow at the very base of tall ginger-like forest plants?',
    options: ['Cardamom (Elaichi)', 'Sesame', 'Chilli', 'Cumin'],
    correctAnswer: 0,
    explanation: 'Green Cardamom grows in humid shade forests of Kerala, Karnataka, and Tamil Nadu.',
    difficulty: 'Medium'
  },

  // Identify the Animal (7 — includes SVG animal cards!)
  {
    id: 'agr-ian-001',
    category: 'agro-tourism',
    subject: 'Identify the Animal',
    topic: 'Visual Wildlife ID',
    visualType: 'picture',
    visualKey: 'peacock-plume',
    question: 'Look at the crested blue-necked bird fanning iridescent green tail feathers studded with eyespots. Name India’s National Bird:',
    options: ['Indian Peacock', 'Flamingo', 'Crane', 'Hornbill'],
    correctAnswer: 0,
    explanation: 'Pavo cristatus (Indian Peafowl) thrives near farmlands, groves, and open woodland edges.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ian-002',
    category: 'agro-tourism',
    subject: 'Identify the Animal',
    topic: 'Visual Wildlife ID',
    visualType: 'picture',
    visualKey: 'honeybee-comb',
    question: 'Identify the striped winged farm visitor hovering beside hexagonal wax cells:',
    options: ['Honeybee', 'Dragonfly', 'Grasshopper', 'Termite'],
    correctAnswer: 0,
    explanation: 'Honeybees build hexagonal beeswax combs to store nectar honey and raise young bees.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ian-003',
    category: 'agro-tourism',
    subject: 'Identify the Animal',
    topic: 'Visual Wildlife ID',
    visualType: 'picture',
    visualKey: 'farm-cow',
    question: 'Look at the curved-horn dairy animal with a pronounced shoulder hump and drooping ears grazing on pasture:',
    options: ['Indigenous Indian Cow (Zebu / Gir)', 'Mountain Yak', 'Mule', 'Bison'],
    correctAnswer: 0,
    explanation: 'Indian Zebu cattle (Bos indicus) have a distinct shoulder hump and dewlap that dissipate tropical heat.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ian-004',
    category: 'agro-tourism',
    subject: 'Identify the Animal',
    topic: 'Soil Animals',
    question: 'Which segmented pink-brown creature burrows blindly underground, swallowing soil and leaving fertile castings, earning the name "Farmer’s Friend"?',
    options: ['Earthworm', 'Centipede', 'Termite', 'Mosquito'],
    correctAnswer: 0,
    explanation: 'Earthworm tunnels aerate soil for roots and rainwater infiltration while enriching organic matter.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ian-005',
    category: 'agro-tourism',
    subject: 'Identify the Animal',
    topic: 'Sahyadri Wildlife',
    question: 'Which large colourful maroon-and-cream squirrel leaping between tall Bhimashankar forest canopies is Maharashtra’s State Animal?',
    options: ['Indian Giant Squirrel (Shekru)', 'Flying Fox', 'Pangolin', 'Mongoose'],
    correctAnswer: 0,
    explanation: 'The Malabar/Indian Giant Squirrel (Shekru) thrives in undisturbed high canopy corridors of the Western Ghats.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-ian-006',
    category: 'agro-tourism',
    subject: 'Identify the Animal',
    topic: 'Farmyard Bird',
    question: 'With webbed feet, orange flat bill, and waterproof oiled feathers, which farm bird loves paddling across agro-ponds for snails?',
    options: ['Domestic Duck', 'Crow', 'Woodpecker', 'Parrot'],
    correctAnswer: 0,
    explanation: 'Ducks preen natural oil onto their feathers to stay buoyant and warm in farm ponds.',
    difficulty: 'Easy'
  },
  {
    id: 'agr-ian-007',
    category: 'agro-tourism',
    subject: 'Identify the Animal',
    topic: 'Night Visitors',
    question: 'Which nocturnal mammal navigates orchards using ultrasonic echolocation clicks and helps pollinate wild figs and flowers?',
    options: ['Fruit Bat', 'Hedgehog', 'Otter', 'Monitor Lizard'],
    correctAnswer: 0,
    explanation: 'Fruit bats and insectivorous bats are vital nocturnal pollinators and mosquito controllers.',
    difficulty: 'Medium'
  },
  {
    id: 'agr-ian-008',
    category: 'agro-tourism',
    subject: 'Identify the Animal',
    topic: 'Orchard Helpers',
    question: 'Which brightly spotted red-and-black beetle is treasured by organic farmers because it devours destructive aphids on crop leaves?',
    options: ['Ladybird Beetle (Ladybug)', 'Locust', 'Corn Borer', 'Whitefly'],
    correctAnswer: 0,
    explanation: 'A single ladybird beetle can consume hundreds of sap-sucking aphids, acting as natural biological pest control.',
    difficulty: 'Easy'
  }
];

module.exports = AGRO_TOURISM_QUESTIONS;
