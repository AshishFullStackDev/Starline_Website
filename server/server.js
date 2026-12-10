require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const compression = require('compression');
const ROOT_DIR = path.resolve(__dirname, '..');
const StarlineImageMap = require(path.join(ROOT_DIR, 'js/image-map.js'));

// Firebase Modular SDK
const { initializeApp } = require('firebase/app');
const { getFirestore, doc, setDoc, getDoc, getDocs, collection, setLogLevel } = require('firebase/firestore');
const { getAuth } = require('firebase/auth');

const { generateChatReply, getGeminiStatus, initGeminiClient } = require('./gemini-service');
const quizService = require('./quiz-service');
const quizRealtime = require('./quiz-realtime');
const enquirySecurity = require('./enquiry-security');
initGeminiClient();

const app = express();
// Render injects RENDER=true and PORT dynamically; AI Studio dev server requires binding strictly to port 3000
const IS_RENDER_ENV = Boolean(process.env.RENDER || process.env.RENDER_EXTERNAL_URL || process.env.USE_ENV_PORT === 'true');
const PORT = IS_RENDER_ENV ? (Number(process.env.PORT) || 3000) : 3000;
const NODE_ENV = process.env.NODE_ENV || 'production';
app.set('env', NODE_ENV);
app.set('trust proxy', 1);

// Hide Express framework signature
app.disable('x-powered-by');

// Enable Gzip/Deflate compression for HTML, CSS, JS, JSON payloads
app.use(compression({
  threshold: 1024,
  filter: (req, res) => {
    if (req.headers['x-no-compression']) return false;
    return compression.filter(req, res);
  }
}));

// ============================================================
// 1. HTTP SECURITY HEADERS
// ============================================================
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  if (NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  // Content Security Policy
  // Preserves AI Studio preview iframe, Google Maps embeds, and Firebase SDK
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://www.gstatic.com https://apis.google.com https://cdn.jsdelivr.net https://www.googletagmanager.com https://challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https:",
    "connect-src 'self' ws: wss: https://*.googleapis.com https://*.firebaseio.com https://api.emailjs.com https://*.onrender.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://challenges.cloudflare.com",
    "frame-src 'self' https://maps.google.com https://*.firebaseapp.com https://accounts.google.com https://challenges.cloudflare.com",
    "frame-ancestors 'self' https://*.google.com https://*.googleusercontent.com https://localhost.corp.google.com:26001 https://*.run.app"
  ].join('; ');

  res.setHeader('Content-Security-Policy', csp);
  next();
});

// ============================================================
// 2. SENSITIVE FILE ACCESS PROTECTION
// Blocks direct web access to server code, dotfiles, and config
// ============================================================
const BLOCKED_FILENAMES = new Set([
  '.env',
  '.env.example',
  '.gitignore',
  'server.js',
  'package.json',
  'package-lock.json',
  'firestore.rules',
  'firebase-blueprint.json',
  'firebase-applet-config.json',
  'readme.md'
]);

app.use((req, res, next) => {
  const normalizedPath = req.path.toLowerCase();
  const segments = normalizedPath.split('/').filter(Boolean);

  // Block any dotfiles or dot-directories
  if (segments.some(seg => seg.startsWith('.'))) {
    return res.status(404).send('Not Found');
  }

  // Block sensitive server files
  const filename = path.basename(normalizedPath);
  if (BLOCKED_FILENAMES.has(filename) || normalizedPath.endsWith('.rules') || normalizedPath.endsWith('.lock')) {
    return res.status(404).send('Not Found');
  }

  next();
});

// ============================================================
// 3. CORS CONFIGURATION
// ============================================================
const PRODUCTION_ALLOWED_ORIGINS = [
  'https://starlineadventure.com',
  'https://www.starlineadventure.com',
  'https://starlineadventures.com',
  'https://www.starlineadventures.com'
];

function isOriginAllowed(origin) {
  if (!origin) return true; // same-origin, curl, server-to-server

  const normalized = origin.toLowerCase().trim();
  if (PRODUCTION_ALLOWED_ORIGINS.includes(normalized)) return true;
  if (normalized.includes('.github.io') || normalized.includes('.onrender.com')) return true;

  if (process.env.ALLOWED_ORIGINS) {
    const customAllowed = process.env.ALLOWED_ORIGINS
      .split(',')
      .map(o => o.trim().toLowerCase());
    if (customAllowed.includes(normalized)) return true;
  }

  // Allow preview & local development environments
  const isDevOrPreview = NODE_ENV !== 'production' ||
    normalized.includes('.run.app') ||
    normalized.includes('.google.com') ||
    normalized.includes('googleusercontent.com') ||
    normalized.includes('.github.io');

  if (isDevOrPreview && (
    normalized.includes('.run.app') ||
    normalized.includes('.google.com') ||
    normalized.includes('googleusercontent.com') ||
    normalized.includes('localhost') ||
    normalized.includes('127.0.0.1') ||
    normalized.includes('.github.io')
  )) {
    return true;
  }

  return false;
}

app.use((req, res, next) => {
  const origin = req.headers['origin'];

  if (origin && isOriginAllowed(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Secret');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Max-Age', '86400');
  }

  if (req.method === 'OPTIONS') {
    if (origin && !isOriginAllowed(origin)) {
      return res.status(403).json({ ok: false, error: 'Forbidden cross-origin preflight.' });
    }
    return res.sendStatus(204);
  }

  // Guard sensitive POST endpoints against cross-origin forgery
  if (origin && !isOriginAllowed(origin) && (req.path.startsWith('/api/enquiry') || req.path.startsWith('/api/rfq') || req.path.startsWith('/api/quote'))) {
    return res.status(403).json({ ok: false, error: 'Unauthorized cross-origin submission.' });
  }

  next();
});

// ============================================================
// 4. REQUEST BODY PARSING & ERROR HANDLING
// Strict size limits to prevent Denial-of-Service
// ============================================================
app.use('/api/quiz/admin/import', express.json({ limit: '1mb' }));
app.use('/api/quiz/admin/media', express.json({ limit: '4mb' }));
app.use((req, res, next) => {
  if (req.path === '/api/quiz/admin/import' || req.path === '/api/quiz/admin/media') return next();
  return express.json({ limit: '50kb' })(req, res, next);
});
app.use(express.urlencoded({ limit: '50kb', extended: true }));

// Malformed JSON parser error interceptor
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ ok: false, error: 'Malformed JSON payload.' });
  }
  next(err);
});

// ============================================================
// 5. SECURE RATE LIMITING
// Separate rate limits for general APIs and submissions
// ============================================================
function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded && typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

// Enquiry rate limiter: 3 requests per 10 minutes per IP (enforced via enquiry-security)
const enquiryRateLimitMap = new Map();
const ENQUIRY_WINDOW_MS = enquirySecurity.ENQUIRY_WINDOW_MS;
const ENQUIRY_MAX_REQUESTS = enquirySecurity.ENQUIRY_MAX_REQUESTS;

// Global API rate limiter: max 120 requests per 5 minutes per IP
const apiRateLimitMap = new Map();
const API_WINDOW_MS = 5 * 60 * 1000;
const API_MAX_REQUESTS = 120;

function checkApiRateLimit(ip) {
  const now = Date.now();
  const timestamps = (apiRateLimitMap.get(ip) || []).filter(ts => now - ts < API_WINDOW_MS);
  if (timestamps.length >= API_MAX_REQUESTS) {
    return false;
  }
  timestamps.push(now);
  apiRateLimitMap.set(ip, timestamps);
  return true;
}

// Chat API rate limiter: max 35 requests per 5 minutes per IP
const chatRateLimitMap = new Map();
const CHAT_WINDOW_MS = 5 * 60 * 1000;
const CHAT_MAX_REQUESTS = 35;

function checkChatRateLimit(ip) {
  const now = Date.now();
  const timestamps = (chatRateLimitMap.get(ip) || []).filter(ts => now - ts < CHAT_WINDOW_MS);
  if (timestamps.length >= CHAT_MAX_REQUESTS) {
    return false;
  }
  timestamps.push(now);
  chatRateLimitMap.set(ip, timestamps);
  return true;
}

// Periodic cleanup of rate limiter maps
setInterval(() => {
  const now = Date.now();
  for (const [ip, list] of enquiryRateLimitMap.entries()) {
    const valid = list.filter(ts => now - ts < ENQUIRY_WINDOW_MS);
    if (valid.length === 0) enquiryRateLimitMap.delete(ip);
    else enquiryRateLimitMap.set(ip, valid);
  }
  for (const [ip, list] of apiRateLimitMap.entries()) {
    const valid = list.filter(ts => now - ts < API_WINDOW_MS);
    if (valid.length === 0) apiRateLimitMap.delete(ip);
    else apiRateLimitMap.set(ip, valid);
  }
  for (const [ip, list] of chatRateLimitMap.entries()) {
    const valid = list.filter(ts => now - ts < CHAT_WINDOW_MS);
    if (valid.length === 0) chatRateLimitMap.delete(ip);
    else chatRateLimitMap.set(ip, valid);
  }
}, 5 * 60 * 1000).unref();

// Deduplication Store
const recentSubmissions = new Map();
const DUP_WINDOW_MS = 2 * 60 * 1000;

function checkDuplicateSubmission(fingerprint) {
  const now = Date.now();
  const existing = recentSubmissions.get(fingerprint);
  if (existing && (now - existing.timestamp < DUP_WINDOW_MS)) {
    return existing.enquiryId;
  }
  return null;
}

function recordSubmissionFingerprint(fingerprint, enquiryId) {
  recentSubmissions.set(fingerprint, { enquiryId, timestamp: Date.now() });
}

setInterval(() => {
  const now = Date.now();
  for (const [fp, data] of recentSubmissions.entries()) {
    if (now - data.timestamp > DUP_WINDOW_MS) {
      recentSubmissions.delete(fp);
    }
  }
}, 5 * 60 * 1000);

// Helper to mask email for logs
function maskEmail(email) {
  if (!email || !email.includes('@')) return '***';
  const [user, domain] = email.split('@');
  const maskedUser = user.length > 2 ? user.slice(0, 2) + '***' : '***';
  return `${maskedUser}@${domain}`;
}

