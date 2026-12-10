# Security Summary

- **Eliminated Client-Side Database & Email Bypasses**: Removed direct browser Firestore writes (`enquiries`) and unauthenticated fallback paths from `js/script.js`, `js/firebase-init.js`, and `firebase/firebase-init.js`. Updated `firestore.rules` and `firebase/firestore.rules` so enquiry documents require the `ENQ-YYYYMMDD-XXXXXX` format, valid length/email checks, `turnstileVerified == true`, `submittedVia == 'api_v2'`, and `spamScore < 60`.
- **Cloudflare Turnstile Enforcement**: Integrated Turnstile across all six enquiry and popup forms (`#contactEnquiryForm`, `.enquiry-form` / `#sidebarProductEnquiryForm`, `#quoteModalForm`, `#requirementModalForm`, `#askActivityModalForm`, and `#leadCaptureForm`). Added `GET /api/turnstile-config` (site key only) and server-side verification via Cloudflare Siteverify API in `server/enquiry-security.js` with fail-closed `503` when misconfigured and SHA-256 single-use token replay rejection (`403 TURNSTILE_REUSED`).
- **Honeypot, Rate Limiting & Duplicate Detection**: Standardized the `website_hp` honeypot across all forms and rejected populated honeypot submissions with HTTP `400`. Enforced a strict `3` requests per IP per `10` minutes rate limit across `/api/enquiry`, `/api/rfq`, and `/api/quote` (HTTP `429` + `Retry-After`) backed by `.secure_store/rate_limits.json` and Firestore transactions when Admin SDK is active. Added 2-minute exact-fingerprint and 15-minute per-email / per-phone duplicate blocks (`429 DUPLICATE_SUBMISSION`).
- **Strict Validation & Email Notification Protection**: Enforced independent server-side Indian mobile (`[6-9]\d{9}`, blocking repeated/sequential fakes) and E.164 international phone validation, disposable email blocking, gibberish/placeholder rejection, heuristic spam scoring (`clean`, `suspicious`, rejected `>= 60`), per-ID/per-contact email cooldowns, and suppression of notifications for suspicious records and `no-email@starline.customer` placeholders.

## PoC Verification

Executed `node scripts/test_enquiry_security.js` against a live Express test instance (`server/server.js --port 3199`) using Cloudflare Turnstile's official verification API test keys (`1x00000000000000000000AA` / `2x0000000000000000000000000000000AA`), isolated test IPs, and restored `.secure_store/` state after completion:

- **18/18 checks passed (0 failed)**:
  - **Direct POST without Turnstile token** to `/api/enquiry`, `/api/rfq`, `/api/quote`: rejected with HTTP `403 TURNSTILE_MISSING`.
  - **Invalid / malformed / reused Turnstile token**: rejected with HTTP `403` (`TURNSTILE_MALFORMED`, `TURNSTILE_INVALID`, `TURNSTILE_REUSED`), and missing server secret failed closed with HTTP `503 TURNSTILE_NOT_CONFIGURED`.
  - **Populated honeypot (`website_hp`)**: rejected immediately with HTTP `400 BOT_DETECTED`.
  - **Invalid phone numbers & empty/random/disposable payloads**: rejected with HTTP `400 VALIDATION_ERROR`.
  - **Repeated email / normalized phone across distinct IPs**: rejected with HTTP `429 DUPLICATE_SUBMISSION`.
  - **Multiple rapid submissions (>3 per IP in 10 min)**: 4th request rejected with HTTP `429 RATE_LIMITED` and `Retry-After`.
  - **Suspicious single-URL enquiry**: saved with `status: 'flagged_spam'`, `spamStatus: 'suspicious'`, `turnstileVerified: true`, and email notification suppressed (`emailSent: false`, `allowClientEmail: false`).
  - **Genuine enquiries verified independently** across Contact Form (`/api/enquiry`), Product Sidebar RFQ (`/api/rfq`), Request Quotation Modal (`/api/quote`), Tell Us Your Requirement Modal (`/api/enquiry`, optional email omitted), and Website Entry Popup (`/api/enquiry`): all returned HTTP `200` with `spamStatus: 'clean'` and valid `ENQ-...` IDs.
