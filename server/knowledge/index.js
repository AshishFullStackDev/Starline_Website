/**
 * Unified Technical Knowledge Aggregator & Lookup Engine
 * Combines all 11 ride/equipment knowledge modules + Steel & Fabrication module.
 */

const { validateKnowledgeRecord, UNAVAILABLE_STARLINE_SPEC_PHRASE } = require('./schema');
const { MS_PIPE_REFERENCE_TABLE, STEEL_FABRICATION_RECORDS } = require('./steel-fabrication');

const RIDE_MODULES = {
  'zipline': require('./rides/zipline'),
  'giant-swing': require('./rides/giant-swing'),
  'rocket-ejection': require('./rides/rocket-ejection'),
  'rope-course': require('./rides/rope-course'),
  'climbing-wall': require('./rides/climbing-wall'),
  'a-shape-net-climbing': require('./rides/a-shape-net-climbing'),
  'tyre-wall': require('./rides/tyre-wall'),
  'mini-zipline': require('./rides/mini-zipline'),
  'open-gym-equipment': require('./rides/open-gym-equipment'),
  'adventure-towers': require('./rides/adventure-towers'),
  'safety-nets-harness': require('./rides/safety-nets-harness')
};

const ALL_RIDE_RECORDS = Object.values(RIDE_MODULES).flat();
const ALL_TECHNICAL_RECORDS = [...ALL_RIDE_RECORDS, ...STEEL_FABRICATION_RECORDS];

function searchTechnicalKnowledge(query = '', category = '') {
  const cleanCat = String(category || '').toLowerCase().trim();
  const cleanQuery = String(query || '').toLowerCase().trim();

  let pool = ALL_TECHNICAL_RECORDS;
  if (cleanCat && RIDE_MODULES[cleanCat]) {
    pool = RIDE_MODULES[cleanCat];
  } else if (cleanCat === 'steel-fabrication' || cleanCat === 'steel') {
    pool = STEEL_FABRICATION_RECORDS;
  }

  if (!cleanQuery) {
    return pool.slice(0, 10);
  }

  const tokens = cleanQuery
    .split(/[^a-z0-9.+-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const scored = pool.map((rec) => {
    const haystack = [
      rec.productName,
      rec.componentName,
      rec.technicalSpecification,
      rec.materialGrade,
      rec.dimensions,
      rec.thickness,
      rec.applicableStandard,
      ...(rec.keywords || [])
    ]
      .join(' ')
      .toLowerCase();

    let score = 0;
    if (haystack.includes(cleanQuery)) score += 10;
    for (const kw of rec.keywords || []) {
      if (cleanQuery.includes(kw)) score += 6;
    }
    for (const tok of tokens) {
      if (haystack.includes(tok)) score += 2;
    }
    return { rec, score };
  });

  const matches = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.rec);

  return matches.length > 0 ? matches.slice(0, 8) : pool.slice(0, 5);
}

function lookupSteelReference(topic = '') {
  const q = String(topic || '').toLowerCase().trim();
  const records = searchTechnicalKnowledge(q, 'steel-fabrication');
  return {
    records,
    msPipeReferenceTable: MS_PIPE_REFERENCE_TABLE
  };
}

function validateAllKnowledgeModules() {
  const errors = [];
  for (const [modName, records] of Object.entries(RIDE_MODULES)) {
    records.forEach((rec, idx) => {
      const check = validateKnowledgeRecord(rec);
      if (!check.valid) {
        errors.push(`${modName}[${idx}] missing: ${check.missing.join(', ')}`);
      }
    });
  }
  STEEL_FABRICATION_RECORDS.forEach((rec, idx) => {
    const check = validateKnowledgeRecord(rec);
    if (!check.valid) {
      errors.push(`steel-fabrication[${idx}] missing: ${check.missing.join(', ')}`);
    }
  });
  return { valid: errors.length === 0, errors };
}

function buildTechnicalSummaryForPrompt() {
  const pipeTableRows = MS_PIPE_REFERENCE_TABLE.filter((r) =>
    [15, 25, 40, 50, 80, 100, 125, 150, 200].includes(r.nbMm)
  )
    .map(
      (r) =>
        `  * ${r.nbInch} (${r.nbMm} NB): Actual OD = ${r.odMm} mm${r.odMmHeavyAlt ? ` (or ${r.odMmHeavyAlt} mm IS 3589/Sch40)` : ''} | Light(A): ${r.lightMm ?? 'N/A'} mm | Medium(B): ${r.mediumMm} mm | Heavy(C): ${r.heavyMm} mm`
    )
    .join('\n');

  const rideSummaries = Object.entries(RIDE_MODULES)
    .map(([slug, recs]) => {
      const lines = recs.map(
        (r) =>
          `  - [${r.verificationStatus}] ${r.productName} — ${r.componentName}: ${r.technicalSpecification} | Mat: ${r.materialGrade} | Dim: ${r.dimensions} | Thick: ${r.thickness} | Std: ${r.applicableStandard} | Ref: ${r.sourceReference}`
      );
      return `[Module: ${slug}]\n${lines.join('\n')}`;
    })
    .join('\n\n');

  return `
=== TECHNICAL ENGINEERING & FABRICATION KNOWLEDGE MODULES ===
CRITICAL RULE FOR UNAVAILABLE STARLINE SPECS:
Whenever a user asks for a Starline-specific component dimension, pipe size, wall thickness, concrete footing size, or motor rating that is marked "${'Unavailable — Site-Specific / Unverified'}" or not explicitly published below, you MUST state clearly: "${UNAVAILABLE_STARLINE_SPEC_PHRASE}" and clearly distinguish any general industry engineering reference or calculated estimate from Starline-approved specs.

1. MS PIPE REFERENCE TABLE (IS 1239 / IS 3589 — Reference Industry Standard, NOT Starline ride-specific drawing):
${pipeTableRows}

2. STEEL, SECTIONS, CONNECTIONS, WELDING & GALVANIZATION SUMMARY:
${STEEL_FABRICATION_RECORDS.map(
  (r) => `- [${r.verificationStatus}] ${r.componentName}: ${r.technicalSpecification} (Formula: ${r.calculationFormula}; Std: ${r.applicableStandard})`
).join('\n')}

3. RIDE & EQUIPMENT ENGINEERING MODULES (11 CATEGORIES):
${rideSummaries}
`.trim();
}

module.exports = {
  RIDE_MODULES,
  ALL_RIDE_RECORDS,
  ALL_TECHNICAL_RECORDS,
  MS_PIPE_REFERENCE_TABLE,
  STEEL_FABRICATION_RECORDS,
  searchTechnicalKnowledge,
  lookupSteelReference,
  validateAllKnowledgeModules,
  buildTechnicalSummaryForPrompt
};