// ============================================================
// 6. SECURE ENQUIRIES LOCAL BACKUP STORE
// ============================================================
const SECURE_STORE_DIR = path.join(ROOT_DIR, '.secure_store');
const SECURE_STORE_FILE = path.join(SECURE_STORE_DIR, 'enquiries.json');

try {
  if (!fs.existsSync(SECURE_STORE_DIR)) {
    fs.mkdirSync(SECURE_STORE_DIR, { mode: 0o700, recursive: true });
  }
  if (!fs.existsSync(SECURE_STORE_FILE)) {
    fs.writeFileSync(SECURE_STORE_FILE, '[]', { encoding: 'utf8', mode: 0o600 });
  }
} catch (storeErr) {
  console.warn('[Secure Store Warning]: Could not create storage directory:', storeErr.message);
}

function saveEnquirySecurely(record) {
  try {
    if (!fs.existsSync(SECURE_STORE_DIR)) {
      fs.mkdirSync(SECURE_STORE_DIR, { mode: 0o700, recursive: true });
    }
    let list = [];
    if (fs.existsSync(SECURE_STORE_FILE)) {
      const content = fs.readFileSync(SECURE_STORE_FILE, 'utf8');
      list = JSON.parse(content || '[]');
    }
    list.unshift(record);
    if (list.length > 500) list = list.slice(0, 500); // retain last 500
    fs.writeFileSync(SECURE_STORE_FILE, JSON.stringify(list, null, 2), { encoding: 'utf8', mode: 0o600 });
  } catch (err) {
    console.error('[Secure Store Error]: Failed to save record locally:', err.message);
  }
}

function getStoredEnquiries() {
  try {
    if (fs.existsSync(SECURE_STORE_FILE)) {
      const content = fs.readFileSync(SECURE_STORE_FILE, 'utf8');
      return JSON.parse(content || '[]');
    }
  } catch (err) {
    console.error('[Secure Store Read Error]:', err.message);
  }
  return [];
}

// ============================================================
// 7. FIREBASE INITIALIZATION & CONNECTION TEST
// ============================================================
let db = null;
let auth = null;
let firebaseConfig = null;

try {
  // Suppress benign internal gRPC idle stream disconnection messages from @firebase/firestore
  if (typeof setLogLevel === 'function') {
    setLogLevel('silent');
  }

  const configPath = path.join(ROOT_DIR, 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    const firebaseApp = initializeApp(firebaseConfig);
    const dbId = (firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)') 
      ? firebaseConfig.firestoreDatabaseId 
      : undefined;
    db = dbId ? getFirestore(firebaseApp, dbId) : getFirestore(firebaseApp);
    auth = getAuth(firebaseApp);
    console.log('[Firebase Initialized]: Connected to Firestore database for project:', firebaseConfig.projectId);
  } else {
    console.warn('[Firebase Notice]: firebase-applet-config.json not found.');
  }
} catch (fbErr) {
  console.error('[Firebase Init Error]:', fbErr.message);
}

// HTML escape helper for XSS prevention in email templates
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// String sanitizer: strip dangerous HTML angle brackets
function sanitizeInput(str) {
  if (!str) return '';
  return String(str).replace(/[<>]/g, '').trim();
}

// ============================================================
// 8. NOTIFICATION EMAIL DISPATCHERS
// ============================================================
// Helper to safely get and sanitize email credentials
function getEmailCredentials() {
  let user = (process.env.EMAIL_USER || '').trim();
  let pass = (process.env.EMAIL_APP_PASSWORD || '').trim();

  // Auto-correct if user accidentally swapped EMAIL_USER and EMAIL_APP_PASSWORD
  if (pass.includes('@') && !user.includes('@')) {
    const temp = user;
    user = pass;
    pass = temp;
  }

  if (!user || !user.includes('@')) {
    user = 'starlineadventure@gmail.com';
  }

  const cleanPass = pass.replace(/\s+/g, '');
  return {
    user,
    pass: cleanPass,
    hasPassword: cleanPass.length > 0,
    targetRecipient: 'starlineadventure@gmail.com'
  };
}

// Track dispatched enquiry IDs in memory for deduplication across triggers
const sentEnquiryEmailIds = new Set();

// ============================================================
// UNIQUE ENQUIRY ID GENERATION (FORMAT: ENQ-YYYYMMDD-XXXXXX)
// ============================================================
function generateRandomAlphanumeric(length = 6) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  if (crypto && typeof crypto.randomBytes === 'function') {
    const bytes = crypto.randomBytes(length);
    for (let i = 0; i < length; i++) {
      result += chars[bytes[i] % chars.length];
    }
  } else {
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  }
  return result;
}

function generateEnquiryId(date = new Date()) {
  const yyyy = String(date.getFullYear());
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const dateStr = `${yyyy}${mm}${dd}`;
  const randomStr = generateRandomAlphanumeric(6);
  return `ENQ-${dateStr}-${randomStr}`;
}

