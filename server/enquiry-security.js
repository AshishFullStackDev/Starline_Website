'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT_DIR = path.resolve(__dirname, '..');
const SECURE_STORE_DIR = path.join(ROOT_DIR, '.secure_store');

const FILES = {
  rateLimits: path.join(SECURE_STORE_DIR, 'rate_limits.json'),
  usedTokens: path.join(SECURE_STORE_DIR, 'used_turnstile_tokens.json'),
  submissionGuard: path.join(SECURE_STORE_DIR, 'submission_guard.json'),
  emailCooldowns: path.join(SECURE_STORE_DIR, 'email_cooldowns.json'),
  spamLog: path.join(SECURE_STORE_DIR, 'spam_log.json')
};

const ENQUIRY_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const ENQUIRY_MAX_REQUESTS = 3; // Strict policy: 3 submissions per IP per 10 minutes
const USED_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes
const RAPID_REPEAT_WINDOW_MS = 2 * 60 * 1000; // 2 minutes exact duplicate block
const CONTACT_COOLDOWN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes per-email / per-phone duplicate guard
const EMAIL_COOLDOWN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes notification cooldown per contact

const memoryState = {
  rateLimits: new Map(),
  usedTokens: new Map(),
  fingerprints: new Map(),
  emails: new Map(),
  phones: new Map(),
  emailCooldowns: new Map(),
  sentIds: new Set()
};

let adminDbRef = null;

function setAdminFirestore(adminDb) {
  adminDbRef = adminDb || null;
}

function ensureSecureStoreDir() {
  try {
    if (!fs.existsSync(SECURE_STORE_DIR)) {
      fs.mkdirSync(SECURE_STORE_DIR, { mode: 0o700, recursive: true });
    }
  } catch (err) {
    console.warn('[Security Store Warning]:', err && err.message ? err.message : err);
  }
}

function readJsonStore(filePath, fallback) {
  try {
    ensureSecureStoreDir();
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw || !raw.trim()) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch (err) {
    return fallback;
  }
}

