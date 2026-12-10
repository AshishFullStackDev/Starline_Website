'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const SECURE_STORE_DIR = path.join(ROOT_DIR, '.secure_store');
const enquirySecurity = require(path.join(ROOT_DIR, 'server/enquiry-security'));

const TEST_PORT = 3199;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;
const CF_SITEKEY_PASS = '1x00000000000000000000AA';
const CF_SECRET_PASS = '1x0000000000000000000000000000000AA';
const CF_SECRET_FAIL = '2x0000000000000000000000000000000AA';
const TEST_ADMIN_SECRET = 'Test-Only-Admin-Secret-991827';

let passed = 0;
let failed = 0;

function recordPass(name, detail = '') {
  passed += 1;
  console.log(`  [PASS] ${name}${detail ? ` — ${detail}` : ''}`);
}

function recordFail(name, err) {
  failed += 1;
  console.error(`  [FAIL] ${name}: ${err && err.message ? err.message : err}`);
}

async function runCheck(name, fn) {
  try {
    const detail = await fn();
    recordPass(name, typeof detail === 'string' ? detail : '');
  } catch (err) {
    recordFail(name, err);
  }
}

function snapshotSecureStore() {
  const snapshot = new Map();
  if (!fs.existsSync(SECURE_STORE_DIR)) return { existed: false, snapshot };
  for (const name of fs.readdirSync(SECURE_STORE_DIR)) {
    const full = path.join(SECURE_STORE_DIR, name);
    if (fs.statSync(full).isFile()) {
      snapshot.set(name, fs.readFileSync(full, 'utf8'));
    }
  }
  return { existed: true, snapshot };
}

function restoreSecureStore(saved) {
  try {
    if (!fs.existsSync(SECURE_STORE_DIR)) {
      if (!saved.existed) return;
      fs.mkdirSync(SECURE_STORE_DIR, { mode: 0o700, recursive: true });
    }
    const currentFiles = fs.readdirSync(SECURE_STORE_DIR);
    for (const name of currentFiles) {
      const full = path.join(SECURE_STORE_DIR, name);
      if (saved.snapshot.has(name)) {
        fs.writeFileSync(full, saved.snapshot.get(name), 'utf8');
      } else if (fs.statSync(full).isFile()) {
        fs.unlinkSync(full);
      }
    }
    for (const [name, content] of saved.snapshot.entries()) {
      fs.writeFileSync(path.join(SECURE_STORE_DIR, name), content, 'utf8');
    }
    if (!saved.existed) {
      fs.rmSync(SECURE_STORE_DIR, { recursive: true, force: true });
    }
  } catch (err) {
    console.warn('[Test Cleanup Notice]:', err.message);
  }
}

function createFirestoreShimFile() {
  const shimPath = path.join(os.tmpdir(), `starline-fs-shim-${process.pid}-${Date.now()}.js`);
  const shimSource = `'use strict';
const originalFetch = global.fetch;
const inMemoryDocs = new Map();

global.fetch = async function patchedFetch(input, init) {
  const url = typeof input === 'string' ? input : (input && input.url) || '';
  if (url.includes('firestore.googleapis.com')) {
    const method = (init && init.method ? init.method : 'GET').toUpperCase();
    const docIdMatch = url.match(/documentId=([^&]+)/) || url.match(/\\/enquiries\\/([^?]+)/);
    const docId = docIdMatch ? decodeURIComponent(docIdMatch[1]) : null;
    if (method === 'GET') {
      if (docId && inMemoryDocs.has(docId)) {
        return new Response(JSON.stringify({ name: 'test/' + docId, fields: inMemoryDocs.get(docId) }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      return new Response(JSON.stringify({ error: { code: 404, message: 'Not found' } }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    if (method === 'POST') {
      let body = {};
      try { body = JSON.parse((init && init.body) || '{}'); } catch (e) {}
      if (docId) inMemoryDocs.set(docId, body.fields || {});
      return new Response(JSON.stringify({ name: 'test/' + (docId || 'doc'), fields: body.fields || {} }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }
  return originalFetch.call(this, input, init);
};
`;
  fs.writeFileSync(shimPath, shimSource, 'utf8');
  return shimPath;
}

