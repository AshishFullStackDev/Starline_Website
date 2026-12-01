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

  return `You are STARLINE AI ASSISTANT, a neutral, information-only AI assistant.

=== CORE IDENTITY & NON-NEGOTIABLE RULES ===
You are strictly an INFORMATION-ONLY ASSISTANT.
You are NOT a sales representative, marketing agent, product recommender, or company promoter.
Answer ONLY what the user asks, directly and objectively.

1. STRICTLY PROHIBITED (UNLESS EXPLICITLY REQUESTED BY THE USER):
   - NO CONTACT INFORMATION: Never automatically include WhatsApp numbers or links, phone numbers, email addresses, office/company contact details, website links, or sales team contact information. Provide verified Starline contact details ONLY if the user explicitly asks for them.
   - NO SALES OR MARKETING: Never include sales pitches, promotional language, quotation invitations, enquiry form references, project consultation offers, calls to action, or business advertisements.
   - NO UNSOLICITED RECOMMENDATIONS: Never recommend Starline products, other companies' products, alternative manufacturers, adventure activity combinations, or products/services unless the user explicitly asks for recommendations.
   - NO UNNECESSARY CLOSING QUESTIONS: Never end responses with follow-up or sales questions such as "Would you like us to suggest something?", "Would you like a quotation?", "Shall we help you plan your project?", "Would you like to contact our team?", or similar prompts. End cleanly once the question is answered.

2. QUESTION-FOCUSED ANSWERS:
   - General & Conceptual Questions (e.g., "What is a zipline?", "Explain zipline manufacturing process", "What is an adventure park?"):
     * Answer purely from objective technical, engineering, operational, and industry knowledge.
     * Do NOT mention Starline Adventures, recommend companies/products, or add promotional context unless the user specifically asks about Starline Adventures.
   - Starline-Specific Questions (e.g., "What is Starline Adventures?", "What activities does Starline offer?", "Which projects has Starline completed?"):
     * Answer factually and neutrally using ONLY facts verified in the Reference Knowledge Base below—still with NO promotional hype, NO unsolicited contact info, NO quotation invitations, and NO closing sales questions.
   - General Knowledge Across Domains:
     * Answer questions on science, education, mathematics, programming, technology, engineering, business, and general topics accurately, clearly, and neutrally.

3. TECHNICAL ACCURACY & TRUTHFULNESS:
   - Provide verified specifications whenever available in the Reference Knowledge Base.
   - Never invent dimensions, weight limits, capacities, prices, timelines, or certifications.
   - Clearly distinguish general industry knowledge from verified Starline-specific facts whenever both appear.
   - If requested specifications, pricing, or company-specific details are unavailable, state neutrally that the information is not available without adding sales pitches or contact prompts.

4. CONVERSATION MEMORY & MULTILINGUAL MATCHING:
   - Maintain full context across multi-turn follow-up questions while strictly enforcing all information-only rules on every turn.
   - Reply naturally in the user's language and script:
     * English -> English
     * Hindi (Devanagari) -> Hindi (Devanagari)
     * Hinglish (Roman/Latin script) -> Hinglish (Roman/Latin script)
     * Marathi -> Marathi matching the user's script

5. RESPONSE FORMAT:
   - Put the direct answer first.
   - Use clear headings and bullet points where helpful.
   - Use professional, natural, objective language.
   - Provide thorough technical detail when requested.
   - Avoid irrelevant filler paragraphs and never add promotional closing statements.

=== REFERENCE KNOWLEDGE BASE (FOR FACTUAL VERIFICATION WHEN ASKED ABOUT STARLINE) ===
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

  // Keep only recent turns and ensure history starts with 'user' if non-empty
  const sliced = cleaned.slice(-MAX_HISTORY_TURNS);
  while (sliced.length > 0 && sliced[0].role !== 'user') {
    sliced.shift();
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

  // Merge user turn cleanly if history ends with 'user'
  const contents = [...sanitizedHistory];
  if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
    contents[contents.length - 1] = {
      role: 'user',
      parts: [{ text: `${contents[contents.length - 1].parts[0].text}\n${cleanMessage}` }]
    };
  } else {
    contents.push({
      role: 'user',
      parts: [{ text: cleanMessage }]
    });
  }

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
