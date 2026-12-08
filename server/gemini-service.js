/**
 * Starline Adventures — Server-Side Google Gemini AI Service
 * Uses @google/genai SDK with modular technical knowledge, deterministic engineering
 * calculations via function calling, conversation memory, and multilingual support.
 */

const crypto = require('crypto');
const { GoogleGenAI, ThinkingLevel, Type } = require('@google/genai');
const { buildVerifiedKnowledgeText } = require('./knowledge-base');
const { searchTechnicalKnowledge, lookupSteelReference, RIDE_MODULES } = require('./knowledge');
const { runEngineeringCalculation } = require('./engineering-calculator');

const DEFAULT_MODEL = 'gemini-3.1-flash-lite';
const DEFAULT_FALLBACK_MODEL = 'gemini-4-hydrogen';
const REQUEST_TIMEOUT_MS = 45000;
const MAX_HISTORY_TURNS = 12;
const MAX_MESSAGE_CHARS = 2000;
const MAX_HISTORY_ITEM_CHARS = 1500;
const MAX_TOOL_ROUNDS = 4;

let cachedAiClient = null;
let cachedKeyDigest = '';
let lastLoggedConfigState = '';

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

function isPlaceholderKey(val) {
  const lower = String(val || '').trim().toLowerCase();
  return !lower || lower === 'your-api-key' || lower === 'your_api_key' || lower === 'your_gemini_api_key' || lower === 'undefined' || lower === 'null';
}

function getConfiguredApiKey() {
  const primary = (process.env.GEMINI_API_KEY || '').trim();
  if (!isPlaceholderKey(primary)) {
    return { apiKey: primary, keySource: 'GEMINI_API_KEY' };
  }
  const secondary = (process.env.GOOGLE_API_KEY || '').trim();
  if (!isPlaceholderKey(secondary)) {
    return { apiKey: secondary, keySource: 'GOOGLE_API_KEY' };
  }
  return { apiKey: '', keySource: null };
}

function getConfiguredModel() {
  const envModel = (process.env.GEMINI_MODEL || '').trim();
  return envModel || DEFAULT_MODEL;
}

