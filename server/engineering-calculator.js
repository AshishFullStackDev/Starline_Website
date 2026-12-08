/**
 * Starline Adventures — Deterministic Engineering Calculation Engine
 * Implements verified engineering formulas, unit conversions, and strict missing-input detection.
 * NEVER fabricates missing inputs; always returns assumptions, formula steps, and safety notices.
 */

const { MS_PIPE_REFERENCE_TABLE } = require('./knowledge/steel-fabrication');

const STEEL_DENSITY_KG_M3 = 7850;
const GRAVITY_M_S2 = 9.81;
const WATTS_PER_HP = 745.7;

const ENGINEERING_SAFETY_NOTICE =
  'Calculated reference result only. Do NOT begin fabrication or construction from chatbot calculations alone. All human-carrying adventure ride structures, cables, motors, and foundations require verification and stamped design by a qualified structural and ride-system engineer.';

function round(val, decimals = 3) {
  if (!Number.isFinite(val)) return null;
  const factor = 10 ** decimals;
  return Math.round(val * factor) / factor;
}

function toPositiveNumber(val) {
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return null;
  return num;
}

function toNonNegativeNumber(val) {
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return null;
  return num;
}

function toNumber(val) {
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  if (!Number.isFinite(num)) return null;
  return num;
}

function lengthToMeters(value, unit = 'm') {
  const num = toNumber(value);
  if (num === null) return null;
  const u = String(unit || 'm').toLowerCase().trim();
  if (u === 'm' || u === 'meter' || u === 'meters') return num;
  if (u === 'mm' || u === 'millimeter' || u === 'millimeters') return num / 1000;
  if (u === 'cm' || u === 'centimeter' || u === 'centimeters') return num / 100;
  if (u === 'ft' || u === 'feet' || u === 'foot') return num * 0.3048;
  if (u === 'in' || u === 'inch' || u === 'inches') return num * 0.0254;
  return null;
}

function lengthToMm(value, unit = 'mm') {
  const m = lengthToMeters(value, unit);
  return m === null ? null : m * 1000;
}

