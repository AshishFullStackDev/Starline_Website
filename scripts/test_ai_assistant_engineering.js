/**
 * STARLINE AI ASSISTANT — Comprehensive Technical Engineering Test Suite (55+ Test Cases)
 * Tests:
 *  - All 11 ride/equipment knowledge modules + Steel & Fabrication module (11-field schema + content)
 *  - Anti-hallucination & Starline specification boundaries
 *  - Units (inches, mm, feet, kN, HP/kW) & Pipe NB vs OD vs wall thickness distinction
 *  - All 10 Engineering Calculation Modules + Unit Converter + Missing-Input Detection
 *  - Gemini Function Calling Dispatcher (executeToolCall), History Sanitization, System Instruction
 *  - Live HTTP check against /api/ai/health and /api/chat (on port 3000)
 */

const assert = require('assert');
const http = require('http');

const {
  RIDE_MODULES,
  ALL_RIDE_RECORDS,
  ALL_TECHNICAL_RECORDS,
  MS_PIPE_REFERENCE_TABLE,
  searchTechnicalKnowledge,
  lookupSteelReference,
  validateAllKnowledgeModules
} = require('../server/knowledge');
const { UNAVAILABLE_STARLINE_SPEC_PHRASE, VERIFICATION_STATUS } = require('../server/knowledge/schema');
const { buildVerifiedKnowledgeText } = require('../server/knowledge-base');
const calc = require('../server/engineering-calculator');
const geminiService = require('../server/gemini-service');

const results = [];

async function runTest(id, category, question, fn) {
  try {
    await fn();
    results.push({ id, category, question, passed: true });
  } catch (err) {
    results.push({
      id,
      category,
      question,
      passed: false,
      error: err && err.message ? err.message : String(err)
    });
  }
}

function approxEqual(actual, expected, tolerance = 0.15, label = '') {
  if (typeof actual !== 'number' || !Number.isFinite(actual)) {
    throw new Error(`${label || 'Value'} is not a finite number: ${actual}`);
  }
  if (Math.abs(actual - expected) > tolerance) {
    throw new Error(`${label || 'Value'} expected ~${expected} (±${tolerance}), got ${actual}`);
  }
}

function httpRequestJson(method, path, bodyObj = null) {
  return new Promise((resolve, reject) => {
    const payload = bodyObj ? JSON.stringify(bodyObj) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: Number(process.env.TEST_PORT || 3000),
        path,
        method,
        timeout: 35000,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {})
        }
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          let parsed = null;
          try {
            parsed = JSON.parse(raw);
          } catch {
            parsed = { raw };
          }
          resolve({ status: res.statusCode, body: parsed });
        });
      }
    );
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy(new Error('HTTP request timeout'));
    });
    if (payload) req.write(payload);
    req.end();
  });
}

