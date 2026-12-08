/**
 * Starline Technical Knowledge Base Schema & Helpers
 * Enforces the 11-field engineering record structure and verification status discipline.
 */

const VERIFICATION_STATUS = {
  VERIFIED_STARLINE: 'Verified Starline Specification',
  INDUSTRY_REFERENCE: 'Reference Industry Engineering Practice',
  UNAVAILABLE_SITE_SPECIFIC: 'Unavailable — Site-Specific / Unverified'
};

const REQUIRED_RECORD_FIELDS = [
  'productName',
  'componentName',
  'technicalSpecification',
  'materialGrade',
  'dimensions',
  'thickness',
  'applicableStandard',
  'sourceReference',
  'calculationFormula',
  'safetyRequirements',
  'verificationStatus'
];

const UNAVAILABLE_STARLINE_SPEC_PHRASE =
  "I don't have a verified Starline specification for this component yet.";

function createKnowledgeRecord(record) {
  const normalized = {};
  for (const field of REQUIRED_RECORD_FIELDS) {
    const val = record && record[field];
    normalized[field] =
      val !== undefined && val !== null && String(val).trim() !== ''
        ? String(val).trim()
        : 'Not specified / Site-specific';
  }
  if (Array.isArray(record && record.keywords)) {
    normalized.keywords = record.keywords.map((k) => String(k).toLowerCase().trim()).filter(Boolean);
  } else {
    normalized.keywords = [];
  }
  return normalized;
}

function validateKnowledgeRecord(record) {
  const missing = [];
  for (const field of REQUIRED_RECORD_FIELDS) {
    if (
      !record ||
      typeof record[field] !== 'string' ||
      record[field].trim().length === 0
    ) {
      missing.push(field);
    }
  }
  return {
    valid: missing.length === 0,
    missing
  };
}

module.exports = {
  VERIFICATION_STATUS,
  REQUIRED_RECORD_FIELDS,
  UNAVAILABLE_STARLINE_SPEC_PHRASE,
  createKnowledgeRecord,
  validateKnowledgeRecord
};
