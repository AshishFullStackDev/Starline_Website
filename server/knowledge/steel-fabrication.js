/**
 * Steel, Structural Sections, Connections, Welding & Anti-Corrosion Knowledge Module
 * Provides Reference Industry Engineering Data (IS / ASTM standards) clearly distinguished
 * from Starline-specific product drawings.
 */

const { VERIFICATION_STATUS, createKnowledgeRecord } = require('./schema');

// Standard MS Pipe (IS 1239 Part 1 / IS 3589) Nominal Bore (NB) vs Outside Diameter (OD) & Wall Thickness
// Source: Reference Indian Standard IS 1239 (Part 1): 2004 / IS 3589
const MS_PIPE_REFERENCE_TABLE = [
  { nbMm: 15, nbInch: '1/2"', odMm: 21.3, lightMm: 2.0, mediumMm: 2.6, heavyMm: 3.2 },
  { nbMm: 20, nbInch: '3/4"', odMm: 26.9, lightMm: 2.3, mediumMm: 2.6, heavyMm: 3.2 },
  { nbMm: 25, nbInch: '1"', odMm: 33.7, lightMm: 2.6, mediumMm: 3.2, heavyMm: 4.0 },
  { nbMm: 32, nbInch: '1-1/4"', odMm: 42.4, lightMm: 2.6, mediumMm: 3.2, heavyMm: 4.0 },
  { nbMm: 40, nbInch: '1-1/2"', odMm: 48.3, lightMm: 2.9, mediumMm: 3.2, heavyMm: 4.0 },
  { nbMm: 50, nbInch: '2"', odMm: 60.3, lightMm: 2.9, mediumMm: 3.6, heavyMm: 4.5 },
  { nbMm: 65, nbInch: '2-1/2"', odMm: 76.1, lightMm: 3.2, mediumMm: 3.6, heavyMm: 4.5 },
  { nbMm: 80, nbInch: '3"', odMm: 88.9, lightMm: 3.2, mediumMm: 4.0, heavyMm: 4.8 },
  { nbMm: 100, nbInch: '4"', odMm: 114.3, lightMm: 3.6, mediumMm: 4.5, heavyMm: 5.4 },
  { nbMm: 125, nbInch: '5"', odMm: 139.7, lightMm: null, mediumMm: 4.8, heavyMm: 5.4 },
  { nbMm: 150, nbInch: '6"', odMm: 165.1, odMmHeavyAlt: 168.3, lightMm: null, mediumMm: 4.8, heavyMm: 5.4 },
  { nbMm: 200, nbInch: '8"', odMm: 219.1, lightMm: null, mediumMm: 5.4, heavyMm: 6.3 },
  { nbMm: 250, nbInch: '10"', odMm: 273.0, lightMm: null, mediumMm: 6.3, heavyMm: 7.1 },
  { nbMm: 300, nbInch: '12"', odMm: 323.9, lightMm: null, mediumMm: 6.3, heavyMm: 8.0 }
];