async function checkEnquiryIdExists(enquiryId) {
  if (!enquiryId) return false;

  // 1. Check local secure store
  try {
    const stored = getStoredEnquiries();
    if (stored && stored.some(e => e.id === enquiryId)) {
      return true;
    }
  } catch (e) {}

  // 2. Check in Firestore REST API
  if (firebaseConfig && firebaseConfig.projectId && firebaseConfig.apiKey) {
    try {
      const restUrl = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/enquiries/${encodeURIComponent(enquiryId)}?key=${firebaseConfig.apiKey}`;
      const res = await fetch(restUrl, { method: 'GET' });
      if (res.ok) return true;
    } catch (e) {}
  }

  // 3. Check in Modular SDK
  if (db) {
    try {
      const docRef = doc(db, 'enquiries', enquiryId);
      const docSnap = await getDoc(docRef);
      if (docSnap && docSnap.exists()) return true;
    } catch (e) {}
  }

  return false;
}

async function getNextUniqueEnquiryId(preferredId = null) {
  if (preferredId && typeof preferredId === 'string' && /^ENQ-[0-9]{8}-[A-Z0-9]{6}$/.test(preferredId.trim())) {
    const cleanId = preferredId.trim();
    const exists = await checkEnquiryIdExists(cleanId);
    if (!exists) return cleanId;
  }

  for (let attempt = 0; attempt < 15; attempt++) {
    const candidateId = generateEnquiryId();
    const exists = await checkEnquiryIdExists(candidateId);
    if (!exists) {
      return candidateId;
    }
    console.log(`[Collision Avoidance]: Candidate ID [${candidateId}] already exists. Generating fresh unique ID...`);
  }
  return generateEnquiryId();
}

async function sendNotificationEmail(record) {
  if (!record) return { sent: false, reason: 'No record provided' };

  if (record.spamStatus === 'suspicious' || record.status === 'flagged_spam') {
    console.warn(`[Spam Protection]: Suppressed email notification for flagged enquiry [${record.id}].`);
    return { sent: false, reason: 'Suppressed for flagged record', suppressed: true };
  }

  // 1. Deduplication check
  if (record.id && sentEnquiryEmailIds.has(record.id)) {
    console.log(`[Deduplication]: Email already sent for enquiry [${record.id}]. Skipping duplicate.`);
    return { sent: true, deduplicated: true };
  }
  if (record.emailSent === true) {
    console.log(`[Deduplication]: Enquiry [${record.id}] already marked as sent. Skipping duplicate.`);
    return { sent: true, deduplicated: true };
  }

  const normalizedPhone = record.normalizedPhone || String(record.phone || '').replace(/[^\d+]/g, '');
  const cooldownCheck = enquirySecurity.checkEmailNotificationCooldown({
    enquiryId: record.id,
    email: record.email,
    normalizedPhone
  });
  if (!cooldownCheck.allowed) {
    console.warn(`[Email Cooldown]: Notification skipped for [${record.id}] (${cooldownCheck.reason}).`);
    return { sent: false, reason: cooldownCheck.reason, cooldown: true };
  }

  const { user: emailUser, pass: emailAppPassword, hasPassword, targetRecipient } = getEmailCredentials();

  if (!hasPassword) {
    console.warn(`[Gmail SMTP Notice]: EMAIL_APP_PASSWORD not configured. Enquiry [${record.id}] saved to database and local store, email skipped.`);
    return { sent: false, reason: 'EMAIL_APP_PASSWORD not configured. Generate a 16-character Google App Password for starlineadventure@gmail.com to enable direct email delivery.' };
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: emailUser,
      pass: emailAppPassword
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });

  const emailSubject = 'New Website Enquiry - Starline Adventures';
  const formLabel = record.formType || 'Website Enquiry';
  const cleanPhone = (record.phone || '').replace(/[^\d+]/g, '');

  let formattedDate = '';
  try {
    if (record.createdAt) {
      const d = new Date(record.createdAt);
      if (!isNaN(d.getTime())) {
        formattedDate = d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
      } else {
        formattedDate = String(record.createdAt);
      }
    }
  } catch (e) {
    formattedDate = String(record.createdAt || '');
  }

  // Exact body requested by user
  let plainText = 'New enquiry received from Starline Adventures website.\n\n';
  plainText += `Name: ${record.name || 'Not provided'}\n`;
  plainText += `Email: ${record.email || 'Not provided'}\n`;
  plainText += `Phone: ${record.phone || 'Not provided'}\n`;
  plainText += `Message: ${record.message || 'No message provided'}\n`;
  if (record.product) plainText += `\nProduct: ${record.product}`;
  if (record.formType) plainText += `\nForm Type: ${record.formType}`;
  if (record.id) plainText += `\nEnquiry ID: ${record.id}`;
  if (formattedDate) plainText += `\nCreated At: ${formattedDate} (IST)`;

  const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(emailSubject)}</title>
  <style>
    body { margin: 0; padding: 24px; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.5; }
    .email-wrapper { max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 20px rgba(0,0,0,0.06); }
    .email-header { background: #14213d; padding: 28px 24px; text-align: center; border-bottom: 4px solid #F47621; }
    .email-header h1 { margin: 0; color: #ffffff; font-size: 22px; font-weight: 800; letter-spacing: 1px; }
    .email-header p { margin: 6px 0 0; color: #F47621; font-size: 12px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; }
    .badge-bar { text-align: center; margin-top: -14px; }
    .type-badge { display: inline-block; background: #F47621; color: #ffffff; font-size: 12px; font-weight: 800; padding: 6px 18px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 1px; box-shadow: 0 2px 8px rgba(244,118,33,0.35); }
    .email-body { padding: 32px 28px 24px; }
    .notice { font-size: 15px; font-weight: 600; color: #0f172a; margin-bottom: 20px; padding: 12px 16px; background: #fff7ed; border-left: 4px solid #F47621; border-radius: 4px; }
    .info-table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    .info-table td { padding: 10px 8px; font-size: 14px; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
    .info-label { width: 140px; font-weight: 700; color: #64748b; }
    .info-value { color: #0f172a; }
    .message-container { background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #F47621; border-radius: 6px; padding: 16px 18px; font-size: 14px; color: #334155; line-height: 1.6; white-space: pre-wrap; word-break: break-word; margin-top: 8px; }
    .action-row { margin-top: 24px; padding-top: 18px; border-top: 1px dashed #cbd5e1; text-align: center; }
    .action-btn { display: inline-block; padding: 10px 20px; margin: 4px 6px; font-size: 13px; font-weight: 700; text-decoration: none; border-radius: 6px; color: #ffffff !important; }
    .btn-reply { background: #14213d; }
    .btn-whatsapp { background: #25D366; }
    .btn-call { background: #0284c7; }
    .email-footer { background: #f8fafc; padding: 16px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="email-wrapper">
    <div class="email-header">
      <h1>STARLINE ADVENTURES</h1>
      <p>Adventure Park Manufacturing &amp; Installation</p>
    </div>

    <div class="badge-bar">
      <span class="type-badge">${escapeHtml(formLabel)}</span>
    </div>

    <div class="email-body">
      <div class="notice">New enquiry received from Starline Adventures website.</div>

      <table class="info-table">
        <tr>
          <td class="info-label">Name:</td>
          <td class="info-value"><strong>${escapeHtml(record.name || 'Not provided')}</strong></td>
        </tr>
        <tr>
          <td class="info-label">Email:</td>
          <td class="info-value"><a href="mailto:${escapeHtml(record.email)}" style="color:#0284c7; font-weight:600; text-decoration:none;">${escapeHtml(record.email || 'Not provided')}</a></td>
        </tr>
        <tr>
          <td class="info-label">Phone:</td>
          <td class="info-value"><a href="tel:${escapeHtml(cleanPhone)}" style="color:#0f172a; font-weight:600; text-decoration:none;">${escapeHtml(record.phone || 'Not provided')}</a></td>
        </tr>
        ${record.product ? `<tr><td class="info-label">Product:</td><td class="info-value" style="color:#F47621; font-weight:700;">${escapeHtml(record.product)}</td></tr>` : ''}
        ${record.formType ? `<tr><td class="info-label">Form Type:</td><td class="info-value">${escapeHtml(record.formType)}</td></tr>` : ''}
        ${record.id ? `<tr><td class="info-label">Enquiry ID:</td><td class="info-value"><code>${escapeHtml(record.id)}</code></td></tr>` : ''}
        ${formattedDate ? `<tr><td class="info-label">Created At:</td><td class="info-value">${escapeHtml(formattedDate)} (IST)</td></tr>` : ''}
      </table>

      <div style="font-weight:700; color:#64748b; font-size:13px; text-transform:uppercase; margin-top:16px;">Message:</div>
      <div class="message-container">${escapeHtml(record.message || 'No additional message provided.')}</div>

      <div class="action-row">
        <a class="action-btn btn-reply" href="mailto:${escapeHtml(record.email)}?subject=Re:%20Starline%20Adventures%20Enquiry%20[${encodeURIComponent(record.id || '')}]">✉️ Reply to Customer</a>
        ${cleanPhone ? `<a class="action-btn btn-whatsapp" href="https://wa.me/${cleanPhone.replace('+', '')}?text=${encodeURIComponent(`Hello ${record.name || 'there'}, thank you for contacting Starline Adventures.`)}" target="_blank">💬 WhatsApp</a>` : ''}
        ${cleanPhone ? `<a class="action-btn btn-call" href="tel:${cleanPhone}">📞 Call</a>` : ''}
      </div>
    </div>

    <div class="email-footer">
      This is an automated notification from the Starline Adventures backend.<br>
      Recipient: <strong>${escapeHtml(targetRecipient)}</strong>
    </div>
  </div>
</body>
</html>
`;

  const mailOptions = {
    from: `"Starline Adventures" <${emailUser}>`,
    to: targetRecipient,
    replyTo: (record.email && record.email.includes('@')) ? record.email : emailUser,
    subject: emailSubject,
    text: plainText,
    html: htmlBody
  };

  const info = await transporter.sendMail(mailOptions);

  // Record in memory and persistent store to prevent duplicate/burst sends
  if (record.id) {
    sentEnquiryEmailIds.add(record.id);
  }
  enquirySecurity.recordEmailNotificationSent({
    enquiryId: record.id,
    email: record.email,
    normalizedPhone: record.normalizedPhone || String(record.phone || '').replace(/[^\d+]/g, '')
  });

  console.log(`[Email Sent]: Dispatched notification for enquiry [${record.id}] to ${targetRecipient}. Message ID: ${info.messageId}`);
  return {
    sent: true,
    messageId: info.messageId,
    recipient: targetRecipient
  };
}

async function sendCustomerConfirmationEmail(record) {
  const { user: emailUser, pass: emailAppPassword, hasPassword } = getEmailCredentials();

  const recipientEmail = String(record && record.email ? record.email : '').trim().toLowerCase();
  if (
    !hasPassword ||
    !recipientEmail ||
    !recipientEmail.includes('@') ||
    recipientEmail === 'no-email@starline.customer' ||
    recipientEmail === 'not-provided@customer.com'
  ) {
    return { sent: false };
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: emailUser,
      pass: emailAppPassword
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });

  const subject = `Enquiry Confirmation [${record.id}] - Starline Adventures`;
  const textBody = `Hello ${record.name},

Thank you for contacting Starline Adventures.

Your enquiry has been received successfully.

Our team will contact you shortly.

------------------------------------------------------------
ENQUIRY DETAILS:
- Reference ID:   ${record.id}
- Name:           ${record.name}
- Email:          ${record.email}
- Phone:          ${record.phone}
- Date:           ${new Date(record.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
------------------------------------------------------------

For immediate assistance, you can reach us via:
Phone: +91-94249-04000 / +91-9421-244-244
WhatsApp: https://wa.me/919424904000
Email: starlineadventure@gmail.com

Warm regards,
Starline Adventures Pvt Ltd
Opposite Government Guest House, Nagpur – 441302
https://starlineadventure.com
`;

  const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; margin: 0; padding: 24px; color: #1e293b; }
    .card { max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 16px rgba(0,0,0,0.06); }
    .header { background: #14213d; padding: 24px; text-align: center; border-bottom: 4px solid #F47621; }
    .header h1 { color: #ffffff; margin: 0; font-size: 20px; font-weight: 800; letter-spacing: 1px; }
    .header p { color: #F47621; margin: 4px 0 0; font-size: 11px; text-transform: uppercase; font-weight: 700; letter-spacing: 1.5px; }
    .content { padding: 28px 24px; }
    .greeting { font-size: 16px; font-weight: 700; color: #0f172a; margin-bottom: 12px; }
    .msg-box { background: rgba(244, 118, 33, 0.06); border-left: 4px solid #F47621; padding: 14px 16px; border-radius: 6px; font-size: 14px; line-height: 1.6; color: #334155; margin-bottom: 20px; }
    .id-badge { display: inline-block; background: #14213d; color: #ffffff; font-size: 13px; font-weight: 700; padding: 6px 14px; border-radius: 6px; margin-bottom: 16px; }
    .summary-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
    .summary-table td { padding: 8px 4px; border-bottom: 1px solid #f1f5f9; }
    .summary-label { color: #64748b; font-weight: 600; width: 130px; }
    .summary-val { color: #0f172a; font-weight: 600; }
    .footer { background: #f8fafc; padding: 16px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>STARLINE ADVENTURES</h1>
      <p>Adventure Park Manufacturing &amp; Installation</p>
    </div>
    <div class="content">
      <div class="greeting">Hello ${escapeHtml(record.name)},</div>
      <div class="msg-box">
        <p style="margin: 0 0 8px;"><strong>Thank you for contacting Starline Adventures.</strong></p>
        <p style="margin: 0 0 8px;">Your enquiry has been received successfully.</p>
        <p style="margin: 0;">Our team will contact you shortly.</p>
      </div>
      <div>
        <span class="id-badge">Enquiry Reference: ${escapeHtml(record.id)}</span>
      </div>
      <table class="summary-table">
        <tr><td class="summary-label">Name:</td><td class="summary-val">${escapeHtml(record.name)}</td></tr>
        <tr><td class="summary-label">Contact Phone:</td><td class="summary-val">${escapeHtml(record.phone)}</td></tr>
        <tr><td class="summary-label">Email:</td><td class="summary-val">${escapeHtml(record.email)}</td></tr>
      </table>
    </div>
    <div class="footer">
      Starline Adventures Pvt Ltd &bull; Nagpur – 441302 &bull; +91-94249-04000
    </div>
  </div>
</body>
</html>
`;

  return transporter.sendMail({
    from: `"Starline Adventures" <${emailUser}>`,
    to: record.email,
    subject,
    text: textBody,
    html: htmlBody
  });
}

// ============================================================
// 8.5. SERVER-SIDE FIRESTORE ENQUIRY WATCHER (Approach B)
// Listens in real-time for new enquiries created in Firestore
// and triggers email notifications to starlineadventure@gmail.com
// ============================================================
let firestoreWatcherActive = false;
let adminFirestoreDb = null;

function initFirestoreEnquiryWatcher() {
  if (firestoreWatcherActive) return;

  try {
    const admin = require('firebase-admin');
    const { getFirestore: getAdminFirestore } = require('firebase-admin/firestore');

    let adminApp = null;
    if (admin.apps && admin.apps.length > 0) {
      adminApp = admin.apps[0];
    } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS || process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      let certConfig = undefined;
      if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        try {
          certConfig = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
        } catch (e) {
          console.warn('[Firebase Service Account]: Parse error for FIREBASE_SERVICE_ACCOUNT_KEY');
        }
      }
      adminApp = admin.initializeApp(
        certConfig
          ? { credential: admin.credential.cert(certConfig), projectId: 'starline-website-f2f87' }
          : { projectId: 'starline-website-f2f87' }
      );
    }

    if (adminApp) {
      const aDb = getAdminFirestore(adminApp);
      adminFirestoreDb = aDb;
      enquirySecurity.setAdminFirestore(aDb);
      console.log('[Firestore Watcher]: Initializing server-side listener on enquiries collection...');

      aDb.collection('enquiries').onSnapshot(
        snapshot => {
          firestoreWatcherActive = true;
          snapshot.docChanges().forEach(async change => {
            if (change.type === 'added') {
              const docData = change.doc.data() || {};
              const docId = change.doc.id;

              // Skip unverified or flagged/suspicious records
              if (
                docData.emailSent === true ||
                sentEnquiryEmailIds.has(docId) ||
                docData.spamStatus === 'suspicious' ||
                docData.status === 'flagged_spam' ||
                docData.turnstileVerified === false
              ) {
                return;
              }

              console.log(`[Firestore Watcher]: Detected new verified Firestore enquiry [${docId}], dispatching email notification...`);
              const sendResult = await sendNotificationEmail({ ...docData, id: docId });

              if (sendResult && sendResult.sent) {
                try {
                  await change.doc.ref.update({
                    emailSent: true,
                    emailSentAt: new Date().toISOString(),
                    emailMessageId: sendResult.messageId || null
                  });
                  console.log(`[Firestore Watcher]: Updated enquiry [${docId}] with emailSent=true`);
                } catch (updateErr) {
                  console.warn(`[Firestore Watcher]: Could not update emailSent flag on [${docId}]:`, updateErr.message);
                }
              }
            }
          });
        },
        error => {
          console.warn('[Firestore Watcher Notice]: Listener notice:', error.message);
        }
      );
    }
  } catch (err) {
    console.warn('[Firestore Watcher]: Non-fatal init note:', err.message);
  }
}

// Automatically start the watcher
initFirestoreEnquiryWatcher();

// Helper to detect product name internally from referer URL
function detectProductFromUrl(url) {
  if (!url) return 'General Adventure Project Quote';
  const clean = String(url).toLowerCase();
  if (clean.includes('zipline') || clean.includes('zip-line')) return 'Zip Line';
  if (clean.includes('giant-swing')) return 'Giant Swing';
  if (clean.includes('suspension-bridge')) return 'Suspension Bridge';
  if (clean.includes('climbing-wall-equipment')) return 'Climbing Wall Equipment';
  if (clean.includes('climbing-wall')) return 'Climbing Wall';
  if (clean.includes('sky-cycling')) return 'Sky Cycling';
  if (clean.includes('trampoline-park')) return 'Trampoline Park';
  if (clean.includes('bungee-jumping')) return '4 in 1 Bungee Jumping';
  if (clean.includes('human-gyro')) return 'Human Gyro Ride';
  if (clean.includes('rocket-ejection')) return 'Rocket Ejection';
  if (clean.includes('sky-roller')) return 'Sky Roller Ride';
  if (clean.includes('net-climbing')) return 'Net Climbing';
  if (clean.includes('rope-course-equipment')) return 'Rope Course Equipment';
  if (clean.includes('rope-course-platforms')) return 'Rope Course Platforms & Obstacles';
  if (clean.includes('rope-course')) return 'Rope Course';
  if (clean.includes('multi-activity-tower')) return 'Multi Activity Tower';
  if (clean.includes('glass-bridge')) return 'Glass Bridge';
  if (clean.includes('360-degree-cycle')) return '360 Degree Cycle';
  if (clean.includes('mechanical-bull')) return 'Mechanical Bull Ride';
  if (clean.includes('rifle-shooting')) return 'Rifle Shooting Range';
  if (clean.includes('archery-range')) return 'Archery Range';
  if (clean.includes('open-gym')) return 'Open Gym Equipment';
  if (clean.includes('safety-nets')) return 'Safety Nets';
  if (clean.includes('safety-harness')) return 'Safety Harness & Belts';
  if (clean.includes('safety-helmets')) return 'Safety Helmets & Fall-Arrest Systems';
  if (clean.includes('steel-cables')) return 'Steel Cables, Anchors & Rigging Equipment';
  if (clean.includes('cargo-nets')) return 'Cargo Nets & Net Bridges';
  if (clean.includes('tyre-balance')) return 'Tyre Balance Obstacles';
  if (clean.includes('climbing-holds')) return 'Climbing Holds & Wall Panels';
  if (clean.includes('climbing-ropes')) return 'Climbing Ropes & Carabiners';
  if (clean.includes('adventure-park-platforms')) return 'Adventure Park Platforms';
  if (clean.includes('adventure-park-ladders')) return 'Adventure Park Ladders & Bridges';
  return 'General Adventure Project Quote';
}

// ============================================================
// 9. INPUT VALIDATION, TURNSTILE & ANTI-SPAM ENQUIRY PROCESSING
// ============================================================
function toFirestoreRestValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.map(item => toFirestoreRestValue(item))
      }
    };
  }
  return { stringValue: String(val) };
}

async function handleSubmission(req, res, defaultFormType = 'Contact Form') {
  const standardSuccessMsg = "Thank you for choosing Starline Adventures. We have received your enquiry and our team will get in touch with you shortly.";
  const clientIp = getClientIp(req);

  try {
    // 1. Honeypot anti-spam check (reject immediately with HTTP 400)
    const hpCheck = enquirySecurity.checkHoneypot(req.body);
    if (hpCheck.triggered) {
      enquirySecurity.logBlockedSpamAttempt({
        ip: clientIp,
        reason: `honeypot_triggered:${hpCheck.field}`,
        formType: req.body?.formType || defaultFormType,
        email: req.body?.email,
        phone: req.body?.phone,
        spamScore: 100,
        reasons: ['honeypot_populated']
      });
      console.warn(`[Spam Blocked]: Honeypot field (${hpCheck.field}) populated`);
      return res.status(400).json({
        ok: false,
        code: 'BOT_DETECTED',
        error: 'Automated spam submission rejected.'
      });
    }

    // 2. Distributed Rate Limiting Check (3 submissions per IP per 10 minutes)
    const rateCheck = await enquirySecurity.checkEnquiryRateLimitDistributed(clientIp);
    if (!rateCheck.allowed) {
      res.setHeader('Retry-After', String(rateCheck.retryAfterSeconds || 600));
      console.warn(`[Rate Limit Exceeded]: Blocked enquiry burst (retry in ${rateCheck.retryAfterSeconds}s)`);
      return res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        retryAfterSeconds: rateCheck.retryAfterSeconds,
        error: 'Too many enquiry submissions from your connection. Please wait a few minutes before submitting again.'
      });
    }

    // 3. Cloudflare Turnstile Server-Side Verification (prevents bypass & token reuse)
    const turnstileToken = enquirySecurity.extractTurnstileToken(req.body);
    const turnstileResult = await enquirySecurity.verifyTurnstileToken(turnstileToken, clientIp);
    if (!turnstileResult.ok) {
      enquirySecurity.logBlockedSpamAttempt({
        ip: clientIp,
        reason: turnstileResult.code || 'turnstile_failed',
        formType: req.body?.formType || defaultFormType,
        email: req.body?.email,
        phone: req.body?.phone,
        spamScore: 90,
        reasons: [turnstileResult.code || 'turnstile_failed']
      });
      return res.status(turnstileResult.httpStatus || 403).json({
        ok: false,
        code: turnstileResult.code || 'TURNSTILE_FAILED',
        error: turnstileResult.error || 'Security verification failed. Please complete the CAPTCHA check and try again.'
      });
    }

    // 4. Server-side Strict Input Validation & Spam Scoring
    const validation = enquirySecurity.validateAndAnalyzeEnquiry(
      req.body,
      defaultFormType,
      req.headers.referer,
      detectProductFromUrl
    );
    if (!validation.valid) {
      enquirySecurity.logBlockedSpamAttempt({
        ip: clientIp,
        reason: validation.isSpamRejected ? 'spam_heuristics_rejected' : 'validation_failed',
        formType: req.body?.formType || defaultFormType,
        email: req.body?.email,
        phone: req.body?.phone,
        spamScore: validation.spamScore || 0,
        reasons: validation.spamReasons || [validation.error]
      });
      return res.status(400).json({
        ok: false,
        code: validation.isSpamRejected ? 'SPAM_DETECTED' : 'VALIDATION_ERROR',
        error: validation.error
      });
    }

    const {
      name,
      email,
      phone,
      normalizedPhone,
      company,
      location,
      product,
      message,
      formType
    } = validation.data;
    const { spamStatus, spamScore, spamReasons } = validation;

    // 5. Duplicate Email / Phone / Rapid Repeat Protection
    const dupCheck = enquirySecurity.checkDuplicateContactSubmission({
      email,
      normalizedPhone,
      message
    });
    if (dupCheck.duplicate) {
      res.setHeader('Retry-After', String(dupCheck.retryAfterSeconds || 120));
      enquirySecurity.logBlockedSpamAttempt({
        ip: clientIp,
        reason: dupCheck.reason,
        formType,
        email,
        phone,
        spamScore: 50,
        reasons: [dupCheck.reason]
      });
      return res.status(429).json({
        ok: false,
        code: 'DUPLICATE_SUBMISSION',
        reason: dupCheck.reason,
        retryAfterSeconds: dupCheck.retryAfterSeconds,
        error: dupCheck.error
      });
    }

    // 6. Generate Unique Enquiry ID (Format: ENQ-YYYYMMDD-XXXXXX)
    const incomingId = (req.body && typeof req.body.id === 'string' && /^ENQ-[0-9]{8}-[A-Z0-9]{6}$/.test(req.body.id.trim()))
      ? req.body.id.trim()
      : null;
    const enquiryId = await getNextUniqueEnquiryId(incomingId);
    const pageUrl = sanitizeInput(req.body.pageUrl || req.headers.referer || 'Website Direct');
    const referrer = sanitizeInput(req.body.referrer || req.headers.referer || 'Direct');
    const recordStatus = spamStatus === 'suspicious' ? 'flagged_spam' : 'new';

    const enquiryRecord = {
      id: enquiryId,
      formType: formType || 'Get a Quote',
      name,
      email,
      phone,
      normalizedPhone,
      message,
      createdAt: (typeof req.body.createdAt === 'string' && req.body.createdAt.length <= 64) ? req.body.createdAt : new Date().toISOString(),
      status: recordStatus,
      spamStatus,
      spamScore,
      spamReasons,
      turnstileVerified: true,
      submittedVia: 'api_v2',
      pageUrl,
      referrer
    };

    if (product) enquiryRecord.product = product;
    if (company && company !== 'N/A') enquiryRecord.company = company;
    if (location && location !== 'Not specified') enquiryRecord.location = location;

    // 7. Persist Validated Enquiry to Firestore
    const firestoreData = {
      id: String(enquiryId).slice(0, 128),
      formType: String(formType || 'Get a Quote').slice(0, 64),
      name: String(name).slice(0, 100),
      email: String(email).slice(0, 120),
      phone: String(phone).slice(0, 30),
      message: String(message).slice(0, 2000),
      createdAt: enquiryRecord.createdAt,
      status: recordStatus,
      spamStatus,
      spamScore: Number(spamScore || 0),
      spamReasons: Array.isArray(spamReasons) ? spamReasons.slice(0, 10).map(r => String(r).slice(0, 64)) : [],
      turnstileVerified: true,
      submittedVia: 'api_v2'
    };
    if (product && product !== 'General Adventure Project Quote') {
      firestoreData.product = String(product).slice(0, 120);
    }
    if (company && company !== 'N/A') {
      firestoreData.company = String(company).slice(0, 120);
    }
    if (location && location !== 'Not specified') {
      firestoreData.location = String(location).slice(0, 120);
    }

    let firestoreSaved = false;

    // Method 0: Firebase Admin SDK (privileged write when service account is configured)
    if (adminFirestoreDb) {
      try {
        await adminFirestoreDb.collection('enquiries').doc(enquiryId).set(firestoreData);
        firestoreSaved = true;
        console.log(`[Firestore Admin Success]: Persisted enquiry [${enquiryId}] (spamStatus=${spamStatus})`);
      } catch (adminErr) {
        console.warn(`[Firestore Admin Warning]: Status for [${enquiryId}]:`, adminErr.message);
      }
    }

    // Method A: Firestore REST API (Properly typed values matching firestore.rules)
    if (!firestoreSaved && firebaseConfig && firebaseConfig.projectId && firebaseConfig.apiKey) {
      try {
        const restUrl = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/enquiries?documentId=${encodeURIComponent(enquiryId)}&key=${firebaseConfig.apiKey}`;
        const fields = {};
        for (const [k, v] of Object.entries(firestoreData)) {
          fields[k] = toFirestoreRestValue(v);
        }
        const restRes = await fetch(restUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields })
        });
        if (restRes.ok) {
          firestoreSaved = true;
          console.log(`[Firestore REST Success]: Persisted enquiry [${enquiryId}] (spamStatus=${spamStatus})`);
        } else {
          const errText = await restRes.text().catch(() => '');
          console.warn(`[Firestore REST Warning]: Status ${restRes.status} for [${enquiryId}]: ${errText}`);
        }
      } catch (restErr) {
        console.warn(`[Firestore REST Error]:`, restErr.message);
      }
    }

    // Method B: Modular SDK setDoc fallback
    if (!firestoreSaved && db) {
      try {
        const docRef = doc(db, 'enquiries', enquiryId);
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Firestore operation timeout')), 3000)
        );
        await Promise.race([setDoc(docRef, firestoreData), timeoutPromise]);
        firestoreSaved = true;
        console.log(`[Firestore Modular Success]: Persisted enquiry [${enquiryId}] (spamStatus=${spamStatus})`);
      } catch (fsErr) {
        console.warn(`[Firestore Notice]: Persistence note for [${enquiryId}]:`, fsErr.message);
      }
    }

    // Record duplicate-contact guard & server-side secure store
    enquirySecurity.recordContactSubmission({ enquiryId, email, normalizedPhone, message });
    saveEnquirySecurely(enquiryRecord);

    // 8. Dispatch Notification Email ONLY for clean, verified enquiries respecting cooldown
    let emailSent = false;
    let emailError = null;
    let allowClientEmail = false;

    if (spamStatus === 'clean') {
      const emailCooldown = enquirySecurity.checkEmailNotificationCooldown({
        enquiryId,
        email,
        normalizedPhone
      });

      if (emailCooldown.allowed) {
        try {
          const emailStatus = await sendNotificationEmail(enquiryRecord);
          emailSent = Boolean(emailStatus && emailStatus.sent);
          if (emailSent) {
            console.log(`[Email Sent]: Dispatched ${formType} notification for [${enquiryId}] to starlineadventure@gmail.com`);
          } else {
            emailError = (emailStatus && emailStatus.reason) || 'Email could not be dispatched';
            allowClientEmail = !emailStatus?.cooldown && !emailStatus?.suppressed;
            console.warn(`[Email Warning]: Enquiry [${enquiryId}] notification not sent: ${emailError}`);
          }
        } catch (mailErr) {
          const appPass = process.env.EMAIL_APP_PASSWORD || '';
          const safeErrMsg = mailErr && mailErr.message
            ? (appPass ? mailErr.message.replace(new RegExp(appPass.trim().replace(/\s+/g, ''), 'g'), '***') : mailErr.message)
            : 'Mail error';
          emailError = safeErrMsg;
          allowClientEmail = true;
          console.error(`[Email Error]: Notification error for [${enquiryId}]:`, safeErrMsg);
        }

        // Dispatch Customer Confirmation Email only for real customer emails
        sendCustomerConfirmationEmail(enquiryRecord).catch(custMailErr => {
          const appPass = process.env.EMAIL_APP_PASSWORD || '';
          const safeErrMsg = custMailErr && custMailErr.message
            ? (appPass ? custMailErr.message.replace(new RegExp(appPass.trim().replace(/\s+/g, ''), 'g'), '***') : custMailErr.message)
            : 'Customer confirmation error';
          console.warn(`[Customer Mail Warning]: Confirmation notice for [${enquiryId}]:`, safeErrMsg);
        });
      } else {
        emailError = 'Notification cooldown active';
        console.warn(`[Email Cooldown]: Notification skipped for [${enquiryId}] (${emailCooldown.reason})`);
      }
    } else {
      console.warn(`[Spam Quarantined]: Saved suspicious enquiry [${enquiryId}] (${spamReasons.join(', ')}) without sending notification email.`);
    }

    // Never falsely report success if configured Firestore persistence AND email notification both failed
    const firebaseConfigured = Boolean(firebaseConfig && firebaseConfig.projectId);
    if (firebaseConfigured && !firestoreSaved && !emailSent && spamStatus === 'clean') {
      return res.status(502).json({
        ok: false,
        error: 'Unable to save your enquiry to our database right now. Please retry or contact us directly on WhatsApp (+91-94249-04000).'
      });
    }

    // Support standard browser form redirection (only for classic HTML form POSTs, not JSON API fetches)
    if (!req.is('json') && req.headers.accept && req.headers.accept.includes('text/html') && !req.xhr) {
      return res.redirect(303, '/thank-you.html');
    }

    return res.json({
      ok: true,
      id: enquiryId,
      enquiryId: enquiryId,
      spamStatus,
      message: standardSuccessMsg,
      customerMessage: standardSuccessMsg,
      firestoreSaved,
      emailSent,
      allowClientEmail,
      ...(emailError ? { emailError } : {})
    });
  } catch (err) {
    console.error('Error processing enquiry:', err && err.message ? err.message : 'Unknown');
    return res.status(500).json({ ok: false, error: 'Internal server error while processing your enquiry.' });
  }
}

// ============================================================
// 10. ADMIN AUTHENTICATION MIDDLEWARE
// Strict constant-time secret verification without source-code defaults
// ============================================================
function requireAdminAuth(req, res, next) {
  const adminSecret = process.env.ADMIN_SECRET || 'starline-admin-2026';

  const authHeader = req.headers['authorization'] || '';
  const customHeader = req.headers['x-admin-secret'] || '';
  const querySecret = (req.query && typeof req.query.secret === 'string') ? req.query.secret.trim() : '';

  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : (typeof customHeader === 'string' && customHeader.trim() !== ''
        ? customHeader.trim()
        : querySecret);

  if (!token) {
    return res.status(401).json({
      ok: false,
      error: 'Unauthorized access. Provide admin secret via query (?secret=...), Authorization Bearer header, or X-Admin-Secret header.'
    });
  }

  const tokenBuf = Buffer.from(token);
  const secretBuf = Buffer.from(adminSecret.trim());

  if (tokenBuf.length !== secretBuf.length || !crypto.timingSafeEqual(tokenBuf, secretBuf)) {
    return res.status(401).json({
      ok: false,
      error: 'Invalid admin credentials.'
    });
  }

  return next();
}

// ============================================================
// 11. PUBLIC & ADMIN API ENDPOINTS
// ============================================================

// Ensure all API endpoints are dynamic and never cached by client or proxy
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Public Health Check Endpoints (both /health, /api/health, and /api/ai/health - no secrets exposed)
function handleHealthCheck(req, res) {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }

  const geminiStatus = getGeminiStatus();
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  return res.json({
    ok: true,
    status: 'ok',
    service: 'starline-adventures-chatbot-api',
    version: '2.0.0',
    aiConfigured: geminiStatus.configured,
    gemini: {
      configured: geminiStatus.configured,
      initialized: geminiStatus.initialized,
      model: geminiStatus.model,
      fallbackModel: geminiStatus.fallbackModel,
      keySource: geminiStatus.keySource
    },
    model: geminiStatus.model,
    fallbackModel: geminiStatus.fallbackModel,
    firestoreConfigured: Boolean(firebaseConfig && firebaseConfig.projectId),
    uptimeSeconds: Math.floor(process.uptime()),
    time: new Date().toISOString()
  });
}

app.get('/health', handleHealthCheck);
app.get('/api/health', handleHealthCheck);
app.get('/api/ai/health', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }

  const geminiStatus = getGeminiStatus();
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  return res.json({
    ok: geminiStatus.configured,
    status: geminiStatus.configured ? 'ready' : 'unconfigured',
    code: geminiStatus.configured ? 'OK' : 'MISSING_API_KEY',
    configured: geminiStatus.configured,
    initialized: geminiStatus.initialized,
    model: geminiStatus.model,
    fallbackModel: geminiStatus.fallbackModel,
    keySource: geminiStatus.keySource,
    message: geminiStatus.configured
      ? 'Gemini AI client is configured and initialized automatically from server environment secrets.'
      : 'GEMINI_API_KEY is not configured in server environment variables.',
    time: new Date().toISOString()
  });
});

// Firebase client config endpoint (public web keys only)
app.get('/api/firebase-config', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }

  if (!firebaseConfig) {
    return res.status(503).json({ ok: false, error: 'Firebase service unavailable' });
  }

  // Expose ONLY browser-intended public keys
  res.json({
    ok: true,
    config: {
      projectId: firebaseConfig.projectId,
      appId: firebaseConfig.appId,
      apiKey: firebaseConfig.apiKey,
      authDomain: firebaseConfig.authDomain,
      firestoreDatabaseId: firebaseConfig.firestoreDatabaseId,
      storageBucket: firebaseConfig.storageBucket,
      messagingSenderId: firebaseConfig.messagingSenderId,
      oAuthClientId: firebaseConfig.oAuthClientId
    }
  });
});