function getFallbackModel() {
  const envFallback = (process.env.GEMINI_FALLBACK_MODEL || '').trim();
  return envFallback || DEFAULT_FALLBACK_MODEL;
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
      console.warn('[Starline AI]: GEMINI_API_KEY is not set in server environment. Configure GEMINI_API_KEY in AI Studio Secrets or environment variables.');
    }
    return {
      configured: false,
      initialized: false,
      model: primaryModel,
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
      console.log(`[Starline AI]: Gemini client auto-initialized (source=${keySource}, model=${primaryModel}, fallback=${fallbackModel}).`);
    }
  }

  return {
    configured: true,
    initialized: true,
    model: primaryModel,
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
    model: state.model,
    fallbackModel: state.fallbackModel,
    keySource: state.keySource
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

function classifyGeminiError(err) {
  const rawMessage = String((err && (err.message || err.toString())) || 'Unknown AI service error');
  const lower = rawMessage.toLowerCase();
  const status = Number(err && (err.status || err.statusCode || err.code)) || 0;

  if (rawMessage === 'GEMINI_TIMEOUT' || lower.includes('timed out') || lower.includes('timeout')) {
    return {
      httpStatus: 504,
      code: 'TIMEOUT',
      retryable: true,
      userMessage: 'The AI assistant took too long to respond. Please try again.'
    };
  }

  if (status === 400 && (lower.includes('api key') || lower.includes('api_key_invalid'))) {
    return {
      httpStatus: 503,
      code: 'INVALID_API_KEY',
      retryable: false,
      userMessage: 'The AI service configuration needs attention (invalid API key). Please contact support or retry later.'
    };
  }

  if (status === 403 || lower.includes('permission_denied') || lower.includes('api_key_invalid')) {
    return {
      httpStatus: 503,
      code: 'INVALID_API_KEY',
      retryable: false,
      userMessage: 'The AI assistant is currently unavailable due to an API authorization issue.'
    };
  }

  if (status === 429 || lower.includes('resource_exhausted') || lower.includes('quota') || lower.includes('rate limit')) {
    return {
      httpStatus: 429,
      code: 'RATE_LIMITED',
      retryable: true,
      userMessage: 'The AI assistant is receiving high demand right now. Please wait a moment and retry.'
    };
  }

  if (status === 404 || lower.includes('not_found') || lower.includes('model')) {
    return {
      httpStatus: 502,
      code: 'MODEL_NOT_FOUND',
      retryable: false,
      userMessage: 'The configured AI model is currently unavailable. Please try again later.'
    };
  }

  if (status === 503 || status === 502 || status === 500 || lower.includes('unavailable') || lower.includes('overloaded') || lower.includes('econnreset') || lower.includes('fetch failed')) {
    return {
      httpStatus: 503,
      code: 'SERVICE_UNAVAILABLE',
      retryable: true,
      userMessage: 'The AI service is temporarily busy. Please retry in a few seconds.'
    };
  }

  return {
    httpStatus: 502,
    code: 'GEMINI_ERROR',
    retryable: true,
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
  if (lower.startsWith('gemini-3.1-flash-lite') || lower.startsWith('gemini-3-flash')) {
    return { thinkingLevel: ThinkingLevel.MINIMAL };
  }
  if (lower.startsWith('gemini-3')) {
    return { thinkingLevel: ThinkingLevel.LOW };
  }
  return undefined;
}

async function runToolAugmentedConversation(ai, model, initialContents) {
  const deadline = Date.now() + REQUEST_TIMEOUT_MS;
  const thinkingConfig = getThinkingConfigForModel(model);
  const config = {
    systemInstruction: SYSTEM_INSTRUCTION,
    tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
    ...(thinkingConfig ? { thinkingConfig } : {})
  };

  let conversation = [...initialContents];

  for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 250) {
      throw new Error('GEMINI_TIMEOUT');
    }

    const response = await withTimeout(
      ai.models.generateContent({
        model,
        contents: conversation,
        config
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

    const text = response && typeof response.text === 'string' ? response.text.trim() : '';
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

async function callGeminiWithRetry(ai, model, contents) {
  const maxAttempts = 2;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await runToolAugmentedConversation(ai, model, contents);
    } catch (err) {
      lastError = err;
      const classified = classifyGeminiError(err);
      const shouldRetry = attempt < maxAttempts && classified.retryable && classified.code === 'SERVICE_UNAVAILABLE';
      if (shouldRetry) {
        await new Promise(r => setTimeout(r, 600 * attempt));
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
      error: 'STARLINE AI ASSISTANT is not configured on the server (missing GEMINI_API_KEY environment secret).'
    };
  }

  const primaryModel = initState.model;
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
    try {
      const reply = await callGeminiWithRetry(initState.client, activeModel, contents);
      return {
        ok: true,
        httpStatus: 200,
        reply,
        model: activeModel,
        sessionId: sessionId || undefined
      };
    } catch (err) {
      lastErr = err;
      const classified = classifyGeminiError(err);
      const canTryFallback = (
        i === 0 &&
        candidateModels.length > 1 &&
        (classified.code === 'MODEL_NOT_FOUND' || classified.code === 'SERVICE_UNAVAILABLE' || classified.code === 'TIMEOUT')
      );
      if (canTryFallback) {
        console.warn(`[Starline AI]: Primary model "${activeModel}" failed (${classified.code}); retrying with fallback model "${candidateModels[1]}".`);
        continue;
      }
      break;
    }
  }

  if (lastErr && lastErr.code === 'EMPTY_RESPONSE') {
    return {
      ok: false,
      httpStatus: 502,
      code: 'EMPTY_RESPONSE',
      retryable: true,
      error: 'The AI assistant returned an empty response. Please try rephrasing or retrying.'
    };
  }

  const classified = classifyGeminiError(lastErr);
  console.error(`[Gemini Service Error] [${classified.code}] (session=${sessionId || 'anon'}):`, lastErr && lastErr.message ? lastErr.message : lastErr);
  return {
    ok: false,
    httpStatus: classified.httpStatus,
    code: classified.code,
    retryable: classified.retryable,
    error: classified.userMessage
  };
}

// Auto-initialize Gemini client on module load
initGeminiClient();

module.exports = {
  generateChatReply,
  getConfiguredModel,
  getFallbackModel,
  getGeminiStatus,
  initGeminiClient,
  sanitizeHistory,
  executeToolCall,
  TOOL_DECLARATIONS,
  buildSystemInstruction
};