const STEEL_FABRICATION_RECORDS = [
  createKnowledgeRecord({
    productName: 'Structural Steel & Fabrication Reference',
    componentName: 'MS Round Pipe (CHS / NB Pipes — Nominal Size vs Actual OD vs Thickness)',
    technicalSpecification:
      'In Indian steel practice (IS 1239 / IS 1161 / IS 3589), pipe size in inches (e.g., 2", 4", 6") is the Nominal Bore (NB), NOT the exact outside diameter (OD) or inside diameter. For example, a 4-inch NB (100 NB) MS pipe has an actual OD of 114.3 mm (approx. 4.50 inches), while a 6-inch NB (150 NB) pipe has an actual OD of 165.1 mm (IS 1239) or 168.3 mm (IS 3589 / ANSI Schedule 40). Wall thickness varies independently by Class: Light (Class A, Yellow), Medium (Class B, Blue), and Heavy (Class C, Red), or Schedule 40/80.',
    materialGrade: 'IS 1239 / IS 1161 YSt 210, YSt 240, YSt 310; IS 3589 Fe 330 / Fe 410',
    dimensions:
      '4" NB (100 mm NB) -> OD 114.3 mm; 6" NB (150 mm NB) -> OD 165.1 mm (IS 1239) / 168.3 mm (IS 3589 / Sch 40); standard mill length 6.0 m (approx. 19.68 ft)',
    thickness:
      'Class A (Light): 2.0–3.6 mm; Class B (Medium): 2.6–4.8+ mm (4" NB = 4.5 mm, 6" NB = 4.8 mm); Class C (Heavy): 3.2–5.4+ mm (4" NB = 5.4 mm, 6" NB = 5.4 mm); heavier structural CHS pipes go 6 mm, 8 mm, 10 mm+',
    applicableStandard: 'IS 1239 (Part 1), IS 1161 (Structural Steel Tubes), IS 3589, ASTM A53',
    sourceReference: 'Reference Industry Engineering Standard (IS 1239 / IS 1161 / IS 3589); Starline Open Gym catalog references B-Class galvanized MS pipe',
    calculationFormula:
      'Pipe Weight (kg/m) = pi * (OD_mm - t_mm) * t_mm * 7850 / 1,000,000 = (OD_mm - t_mm) * t_mm * 0.0246615',
    safetyRequirements:
      'Always verify actual OD and wall thickness with ultrasonic thickness gauge / vernier calipers before fabrication; never assume nominal inch size equals OD or load capacity without structural engineer verification.',
    verificationStatus: VERIFICATION_STATUS.INDUSTRY_REFERENCE,
    keywords: ['ms pipe', 'pipe', 'nominal bore', 'od', '4 inch', '6 inch', 'class b', 'class c', 'thickness', 'chs', 'is 1239', 'is 1161']
  }),
  createKnowledgeRecord({
    productName: 'Structural Steel & Fabrication Reference',
    componentName: 'SHS, RHS and CHS Hollow Structural Sections',
    technicalSpecification:
      'SHS (Square Hollow Section) has equal width and depth (B x B), giving uniform bending resistance and radius of gyration in both X and Y orthogonal axes—ideal for vertical tower columns and compression struts. RHS (Rectangular Hollow Section) has unequal depth and width (H x B, where H > B), giving higher moment of inertia (Ix) along the major axis for horizontal beams, cantilevers, and frames. CHS (Circular Hollow Section) has identical torsional/bending properties in all 360-degree directions and lower wind drag coefficient (~0.7 vs ~1.6–2.0 for sharp-edged rectangular sections).',
    materialGrade: 'IS 4923 YSt 210, YSt 240, YSt 310 (SHS/RHS); IS 1161 YSt 210/240/310 (CHS); ASTM A500',
    dimensions:
      'Common SHS: 50x50 mm to 200x200 mm; Common RHS: 60x40 mm to 250x150 mm; Common CHS: 48.3 mm to 219.1+ mm OD',
    thickness:
      'Typical structural hollow section wall thickness: 2.6 mm, 3.2 mm, 4.0 mm, 4.5 mm, 5.0 mm, 6.0 mm, 8.0 mm (project-specific)',
    applicableStandard: 'IS 4923 (Hollow Steel Sections for Structural Use), IS 1161, IS 800',
    sourceReference: 'Reference Industry Engineering Standard (IS 4923 / IS 1161); Starline Adventure Park Platforms catalog specifies SHS columns & IS 2062 E250/E350 steel',
    calculationFormula:
      'Approx. Weight SHS (kg/m) = [4 * t * (B - t)] * 0.00785 (corner-radius adjusted in IS 4923 tables); RHS (kg/m) = [2 * t * (H + B - 2*t)] * 0.00785',
    safetyRequirements:
      'Seal open ends of hollow sections with end caps/weld plates before outdoor exposure or galvanizing (provide vent/drain holes for hot-dip galvanizing per IS 2629 to prevent internal steam explosion and trapped moisture corrosion).',
    verificationStatus: VERIFICATION_STATUS.INDUSTRY_REFERENCE,
    keywords: ['shs', 'rhs', 'chs', 'square hollow', 'rectangular hollow', 'circular hollow', 'is 4923', 'box section']
  }),
  createKnowledgeRecord({
    productName: 'Structural Steel & Fabrication Reference',
    componentName: 'MS Plates, Base Plates and Gusset Plates',
    technicalSpecification:
      'Mild Steel (MS) plates are flat hot-rolled steel sheets/plates used for column base plates (transferring axial, shear, and bending moment loads into concrete pedestals via anchor bolts), gusset plates (connecting diagonal/horizontal truss bracing members at joints), stiffener ribs, and chequered anti-slip deck plates.',
    materialGrade: 'IS 2062 Grade E250 (Fe 410W, Fy = 250 MPa) or E350 (Fe 490, Fy = 350 MPa); ASTM A36',
    dimensions:
      'Standard commercial plate widths 1250 mm / 1500 mm / 2000 mm; lengths 2500 mm / 6300 mm; base/gusset plates cut to engineered drawing sizes',
    thickness:
      'Sheet/thin plate: 2–5 mm; Gusset & stiffener plates typically 6–12 mm; Base plates typically 12 mm, 16 mm, 20 mm, 25 mm+ depending on anchor bolt tension and bending moment',
    applicableStandard: 'IS 2062, IS 800 (General Construction in Steel), IS 1730',
    sourceReference: 'Reference Industry Engineering Standard (IS 2062 / IS 800); Starline Adventure Park Platforms catalog specifies IS 2062 E250 / E350 and chequered diamond steel plate',
    calculationFormula:
      'MS Plate Weight (kg) = Length_m * Width_m * Thickness_mm * 7.85 (7.85 kg/m2 per mm thickness)',
    safetyRequirements:
      'Base plate thickness and anchor bolt edge distance must be checked by a qualified structural engineer against bearing stress, prying action, and overturning uplift.',
    verificationStatus: VERIFICATION_STATUS.INDUSTRY_REFERENCE,
    keywords: ['ms plate', 'base plate', 'gusset plate', 'stiffener', 'chequered plate', 'is 2062', 'e250', 'e350']
  }),
  createKnowledgeRecord({
    productName: 'Structural Steel & Fabrication Reference',
    componentName: 'I-Beams (ISMB), C-Channels (ISMC) and Angles (ISA)',
    technicalSpecification:
      'Rolled structural open sections: I-Beams (ISMB — Indian Standard Medium Weight Beams) carry high primary bending loads in platforms, bridges, and winch gantries; C-Channels (ISMC — Medium Weight Channels) serve as stringers, purlins, platform edge trimmers, and machinery rails; Equal & Unequal Angles (ISA) serve as lattice tower bracing, stair stringers, and clip cleats.',
    materialGrade: 'IS 2062 E250 (A/B/BR) or E350',
    dimensions:
      'ISMB 100 to ISMB 600 (depth 100–600 mm); ISMC 75 to ISMC 400 (depth 75–400 mm); ISA 25x25 to 200x200 mm',
    thickness:
      'Web and flange thicknesses standardized by IS 808 section designation (e.g., ISMB 150 web 4.8 mm / flange 7.6 mm; ISMC 100 web 4.7 mm / flange 7.5 mm)',
    applicableStandard: 'IS 808 (Dimensions for Hot Rolled Steel Beam, Column, Channel and Angle Sections), IS 2062, IS 800',
    sourceReference: 'Reference Industry Engineering Standard (IS 808 / IS 2062); Starline platforms use IS 2062 structural MS I-beams and truss bracing',
    calculationFormula:
      'Section Weight (kg) = Unit_Weight_kg_per_m (from IS 808 table) * Length_m',
    safetyRequirements:
      'Check lateral-torsional buckling for unbraced I-beam spans and local web crippling at concentrated winch/cable point loads.',
    verificationStatus: VERIFICATION_STATUS.INDUSTRY_REFERENCE,
    keywords: ['i-beam', 'ismb', 'c-channel', 'ismc', 'angle', 'isa', 'is 808', 'truss', 'beam']
  }),
  createKnowledgeRecord({
    productName: 'Structural Steel & Fabrication Reference',
    componentName: 'Anchor Bolts, Foundation Connections and Concrete Pedestals',
    technicalSpecification:
      'Structural steel towers and equipment connect to Reinforced Cement Concrete (RCC) footings via cast-in-place J-bolts / L-bolts / plate-headed anchor rods (embedded before concrete pour using a steel template) or post-installed pure epoxy chemical anchor studs (M12–M30) and ETA Option 1 wedge anchors. Soil anchors (helical screw or percussion duckbill) are used for guyed/tieback cable anchors where soil strata permit.',
    materialGrade:
      'Anchor bolts: IS 5624 / Mild Steel Grade 4.6 or High-Tensile Grade 8.8 / Stainless Steel A4-70/80; Concrete typically M20/M25/M30 with Fe 500/500D rebar (site-designed)',
    dimensions:
      'Cast-in bolts commonly M16–M36+; Starline Steel Cables & Anchors catalog lists M12–M30 pure epoxy chemical studs and 1.5m–4.5m helical/duckbill earth anchors',
    thickness:
      'Embedment depth, concrete pedestal cross-section, and footing depth depend strictly on site Soil Bearing Capacity (SBC), overturning moment, uplift tension, and wind zone',
    applicableStandard: 'IS 456 (Plain & Reinforced Concrete), IS 5624 (Foundation Bolts), IS 800, ETA Option 1 (Chemical/Mechanical Anchors)',
    sourceReference: 'Starline Verified Catalog (Steel Cables, Anchors & Rigging) + Reference Civil Engineering Practice (IS 456 / IS 5624)',
    calculationFormula:
      'Rectangular Footing Volume (m3) = Length_m * Width_m * Depth_m; Dry Volume approx. 1.54 * Wet Volume (reference estimation only)',
    safetyRequirements:
      'NEVER finalize foundation footing size, depth, rebar cage, or bolt embedment without geotechnical soil testing (SBC) and a licensed structural/civil engineer design.',
    verificationStatus: VERIFICATION_STATUS.INDUSTRY_REFERENCE,
    keywords: ['anchor bolt', 'foundation', 'concrete', 'footing', 'pedestal', 'j bolt', 'chemical anchor', 'earth anchor', 'sbc']
  }),
  createKnowledgeRecord({
    productName: 'Structural Steel & Fabrication Reference',
    componentName: 'Welding Types, Fabrication Methods and Weld Inspection',
    technicalSpecification:
      'Primary adventure ride fabrication uses SMAW (Shielded Metal Arc Welding / stick welding with E6013 general or E7018 low-hydrogen electrodes for critical structural joints), GMAW/MIG (ER70S-6 wire for high-consistency shop production), and GTAW/TIG (for stainless steel trolleys, handrails, and precision parts). Structural joints use full-penetration butt welds (CJP) on primary splices and sized fillet welds on gussets/base plates.',
    materialGrade: 'AWS E7018 / E6013 electrodes; ER70S-6 MIG wire matching IS 2062 E250/E350 base metal',
    dimensions:
      'Fillet weld leg size (s) typically >= thinner plate thickness minus tolerance, minimum 4–6 mm on structural frames per IS 800',
    thickness:
      'Weld throat thickness t_e = 0.7 * leg_size; multi-pass welds required for thick base plates (>12–16 mm)',
    applicableStandard: 'IS 816 (Code of Practice for Use of Metal Arc Welding), IS 822 (Inspection of Welds), AWS D1.1',
    sourceReference: 'Reference Industry Fabrication Standard (IS 816 / IS 822 / AWS D1.1)',
    calculationFormula:
      'Effective Weld Throat t_e = 0.707 * s (leg size); Shear capacity proportional to t_e * L_weld * f_wd',
    safetyRequirements:
      'Critical human-carrying ride welds (pendulum pivots, zipline anchor lugs, base plates, launch towers) require certified welders, visual inspection, and Non-Destructive Testing (DPI / MPI / Ultrasonic testing).',
    verificationStatus: VERIFICATION_STATUS.INDUSTRY_REFERENCE,
    keywords: ['welding', 'fabrication', 'smaw', 'mig', 'tig', 'e7018', 'fillet weld', 'butt weld', 'ndt', 'inspection']
  }),
  createKnowledgeRecord({
    productName: 'Structural Steel & Fabrication Reference',
    componentName: 'Anti-Corrosion Treatment and Galvanization',
    technicalSpecification:
      'Outdoor adventure steel faces humidity, rain, UV, and coastal salt spray (e.g., Devgad coastal zipline). Protection methods include: (1) Hot-Dip Galvanizing (HDG) immersing cleaned steel in molten zinc (~450°C) for metallurgical zinc-iron alloy bonding; (2) Abrasive blast cleaning (Sa 2.5) + zinc-rich epoxy primer + UV-resistant Polyurethane (PU) topcoat; (3) Dual-layer exterior powder coating over galvanized substrate (used on Open Gym Equipment).',
    materialGrade: 'Special High Grade Zinc (99.995% per IS 209) for HDG; 2-pack epoxy zinc phosphate/rich primer + aliphatic PU finish',
    dimensions: 'Applied across entire fabricated assembly prior to field bolting',
    thickness:
      'Reference HDG coating thickness per IS 2629 / ASTM A123: typically 65–85 microns (up to 100+ microns for >6 mm thick steel in severe/coastal zones); Epoxy + PU system typically 120–200 microns DFT',
    applicableStandard: 'IS 2629 (Recommended Practice for Hot-Dip Galvanizing), IS 4759, ASTM A123 / A153, ISO 12944',
    sourceReference: 'Starline Verified Catalog (Open Gym, Rope Course Equipment, Devgad Coastal Project) + Reference Standard IS 2629 / ASTM A153',
    calculationFormula:
      'Zinc pickup typically 5–8% of steel mass or ~600–700 g/m2 for ~85 micron HDG coating',
    safetyRequirements:
      'Drill vent/drain holes in all closed hollow sections (SHS/RHS/CHS) before hot-dip galvanizing; avoid field welding over galvanized surfaces without zinc-rich cold galvanizing repair after grinding.',
    verificationStatus: VERIFICATION_STATUS.INDUSTRY_REFERENCE,
    keywords: ['galvanization', 'galvanized', 'hdg', 'anti-corrosion', 'rust', 'powder coating', 'pu paint', 'epoxy', 'coastal', 'marine']
  })
];

module.exports = {
  MS_PIPE_REFERENCE_TABLE,
  STEEL_FABRICATION_RECORDS
};
