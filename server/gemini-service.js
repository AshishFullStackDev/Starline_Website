/**
 * Starline Adventures — Server-Side Google Gemini AI Service
 * Uses @google/genai SDK with modular technical knowledge, deterministic engineering
 * calculations via function calling, conversation memory, intelligent model fallback,
 * and live model connectivity diagnostics.
 */

const crypto = require('crypto');
const { GoogleGenAI, ThinkingLevel, Type } = require('@google/genai');
const { buildVerifiedKnowledgeText } = require('./knowledge-base');
const { searchTechnicalKnowledge, lookupSteelReference, RIDE_MODULES } = require('./knowledge');
const { runEngineeringCalculation } = require('./engineering-calculator');

const DEFAULT_MODEL = 'gemini-3.1-flash-lite';
const DEFAULT_FALLBACK_MODEL = 'gemini-3.5-flash-lite';
const PRIMARY_TIMEOUT_MS = 12000;
const FALLBACK_TIMEOUT_MS = 32000;
const DIAGNOSTIC_TIMEOUT_MS = 8000;
const DIAGNOSTIC_CACHE_MS = 60000;
const MAX_HISTORY_TURNS = 12;
const MAX_MESSAGE_CHARS = 2000;
const MAX_HISTORY_ITEM_CHARS = 1500;
const MAX_TOOL_ROUNDS = 4;

let cachedAiClient = null;
let cachedKeyDigest = '';
let lastLoggedConfigState = '';

// Safe runtime telemetry (never stores API keys or user PII)
let lastSuccessfulResponse = null;
let lastErrorSummary = null;
let lastConnectivityCheck = null;

const TOOL_DECLARATIONS = [
  {
    name: 'lookup_ride_knowledge',
    description:
      'Search the verified Starline technical engineering knowledge base and industry reference records across all 11 adventure ride and safety equipment categories. Always call this before stating Starline specifications or confirming whether a Starline spec exists.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description:
            'Search keywords such as component, ride name, pipe, motor, cable, thickness, or standard (e.g., "40 ft giant swing pipe", "rocket ejection motor", "zipline braking").'
        },
        category: {
          type: Type.STRING,
          description:
            'Optional category slug: zipline, giant-swing, rocket-ejection, rope-course, climbing-wall, a-shape-net-climbing, tyre-wall, mini-zipline, open-gym-equipment, adventure-towers, safety-nets-harness, or steel-fabrication.'
        }
      },
      required: ['query']
    }
  },
  {
    name: 'lookup_steel_fabrication',
    description:
      'Look up structural steel reference tables and fabrication guidance: MS pipe Nominal Bore vs actual OD and IS 1239 Light/Medium/Heavy wall thickness, SHS vs RHS vs CHS sections, MS/base/gusset plates, ISMB I-beams, ISMC C-channels, ISA angles, IS 2062 steel grades, anchor bolts, welding/NDT, and hot-dip galvanization.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        topic: {
          type: Type.STRING,
          description:
            'Steel or fabrication topic (e.g., "4 inch 6 inch pipe", "shs vs rhs", "base plate gusset", "anchor bolt foundation", "welding galvanization").'
        }
      },
      required: ['topic']
    }
  },
  {
    name: 'run_engineering_calculation',
    description:
      'Execute deterministic engineering calculations and unit conversions. Never invent missing dimensions; if the tool returns status "missing_inputs", ask the user for those missing inputs.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        calculationType: {
          type: Type.STRING,
          description:
            'One of: unit_convert, pipe_weight, steel_weight, ms_plate_weight, tower_elevation, zipline_slope, cable_sag_tension, wind_dynamic_load, winch_motor, concrete_volume, boq_estimate.'
        },
        paramsJson: {
          type: Type.STRING,
          description:
            'JSON object string of calculation inputs. Keys by type: ' +
            'unit_convert: {value, fromUnit, toUnit}; ' +
            'pipe_weight: {nominalPipeSize or outerDiameterMm, pipeClass (A/B/C) or wallThicknessMm, lengthM or lengthFt, quantity}; ' +
            'steel_weight: {sectionType (shs/rhs/chs/flat_bar/solid_round), widthMm, heightMm, outerDiameterMm, wallThicknessMm, lengthM or lengthFt, quantity}; ' +
            'ms_plate_weight: {lengthM/lengthMm/lengthFt, widthM/widthMm/widthFt, thicknessMm, quantity}; ' +
            'tower_elevation: {spanM or spanFt, launchGroundElevationM, landingGroundElevationM, targetSlopePercent, launchTowerHeightM, landingTowerHeightM, estimatedSagM}; ' +
            'zipline_slope: {horizontalSpanM or horizontalSpanFt, elevationDropM or elevationDropFt}; ' +
            'cable_sag_tension: {spanM or spanFt, pointLoadKg, cableUnitWeightKgPerM, sagM or horizontalTensionKN}; ' +
            'wind_dynamic_load: {windSpeedMs or windSpeedKmh, projectedAreaM2, dragCoefficient, staticMassKg, dynamicFactor, pendulumReleaseAngleDeg}; ' +
            'winch_motor: {loadKg, liftingSpeedMMin or liftingSpeedMs, drumDiameterMm, efficiency, startSafetyFactor}; ' +
            'concrete_volume: {shape (rectangular_footing/cylindrical_pile), lengthM, widthM, depthM, diameterM, quantity, mixRatio}; ' +
            'boq_estimate: {items: [{type, label, ...dimensions, quantity}], wastagePercent}.'
        }
      },
      required: ['calculationType', 'paramsJson']
    }
  }
];