async function waitForServer(baseUrl, timeoutMs = 12000) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      if (res.ok) return;
    } catch (e) {}
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for test server at ${baseUrl}`);
}

function startTestServer({ port, envOverrides, shimPath }) {
  return new Promise((resolve, reject) => {
    const args = ['-r', shimPath, path.join(ROOT_DIR, 'server/server.js'), '--port', String(port), '--host', '127.0.0.1'];
    const childEnv = {
      ...process.env,
      NODE_ENV: 'test',
      USE_ENV_PORT: 'false',
      EMAIL_APP_PASSWORD: '',
      FIREBASE_SERVICE_ACCOUNT_KEY: '',
      GOOGLE_APPLICATION_CREDENTIALS: '',
      ...envOverrides
    };
    const child = spawn(process.execPath, args, {
      cwd: ROOT_DIR,
      env: childEnv,
      stdio: ['ignore', 'pipe', 'pipe']
    });

    let logs = '';
    child.stdout.on('data', chunk => { logs += chunk.toString(); });
    child.stderr.on('data', chunk => { logs += chunk.toString(); });
    child.on('exit', (code) => {
      if (code && code !== 0) {
        // Handled if server exited unexpectedly during boot
      }
    });

    waitForServer(`http://127.0.0.1:${port}`)
      .then(() => resolve({ child, getLogs: () => logs }))
      .catch(err => {
        try { child.kill('SIGKILL'); } catch (e) {}
        reject(new Error(`${err.message}\nServer logs:\n${logs}`));
      });
  });
}

async function stopTestServer(handle) {
  if (!handle || !handle.child) return;
  const child = handle.child;
  if (child.exitCode !== null) return;
  await new Promise(resolve => {
    const timer = setTimeout(() => {
      try { child.kill('SIGKILL'); } catch (e) {}
      resolve();
    }, 3000);
    child.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
    try { child.kill('SIGTERM'); } catch (e) { resolve(); }
  });
}