function writeJsonStore(filePath, data) {
  try {
    ensureSecureStoreDir();
    const tmpPath = `${filePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpPath, filePath);
  } catch (err) {
    console.warn('[Security Store Write Warning]:', err && err.message ? err.message : err);
  }
}

function sha256(value) {
  return crypto.createHash('sha256').update(String(value || '')).digest('hex');
}

function normalizeIp(ip) {
  const raw = String(ip || '').trim();
  if (!raw) return 'unknown';
  return raw.startsWith('::ffff:') ? raw.slice(7) : raw;
}

function sanitizeText(str) {
  if (str === undefined || str === null) return '';
  return String(str).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
}

function sanitizeMultilineText(str) {
  if (str === undefined || str === null) return '';
  return String(str)
    .replace(/[<>]/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function maskEmailForLog(email) {
  if (!email || !String(email).includes('@')) return '***';
  const [user, domain] = String(email).split('@');
  return `${user.length > 2 ? user.slice(0, 2) + '***' : '***'}@${domain}`;
}

function maskPhoneForLog(phone) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  if (digits.length < 4) return '***';
  return `***${digits.slice(-4)}`;
}

// ============================================================
// 1. CLOUDFLARE TURNSTILE CONFIGURATION & SERVER VERIFICATION
// ============================================================
function getTurnstileConfig() {
  const siteKey = String(process.env.TURNSTILE_SITE_KEY || '').trim();
  const secretKey = String(process.env.TURNSTILE_SECRET_KEY || '').trim();
  return {
    siteKey,
    hasSiteKey: siteKey.length > 0,
    hasSecretKey: secretKey.length > 0,
    configured: siteKey.length > 0 && secretKey.length > 0
  };
}

function extractTurnstileToken(body) {
  if (!body || typeof body !== 'object') return '';
  const candidates = [
    body.turnstileToken,
    body['cf-turnstile-response'],
    body.cfTurnstileResponse,
    body.captchaToken
  ];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }
  return '';
}

function pruneAndCheckUsedToken(tokenHash, now) {
  const fileData = readJsonStore(FILES.usedTokens, {});
  let changed = false;

  for (const [k, ts] of Object.entries(fileData)) {
    if (!ts || now - ts > USED_TOKEN_TTL_MS) {
      delete fileData[k];
      changed = true;
    }
  }
  for (const [k, ts] of memoryState.usedTokens.entries()) {
    if (!ts || now - ts > USED_TOKEN_TTL_MS) {
      memoryState.usedTokens.delete(k);
    }
  }

  if (memoryState.usedTokens.has(tokenHash) || Object.prototype.hasOwnProperty.call(fileData, tokenHash)) {
    if (changed) writeJsonStore(FILES.usedTokens, fileData);
    return { reused: true, fileData };
  }

  return { reused: false, fileData };
}

function markTokenUsed(tokenHash, now, fileData) {
  memoryState.usedTokens.set(tokenHash, now);
  const store = fileData || readJsonStore(FILES.usedTokens, {});
  store[tokenHash] = now;
  const entries = Object.entries(store);
  if (entries.length > 2000) {
    entries.sort((a, b) => b[1] - a[1]);
    writeJsonStore(FILES.usedTokens, Object.fromEntries(entries.slice(0, 1000)));
  } else {
    writeJsonStore(FILES.usedTokens, store);
  }
}

async function verifyTurnstileToken(token, remoteIp) {
  const cleanToken = typeof token === 'string' ? token.trim() : '';
  if (!cleanToken) {
    return {
      ok: false,
      httpStatus: 403,
      code: 'TURNSTILE_MISSING',
      error: 'Security verification is required. Please complete the CAPTCHA challenge and try again.'
    };
  }

  if (cleanToken.length < 10 || cleanToken.length > 2048 || /[\s\r\n\0]/.test(cleanToken)) {
    return {
      ok: false,
      httpStatus: 403,
      code: 'TURNSTILE_MALFORMED',
      error: 'Invalid security verification token. Please refresh the challenge and try again.'
    };
  }

  const secretKey = String(process.env.TURNSTILE_SECRET_KEY || '').trim();
  if (!secretKey) {
    return {
      ok: false,
      httpStatus: 503,
      code: 'TURNSTILE_NOT_CONFIGURED',
      error: 'Security verification is temporarily unavailable on the server. Please contact us directly via WhatsApp or phone.'
    };
  }

  const now = Date.now();
  const tokenHash = sha256(cleanToken);
  const reuseCheck = pruneAndCheckUsedToken(tokenHash, now);
  if (reuseCheck.reused) {
    return {
      ok: false,
      httpStatus: 403,
      code: 'TURNSTILE_REUSED',
      error: 'Security verification token has already been used or expired. Please complete a fresh verification check.'
    };
  }

  // Also check Firestore distributed token cache if Admin SDK is initialized
  if (adminDbRef) {
    try {
      const tokenRef = adminDbRef.collection('turnstile_used_tokens').doc(tokenHash);
      const tokenSnap = await tokenRef.get();
      if (tokenSnap && tokenSnap.exists) {
        const usedAt = tokenSnap.data()?.usedAt || 0;
        if (now - usedAt < USED_TOKEN_TTL_MS) {
          markTokenUsed(tokenHash, now, reuseCheck.fileData);
          return {
            ok: false,
            httpStatus: 403,
            code: 'TURNSTILE_REUSED',
            error: 'Security verification token has already been used. Please complete a fresh verification check.'
          };
        }
      }
      await tokenRef.set({ usedAt: now, expiresAt: now + USED_TOKEN_TTL_MS });
    } catch (fsErr) {
      // Fall back to local lock cleanly if Admin Firestore is unavailable
    }
  }

  // Reserve immediately to block concurrent replay attacks with the exact same token
  markTokenUsed(tokenHash, now, reuseCheck.fileData);

  const formParams = new URLSearchParams();
  formParams.set('secret', secretKey);
  formParams.set('response', cleanToken);
  const cleanIp = normalizeIp(remoteIp);
  if (cleanIp && cleanIp !== 'unknown') {
    formParams.set('remoteip', cleanIp);
  }

  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), 8000);

  try {
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json'
      },
      body: formParams.toString(),
      signal: controller.signal
    });
    clearTimeout(timeoutHandle);

    if (!verifyRes.ok) {
      return {
        ok: false,
        httpStatus: 502,
        code: 'TURNSTILE_UPSTREAM_ERROR',
        error: 'Unable to verify security check right now. Please try again in a moment.'
      };
    }

    const result = await verifyRes.json();
    if (!result || result.success !== true) {
      const errorCodes = Array.isArray(result && result['error-codes']) ? result['error-codes'] : [];
      const isExpired = errorCodes.includes('timeout-or-duplicate');
      return {
        ok: false,
        httpStatus: 403,
        code: isExpired ? 'TURNSTILE_EXPIRED_OR_DUPLICATE' : 'TURNSTILE_INVALID',
        errorCodes,
        error: isExpired
          ? 'Your security verification expired or was already used. Please complete the verification check again.'
          : 'Security verification failed. Please complete the CAPTCHA check and try again.'
      };
    }

    const allowedHostnames = String(process.env.TURNSTILE_ALLOWED_HOSTNAMES || '')
      .split(',')
      .map(h => h.trim().toLowerCase())
      .filter(Boolean);
    if (allowedHostnames.length > 0 && result.hostname) {
      const verifiedHost = String(result.hostname).toLowerCase();
      if (!allowedHostnames.includes(verifiedHost)) {
        return {
          ok: false,
          httpStatus: 403,
          code: 'TURNSTILE_HOSTNAME_MISMATCH',
          error: 'Security verification hostname mismatch. Please submit from the official website.'
        };
      }
    }

    return {
      ok: true,
      hostname: result.hostname || '',
      challengeTs: result.challenge_ts || ''
    };
  } catch (err) {
    clearTimeout(timeoutHandle);
    return {
      ok: false,
      httpStatus: 502,
      code: 'TURNSTILE_NETWORK_ERROR',
      error: 'Security verification timed out. Please try again.'
    };
  }
}

// ============================================================
// 2. HONEYPOT PROTECTION
// ============================================================
const HONEYPOT_FIELDS = ['website_hp', 'hp_field', 'confirm_email', 'fax_number', 'company_url_hp'];

function checkHoneypot(body) {
  if (!body || typeof body !== 'object') return { triggered: false };
  for (const field of HONEYPOT_FIELDS) {
    const val = body[field];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return { triggered: true, field };
    }
  }
  return { triggered: false };
}

// ============================================================
// 3. ADVANCED RATE LIMITING (3 SUBMISSIONS PER IP PER 10 MIN)
// Persistent + Firestore-backed across restarts/instances
// ============================================================
async function checkEnquiryRateLimitDistributed(rawIp, options = {}) {
  const maxRequests = Number(options.maxRequests || ENQUIRY_MAX_REQUESTS);
  const windowMs = Number(options.windowMs || ENQUIRY_WINDOW_MS);
  const now = Date.now();
  const ipKey = sha256(normalizeIp(rawIp));

  // Try Firestore transaction first for multi-instance coordination
  if (adminDbRef) {
    try {
      const docRef = adminDbRef.collection('enquiry_rate_limits').doc(ipKey);
      const outcome = await adminDbRef.runTransaction(async (tx) => {
        const snap = await tx.get(docRef);
        const existing = snap.exists && Array.isArray(snap.data().timestamps)
          ? snap.data().timestamps.filter(ts => now - ts < windowMs)
          : [];

        if (existing.length >= maxRequests) {
          const oldest = Math.min(...existing);
          const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
          return { allowed: false, remaining: 0, retryAfterSeconds };
        }

        existing.push(now);
        tx.set(docRef, { timestamps: existing, updatedAt: now }, { merge: true });
        return { allowed: true, remaining: Math.max(0, maxRequests - existing.length), retryAfterSeconds: 0 };
      });
      return outcome;
    } catch (fsErr) {
      // Fall back to persistent local + in-memory limiter
    }
  }

  const fileStore = readJsonStore(FILES.rateLimits, {});
  let changed = false;
  for (const [k, list] of Object.entries(fileStore)) {
    const valid = Array.isArray(list) ? list.filter(ts => now - ts < windowMs) : [];
    if (valid.length === 0) {
      delete fileStore[k];
      changed = true;
    } else if (valid.length !== list.length) {
      fileStore[k] = valid;
      changed = true;
    }
  }

  const memTimestamps = (memoryState.rateLimits.get(ipKey) || []).filter(ts => now - ts < windowMs);
  const fileTimestamps = Array.isArray(fileStore[ipKey]) ? fileStore[ipKey] : [];
  const merged = Array.from(new Set([...memTimestamps, ...fileTimestamps]))
    .filter(ts => now - ts < windowMs)
    .sort((a, b) => a - b);

  if (merged.length >= maxRequests) {
    const oldest = merged[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    memoryState.rateLimits.set(ipKey, merged);
    if (changed) writeJsonStore(FILES.rateLimits, fileStore);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds
    };
  }

  merged.push(now);
  memoryState.rateLimits.set(ipKey, merged);
  fileStore[ipKey] = merged;
  writeJsonStore(FILES.rateLimits, fileStore);

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - merged.length),
    retryAfterSeconds: 0
  };
}

// ============================================================
// 4. PHONE, EMAIL, NAME, PROJECT DETAILS VALIDATION & SPAM ENGINE
// ============================================================
const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com', 'tempmail.com', 'temp-mail.org', 'guerrillamail.com', 'guerrillamail.org',
  '10minutemail.com', 'yopmail.com', 'trashmail.com', 'sharklasers.com', 'dispostable.com',
  'maildrop.cc', 'fakeinbox.com', 'getnada.com', 'throwawaymail.com', 'mintemail.com',
  'mytemp.email', 'mohmal.com', 'emailondeck.com', 'mailnesia.com', 'spamgourmet.com',
  'example.com', 'example.org', 'example.net', 'test.com', 'invalid.com', 'localhost.com'
]);

const PLACEHOLDER_NAMES = new Set([
  'test', 'testing', 'tester', 'asdf', 'asdfgh', 'qwerty', 'zxcvbn', 'spam', 'bot',
  'admin', 'administrator', 'null', 'undefined', 'none', 'na', 'n/a', 'xyz', 'abc',
  'abcd', 'aaa', 'aaaa', 'demo', 'sample', 'user', 'guest', 'fake', 'dummy'
]);

const PLACEHOLDER_MESSAGES = new Set([
  'test', 'testing', 'asdf', 'asdfg', 'qwerty', 'hello', 'hi', 'hey', 'hii', 'check',
  'checking', 'spam', 'aaaa', '1234', '12345', '123456', 'none', 'na', 'n/a', 'ok', 'okay'
]);

const SPAM_PHRASES = [
  /\b(crypto|bitcoin|binance|forex|casino|gambling|betting|viagra|cialis|porn|xxx)\b/i,
  /\b(seo\s+service|buy\s+backlinks|guest\s+post|link\s+building|rank\s+#?1|google\s+ranking)\b/i,
  /\b(whatsapp\s+bulk|telegram\s+channel|earn\s+\$?\d+|make\s+money\s+fast|loan\s+approval)\b/i,
  /\b(click\s+here|bit\.ly|tinyurl\.com|cutt\.ly|t\.me\/)\b/i
];

function isRepeatedOrSequentialDigits(digits) {
  if (!digits || digits.length < 6) return true;
  // All identical digits (e.g. 9999999999)
  if (/^(\d)\1+$/.test(digits)) return true;

  // Same single digit makes up >= 80% of all digits (e.g. 9899999999)
  const counts = {};
  for (const ch of digits) counts[ch] = (counts[ch] || 0) + 1;
  const maxFreq = Math.max(...Object.values(counts));
  if (maxFreq / digits.length >= 0.8) return true;

  // Two-digit repeating pattern (e.g. 9898989898, 9090909090)
  if (/^(\d\d)\1{3,}$/.test(digits)) return true;

  // Strict ascending or descending sequences across 8+ digits
  const asc = '01234567890123456789';
  const desc = '98765432109876543210';
  if (asc.includes(digits) || desc.includes(digits)) return true;

  return false;
}

function validatePhoneNumber(rawPhone) {
  const phone = sanitizeText(rawPhone);
  if (!phone || phone.length > 30 || !/^\+?[0-9\s\-().]{8,30}$/.test(phone)) {
    return {
      valid: false,
      error: 'Please enter a valid 10-digit Indian mobile number (starting with 6–9) or a valid international number with country code.'
    };
  }

  const digitsOnly = phone.replace(/[^\d]/g, '');
  if (digitsOnly.length < 8 || digitsOnly.length > 15) {
    return {
      valid: false,
      error: 'Please enter a valid phone number (10 digits for India, or 8–15 digits with international country code).'
    };
  }

  const hasPlus = phone.startsWith('+');
  const looksIndian =
    (!hasPlus && (digitsOnly.length === 10 || (digitsOnly.length === 11 && digitsOnly.startsWith('0')) || (digitsOnly.length === 12 && digitsOnly.startsWith('91')))) ||
    (hasPlus && digitsOnly.startsWith('91'));

  if (looksIndian) {
    let national10 = digitsOnly;
    if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
      national10 = digitsOnly.slice(2);
    } else if (digitsOnly.length === 11 && digitsOnly.startsWith('0')) {
      national10 = digitsOnly.slice(1);
    }

    if (!/^[6-9]\d{9}$/.test(national10)) {
      return {
        valid: false,
        error: 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.'
      };
    }

    if (isRepeatedOrSequentialDigits(national10)) {
      return {
        valid: false,
        error: 'Please enter an authentic Indian mobile number (test or sequential numbers are not accepted).'
      };
    }

    return {
      valid: true,
      normalizedPhone: `+91${national10}`,
      displayPhone: phone,
      isIndian: true
    };
  }

  // Non-Indian international numbers must include '+' country code and pass anti-fake checks
  if (!hasPlus || !/^[1-9]\d{7,14}$/.test(digitsOnly)) {
    return {
      valid: false,
      error: 'Please enter a valid 10-digit Indian mobile number (6–9) or include a valid "+" international country code.'
    };
  }

  if (isRepeatedOrSequentialDigits(digitsOnly)) {
    return {
      valid: false,
      error: 'Please enter a valid, reachable phone number.'
    };
  }

  return {
    valid: true,
    normalizedPhone: `+${digitsOnly}`,
    displayPhone: phone,
    isIndian: false
  };
}

function isGibberishWord(token) {
  const clean = token.replace(/[^a-zA-Z]/g, '').toLowerCase();
  if (clean.length < 7) return false;
  if (/(.)\1{3,}/.test(clean)) return true;
  if (/[bcdfghjklmnpqrstvwxyz]{6,}/i.test(clean)) return true;
  const vowels = (clean.match(/[aeiou]/g) || []).length;
  if (clean.length >= 10 && vowels / clean.length < 0.16) return true;
  if (clean.length >= 18) return true;
  return false;
}

function isRandomGibberishText(text) {
  const clean = String(text || '').trim();
  if (!clean) return true;
  const alphaOnly = clean.replace(/[^a-zA-Z]/g, '');
  if (alphaOnly.length >= 12 && !/\s/.test(clean)) {
    // One massive unspaced Latin token like "xkzjfhqwerlkjhgfd"
    if (isGibberishWord(alphaOnly)) return true;
  }
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length > 0) {
    const gibberishWords = words.filter(w => isGibberishWord(w));
    if (gibberishWords.length >= Math.max(1, Math.ceil(words.length * 0.6)) && gibberishWords.some(w => w.length >= 8)) {
      return true;
    }
  }
  if (/(.)\1{5,}/.test(clean)) return true;
  return false;
}

function validateAndAnalyzeEnquiry(body, defaultFormType = 'Contact Form', referer = '', detectProductFn = null) {
  const payload = body && typeof body === 'object' ? body : {};

  let name = sanitizeText(payload.name);
  let email = String(payload.email || '').trim().toLowerCase();
  const rawPhone = sanitizeText(payload.phone);
  let message = sanitizeMultilineText(payload.message || payload.details);
  const projectType = sanitizeText(payload.projectType);
  const activities = sanitizeText(payload.activities || payload.activity);
  const availableLand = sanitizeText(payload.availableLand);

  let company = payload.company ? sanitizeText(payload.company) : 'N/A';
  let location = sanitizeText(payload.location || payload.projectLocation) || 'Not specified';
  const fallbackProduct = typeof detectProductFn === 'function'
    ? detectProductFn(referer || payload.pageUrl)
    : 'General Adventure Project Quote';
  let product = sanitizeText(payload.product) || activities || fallbackProduct || 'General Adventure Project Quote';
  const formType = sanitizeText(payload.formType || defaultFormType).slice(0, 64) || 'Contact Form';

  // 1. Name validation
  if (!name || name.length < 2 || name.length > 100) {
    return { valid: false, error: 'Please enter a valid full name (2 to 100 characters).' };
  }
  if (/[\r\n\t\0]/.test(String(payload.name || ''))) {
    return { valid: false, error: 'Invalid characters in name.' };
  }
  if (/https?:\/\/|www\.|@/i.test(name)) {
    return { valid: false, error: 'Links and email addresses are not permitted in the name field.' };
  }
  const nameLetters = (name.match(/\p{L}/gu) || []).length;
  const nameDigits = (name.match(/\d/g) || []).length;
  if (nameLetters < 2 || nameDigits >= 4 || nameDigits > name.length * 0.3) {
    return { valid: false, error: 'Please enter your real full name.' };
  }
  if (PLACEHOLDER_NAMES.has(name.toLowerCase()) || isRandomGibberishText(name)) {
    return { valid: false, error: 'Please enter your valid full name.' };
  }

  // 2. Email validation (optional ONLY on Requirement / Ask Another Activity modals)
  const emailOptionalForm = formType === 'Tell Us Your Requirement' || formType === 'Ask for Another Activity';
  const isPlaceholderEmail = email === 'no-email@starline.customer' || email === 'not-provided@customer.com';

  if (!email || isPlaceholderEmail) {
    if (!emailOptionalForm) {
      return { valid: false, error: 'Please enter a valid email address.' };
    }
    email = 'no-email@starline.customer';
  } else {
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    if (email.length < 5 || email.length > 120 || !emailRegex.test(email) || email.includes('..') || /[\r\n\0]/.test(email)) {
      return { valid: false, error: 'Please enter a valid email address.' };
    }
    const emailDomain = email.split('@')[1] || '';
    const tld = emailDomain.split('.').pop() || '';
    if (tld.length < 2 || DISPOSABLE_EMAIL_DOMAINS.has(emailDomain)) {
      return { valid: false, error: 'Please use a genuine business or personal email address (temporary domains are blocked).' };
    }
  }

  // 3. Phone validation (strict Indian mobile + valid international E.164)
  const phoneCheck = validatePhoneNumber(rawPhone);
  if (!phoneCheck.valid) {
    return { valid: false, error: phoneCheck.error };
  }

  // 4. Project details / message validation
  const extraDetails = [];
  if (projectType) extraDetails.push(`Project Type: ${projectType}`);
  if (activities) extraDetails.push(`Activities Interested In: ${activities}`);
  if (availableLand) extraDetails.push(`Available Land: ${availableLand}`);

  if (extraDetails.length > 0) {
    const contextHeader = extraDetails.join(' | ');
    message = message ? `${contextHeader}\n\n${message}` : contextHeader;
  }

  const isEntryPopup = formType === 'Website Entry Popup';
  if (isEntryPopup && (!message || message.length < 10)) {
    message = 'Lead Source: Website Entry Popup (Landing Page Lead Capture)';
  }

  if (!message || message.length < 10) {
    return { valid: false, error: 'Please describe your project requirements or message (minimum 10 characters).' };
  }
  if (message.length > 2000) message = message.slice(0, 2000);

  if (!isEntryPopup) {
    const cleanMsgLower = message.toLowerCase().replace(/[.!?,\s]+/g, ' ').trim();
    const msgLetters = (message.match(/\p{L}/gu) || []).length;
    if (PLACEHOLDER_MESSAGES.has(cleanMsgLower) || msgLetters < 5 || isRandomGibberishText(message)) {
      return { valid: false, error: 'Please enter meaningful details about your adventure park or equipment enquiry.' };
    }
  }

  // 5. Heuristic Spam Analysis (scores suspicious links/keywords/timing)
  let spamScore = 0;
  const spamReasons = [];

  const urlMatches = message.match(/https?:\/\/|www\./gi) || [];
  if (urlMatches.length >= 2) {
    spamScore += 65;
    spamReasons.push('multiple_urls_in_message');
  } else if (urlMatches.length === 1) {
    spamScore += 30;
    spamReasons.push('url_in_message');
  }

  for (const pattern of SPAM_PHRASES) {
    if (pattern.test(message) || pattern.test(name)) {
      spamScore += 45;
      spamReasons.push('spam_keyword_match');
      break;
    }
  }

  const formElapsedMs = Number(payload.formElapsedMs);
  if (Number.isFinite(formElapsedMs) && formElapsedMs >= 0 && formElapsedMs < 1200) {
    spamScore += 30;
    spamReasons.push('ultra_fast_form_submission');
  }

  if (/<script|javascript:|onerror=|onload=/i.test(`${payload.name || ''} ${payload.message || ''}`)) {
    spamScore += 70;
    spamReasons.push('script_injection_pattern');
  }

  if (spamScore >= 60) {
    return {
      valid: false,
      isSpamRejected: true,
      spamScore,
      spamReasons,
      error: 'Your submission was flagged as automated spam and could not be processed.'
    };
  }

  const spamStatus = spamScore >= 25 ? 'suspicious' : 'clean';

  if (company.length > 120) company = company.slice(0, 120);
  if (location.length > 120) location = location.slice(0, 120);
  if (product.length > 120) product = product.slice(0, 120);

  return {
    valid: true,
    spamScore,
    spamStatus,
    spamReasons,
    data: {
      name,
      email,
      phone: rawPhone,
      normalizedPhone: phoneCheck.normalizedPhone,
      company,
      location,
      product,
      projectType,
      activities,
      availableLand,
      message,
      formType
    }
  };
}

// ============================================================
// 5. DUPLICATE EMAIL / PHONE / RAPID REPEAT DETECTION
// ============================================================
function pruneGuardStore(store, now) {
  let changed = false;
  for (const section of ['fingerprints', 'emails', 'phones']) {
    if (!store[section] || typeof store[section] !== 'object') {
      store[section] = {};
      changed = true;
      continue;
    }
    const maxAge = section === 'fingerprints' ? RAPID_REPEAT_WINDOW_MS : CONTACT_COOLDOWN_WINDOW_MS;
    for (const [k, entry] of Object.entries(store[section])) {
      if (!entry || !entry.timestamp || now - entry.timestamp > maxAge) {
        delete store[section][k];
        changed = true;
      }
    }
  }
  return changed;
}

function checkDuplicateContactSubmission({ email, normalizedPhone, message }) {
  const now = Date.now();
  const fpKey = sha256(`${email}|${normalizedPhone}|${String(message || '').slice(0, 80).toLowerCase()}`);
  const emailKey = (email && email !== 'no-email@starline.customer') ? sha256(email.toLowerCase()) : '';
  const phoneKey = normalizedPhone ? sha256(normalizedPhone) : '';

  const store = readJsonStore(FILES.submissionGuard, { fingerprints: {}, emails: {}, phones: {} });
  const changed = pruneGuardStore(store, now);
  if (changed) writeJsonStore(FILES.submissionGuard, store);

  const existingFp = memoryState.fingerprints.get(fpKey) || store.fingerprints[fpKey];
  if (existingFp && now - existingFp.timestamp < RAPID_REPEAT_WINDOW_MS) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existingFp.timestamp + RAPID_REPEAT_WINDOW_MS - now) / 1000));
    return {
      duplicate: true,
      reason: 'rapid_repeat_submission',
      retryAfterSeconds,
      error: 'A similar enquiry was just submitted. Please wait a few minutes before submitting again.'
    };
  }

  const existingPhone = phoneKey ? (memoryState.phones.get(phoneKey) || store.phones[phoneKey]) : null;
  if (existingPhone && now - existingPhone.timestamp < CONTACT_COOLDOWN_WINDOW_MS) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existingPhone.timestamp + CONTACT_COOLDOWN_WINDOW_MS - now) / 1000));
    return {
      duplicate: true,
      reason: 'duplicate_phone',
      retryAfterSeconds,
      error: 'An enquiry with this phone number was already received recently. Our team will reach out shortly.'
    };
  }

  const existingEmail = emailKey ? (memoryState.emails.get(emailKey) || store.emails[emailKey]) : null;
  if (existingEmail && now - existingEmail.timestamp < CONTACT_COOLDOWN_WINDOW_MS) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existingEmail.timestamp + CONTACT_COOLDOWN_WINDOW_MS - now) / 1000));
    return {
      duplicate: true,
      reason: 'duplicate_email',
      retryAfterSeconds,
      error: 'An enquiry with this email address was already received recently. Our team will reach out shortly.'
    };
  }

  return { duplicate: false };
}

function recordContactSubmission({ enquiryId, email, normalizedPhone, message }) {
  const now = Date.now();
  const fpKey = sha256(`${email}|${normalizedPhone}|${String(message || '').slice(0, 80).toLowerCase()}`);
  const emailKey = (email && email !== 'no-email@starline.customer') ? sha256(email.toLowerCase()) : '';
  const phoneKey = normalizedPhone ? sha256(normalizedPhone) : '';

  const entry = { enquiryId, timestamp: now };
  memoryState.fingerprints.set(fpKey, entry);
  if (emailKey) memoryState.emails.set(emailKey, entry);
  if (phoneKey) memoryState.phones.set(phoneKey, entry);

  const store = readJsonStore(FILES.submissionGuard, { fingerprints: {}, emails: {}, phones: {} });
  pruneGuardStore(store, now);
  store.fingerprints[fpKey] = entry;
  if (emailKey) store.emails[emailKey] = entry;
  if (phoneKey) store.phones[phoneKey] = entry;
  writeJsonStore(FILES.submissionGuard, store);
}

// ============================================================
// 6. EMAIL NOTIFICATION COOLDOWN & DEDUPLICATION
// ============================================================
function checkEmailNotificationCooldown({ enquiryId, email, normalizedPhone }) {
  const now = Date.now();

  if (enquiryId && memoryState.sentIds.has(enquiryId)) {
    return { allowed: false, reason: 'duplicate_enquiry_id' };
  }

  const store = readJsonStore(FILES.emailCooldowns, { sentIds: {}, contacts: {} });
  let changed = false;

  for (const [k, ts] of Object.entries(store.sentIds || {})) {
    if (!ts || now - ts > 24 * 60 * 60 * 1000) {
      delete store.sentIds[k];
      changed = true;
    }
  }
  for (const [k, ts] of Object.entries(store.contacts || {})) {
    if (!ts || now - ts > EMAIL_COOLDOWN_WINDOW_MS) {
      delete store.contacts[k];
      changed = true;
    }
  }
  if (changed) writeJsonStore(FILES.emailCooldowns, store);

  if (enquiryId && store.sentIds && store.sentIds[enquiryId]) {
    memoryState.sentIds.add(enquiryId);
    return { allowed: false, reason: 'duplicate_enquiry_id' };
  }

  const keys = [];
  if (email && email !== 'no-email@starline.customer') {
    keys.push(`email:${sha256(email.toLowerCase())}`);
  }
  if (normalizedPhone) {
    keys.push(`phone:${sha256(normalizedPhone)}`);
  }

  for (const key of keys) {
    const lastSent = memoryState.emailCooldowns.get(key) || (store.contacts && store.contacts[key]);
    if (lastSent && now - lastSent < EMAIL_COOLDOWN_WINDOW_MS) {
      return {
        allowed: false,
        reason: 'email_notification_cooldown',
        retryAfterSeconds: Math.max(1, Math.ceil((lastSent + EMAIL_COOLDOWN_WINDOW_MS - now) / 1000))
      };
    }
  }

  return { allowed: true };
}

function recordEmailNotificationSent({ enquiryId, email, normalizedPhone }) {
  const now = Date.now();
  if (enquiryId) memoryState.sentIds.add(enquiryId);

  const store = readJsonStore(FILES.emailCooldowns, { sentIds: {}, contacts: {} });
  store.sentIds = store.sentIds || {};
  store.contacts = store.contacts || {};

  if (enquiryId) store.sentIds[enquiryId] = now;
  if (email && email !== 'no-email@starline.customer') {
    const k = `email:${sha256(email.toLowerCase())}`;
    memoryState.emailCooldowns.set(k, now);
    store.contacts[k] = now;
  }
  if (normalizedPhone) {
    const k = `phone:${sha256(normalizedPhone)}`;
    memoryState.emailCooldowns.set(k, now);
    store.contacts[k] = now;
  }

  writeJsonStore(FILES.emailCooldowns, store);
}

// ============================================================
// 7. SPAM AUDIT LOGGING (PRIVACY-SAFE)
// ============================================================
function logBlockedSpamAttempt({ ip, reason, formType, email, phone, spamScore, reasons }) {
  try {
    const list = readJsonStore(FILES.spamLog, []);
    const entries = Array.isArray(list) ? list : [];
    entries.unshift({
      timestamp: new Date().toISOString(),
      ipHash: sha256(normalizeIp(ip)).slice(0, 16),
      reason: String(reason || 'blocked'),
      formType: String(formType || 'unknown').slice(0, 64),
      emailMasked: maskEmailForLog(email),
      phoneMasked: maskPhoneForLog(phone),
      spamScore: Number(spamScore || 0),
      reasons: Array.isArray(reasons) ? reasons : []
    });
    writeJsonStore(FILES.spamLog, entries.slice(0, 500));
  } catch (err) {
    // Non-fatal
  }
}

module.exports = {
  ENQUIRY_WINDOW_MS,
  ENQUIRY_MAX_REQUESTS,
  setAdminFirestore,
  getTurnstileConfig,
  extractTurnstileToken,
  verifyTurnstileToken,
  checkHoneypot,
  checkEnquiryRateLimitDistributed,
  validatePhoneNumber,
  validateAndAnalyzeEnquiry,
  checkDuplicateContactSubmission,
  recordContactSubmission,
  checkEmailNotificationCooldown,
  recordEmailNotificationSent,
  logBlockedSpamAttempt
};