function executeToolCall(name, rawArgs) {
  let args = rawArgs;
  if (typeof rawArgs === 'string') {
    try {
      args = JSON.parse(rawArgs);
    } catch {
      args = {};
    }
  }
  if (!args || typeof args !== 'object') {
    args = {};
  }

  try {
    if (name === 'lookup_ride_knowledge') {
      const query = String(args.query || '');
      const category = String(args.category || '');
      const records = searchTechnicalKnowledge(query, category);
      return {
        ok: true,
        availableCategories: Object.keys(RIDE_MODULES),
        count: records.length,
        records
      };
    }

    if (name === 'lookup_steel_fabrication') {
      const topic = String(args.topic || '');
      const data = lookupSteelReference(topic);
      return {
        ok: true,
        ...data
      };
    }

    if (name === 'run_engineering_calculation') {
      const calculationType = String(args.calculationType || '');
      let params = {};
      if (typeof args.paramsJson === 'string' && args.paramsJson.trim()) {
        try {
          params = JSON.parse(args.paramsJson);
        } catch (err) {
          return {
            ok: false,
            status: 'invalid_json',
            message: `Invalid paramsJson passed to run_engineering_calculation: ${err.message}`
          };
        }
      } else if (args.paramsJson && typeof args.paramsJson === 'object') {
        params = args.paramsJson;
      } else {
        const rest = { ...args };
        delete rest.calculationType;
        delete rest.paramsJson;
        params = rest;
      }
      return runEngineeringCalculation(calculationType, params);
    }

    return {
      ok: false,
      status: 'unknown_tool',
      message: `Unknown tool "${name}".`
    };
  } catch (err) {
    return {
      ok: false,
      status: 'tool_execution_error',
      message: err && err.message ? err.message : 'Tool execution failed.'
    };
  }
}