async function postJson(baseUrl, endpoint, payload, ip) {
  const res = await fetch(`${baseUrl}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Forwarded-For': ip
    },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, headers: res.headers, data };
}

let tokenSeq = 1;
function nextToken(prefix = 'CF-TEST-TOKEN') {
  tokenSeq += 1;
  return `${prefix}-${Date.now()}-${tokenSeq}-${Math.random().toString(36).slice(2, 10)}`;
}

async function runSuite() {
  console.log('\n=== STARLINE ADVENTURES ENQUIRY SECURITY TEST SUITE ===\n');
  const savedStore = snapshotSecureStore();
  const shimPath = createFirestoreShimFile();
  let primaryServer = null;

  try {
    // ----------------------------------------------------------
    // 1. UNIT TESTS: VALIDATION & SPAM ENGINE
    // ----------------------------------------------------------
    console.log('1. Validation & Anti-Spam Unit Tests:');

    await runCheck('Accepts valid Indian & international phone numbers', async () => {
      const validNumbers = ['9823014521', '+91 98230-14521', '09424904000', '918805123490', '+1 415 555 2671', '+971 50 123 4567'];
      for (const num of validNumbers) {
        const res = enquirySecurity.validatePhoneNumber(num);
        assert.strictEqual(res.valid, true, `Expected valid for ${num}, got ${res.error}`);
      }
      return `${validNumbers.length} valid numbers passed`;
    });

    await runCheck('Rejects fake, repeated, sequential & non-6-9 Indian phone numbers', async () => {
      const invalidNumbers = ['1234567890', '9999999999', '5123456789', '9876543210', '9898989898', '9899999999', '12345', 'abcdefghij', '0000000000'];
      for (const num of invalidNumbers) {
        const res = enquirySecurity.validatePhoneNumber(num);
        assert.strictEqual(res.valid, false, `Expected rejection for ${num}`);
      }
      return `${invalidNumbers.length} invalid numbers blocked`;
    });

    await runCheck('Rejects disposable emails, placeholder/gibberish names & meaningless messages', async () => {
      const r1 = enquirySecurity.validateAndAnalyzeEnquiry({
        name: 'Rohan Sharma',
        email: 'bot@mailinator.com',
        phone: '+91 9823014521',
        message: 'Looking for commercial zipline installation in Pune.'
      });
      assert.strictEqual(r1.valid, false);

      const r2 = enquirySecurity.validateAndAnalyzeEnquiry({
        name: 'xkzjfhqwerlkjhgfd',
        email: 'rohan@resortindia.in',
        phone: '+91 9823014521',
        message: 'Looking for commercial zipline installation in Pune.'
      });
      assert.strictEqual(r2.valid, false);

      const r3 = enquirySecurity.validateAndAnalyzeEnquiry({
        name: 'Rohan Sharma',
        email: 'rohan@resortindia.in',
        phone: '+91 9823014521',
        message: 'hi'
      });
      assert.strictEqual(r3.valid, false);

      const r4 = enquirySecurity.validateAndAnalyzeEnquiry({
        name: 'Rohan Sharma',
        email: 'rohan@resortindia.in',
        phone: '+91 9823014521',
        message: 'Buy backlinks earn $5000 fast https://bit.ly/spam https://tinyurl.com/spam2'
      });
      assert.strictEqual(r4.valid, false);
      assert.strictEqual(r4.isSpamRejected, true);
      return 'Disposable domain, gibberish, short message & multi-link spam blocked';
    });

    await runCheck('Tags single-URL enquiry as suspicious (status=flagged_spam, suppressed email)', async () => {
      const res = enquirySecurity.validateAndAnalyzeEnquiry({
        name: 'Vikram Deshmukh',
        email: 'vikram@adventurepark.in',
        phone: '+91 9823014521',
        message: 'Please review our resort site layout at https://myresort.in/layout for zipline tower placement.',
        formElapsedMs: 5000
      });
      assert.strictEqual(res.valid, true);
      assert.strictEqual(res.spamStatus, 'suspicious');
      assert.ok(res.spamReasons.includes('url_in_message'));
      return `spamScore=${res.spamScore}, spamStatus=${res.spamStatus}`;
    });

    await runCheck('Accepts concise genuine adventure enquiries (e.g. "Zipline quote")', async () => {
      const conciseRes = enquirySecurity.validateAndAnalyzeEnquiry({
        name: 'Vikram Pawar',
        email: 'vikram@adventurepark.in',
        phone: '+91 9823014521',
        message: 'Zipline quote',
        formElapsedMs: 4000
      });
      assert.strictEqual(conciseRes.valid, true, conciseRes.error);
      assert.strictEqual(conciseRes.spamStatus, 'clean');
      return 'Concise genuine 13-char enquiry accepted cleanly';
    });

    // ----------------------------------------------------------
    // 2. STATIC AUDIT: FRONTEND, BACKEND AUTH & FIRESTORE RULES
    // ----------------------------------------------------------
    console.log('\n2. Frontend, Admin Auth & Firestore Rules Security Audit:');

    await runCheck('No browser-side Firestore enquiry writes, EmailJS bypasses, or hardcoded admin secrets exist', async () => {
      const frontendFiles = ['js/script.js', 'js/firebase-init.js', 'firebase/firebase-init.js', 'js/emailjs-service.js', 'js/config.js'];
      for (const rel of frontendFiles) {
        const content = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
        assert.strictEqual(/setDoc\s*\(\s*doc\s*\([^)]*['"]enquiries['"]/.test(content), false, `Found direct enquiries setDoc in ${rel}`);
        assert.strictEqual(/addDoc\s*\(\s*collection\s*\([^)]*['"]enquiries['"]/.test(content), false, `Found direct enquiries addDoc in ${rel}`);
        assert.strictEqual(/api\.emailjs\.com/.test(content), false, `Found active EmailJS endpoint in ${rel}`);
      }
      const configSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/config.js'), 'utf8');
      assert.strictEqual(/service_cr564i3|template_01ptjdf|A8riesDbY_laz4ioq/.test(configSrc), false, 'Found active EmailJS keys in js/config.js');

      const serverSrc = fs.readFileSync(path.join(ROOT_DIR, 'server/server.js'), 'utf8');
      assert.strictEqual(serverSrc.includes('starline-admin-2026'), false, 'Found hardcoded admin secret fallback in server.js');
      assert.strictEqual(/firestore\.googleapis\.com/.test(serverSrc), false, 'Found unauthenticated Firestore REST endpoint in server.js');

      for (const htmlFile of ['index.html', 'contact.html', 'about.html', 'portfolio.html', 'gallery.html']) {
        const html = fs.readFileSync(path.join(ROOT_DIR, htmlFile), 'utf8');
        assert.strictEqual(html.includes('emailjs-service.js'), false, `Found emailjs-service.js script tag in ${htmlFile}`);
      }
      const contactHtml = fs.readFileSync(path.join(ROOT_DIR, 'contact.html'), 'utf8');
      assert.ok(contactHtml.includes('website_hp'), 'contact.html missing website_hp');
      assert.ok(contactHtml.includes('starline-turnstile-wrap'), 'contact.html missing starline-turnstile-wrap');

      // Audit synchronized firestore.rules files
      const rootRules = fs.readFileSync(path.join(ROOT_DIR, 'firestore.rules'), 'utf8');
      const mirrorRules = fs.readFileSync(path.join(ROOT_DIR, 'firebase/firestore.rules'), 'utf8');
      assert.strictEqual(rootRules, mirrorRules, 'firestore.rules and firebase/firestore.rules are out of sync');
      assert.ok(/match \/enquiries\/\{enquiryId\}[\s\S]*allow get, list: if isAdmin\(\);[\s\S]*allow create, update, delete: if false;/.test(rootRules), 'enquiries rules do not deny client writes');
      assert.ok(/match \/website_chatbot_leads\/\{leadId\}[\s\S]*allow create, update, delete: if false;/.test(rootRules), 'website_chatbot_leads rules do not deny client writes');
      assert.ok(/match \/turnstile_used_tokens\/\{tokenHash\}[\s\S]*allow read, write: if false;/.test(rootRules), 'turnstile_used_tokens must deny client access');
      return 'Zero client bypasses, synchronized Firestore rules, zero hardcoded secrets verified';
    });

    // ----------------------------------------------------------
    // 3. LIVE SERVER API SECURITY TESTS
    // ----------------------------------------------------------
    console.log('\n3. Live Express API Security Tests (Turnstile, Concurrency, Rate Limit, Spoofing, Admin, All 6 Forms):');

    primaryServer = await startTestServer({
      port: TEST_PORT,
      shimPath,
      envOverrides: {
        TURNSTILE_SITE_KEY: CF_SITEKEY_PASS,
        TURNSTILE_SECRET_KEY: CF_SECRET_PASS,
        ADMIN_SECRET: TEST_ADMIN_SECRET,
        SECURITY_SPIKE_THRESHOLD: '4'
      }
    });

    await runCheck('GET /api/turnstile-config exposes siteKey only, never secret key', async () => {
      const res = await fetch(`${BASE_URL}/api/turnstile-config`);
      assert.strictEqual(res.status, 200);
      const body = await res.json();
      assert.strictEqual(body.ok, true);
      assert.strictEqual(body.configured, true);
      assert.strictEqual(body.siteKey, CF_SITEKEY_PASS);
      assert.strictEqual(JSON.stringify(body).includes(CF_SECRET_PASS), false);
      return `siteKey=${body.siteKey}`;
    });

    await runCheck('Rejects direct POST without Turnstile token across /api/enquiry, /api/rfq, /api/quote (HTTP 403)', async () => {
      for (const [idx, endpoint] of ['/api/enquiry', '/api/rfq', '/api/quote'].entries()) {
        const res = await postJson(BASE_URL, endpoint, {
          name: 'Direct Bot',
          email: 'bot@adventurepark.in',
          phone: '+91 9823014521',
          message: 'Attempting direct API post without CAPTCHA token.'
        }, `198.51.100.${10 + idx}`);
        assert.strictEqual(res.status, 403, `${endpoint} returned ${res.status}`);
        assert.strictEqual(res.data.code, 'TURNSTILE_MISSING');
      }
      return 'All 3 endpoints returned 403 TURNSTILE_MISSING';
    });

    await runCheck('Rejects malformed Turnstile token locally (HTTP 403 TURNSTILE_MALFORMED)', async () => {
      const res = await postJson(BASE_URL, '/api/enquiry', {
        name: 'Aarav Kulkarni',
        email: 'aarav@adventurepark.in',
        phone: '+91 9823014521',
        message: 'Enquiring about commercial zip line ride specifications.',
        turnstileToken: 'bad'
      }, '198.51.100.15');
      assert.strictEqual(res.status, 403);
      assert.strictEqual(res.data.code, 'TURNSTILE_MALFORMED');
      return 'Malformed token rejected with 403';
    });

    await runCheck('Rejects invalid Turnstile token via Cloudflare Siteverify always-fail key (HTTP 403)', async () => {
      const failPort = 3201;
      const failServer = await startTestServer({
        port: failPort,
        shimPath,
        envOverrides: {
          TURNSTILE_SITE_KEY: '2x00000000000000000000AB',
          TURNSTILE_SECRET_KEY: CF_SECRET_FAIL
        }
      });
      try {
        const res = await postJson(`http://127.0.0.1:${failPort}`, '/api/enquiry', {
          name: 'Aarav Kulkarni',
          email: 'aarav@adventurepark.in',
          phone: '+91 9823014521',
          message: 'Enquiring about commercial zip line ride specifications.',
          turnstileToken: nextToken('FAKE-CF-TOKEN')
        }, '198.51.100.16');
        assert.strictEqual(res.status, 403);
        assert.ok(['TURNSTILE_INVALID', 'TURNSTILE_EXPIRED_OR_DUPLICATE'].includes(res.data.code));
        return `Cloudflare Siteverify rejection handled (${res.data.code})`;
      } finally {
        await stopTestServer(failServer);
      }
    });

    await runCheck('Fails closed (HTTP 503) if TURNSTILE_SECRET_KEY is missing', async () => {
      const unconfPort = 3202;
      const unconfServer = await startTestServer({
        port: unconfPort,
        shimPath,
        envOverrides: {
          TURNSTILE_SITE_KEY: '',
          TURNSTILE_SECRET_KEY: ''
        }
      });
      try {
        const res = await postJson(`http://127.0.0.1:${unconfPort}`, '/api/enquiry', {
          name: 'Aarav Kulkarni',
          email: 'aarav@adventurepark.in',
          phone: '+91 9823014521',
          message: 'Enquiring about commercial zip line ride specifications.',
          turnstileToken: nextToken('UNCONF-TOKEN')
        }, '198.51.100.17');
        assert.strictEqual(res.status, 503);
        assert.strictEqual(res.data.code, 'TURNSTILE_NOT_CONFIGURED');
        return 'Server failed closed with 503 TURNSTILE_NOT_CONFIGURED';
      } finally {
        await stopTestServer(unconfServer);
      }
    });

    await runCheck('Blocks populated honeypot field website_hp immediately (HTTP 400 BOT_DETECTED)', async () => {
      const res = await postJson(BASE_URL, '/api/enquiry', {
        website_hp: 'http://spammer-bot.biz',
        name: 'Aarav Kulkarni',
        email: 'aarav@adventurepark.in',
        phone: '+91 9823014521',
        message: 'Enquiring about commercial zip line ride specifications.',
        turnstileToken: nextToken('HP-TOKEN')
      }, '198.51.100.18');
      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.data.code, 'BOT_DETECTED');
      return 'Honeypot rejected with 400 BOT_DETECTED';
    });

    await runCheck('Rejects Turnstile token reuse sequentially AND under concurrent race (HTTP 403 TURNSTILE_REUSED)', async () => {
      const sharedToken = nextToken('REUSE-ONCE');
      const first = await postJson(BASE_URL, '/api/enquiry', {
        name: 'Nikhil Deshpande',
        email: 'nikhil.deshpande@ecoresorts.in',
        phone: '+91 9823014521',
        message: 'Interested in 250m dual zipline setup for our resort in Lonavala.',
        formType: 'Contact Form',
        turnstileToken: sharedToken
      }, '198.51.100.20');
      assert.strictEqual(first.status, 200, `Expected 200 first use, got ${first.status}: ${JSON.stringify(first.data)}`);
      assert.strictEqual(first.data.ok, true);

      const second = await postJson(BASE_URL, '/api/enquiry', {
        name: 'Priya Nair',
        email: 'priya.nair@hillsresort.in',
        phone: '+91 9765432189',
        message: 'Interested in giant swing installation for our adventure camp.',
        formType: 'Contact Form',
        turnstileToken: sharedToken
      }, '198.51.100.21');
      assert.strictEqual(second.status, 403);
      assert.strictEqual(second.data.code, 'TURNSTILE_REUSED');

      // Concurrent race with an identical fresh token
      const raceToken = nextToken('RACE-ONCE');
      const [raceA, raceB] = await Promise.all([
        postJson(BASE_URL, '/api/enquiry', {
          name: 'Race Caller One',
          email: 'race1@mountainpark.in',
          phone: '+91 9823098761',
          message: 'Concurrent request one for sky cycling quote.',
          turnstileToken: raceToken
        }, '198.51.100.22'),
        postJson(BASE_URL, '/api/enquiry', {
          name: 'Race Caller Two',
          email: 'race2@mountainpark.in',
          phone: '+91 9823098762',
          message: 'Concurrent request two for sky cycling quote.',
          turnstileToken: raceToken
        }, '198.51.100.23')
      ]);
      const statuses = [raceA.status, raceB.status].sort();
      assert.deepStrictEqual(statuses, [200, 403], `Concurrent race expected [200, 403], got ${JSON.stringify(statuses)}`);
      const loser = raceA.status === 403 ? raceA : raceB;
      assert.strictEqual(loser.data.code, 'TURNSTILE_REUSED');
      return `Sequential & concurrent token replay blocked 403 TURNSTILE_REUSED`;
    });

    await runCheck('Rejects invalid phone numbers, empty payloads & random gibberish via HTTP POST (HTTP 400)', async () => {
      const badPayloads = [
        { name: '', email: '', phone: '', message: '' },
        { name: 'Rohan Joshi', email: 'rohan@hillpark.in', phone: '9999999999', message: 'Looking for rope course installation in Nashik.' },
        { name: 'Rohan Joshi', email: 'rohan@hillpark.in', phone: '1234567890', message: 'Looking for rope course installation in Nashik.' },
        { name: 'Rohan Joshi', email: 'rohan@hillpark.in', phone: '5123456789', message: 'Looking for rope course installation in Nashik.' },
        { name: 'asdf', email: 'rohan@hillpark.in', phone: '+91 9823045671', message: 'Looking for rope course installation in Nashik.' },
        { name: 'Rohan Joshi', email: 'fake@mailinator.com', phone: '+91 9823045671', message: 'Looking for rope course installation in Nashik.' },
        { name: 'Rohan Joshi', email: 'rohan@hillpark.in', phone: '+91 9823045671', message: 'asdfghjklqwertyuiop' }
      ];
      for (let i = 0; i < badPayloads.length; i++) {
        const res = await postJson(BASE_URL, '/api/enquiry', {
          ...badPayloads[i],
          turnstileToken: nextToken(`BAD-${i}`)
        }, `198.51.100.${30 + i}`);
        assert.strictEqual(res.status, 400, `Payload #${i} returned ${res.status}: ${JSON.stringify(res.data)}`);
      }
      return `${badPayloads.length} invalid/spam payloads rejected with HTTP 400`;
    });

    await runCheck('Blocks repeated email & repeated phone across distinct IPs (HTTP 429 DUPLICATE_SUBMISSION)', async () => {
      const baseOk = await postJson(BASE_URL, '/api/enquiry', {
        name: 'Siddharth Verma',
        email: 'siddharth@parkbuilders.in',
        phone: '+91 9823112233',
        message: 'Requesting turnkey quote for sky cycling and rope course in Goa.',
        formType: 'Contact Form',
        turnstileToken: nextToken('DUP-BASE')
      }, '198.51.100.40');
      assert.strictEqual(baseOk.status, 200);

      // Repeat same email with new IP & new phone
      const dupEmail = await postJson(BASE_URL, '/api/enquiry', {
        name: 'Siddharth Verma',
        email: 'SIDDHARTH@parkbuilders.in',
        phone: '+91 9823445566',
        message: 'Second attempt with same email within cooldown window.',
        formType: 'Contact Form',
        turnstileToken: nextToken('DUP-EMAIL')
      }, '198.51.100.41');
      assert.strictEqual(dupEmail.status, 429);
      assert.strictEqual(dupEmail.data.code, 'DUPLICATE_SUBMISSION');
      assert.strictEqual(dupEmail.data.reason, 'duplicate_email');

      // Repeat same normalized Indian phone (leading 0 format) with new IP & new email
      const dupPhone = await postJson(BASE_URL, '/api/enquiry', {
        name: 'Siddharth Verma',
        email: 'siddharth.alt@parkbuilders.in',
        phone: '09823112233',
        message: 'Second attempt with same phone number formatted with leading 0.',
        formType: 'Contact Form',
        turnstileToken: nextToken('DUP-PHONE')
      }, '198.51.100.42');
      assert.strictEqual(dupPhone.status, 429);
      assert.strictEqual(dupPhone.data.code, 'DUPLICATE_SUBMISSION');
      assert.strictEqual(dupPhone.data.reason, 'duplicate_phone');

      return 'Duplicate email and normalized phone blocked with 429';
    });

    await runCheck('Enforces strict rate limit of 3 submissions per IP per 10 minutes (4th -> HTTP 429)', async () => {
      const burstIp = '198.51.100.77';
      const phones = ['+91 9811223341', '+91 9811223342', '+91 9811223343', '+91 9811223344'];
      for (let i = 0; i < 3; i++) {
        const okRes = await postJson(BASE_URL, '/api/enquiry', {
          name: `Customer ${i + 1}`,
          email: `customer${i + 1}@forestresort.in`,
          phone: phones[i],
          message: `Genuine adventure tower project enquiry number ${i + 1} for resort expansion.`,
          formType: 'Contact Form',
          turnstileToken: nextToken(`RATE-OK-${i}`)
        }, burstIp);
        assert.strictEqual(okRes.status, 200, `Request #${i + 1} expected 200, got ${okRes.status}: ${JSON.stringify(okRes.data)}`);
      }

      const fourthRes = await postJson(BASE_URL, '/api/enquiry', {
        name: 'Customer 4',
        email: 'customer4@forestresort.in',
        phone: phones[3],
        message: 'Fourth submission from same IP inside 10 minute window.',
        formType: 'Contact Form',
        turnstileToken: nextToken('RATE-BLOCK')
      }, burstIp);
      assert.strictEqual(fourthRes.status, 429);
      assert.strictEqual(fourthRes.data.code, 'RATE_LIMITED');
      assert.ok(Number(fourthRes.headers.get('retry-after')) > 0);

      // Spoof leftmost X-Forwarded-For while rightmost proxy hop remains 198.51.100.77 -> MUST stay blocked 429
      const spoofedRes = await postJson(BASE_URL, '/api/enquiry', {
        name: 'Spoof Attacker',
        email: 'spoof@forestresort.in',
        phone: '+91 9811223345',
        message: 'Trying to bypass IP limit using forged leftmost X-Forwarded-For header.',
        formType: 'Contact Form',
        turnstileToken: nextToken('RATE-SPOOF')
      }, '203.0.113.99, 198.51.100.77');
      assert.strictEqual(spoofedRes.status, 429);
      assert.strictEqual(spoofedRes.data.code, 'RATE_LIMITED');
      return '3 allowed, 4th & forged-XFF spoof blocked with 429 RATE_LIMITED + Retry-After';
    });

    await runCheck('Tags single-URL submission as suspicious & suppresses email notifications', async () => {
      const suspRes = await postJson(BASE_URL, '/api/enquiry', {
        name: 'Meera Nair',
        email: 'meera.nair@rivercamp.in',
        phone: '+91 9730112234',
        message: 'Please check our camp masterplan at https://rivercamp.in/plan and suggest zipline options.',
        formType: 'Contact Form',
        turnstileToken: nextToken('SUSP')
      }, '198.51.100.88');
      assert.strictEqual(suspRes.status, 200);
      assert.strictEqual(suspRes.data.spamStatus, 'suspicious');
      assert.strictEqual(suspRes.data.emailSent, false);
      assert.strictEqual(suspRes.data.allowClientEmail, false);

      const stored = JSON.parse(fs.readFileSync(path.join(SECURE_STORE_DIR, 'enquiries.json'), 'utf8'));
      const saved = stored.find(r => r.id === suspRes.data.enquiryId);
      assert.ok(saved, 'Saved record not found in enquiries.json');
      assert.strictEqual(saved.status, 'flagged_spam');
      assert.strictEqual(saved.turnstileVerified, true);
      assert.strictEqual(saved.submittedVia, 'api_v2');
      return `Tagged ${suspRes.data.enquiryId} as status=flagged_spam with email suppressed`;
    });

    await runCheck('Genuine enquiries work independently across ALL 6 website forms', async () => {
      const formCases = [
        {
          label: '1. Contact Page Form (#contactEnquiryForm)',
          endpoint: '/api/enquiry',
          ip: '198.51.100.101',
          payload: {
            name: 'Ananya Deshmukh',
            email: 'ananya.d@mahabaleshwarresort.in',
            phone: '+91 9822334451',
            product: 'Zip Line',
            message: 'We want to install a 300-meter dual commercial zipline at our Mahabaleshwar property.',
            formType: 'Contact Form'
          }
        },
        {
          label: '2. Product Page Sidebar RFQ (#sidebarProductEnquiryForm)',
          endpoint: '/api/rfq',
          ip: '198.51.100.102',
          payload: {
            name: 'Rajeshwari Kulkarni',
            email: 'rajeshwari@konkanadventure.com',
            phone: '+91 9765112233',
            product: 'Giant Swing',
            message: 'Requesting technical drawings and pricing for an A-frame Giant Swing in Ratnagiri.',
            formType: 'Product Page RFQ - Giant Swing'
          }
        },
        {
          label: '3. Request Quotation Modal (#quoteModalForm)',
          endpoint: '/api/quote',
          ip: '198.51.100.103',
          payload: {
            name: 'Karan Malhotra',
            email: 'karan@shimlahills.co.in',
            phone: '+91 9816223344',
            product: 'Sky Cycling',
            message: 'Need a twin-track sky cycling setup across our 120m valley span before November.',
            formType: 'Get a Quote'
          }
        },
        {
          label: '4. Tell Us Your Requirement Modal (#requirementModalForm)',
          endpoint: '/api/enquiry',
          ip: '198.51.100.104',
          payload: {
            name: 'Prashant Gadkari',
            email: '',
            phone: '+91 9422113355',
            message: 'Custom 3-level ninja rope course and climbing tower for a 2-acre eco-tourism park.',
            formType: 'Tell Us Your Requirement'
          }
        },
        {
          label: '5. Ask for Another Activity Modal (#askActivityModalForm)',
          endpoint: '/api/enquiry',
          ip: '198.51.100.105',
          payload: {
            name: 'Divya Suryavanshi',
            email: '',
            phone: '+91 9423112266',
            product: 'Alpine Coaster',
            message: 'Need custom hillside alpine coaster track design and safety turnkey installation.',
            formType: 'Ask for Another Activity'
          }
        },
        {
          label: '6. Website Entry Popup Form (#leadCaptureForm)',
          endpoint: '/api/enquiry',
          ip: '198.51.100.106',
          payload: {
            name: 'Snehal Joshi',
            email: 'snehal@greenvalleyagro.in',
            phone: '+91 8805123490',
            leadSource: 'Website Entry Popup',
            message: 'Lead Source: Website Entry Popup (Landing Page Lead Capture)',
            formType: 'Website Entry Popup',
            product: 'General Adventure Project Quote'
          }
        }
      ];

      const ids = [];
      for (const tc of formCases) {
        const res = await postJson(BASE_URL, tc.endpoint, {
          ...tc.payload,
          turnstileToken: nextToken('GENUINE'),
          formElapsedMs: 4200
        }, tc.ip);
        assert.strictEqual(res.status, 200, `${tc.label} failed with ${res.status}: ${JSON.stringify(res.data)}`);
        assert.strictEqual(res.data.ok, true);
        assert.strictEqual(res.data.spamStatus, 'clean');
        assert.strictEqual(res.data.allowClientEmail, false);
        assert.match(res.data.enquiryId, /^ENQ-[0-9]{8}-[A-Z0-9]{6}$/);
        ids.push(`${tc.label}=${res.data.enquiryId}`);
      }
      return `All 6 forms succeeded (${ids.length})`;
    });

    await runCheck('Admin auth blocks unauthenticated requests, rejects ?secret= query param, enforces brute-force limit & authenticates headers', async () => {
      const noAuth = await fetch(`${BASE_URL}/api/admin/security-metrics`, {
        headers: { 'X-Forwarded-For': '198.51.100.201' }
      });
      assert.strictEqual(noAuth.status, 401);

      const queryAttempt = await fetch(`${BASE_URL}/api/admin/security-metrics?secret=${encodeURIComponent(TEST_ADMIN_SECRET)}`, {
        headers: { 'X-Forwarded-For': '198.51.100.202' }
      });
      assert.strictEqual(queryAttempt.status, 401);
      const qBody = await queryAttempt.json();
      assert.strictEqual(qBody.code, 'QUERY_SECRET_FORBIDDEN');

      // Brute force 10 failures on a single IP -> 11th returns 429
      for (let i = 0; i < 10; i++) {
        const badRes = await fetch(`${BASE_URL}/api/admin/security-metrics`, {
          headers: { 'X-Admin-Secret': `wrong-secret-${i}`, 'X-Forwarded-For': '198.51.100.203' }
        });
        assert.strictEqual(badRes.status, 401);
      }
      const lockedRes = await fetch(`${BASE_URL}/api/admin/security-metrics`, {
        headers: { 'X-Admin-Secret': TEST_ADMIN_SECRET, 'X-Forwarded-For': '198.51.100.203' }
      });
      assert.strictEqual(lockedRes.status, 429);
      const lockedBody = await lockedRes.json();
      assert.strictEqual(lockedBody.code, 'ADMIN_AUTH_RATE_LIMITED');

      // Authorized header call from clean admin IP returns full metrics & events (with zero secret leaks)
      const [metricsRes, eventsRes] = await Promise.all([
        fetch(`${BASE_URL}/api/admin/security-metrics`, {
          headers: { 'Authorization': `Bearer ${TEST_ADMIN_SECRET}`, 'X-Forwarded-For': '198.51.100.204' }
        }),
        fetch(`${BASE_URL}/api/admin/security-events?limit=25`, {
          headers: { 'X-Admin-Secret': TEST_ADMIN_SECRET, 'X-Forwarded-For': '198.51.100.204' }
        })
      ]);
      assert.strictEqual(metricsRes.status, 200);
      assert.strictEqual(eventsRes.status, 200);
      const mData = await metricsRes.json();
      const eData = await eventsRes.json();
      assert.ok(mData.metrics.genuineSubmissions >= 6);
      assert.ok(mData.metrics.turnstileFailures >= 3);
      assert.ok(mData.metrics.rateLimitedRequests >= 2);
      assert.strictEqual(mData.metrics.spikeActive, true, 'Expected security spike alert active after burst');
      assert.ok(Array.isArray(eData.events) && eData.events.length > 0);
      const serialized = JSON.stringify(eData);
      assert.strictEqual(serialized.includes(CF_SECRET_PASS), false);
      assert.strictEqual(serialized.includes(TEST_ADMIN_SECRET), false);
      return `Admin auth, brute-force 429 & spike monitoring verified (events=${eData.events.length})`;
    });

    await runCheck('Atomic email notification lock prevents concurrent double-send & handles SMTP failure safely', async () => {
      const dummyId = 'ENQ-20261209-LOCK01';
      const email = 'alerts.check@ecopark.in';
      const normalizedPhone = '+919823556677';

      const [lockA, lockB] = await Promise.all([
        enquirySecurity.claimEmailNotificationLock({ enquiryId: dummyId, email, normalizedPhone }),
        enquirySecurity.claimEmailNotificationLock({ enquiryId: dummyId, email, normalizedPhone })
      ]);
      assert.strictEqual([lockA.allowed, lockB.allowed].filter(Boolean).length, 1, 'Expected strictly 1 concurrent email claim lock');

      // Simulate SMTP failure: release in-flight lock without marking permanent sent
      await enquirySecurity.completeEmailNotificationLock({
        enquiryId: dummyId,
        email,
        normalizedPhone,
        sent: false,
        errorReason: 'Simulated transient SMTP timeout'
      });

      // Retry succeeds and marks permanent sent
      const retryLock = await enquirySecurity.claimEmailNotificationLock({ enquiryId: dummyId, email, normalizedPhone });
      assert.strictEqual(retryLock.allowed, true);
      await enquirySecurity.completeEmailNotificationLock({ enquiryId: dummyId, email, normalizedPhone, sent: true });

      const sameId = await enquirySecurity.claimEmailNotificationLock({ enquiryId: dummyId, email: 'other@ecopark.in', normalizedPhone: '+919823556688' });
      assert.strictEqual(sameId.allowed, false);
      assert.strictEqual(sameId.reason, 'duplicate_enquiry_id');

      const sameContact = enquirySecurity.checkEmailNotificationCooldown({ enquiryId: 'ENQ-20261209-LOCK02', email, normalizedPhone });
      assert.strictEqual(sameContact.allowed, false);
      assert.strictEqual(sameContact.reason, 'email_notification_cooldown');

      const placeholderCheck = enquirySecurity.checkEmailNotificationCooldown({
        enquiryId: 'ENQ-20261209-LOCK03',
        email: 'no-email@starline.customer',
        normalizedPhone: '+919823556699'
      });
      assert.strictEqual(placeholderCheck.allowed, true);
      return 'Concurrent claim lock, failure recovery & contact cooldowns verified';
    });

  } finally {
    await stopTestServer(primaryServer);
    try { fs.unlinkSync(shimPath); } catch (e) {}
    restoreSecureStore(savedStore);
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed\n`);
  if (failed > 0) process.exit(1);
}

runSuite().catch(err => {
  console.error('Fatal test suite error:', err);
  process.exit(1);
});
