const {
  VERIFICATION_STATUS,
  UNAVAILABLE_STARLINE_SPEC_PHRASE,
  createKnowledgeRecord
} = require('../schema');

const ROPE_COURSE_RECORDS = [
  createKnowledgeRecord({
    productName: 'Ninja Rope Courses (High & Low Rope Courses)',
    componentName: 'Multi-Tier Course Structure, Obstacles & Capacity',
    technicalSpecification:
      'Modular 1, 2, or 3-tier aerial obstacle course featuring suspended bridges (Burma bridge, commando crossing), swinging logs, wobble boards, zigzag balance beams, spider webs, and continuous safety belay lifeline tracks.',
    materialGrade: 'Structural steel support columns, FRP elements, treated kiln-dried hardwood planks, galvanized steel wire ropes',
    dimensions: '1, 2, or 3 elevated tiers; Continuous throughput: 20 to 60 users/hr; Age: 6+ years',
    thickness: 'Structural steel column sizes & plank thicknesses tailored to span, tier count, and wind/live loads',
    applicableStandard: 'EN 15567-1 (Construction & Safety Requirements) and EN 15567-2 (Operation Requirements)',
    sourceReference: 'Starline Verified Product Catalog (Ninja Rope Courses, Rope Course Equipment, Rope Course Platforms & Obstacles)',
    calculationFormula:
      'Live Load per Platform = Users_Count * Avg_Rider_Weight (plus dynamic factor per EN 15567)',
    safetyRequirements:
      'Continuous belay lifeline track or redundant 100% tie-off Y-lanyard system mandatory; daily pre-opening inspection of cables, turnbuckles, clamps, and wood/FRP elements.',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['rope course', 'ninja rope course', 'high rope', 'low rope', 'burma bridge', 'en 15567']
  }),
  createKnowledgeRecord({
    productName: 'Rope Course Equipment',
    componentName: 'Continuous Belay Track, Wire Ropes & Rigging Hardware',
    technicalSpecification:
      'Includes continuous belay lifeline trolleys, 10–16 mm galvanized steel wire ropes, drop-forged turnbuckles, wire rope clips, heavy-duty thimbles, galvanized shackles, eye bolts, and safety slings.',
    materialGrade: 'Hot-dip galvanized steel & marine-grade anti-corrosive hardware; minimum 22 kN to 30 kN rated components',
    dimensions: 'Wire ropes: 10 mm to 16 mm; Platform guardrails: 1.1 m height (hexagonal, octagonal, square, or wrap-around tree/pole collars)',
    thickness: '10–16 mm wire ropes; hardwood/FRP decking sized for span',
    applicableStandard: 'EN 15567-1, EN 15567-2, IS 2266 / ISO 2408',
    sourceReference: 'Starline Verified Product Catalog (Rope Course Equipment & Rope Course Platforms & Obstacles)',
    calculationFormula:
      'Cable Horizontal Tension H = (w * L^2) / (8 * s) + (P * L) / (4 * s)',
    safetyRequirements:
      'All PPE & belay lifeline hardware rated >= 22 kN; tree-mounted courses require non-invasive tree-friendly collar hardware (as deployed in Khandwa Forest Dept. project).',
    verificationStatus: VERIFICATION_STATUS.VERIFIED_STARLINE,
    keywords: ['continuous belay', 'rope course hardware', 'turnbuckle', 'platform', '10mm', '16mm']
  }),
  createKnowledgeRecord({
    productName: 'Ninja Rope Courses',
    componentName: 'Exact Column Section Sizes, Spacing & Concrete Footing Schedule',
    technicalSpecification:
      UNAVAILABLE_STARLINE_SPEC_PHRASE +
      ' Exact column pipe/SHS section dimensions, wall thicknesses, grid bay spacing, and footing concrete dimensions depend on course layout (1/2/3 tiers), span length, soil bearing capacity, and site wind zone.',
    materialGrade: 'Structural steel (exact section per project engineering drawing)',
    dimensions: 'Unavailable in public Starline catalog',
    thickness: 'Unavailable in public Starline catalog',
    applicableStandard: 'EN 15567-1, IS 800, IS 456',
    sourceReference: 'Starline Scope Boundary — Project-specific structural engineering deliverable',
    calculationFormula: 'Requires 3D frame analysis for combined lateral cable tension and vertical live load',
    safetyRequirements:
      'Multi-tier aerial structures require certified structural design, proof-load testing, and annual third-party safety inspection.',
    verificationStatus: VERIFICATION_STATUS.UNAVAILABLE_SITE_SPECIFIC,
    keywords: ['rope course column', 'rope course pipe', 'rope course foundation']
  })
];

module.exports = ROPE_COURSE_RECORDS;