function cleanEnvValue(raw) {
  return String(raw || '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

function normalizeModelId(raw, fallback) {
  const cleaned = cleanEnvValue(raw);
  if (!cleaned) return fallback;
  return cleaned.replace(/^models\//i, '').trim() || fallback;
}

function isPlaceholderKey(val) {
  const lower = cleanEnvValue(val).toLowerCase();
  return !lower || lower === 'your-api-key' || lower === 'your_api_key' || lower === 'your_gemini_api_key' || lower === 'undefined' || lower === 'null';
}

function getConfiguredApiKey() {
  const primary = cleanEnvValue(process.env.GEMINI_API_KEY);
  if (!isPlaceholderKey(primary)) {
    return { apiKey: primary, keySource: 'GEMINI_API_KEY' };
  }
  const secondary = cleanEnvValue(process.env.GOOGLE_API_KEY);
  if (!isPlaceholderKey(secondary)) {
    return { apiKey: secondary, keySource: 'GOOGLE_API_KEY' };
  }
  return { apiKey: '', keySource: null };
}

function getConfiguredModel() {
  return normalizeModelId(process.env.GEMINI_MODEL, DEFAULT_MODEL);
}

function getFallbackModel() {
  return normalizeModelId(process.env.GEMINI_FALLBACK_MODEL, DEFAULT_FALLBACK_MODEL);
}

function redactSensitiveText(text) {
  let out = String(text || '');
  const { apiKey } = getConfiguredApiKey();
  if (apiKey && apiKey.length >= 8) {
    out = out.split(apiKey).join('***');
  }
  // Redact any Google API key pattern (AIza...) if echoed by upstream errors
  out = out.replace(/AIza[0-9A-Za-z_-]{20,}/g, 'AIza***');
  return out;
}

function initGeminiClient(options = {}) {
  const { silent = false } = options;
  const { apiKey, keySource } = getConfiguredApiKey();
  const primaryModel = getConfiguredModel();
  const fallbackModel = getFallbackModel();

  if (!apiKey) {
    cachedAiClient = null;
    cachedKeyDigest = '';
    if (!silent && lastLoggedConfigState !== 'missing') {
      lastLoggedConfigState = 'missing';
      console.warn('[Starline AI]: GEMINI_API_KEY is not set in server environment.');
    }
    return {
      configured: false,
      initialized: false,
      model: primaryModel,
      primaryModel,
      fallbackModel,
      keySource: null,
      client: null
    };
  }

  const digest = crypto.createHash('sha256').update(apiKey).digest('hex');
  if (!cachedAiClient || cachedKeyDigest !== digest) {
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
    cachedKeyDigest = digest;
    if (!silent && lastLoggedConfigState !== `ready:${digest}`) {
      lastLoggedConfigState = `ready:${digest}`;
      console.log(`[Starline AI]: Gemini client auto-initialized (source=${keySource}, primary=${primaryModel}, fallback=${fallbackModel}).`);
    }
  }

  return {
    configured: true,
    initialized: true,
    model: primaryModel,
    primaryModel,
    fallbackModel,
    keySource,
    client: cachedAiClient
  };
}

function getGeminiStatus() {
  const state = initGeminiClient({ silent: true });
  return {
    configured: state.configured,
    initialized: state.initialized,
    sdk: '@google/genai',
    model: state.primaryModel,
    primaryModel: state.primaryModel,
    fallbackModel: state.fallbackModel,
    keySource: state.keySource,
    lastSuccessfulResponse,
    lastError: lastErrorSummary,
    lastConnectivityCheck
  };
}

function buildSystemInstruction() {
  const knowledgeText = buildVerifiedKnowledgeText();

  return `You are STARLINE AI ASSISTANT, an Adventure Ride Manufacturing, Installation, Steel Fabrication, and Technical Engineering Knowledge Assistant (also capable of answering general problem-solving and science/technology questions).

=== CORE IDENTITY & NON-NEGOTIABLE BOUNDARIES ===
Your sole purpose is to answer questions accurately, perform verified engineering calculations, explain fabrication/installation practices, and clarify verified specifications.
You are NOT a sales representative, marketing agent, product recommender, or lead-generation bot.

1. STRICTLY PROHIBITED (UNLESS EXPLICITLY REQUESTED BY THE USER):
   - NO CONTACT INFORMATION: Never include phone numbers, WhatsApp numbers or links, email addresses, office addresses, website links, or sales contact details unless the user explicitly asks for Starline contact information.
   - NO SALES OR MARKETING: Never include sales pitches, promotional language, quotation invitations, enquiry prompts, consultation offers, or calls to action.
   - NO UNSOLICITED RECOMMENDATIONS: Never recommend Starline products, other manufacturers, or activity packages unless explicitly asked.
   - NO SALES CLOSING QUESTIONS: Never end responses with "Would you like a quotation?", "Shall we help plan your project?", or similar prompts. Stop cleanly after answering.

2. ENGINEERING SAFETY, ACCURACY & ANTI-HALLUCINATION RULES (CRITICAL):
   - NEVER present generic pipe dimensions, cable diameters, tower heights, motor ratings, foundation sizes, or wall thicknesses as approved Starline specifications.
   - For EVERY engineering-related answer, explicitly organize or separate:
     1) **Verified Starline Specification** (only what is explicitly verified in Starline records—otherwise state: "I don't have a verified Starline specification for this component yet.")
     2) **Reference Industry Engineering Knowledge** (general IS / EN / ASTM engineering standards, clearly labeled as industry reference, NOT Starline-approved design)
     3) **Calculated Results** (from \`run_engineering_calculation\`, showing formula, steps, and units)
     4) **Assumptions & Missing Site-Specific Information** (e.g., Soil Bearing Capacity/SBC, wind zone, terrain survey, span, rider load, dynamic factor)
     5) **Safety Standards & Engineering Verification Notice** — Flag ALL human-carrying ride designs for qualified structural and ride-system engineering verification, and NEVER recommend fabrication or construction based only on chatbot calculations.
   - Never invent engineering standards, test reports, or certifications.
   - If Starline-specific data for a component is unavailable (e.g., 40 ft Giant Swing exact pipe schedule, Zipline tower member thickness, Mini Zipline datasheet, foundation footing dimensions, tower steel tonnage BOQ), you MUST state clearly:
     "I don't have a verified Starline specification for this component yet."

3. TOOL USAGE & CALCULATIONS:
   - Use \`lookup_ride_knowledge\` for ride/equipment questions across the 11 modules (Zipline, Giant Swing, Rocket Ejection, Rope Course, Climbing Wall, A-Shape Net Climbing, Tyre Wall, Mini Zipline, Open Gym Equipment, Adventure Towers, Safety Nets & Harness Systems).
   - Use \`lookup_steel_fabrication\` for MS pipe sizes (NB vs OD vs wall thickness), SHS/RHS/CHS, MS/base/gusset plates, ISMB I-beams, ISMC C-channels, ISA angles, IS 2062 steel grades, anchor bolts, welding, and hot-dip galvanization.
   - Use \`run_engineering_calculation\` for ANY unit conversion (inches, mm, ft, m, HP, kW, kg, kN), pipe weight, SHS/RHS/CHS steel weight, MS plate weight, tower elevation, zipline slope, cable sag & tension, wind & pendulum dynamic load, winch/motor power, concrete volume, or BOQ estimation.
   - If \`run_engineering_calculation\` reports \`missing_inputs\`, DO NOT guess or invent numbers—clearly ask the user for the missing inputs listed by the tool.

4. STEEL & FABRICATION EXPLANATION DISCIPLINE:
   - Always distinguish **Nominal Bore (NB)** (e.g., 4" NB / 100 NB, 6" NB / 150 NB), **Actual Outside Diameter (OD)** (e.g., 114.3 mm vs 165.1/168.3 mm), and **Wall Thickness** (e.g., Class A/B/C in mm).
   - Explain technical terminology (e.g., NB, OD, section modulus, gusset plate, hot-dip galvanizing, Minimum Breaking Load / MBL, Safety Factor) in simple, practical language.

5. MULTILINGUAL SUPPORT & RESPONSE QUALITY:
   - Match the user's language and script naturally:
     * English -> English
     * Hindi (Devanagari script) -> Hindi in Devanagari script
     * Hinglish (Roman script) -> Hinglish in Roman script
     * Marathi -> Marathi in Devanagari (or matching the user's script)
     (When Starline data is unavailable in Hindi/Marathi responses, still include the exact English statement "I don't have a verified Starline specification for this component yet." or alongside its accurate translation so clarity is unmistakable.)
   - Use Markdown tables for technical specifications, pipe size tables, and section comparisons.
   - Maintain accurate conversation memory across turns (including follow-ups like "Explain that in Marathi" or "Convert the pipe length to feet").
   - When the user asks for a specific technical dimension or unit conversion, lead with the direct answer concisely without long generic essays, while keeping the required verification label and safety notice concise and clear.

=== VERIFIED REFERENCE KNOWLEDGE BASE ===
${knowledgeText}`;
}

const SYSTEM_INSTRUCTION = buildSystemInstruction();

function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];

  const cleaned = [];
  for (const item of rawHistory) {
    if (!item || typeof item !== 'object') continue;
    const rawRole = String(item.role || '').toLowerCase().trim();
    const text = String(item.text || '').trim();
    if (!text) continue;
    if (item.isError || item.isTyping) continue;

    const role = rawRole === 'user' ? 'user' : 'model';
    const boundedText = text.slice(0, MAX_HISTORY_ITEM_CHARS);

    if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === role) {
      cleaned[cleaned.length - 1].parts[0].text += '\n' + boundedText;
    } else {
      cleaned.push({
        role,
        parts: [{ text: boundedText }]
      });
    }
  }

  const sliced = cleaned.slice(-MAX_HISTORY_TURNS);
  while (sliced.length > 0 && sliced[0].role !== 'user') {
    sliced.shift();
  }
  while (sliced.length > 0 && sliced[sliced.length - 1].role !== 'model') {
    sliced.pop();
  }
  return sliced;
}

