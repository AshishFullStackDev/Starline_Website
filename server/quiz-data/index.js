const CLASS_5_QUESTIONS = require('./class5');
const CLASS_6_QUESTIONS = require('./class6');
const CLASS_7_QUESTIONS = require('./class7');
const CLASS_8_QUESTIONS = require('./class8');
const CLASS_9_QUESTIONS = require('./class9');
const CLASS_10_QUESTIONS = require('./class10');
const RESORT_HOTEL_QUESTIONS = require('./resortHotel');
const AGRO_TOURISM_QUESTIONS = require('./agroTourism');
const ADVENTURE_PARK_QUESTIONS = require('./adventurePark');
const GENERAL_KNOWLEDGE_QUESTIONS = require('./generalKnowledge');
const FUN_ENTERTAINMENT_QUESTIONS = require('./funEntertainment');

const SUPPORTED_BOARDS = [
  { id: 'maharashtra', name: 'Maharashtra State Board', status: 'active', classes: [5, 6, 7, 8, 9, 10] },
  { id: 'cbse', name: 'CBSE', status: 'extensible', classes: [] }
];

const GAME_MODES = [
  {
    id: 'practice',
    name: 'Practice Mode',
    tagline: 'Learn at your pace',
    description: 'Relaxed quiz with instant explanation review toggles and zero timer stress.',
    defaultSecondsPerQuestion: 45,
    timed: false
  },
  {
    id: 'timed',
    name: 'Timed Challenge',
    tagline: 'Beat the countdown',
    description: 'Auto-advancing quiz timer built to test quick recall and speed accuracy.',
    defaultSecondsPerQuestion: 25,
    timed: true
  },
  {
    id: 'rapid-fire',
    name: 'Rapid Fire',
    tagline: '12-second blitz',
    description: 'High-adrenaline speed round with tight countdowns and live streak combo bonuses.',
    defaultSecondsPerQuestion: 12,
    timed: true
  },
  {
    id: 'picture-quiz',
    name: 'Picture & Visual Quiz',
    tagline: 'Identify photos, logos & scenes',
    description: 'Focus exclusively on visual challenges, landmarks, park gear, agro specimens & spot-the-difference cards.',
    defaultSecondsPerQuestion: 30,
    timed: true
  },
  {
    id: 'daily-challenge',
    name: 'Daily Challenge',
    tagline: '10 fresh daily questions',
    description: 'One global daily challenge refreshed at midnight IST to build your daily winning streak.',
    defaultSecondsPerQuestion: 25,
    timed: true
  },
  {
    id: 'family-challenge',
    name: 'Family & Group Mode',
    tagline: 'Pass-and-play teams',
    description: 'Turn-based family & resort table game where 2–6 players or teams compete side by side.',
    defaultSecondsPerQuestion: 30,
    timed: true
  },
  {
    id: 'multiplayer',
    name: 'Multiplayer Live Room',
    tagline: 'Real-time friend & guest battles',
    description: 'Create or join a 6-character live WebSocket room with friends, families, or resort tables.',
    defaultSecondsPerQuestion: 20,
    timed: true
  },
  {
    id: 'tournament',
    name: 'Tournament Arena',
    tagline: 'Organized competitions',
    description: 'Scheduled resort, school, and festival championships with verified podium leaderboards.',
    defaultSecondsPerQuestion: 25,
    timed: true
  },
  {
    id: 'full',
    name: 'Full 100-Question Test',
    tagline: 'Complete marathon bank',
    description: 'Tackle the complete 100-question mastery test for any class or arena zone.',
    defaultSecondsPerQuestion: 30,
    timed: true
  }
];