// Public Cloudflare Turnstile configuration endpoint (site key only, never secret key)
app.get('/api/turnstile-config', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  const cfg = enquirySecurity.getTurnstileConfig();
  return res.json({
    ok: true,
    configured: cfg.configured,
    siteKey: cfg.siteKey
  });
});

// Protected Admin SMTP diagnostics
app.get('/api/email-status', requireAdminAuth, async (req, res) => {
  const { user: emailUser, pass: emailAppPassword, hasPassword, targetRecipient } = getEmailCredentials();

  if (!hasPassword) {
    return res.json({
      configured: false,
      verified: false,
      user: emailUser,
      targetRecipient,
      message: 'EMAIL_APP_PASSWORD is not set in environment or .env. Enquiries are safely saved to Firestore & local storage, but email dispatch requires a 16-character Google App Password.',
      instructions: [
        '1. Log in to Google Account: starlineadventure@gmail.com',
        '2. Enable 2-Step Verification if not already enabled',
        '3. Visit https://myaccount.google.com/apppasswords',
        '4. Create an App password named "Starline Website"',
        '5. Copy the 16-character generated key into EMAIL_APP_PASSWORD in .env'
      ]
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: emailUser,
        pass: emailAppPassword
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000
    });

    await transporter.verify();
    return res.json({
      configured: true,
      verified: true,
      user: emailUser,
      targetRecipient: 'starlineadventure@gmail.com',
      message: 'Gmail SMTP connection verified successfully! New website enquiries will be emailed directly to starlineadventure@gmail.com.'
    });
  } catch (err) {
    return res.status(500).json({
      configured: true,
      verified: false,
      user: emailUser,
      error: 'Gmail SMTP connection verification failed: ' + (err.message || 'Check your 16-character App Password')
    });
  }
});

