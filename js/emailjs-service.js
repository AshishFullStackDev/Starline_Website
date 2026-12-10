/**
 * Starline Adventures - Client-Side EmailJS Service (Disabled)
 * Email notifications are dispatched exclusively by the secured Node/Express backend
 * after Cloudflare Turnstile verification, rate limiting, and anti-spam checks.
 */

(function () {
  'use strict';

  async function sendEnquiryEmail() {
    return {
      sent: false,
      disabled: true,
      error: 'Client-side EmailJS dispatch is disabled; notifications are sent exclusively by the backend.'
    };
  }

  if (typeof window !== 'undefined') {
    window.StarlineEmailJS = {
      getConfig: function () {
        return { disabled: true, recipientEmail: 'starlineadventure@gmail.com' };
      },
      sendEnquiryEmail: sendEnquiryEmail,
      loadSdk: function () {
        return Promise.resolve(null);
      }
    };
  }
})();
