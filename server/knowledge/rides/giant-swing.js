const {
  VERIFICATION_STATUS,
  UNAVAILABLE_STARLINE_SPEC_PHRASE,
  createKnowledgeRecord
} = require('../schema');

const GIANT_SWING_RECORDS = [
  createKnowledgeRecord({
    productName: 'Giant Swing',
    componentName: 'System Configuration, Tower Heights & Rider Capacity',
    technicalSpecification:
      'Massive A-frame pendulum swing hoisting 2 to 4 riders simultaneously via an electric winch before mechanical quick-release into a high-speed free-fall pendulum arc.',
    materialGrade: 'Heavy MS structural frame; 12 mm galvanized wire rope; alloy/iron carabiners',
    dimensions: 'Standard tower height options: 40 ft, 50 ft, 60 ft, 70 ft, and 100 ft; Capacity: 2 to 4 persons simultaneously; Age: 10+ years',
    thickness: 'Exact member thickness varies by selected height (40–100 ft) and site wind/foundation design',
    applicableStandard: 'ASTM F2291 / EN 13814 / IS 800 (Reference structural & amusement engineering practice)',
    sourceReference: 'Starline Verified Product Catalog (js/products-catalog.js) & product/giant-swing.html',
    calculationFormula:
      'Peak Bottom Cable/Rod Tension T_max = m * g * (3 - 2 * cos(theta_0)), where theta_0 is release angle from vertical',
    safetyRequirements:
      'Mandatory dual/redundant harness attachments, mechanical quick-release lock inspection, electric winch emergency stop, clear swing arc safety zone, and qualified structural/ride engineer certification.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['giant swing', '40ft', '40 foot', '50ft', '60ft', '70ft', '100ft', 'pendulum']
  }),
  createKnowledgeRecord({
    productName: 'Giant Swing',
    componentName: 'Hoist Drive, Motor, Gearbox & Rigging Assembly',
    technicalSpecification:
      'Equipped with a 3 HP industrial gearbox and electric brake motor, remote control console, pedestal bearings, quick-release lock, modified multi-rider swing harness, 12 mm galvanized wire rope, U-clamps, and alloy/iron carabiners.',
    materialGrade: '3 HP industrial brake motor + gearbox; 12 mm galvanized steel wire rope; alloy steel connectors',
    dimensions: '12 mm galvanized wire rope; 3 HP industrial gearbox & brake motor (verified catalog listing)',
    thickness: '12 mm wire rope nominal diameter',
    applicableStandard: 'IS 2266 / ISO 2408 (wire ropes), industrial brake motor & hoist safety practice',
    sourceReference: 'Starline Verified Product Catalog (js/products-catalog.js — Giant Swing)',
    calculationFormula:
      'Winch Power P (W) = (m * g * v) / efficiency; Drum Torque T (N*m) = (m * g) * (Drum_Diameter_m / 2)',
    safetyRequirements:
      'Fail-safe electromagnetic brake on hoist motor, limit switches for upper hoist travel, and NDT inspection of pivot bearings and release shackle.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['giant swing motor', '3hp', 'gearbox', 'winch', 'quick release', '12mm wire rope']
  }),
  createKnowledgeRecord({
    productName: 'Giant Swing',
    componentName: '40ft–100ft A-Frame Pipe Size, Wall Thickness & Foundation Specs',
    technicalSpecification:
      UNAVAILABLE_STARLINE_SPEC_PHRASE +
      ' While Starline offers 40 ft to 100 ft Giant Swing towers built from heavy MS structural frames, the exact approved MS pipe NB/OD, wall thickness (mm), gusset/base plate sizes, and RCC footing dimensions for a 40-foot (or taller) Giant Swing are not published in the public catalog and depend on structural dynamic load analysis, wind zone, and site soil bearing capacity.',
    materialGrade: 'Heavy structural MS / IS 2062 / IS 1161 (exact grade/thickness per project structural drawing)',
    dimensions: 'Unavailable in public Starline catalog (custom engineered per 40ft / 50ft / 60ft / 70ft / 100ft project)',
    thickness: 'Unavailable in public Starline catalog',
    applicableStandard: 'IS 800, IS 875 Part 3 (Wind), IS 456 (RCC Foundations)',
    sourceReference: 'Starline Scope Boundary — Not published in js/products-catalog.js or product/giant-swing.html',
    calculationFormula:
      'Dynamic amplification during pendulum swing bottom-of-arc increases static load by up to 2x–3x depending on release angle theta_0.',
    safetyRequirements:
      'Do NOT fabricate a 40 ft or taller Giant Swing using guessed pipe sizes; require stamped structural engineering calculations for leg buckling, lateral sway, pivot shear, and uplift foundations.',
    verificationStatus: VERIFICATION_STATUS.UNAVAILABLE_SITE_SPECIFIC,
    keywords: ['40ft giant swing pipe', 'giant swing pipe', 'giant swing thickness', 'giant swing foundation']
  })
];

module.exports = GIANT_SWING_RECORDS;