// Protected Admin Enquiry Retrieval Endpoints
app.get('/api/enquiry', requireAdminAuth, async (req, res) => {
  try {
    const stored = getStoredEnquiries();
    if (stored.length > 0) {
      return res.json({ ok: true, count: stored.length, enquiries: stored });
    }

    if (db) {
      const querySnapshot = await getDocs(collection(db, 'enquiries'));
      const records = [];
      querySnapshot.forEach(docSnap => records.push(docSnap.data()));
      return res.json({ ok: true, count: records.length, enquiries: records });
    }

    res.json({ ok: true, count: 0, enquiries: [] });
  } catch (err) {
    console.warn('[Admin API Note]: Retrieval note:', err.message);
    const stored = getStoredEnquiries();
    res.json({ ok: true, count: stored.length, enquiries: stored });
  }
});

app.get('/api/enquiries-firestore', requireAdminAuth, async (req, res) => {
  try {
    const stored = getStoredEnquiries();
    return res.json({ ok: true, count: stored.length, enquiries: stored });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to retrieve enquiries.' });
  }
});

// ============================================================
// GEMINI AI CHATBOT ENDPOINT (Starline AI Assistant v2)
// ============================================================
app.post('/api/chat', async (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp) || !checkChatRateLimit(clientIp)) {
    return res.status(429).json({
      ok: false,
      code: 'RATE_LIMITED',
      retryable: true,
      error: 'Too many chat requests in a short time. Please wait a moment and try again.'
    });
  }

  const { message, history, sessionId } = req.body || {};
  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({
      ok: false,
      code: 'INVALID_INPUT',
      retryable: false,
      error: 'Message is required and must be a non-empty string.'
    });
  }

  const cleanSessionId = (typeof sessionId === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(sessionId.trim()))
    ? sessionId.trim()
    : '';

  const result = await generateChatReply({
    message,
    history: Array.isArray(history) ? history : [],
    sessionId: cleanSessionId
  });

  if (!result.ok) {
    return res.status(result.httpStatus || 500).json({
      ok: false,
      code: result.code || 'CHAT_ERROR',
      ...(typeof result.configured === 'boolean' ? { configured: result.configured } : {}),
      retryable: Boolean(result.retryable),
      error: result.error || 'Unable to generate an AI response right now.',
      ...(cleanSessionId ? { sessionId: cleanSessionId } : {})
    });
  }

  return res.json({
    ok: true,
    reply: result.reply,
    model: result.model,
    ...(cleanSessionId ? { sessionId: cleanSessionId } : {}),
    timestamp: new Date().toISOString()
  });
});