function resolveMsPipeByNominal(nominalSize) {
  if (nominalSize === undefined || nominalSize === null || nominalSize === '') return null;
  const clean = String(nominalSize).toLowerCase().replace(/\s+/g, '').replace(/inch(es)?/g, '"');
  for (const row of MS_PIPE_REFERENCE_TABLE) {
    const rowInch = row.nbInch.toLowerCase();
    const rowInchNoQuote = rowInch.replace(/"/g, '');
    if (
      clean === rowInch ||
      clean === rowInchNoQuote ||
      clean === `${row.nbMm}nb` ||
      clean === `${row.nbMm}mm` ||
      Number(clean) === row.nbMm ||
      (clean.replace('"', '') === rowInchNoQuote)
    ) {
      return row;
    }
  }
  return null;
}

function missingInputsResult(moduleName, missingInputs, promptMessage, assumptionsNote = []) {
  return {
    ok: false,
    status: 'missing_inputs',
    module: moduleName,
    missingInputs,
    message: promptMessage,
    assumptions: assumptionsNote,
    safetyNotice: ENGINEERING_SAFETY_NOTICE
  };
}

// 1. Unit Converter
function convertUnits(params = {}) {
  const { value, fromUnit, toUnit } = params;
  const num = toNumber(value);
  const missing = [];
  if (num === null) missing.push('value (numeric quantity)');
  if (!fromUnit) missing.push('fromUnit');
  if (!toUnit) missing.push('toUnit');
  if (missing.length > 0) {
    return missingInputsResult('unit_convert', missing, 'Please provide the numeric value, source unit, and target unit.');
  }

  const f = String(fromUnit).toLowerCase().trim();
  const t = String(toUnit).toLowerCase().trim();

  const lengthFactorsToM = {
    mm: 0.001, millimeter: 0.001, millimeters: 0.001,
    cm: 0.01, centimeter: 0.01, centimeters: 0.01,
    m: 1, meter: 1, meters: 1,
    km: 1000,
    in: 0.0254, inch: 0.0254, inches: 0.0254, '"': 0.0254,
    ft: 0.3048, foot: 0.3048, feet: 0.3048, "'": 0.3048
  };

  const forceFactorsToN = {
    n: 1, newton: 1,
    kn: 1000, kilonewton: 1000,
    kgf: 9.80665,
    lbf: 4.44822
  };

  const massFactorsToKg = {
    g: 0.001, gram: 0.001,
    kg: 1, kilogram: 1,
    tonne: 1000, tonnes: 1000, mt: 1000,
    lb: 0.453592, lbs: 0.453592
  };

  const powerFactorsToW = {
    w: 1, watt: 1,
    kw: 1000, kilowatt: 1000,
    hp: WATTS_PER_HP
  };

  const speedFactorsToMs = {
    'm/s': 1, ms: 1,
    'km/h': 1 / 3.6, kmh: 1 / 3.6, kph: 1 / 3.6,
    'm/min': 1 / 60,
    'ft/s': 0.3048
  };

  const groups = [
    { name: 'length', map: lengthFactorsToM },
    { name: 'force', map: forceFactorsToN },
    { name: 'mass', map: massFactorsToKg },
    { name: 'power', map: powerFactorsToW },
    { name: 'speed', map: speedFactorsToMs }
  ];

  for (const grp of groups) {
    if (grp.map[f] !== undefined && grp.map[t] !== undefined) {
      const baseVal = num * grp.map[f];
      const converted = baseVal / grp.map[t];
      return {
        ok: true,
        status: 'calculated',
        module: 'unit_convert',
        dimension: grp.name,
        input: { value: num, unit: fromUnit },
        output: { value: round(converted, 4), unit: toUnit },
        formula: `${num} * (${grp.map[f]} / ${grp.map[t]}) = ${round(converted, 4)}`,
        note:
          grp.name === 'length' && (f.includes('in') || t.includes('in') || f.includes('mm') || t.includes('mm'))
            ? 'Note: 1 inch = 25.4 mm exact mathematical conversion. For MS pipes, Nominal Bore (NB) in inches is NOT equal to actual Outside Diameter (OD).'
            : undefined
      };
    }
  }

  return {
    ok: false,
    status: 'unsupported_conversion',
    module: 'unit_convert',
    message: `Cannot convert between "${fromUnit}" and "${toUnit}". Supported groups: length (mm/cm/m/in/ft), mass (g/kg/tonne/lb), force (N/kN/kgf), power (W/kW/HP), speed (m/s, km/h, m/min).`
  };
}

// 2. Pipe Weight Calculation
function calculatePipeWeight(params = {}) {
  const {
    outerDiameterMm,
    nominalPipeSize,
    pipeClass,
    wallThicknessMm,
    lengthM,
    lengthFt,
    quantity = 1,
    densityKgM3 = STEEL_DENSITY_KG_M3
  } = params;

  const missing = [];
  let resolvedOdMm = toPositiveNumber(outerDiameterMm);
  let pipeLookup = null;

  if (!resolvedOdMm && nominalPipeSize) {
    pipeLookup = resolveMsPipeByNominal(nominalPipeSize);
    if (pipeLookup) {
      resolvedOdMm = pipeLookup.odMm;
    }
  }

  let resolvedThicknessMm = toPositiveNumber(wallThicknessMm);
  if (!resolvedThicknessMm && pipeLookup && pipeClass) {
    const cls = String(pipeClass).toLowerCase().trim();
    if (cls === 'a' || cls === 'class a' || cls === 'class-a' || cls.includes('light')) {
      resolvedThicknessMm = pipeLookup.lightMm;
    } else if (cls === 'b' || cls === 'class b' || cls === 'class-b' || cls.includes('med')) {
      resolvedThicknessMm = pipeLookup.mediumMm;
    } else if (cls === 'c' || cls === 'class c' || cls === 'class-c' || cls.includes('heavy')) {
      resolvedThicknessMm = pipeLookup.heavyMm;
    }
  }

  const resolvedLengthM = toPositiveNumber(lengthM) ?? (toPositiveNumber(lengthFt) ? toPositiveNumber(lengthFt) * 0.3048 : null);
  const qty = toPositiveNumber(quantity) || 1;
  const density = toPositiveNumber(densityKgM3) || STEEL_DENSITY_KG_M3;

  if (!resolvedOdMm) missing.push('outerDiameterMm (or valid nominalPipeSize in inches/NB)');
  if (!resolvedThicknessMm) missing.push('wallThicknessMm (or IS 1239 Class A/B/C with nominalPipeSize)');
  if (!resolvedLengthM) missing.push('lengthM or lengthFt');

  if (missing.length > 0) {
    return missingInputsResult(
      'pipe_weight',
      missing,
      'Missing required pipe parameters. Please provide outer diameter (or nominal bore), wall thickness (mm), and pipe length (m or ft).',
      ['Never assume pipe wall thickness or length when calculating steel weight.']
    );
  }

  if (resolvedThicknessMm * 2 >= resolvedOdMm) {
    return {
      ok: false,
      status: 'invalid_geometry',
      module: 'pipe_weight',
      message: `Wall thickness (${resolvedThicknessMm} mm * 2) cannot be >= pipe outside diameter (${resolvedOdMm} mm).`
    };
  }

  const weightPerMeterKg = (Math.PI * (resolvedOdMm - resolvedThicknessMm) * resolvedThicknessMm * density) / 1_000_000;
  const singlePipeWeightKg = weightPerMeterKg * resolvedLengthM;
  const totalWeightKg = singlePipeWeightKg * qty;
  const innerDiameterMm = resolvedOdMm - 2 * resolvedThicknessMm;

  const assumptions = [
    `Steel density assumed = ${density} kg/m3 (standard mild/carbon steel).`,
    'Theoretical mill weight; actual rolled pipe weight varies within IS 1239 / IS 1161 / IS 3589 rolling tolerances.'
  ];
  if (pipeLookup) {
    assumptions.unshift(
      `Nominal size ${pipeLookup.nbInch} (${pipeLookup.nbMm} NB) mapped to IS 1239 actual OD = ${pipeLookup.odMm} mm${pipeLookup.odMmHeavyAlt ? ` (note: IS 3589 / Sch 40 uses ${pipeLookup.odMmHeavyAlt} mm OD)` : ''}.`
    );
  }

  return {
    ok: true,
    status: 'calculated',
    module: 'pipe_weight',
    inputs: {
      outerDiameterMm: round(resolvedOdMm, 2),
      innerDiameterMm: round(innerDiameterMm, 2),
      wallThicknessMm: round(resolvedThicknessMm, 2),
      lengthM: round(resolvedLengthM, 3),
      lengthFt: round(resolvedLengthM / 0.3048, 3),
      quantity: qty
    },
    formula: 'W_per_m = pi * (OD_mm - t_mm) * t_mm * 7850 / 1,000,000 = (OD_mm - t_mm) * t_mm * 0.0246615',
    results: {
      weightPerMeterKg: round(weightPerMeterKg, 3),
      weightPerFootKg: round(weightPerMeterKg * 0.3048, 3),
      singlePipeWeightKg: round(singlePipeWeightKg, 2),
      totalWeightKg: round(totalWeightKg, 2),
      totalWeightTonnes: round(totalWeightKg / 1000, 4)
    },
    assumptions,
    safetyNotice: ENGINEERING_SAFETY_NOTICE
  };
}

// 3. Steel Weight Calculation (SHS / RHS / CHS / Solid / Flat Bar)
function calculateSteelWeight(params = {}) {
  const {
    sectionType,
    widthMm,
    heightMm,
    outerDiameterMm,
    wallThicknessMm,
    lengthM,
    lengthFt,
    quantity = 1,
    densityKgM3 = STEEL_DENSITY_KG_M3
  } = params;

  const type = String(sectionType || '').toLowerCase().trim();
  const lenM = toPositiveNumber(lengthM) ?? (toPositiveNumber(lengthFt) ? toPositiveNumber(lengthFt) * 0.3048 : null);
  const qty = toPositiveNumber(quantity) || 1;
  const density = toPositiveNumber(densityKgM3) || STEEL_DENSITY_KG_M3;

  if (!type) {
    return missingInputsResult('steel_weight', ['sectionType (shs, rhs, chs, flat_bar, solid_round)'], 'Please specify the steel section type.');
  }
  if (type === 'chs' || type === 'pipe') {
    return calculatePipeWeight(params);
  }

  const missing = [];
  if (!lenM) missing.push('lengthM or lengthFt');

  let areaMm2 = null;
  let formula = '';
  const extraAssumptions = [`Steel density = ${density} kg/m3.`];

  if (type === 'shs') {
    const b = toPositiveNumber(widthMm) ?? toPositiveNumber(heightMm);
    const t = toPositiveNumber(wallThicknessMm);
    if (!b) missing.push('widthMm (side B in mm)');
    if (!t) missing.push('wallThicknessMm');
    if (missing.length > 0) return missingInputsResult('steel_weight', missing, 'Please provide SHS side width (mm), wall thickness (mm), and length.');
    if (2 * t >= b) return { ok: false, status: 'invalid_geometry', module: 'steel_weight', message: '2 * wall thickness must be less than SHS side width.' };
    areaMm2 = 4 * t * (b - t);
    formula = 'Area = 4 * t * (B - t); Weight (kg) = Area_mm2 * L_m * 0.00785';
    extraAssumptions.push('Theoretical sharp-corner SHS formula; actual IS 4923 weights are ~1–3% lower due to corner radii.');
  } else if (type === 'rhs') {
    const h = toPositiveNumber(heightMm);
    const b = toPositiveNumber(widthMm);
    const t = toPositiveNumber(wallThicknessMm);
    if (!h) missing.push('heightMm (depth H in mm)');
    if (!b) missing.push('widthMm (width B in mm)');
    if (!t) missing.push('wallThicknessMm');
    if (missing.length > 0) return missingInputsResult('steel_weight', missing, 'Please provide RHS height (mm), width (mm), wall thickness (mm), and length.');
    if (2 * t >= Math.min(h, b)) return { ok: false, status: 'invalid_geometry', module: 'steel_weight', message: '2 * wall thickness must be less than smaller RHS dimension.' };
    areaMm2 = 2 * t * (h + b - 2 * t);
    formula = 'Area = 2 * t * (H + B - 2*t); Weight (kg) = Area_mm2 * L_m * 0.00785';
    extraAssumptions.push('Theoretical sharp-corner RHS formula; actual IS 4923 weights are ~1–3% lower due to corner radii.');
  } else if (type === 'flat_bar') {
    const b = toPositiveNumber(widthMm);
    const t = toPositiveNumber(wallThicknessMm ?? heightMm);
    if (!b) missing.push('widthMm');
    if (!t) missing.push('wallThicknessMm');
    if (missing.length > 0) return missingInputsResult('steel_weight', missing, 'Please provide flat bar width (mm), thickness (mm), and length.');
    areaMm2 = b * t;
    formula = 'Area = Width_mm * Thickness_mm; Weight (kg) = Area_mm2 * L_m * 0.00785';
  } else if (type === 'solid_round') {
    const d = toPositiveNumber(outerDiameterMm ?? widthMm);
    if (!d) missing.push('outerDiameterMm');
    if (missing.length > 0) return missingInputsResult('steel_weight', missing, 'Please provide round bar diameter (mm) and length.');
    areaMm2 = (Math.PI * d * d) / 4;
    formula = 'Area = pi * D^2 / 4; Weight (kg) = Area_mm2 * L_m * 0.00785';
  } else {
    return missingInputsResult('steel_weight', ['valid sectionType: shs, rhs, chs, flat_bar, solid_round'], `Unsupported sectionType "${sectionType}".`);
  }

  const weightPerMeterKg = (areaMm2 / 1_000_000) * density;
  const singlePieceWeightKg = weightPerMeterKg * lenM;
  const totalWeightKg = singlePieceWeightKg * qty;

  return {
    ok: true,
    status: 'calculated',
    module: 'steel_weight',
    sectionType: type,
    formula,
    results: {
      crossSectionAreaMm2: round(areaMm2, 2),
      weightPerMeterKg: round(weightPerMeterKg, 3),
      singlePieceWeightKg: round(singlePieceWeightKg, 2),
      totalWeightKg: round(totalWeightKg, 2),
      totalWeightTonnes: round(totalWeightKg / 1000, 4)
    },
    assumptions: extraAssumptions,
    safetyNotice: ENGINEERING_SAFETY_NOTICE
  };
}

// 4. MS Plate Weight Calculation
function calculateMsPlateWeight(params = {}) {
  const {
    lengthM,
    lengthMm,
    lengthFt,
    widthM,
    widthMm,
    widthFt,
    thicknessMm,
    quantity = 1,
    densityKgM3 = STEEL_DENSITY_KG_M3
  } = params;

  const lM =
    toPositiveNumber(lengthM) ??
    (toPositiveNumber(lengthMm) ? toPositiveNumber(lengthMm) / 1000 : null) ??
    (toPositiveNumber(lengthFt) ? toPositiveNumber(lengthFt) * 0.3048 : null);
  const wM =
    toPositiveNumber(widthM) ??
    (toPositiveNumber(widthMm) ? toPositiveNumber(widthMm) / 1000 : null) ??
    (toPositiveNumber(widthFt) ? toPositiveNumber(widthFt) * 0.3048 : null);
  const tMm = toPositiveNumber(thicknessMm);
  const qty = toPositiveNumber(quantity) || 1;
  const density = toPositiveNumber(densityKgM3) || STEEL_DENSITY_KG_M3;

  const missing = [];
  if (!lM) missing.push('length (m, mm, or ft)');
  if (!wM) missing.push('width (m, mm, or ft)');
  if (!tMm) missing.push('thicknessMm');
  if (missing.length > 0) {
    return missingInputsResult('ms_plate_weight', missing, 'Please provide plate length, width, and thickness (mm).');
  }

  const areaM2 = lM * wM;
  const singleWeightKg = areaM2 * (tMm / 1000) * density;
  const totalWeightKg = singleWeightKg * qty;

  return {
    ok: true,
    status: 'calculated',
    module: 'ms_plate_weight',
    inputs: {
      lengthM: round(lM, 4),
      widthM: round(wM, 4),
      thicknessMm: round(tMm, 2),
      quantity: qty
    },
    formula: 'Plate Weight (kg) = Length_m * Width_m * Thickness_mm * 7.85',
    results: {
      surfaceAreaPerPlateM2: round(areaM2, 4),
      singlePlateWeightKg: round(singleWeightKg, 2),
      totalWeightKg: round(totalWeightKg, 2),
      totalWeightTonnes: round(totalWeightKg / 1000, 4)
    },
    assumptions: [`Steel density = ${density} kg/m3 (7.85 kg/m2 per mm thickness).`],
    safetyNotice: ENGINEERING_SAFETY_NOTICE
  };
}

// 5. Tower Height & Elevation Calculation
function calculateTowerElevation(params = {}) {
  const {
    spanM,
    spanFt,
    launchGroundElevationM = 0,
    landingGroundElevationM = 0,
    targetSlopePercent,
    launchTowerHeightM,
    landingTowerHeightM,
    estimatedSagM = 0,
    minClearanceM = 2.5
  } = params;

  const sM = toPositiveNumber(spanM) ?? (toPositiveNumber(spanFt) ? toPositiveNumber(spanFt) * 0.3048 : null);
  const gLaunch = toNumber(launchGroundElevationM) ?? 0;
  const gLand = toNumber(landingGroundElevationM) ?? 0;
  const slopePct = toPositiveNumber(targetSlopePercent);
  const hLaunch = toNonNegativeNumber(launchTowerHeightM);
  const hLand = toNonNegativeNumber(landingTowerHeightM);

  const missing = [];
  if (!sM) missing.push('spanM or spanFt');
  if (slopePct === null && (hLaunch === null || hLand === null)) {
    missing.push('either targetSlopePercent + landingTowerHeightM, OR both launchTowerHeightM and landingTowerHeightM');
  }

  if (missing.length > 0) {
    return missingInputsResult(
      'tower_elevation',
      missing,
      'Please provide horizontal span and either (a) target slope % with landing height, or (b) both launch & landing tower heights + ground elevations.'
    );
  }

  let computedLaunchTowerH = hLaunch;
  let computedLandTowerH = hLand ?? 3.0;
  let dropM;
  let actualSlopePct;

  if (slopePct !== null && hLaunch === null) {
    dropM = (sM * slopePct) / 100;
    const launchAnchorAbsElev = gLand + computedLandTowerH + dropM;
    computedLaunchTowerH = launchAnchorAbsElev - gLaunch;
    actualSlopePct = slopePct;
  } else {
    const startAbs = gLaunch + computedLaunchTowerH;
    const endAbs = gLand + (computedLandTowerH ?? 0);
    dropM = startAbs - endAbs;
    actualSlopePct = (dropM / sM) * 100;
  }

  const midLineAbs = (gLaunch + computedLaunchTowerH + (gLand + computedLandTowerH)) / 2;
  const midCableAbsAfterSag = midLineAbs - (toNonNegativeNumber(estimatedSagM) || 0);
  const assumedMidGround = (gLaunch + gLand) / 2;
  const midClearanceEstimateM = midCableAbsAfterSag - assumedMidGround;

  return {
    ok: true,
    status: 'calculated',
    module: 'tower_elevation',
    formula: 'Required Elevation Drop = Span_m * (Target_Slope_% / 100); Launch Anchor RL = Landing Anchor RL + Drop',
    results: {
      spanM: round(sM, 2),
      launchGroundElevationM: round(gLaunch, 2),
      landingGroundElevationM: round(gLand, 2),
      launchTowerHeightM: round(computedLaunchTowerH, 2),
      launchTowerHeightFt: round(computedLaunchTowerH / 0.3048, 2),
      landingTowerHeightM: round(computedLandTowerH, 2),
      landingTowerHeightFt: round(computedLandTowerH / 0.3048, 2),
      netElevationDropM: round(dropM, 2),
      slopePercent: round(actualSlopePct, 2),
      estimatedMidSpanClearanceM: round(midClearanceEstimateM, 2),
      meetsMinClearanceCheck: midClearanceEstimateM >= (toPositiveNumber(minClearanceM) || 2.5)
    },
    assumptions: [
      'Mid-span ground elevation assumed linear between launch and landing ground points (actual valley/ridge survey required!).',
      `Estimated cable sag entered = ${toNonNegativeNumber(estimatedSagM) || 0} m; target min clearance check = ${toPositiveNumber(minClearanceM) || 2.5} m.`,
      hLand === null && slopePct !== null ? 'Landing anchor height defaulted to 3.0 m above landing ground because it was not specified.' : 'Used provided tower/anchor heights.'
    ],
    safetyNotice: ENGINEERING_SAFETY_NOTICE
  };
}

// 6. Zipline Slope & Gradient Calculation
function calculateZiplineSlope(params = {}) {
  const { horizontalSpanM, horizontalSpanFt, elevationDropM, elevationDropFt } = params;
  const spanM = toPositiveNumber(horizontalSpanM) ?? (toPositiveNumber(horizontalSpanFt) ? toPositiveNumber(horizontalSpanFt) * 0.3048 : null);
  const dropM = toNumber(elevationDropM) ?? (toNumber(elevationDropFt) !== null ? toNumber(elevationDropFt) * 0.3048 : null);

  const missing = [];
  if (!spanM) missing.push('horizontalSpanM or horizontalSpanFt');
  if (dropM === null) missing.push('elevationDropM or elevationDropFt');
  if (missing.length > 0) {
    return missingInputsResult('zipline_slope', missing, 'Please provide both horizontal span and elevation drop.');
  }

  const slopePercent = (dropM / spanM) * 100;
  const angleDeg = (Math.atan2(dropM, spanM) * 180) / Math.PI;
  const chordLengthM = Math.sqrt(spanM * spanM + dropM * dropM);
  const ratioDenominator = dropM !== 0 ? Math.abs(spanM / dropM) : null;

  let referenceGuidance = 'Gradient within common commercial recreational range (~3% to 8% reference, subject to braking & wind verification).';
  if (slopePercent <= 0) referenceGuidance = 'Zero or negative slope: rider will not reach landing without powered retrieval or reverse profile.';
  else if (slopePercent < 2.5) referenceGuidance = 'Very shallow gradient (<2.5%): risk of stalling mid-line under headwind or light rider weights.';
  else if (slopePercent > 8 && slopePercent <= 12) referenceGuidance = 'Steep gradient (8–12%): high arrival speed; requires engineered progressive braking (zip stopper / magnetic / spring bank).';
  else if (slopePercent > 12) referenceGuidance = 'Very steep gradient (>12%): extreme impact energy; mandatory specialized engineering & deceleration system.';

  return {
    ok: true,
    status: 'calculated',
    module: 'zipline_slope',
    formula: 'Slope (%) = (Drop / Span) * 100; Angle = atan(Drop / Span); Chord Length = sqrt(Span^2 + Drop^2)',
    results: {
      horizontalSpanM: round(spanM, 2),
      elevationDropM: round(dropM, 2),
      slopePercent: round(slopePercent, 2),
      angleDegrees: round(angleDeg, 2),
      slopeRatio: ratioDenominator ? `1 : ${round(ratioDenominator, 1)}` : 'Flat (1 : inf)',
      chordCableLengthM: round(chordLengthM, 2),
      chordCableLengthFt: round(chordLengthM / 0.3048, 2)
    },
    referenceGuidance,
    assumptions: ['Calculated from straight-line chord between takeoff and landing anchor elevations; does not include cable sag, catenary length allowance, or wind drag.'],
    safetyNotice: ENGINEERING_SAFETY_NOTICE
  };
}

// 7. Cable Sag & Tension Calculation
function calculateCableSagAndTension(params = {}) {
  const {
    spanM,
    spanFt,
    pointLoadKg,
    cableUnitWeightKgPerM = 0,
    sagM,
    horizontalTensionKN
  } = params;

  const L = toPositiveNumber(spanM) ?? (toPositiveNumber(spanFt) ? toPositiveNumber(spanFt) * 0.3048 : null);
  const massKg = toPositiveNumber(pointLoadKg);
  const wKgM = toNonNegativeNumber(cableUnitWeightKgPerM) ?? 0;
  const s = toPositiveNumber(sagM);
  const H_kN = toPositiveNumber(horizontalTensionKN);

  const missing = [];
  if (!L) missing.push('spanM or spanFt');
  if (!massKg) missing.push('pointLoadKg (rider + trolley + hardware mass in kg)');
  if (!s && !H_kN) missing.push('either sagM (mid-span sag in m) OR horizontalTensionKN');

  if (missing.length > 0) {
    return missingInputsResult(
      'cable_sag_tension',
      missing,
      'Please provide span, moving point load (kg), and either target mid-span sag (m) or horizontal tension (kN).'
    );
  }

  const P_N = massKg * GRAVITY_M_S2;
  const w_N_m = wKgM * GRAVITY_M_S2;

  let calcSagM = s;
  let calcH_N = H_kN ? H_kN * 1000 : null;

  if (calcSagM && !calcH_N) {
    calcH_N = (P_N * L) / (4 * calcSagM) + (w_N_m * L * L) / (8 * calcSagM);
  } else if (calcH_N && !calcSagM) {
    calcSagM = (P_N * L) / (4 * calcH_N) + (w_N_m * L * L) / (8 * calcH_N);
  }

  const V_N = P_N / 2 + (w_N_m * L) / 2;
  const T_N = Math.sqrt(calcH_N * calcH_N + V_N * V_N);
  const T_kN = T_N / 1000;

  return {
    ok: true,
    status: 'calculated',
    module: 'cable_sag_tension',
    formula: 'Parabolic approximation: H = (P*L)/(4*s) + (w*L^2)/(8*s); Resultant T = sqrt(H^2 + V^2)',
    results: {
      spanM: round(L, 2),
      pointLoadKN: round(P_N / 1000, 3),
      midSpanSagM: round(calcSagM, 3),
      sagToSpanPercent: round((calcSagM / L) * 100, 2),
      horizontalTensionKN: round(calcH_N / 1000, 2),
      verticalReactionKN: round(V_N / 1000, 2),
      resultantEndTensionKN: round(T_kN, 2),
      minCableMblAt5xSF_kN: round(T_kN * 5, 2),
      minCableMblAt6xSF_kN: round(T_kN * 6, 2)
    },
    assumptions: [
      'Uses static parabolic shallow-sag approximation at mid-span.',
      `Cable self-weight input = ${wKgM} kg/m${wKgM === 0 ? ' (neglected because not supplied)' : ''}.`,
      'Does NOT include dynamic braking shock, thermal contraction in winter, pre-tension variation, or tower deflection.'
    ],
    safetyNotice: ENGINEERING_SAFETY_NOTICE
  };
}

// 8. Wind & Dynamic Loads Calculation
function calculateWindAndDynamicLoad(params = {}) {
  const {
    windSpeedMs,
    windSpeedKmh,
    projectedAreaM2,
    dragCoefficient = 1.3,
    staticMassKg,
    dynamicFactor,
    pendulumReleaseAngleDeg
  } = params;

  const vMs = toPositiveNumber(windSpeedMs) ?? (toPositiveNumber(windSpeedKmh) ? toPositiveNumber(windSpeedKmh) / 3.6 : null);
  const area = toPositiveNumber(projectedAreaM2);
  const cd = toPositiveNumber(dragCoefficient) || 1.3;
  const mass = toPositiveNumber(staticMassKg);
  const daf = toPositiveNumber(dynamicFactor);
  const thetaDeg = toPositiveNumber(pendulumReleaseAngleDeg);

  if (!vMs && !mass) {
    return missingInputsResult(
      'wind_dynamic_load',
      ['windSpeed (m/s or km/h) + projectedAreaM2, OR staticMassKg + dynamicFactor/pendulumReleaseAngleDeg'],
      'Please provide site wind speed and projected structural area for wind load, and/or suspended mass with dynamic factor or release angle for dynamic load.'
    );
  }

  const results = {};
  const assumptions = [];
  const formulas = [];

  if (vMs) {
    if (!area) {
      return missingInputsResult(
        'wind_dynamic_load',
        ['projectedAreaM2'],
        'Please provide the projected wind-exposed area (m2) to compute wind force.'
      );
    }
    const windPressurePa = 0.6 * vMs * vMs;
    const windForceN = windPressurePa * area * cd;
    results.windSpeedMs = round(vMs, 2);
    results.windSpeedKmh = round(vMs * 3.6, 1);
    results.basicWindPressureKPa = round(windPressurePa / 1000, 3);
    results.windForceKN = round(windForceN / 1000, 3);
    formulas.push('q_z = 0.6 * V_z^2 (N/m2, IS 875-3 form); F_wind = q_z * Area * C_d');
    assumptions.push(`Assumed drag/force coefficient C_d = ${cd} (depends on open lattice vs solid climbing wall panel geometry).`);
  }

  if (mass) {
    const staticWeightKN = (mass * GRAVITY_M_S2) / 1000;
    results.staticLoadKN = round(staticWeightKN, 3);
    if (thetaDeg !== null) {
      const thetaRad = (thetaDeg * Math.PI) / 180;
      const gMultiplier = 3 - 2 * Math.cos(thetaRad);
      const peakPendulumKN = staticWeightKN * gMultiplier;
      results.pendulumReleaseAngleDeg = round(thetaDeg, 1);
      results.pendulumDynamicMultiplierG = round(gMultiplier, 2);
      results.peakPendulumBottomLoadKN = round(peakPendulumKN, 2);
      formulas.push('Pendulum bottom tension T_max = m * g * (3 - 2 * cos(theta_0))');
      assumptions.push('Ideal rigid-arc pendulum model ignoring aerodynamic drag and rope elasticity.');
    }
    if (daf !== null) {
      results.dynamicImpactFactor = round(daf, 2);
      results.factoredDynamicLoadKN = round(staticWeightKN * daf, 2);
      formulas.push('F_dynamic = Static_Weight * Dynamic_Amplification_Factor');
    }
  }

  return {
    ok: true,
    status: 'calculated',
    module: 'wind_dynamic_load',
    formula: formulas.join(' | '),
    results,
    assumptions,
    safetyNotice: ENGINEERING_SAFETY_NOTICE
  };
}

// 9. Winch & Motor Calculations
function calculateWinchAndMotor(params = {}) {
  const {
    loadKg,
    liftingSpeedMMin,
    liftingSpeedMs,
    drumDiameterMm,
    efficiency = 0.75,
    startSafetyFactor = 1.25
  } = params;

  const massKg = toPositiveNumber(loadKg);
  const vMs = toPositiveNumber(liftingSpeedMs) ?? (toPositiveNumber(liftingSpeedMMin) ? toPositiveNumber(liftingSpeedMMin) / 60 : null);
  const eff = toPositiveNumber(efficiency) || 0.75;
  const sf = toPositiveNumber(startSafetyFactor) || 1.25;
  const drumMm = toPositiveNumber(drumDiameterMm);

  const missing = [];
  if (!massKg) missing.push('loadKg (total lifted mass in kg)');
  if (!vMs) missing.push('liftingSpeedMMin or liftingSpeedMs');
  if (missing.length > 0) {
    return missingInputsResult(
      'winch_motor',
      missing,
      'Please provide lifted load (kg) and lifting line speed (m/min or m/s) to calculate winch motor power.'
    );
  }

  if (eff > 1) {
    return { ok: false, status: 'invalid_parameter', module: 'winch_motor', message: 'Efficiency must be <= 1.0 (e.g., 0.75 for 75%).' };
  }

  const forceN = massKg * GRAVITY_M_S2;
  const mechPowerW = forceN * vMs;
  const motorPowerW = mechPowerW / eff;
  const recommendedPowerW = motorPowerW * sf;

  const results = {
    loadKN: round(forceN / 1000, 3),
    liftingSpeedMs: round(vMs, 3),
    liftingSpeedMMin: round(vMs * 60, 2),
    mechanicalPowerKW: round(mechPowerW / 1000, 3),
    requiredMotorPowerKW: round(motorPowerW / 1000, 3),
    requiredMotorPowerHP: round(motorPowerW / WATTS_PER_HP, 2),
    recommendedMotorWithMarginKW: round(recommendedPowerW / 1000, 3),
    recommendedMotorWithMarginHP: round(recommendedPowerW / WATTS_PER_HP, 2)
  };

  if (drumMm) {
    const drumRadiusM = drumMm / 2000;
    const drumCircumferenceM = Math.PI * (drumMm / 1000);
    results.drumTorqueNm = round(forceN * drumRadiusM, 2);
    results.drumRpm = round((vMs * 60) / drumCircumferenceM, 2);
  }

  return {
    ok: true,
    status: 'calculated',
    module: 'winch_motor',
    formula: 'P_motor = (m * g * v) / efficiency; Torque = m * g * (Drum_Dia / 2)',
    results,
    assumptions: [
      `Combined gearbox + sheave + bearing efficiency assumed = ${round(eff * 100, 0)}%.`,
      `Start-up / acceleration margin factor assumed = ${sf}x.`,
      'Select next higher standard industrial 3-phase brake motor frame with fail-safe electromagnetic brake & thermal protection.'
    ],
    safetyNotice: ENGINEERING_SAFETY_NOTICE
  };
}

// 10. Concrete Volume Calculation
function calculateConcreteVolume(params = {}) {
  const {
    shape = 'rectangular_footing',
    lengthM,
    widthM,
    depthM,
    diameterM,
    quantity = 1,
    mixRatio = 'M20 (1:1.5:3)'
  } = params;

  const s = String(shape).toLowerCase().trim();
  const qty = toPositiveNumber(quantity) || 1;
  const missing = [];
  let singleVolM3 = null;
  let formula = '';

  if (s === 'cylindrical_pile' || s === 'cylinder') {
    const d = toPositiveNumber(diameterM);
    const h = toPositiveNumber(depthM ?? lengthM);
    if (!d) missing.push('diameterM');
    if (!h) missing.push('depthM');
    if (missing.length > 0) return missingInputsResult('concrete_volume', missing, 'Please provide cylindrical pile diameter (m) and depth (m).');
    singleVolM3 = (Math.PI * d * d * h) / 4;
    formula = 'Volume = pi * (D^2 / 4) * Depth';
  } else {
    const l = toPositiveNumber(lengthM);
    const w = toPositiveNumber(widthM);
    const d = toPositiveNumber(depthM);
    if (!l) missing.push('lengthM');
    if (!w) missing.push('widthM');
    if (!d) missing.push('depthM');
    if (missing.length > 0) return missingInputsResult('concrete_volume', missing, 'Please provide footing length (m), width (m), and depth (m).');
    singleVolM3 = l * w * d;
    formula = 'Volume = Length_m * Width_m * Depth_m';
  }

  const totalWetM3 = singleVolM3 * qty;
  const dryVolM3 = totalWetM3 * 1.54;

  // Approximate M20 (1 : 1.5 : 3 = 5.5 parts) reference quantities
  const parts = String(mixRatio).toUpperCase().includes('M25') ? 4.0 : 5.5;
  const cementVolM3 = dryVolM3 / parts;
  const cementBags50Kg = cementVolM3 / 0.0347; // 1 bag 50kg ~ 0.0347 m3

  return {
    ok: true,
    status: 'calculated',
    module: 'concrete_volume',
    formula,
    results: {
      quantity: qty,
      singleFootingWetM3: round(singleVolM3, 3),
      totalWetVolumeM3: round(totalWetM3, 3),
      totalWetVolumeCubicFeet: round(totalWetM3 * 35.3147, 1),
      dryVolumeFactor154M3: round(dryVolM3, 3),
      approxCementBags50Kg: Math.ceil(cementBags50Kg)
    },
    assumptions: [
      `Approximate cement bag estimate assumes nominal ${parts === 4.0 ? 'M25 (1:1:2)' : 'M20 (1:1.5:3)'} volumetric ratio with 1.54 dry-to-wet factor; ready-mix concrete (RMC) design mix per IS 456 is recommended for structural foundations.`,
      'Soil Bearing Capacity (SBC), rebar cage tonnage, groundwater, and frost/scour depth are NOT included—obtain a licensed civil/structural foundation design.'
    ],
    safetyNotice: ENGINEERING_SAFETY_NOTICE
  };
}

// 11. Material Quantity & BOQ Estimation
function estimateMaterialBoq(params = {}) {
  const { items = [], wastagePercent = 0 } = params;
  if (!Array.isArray(items) || items.length === 0) {
    return missingInputsResult(
      'boq_estimate',
      ['items (array of steel/concrete/cable line items with exact dimensions & quantities)'],
      'Please provide the list of structural items (with section dimensions, thickness, length, and quantities) to generate a BOQ quantity estimate.'
    );
  }

  let totalSteelKg = 0;
  let totalConcreteM3 = 0;
  let totalWireRopeM = 0;
  const processedItems = [];
  const incompleteItems = [];

  items.forEach((item, idx) => {
    const kind = String(item && item.type ? item.type : '').toLowerCase().trim();
    if (kind === 'pipe' || kind === 'chs') {
      const res = calculatePipeWeight(item);
      if (!res.ok) incompleteItems.push({ index: idx, type: kind, missing: res.missingInputs || [res.message] });
      else {
        totalSteelKg += res.results.totalWeightKg;
        processedItems.push({ index: idx, type: kind, label: item.label || 'MS Pipe', weightKg: res.results.totalWeightKg });
      }
    } else if (kind === 'shs' || kind === 'rhs' || kind === 'flat_bar' || kind === 'solid_round') {
      const res = calculateSteelWeight({ ...item, sectionType: kind });
      if (!res.ok) incompleteItems.push({ index: idx, type: kind, missing: res.missingInputs || [res.message] });
      else {
        totalSteelKg += res.results.totalWeightKg;
        processedItems.push({ index: idx, type: kind, label: item.label || kind.toUpperCase(), weightKg: res.results.totalWeightKg });
      }
    } else if (kind === 'plate' || kind === 'ms_plate') {
      const res = calculateMsPlateWeight(item);
      if (!res.ok) incompleteItems.push({ index: idx, type: kind, missing: res.missingInputs || [res.message] });
      else {
        totalSteelKg += res.results.totalWeightKg;
        processedItems.push({ index: idx, type: 'ms_plate', label: item.label || 'MS Plate', weightKg: res.results.totalWeightKg });
      }
    } else if (kind === 'concrete') {
      const res = calculateConcreteVolume(item);
      if (!res.ok) incompleteItems.push({ index: idx, type: kind, missing: res.missingInputs || [res.message] });
      else {
        totalConcreteM3 += res.results.totalWetVolumeM3;
        processedItems.push({ index: idx, type: 'concrete', label: item.label || 'Concrete Footing', volumeM3: res.results.totalWetVolumeM3 });
      }
    } else if (kind === 'wire_rope' || kind === 'cable') {
      const lenM = toPositiveNumber(item.lengthM) ?? (toPositiveNumber(item.lengthFt) ? toPositiveNumber(item.lengthFt) * 0.3048 : null);
      const qty = toPositiveNumber(item.quantity) || 1;
      if (!lenM) incompleteItems.push({ index: idx, type: kind, missing: ['lengthM or lengthFt'] });
      else {
        const totL = lenM * qty;
        totalWireRopeM += totL;
        processedItems.push({ index: idx, type: 'wire_rope', label: item.label || 'Wire Rope', lengthM: round(totL, 2) });
      }
    } else {
      incompleteItems.push({ index: idx, type: kind || 'unknown', missing: ['Supported type: pipe, shs, rhs, plate, concrete, wire_rope'] });
    }
  });

  if (incompleteItems.length > 0 && processedItems.length === 0) {
    return missingInputsResult(
      'boq_estimate',
      incompleteItems.map((i) => `Item ${i.index + 1} (${i.type}): ${(i.missing || []).join(', ')}`),
      'BOQ items are missing required dimensions or quantities.'
    );
  }

  const wPct = toNonNegativeNumber(wastagePercent) || 0;
  const steelWithWastageKg = totalSteelKg * (1 + wPct / 100);

  return {
    ok: true,
    status: incompleteItems.length > 0 ? 'partial_calculated' : 'calculated',
    module: 'boq_estimate',
    processedItems,
    incompleteItems,
    totals: {
      netSteelWeightKg: round(totalSteelKg, 2),
      netSteelWeightTonnes: round(totalSteelKg / 1000, 4),
      wastagePercentApplied: wPct,
      grossSteelWeightKg: round(steelWithWastageKg, 2),
      grossSteelWeightTonnes: round(steelWithWastageKg / 1000, 4),
      totalConcreteWetM3: round(totalConcreteM3, 3),
      totalWireRopeM: round(totalWireRopeM, 2)
    },
    assumptions: [
      `Wastage/cutting allowance applied = ${wPct}% (user-specified or 0%).`,
      'Excludes weld metal, bolts/fasteners, and surface coating mass unless added as explicit items.'
    ],
    safetyNotice: ENGINEERING_SAFETY_NOTICE
  };
}

function runEngineeringCalculation(calculationType, params = {}) {
  const op = String(calculationType || '').toLowerCase().trim();
  switch (op) {
    case 'unit_convert':
      return convertUnits(params);
    case 'pipe_weight':
      return calculatePipeWeight(params);
    case 'steel_weight':
      return calculateSteelWeight(params);
    case 'ms_plate_weight':
      return calculateMsPlateWeight(params);
    case 'tower_elevation':
      return calculateTowerElevation(params);
    case 'zipline_slope':
      return calculateZiplineSlope(params);
    case 'cable_sag_tension':
      return calculateCableSagAndTension(params);
    case 'wind_dynamic_load':
      return calculateWindAndDynamicLoad(params);
    case 'winch_motor':
      return calculateWinchAndMotor(params);
    case 'concrete_volume':
      return calculateConcreteVolume(params);
    case 'boq_estimate':
      return estimateMaterialBoq(params);
    default:
      return {
        ok: false,
        status: 'unknown_calculation',
        message: `Unknown calculationType "${calculationType}". Supported: unit_convert, pipe_weight, steel_weight, ms_plate_weight, tower_elevation, zipline_slope, cable_sag_tension, wind_dynamic_load, winch_motor, concrete_volume, boq_estimate.`
      };
  }
}

module.exports = {
  STEEL_DENSITY_KG_M3,
  GRAVITY_M_S2,
  ENGINEERING_SAFETY_NOTICE,
  convertUnits,
  calculatePipeWeight,
  calculateSteelWeight,
  calculateMsPlateWeight,
  calculateTowerElevation,
  calculateZiplineSlope,
  calculateCableSagAndTension,
  calculateWindAndDynamicLoad,
  calculateWinchAndMotor,
  calculateConcreteVolume,
  estimateMaterialBoq,
  runEngineeringCalculation,
  resolveMsPipeByNominal
};
