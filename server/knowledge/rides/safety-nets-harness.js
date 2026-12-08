const {
  VERIFICATION_STATUS,
  createKnowledgeRecord
} = require('../schema');

const SAFETY_NETS_HARNESS_RECORDS = [
  createKnowledgeRecord({
    productName: 'Safety Harness & Belts',
    componentName: 'Full-Body, Sit, Chest & Kids Harnesses',
    technicalSpecification:
      'Commercial adventure harnesses (Full-Body, Sit/Seat, Chest, and Kids models) stitched from 44/45 mm high-tenacity abrasion-resistant polyester webbing with rapid-adjust buckles and forged alloy steel dorsal & ventral D-rings.',
    materialGrade: '44/45 mm high-tenacity polyester webbing; forged alloy steel D-rings with corrosion-resistant finish',
    dimensions: '44 mm / 45 mm webbing width; Breaking strength: 22 kN (approx. 2,200 kgf)',
    thickness: 'Heavy-duty commercial webbing & forged hardware',
    applicableStandard: 'CE / EN 361 (Full-body fall arrest), EN 12277 (Mountaineering harnesses), IS 3521',
    sourceReference: 'Starline Verified Product Catalog (js/products-catalog.js) & product/safety-harness-belts.html',
    calculationFormula: 'Minimum Static Breaking Load >= 22 kN (~22.4 kN / ~2,243 kgf)',
    safetyRequirements:
      'Inspect webbing stitching, load-bearing loops, and buckles prior to every guest fitting; retire immediately after any major fall arrest, chemical damage, or UV/fraying wear.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['harness', 'safety harness', 'belt', 'en 361', 'en 12277', 'is 3521', '22 kn', 'd-ring']
  }),
  createKnowledgeRecord({
    productName: 'Safety Nets',
    componentName: 'Fall-Arrest & Debris Containment Nets',
    technicalSpecification:
      'High-tenacity UV-stabilized knotted or knotless braided polyamide (nylon) / polypropylene fall-arrest and debris nets used under rope courses, suspension bridges, zipline landing zones, trampolines, and elevated platforms.',
    materialGrade: 'High-tenacity UV-stabilized Polyamide (Nylon) / Polypropylene braided cord',
    dimensions: 'Mesh aperture: 40 mm to 100 mm square; Border rope: 12 mm to 16 mm with reinforced corner loops',
    thickness: 'Net cord diameter: 4 mm to 8 mm; Border rope: 12 mm to 16 mm',
    applicableStandard: 'EN 1263-1 / EN 1263-2 (Industry reference for safety nets; Starline catalog lists tested drop-load impact absorption)',
    sourceReference: 'Starline Verified Product Catalog (js/products-catalog.js — Safety Nets)',
    calculationFormula: 'Net Surface Area (m2) = Span_Length_m * Width_m * (1 + Sag_Allowance)',
    safetyRequirements:
      'Verify minimum clearance distance below deflected net during a drop test, keep perimeter tie-offs secure on steel frames, and monitor UV aging in outdoor tropical climates.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['safety net', 'fall arrest net', 'nylon net', 'mesh', 'border rope']
  }),
  createKnowledgeRecord({
    productName: 'Safety Helmets & Fall-Arrest Systems',
    componentName: 'Helmets, SRLs, Y-Lanyards, Rescue Kits & Connectors',
    technicalSpecification:
      'Ventilated ABS shell adventure helmets with EPS foam liner (48–62 cm dial-fit), Self-Retracting Lifelines (SRL, 6–30 m galvanized cable), twin-leg Y energy-absorbing lanyards (11 mm dynamic rope / 30 mm tubular webbing), automatic descent rescue kits (0.8–1.5 m/s, 4:1 mechanical haul, 50–100 m line), and auto-lock/screw-lock alloy carabiners (25–50 kN).',
    materialGrade: 'High-impact ABS + EPS (helmets); galvanized cable / kernmantle polyamide / forged alloy steel & aluminium',
    dimensions: 'Helmets: 48–62 cm; SRL cable: 6–30 m; Ropes: 9.5–14 mm (28–35 kN); Carabiners: 25–50 kN major axis',
    thickness: '11 mm dynamic lanyard rope / 30 mm webbing',
    applicableStandard: 'CE EN 12492 (Helmets), EN 360 (SRL), EN 355 (Lanyards), EN 341 (Rescue), EN 362 / EN 12275 (Carabiners), EN 1891 / EN 892 / UIAA (Ropes)',
    sourceReference: 'Starline Verified Product Catalog (Safety Helmets & Fall-Arrest Systems, Climbing Ropes & Carabiners)',
    calculationFormula: 'Fall Clearance = Lanyard_Length + Energy_Absorber_Deployment + Rider_Height + Safety_Margin',
    safetyRequirements:
      'Mandatory 100% tie-off policy at height; dedicated rescue kit and trained rescue operator must be staged whenever elevated courses or ziplines operate.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['helmet', 'srl', 'y-lanyard', 'carabiner', 'rescue kit', 'en 12492', 'en 360', 'en 355', 'fall arrest']
  })
];

module.exports = SAFETY_NETS_HARNESS_RECORDS;
