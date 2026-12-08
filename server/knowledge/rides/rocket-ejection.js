const {
  VERIFICATION_STATUS,
  UNAVAILABLE_STARLINE_SPEC_PHRASE,
  createKnowledgeRecord
} = require('../schema');

const ROCKET_EJECTION_RECORDS = [
  createKnowledgeRecord({
    productName: 'Rocket Ejection',
    componentName: 'Twin-Tower Reverse Bungee Footprint, Capacity & Components',
    technicalSpecification:
      'High-altitude twin-tower reverse bungee catapult using tensioned bungee cords and automated launch winches to propel riders skyward into zero-gravity vertical oscillation.',
    materialGrade: 'Metallic structural steel towers; 12 mm bungee cord; 12 mm static rope; alloy/steel carabiners',
    dimensions: 'Footprint / Dimensions: 15 ft (W) x 30 ft (L) x 42 ft (H); Weight capacity: Max 100 kg per rider; Age: 10+ years',
    thickness: '12 mm bungee cord & 12 mm static rope (tower member thicknesses are structural-drawing specific)',
    applicableStandard: 'EN 13814 / ASTM F2291 (Reference amusement ride practice); CE/EN PPE standards for harness/carabiners',
    sourceReference: 'Starline Verified Product Catalog (js/products-catalog.js — Rocket Ejection)',
    calculationFormula:
      'Elastic Stored Energy E = 0.5 * k * x^2; Peak Launch Acceleration a = (F_bungee - m*g) / m',
    safetyRequirements:
      'Strict bungee cord cycle-count logging & replacement schedule, redundant static backup lines, lock-out launch interlocks, and qualified structural/ride engineering verification.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['rocket ejection', 'reverse bungee', 'slingshot', 'catapult', '42ft', '15ft x 30ft']
  }),
  createKnowledgeRecord({
    productName: 'Rocket Ejection',
    componentName: 'Winch Drive, Gearbox, Ejection Hook & Control Console',
    technicalSpecification:
      'Uses 3-phase electric brake motor, worm gearbox, remote control console, winding drum, pedestal bearing, ejection hook, harness, helmet, and galvanized wire ropes.',
    materialGrade: '3-phase industrial brake motor + worm gearbox; forged/alloy ejection hook & carabiners',
    dimensions: 'Catalog specifies 3-phase electric brake motor & worm gearbox (exact kW/HP & gear ratio are project/drawing specific)',
    thickness: 'Site/drawing specific for drum wall and tower base plates',
    applicableStandard: 'IS / IEC motor & brake standards; wire rope safety standards',
    sourceReference: 'Starline Verified Product Catalog (js/products-catalog.js — Rocket Ejection)',
    calculationFormula:
      'Winch Pull Force = Total Pre-Tension Load; Motor Power P = (F_pull * v_wind) / efficiency',
    safetyRequirements:
      'Ejection release hook must be proof-load tested and inspected before every operating shift; dual-channel emergency stop required.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['rocket ejection motor', 'worm gearbox', 'ejection hook', '3-phase']
  }),
  createKnowledgeRecord({
    productName: 'Rocket Ejection',
    componentName: 'Tower Steel Section Sizes, Bungee Stiffness & Foundation Drawing',
    technicalSpecification:
      UNAVAILABLE_STARLINE_SPEC_PHRASE +
      ' Exact tower leg pipe/beam section sizes, wall thickness, exact motor kW rating, bungee cord stiffness constant (k), and foundation block dimensions are not published in the public catalog.',
    materialGrade: 'Metallic structural steel (exact IS 2062 / IS 1161 section per engineering drawing)',
    dimensions: 'Unavailable in public Starline catalog (overall envelope 15ft x 30ft x 42ft is verified)',
    thickness: 'Unavailable in public Starline catalog',
    applicableStandard: 'IS 800, IS 456, EN 13814 / ASTM F2291',
    sourceReference: 'Starline Scope Boundary — Not published in public catalog',
    calculationFormula: 'Requires dynamic snap-back and uplift foundation load analysis',
    safetyRequirements:
      'High-acceleration catapult rides MUST undergo certified structural, mechanical, and PPE engineering verification prior to fabrication or installation.',
    verificationStatus: VERIFICATION_STATUS.UNAVAILABLE_SITE_SPECIFIC,
    keywords: ['rocket ejection pipe', 'rocket ejection foundation', 'rocket ejection thickness']
  })
];

module.exports = ROCKET_EJECTION_RECORDS;