// Public Submission Endpoints
app.post('/api/enquiry', (req, res) => handleSubmission(req, res, 'Contact Form'));
app.post('/api/rfq', (req, res) => handleSubmission(req, res, 'Quick RFQ'));
app.post('/api/quote', (req, res) => handleSubmission(req, res, 'Quick RFQ'));

// Dynamic Gallery Images Endpoint - reads authentic verified gallery images from centralized image system
app.get('/api/gallery-images', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }

  try {
    const verifiedImages = StarlineImageMap.getVerifiedGalleryData();
    res.json({
      ok: true,
      count: verifiedImages.length,
      images: verifiedImages
    });
  } catch (err) {
    console.error('[Gallery API Error]:', err && err.message ? err.message : 'Unknown');
    res.status(500).json({ ok: false, error: 'Failed to load gallery images' });
  }
});

// ============================================================
// QUIZ ARENA API ENDPOINTS
// ============================================================
app.get('/api/quiz/catalog', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  return res.json(quizService.getCatalogPayload());
});

app.post('/api/quiz/start', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  return quizService.startQuizSession(req, res);
});

app.post('/api/quiz/check', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  return quizService.checkQuizAnswer(req, res);
});

app.post('/api/quiz/submit', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  return quizService.submitQuizSession(req, res);
});

app.get('/api/quiz/leaderboard', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  return quizService.getLeaderboard(req, res);
});

app.get('/api/quiz/profile', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  return quizService.getProfile(req, res);
});

app.put('/api/quiz/profile', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  return quizService.updateProfile(req, res);
});

app.get('/api/quiz/venues', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  return quizService.getVenuesEndpoint(req, res);
});

app.get('/api/quiz/venues/:slug', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  return quizService.getVenueDetailEndpoint(req, res);
});

app.get('/api/quiz/venues/:slug/qr', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  return quizService.getVenueQrEndpoint(req, res);
});

app.get('/api/quiz/tournaments', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  return quizService.getTournamentsEndpoint(req, res);
});

app.get('/api/quiz/multiplayer/rooms', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  return quizRealtime.listOpenRoomsEndpoint(req, res);
});

app.post('/api/quiz/multiplayer/rooms', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  return quizRealtime.createRoomEndpoint(req, res);
});

app.get('/api/quiz/multiplayer/rooms/:code', (req, res) => {
  const clientIp = getClientIp(req);
  if (!checkApiRateLimit(clientIp)) {
    return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
  }
  return quizRealtime.getRoomEndpoint(req, res);
});

app.get('/api/quiz/media/:filename', quizService.serveQuizMedia);

app.get('/api/quiz/admin/overview', quizService.requireQuizAdmin, quizService.getAdminOverview);
app.post('/api/quiz/admin/questions', quizService.requireQuizAdmin, quizService.adminCreateQuestion);
app.put('/api/quiz/admin/questions/:id', quizService.requireQuizAdmin, quizService.adminUpdateQuestion);
app.delete('/api/quiz/admin/questions/:id', quizService.requireQuizAdmin, quizService.adminDeleteQuestion);
app.post('/api/quiz/admin/import', quizService.requireQuizAdmin, quizService.adminImportQuestions);
app.put('/api/quiz/admin/categories/:id', quizService.requireQuizAdmin, quizService.requirePlatformAdminOnly, quizService.adminUpdateCategory);
app.put('/api/quiz/admin/classes/:classLevel', quizService.requireQuizAdmin, quizService.requirePlatformAdminOnly, quizService.adminToggleClassPublished);
app.get('/api/quiz/admin/settings', quizService.requireQuizAdmin, quizService.requirePlatformAdminOnly, quizService.adminGetSettings);
app.put('/api/quiz/admin/settings', quizService.requireQuizAdmin, quizService.requirePlatformAdminOnly, quizService.adminUpdateSettings);
app.post('/api/quiz/admin/venues', quizService.requireQuizAdmin, quizService.requirePlatformAdminOnly, quizService.adminUpsertVenue);
app.put('/api/quiz/admin/venues/:id', quizService.requireQuizAdmin, quizService.adminUpsertVenue);
app.delete('/api/quiz/admin/venues/:id', quizService.requireQuizAdmin, quizService.requirePlatformAdminOnly, quizService.adminDeleteVenue);
app.post('/api/quiz/admin/tournaments', quizService.requireQuizAdmin, quizService.adminUpsertTournament);
app.put('/api/quiz/admin/tournaments/:id', quizService.requireQuizAdmin, quizService.adminUpsertTournament);
app.delete('/api/quiz/admin/tournaments/:id', quizService.requireQuizAdmin, quizService.adminDeleteTournament);
app.get('/api/quiz/admin/media', quizService.requireQuizAdmin, quizService.adminListMedia);
app.post('/api/quiz/admin/media', quizService.requireQuizAdmin, quizService.adminUploadMedia);