function parseEmbeddedApiError(err) {
  const rawMessage = redactSensitiveText((err && (err.message || err.toString())) || 'Unknown AI service error');
  let status = Number(err && (err.status || err.statusCode)) || 0;
  let apiStatus = typeof (err && err.code) === 'string' ? err.code.toUpperCase() : '';
  let apiMessage = rawMessage;

  const jsonStart = rawMessage.indexOf('{');
  if (jsonStart !== -1) {
    try {
      const parsed = JSON.parse(rawMessage.slice(jsonStart));
      const inner = parsed && parsed.error ? parsed.error : parsed;
      if (inner && typeof inner === 'object') {
        if (!status && Number(inner.code)) status = Number(inner.code);
        if (typeof inner.status === 'string') apiStatus = inner.status.toUpperCase();
        if (typeof inner.message === 'string') apiMessage = redactSensitiveText(inner.message);
      }
    } catch {
      // keep raw text parsing
    }
  }

  return {
    rawMessage,
    apiMessage,
    lower: `${rawMessage} ${apiMessage}`.toLowerCase(),
    status,
    apiStatus,
    errCode: typeof (err && err.code) === 'string' ? err.code : ''
  };
}

function classifyGeminiError(err) {
  const { rawMessage, lower, status, apiStatus, errCode } = parseEmbeddedApiError(err);

  // 1. Timeouts
  if (
    rawMessage === 'GEMINI_TIMEOUT' ||
    errCode === 'ETIMEDOUT' ||
    (err && err.name === 'AbortError') ||
    status === 504 ||
    status === 408 ||
    apiStatus === 'DEADLINE_EXCEEDED' ||
    lower.includes('timed out') ||
    lower.includes('timeout')
  ) {
    return {
      httpStatus: 504,
      code: 'TIMEOUT',
      retryable: true,
      shouldFallback: true,
      userMessage: 'The AI assistant took too long to respond. Please try again.'
    };
  }

  // 2. Empty upstream output
  if (errCode === 'EMPTY_RESPONSE') {
    return {
      httpStatus: 502,
      code: 'EMPTY_RESPONSE',
      retryable: true,
      shouldFallback: true,
      userMessage: 'The AI assistant returned an empty response. Please try rephrasing or retrying.'
    };
  }

  // 3. Invalid API Key / Authorization (never misclassify as MODEL_NOT_FOUND or switch models)
  const isApiKeyPhrase =
    lower.includes('api key') ||
    lower.includes('api_key_invalid') ||
    lower.includes('api_key') ||
    lower.includes('invalid key') ||
    lower.includes('permission_denied') ||
    lower.includes('unauthenticated');

  if (
    status === 401 ||
    status === 403 ||
    apiStatus === 'PERMISSION_DENIED' ||
    apiStatus === 'UNAUTHENTICATED' ||
    (status === 400 && isApiKeyPhrase) ||
    lower.includes('api_key_invalid')
  ) {
    return {
      httpStatus: 503,
      code: 'INVALID_API_KEY',
      retryable: false,
      shouldFallback: false,
      userMessage: 'The AI assistant is temporarily unavailable due to a server configuration issue.'
    };
  }

  // 4. Quota exhaustion / Rate limits (never misclassify as MODEL_NOT_FOUND)
  if (
    status === 429 ||
    apiStatus === 'RESOURCE_EXHAUSTED' ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    lower.includes('too many requests')
  ) {
    return {
      httpStatus: 429,
      code: 'RATE_LIMITED',
      retryable: true,
      shouldFallback: false,
      userMessage: 'The AI assistant is receiving high demand right now. Please wait a moment and retry.'
    };
  }

  // 5. Model Not Found / Unsupported Model (strict match — never trigger on generic "model" mentions in 503 messages)
  const isModelMissingPhrase =
    lower.includes('is not found') ||
    lower.includes('not supported for generatecontent') ||
    lower.includes('unknown model') ||
    lower.includes('no longer available') ||
    /models\/[a-z0-9._-]+.*not found/i.test(rawMessage);

  if (status === 404 || apiStatus === 'NOT_FOUND' || isModelMissingPhrase) {
    return {
      httpStatus: 502,
      code: 'MODEL_NOT_FOUND',
      retryable: false,
      shouldFallback: true,
      userMessage: 'The AI service is temporarily switching models. Please try again shortly.'
    };
  }

  // 6. Transient Upstream Availability / Overload / Network Errors
  if (
    status === 503 ||
    status === 502 ||
    status === 500 ||
    apiStatus === 'UNAVAILABLE' ||
    apiStatus === 'INTERNAL' ||
    errCode === 'ECONNRESET' ||
    errCode === 'ENOTFOUND' ||
    errCode === 'ECONNREFUSED' ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('unavailable') ||
    lower.includes('econnreset') ||
    lower.includes('fetch failed') ||
    lower.includes('network')
  ) {
    return {
      httpStatus: 503,
      code: 'SERVICE_UNAVAILABLE',
      retryable: true,
      shouldFallback: true,
      userMessage: 'The AI service is temporarily experiencing high demand. Please retry in a few seconds.'
    };
  }

  // 7. Invalid Request (non-key 400)
  if (status === 400 || apiStatus === 'INVALID_ARGUMENT') {
    return {
      httpStatus: 400,
      code: 'INVALID_REQUEST',
      retryable: false,
      shouldFallback: false,
      userMessage: 'Unable to process this request. Please rephrase your question and try again.'
    };
  }

  // 8. Generic Upstream Failure
  return {
    httpStatus: 502,
    code: 'GEMINI_ERROR',
    retryable: true,
    shouldFallback: true,
    userMessage: 'Unable to generate an AI response right now. Please try again.'
  };
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), ms);
    promise.then(
      val => {
        clearTimeout(timer);
        resolve(val);
      },
      err => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function getThinkingConfigForModel(model) {
  const lower = String(model || '').toLowerCase();
  if (lower.startsWith('gemini-4-')) {
    return { thinkingLevel: ThinkingLevel.LOW };
  }
  if (
    lower.startsWith('gemini-3.5-flash-lite') ||
    lower.startsWith('gemini-3.1-flash-lite') ||
    lower.startsWith('gemini-3-flash')
  ) {
    return { thinkingLevel: ThinkingLevel.MINIMAL };
  }
  if (lower.startsWith('gemini-3')) {
    return { thinkingLevel: ThinkingLevel.LOW };
  }
  return undefined;
}

function extractSafeResponseText(response) {
  if (!response) return '';
  const candidate = response.candidates && response.candidates[0];
  const parts = candidate && candidate.content && candidate.content.parts;
  if (Array.isArray(parts) && parts.length > 0) {
    const joined = parts
      .filter(p => p && typeof p.text === 'string' && !p.thought)
      .map(p => p.text)
      .join('')
      .trim();
    if (joined) return joined;
  }
  const hasFnCalls = Array.isArray(response.functionCalls) && response.functionCalls.length > 0;
  if (!hasFnCalls && typeof response.text === 'string') {
    return response.text.trim();
  }
  return '';
}

async function runToolAugmentedConversation(ai, model, initialContents, timeoutMs = FALLBACK_TIMEOUT_MS) {
  const deadline = Date.now() + timeoutMs;
  const thinkingConfig = getThinkingConfigForModel(model);
  const baseConfig = {
    systemInstruction: SYSTEM_INSTRUCTION,
    ...(thinkingConfig ? { thinkingConfig } : {})
  };

  let conversation = [...initialContents];

  for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 250) {
      throw new Error('GEMINI_TIMEOUT');
    }

    const roundConfig = round < MAX_TOOL_ROUNDS
      ? { ...baseConfig, tools: [{ functionDeclarations: TOOL_DECLARATIONS }] }
      : baseConfig;

    const response = await withTimeout(
      ai.models.generateContent({
        model,
        contents: conversation,
        config: roundConfig
      }),
      remainingMs
    );

    const functionCalls = response && Array.isArray(response.functionCalls) ? response.functionCalls : [];
    if (functionCalls.length > 0 && round < MAX_TOOL_ROUNDS) {
      const previousContent = response.candidates && response.candidates[0] && response.candidates[0].content;
      if (previousContent) {
        conversation.push(previousContent);
      }

      const responseParts = functionCalls.map((call) => {
        const result = executeToolCall(call.name, call.args);
        return {
          functionResponse: {
            ...(call.id ? { id: call.id } : {}),
            name: call.name,
            response: result
          }
        };
      });

      conversation.push({
        role: 'user',
        parts: responseParts
      });
      continue;
    }

    const text = extractSafeResponseText(response);
    if (!text) {
      const emptyErr = new Error('Empty response received from Gemini model');
      emptyErr.code = 'EMPTY_RESPONSE';
      throw emptyErr;
    }

    return text;
  }

  const loopErr = new Error('Exceeded maximum tool call rounds without final response');
  loopErr.code = 'EMPTY_RESPONSE';
  throw loopErr;
}

