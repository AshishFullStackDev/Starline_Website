/**
 * Starline Adventures - Firebase Client Integration (Modular SDK)
 * Project: starline-website-f2f87
 * Direct client-side Firestore submission for static hosting compatibility.
 */

(function () {
  'use strict';

  // NEW FIREBASE PROJECT CONFIGURATION
  const FIREBASE_CONFIG = {
    projectId: "starline-website-f2f87",
    appId: "1:1062561310475:web:starline-website-f2f87",
    apiKey: "AIzaSyCa16whyY9AL2s_DUr__85V7odYzgd0W94",
    authDomain: "starline-website-f2f87.firebaseapp.com",
    firestoreDatabaseId: "(default)",
    storageBucket: "starline-website-f2f87.firebasestorage.app",
    messagingSenderId: "1062561310475"
  };

  let firebaseApp = null;
  let firestoreDb = null;
  let modularSdk = null;
  let initPromise = null;

  async function loadModularSdk() {
    if (modularSdk) return modularSdk;
    if (initPromise) return initPromise;

    initPromise = (async function () {
      try {
        // Modern Firebase v12.19.0 Modular Web SDK loaded dynamically from Google gstatic CDN
        const appModule = await import('https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js');
        const firestoreModule = await import('https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js');

        // Suppress benign internal gRPC idle stream disconnection messages
        if (typeof firestoreModule.setLogLevel === 'function') {
          firestoreModule.setLogLevel('silent');
        }

        firebaseApp = appModule.initializeApp(FIREBASE_CONFIG);
        firestoreDb = firestoreModule.getFirestore(firebaseApp);

        modularSdk = {
          initializeApp: appModule.initializeApp,
          getFirestore: firestoreModule.getFirestore,
          collection: firestoreModule.collection,
          doc: firestoreModule.doc,
          getDoc: firestoreModule.getDoc,
          setDoc: firestoreModule.setDoc,
          serverTimestamp: firestoreModule.serverTimestamp,
          app: firebaseApp,
          db: firestoreDb
        };

        return modularSdk;
      } catch (err) {
        console.warn('⚠️ [StarlineFirebase] Modular SDK load note:', err && err.message ? err.message : err);
        throw err;
      }
    })();

    return initPromise;
  }

  // Generate 6 uppercase alphanumeric characters (A-Z and 0-9)
  function generateRandomAlphanumeric(length = 6) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const bytes = new Uint8Array(length);
      crypto.getRandomValues(bytes);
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

  // Format: ENQ-YYYYMMDD-XXXXXX
  function generateEnquiryId(date = new Date()) {
    const yyyy = String(date.getFullYear());
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}${mm}${dd}`;
    const randStr = generateRandomAlphanumeric(6);
    return `ENQ-${dateStr}-${randStr}`;
  }

  // Check against existing Firestore document IDs before saving
  async function getUniqueDocumentId(sdk, preferredId = null) {
    if (preferredId && typeof preferredId === 'string' && /^ENQ-[0-9]{8}-[A-Z0-9]{6}$/.test(preferredId.trim())) {
      const cleanId = preferredId.trim();
      if (sdk && sdk.db && sdk.doc && sdk.getDoc) {
        try {
          const docRef = sdk.doc(sdk.db, 'enquiries', cleanId);
          const snap = await sdk.getDoc(docRef);
          if (!snap.exists()) return cleanId;
        } catch (e) {
          return cleanId;
        }
      } else {
        return cleanId;
      }
    }

    for (let attempt = 0; attempt < 10; attempt++) {
      const candidateId = generateEnquiryId();
      if (sdk && sdk.db && sdk.doc && sdk.getDoc) {
        try {
          const docRef = sdk.doc(sdk.db, 'enquiries', candidateId);
          const snap = await sdk.getDoc(docRef);
          if (snap && snap.exists()) {
            console.log(`[Firebase ID Check]: ID [${candidateId}] already exists. Generating new ID...`);
            continue;
          }
        } catch (e) {
          // If read is not permitted or offline, proceed with high-entropy candidate
        }
      }
      return candidateId;
    }
    return generateEnquiryId();
  }

  // Exposed API: window.StarlineFirebase
  window.StarlineFirebase = {
    config: FIREBASE_CONFIG,
    generateEnquiryId: generateEnquiryId,
    
    // Explicit initialization if called
    init: async function () {
      return await loadModularSdk();
    },

    /**
     * Route enquiry submissions through the secured /api/enquiry backend pipeline
     * so Turnstile verification, rate limiting, and anti-spam checks are never bypassed.
     */
    saveEnquiry: async function (payload) {
      if (!payload || typeof payload !== 'object') {
        throw new Error('Invalid submission payload');
      }

      const apiUrl = (typeof window !== 'undefined' && window.STARLINE_CONFIG && typeof window.STARLINE_CONFIG.getEnquiryApiUrl === 'function')
        ? window.STARLINE_CONFIG.getEnquiryApiUrl()
        : '/api/enquiry';

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data || data.ok !== true) {
        const err = new Error((data && data.error) || 'Unable to submit your enquiry right now. Please try again.');
        err.status = response.status;
        err.code = data && data.code;
        throw err;
      }

      // Trigger EmailJS fallback only if server approved clean submission and SMTP wasn't dispatched
      if (!data.emailSent && data.allowClientEmail === true && data.spamStatus === 'clean' && typeof window !== 'undefined') {
        try {
          if (!window.StarlineEmailJS) {
            try {
              await import('/js/emailjs-service.js');
            } catch (e) {}
          }
          if (window.StarlineEmailJS && typeof window.StarlineEmailJS.sendEnquiryEmail === 'function') {
            const emailRes = await window.StarlineEmailJS.sendEnquiryEmail(Object.assign({}, payload, {
              id: data.enquiryId || data.id,
              spamStatus: data.spamStatus,
              turnstileVerified: true
            }));
            if (emailRes && emailRes.sent) {
              data.emailSent = true;
            }
          }
        } catch (emailErr) {}
      }

      return data;
    }
  };

  // Lazy-load SDK: Preload on first user interaction with forms/inputs or on saveEnquiry
  if (typeof document !== 'undefined') {
    const triggerLazyInit = function () {
      loadModularSdk().catch(() => {});
      document.removeEventListener('focusin', triggerLazyInit);
      document.removeEventListener('pointerdown', triggerLazyInit);
    };
    document.addEventListener('focusin', triggerLazyInit, { once: true, passive: true });
    document.addEventListener('pointerdown', triggerLazyInit, { once: true, passive: true });
  }
})();