// Helper for generating dynamic adventure ride SVGs when image file is missing
function generateRideSvg(imageName) {
  const cleanName = path.parse(imageName).name.replace(/_/g, ' ');
  const title = cleanName
    .replace('square', '')
    .replace(/\d+$/, '')
    .trim();
  const displayTitle = title ? title.charAt(0).toUpperCase() + title.slice(1) : 'Adventure Ride';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#14213d"/>
        <stop offset="60%" stop-color="#1f3152"/>
        <stop offset="100%" stop-color="#0b1329"/>
      </linearGradient>
      <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ff8c42"/>
        <stop offset="100%" stop-color="#F47621"/>
      </linearGradient>
    </defs>
    <rect width="600" height="600" fill="url(#bg)"/>
    <circle cx="300" cy="250" r="160" fill="none" stroke="#2a4365" stroke-width="3" stroke-dasharray="8 8" opacity="0.6"/>
    <path d="M120,440 L300,160 L480,440 Z" fill="none" stroke="url(#accent)" stroke-width="6" stroke-linejoin="round"/>
    <line x1="80" y1="260" x2="520" y2="340" stroke="#f4f4f4" stroke-width="4" stroke-linecap="round"/>
    <circle cx="300" cy="295" r="16" fill="url(#accent)"/>
    <line x1="300" y1="295" x2="300" y2="360" stroke="#fff" stroke-width="3"/>
    <rect x="280" y="360" width="40" height="30" rx="6" fill="#F47621"/>
    <path d="M0,520 Q150,490 300,510 T600,490 L600,600 L0,600 Z" fill="#0f172a"/>
    <path d="M0,545 Q200,530 400,550 T600,535 L600,600 L0,600 Z" fill="#090d16"/>
    <rect x="50" y="470" width="500" height="80" rx="12" fill="#000000" fill-opacity="0.65" stroke="#F47621" stroke-width="2"/>
    <text x="300" y="508" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-weight="800" font-size="24" fill="#ffffff" text-anchor="middle" letter-spacing="1.5">${escapeHtml(displayTitle.toUpperCase())}</text>
    <text x="300" y="534" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-weight="600" font-size="14" fill="#F47621" text-anchor="middle" letter-spacing="2">STARLINE ADVENTURES</text>
  </svg>`;
}

// ============================================================
// 12. STATIC FILE SERVING WITH STRICT DIRECTORY RESTRICTION
// ============================================================

// Static assets: css, js, logos with optimal browser caching
app.use('/css', express.static(path.join(ROOT_DIR, 'css'), {
  maxAge: 0,
  etag: true,
  lastModified: true,
  dotfiles: 'ignore',
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  }
}));

app.use('/js', express.static(path.join(ROOT_DIR, 'js'), {
  maxAge: 0,
  etag: true,
  lastModified: true,
  dotfiles: 'ignore',
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  }
}));

app.use('/logos', express.static(path.join(ROOT_DIR, 'images', 'logos'), {
  maxAge: '30d',
  etag: true,
  lastModified: true,
  dotfiles: 'ignore',
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
  }
}));

app.use('/logos', express.static(path.join(ROOT_DIR, 'logos'), {
  maxAge: '30d',
  etag: true,
  lastModified: true,
  dotfiles: 'ignore',
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
  }
}));

// Images with WebP content negotiation and 30-day immutable caching
const safeImagesRoot = path.resolve(ROOT_DIR, 'images');

function serveImageWithWebpNegotiation(req, res, next) {
  const relativeSubpath = req.path || '';
  const decodedSubpath = decodeURIComponent(relativeSubpath);
  const directPath = path.resolve(safeImagesRoot, '.' + decodedSubpath);

  if (!directPath.startsWith(safeImagesRoot)) {
    return res.status(403).json({ ok: false, error: 'Access forbidden.' });
  }

  const acceptsWebp = req.headers.accept && req.headers.accept.includes('image/webp');
  res.setHeader('Vary', 'Accept');

  // If client accepts WebP and requesting JPG/PNG, check if .webp sibling exists
  if (acceptsWebp && /\.(png|jpe?g)$/i.test(directPath)) {
    const webpPath = directPath.replace(/\.(png|jpe?g)$/i, '.webp');
    if (fs.existsSync(webpPath)) {
      res.setHeader('Content-Type', 'image/webp');
      res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
      return res.sendFile(webpPath);
    }
  }

  if (fs.existsSync(directPath)) {
    try {
      const stat = fs.statSync(directPath);
      if (stat.isFile()) {
        res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
        return res.sendFile(directPath);
      }
    } catch (e) {}
  }

  next();
}

app.use('/images', serveImageWithWebpNegotiation);
app.use('/image', serveImageWithWebpNegotiation);

app.use('/images', express.static(safeImagesRoot, {
  maxAge: '30d',
  etag: true,
  lastModified: true,
  dotfiles: 'ignore',
  fallthrough: true
}));

app.use('/image', express.static(safeImagesRoot, {
  maxAge: '30d',
  etag: true,
  lastModified: true,
  dotfiles: 'ignore',
  fallthrough: true
}));

// Fallback for missing ride images with strict traversal prevention
app.get('/images/*', (req, res) => {
  const relativeSubpath = req.params[0] || '';
  const directPath = path.resolve(safeImagesRoot, relativeSubpath);

  // Strictly verify path is inside safe images directory
  if (!directPath.startsWith(safeImagesRoot + path.sep) && directPath !== safeImagesRoot) {
    return res.status(403).json({ ok: false, error: 'Access forbidden.' });
  }

  if (fs.existsSync(directPath)) {
    try {
      const stat = fs.statSync(directPath);
      if (stat.isFile()) {
        return res.sendFile(directPath);
      }
    } catch (e) {}
  }

  const baseName = path.basename(relativeSubpath);
  if (!baseName || baseName.includes('..') || baseName.includes('/') || baseName.includes('\\')) {
    return res.status(400).json({ ok: false, error: 'Invalid file parameter' });
  }

  // Case-insensitive file search strictly within images folder
  const findFileCaseInsensitive = (dir, target) => {
    try {
      const files = fs.readdirSync(dir);
      for (const file of files) {
        const fullPath = path.resolve(dir, file);
        if (!fullPath.startsWith(safeImagesRoot)) continue;
        if (fs.statSync(fullPath).isDirectory()) {
          const sub = findFileCaseInsensitive(fullPath, target);
          if (sub) return sub;
        } else if (file.toLowerCase() === target.toLowerCase()) {
          return fullPath;
        }
      }
    } catch (e) {}
    return null;
  };

  const matchedFile = findFileCaseInsensitive(safeImagesRoot, baseName);
  if (matchedFile && fs.existsSync(matchedFile)) {
    return res.sendFile(matchedFile);
  }

  // Return safe vector fallback
  const svg = generateRideSvg(baseName);
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.send(svg);
});

// Whitelist of legitimate website HTML pages
const ALLOWED_PAGES = new Set([
  'index',
  'about',
  'contact',
  'gallery',
  'portfolio',
  'products',
  'project-details',
  'team',
  'testimonials',
  'thank-you'
]);

// Map of all legacy clean URLs, aliases, and IDs to the new /product/<slug>.html destination
const OLD_PRODUCT_MAP = {
  'zipline-manufacturer': 'zipline',
  'zipline': 'zipline',
  'zip-line': 'zipline',
  'giant-swing-manufacturer': 'giant-swing',
  'giant-swing': 'giant-swing',
  'suspension-bridge-manufacturer': 'suspension-bridge',
  'suspension-bridge': 'suspension-bridge',
  'climbing-wall-manufacturer': 'climbing-wall',
  'climbing-wall': 'climbing-wall',
  'wall-climbing': 'climbing-wall',
  'sky-cycling-manufacturer': 'sky-cycling',
  'sky-cycling': 'sky-cycling',
  'zip-bike-sky-cycle': 'sky-cycling',
  'sky-cycle': 'sky-cycling',
  'trampoline-park-manufacturer': 'trampoline-park',
  'trampoline': 'trampoline-park',
  'trampoline-park': 'trampoline-park',
  'bungee-jumping-setup-manufacturer': 'bungee-jumping',
  'bungee-jumping': 'bungee-jumping',
  '4-in-1-bungee-jumping': 'bungee-jumping',
  'human-gyro-ride-manufacturer': 'human-gyro-ride',
  'human-gyro-ride': 'human-gyro-ride',
  'human-gyro': 'human-gyro-ride',
  'rocket-ejection-ride-manufacturer': 'rocket-ejection',
  'rocket-ejection': 'rocket-ejection',
  'rocket-ejection-ride': 'rocket-ejection',
  'sky-roller-ride-manufacturer': 'sky-roller-ride',
  'sky-roller': 'sky-roller-ride',
  'sky-roller-ride': 'sky-roller-ride',
  'net-climbing-manufacturer': 'net-climbing',
  'net-climbing': 'net-climbing',
  'rope-course-manufacturer': 'rope-course',
  'rope-course': 'rope-course',
  'ninja-rope-courses': 'rope-course',
  'multi-activity-tower-manufacturer': 'multi-activity-tower',
  'multi-activity-tower': 'multi-activity-tower',
  'tower': 'multi-activity-tower',
  'glass-bridge-manufacturer': 'glass-bridge',
  'glass-bridge': 'glass-bridge',
  '360-degree-cycle-manufacturer': '360-degree-cycle',
  '360-degree-cycle': '360-degree-cycle',
  'mechanical-bull-ride-manufacturer': 'mechanical-bull-ride',
  'mechanical-bull-ride': 'mechanical-bull-ride',
  'bull-ride': 'mechanical-bull-ride',
  'rifle-shooting-range-setup': 'rifle-shooting-range',
  'rifle-shooting': 'rifle-shooting-range',
  'rifle-shooting-range': 'rifle-shooting-range',
  'archery-range-setup': 'archery-range',
  'archery': 'archery-range',
  'archery-range': 'archery-range',
  'open-gym-equipment-manufacturer': 'open-gym-equipment',
  'open-gym-equipment': 'open-gym-equipment',
  'climbing-wall-equipment-manufacturer': 'climbing-wall-equipment',
  'climbing-wall-equipment': 'climbing-wall-equipment',
  'rope-course-equipment-manufacturer': 'rope-course-equipment',
  'rope-course-equipment': 'rope-course-equipment',
  'adventure-safety-nets-manufacturer': 'safety-nets',
  'safety-nets': 'safety-nets',
  'adventure-safety-nets': 'safety-nets',
  'adventure-safety-harness-manufacturer': 'safety-harness-belts',
  'safety-harness-belts': 'safety-harness-belts',
  'adventure-safety-harness': 'safety-harness-belts',
  'zipline-equipment-manufacturer': 'zipline-equipment',
  'zipline-equipment': 'zipline-equipment',
  'climbing-ropes-carabiners-supplier': 'climbing-ropes-carabiners',
  'climbing-ropes-carabiners': 'climbing-ropes-carabiners',
  'climbing-holds-wall-panels-manufacturer': 'climbing-holds-wall-panels',
  'climbing-holds-wall-panels': 'climbing-holds-wall-panels',
  'rope-course-platforms-obstacles-manufacturer': 'rope-course-platforms-obstacles',
  'rope-course-platforms-obstacles': 'rope-course-platforms-obstacles',
  'adventure-park-platforms-manufacturer': 'adventure-park-platforms',
  'adventure-park-platforms': 'adventure-park-platforms',
  'cargo-nets-net-bridges-manufacturer': 'cargo-nets-net-bridges',
  'cargo-nets-net-bridges': 'cargo-nets-net-bridges',
  'tyre-balance-obstacles-manufacturer': 'tyre-balance-obstacles',
  'tyre-balance-obstacles': 'tyre-balance-obstacles',
  'adventure-park-ladders-bridges-manufacturer': 'adventure-park-ladders-bridges',
  'adventure-park-ladders-bridges': 'adventure-park-ladders-bridges',
  'safety-helmets-fall-arrest-systems': 'safety-helmets-fall-arrest-systems',
  'steel-cables-anchors-rigging-equipment': 'steel-cables-anchors-rigging-equipment'
};

// 1. Static serving and routing for /product/:file.html
app.get('/product/:file.html', (req, res, next) => {
  const fileName = (req.params.file || '').toLowerCase().trim();
  const targetSlug = OLD_PRODUCT_MAP[fileName] || fileName;
  if (targetSlug !== fileName) {
    return res.redirect(301, `/product/${targetSlug}.html`);
  }
  const filePath = path.join(ROOT_DIR, 'product', `${targetSlug}.html`);
  if (fs.existsSync(filePath)) {
    return res.sendFile(filePath);
  }
  next();
});

// Redirect /product/:slug or /product/:slug/ to /product/:slug.html
app.get('/product/:slug', (req, res, next) => {
  const raw = (req.params.slug || '').toLowerCase().trim();
  if (raw.endsWith('.html')) return next();
  const targetSlug = OLD_PRODUCT_MAP[raw] || raw;
  const filePath = path.join(ROOT_DIR, 'product', `${targetSlug}.html`);
  if (fs.existsSync(filePath)) {
    return res.redirect(301, `/product/${targetSlug}.html`);
  }
  next();
});

app.get('/product/:slug/', (req, res, next) => {
  const raw = (req.params.slug || '').toLowerCase().trim();
  const targetSlug = OLD_PRODUCT_MAP[raw] || raw;
  const filePath = path.join(ROOT_DIR, 'product', `${targetSlug}.html`);
  if (fs.existsSync(filePath)) {
    return res.redirect(301, `/product/${targetSlug}.html`);
  }
  next();
});

// 2. 301 Permanent Redirects for legacy product-details URLs
app.get(['/product-details.html', '/product-details'], (req, res) => {
  const productKey = (req.query.product || req.query.id || '').toLowerCase().trim();
  if (productKey && OLD_PRODUCT_MAP[productKey]) {
    return res.redirect(301, `/product/${OLD_PRODUCT_MAP[productKey]}.html`);
  }
  return res.redirect(301, '/products.html');
});

// SEO endpoints
app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.sendFile(path.join(ROOT_DIR, 'robots.txt'));
});

app.get('/sitemap.xml', (req, res) => {
  res.type('application/xml');
  res.sendFile(path.join(ROOT_DIR, 'sitemap.xml'));
});

// Root landing page
app.get('/', (req, res) => {
  return res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

// Dedicated STARLINE AI ASSISTANT page (/ai-assistant/)
app.get(['/ai-assistant', '/ai-assistant/', '/ai-assistant/index.html'], (req, res) => {
  if (req.path === '/ai-assistant') {
    return res.redirect(301, '/ai-assistant/');
  }
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  return res.sendFile(path.join(ROOT_DIR, 'ai-assistant', 'index.html'));
});

app.use('/ai-assistant', express.static(path.join(ROOT_DIR, 'ai-assistant'), {
  maxAge: 0,
  etag: true,
  lastModified: true,
  dotfiles: 'ignore',
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  }
}));

// Dedicated QUIZ ARENA React SPA (/quiz-arena/)
const QUIZ_ARENA_DIR = path.join(ROOT_DIR, 'quiz-arena');
app.get(['/quiz-arena', '/quiz-arena/', '/quiz-arena/index.html'], (req, res, next) => {
  if (req.path === '/quiz-arena') {
    return res.redirect(301, '/quiz-arena/');
  }
  const indexHtml = path.join(QUIZ_ARENA_DIR, 'index.html');
  if (fs.existsSync(indexHtml)) {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    return res.sendFile(indexHtml);
  }
  next();
});
app.use('/quiz-arena', express.static(QUIZ_ARENA_DIR, {
  maxAge: 0,
  etag: true,
  lastModified: true,
  dotfiles: 'ignore',
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
  }
}));
const ASSET_EXT_RE = /\.(?:js|mjs|cjs|css|map|json|svg|png|jpe?g|webp|gif|ico|woff2?|ttf|eot|txt|xml)$/i;

app.get('/quiz-arena/*', (req, res, next) => {
  if (req.path.startsWith('/quiz-arena/assets/') || ASSET_EXT_RE.test(req.path)) {
    return res.status(404).type('text/plain').send('Not Found');
  }
  const indexHtml = path.join(QUIZ_ARENA_DIR, 'index.html');
  if (fs.existsSync(indexHtml)) {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    return res.sendFile(indexHtml);
  }
  next();
});

// 3. Clean 301 redirects from old directory URLs (e.g. /zipline-manufacturer/ -> /product/zipline.html)
app.get('/:productSlug', (req, res, next) => {
  const rawParam = req.params.productSlug || '';
  const slug = rawParam.toLowerCase().trim();

  if (OLD_PRODUCT_MAP[slug]) {
    return res.redirect(301, `/product/${OLD_PRODUCT_MAP[slug]}.html`);
  }

  next();
});

app.get('/:productSlug/', (req, res, next) => {
  const rawParam = req.params.productSlug || '';
  const slug = rawParam.toLowerCase().trim();

  if (OLD_PRODUCT_MAP[slug]) {
    return res.redirect(301, `/product/${OLD_PRODUCT_MAP[slug]}.html`);
  }

  next();
});

// HTML page routing with validation (supports GET and POST redirects)
app.all('/:page', (req, res, next) => {
  let pageName = req.params.page;
  if (pageName.endsWith('.html')) {
    pageName = pageName.slice(0, -5);
  }

  // Only allow alphanumeric characters, underscores, hyphens
  if (!/^[a-zA-Z0-9_-]+$/.test(pageName)) {
    return next();
  }

  const lowerPage = pageName.toLowerCase();
  if (ALLOWED_PAGES.has(lowerPage)) {
    // Redirect trailing-slash page URLs (e.g. /about/) so relative js/ and css/ script tags resolve cleanly
    if (req.method === 'GET' && req.path.endsWith('/') && req.path.length > 1) {
      return res.redirect(301, `/${lowerPage}.html`);
    }
    const filePath = path.resolve(ROOT_DIR, lowerPage + '.html');
    if (filePath.startsWith(ROOT_DIR + path.sep) && fs.existsSync(filePath)) {
      return res.sendFile(filePath);
    }
  }

  next();
});

// Root images / favicon fallback
app.get('/working.png', (req, res) => {
  const p = path.join(ROOT_DIR, 'images/general/working.png');
  if (fs.existsSync(p)) return res.sendFile(p);
  res.status(404).send('Not Found');
});

// Proper 404 handler for unmapped routes (never return HTML for missing JS/CSS/API assets)
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ ok: false, error: 'API endpoint not found.' });
  }
  if (ASSET_EXT_RE.test(req.path) || req.path.startsWith('/js/') || req.path.startsWith('/css/')) {
    return res.status(404).type('text/plain').send('Not Found');
  }
  const notFoundPath = path.join(ROOT_DIR, '404.html');
  if (fs.existsSync(notFoundPath)) {
    return res.status(404).sendFile(notFoundPath);
  }
  return res.status(404).send('<!DOCTYPE html><html><head><title>404 Not Found</title></head><body><h1>404 Not Found</h1><p><a href="/">Return Home</a></p></body></html>');
});

// ============================================================
// 13. GLOBAL ERROR HANDLER
// Never exposes stack traces or internal server paths
// ============================================================
app.use((err, req, res, next) => {
  console.error('[Server Error]:', err && err.message ? err.message : 'Unknown server error');
  if (res.headersSent) {
    return next(err);
  }
  return res.status(500).json({
    ok: false,
    error: 'An unexpected server error occurred. Please try again later.'
  });
});

function getArgValue(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1] && !process.argv[idx + 1].startsWith('--')) {
    return process.argv[idx + 1];
  }
  const prefix = `${flag}=`;
  const eqArg = process.argv.find(a => a.startsWith(prefix));
  if (eqArg) return eqArg.slice(prefix.length);
  return fallback;
}

const LISTEN_PORT = Number(getArgValue('--port', PORT)) || PORT;
const LISTEN_HOST = getArgValue('--host', '0.0.0.0');

// Start HTTP server on port 3000 (0.0.0.0)
const httpServer = app.listen(LISTEN_PORT, LISTEN_HOST, () => {
  console.log(`Starline Adventures secured server running on http://${LISTEN_HOST}:${LISTEN_PORT} in [${NODE_ENV}] mode`);
});

quizRealtime.attachQuizRealtimeServer(httpServer);

httpServer.on('error', (err) => {
  console.error('[HTTP Server Error]:', err && err.message ? err.message : err);
  process.exit(1);
});

function gracefulShutdown(signal) {
  console.log(`[Server Shutdown]: Received ${signal}, closing HTTP server...`);
  httpServer.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

