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
  return '';
}

export function getFriendlyAuthError(err: unknown, context: AuthFlowContext = 'login'): FriendlyAuthError {
  const code = extractFirebaseAuthCode(err);
  const rawMessage = err instanceof Error ? err.message : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return {
        code,
        message:
          'Invalid email or password. Please check your spelling, click "Forgot password?" to reset it, or use "Continue with Google" if you originally signed in with Google.',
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
          'Email/Password sign-in is not currently enabled in Firebase Console. Please sign in using "Continue with Google" above.',
      };

    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return {
        code,
        message: 'Google sign-in popup was closed before completing. Please try again.',
      };

    case 'auth/popup-blocked':
      return {
        code,
        message: 'Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.',
      };

    case 'auth/unauthorized-domain':
      return {
        code,
        message: 'This domain is not authorized for Google Sign-In in Firebase Console. Please contact support or use Email/Password.',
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
            ? 'Unable to send password reset email right now. Please verify your email and try again.'
            : context === 'google'
            ? 'Google sign-in could not be completed. Please try again.'
            : 'Authentication failed. Please verify your details and try again.',
      };
  }
}
