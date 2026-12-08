const {
  VERIFICATION_STATUS,
  UNAVAILABLE_STARLINE_SPEC_PHRASE,
  createKnowledgeRecord
} = require('../schema');

const CLIMBING_WALL_RECORDS = [
  createKnowledgeRecord({
    productName: 'Wall Climbing',
    componentName: 'Climbing Wall Structure, Height, Panels & Capacity',
    technicalSpecification:
      'Custom artificial climbing wall available in realistic 3D FRP rock textures or modular birch multiplex bouldering/lead panels, with manual belay (GRI-GRI / tubular) or magnetic/hydraulic auto-belay units and safety landing mats.',
    materialGrade: 'Heavy structural MS framework; heavy-grade 3D FRP rock panels or 18–21 mm birch multiplex boards; UV-stabilized polyurethane holds',
    dimensions: 'Wall height: 20 ft to 50 ft+ (customized); Lane capacity: Max 110 kg per lane; T-nut grid: 100x100 mm to 150x150 mm (M10); Age: 6+ years',
    thickness: '18–21 mm birch multiplex plywood panels (FRP panel thickness & MS frame section per structural design)',
    applicableStandard: 'CE / EN 12572-1 (Artificial Climbing Structures) & EN 12572-3 (Climbing Holds)',
    sourceReference: 'Starline Verified Product Catalog (Wall Climbing, Climbing Wall Equipment, Climbing Holds & Wall Panels)',
    calculationFormula:
      'Panel Area (m2) = Wall_Width_m * Wall_Height_m * Overhang_Factor; Holds Count approx. Area_m2 * (6 to 12 holds/m2 depending on route density)',
    safetyRequirements:
      'Dual-point top anchor stations rated to 25 kN minimum breaking strength; certified EN 12572 structure design, impact-absorbing landing mats, and regular T-nut/hold torque checks.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['climbing wall', 'wall climbing', 'frp panel', 'bouldering', 'en 12572', 't-nut', 'auto-belay']
  }),
  createKnowledgeRecord({
    productName: 'Climbing Wall Equipment',
    componentName: 'Modular Holds, Fasteners, Anchors & Belay Hardware',
    technicalSpecification:
      'Includes ergonomic modular holds (Jugs, Pinches, Slopers, Pockets, Crimps, Footholds, Macro Volumes), stainless steel M10 T-nuts and socket cap Allen bolts (Grade 8.8 / 304 SS), 25 kN top anchors, 9.5–14 mm CE/UIAA kernmantle ropes (28–35 kN), and auto-belay units.',
    materialGrade: 'Polyurethane composite resin holds; Grade 8.8 / 304 SS bolts; CE/UIAA kernmantle polyamide ropes',
    dimensions: 'M10 fasteners; 100x100 to 150x150 mm grid; 9.5/10.5/11/12/14 mm ropes; 25 kN anchors',
    thickness: '18–21 mm multiplex board standard',
    applicableStandard: 'EN 12572-1, EN 12572-3, EN 1891, EN 892, EN 362, UIAA',
    sourceReference: 'Starline Verified Product Catalog (Climbing Wall Equipment, Climbing Holds & Wall Panels, Climbing Ropes & Carabiners)',
    calculationFormula: 'Anchor pull-out & shear design per EN 12572 (>= 25 kN static anchor strength)',
    safetyRequirements:
      'Auto-belay devices require strict manufacturer annual recertification and daily drop/retraction verification before climber tie-in.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['climbing holds', 'top anchor', '25 kn', 'm10 t-nut', 'climbing rope', 'kernmantle']
  }),
  createKnowledgeRecord({
    productName: 'Wall Climbing',
    componentName: 'Exact Back-Frame Steel Pipe/Truss Sizes & Wind Bracing',
    technicalSpecification:
      UNAVAILABLE_STARLINE_SPEC_PHRASE +
      ' Exact MS square/rectangular/round section sizes, wall thicknesses, and concrete footing dimensions for the back support truss depend on wall height (20–50+ ft), overhang geometry, wind exposure, and soil bearing capacity.',
    materialGrade: 'IS 2062 / IS 4923 structural steel (project-specific drawing)',
    dimensions: 'Unavailable in public Starline catalog',
    thickness: 'Unavailable in public Starline catalog',
    applicableStandard: 'EN 12572-1, IS 800, IS 875 Part 3 (Wind on large panel sail area), IS 456',
    sourceReference: 'Starline Scope Boundary — Project-specific structural engineering deliverable',
    calculationFormula: 'Wind Force F_w = 0.6 * V_z^2 * A_wall * C_d (climbing wall panels act as solid wind sails!)',
    safetyRequirements:
      'Outdoor climbing walls have huge solid wind sail area; qualified structural engineer wind-load & overturning foundation verification is mandatory.',
    verificationStatus: VERIFICATION_STATUS.UNAVAILABLE_SITE_SPECIFIC,
    keywords: ['climbing wall frame', 'climbing wall pipe', 'climbing wall foundation']
  })
];

module.exports = CLIMBING_WALL_RECORDS;
