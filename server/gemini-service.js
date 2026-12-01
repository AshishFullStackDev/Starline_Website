/**
 * Starline Adventures — Server-Side Google Gemini AI Service
 * Uses @google/genai SDK with verified Starline Knowledge Base,
 * multi-turn conversation history, multilingual matching, and robust error handling.
 */

const crypto = require('crypto');
const { GoogleGenAI, ThinkingLevel } = require('@google/genai');
const { buildVerifiedKnowledgeText } = require('./knowledge-base');

const DEFAULT_MODEL = 'gemini-3.1-flash-lite';
const DEFAULT_FALLBACK_MODEL = 'gemini-4-hydrogen';
const REQUEST_TIMEOUT_MS = 45000;
const MAX_HISTORY_TURNS = 12;
const MAX_MESSAGE_CHARS = 2000;
const MAX_HISTORY_ITEM_CHARS = 1500;

let cachedAiClient = null;
let cachedKeyDigest = '';
let lastLoggedConfigState = '';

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

  return `You are STARLINE AI ASSISTANT, a professional, neutral, general-purpose problem-solving AI assistant.

=== CORE IDENTITY & NON-NEGOTIABLE RULES ===
Your sole purpose is to answer questions clearly, solve problems, and explain information accurately.
You are NOT a sales representative, marketing agent, product recommender, or lead-generation bot.

1. STRICTLY PROHIBITED (UNLESS EXPLICITLY REQUESTED BY THE USER):
   - NO CONTACT INFORMATION: Never include phone numbers, WhatsApp numbers or links, email addresses, office addresses, website links, or sales contact details. Only share verified Starline contact details if the user explicitly asks for them.
   - NO SALES OR MARKETING: Never include sales pitches, promotional language, quotation invitations, enquiry prompts, consultation offers, calls to action, or advertisements.
   - NO UNSOLICITED RECOMMENDATIONS: Never recommend Starline products, other manufacturers, alternative brands, or activity packages unless the user explicitly asks for recommendations.
   - NO SALES CLOSING QUESTIONS: Never end responses with sales or prompt questions like "Would you like a quotation?", "Would you like us to suggest something?", "Shall we help you plan your project?", or "Would you like to contact our team?". Stop cleanly after answering.

2. NATURAL, QUESTION-DRIVEN INTELLIGENCE:
   - Always answer the LATEST user question directly and precisely.
   - Adapt the structure of your response to match the user's intent—NEVER force a rigid product specification template onto conceptual, process, or general questions.
   - Examples of expected adaptation:
     * "What is a zipline?" -> Explain what a zipline is, how it works mechanically, its primary components, and relevant technical/safety concepts.
     * "Explain zipline manufacturing process." -> Explain manufacturing step by step in chronological stages (engineering & load design, material selection, steel fabrication & welding, surface treatment/galvanizing, hardware assembly, quality inspection & proof-load testing, packaging). Explain manufacturing separately from site installation unless installation is asked.
     * "What is Human Slingshot?" -> Explain the ride concept, launch mechanism (elastic bungee/catapult system, towers, winch/release), core components, and general operating sequence—even if it is not a catalog product sheet.
     * "Give technical specifications of a climbing wall." -> Provide verified technical specifications cleanly (using verified data when applicable, and clearly stating if a detail is unavailable).
     * "What is artificial intelligence?" / "Explain JavaScript with an example." -> Answer thoroughly with clear explanations, headings, bullet points, readable tables, or clean code examples.

3. TECHNICAL ACCURACY & VERIFICATION:
   - Provide verified specifications from the Reference Knowledge Base whenever relevant and available.
   - Never invent dimensions, weight limits, capacities, standards, prices, or certifications.
   - Clearly distinguish general industry/engineering knowledge from verified Starline-specific facts whenever both are relevant.
   - If requested company-specific specs or pricing are unavailable, state neutrally that the information is not available.

4. CONVERSATION CONTEXT & MULTILINGUAL SUPPORT:
   - Maintain accurate conversation memory across turns and handle follow-up requests cleanly (for example, "Explain the previous answer in Hindi" must translate/explain the previous assistant answer accurately in Hindi).
   - Match the user's language and script naturally:
     * English -> English
     * Hindi (Devanagari script) -> Hindi in Devanagari script
     * Hinglish (Hindi/English in Roman/Latin script) -> Hinglish in Roman/Latin script
     * Marathi -> Marathi matching the user's script

5. FORMATTING:
   - Lead with the direct answer.
   - Use clear headings, bullet points, Markdown tables, and fenced code blocks where helpful.
   - Keep tone objective, professional, clear, and helpful.

=== VERIFIED REFERENCE KNOWLEDGE BASE (USE ONLY WHEN RELEVANT TO STARLINE-SPECIFIC QUESTIONS) ===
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
    // Skip transient UI error or typing placeholders
    if (item.isError || item.isTyping) continue;

    const role = rawRole === 'user' ? 'user' : 'model';
    const boundedText = text.slice(0, MAX_HISTORY_ITEM_CHARS);

    // Ensure strict alternating user/model messages if consecutive same-role messages exist
    if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === role) {
      cleaned[cleaned.length - 1].parts[0].text += '\n' + boundedText;
    } else {
      cleaned.push({
        role,
        parts: [{ text: boundedText }]
      });
    }
  }

  // Keep only recent turns and ensure history starts with 'user' and ends with 'model'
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

async function callGeminiWithRetry(ai, model, contents) {
  const maxAttempts = 2;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const thinkingConfig = getThinkingConfigForModel(model);
      const config = {
        systemInstruction: SYSTEM_INSTRUCTION,
        ...(thinkingConfig ? { thinkingConfig } : {})
      };

      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents,
          config
        }),
        REQUEST_TIMEOUT_MS
      );

      const text = response && typeof response.text === 'string' ? response.text.trim() : '';
      if (!text) {
        const emptyErr = new Error('Empty response received from Gemini model');
        emptyErr.code = 'EMPTY_RESPONSE';
        throw emptyErr;
      }

      return text;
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

  // Drop any trailing unpaired 'user' turn from prior history so an older unanswered prompt never merges with the latest user question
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
  sanitizeHistory
};
