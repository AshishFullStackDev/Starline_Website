const {
  VERIFICATION_STATUS,
  UNAVAILABLE_STARLINE_SPEC_PHRASE,
  createKnowledgeRecord
} = require('../schema');

const MINI_ZIPLINE_RECORDS = [
  createKnowledgeRecord({
    productName: 'Mini Zipline (Junior / Short-Span Zipline)',
    componentName: 'Verified Catalog Boundary & Junior Zipline Context',
    technicalSpecification:
      UNAVAILABLE_STARLINE_SPEC_PHRASE +
      ' Starline\'s verified catalog lists commercial "Zip Line" (50 m to 1000 m+ span, age 6+ years, max 110 kg) and "Zipline Equipment" (8–16 mm cables, CE EN 12278 / ACCT compliant), plus children\'s adventure zones (e.g., Srushti Farms), but does NOT publish a separate standalone product specification sheet titled "Mini Zipline" (such as low-height kids trolley-seat zip runs under 50 m).',
    materialGrade: 'Unavailable as a dedicated Starline Mini Zipline datasheet (commercial Zip Line uses galvanized MS frame + IWRC wire rope)',
    dimensions: 'Unavailable in public Starline catalog for dedicated Mini Zipline (commercial Zip Line starts at 50 m span; kids harness options exist)',
    thickness: 'Unavailable in public Starline catalog',
    applicableStandard: 'EN 1176-1 / EN 1176-4 (Playground Cableways, industry reference for non-belayed low-height cableways) or EN 15567 / EN 12278 (belayed junior ziplines)',
    sourceReference: 'Starline Scope Boundary — No standalone Mini Zipline sheet in js/products-catalog.js; commercial Zip Line & Kids Harness are verified',
    calculationFormula:
      'Slope (%) = (Elevation Drop / Horizontal Span) * 100; Clearance below rider seat must satisfy applicable playground/cableway safety standard',
    safetyRequirements:
      'Distinguish clearly between (a) low-height playground cableways (seat/pommel, strict ground-clearance & end-stop limits per EN 1176-4) and (b) harnessed junior ziplines (EN 12278 / EN 15567). Always verify with qualified ride/playground safety engineering.',
    verificationStatus: VERIFICATION_STATUS.UNAVAILABLE_SITE_SPECIFIC,
    keywords: ['mini zipline', 'kids zipline', 'junior zipline', 'short zipline', 'playground cableway']
  })
];

module.exports = MINI_ZIPLINE_RECORDS;