const QUIZ_CATEGORIES = [
  {
    id: 'education',
    slug: 'education',
    subjectLabel: 'Subjects',
    name: 'Education Arena',
    tagline: 'Classes 5 to 10 · 600 Verified Questions',
    description: 'Structured school quizzes for Classes 5–10 aligned with the Maharashtra State Board across Maths, Science, EVS, History, Geography, Civics, English, Computer Science & GK.',
    icon: 'GraduationCap',
    accentColor: '#E8771F',
    heroImage: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&h=675&q=80',
    fallbackImage: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1200&h=675&q=80',
    heroImageAlt: 'School students studying together in a classroom with teacher and board',
    subtopics: ['Mathematics', 'Science', 'Environmental Studies', 'History', 'Geography', 'Civics', 'English', 'Computer Science', 'General Knowledge'],
    supportsClasses: true,
    supportedCounts: [10, 20, 100],
    published: true
  },
  {
    id: 'resort-hotel',
    slug: 'resort-hotel',
    subjectLabel: 'Topics',
    name: 'Resort & Hotel Arena',
    tagline: 'Tourism · Landmarks · Hospitality · Dining',
    description: 'Built for resort guests, tourists & families: explore world landmarks, Indian heritage getaways, global cuisines, luxury hospitality & visual travel riddles.',
    icon: 'Hotel',
    accentColor: '#0EA5E9',
    heroImage: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&h=675&q=80',
    fallbackImage: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&h=675&q=80',
    heroImageAlt: 'Luxury holiday resort swimming pool with wooden sun deck, lounge chairs, and palm trees',
    subtopics: [
      'World Tourism', 'Famous Tourist Destinations', 'Indian Tourism', 'Hotel and Hospitality Knowledge',
      'Food and Cuisine', 'Travel Trivia', 'Luxury Resorts', 'Famous Hotels',
      'Identify the Destination', 'Guess the Famous Landmark', 'Family Fun Quiz', 'Travel Riddles'
    ],
    supportsClasses: false,
    supportedCounts: [10, 20, 50, 100],
    published: true
  },
  {
    id: 'agro-tourism',
    slug: 'agro-tourism',
    subjectLabel: 'Topics',
    name: 'Agro Tourism Arena',
    tagline: 'Farms · Crops · Rural Heritage · Wildlife',
    description: 'Celebrate Indian farming, organic orchards, farm animals, birds, soil & water conservation, farm tools, and visual plant/animal identification games.',
    icon: 'Sprout',
    accentColor: '#16A34A',
    heroImage: 'https://images.unsplash.com/photo-1786881923514-2404a2e86acc?auto=format&fit=crop&w=1200&h=675&q=80',
    fallbackImage: 'https://images.unsplash.com/photo-1483871788521-4f224a86e166?auto=format&fit=crop&w=1200&h=675&q=80',
    heroImageAlt: 'Lush green agricultural farm terraces with coconut palms and countryside landscape',
    subtopics: [
      'Indian Agriculture', 'Types of Farming', 'Crops and Seeds', 'Fruits and Vegetables',
      'Farm Animals', 'Birds and Wildlife', 'Organic Farming', 'Soil and Water',
      'Rural Culture', 'Traditional Farming', 'Farm Equipment', 'Nature and Environment',
      'Identify the Plant', 'Identify the Animal'
    ],
    supportsClasses: false,
    supportedCounts: [10, 20, 50, 100],
    published: true
  },
  {
    id: 'adventure-park',
    slug: 'adventure-park',
    subjectLabel: 'Topics',
    name: 'Adventure Park Arena',
    tagline: 'Ziplines · Climbing · Equipment · Safety',
    description: 'Discover aerial rides, rope courses, trekking, camping, water sports, real park equipment ID photos, world records & essential safety awareness.',
    icon: 'Compass',
    accentColor: '#FF4500',
    heroImage: 'https://images.unsplash.com/photo-1564369781476-992e30d7c978?auto=format&fit=crop&w=1200&h=675&q=80',
    fallbackImage: 'https://images.unsplash.com/photo-1557685888-2d3621ddf615?auto=format&fit=crop&w=1200&h=675&q=80',
    heroImageAlt: 'Outdoor adventure park guest riding an aerial zipline above green treetops',
    safetyNotice: 'Adventure safety quizzes provide general visitor awareness only and do not replace professional training, certified gear checks, or on-site operator instructions.',
    subtopics: [
      'Adventure Sports', 'Zipline Knowledge', 'Wall Climbing', 'Rope Courses',
      'Rock Climbing', 'Trekking', 'Camping', 'Water Sports',
      'Outdoor Activities', 'Adventure Equipment', 'Safety Awareness',
      'Identify Adventure Equipment', 'Adventure World Records', 'Famous Adventure Destinations'
    ],
    supportsClasses: false,
    supportedCounts: [10, 20, 50, 100],
    published: true
  },
  {
    id: 'general-knowledge',
    slug: 'general-knowledge',
    subjectLabel: 'Topics',
    name: 'General Knowledge Arena',
    tagline: 'India · World · Science · Space · Records',
    description: 'Challenge every age group across Indian & World GK, History, Geography, Science, Constitution, Inventions, Space, Current Affairs & World Records.',
    icon: 'Globe',
    accentColor: '#2563EB',
    heroImage: 'https://images.unsplash.com/photo-1521295121783-8a321d551ad2?auto=format&fit=crop&w=1200&h=675&q=80',
    fallbackImage: 'https://images.unsplash.com/photo-1576888841486-afe7f1b2d74a?auto=format&fit=crop&w=1200&h=675&q=80',
    heroImageAlt: 'World globe on a study table representing geography, science, and global knowledge',
    subtopics: [
      'Indian GK', 'World GK', 'History', 'Geography', 'Science',
      'Current Affairs', 'Indian Constitution', 'Famous Personalities',
      'Inventions and Discoveries', 'Space and Universe', 'World Records'
    ],
    supportsClasses: false,
    supportedCounts: [10, 20, 50, 100],
    published: true
  },
  {
    id: 'fun-entertainment',
    slug: 'fun-entertainment',
    subjectLabel: 'Topics',
    name: 'Fun & Entertainment Arena',
    tagline: 'Riddles · Emojis · Logos · Sports · Puzzles',
    description: 'Packed with interactive Brain Teasers, Visual Pictures, Logos, Memory Flash challenges, Emoji puzzles, Spot-the-Difference scenes, Movies & Sports.',
    icon: 'Gamepad2',
    accentColor: '#9333EA',
    heroImage: 'https://images.unsplash.com/photo-1629760946220-5693ee4c46ac?auto=format&fit=crop&w=1200&h=675&q=80',
    fallbackImage: 'https://images.unsplash.com/photo-1523875194681-bedd468c58bf?auto=format&fit=crop&w=1200&h=675&q=80',
    heroImageAlt: 'Colorful tabletop board game pawns, dice, and playing cards for family entertainment and brain games',
    subtopics: [
      'Brain Teasers', 'Riddles', 'Logical Reasoning', 'Guess the Picture',
      'Guess the Logo', 'Guess the Celebrity', 'Guess the Movie', 'Guess the Animal',
      'Memory Challenge', 'Word Games', 'Number Puzzles', 'Emoji Quiz',
      'Spot the Difference', 'Personality Trivia', 'Cricket Quiz', 'Football Quiz'
    ],
    supportsClasses: false,
    supportedCounts: [10, 20, 50, 100],
    published: true
  }
];

