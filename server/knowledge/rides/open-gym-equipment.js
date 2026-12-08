const {
  VERIFICATION_STATUS,
  UNAVAILABLE_STARLINE_SPEC_PHRASE,
  createKnowledgeRecord
} = require('../schema');

const OPEN_GYM_RECORDS = [
  createKnowledgeRecord({
    productName: 'Open Gym Equipment',
    componentName: 'Outdoor Fitness Stations, Pipe Class, Coating & Mounting',
    technicalSpecification:
      'Commercial outdoor fitness stations including Air Walker, Chest Press, Lat Pull-Down, Shoulder Builder, Twister, Leg Press, Sit-up Bench, and Cross Trainer. Built with heavy-gauge galvanized MS pipe (B-Class), zinc primer, UV-resistant dual-layer powder coating, self-lubricating nylon bearings, and stainless steel fasteners.',
    materialGrade: 'Heavy-gauge galvanized MS pipe (B-Class); zinc primer + UV-resistant dual-layer powder coating; stainless steel fasteners',
    dimensions: 'Age group: 12 years & above; Outdoor parks, resorts & residential campuses; Reinforced RCC pedestal / concrete footing ground anchoring',
    thickness: 'B-Class (Medium Class) MS pipe per IS 1239 / IS 1161 (exact station-by-station pipe NB/OD & wall thickness depends on individual station frame)',
    applicableStandard: 'IS 1239 (B-Class MS pipe reference), EN 16630 (Permanently Installed Outdoor Fitness Equipment — industry reference)',
    sourceReference: 'Starline Verified Product Catalog (js/products-catalog.js) & product/open-gym-equipment.html',
    calculationFormula:
      'Pipe Weight (kg/m) = (OD_mm - t_mm) * t_mm * 0.0246615; Concrete Footing Volume (m3) = L_m * W_m * D_m',
    safetyRequirements:
      'Eliminate crush/shear pinch points at moving linkages, maintain minimum free-space zones around swinging arms/pedals, and anchor securely into reinforced RCC pedestals.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['open gym', 'outdoor gym', 'air walker', 'chest press', 'b-class', 'powder coating', 'rcc pedestal']
  }),
  createKnowledgeRecord({
    productName: 'Open Gym Equipment',
    componentName: 'Exact Station Pipe Diameters, Bearing Specs & Concrete Pedestal Dimensions',
    technicalSpecification:
      UNAVAILABLE_STARLINE_SPEC_PHRASE +
      ' Starline verifies heavy-gauge galvanized B-Class MS pipe and RCC pedestal mounting, but exact nominal pipe sizes per station (e.g., main upright 4" NB vs handle 1" NB) and exact footing depth/width are issued per station fabrication drawing and site soil condition.',
    materialGrade: 'Galvanized B-Class MS pipe (exact NB/OD per station)',
    dimensions: 'Unavailable in public Starline catalog',
    thickness: 'B-Class MS pipe (exact mm per NB size per IS 1239)',
    applicableStandard: 'IS 1239, EN 16630, IS 456',
    sourceReference: 'Starline Scope Boundary — Individual station fabrication drawings not published in public catalog',
    calculationFormula: 'Concrete pedestal volume per station = L * W * D (site-dependent)',
    safetyRequirements:
      'Ensure smooth weld grinding, sealed tube ends against water ingress, and proper curing of RCC foundation pedestals before equipment commissioning.',
    verificationStatus: VERIFICATION_STATUS.UNAVAILABLE_SITE_SPECIFIC,
    keywords: ['open gym pipe size', 'open gym foundation', 'open gym thickness']
  })
];

module.exports = OPEN_GYM_RECORDS;
