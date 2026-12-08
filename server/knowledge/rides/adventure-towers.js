const {
  VERIFICATION_STATUS,
  UNAVAILABLE_STARLINE_SPEC_PHRASE,
  createKnowledgeRecord
} = require('../schema');

const ADVENTURE_TOWERS_RECORDS = [
  createKnowledgeRecord({
    productName: 'Multi Activity Tower & Adventure Park Platforms',
    componentName: 'Structural Lattice Tower, Platforms, Balustrades & Capacity',
    technicalSpecification:
      'Centralized structural steel multi-activity tower (combining 4 to 8 activities such as wall climbing, rappelling, zipline takeoff, net climb, and quick-jump) plus pre-engineered takeoff/landing and intermediate staging platforms.',
    materialGrade: 'IS 2062 Grade E250 / E350 structural MS I-beams, SHS columns, and diagonal truss bracing; anti-slip chequered diamond steel plate or heavy-duty FRP composite grating',
    dimensions: 'Tower height: 35 ft to 60 ft; Simultaneous users: 20 to 30 participants; Platform guardrails: 1.2 m continuous balustrade with mesh infill & self-closing gravity gates',
    thickness: 'Exact I-beam, SHS column, base plate, and chequered plate thicknesses are site-specific per structural engineering drawing',
    applicableStandard: 'IS 2062 (Steel Grade), IS 800 (Steel Design), EN 15567 (Adventure Parks); Platform live load: 500 kg/m2; PPE anchor eyelets: 22 kN',
    sourceReference: 'Starline Verified Product Catalog (Multi Activity Tower & Adventure Park Platforms)',
    calculationFormula:
      'Total Platform Live Load = Platform_Area_m2 * 500 kg/m2 (verified rating); Wind Force F_w = 0.6 * V_z^2 * A_proj * C_d',
    safetyRequirements:
      'Requires site-specific 3D structural & wind load analysis, 22 kN multi-directional PPE anchor eyelets, self-closing entry gates, and qualified structural engineer sign-off before erection.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['adventure tower', 'multi activity tower', 'platform', '500 kg/m2', 'is 2062', 'e250', 'e350', '35ft', '60ft']
  }),
  createKnowledgeRecord({
    productName: 'Adventure Towers',
    componentName: 'Exact Column/Bracing Steel Tonnage, Section Schedule & Foundation Footings',
    technicalSpecification:
      UNAVAILABLE_STARLINE_SPEC_PHRASE +
      ' Total steel weight (BOQ tonnage), exact SHS/ISMB member sizes, wall thicknesses, base plate dimensions, and RCC footing sizes depend on tower height (35–60 ft), footprint, attached ride loads (e.g. zipline pull), seismic zone, wind zone, and soil bearing capacity.',
    materialGrade: 'IS 2062 E250 / E350 (exact member schedule per structural drawing)',
    dimensions: 'Unavailable in public Starline catalog',
    thickness: 'Unavailable in public Starline catalog',
    applicableStandard: 'IS 800, IS 875 Part 3 (Wind), IS 1893 (Seismic), IS 456 (Concrete)',
    sourceReference: 'Starline Scope Boundary — Project-specific structural engineering & BOQ deliverable',
    calculationFormula:
      'BOQ Total Steel Weight (kg) = Sum over all members (Unit_Weight_kg_per_m * Length_m * Quantity) + Plates/Gussets_Weight + Connection_Allowance',
    safetyRequirements:
      'Never estimate or build an adventure tower from generic BOQ assumptions without stamped structural calculations and geotechnical soil testing.',
    verificationStatus: VERIFICATION_STATUS.UNAVAILABLE_SITE_SPECIFIC,
    keywords: ['how much steel', 'tower steel weight', 'tower boq', 'tower pipe size', 'tower foundation']
  })
];

module.exports = ADVENTURE_TOWERS_RECORDS;