async function main() {
  // =========================================================================
  // SECTION A: KNOWLEDGE MODULES & SCHEMA (11 RIDE CATEGORIES + STEEL)
  // =========================================================================
  await runTest(1, 'Schema', 'Validate all 11 ride modules and steel module enforce 11-field schema', () => {
    assert.strictEqual(Object.keys(RIDE_MODULES).length, 11, 'Expected 11 ride knowledge modules');
    const validation = validateAllKnowledgeModules();
    assert.strictEqual(validation.valid, true, `Schema errors: ${validation.errors.join('; ')}`);
    assert.ok(ALL_TECHNICAL_RECORDS.length >= 25, 'Expected comprehensive technical records');
  });

  await runTest(2, 'Zipline', 'What cable diameter, span range, and verified braking details exist for Starline Zipline?', () => {
    const recs = searchTechnicalKnowledge('zipline cable braking span', 'zipline');
    const joined = JSON.stringify(recs);
    assert.ok(joined.includes('8 mm') && joined.includes('16 mm'), 'Should mention 8–16 mm cable');
    assert.ok(joined.includes('50 m') && joined.includes('1000 m+'), 'Should mention 50 m to 1000 m+ span');
    assert.ok(joined.includes('Zip Stopper') || joined.includes('zip stopper'), 'Should mention Zip Stopper braking');
  });

  await runTest(3, 'Zipline', 'What pipe thickness is required for a Starline zipline tower? (Boundary check)', () => {
    const recs = searchTechnicalKnowledge('zipline tower pipe thickness', 'zipline');
    const joined = JSON.stringify(recs);
    assert.ok(joined.includes(UNAVAILABLE_STARLINE_SPEC_PHRASE), 'Must disclose unverified tower pipe thickness');
    assert.ok(joined.includes(VERIFICATION_STATUS.UNAVAILABLE_SITE_SPECIFIC));
  });

  await runTest(4, 'Giant Swing', 'Which pipe is used for a 40-foot Giant Swing? (Boundary + verified motor/rope check)', () => {
    const recs = searchTechnicalKnowledge('40-foot giant swing pipe motor', 'giant-swing');
    const joined = JSON.stringify(recs);
    assert.ok(joined.includes('40 ft'), 'Should cover 40 ft height range');
    assert.ok(joined.includes('3 HP'), 'Should include verified 3 HP motor/gearbox');
    assert.ok(joined.includes('12 mm'), 'Should include verified 12 mm steel wire rope');
    assert.ok(joined.includes(UNAVAILABLE_STARLINE_SPEC_PHRASE), 'Must not invent 40 ft Giant Swing pipe schedule');
  });

  await runTest(5, 'Rocket Ejection', 'What are the verified dimensions, capacity, and drive specs of Starline Rocket Ejection?', () => {
    const recs = searchTechnicalKnowledge('rocket ejection dimensions motor capacity', 'rocket-ejection');
    const joined = JSON.stringify(recs);
    assert.ok(joined.includes('15 ft (W) x 30 ft (L) x 42 ft (H)'), 'Should mention 15 ft (W) x 30 ft (L) x 42 ft (H)');
    assert.ok(joined.includes('Max 100 kg per rider'), 'Should mention Max 100 kg per rider');
    assert.ok(joined.includes('3-phase electric brake motor'), 'Should mention 3-phase electric brake motor + worm gearbox');
  });

  await runTest(6, 'Rope Course', 'What steel poles, platform height, and EN standard apply to Starline Rope Course?', () => {
    const recs = searchTechnicalKnowledge('rope course poles steel height', 'rope-course');
    const joined = JSON.stringify(recs);
    assert.ok(joined.includes('EN 15567'), 'Should reference EN 15567');
    assert.ok(joined.includes('10–16 mm'), 'Should mention 10–16 mm galvanized wire ropes');
    assert.ok(joined.includes(UNAVAILABLE_STARLINE_SPEC_PHRASE), 'Should flag unverified column thickness');
  });

  await runTest(7, 'Climbing Wall', 'What panel material, safety standard, and frame info apply to Starline Climbing Wall?', () => {
    const recs = searchTechnicalKnowledge('climbing wall panel frame standard', 'climbing-wall');
    const joined = JSON.stringify(recs);
    assert.ok(joined.includes('FRP') && joined.includes('birch multiplex'), 'Should include FRP and birch multiplex boards');
    assert.ok(joined.includes('EN 12572'), 'Should include EN 12572');
  });

  await runTest(8, 'A-Shape Net Climbing', 'What frame and cargo net specs exist for A-Shape Net Climbing?', () => {
    const recs = searchTechnicalKnowledge('a-shape net climbing frame rope', 'a-shape-net-climbing');
    const joined = JSON.stringify(recs);
    assert.ok(joined.includes('12–18 mm'), 'Should reference 12–18 mm cargo net rope diameters');
    assert.ok(joined.includes(UNAVAILABLE_STARLINE_SPEC_PHRASE), 'Should state unverified Starline A-frame pipe thickness');
  });

  await runTest(9, 'Tyre Wall', 'What are the verified specifications and missing frame specs for Tyre Wall?', () => {
    const recs = searchTechnicalKnowledge('tyre wall rubber frame capacity', 'tyre-wall');
    const joined = JSON.stringify(recs);
    assert.ok(joined.includes('8–10 mm'), 'Should include 8–10 mm galvanized short-link chain');
    assert.ok(joined.includes('5:1'), 'Should include 5:1 structural safety factor');
    assert.ok(joined.includes(UNAVAILABLE_STARLINE_SPEC_PHRASE), 'Should disclose unverified Starline Tyre Wall pipe size');
  });

  await runTest(10, 'Mini Zipline', 'Does Starline have a verified standalone Mini Zipline datasheet?', () => {
    const recs = searchTechnicalKnowledge('mini zipline', 'mini-zipline');
    const joined = JSON.stringify(recs);
    assert.ok(joined.includes(UNAVAILABLE_STARLINE_SPEC_PHRASE), 'Must disclose Mini Zipline has no standalone Starline datasheet');
  });

  await runTest(11, 'Open Gym Equipment', 'What pipe class and finish are verified in Starline Open Gym Equipment?', () => {
    const recs = searchTechnicalKnowledge('open gym pipe b-class galvanized', 'open-gym-equipment');
    const joined = JSON.stringify(recs);
    assert.ok(joined.includes('B-Class') || joined.includes('Class B'), 'Should mention B-Class MS pipe');
    assert.ok(joined.includes('Galvanized'), 'Should mention galvanized finish');
  });

  await runTest(12, 'Adventure Towers', 'What heights, live load, and steel grade apply to Starline Multi Activity Towers & Platforms?', () => {
    const recs = searchTechnicalKnowledge('adventure tower multi activity load steel grade', 'adventure-towers');
    const joined = JSON.stringify(recs);
    assert.ok(joined.includes('500 kg/m2'), 'Should include 500 kg/m2 live load');
    assert.ok(joined.includes('IS 2062'), 'Should include IS 2062 E250/E350');
    assert.ok(joined.includes('35 ft to 60 ft'), 'Should include 35–60 ft tower range');
  });

  await runTest(13, 'Safety Nets & Harness', 'What rated load and standards apply to Starline Safety Harnesses and Safety Nets?', () => {
    const recs = searchTechnicalKnowledge('safety harness 22 kn safety net', 'safety-nets-harness');
    const joined = JSON.stringify(recs);
    assert.ok(joined.includes('22 kN'), 'Should include 22 kN rated load');
    assert.ok(joined.includes('EN 361') && joined.includes('IS 3521'), 'Should include EN 361 and IS 3521');
    assert.ok(joined.includes('EN 1263-1'), 'Should include EN 1263-1 for safety nets');
  });

  // =========================================================================
  // SECTION B: STEEL & FABRICATION KNOWLEDGE (NB vs OD, SHS/RHS/CHS, PLATES, ANCHORS, WELDING, GALVANIZATION)
  // =========================================================================
  await runTest(14, 'Steel & Pipe', 'What is the difference between 4-inch and 6-inch MS pipes (OD, NB, and wall thickness)?', () => {
    const data = lookupSteelReference('4 inch 6 inch ms pipe od');
    const p4 = data.msPipeReferenceTable.find((r) => r.nbMm === 100);
    const p6 = data.msPipeReferenceTable.find((r) => r.nbMm === 150);
    assert.ok(p4 && p6, 'Both 4" (100 NB) and 6" (150 NB) must exist');
    assert.strictEqual(p4.odMm, 114.3);
    assert.strictEqual(p4.mediumMm, 4.5);
    assert.strictEqual(p6.odMm, 165.1);
    assert.strictEqual(p6.odMmHeavyAlt, 168.3);
    assert.strictEqual(p6.mediumMm, 4.8);
  });

  await runTest(15, 'Steel & Pipe', 'Distinguish nominal pipe size (NB) from actual OD and wall thickness', () => {
    const data = lookupSteelReference('nominal bore od thickness');
    const joined = JSON.stringify(data.records);
    assert.ok(joined.includes('Nominal Bore (NB)'), 'Must explain Nominal Bore');
    assert.ok(joined.includes('Class A') && joined.includes('Class B') && joined.includes('Class C'));
  });

  await runTest(16, 'Steel Sections', 'What is the difference between SHS, RHS, and CHS?', () => {
    const data = lookupSteelReference('shs rhs chs square rectangular circular');
    const joined = JSON.stringify(data.records);
    assert.ok(joined.includes('SHS') && joined.includes('RHS') && joined.includes('CHS'));
    assert.ok(joined.includes('IS 4923'));
  });

  await runTest(17, 'Steel Plates', 'Explain MS plate thicknesses, base plates, and gusset plates', () => {
    const data = lookupSteelReference('base plate gusset plate');
    const joined = JSON.stringify(data.records);
    assert.ok(joined.includes('Base plates') || joined.includes('base plates'));
    assert.ok(joined.includes('gusset'));
    assert.ok(joined.includes('IS 2062'));
  });

  await runTest(18, 'Steel Sections', 'Explain I-beams (ISMB), C-channels (ISMC), and angles (ISA)', () => {
    const data = lookupSteelReference('ismb ismc isa i-beam');
    const joined = JSON.stringify(data.records);
    assert.ok(joined.includes('ISMB') && joined.includes('ISMC') && joined.includes('ISA'));
    assert.ok(joined.includes('IS 808'));
  });

  await runTest(19, 'Foundations', 'What foundation & anchor bolt information is required for tower installation?', () => {
    const data = lookupSteelReference('anchor bolt foundation sbc');
    const joined = JSON.stringify(data.records);
    assert.ok(joined.includes('Soil Bearing Capacity') || joined.includes('SBC'));
    assert.ok(joined.includes('IS 456'));
  });

  await runTest(20, 'Welding', 'Explain welding types, structural methods, and weld NDT inspection', () => {
    const data = lookupSteelReference('welding mig smaw ndt');
    const joined = JSON.stringify(data.records);
    assert.ok(joined.includes('MIG') && joined.includes('SMAW'));
    assert.ok(joined.includes('DPT') || joined.includes('Ultrasonic'));
  });

  await runTest(21, 'Anti-Corrosion', 'Explain anti-corrosion treatment and hot-dip galvanization vs epoxy/PU painting', () => {
    const data = lookupSteelReference('galvanization epoxy corrosion');
    const joined = JSON.stringify(data.records);
    assert.ok(joined.includes('IS 2629') || joined.includes('IS 4759'));
    assert.ok(joined.includes('epoxy'));
  });

  // =========================================================================
  // SECTION C: UNIT CONVERSIONS (INCHES, MM, FEET, METERS, HP, KW, KN, KGF)
  // =========================================================================
  await runTest(22, 'Unit Convert', 'Convert 4 inches to mm (mathematical vs pipe NB warning)', () => {
    const r = calc.convertUnits({ value: 4, fromUnit: 'inch', toUnit: 'mm' });
    assert.strictEqual(r.ok, true);
    approxEqual(r.output.value, 101.6, 0.01);
    assert.ok(r.note && r.note.includes('Nominal Bore'), 'Should warn that 4" mathematical != 4" NB pipe OD');
  });

  await runTest(23, 'Unit Convert', 'Convert 40 feet to meters (Giant Swing height)', () => {
    const r = calc.convertUnits({ value: 40, fromUnit: 'feet', toUnit: 'm' });
    assert.strictEqual(r.ok, true);
    approxEqual(r.output.value, 12.192, 0.01);
  });

  await runTest(24, 'Unit Convert', 'Convert 12.192 meters to feet', () => {
    const r = calc.convertUnits({ value: 12.192, fromUnit: 'm', toUnit: 'ft' });
    assert.strictEqual(r.ok, true);
    approxEqual(r.output.value, 40, 0.05);
  });

  await runTest(25, 'Unit Convert', 'Convert 3 HP motor power to kW', () => {
    const r = calc.convertUnits({ value: 3, fromUnit: 'hp', toUnit: 'kw' });
    assert.strictEqual(r.ok, true);
    approxEqual(r.output.value, 2.2371, 0.02);
  });

  await runTest(26, 'Unit Convert', 'Convert 22 kN harness rated load to kgf', () => {
    const r = calc.convertUnits({ value: 22, fromUnit: 'kN', toUnit: 'kgf' });
    assert.strictEqual(r.ok, true);
    approxEqual(r.output.value, 2243.37, 2.0);
  });

  await runTest(27, 'Unit Convert', 'Convert 72 km/h wind/rider speed to m/s', () => {
    const r = calc.convertUnits({ value: 72, fromUnit: 'km/h', toUnit: 'm/s' });
    assert.strictEqual(r.ok, true);
    approxEqual(r.output.value, 20, 0.01);
  });

  // =========================================================================
  // SECTION D: ALL 10 ENGINEERING CALCULATION MODULES + MISSING INPUT TESTS
  // =========================================================================
  await runTest(28, 'Pipe Weight', 'Weight of 6m long 4-inch NB Class B (Medium) MS pipe', () => {
    // OD = 114.3 mm, t = 4.5 mm -> (114.3 - 4.5)*4.5*0.0246615 = 12.185 kg/m -> 6m = 73.11 kg
    const r = calc.calculatePipeWeight({ nominalPipeSize: '4"', pipeClass: 'B', lengthM: 6 });
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.inputs.outerDiameterMm, 114.3);
    assert.strictEqual(r.inputs.wallThicknessMm, 4.5);
    approxEqual(r.results.weightPerMeterKg, 12.185, 0.05);
    approxEqual(r.results.singlePipeWeightKg, 73.11, 0.2);
  });

  await runTest(29, 'Pipe Weight', 'Weight of 20 ft long 6-inch NB Class C MS pipe (OD 165.1 mm, t 5.4 mm)', () => {
    // (165.1 - 5.4) * 5.4 * 0.0246615 = 21.268 kg/m; 20 ft = 6.096 m -> 129.65 kg
    const r = calc.calculatePipeWeight({ nominalPipeSize: '6"', pipeClass: 'Heavy', lengthFt: 20 });
    assert.strictEqual(r.ok, true);
    approxEqual(r.results.weightPerMeterKg, 21.268, 0.08);
    approxEqual(r.results.singlePipeWeightKg, 129.65, 0.5);
  });

  await runTest(30, 'Pipe Weight', 'Pipe weight with custom OD 168.3 mm, thickness 6.0 mm, quantity 4, length 12 m', () => {
    const r = calc.calculatePipeWeight({ outerDiameterMm: 168.3, wallThicknessMm: 6.0, lengthM: 12, quantity: 4 });
    assert.strictEqual(r.ok, true);
    approxEqual(r.results.weightPerMeterKg, 24.01, 0.1);
    approxEqual(r.results.totalWeightKg, 1152.5, 2.0);
  });

  await runTest(31, 'Pipe Weight Missing', 'Pipe weight rejects missing thickness instead of guessing', () => {
    const r = calc.calculatePipeWeight({ nominalPipeSize: '4"', lengthM: 6 });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.status, 'missing_inputs');
    assert.ok(r.missingInputs.some((m) => m.includes('wallThicknessMm')));
  });

  await runTest(32, 'Steel Weight (SHS)', 'Calculate weight of SHS 100x100x5 mm, 6 m length, qty 4', () => {
    // Area = 4*5*(100-5) = 1900 mm2; kg/m = 1900*0.00785 = 14.915 kg/m; 6m*4 = 357.96 kg
    const r = calc.calculateSteelWeight({ sectionType: 'shs', widthMm: 100, wallThicknessMm: 5, lengthM: 6, quantity: 4 });
    assert.strictEqual(r.ok, true);
    approxEqual(r.results.weightPerMeterKg, 14.915, 0.05);
    approxEqual(r.results.totalWeightKg, 357.96, 0.5);
  });

  await runTest(33, 'Steel Weight (RHS)', 'Calculate weight of RHS 150x100x5 mm, 6 m length', () => {
    // Area = 2*5*(150+100-10) = 2400 mm2; kg/m = 18.84 kg/m; 6m = 113.04 kg
    const r = calc.calculateSteelWeight({ sectionType: 'rhs', heightMm: 150, widthMm: 100, wallThicknessMm: 5, lengthM: 6 });
    assert.strictEqual(r.ok, true);
    approxEqual(r.results.weightPerMeterKg, 18.84, 0.05);
    approxEqual(r.results.singlePieceWeightKg, 113.04, 0.2);
  });

  await runTest(34, 'Steel Weight Missing', 'Steel weight rejects missing wall thickness for RHS', () => {
    const r = calc.calculateSteelWeight({ sectionType: 'rhs', heightMm: 150, widthMm: 100, lengthM: 6 });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.status, 'missing_inputs');
  });

  await runTest(35, 'MS Plate Weight', 'Calculate weight of 4 base plates: 600 mm x 600 mm x 16 mm', () => {
    // 0.6 * 0.6 * 16 * 7.85 = 45.216 kg each -> 180.86 kg for 4
    const r = calc.calculateMsPlateWeight({ lengthMm: 600, widthMm: 600, thicknessMm: 16, quantity: 4 });
    assert.strictEqual(r.ok, true);
    approxEqual(r.results.singlePlateWeightKg, 45.22, 0.05);
    approxEqual(r.results.totalWeightKg, 180.86, 0.2);
  });

  await runTest(36, 'MS Plate Missing', 'MS plate rejects missing thickness', () => {
    const r = calc.calculateMsPlateWeight({ lengthM: 2.5, widthM: 1.25 });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.status, 'missing_inputs');
  });

  await runTest(37, 'Tower Elevation', 'Calculate required launch tower height for 250 m span, 5% slope, landing RL +0, launch RL +2 m, landing tower 3 m', () => {
    // Drop = 250 * 0.05 = 12.5 m; Landing anchor RL = 3.0 m -> Launch anchor RL = 15.5 m -> Launch tower height = 15.5 - 2.0 = 13.5 m
    const r = calc.calculateTowerElevation({
      spanM: 250,
      launchGroundElevationM: 2,
      landingGroundElevationM: 0,
      targetSlopePercent: 5,
      landingTowerHeightM: 3,
      estimatedSagM: 2.0
    });
    assert.strictEqual(r.ok, true);
    approxEqual(r.results.launchTowerHeightM, 13.5, 0.02);
    approxEqual(r.results.netElevationDropM, 12.5, 0.02);
  });

  await runTest(38, 'Tower Elevation Missing', 'Tower elevation rejects missing span or slope/height', () => {
    const r = calc.calculateTowerElevation({ spanM: 200 });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.status, 'missing_inputs');
  });

  await runTest(39, 'Zipline Slope', 'Calculate slope %, angle, ratio, and chord length for 300 m span and 15 m drop', () => {
    const r = calc.calculateZiplineSlope({ horizontalSpanM: 300, elevationDropM: 15 });
    assert.strictEqual(r.ok, true);
    approxEqual(r.results.slopePercent, 5.0, 0.01);
    approxEqual(r.results.angleDegrees, 2.86, 0.02);
    assert.strictEqual(r.results.slopeRatio, '1 : 20');
    approxEqual(r.results.chordCableLengthM, 300.37, 0.05);
  });

  await runTest(40, 'Zipline Slope Missing', 'Zipline slope rejects missing elevation drop', () => {
    const r = calc.calculateZiplineSlope({ horizontalSpanM: 300 });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.status, 'missing_inputs');
  });

  await runTest(41, 'Cable Sag & Tension', 'Calculate tension for 200 m span, 120 kg load, 0.65 kg/m cable, 4 m sag', () => {
    const r = calc.calculateCableSagAndTension({ spanM: 200, pointLoadKg: 120, cableUnitWeightKgPerM: 0.65, sagM: 4 });
    assert.strictEqual(r.ok, true);
    // H = (120*9.81*200)/(4*4) + (0.65*9.81*40000)/(8*4) = 14715 + 7970.625 = 22685.6 N = 22.69 kN
    approxEqual(r.results.horizontalTensionKN, 22.69, 0.1);
    assert.ok(r.results.minCableMblAt5xSF_kN > 110, '5x MBL check should exceed 110 kN');
  });

  await runTest(42, 'Cable Sag Missing', 'Cable sag & tension rejects missing load or sag/tension', () => {
    const r = calc.calculateCableSagAndTension({ spanM: 200 });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.status, 'missing_inputs');
  });

  await runTest(43, 'Wind & Dynamic Load', 'Calculate wind force at 35 m/s over 12 m2 and pendulum peak load at 70 deg for 160 kg', () => {
    // q_z = 0.6 * 35^2 = 735 Pa -> F = 0.735 * 12 * 1.3 = 11.466 kN
    // Pendulum g-mult at 70 deg = 3 - 2*cos(70) = 2.316; 160*9.81/1000 * 2.316 = 3.635 kN
    const r = calc.calculateWindAndDynamicLoad({
      windSpeedMs: 35,
      projectedAreaM2: 12,
      dragCoefficient: 1.3,
      staticMassKg: 160,
      pendulumReleaseAngleDeg: 70
    });
    assert.strictEqual(r.ok, true);
    approxEqual(r.results.windForceKN, 11.466, 0.05);
    approxEqual(r.results.pendulumDynamicMultiplierG, 2.32, 0.02);
    approxEqual(r.results.peakPendulumBottomLoadKN, 3.63, 0.05);
  });

  await runTest(44, 'Wind Missing', 'Wind calculation rejects missing projected area when wind speed is provided', () => {
    const r = calc.calculateWindAndDynamicLoad({ windSpeedKmh: 120 });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.status, 'missing_inputs');
  });

  await runTest(45, 'Winch & Motor', 'Calculate motor kW, HP, drum torque & RPM for 250 kg load at 18 m/min with 300 mm drum', () => {
    // v = 0.3 m/s, F = 2452.5 N, P_mech = 735.75 W, P_motor(0.75) = 981 W = 0.981 kW = 1.32 HP
    const r = calc.calculateWinchAndMotor({ loadKg: 250, liftingSpeedMMin: 18, drumDiameterMm: 300, efficiency: 0.75, startSafetyFactor: 1.25 });
    assert.strictEqual(r.ok, true);
    approxEqual(r.results.requiredMotorPowerKW, 0.981, 0.02);
    approxEqual(r.results.requiredMotorPowerHP, 1.32, 0.05);
    approxEqual(r.results.drumTorqueNm, 367.88, 1.0);
    approxEqual(r.results.drumRpm, 19.1, 0.2);
  });

  await runTest(46, 'Winch Missing', 'Winch motor rejects missing lifting speed', () => {
    const r = calc.calculateWinchAndMotor({ loadKg: 250 });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.status, 'missing_inputs');
  });

  await runTest(47, 'Concrete Volume', 'Calculate concrete volume & cement bags for 4 footings of 1.5m x 1.5m x 1.8m (M20)', () => {
    // 1.5*1.5*1.8 = 4.05 m3 each * 4 = 16.2 m3
    const r = calc.calculateConcreteVolume({ shape: 'rectangular_footing', lengthM: 1.5, widthM: 1.5, depthM: 1.8, quantity: 4 });
    assert.strictEqual(r.ok, true);
    approxEqual(r.results.singleFootingWetM3, 4.05, 0.01);
    approxEqual(r.results.totalWetVolumeM3, 16.2, 0.01);
    assert.ok(r.results.approxCementBags50Kg > 120, 'Should compute reasonable cement bag count');
  });

  await runTest(48, 'Concrete Missing', 'Concrete volume rejects missing depth', () => {
    const r = calc.calculateConcreteVolume({ lengthM: 1.5, widthM: 1.5 });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.status, 'missing_inputs');
  });

  await runTest(49, 'BOQ Estimation', 'Estimate combined BOQ steel weight, concrete m3, and wire rope m with 5% steel wastage', () => {
    const r = calc.estimateMaterialBoq({
      wastagePercent: 5,
      items: [
        { type: 'pipe', label: 'Columns', nominalPipeSize: '6"', pipeClass: 'Heavy', lengthM: 6, quantity: 4 },
        { type: 'plate', label: 'Base Plates', lengthMm: 500, widthMm: 500, thicknessMm: 16, quantity: 4 },
        { type: 'concrete', label: 'Footings', lengthM: 1.5, widthM: 1.5, depthM: 1.5, quantity: 4 },
        { type: 'wire_rope', label: 'Main Line', lengthM: 220, quantity: 1 }
      ]
    });
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.status, 'calculated');
    assert.ok(r.totals.netSteelWeightKg > 600, 'Should sum pipe + plate steel kg');
    approxEqual(r.totals.grossSteelWeightKg, r.totals.netSteelWeightKg * 1.05, 0.5);
    approxEqual(r.totals.totalConcreteWetM3, 13.5, 0.05);
    assert.strictEqual(r.totals.totalWireRopeM, 220);
  });

  await runTest(50, 'BOQ Missing', 'BOQ estimation rejects empty items list', () => {
    const r = calc.estimateMaterialBoq({ items: [] });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.status, 'missing_inputs');
  });

  // =========================================================================
  // SECTION E: GEMINI SERVICE TOOLS, SYSTEM PROMPT, MEMORY & LIVE HTTP PROBE
  // =========================================================================
  await runTest(51, 'Tool Dispatcher', 'executeToolCall handles lookup_ride_knowledge across modules', () => {
    const res = geminiService.executeToolCall('lookup_ride_knowledge', { query: '500 kg live load', category: 'adventure-towers' });
    assert.strictEqual(res.ok, true);
    assert.strictEqual(res.availableCategories.length, 11);
    assert.ok(JSON.stringify(res.records).includes('500 kg/m2'));
  });

  await runTest(52, 'Tool Dispatcher', 'executeToolCall handles lookup_steel_fabrication', () => {
    const res = geminiService.executeToolCall('lookup_steel_fabrication', { topic: '4 inch 6 inch pipe' });
    assert.strictEqual(res.ok, true);
    assert.ok(Array.isArray(res.msPipeReferenceTable) && res.msPipeReferenceTable.length >= 10);
  });

  await runTest(53, 'Tool Dispatcher', 'executeToolCall handles run_engineering_calculation with paramsJson', () => {
    const res = geminiService.executeToolCall('run_engineering_calculation', {
      calculationType: 'zipline_slope',
      paramsJson: JSON.stringify({ horizontalSpanM: 150, elevationDropM: 9 })
    });
    assert.strictEqual(res.ok, true);
    approxEqual(res.results.slopePercent, 6.0, 0.01);
  });

  await runTest(54, 'System Instruction', 'System prompt enforces anti-hallucination, safety disclaimer, zero-sales, and Marathi/Hindi/English', () => {
    const sys = geminiService.buildSystemInstruction();
    assert.ok(sys.includes(UNAVAILABLE_STARLINE_SPEC_PHRASE));
    assert.ok(sys.includes('qualified structural and ride-system engineering verification'));
    assert.ok(sys.includes('NO SALES OR MARKETING'));
    assert.ok(sys.includes('Marathi') && sys.includes('Hindi') && sys.includes('Hinglish'));
    const fullKb = buildVerifiedKnowledgeText();
    assert.ok(fullKb.includes('MS PIPE REFERENCE TABLE'));
    assert.ok(fullKb.includes('[Module: mini-zipline]'));
  });

  await runTest(55, 'Conversation Memory', 'sanitizeHistory preserves alternating user/model turns and strips errors', () => {
    const cleaned = geminiService.sanitizeHistory([
      { role: 'assistant', text: 'Welcome!' },
      { role: 'user', text: '4 inch pipe OD?' },
      { role: 'assistant', text: '114.3 mm' },
      { role: 'assistant', text: 'Error message', isError: true },
      { role: 'user', text: 'Convert to feet' },
      { role: 'assistant', text: '0.375 ft' }
    ]);
    assert.strictEqual(cleaned.length, 4);
    assert.strictEqual(cleaned[0].role, 'user');
    assert.strictEqual(cleaned[3].role, 'model');
  });

  await runTest(56, 'Model Config & Error Classification', 'Verify defaults (gemini-3.1-flash-lite / gemini-3.5-flash-lite) and strict classifyGeminiError separation', () => {
    assert.strictEqual(geminiService.DEFAULT_MODEL, 'gemini-3.1-flash-lite');
    assert.strictEqual(geminiService.DEFAULT_FALLBACK_MODEL, 'gemini-3.5-flash-lite');

    const overloaded503 = geminiService.classifyGeminiError(new Error('{"error":{"code":503,"message":"This model is currently experiencing high demand.","status":"UNAVAILABLE"}}'));
    assert.strictEqual(overloaded503.code, 'SERVICE_UNAVAILABLE');
    assert.strictEqual(overloaded503.httpStatus, 503);
    assert.strictEqual(overloaded503.shouldFallback, true);

    const quota429 = geminiService.classifyGeminiError({ status: 429, message: 'RESOURCE_EXHAUSTED: quota exceeded for model' });
    assert.strictEqual(quota429.code, 'RATE_LIMITED');
    assert.strictEqual(quota429.shouldFallback, false);

    const badKey = geminiService.classifyGeminiError({ status: 400, message: 'API_KEY_INVALID for model call' });
    assert.strictEqual(badKey.code, 'INVALID_API_KEY');
    assert.strictEqual(badKey.shouldFallback, false);

    const missing404 = geminiService.classifyGeminiError({ status: 404, message: 'models/nonexistent is not found for API version v1' });
    assert.strictEqual(missing404.code, 'MODEL_NOT_FOUND');
    assert.strictEqual(missing404.shouldFallback, true);
  });

  await runTest(57, 'Live Server Health', 'Check /health, /api/ai/health, and /api/chat contract on running server', async () => {
    let health = null;
    for (let attempt = 0; attempt < 12; attempt++) {
      health = await httpRequestJson('GET', '/api/ai/health');
      if (health.status === 200 && health.body && typeof health.body.configured === 'boolean') {
        break;
      }
      await new Promise((r) => setTimeout(r, 500));
    }
    assert.strictEqual(health.status, 200, `Expected 200 from /api/ai/health, got ${health.status}`);
    assert.ok(typeof health.body.configured === 'boolean', '/api/ai/health must report boolean configured');

    const rootHealth = await httpRequestJson('GET', '/health');
    assert.strictEqual(rootHealth.status, 200, `Expected 200 from /health, got ${rootHealth.status}`);
    assert.strictEqual(rootHealth.body.backendStatus, 'healthy');
    assert.ok(rootHealth.body.gemini && rootHealth.body.gemini.primaryModel, '/health must report gemini.primaryModel');
    assert.ok(rootHealth.body.gemini && rootHealth.body.gemini.fallbackModel, '/health must report gemini.fallbackModel');
    assert.ok(rootHealth.body.firebase && typeof rootHealth.body.firebase.configured === 'boolean', '/health must report firebase status');
    assert.ok(typeof rootHealth.body.uptimeSeconds === 'number', '/health must report uptimeSeconds');

    const chatRes = await httpRequestJson('POST', '/api/chat', {
      message: 'Which pipe is used for a 40-foot Giant Swing?',
      history: [],
      sessionId: 'test_engineering_suite'
    });

    if (!health.body.configured) {
      assert.strictEqual(
        chatRes.status,
        503,
        `When GEMINI_API_KEY is unset, /api/chat must cleanly return 503 MISSING_API_KEY (got ${chatRes.status}: ${JSON.stringify(chatRes.body)})`
      );
      assert.strictEqual(chatRes.body.code, 'MISSING_API_KEY');
    } else {
      assert.strictEqual(chatRes.status, 200, `Live /api/chat failed with status ${chatRes.status}: ${JSON.stringify(chatRes.body)}`);
      assert.ok(chatRes.body.reply && chatRes.body.reply.length > 30, 'Live /api/chat must return non-empty reply');
    }
  });

  // Print summary
  const passedCount = results.filter((r) => r.passed).length;
  const failedCount = results.length - passedCount;
  console.log(`\n=== STARLINE TECHNICAL ENGINEERING TEST SUITE ===`);
  console.log(`Total Tests: ${results.length} | Passed: ${passedCount} | Failed: ${failedCount}\n`);

  for (const r of results) {
    const statusTag = r.passed ? '[PASS]' : '[FAIL]';
    console.log(`${statusTag} #${String(r.id).padStart(2, '0')} (${r.category}): ${r.question}`);
    if (!r.passed) {
      console.log(`       Error: ${r.error}`);
    }
  }

  console.log(`\nGemini Status (from module): ${JSON.stringify(geminiService.getGeminiStatus())}`);
  if (failedCount > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Fatal test runner error:', err);
  process.exitCode = 1;
});