const QUIZ_CATEGORY_ALIASES = {
  'sports-arena': 'fun-entertainment',
  'fun-brain-games': 'fun-entertainment',
  'nature-adventure': 'adventure-park',
  'technology-zone': 'general-knowledge'
};

function resolveCategoryId(slugOrId) {
  const clean = String(slugOrId || '').trim().toLowerCase();
  return QUIZ_CATEGORY_ALIASES[clean] || clean;
}

const EDUCATION_BY_CLASS = {
  5: CLASS_5_QUESTIONS,
  6: CLASS_6_QUESTIONS,
  7: CLASS_7_QUESTIONS,
  8: CLASS_8_QUESTIONS,
  9: CLASS_9_QUESTIONS,
  10: CLASS_10_QUESTIONS
};

const BASE_QUESTIONS = [
  ...CLASS_5_QUESTIONS,
  ...CLASS_6_QUESTIONS,
  ...CLASS_7_QUESTIONS,
  ...CLASS_8_QUESTIONS,
  ...CLASS_9_QUESTIONS,
  ...CLASS_10_QUESTIONS,
  ...RESORT_HOTEL_QUESTIONS,
  ...AGRO_TOURISM_QUESTIONS,
  ...ADVENTURE_PARK_QUESTIONS,
  ...GENERAL_KNOWLEDGE_QUESTIONS,
  ...FUN_ENTERTAINMENT_QUESTIONS
];

function getEducationSummary() {
  return [5, 6, 7, 8, 9, 10].map((cls) => {
    const items = EDUCATION_BY_CLASS[cls] || [];
    const subjects = {};
    for (const q of items) {
      subjects[q.subject] = (subjects[q.subject] || 0) + 1;
    }
    return {
      classLevel: cls,
      label: `Class ${cls}`,
      board: 'Maharashtra State Board',
      totalQuestions: items.length,
      subjects
    };
  });
}

module.exports = {
  SUPPORTED_BOARDS,
  GAME_MODES,
  QUIZ_CATEGORIES,
  QUIZ_CATEGORY_ALIASES,
  resolveCategoryId,
  EDUCATION_BY_CLASS,
  BASE_QUESTIONS,
  getEducationSummary
};
