const {
  VERIFICATION_STATUS,
  UNAVAILABLE_STARLINE_SPEC_PHRASE,
  createKnowledgeRecord
} = require('../schema');

const ZIPLINE_RECORDS = [
  createKnowledgeRecord({
    productName: 'Zip Line',
    componentName: 'System Overview, Span & Rider Capacity',
    technicalSpecification:
      'Overhead galvanized wire-rope zip line connecting takeoff and landing platforms across canopies, lakes, hills, or resort grounds; supports flat ground with structural towers or natural elevation gradients.',
    materialGrade: 'Mild steel towers + Usha Martin galvanized wire rope (1770/1960 N/mm2 IWRC class)',
    dimensions: 'Span length: 50 m to 1000 m+ customized span; Age group: 6 years & above',
    thickness: 'Site-engineered tower section & cable gauge based on span and wind/terrain load',
    applicableStandard: 'CE EN 12278, ACCT commercial zipline standards, IS 2266 / ISO 2408 (wire ropes)',
    sourceReference: 'Starline Verified Product Catalog (js/products-catalog.js) & product/zipline.html',
    calculationFormula:
      'Slope (%) = (Elevation Drop / Horizontal Span) * 100; Parabolic Cable Tension H = (P*L)/(4*s) + (w*L^2)/(8*s)',
    safetyRequirements:
      'Requires site survey, topographic elevation profiling, qualified structural/ride engineering verification, proof-load testing, and daily pre-ride cable/brake inspection.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['zipline', 'zip line', 'span', 'capacity', 'slope', 'gradient']
  }),
  createKnowledgeRecord({
    productName: 'Zip Line',
    componentName: 'Wire Rope, Trolley, Braking & Rigging Hardware',
    technicalSpecification:
      'Dual-sheave sealed-bearing tandem stainless steel trolleys rated up to 100 km/h (28 m/s), 8–16 mm high-tensile galvanized/SS wire ropes, Tiger U-clamps, heavy thimbles, drop-forged turnbuckles, progressive compression spring brakes, zip stopper deceleration systems, bungee catch blocks, and backup tethers.',
    materialGrade: 'Galvanized / Stainless Steel IWRC wire rope (8–16 mm); forged alloy/galvanized rigging hardware',
    dimensions: 'Wire rope compatibility: 8 mm to 16 mm (8–24 mm in heavy rigging catalog); Hardware breaking strength: 25–40 kN',
    thickness: 'Cable diameter 8 mm to 16 mm depending on span, sag, and tension requirements',
    applicableStandard: 'CE EN 12278, ACCT, IS 2266 / ISO 2408, US Fed Spec FF-T-791b (turnbuckles)',
    sourceReference: 'Starline Verified Product Catalog (Zipline Equipment & Steel Cables, Anchors & Rigging Equipment)',
    calculationFormula:
      'Minimum Cable Breaking Load >= Desired Safety Factor (e.g., 5:1 or 6:1) * Maximum Dynamic Working Tension',
    safetyRequirements:
      'Primary brake + backup arrest system mandatory at landing; Tiger U-clamp torque and direction ("never saddle a dead horse") must be verified.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['zipline trolley', 'zipline cable', 'wire rope', 'brake', 'zip stopper', 'turnbuckle', 'u-clamp']
  }),
  createKnowledgeRecord({
    productName: 'Zip Line',
    componentName: 'Launch/Landing Tower Pipe Size, Wall Thickness & Foundation Footing',
    technicalSpecification:
      UNAVAILABLE_STARLINE_SPEC_PHRASE +
      ' Exact mild steel pipe diameter, wall thickness, bracing layout, concrete footing depth, and anchor bolt schedule for a specific zipline tower are custom-engineered per span, tower height, cable tension, wind zone, and soil bearing capacity (SBC).',
    materialGrade: 'IS 2062 E250 / E350 / IS 1161 structural steel (reference practice; project-specific)',
    dimensions: 'Site-specific (depends on takeoff/landing tower height and horizontal cable pull)',
    thickness: 'Site-specific (must be determined by structural analysis, not generic rules of thumb)',
    applicableStandard: 'IS 800 (Steel), IS 875 Part 3 (Wind), IS 456 (Concrete), EN 15567 / ACCT',
    sourceReference: 'Starline Scope Boundary — Not published as a fixed standard dimension in Starline docs',
    calculationFormula:
      'Tower Overturning Moment M = Horizontal_Cable_Tension * Tower_Height + Wind_Moment',
    safetyRequirements:
      'Human-carrying zipline towers carry massive horizontal cable tension in addition to vertical loads; structural & geotechnical engineer sign-off is mandatory before fabrication or concrete pouring.',
    verificationStatus: VERIFICATION_STATUS.UNAVAILABLE_SITE_SPECIFIC,
    keywords: ['zipline tower', 'pipe thickness', 'zipline foundation', 'zipline footing', 'tower pipe']
  })
];

module.exports = ZIPLINE_RECORDS;
