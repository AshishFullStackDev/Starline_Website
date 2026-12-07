import { resolvedAuthDomain } from '../firebase';

export type AuthFlowContext = 'login' | 'register' | 'reset' | 'google';

export interface FriendlyAuthError {
  code: string;
  message: string;
}

export function extractFirebaseAuthCode(err: unknown): string {
  if (!err || typeof err !== 'object') return '';
  const maybeCode = (err as { code?: unknown }).code;
  if (typeof maybeCode === 'string' && maybeCode.trim()) {
    return maybeCode.trim().toLowerCase();
  }
  const msg = err instanceof Error ? err.message : String(err);
  const match = msg.match(/\((auth\/[a-z0-9-]+)\)/i) || msg.match(/(auth\/[a-z0-9-]+)/i);
  if (match && match[1]) {
    return match[1].toLowerCase();
  }
  if (msg.includes('INVALID_LOGIN_CREDENTIALS')) {
    return 'auth/invalid-credential';
  }
  if (msg.includes('INVALID_CONTINUE_URI')) {
    return 'auth/invalid-continue-uri';
  }
  if (msg.includes('UNAUTHORIZED_DOMAIN')) {
    return 'auth/unauthorized-domain';
  }
  return '';
}

export function logSafeAuthDiagnostic(context: AuthFlowContext, err: unknown): void {
  const code = extractFirebaseAuthCode(err) || 'unknown';
  const hostname = typeof window !== 'undefined' ? window.location.hostname : 'server';
  console.warn('[QuizArena Auth Diagnostic]', {
    context,
    code,
    hostname,
    authDomain: resolvedAuthDomain,
  });
}

export function getFriendlyAuthError(err: unknown, context: AuthFlowContext = 'login'): FriendlyAuthError {
  const code = extractFirebaseAuthCode(err);
  const rawMessage = err instanceof Error ? err.message : '';
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      if (context === 'google') {
        return {
          code,
          message:
            'Google authentication returned an invalid or expired credential. Please try "Continue with Google" again or sign in with Email/Password.',
        };
      }
      return {
        code,
        message:
          'Invalid email or password. Please check your spelling, click "Forgot password?" to reset it, or use "Continue with Google" if you originally signed in with Google.',
      };

    case 'auth/account-exists-with-different-credential':
      return {
        code,
        message:
          'An account already exists with this email address using Email & Password. Please sign in with your email and password below (or use "Forgot password?" to reset it).',
      };

    case 'auth/credential-already-in-use':
      return {
        code,
        message:
          'This Google account is already linked to another Quiz Arena player profile. Please sign in directly with that account.',
      };

    case 'auth/user-not-found':
      return {
        code,
        message:
          context === 'reset'
            ? 'No account was found with this email address. Please verify the email or create a new account.'
            : 'No account exists for this email address. Please check your email or switch to "Quick Register" to create a new account.',
      };

    case 'auth/wrong-password':
      return {
        code,
        message: 'Incorrect password. Please try again or click "Forgot password?" to reset your password.',
      };

    case 'auth/email-already-in-use':
      return {
        code,
        message:
          'An account with this email already exists. Switch to "Login" to sign in, or use "Forgot password?" if you need to reset your password.',
      };

    case 'auth/weak-password':
      return {
        code,
        message: 'Password is too weak. Please use at least 6 characters with a mix of letters and numbers.',
      };

    case 'auth/invalid-email':
      return {
        code,
        message: 'Please enter a valid email address (for example, student@example.com).',
      };

    case 'auth/missing-password':
      return {
        code,
        message: 'Please enter your password.',
      };

    case 'auth/missing-email':
      return {
        code,
        message: 'Please enter your email address.',
      };

    case 'auth/too-many-requests':
      return {
        code,
        message:
          'Too many failed attempts from this device. Please wait a few minutes before trying again or reset your password.',
      };

    case 'auth/network-request-failed':
      return {
        code,
        message: 'Network error while reaching Firebase Authentication. Please check your internet connection and try again.',
      };

    case 'auth/operation-not-allowed':
      return {
        code,
        message:
          context === 'google'
            ? 'Google Sign-In is not currently enabled in Firebase Console (Authentication → Sign-in method → Google). Please enable it or use Email/Password below.'
            : 'Email/Password sign-in is not currently enabled in Firebase Console. Please sign in using "Continue with Google" above.',
      };

    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/redirect-cancelled-by-user':
      return {
        code,
        message: 'Google sign-in was cancelled before completing. Please click "Continue with Google" to try again.',
      };

    case 'auth/popup-blocked':
      return {
        code,
        message:
          'Your browser blocked the Google sign-in popup. Please allow popups for this site or use the redirect sign-in option below.',
      };

    case 'auth/redirect-operation-pending':
      return {
        code,
        message: 'A Google sign-in request is already in progress. Please wait a moment and try again.',
      };

    case 'auth/unauthorized-domain':
    case 'auth/unauthorized-continue-uri':
      return {
        code,
        message: `Domain "${hostname || 'this origin'}" is not listed under Firebase Authentication → Settings → Authorized domains. Please authorize it in Firebase Console or use Email/Password below.`,
      };

    case 'auth/invalid-continue-uri':
      return {
        code,
        message:
          'Firebase OAuth continue URL mismatch detected. Please verify the project authDomain configuration in Firebase Console.',
      };

    case 'auth/web-storage-unsupported':
      return {
        code,
        message:
          'Your browser has third-party cookies or storage disabled, which is required for Google Sign-In. Please enable cookies or use Email/Password sign-in.',
      };

    case 'auth/internal-error':
      return {
        code,
        message:
          'Firebase Authentication encountered a temporary internal error during Google Sign-In. Please try again or use Email/Password.',
      };

    case 'auth/user-disabled':
      return {
        code,
        message: 'This account has been disabled. Please contact Starline Adventures support.',
      };

    case 'auth/requires-recent-login':
      return {
        code,
        message: 'For your security, please sign out and sign back in before completing this action.',
      };

    default:
      if (rawMessage && !rawMessage.startsWith('Firebase:')) {
        return { code: code || 'auth/error', message: rawMessage };
      }
      return {
        code: code || 'auth/unknown',
        message:
          context === 'reset'
            ? `Unable to send password reset email right now${code ? ` (${code})` : ''}. Please verify your email and try again.`
            : context === 'google'
            ? `Google sign-in could not be completed${code ? ` (${code})` : ''}. Please try again or use Email/Password.`
            : `Authentication failed${code ? ` (${code})` : ''}. Please verify your details and try again.`,
      };
  }
}