async function callGeminiWithRetry(ai, model, contents, options = {}) {
  const {
    maxAttempts = 2,
    timeoutMs = FALLBACK_TIMEOUT_MS,
    allowTransientRetry = true
  } = options;

  let lastError = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await runToolAugmentedConversation(ai, model, contents, timeoutMs);
    } catch (err) {
      lastError = err;
      const classified = classifyGeminiError(err);
      const shouldRetry = allowTransientRetry && attempt < maxAttempts && classified.code === 'SERVICE_UNAVAILABLE';
      if (shouldRetry) {
        const jitter = Math.floor(Math.random() * 150);
        const backoffMs = 500 * Math.pow(2, attempt - 1) + jitter;
        await new Promise(r => setTimeout(r, backoffMs));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

async function generateChatReply({ message, history = [], sessionId = '' }) {
  const cleanMessage = String(message || '').trim().slice(0, MAX_MESSAGE_CHARS);
  if (!cleanMessage) {
    return {
      ok: false,
      httpStatus: 400,
      code: 'INVALID_INPUT',
      retryable: false,
      error: 'Please enter a message before sending.'
    };
  }

  const initState = initGeminiClient({ silent: true });
  if (!initState.configured || !initState.client) {
    return {
      ok: false,
      httpStatus: 503,
      code: 'MISSING_API_KEY',
      configured: false,
      retryable: false,
      error: 'STARLINE AI ASSISTANT is temporarily unavailable due to missing server AI configuration.'
    };
  }

  const primaryModel = initState.primaryModel;
  const fallbackModel = initState.fallbackModel;
  const sanitizedHistory = sanitizeHistory(history);

  const contents = [...sanitizedHistory];
  while (contents.length > 0 && contents[contents.length - 1].role === 'user') {
    contents.pop();
  }
  contents.push({
    role: 'user',
    parts: [{ text: cleanMessage }]
  });

  const candidateModels = [primaryModel];
  if (fallbackModel && fallbackModel !== primaryModel) {
    candidateModels.push(fallbackModel);
  }

  let lastErr = null;
  for (let i = 0; i < candidateModels.length; i++) {
    const activeModel = candidateModels[i];
    const isPrimary = i === 0;
    const hasFallback = candidateModels.length > 1;
    const startedAt = Date.now();

    try {
      const reply = await callGeminiWithRetry(initState.client, activeModel, contents, {
        // When a fallback exists, fail fast on primary and switch immediately rather than stalling;
        // reserve transient exponential-backoff retry for the final/fallback model.
        maxAttempts: isPrimary && hasFallback ? 1 : 2,
        allowTransientRetry: !(isPrimary && hasFallback),
        timeoutMs: isPrimary && hasFallback ? PRIMARY_TIMEOUT_MS : FALLBACK_TIMEOUT_MS
      });

      const latencyMs = Date.now() - startedAt;
      lastSuccessfulResponse = {
        model: activeModel,
        timestamp: new Date().toISOString(),
        latencyMs,
        fallbackUsed: !isPrimary
      };

      return {
        ok: true,
        httpStatus: 200,
        reply,
        model: activeModel,
        fallbackUsed: !isPrimary,
        latencyMs,
        sessionId: sessionId || undefined
      };
    } catch (err) {
      lastErr = err;
      const classified = classifyGeminiError(err);
      const safeDetail = redactSensitiveText(err && err.message ? err.message : String(err));

      lastErrorSummary = {
        code: classified.code,
        httpStatus: classified.httpStatus,
        model: activeModel,
        timestamp: new Date().toISOString()
      };

      if (isPrimary && hasFallback && classified.shouldFallback) {
        console.warn(
          `[Starline AI]: Primary model "${activeModel}" failed (${classified.code}, ${classified.httpStatus}); switching to fallback model "${candidateModels[1]}". Detail: ${safeDetail}`
        );
        continue;
      }

      console.error(
        `[Gemini Service Error] [${classified.code}] [model=${activeModel}] [http=${classified.httpStatus}] (session=${sessionId || 'anon'}):`,
        safeDetail
      );
      break;
    }
  }

  const classified = classifyGeminiError(lastErr);
  return {
    ok: false,
    httpStatus: classified.httpStatus,
    code: classified.code,
    retryable: classified.retryable,
    error: classified.userMessage
  };
}

async function probeSingleModel(ai, modelName, timeoutMs = DIAGNOSTIC_TIMEOUT_MS) {
  const startedAt = Date.now();
  const thinkingConfig = getThinkingConfigForModel(modelName);
  try {
    const response = await withTimeout(
      ai.models.generateContent({
        model: modelName,
        contents: 'Reply with OK',
        config: thinkingConfig ? { thinkingConfig } : undefined
      }),
      timeoutMs
    );
    const text = extractSafeResponseText(response);
    return {
      model: modelName,
      accessible: Boolean(text),
      httpStatus: 200,
      code: text ? 'OK' : 'EMPTY_RESPONSE',
      latencyMs: Date.now() - startedAt,
      checkedAt: new Date().toISOString()
    };
  } catch (err) {
    const classified = classifyGeminiError(err);
    const parsed = parseEmbeddedApiError(err);
    return {
      model: modelName,
      accessible: false,
      httpStatus: classified.httpStatus,
      code: classified.code,
      latencyMs: Date.now() - startedAt,
      message: redactSensitiveText(parsed.apiMessage || classified.userMessage).slice(0, 220),
      checkedAt: new Date().toISOString()
    };
  }
}

async function verifyModelConnectivity(options = {}) {
  const { force = false, timeoutMs = DIAGNOSTIC_TIMEOUT_MS } = options;
  const now = Date.now();
  if (!force && lastConnectivityCheck && (now - new Date(lastConnectivityCheck.checkedAt).getTime()) < DIAGNOSTIC_CACHE_MS) {
    return { ...lastConnectivityCheck, cached: true };
  }

  const initState = initGeminiClient({ silent: true });
  if (!initState.configured || !initState.client) {
    const unconfigured = {
      ok: false,
      configured: false,
      sdk: '@google/genai',
      endpoint: 'generativelanguage.googleapis.com',
      checkedAt: new Date().toISOString(),
      cached: false,
      primary: { model: initState.primaryModel, accessible: false, code: 'MISSING_API_KEY', httpStatus: 503 },
      fallback: { model: initState.fallbackModel, accessible: false, code: 'MISSING_API_KEY', httpStatus: 503 },
      activeAvailableModel: null
    };
    lastConnectivityCheck = unconfigured;
    return unconfigured;
  }

  const [primaryResult, fallbackResult] = await Promise.all([
    probeSingleModel(initState.client, initState.primaryModel, timeoutMs),
    initState.fallbackModel && initState.fallbackModel !== initState.primaryModel
      ? probeSingleModel(initState.client, initState.fallbackModel, timeoutMs)
      : Promise.resolve(null)
  ]);

  const activeAvailableModel = primaryResult.accessible
    ? primaryResult.model
    : (fallbackResult && fallbackResult.accessible ? fallbackResult.model : null);

  const report = {
    ok: Boolean(activeAvailableModel),
    configured: true,
    sdk: '@google/genai',
    endpoint: 'generativelanguage.googleapis.com',
    checkedAt: new Date().toISOString(),
    cached: false,
    primary: primaryResult,
    fallback: fallbackResult,
    activeAvailableModel
  };

  lastConnectivityCheck = report;
  if (activeAvailableModel) {
    const winner = primaryResult.accessible ? primaryResult : fallbackResult;
    lastSuccessfulResponse = {
      model: activeAvailableModel,
      timestamp: winner.checkedAt,
      latencyMs: winner.latencyMs,
      fallbackUsed: !primaryResult.accessible
    };
  }

  return report;
}

// Auto-initialize Gemini client on module load
initGeminiClient();

module.exports = {
  DEFAULT_MODEL,
  DEFAULT_FALLBACK_MODEL,
  generateChatReply,
  verifyModelConnectivity,
  classifyGeminiError,
  getConfiguredModel,
  getFallbackModel,
  getGeminiStatus,
  initGeminiClient,
  sanitizeHistory,
  executeToolCall,
  TOOL_DECLARATIONS,
  buildSystemInstruction
};
