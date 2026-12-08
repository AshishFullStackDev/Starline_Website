const {
  VERIFICATION_STATUS,
  UNAVAILABLE_STARLINE_SPEC_PHRASE,
  createKnowledgeRecord
} = require('../schema');

const A_SHAPE_NET_CLIMBING_RECORDS = [
  createKnowledgeRecord({
    productName: 'Net Climbing / A-Shape Net Climbing',
    componentName: 'Cargo Netting, Frame Configuration & Hardware',
    technicalSpecification:
      'Tensioned braided nylon and steel-core rope cargo net mounted vertically or diagonally (such as an A-frame inclined climb or tower-mounted climb) for continuous multi-user agility and climbing.',
    materialGrade: 'Mild steel framework; UV-resistant high-tenacity braided nylon / polypropylene ropes (12–18 mm); galvanized wire ropes, U-clamps, carabiners',
    dimensions: 'Tailored to tower or A-frame dimensions; Net rope diameter: 12–18 mm; Mesh aperture: 150x150 mm to 250x250 mm; Age: 6+ years',
    thickness: 'Rope cordage 12–18 mm; steel pipe section thickness is frame-height specific',
    applicableStandard: 'EN 15567 / EN 1176 (depending on height & belayed vs non-belayed playground/adventure setup)',
    sourceReference: 'Starline Verified Product Catalog (Net Climbing & Cargo Nets & Net Bridges)',
    calculationFormula:
      'Inclined Net Length L_net = Height_H / sin(angle_deg) = sqrt(Height_H^2 + Base_Run^2); Mesh Junctions approx. (Width / Mesh_Pitch) * (Length / Mesh_Pitch)',
    safetyRequirements:
      'Belay lifeline/harness & helmet required for high-altitude net climbs (>2–3 m fall height per applicable standard); check for UV degradation, loose U-clamps, and finger/head entrapment mesh geometry.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['a-shape net', 'a shape net', 'net climbing', 'cargo net', 'braided nylon', 'mesh']
  }),
  createKnowledgeRecord({
    productName: 'A-Shape Net Climbing',
    componentName: 'A-Frame Pipe Diameter, Wall Thickness & Footing Dimensions',
    technicalSpecification:
      UNAVAILABLE_STARLINE_SPEC_PHRASE +
      ' While Starline manufactures mild steel frameworks with UV-resistant braided cargo netting (12–18 mm ropes, 150–250 mm mesh), specific approved A-frame pipe diameters, wall thicknesses, apex angle, and footing sizes are customized per tower/frame height and site conditions.',
    materialGrade: 'Mild steel / IS 1161 / IS 2062 (exact section per project drawing)',
    dimensions: 'Unavailable in public Starline catalog (custom tailored)',
    thickness: 'Unavailable in public Starline catalog',
    applicableStandard: 'IS 800, EN 15567, IS 456',
    sourceReference: 'Starline Scope Boundary — Custom dimensions not published in public catalog',
    calculationFormula: 'A-frame leg compression P_leg = (Total_Vertical_Load / 2) / cos(half_apex_angle)',
    safetyRequirements:
      'Requires structural verification for multi-climber eccentric loading and wind uplift on net sail area, plus qualified engineering sign-off for elevated human-carrying frames.',
    verificationStatus: VERIFICATION_STATUS.UNAVAILABLE_SITE_SPECIFIC,
    keywords: ['a-shape pipe', 'a frame thickness', 'net climbing pipe']
  })
];

module.exports = A_SHAPE_NET_CLIMBING_RECORDS;
