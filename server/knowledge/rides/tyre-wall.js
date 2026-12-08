const {
  VERIFICATION_STATUS,
  UNAVAILABLE_STARLINE_SPEC_PHRASE,
  createKnowledgeRecord
} = require('../schema');

const TYRE_WALL_RECORDS = [
  createKnowledgeRecord({
    productName: 'Tyre & Balance Obstacles (Tyre Wall)',
    componentName: 'Tyre Climb Wall, Swinging Tyre Steps & Suspension Hardware',
    technicalSpecification:
      'Challenging agility and climbing obstacles including Tyre Climb Wall, Swinging Tyre Steps, Horizontal Tyre Crawl Tunnel, and Suspended Walkways using reinforced industrial automobile tyres with drainage weep holes suspended by calibrated short-link chains and sleeved cables.',
    materialGrade: 'Reinforced automobile tyres with drainage weep holes; 8–10 mm calibrated galvanized short-link steel chain with nylon outer sleeves; drop-forged eye bolts & nyloc nuts',
    dimensions: 'Chain gauge: 8–10 mm; Balance beams (paired obstacle): 100–200 mm width x 3–6 m span; Structural safety factor: 5:1 on dynamic suspension connections',
    thickness: '8–10 mm chain links; mounting backing plates & frame steel thickness per obstacle height',
    applicableStandard: 'EN 15567 (when part of aerial rope/ninja course), 5:1 structural safety factor on dynamic suspension hardware',
    sourceReference: 'Starline Verified Product Catalog (js/products-catalog.js — Tyre & Balance Obstacles)',
    calculationFormula:
      'Required Suspension Chain Working Load Limit (WLL) >= (Dynamic_User_Load * Safety_Factor) / Number_of_Load_Sharing_Chains',
    safetyRequirements:
      'Drill bottom weep/drainage holes in every tyre to prevent stagnant water and mosquito breeding; inspect nyloc nuts, swivel hinge brackets, and nylon chain sleeves (pinch-point protection) regularly.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['tyre wall', 'tire wall', 'tyre obstacles', 'swinging tyre', 'short-link chain', '5:1']
  }),
  createKnowledgeRecord({
    productName: 'Tyre Wall',
    componentName: 'Exact Support Frame Pipe Size, Wall Thickness & Footing',
    technicalSpecification:
      UNAVAILABLE_STARLINE_SPEC_PHRASE +
      ' While Starline verifies 8–10 mm galvanized short-link chains, swivel brackets, and 5:1 connection safety factor, the exact support frame pipe diameter, wall thickness, tyre matrix dimensions, and concrete footing specs depend on wall height and obstacle span.',
    materialGrade: 'Mild steel / galvanized steel frame (exact section per project drawing)',
    dimensions: 'Unavailable in public Starline catalog',
    thickness: 'Unavailable in public Starline catalog',
    applicableStandard: 'IS 800, EN 15567, IS 456',
    sourceReference: 'Starline Scope Boundary — Custom dimensions per site layout',
    calculationFormula: 'Frame overturning & beam bending depend on tyre count, wind area, and simultaneous climber weight',
    safetyRequirements:
      'Elevated tyre walls (>2–3 m) require continuous safety belay/harness systems and structural frame verification.',
    verificationStatus: VERIFICATION_STATUS.UNAVAILABLE_SITE_SPECIFIC,
    keywords: ['tyre wall frame', 'tyre wall pipe', 'tyre wall thickness']
  })
];

module.exports = TYRE_WALL_RECORDS;
