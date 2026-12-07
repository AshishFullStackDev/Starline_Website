const fs = require('fs');
const path = require('path');
const { BASE_QUESTIONS, EDUCATION_BY_CLASS, QUIZ_CATEGORIES } = require('../server/quiz-data');

let hasError = false;
function fail(msg) {
  console.error('AUDIT FAIL:', msg);
  hasError = true;
}

console.log('=== Quiz Arena 2.0 Question Bank Audit ===');
console.log(`Total base questions: ${BASE_QUESTIONS.length}`);

// 1. Check Classes 5-10 exact count = 100 each (600 total)
let totalEdu = 0;
for (const cls of [5, 6, 7, 8, 9, 10]) {
  const list = EDUCATION_BY_CLASS[cls] || [];
  totalEdu += list.length;
  const dist = {};
  for (const q of list) dist[q.subject] = (dist[q.subject] || 0) + 1;
  console.log(`Class ${cls}: ${list.length} questions ->`, JSON.stringify(dist));
  if (list.length !== 100) {
    fail(`Class ${cls} has ${list.length} questions instead of 100.`);
  }
}
if (totalEdu !== 600) {
  fail(`Total education questions = ${totalEdu}, expected 600.`);
}

// 2. Check all 6 category counts (600 edu + 5 x 100 arenas = 1,100)
if (QUIZ_CATEGORIES.length !== 6) {
  fail(`Expected 6 major categories, found ${QUIZ_CATEGORIES.length}`);
}

for (const cat of QUIZ_CATEGORIES) {
  const list = BASE_QUESTIONS.filter((q) => q.category === cat.id);
  const expectedCount = cat.id === 'education' ? 600 : 100;
  console.log(`Category [${cat.id}]: ${list.length} questions (expected ${expectedCount})`);
  if (list.length !== expectedCount) {
    fail(`Category [${cat.id}] has ${list.length} questions instead of ${expectedCount}.`);
  }
}

// 3. Validate uniqueness, schema integrity & local image references across all questions
const seenIds = new Set();
const seenTexts = new Set();
const validDifficulties = new Set(['Easy', 'Medium', 'Hard']);
const rootDir = path.join(__dirname, '..');

for (const q of BASE_QUESTIONS) {
  if (!q.id || typeof q.id !== 'string') fail(`Question missing valid id: ${JSON.stringify(q).slice(0, 80)}`);
  if (seenIds.has(q.id)) fail(`Duplicate question ID: ${q.id}`);
  seenIds.add(q.id);

  const normText = String(q.question || '').trim().toLowerCase();
  if (!normText || normText.length < 8) fail(`Question text too short on ${q.id}`);
  if (seenTexts.has(normText)) fail(`Duplicate question text on ${q.id}: "${q.question}"`);
  seenTexts.add(normText);

  if (!Array.isArray(q.options) || q.options.length !== 4) {
    fail(`Question ${q.id} must have exactly 4 options.`);
  } else {
    const optSet = new Set(q.options.map((o) => String(o).trim().toLowerCase()));
    if (optSet.size !== 4 || q.options.some((o) => !String(o).trim())) {
      fail(`Question ${q.id} has duplicate or blank options.`);
    }
  }

  if (typeof q.correctAnswer !== 'number' || q.correctAnswer < 0 || q.correctAnswer > 3) {
    fail(`Question ${q.id} has invalid correctAnswer: ${q.correctAnswer}`);
  }
  if (!q.explanation || String(q.explanation).trim().length < 8) {
    fail(`Question ${q.id} missing explanation.`);
  }
  if (!validDifficulties.has(q.difficulty)) {
    fail(`Question ${q.id} has invalid difficulty: ${q.difficulty}`);
  }

  if (q.imageUrl && String(q.imageUrl).startsWith('/images/')) {
    const decodedRel = decodeURIComponent(String(q.imageUrl).replace(/^\/+/, ''));
    const fullImgPath = path.join(rootDir, decodedRel);
    if (!fs.existsSync(fullImgPath)) {
      fail(`Question ${q.id} references missing local image: ${decodedRel}`);
    }
  }
}

if (hasError) {
  process.exit(1);
}
console.log(`AUDIT PASSED: All ${BASE_QUESTIONS.length} questions are unique, schema-valid, and balanced!`);
