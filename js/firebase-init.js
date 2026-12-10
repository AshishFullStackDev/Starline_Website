/**
 * Starline Adventures - Client Enquiry Helper
 * Project: starline-website-f2f87
 * All enquiry submissions must pass through the secured backend API (/api/enquiry).
 * Direct browser-to-Firestore writes and client EmailJS dispatch are strictly disabled.
 */

(function () {
  'use strict';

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

  function generateEnquiryId(date = new Date()) {
    const yyyy = String(date.getFullYear());
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `ENQ-${yyyy}${mm}${dd}-${generateRandomAlphanumeric(6)}`;
  }

  window.StarlineFirebase = {
    generateEnquiryId: generateEnquiryId,

    /**
     * Submit enquiry strictly via the secured Express backend API.
     */
    saveEnquiry: async function (payload, endpointPath = '/api/enquiry') {
      if (!payload || typeof payload !== 'object') {
        throw new Error('Invalid submission payload');
      }

      const apiUrl = (typeof window !== 'undefined' && window.STARLINE_CONFIG && typeof window.STARLINE_CONFIG.getApiEndpointUrl === 'function')
        ? window.STARLINE_CONFIG.getApiEndpointUrl(endpointPath)
        : endpointPath;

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

      return data;
    }
  };
})();
