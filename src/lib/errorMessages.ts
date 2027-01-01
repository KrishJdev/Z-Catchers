import { errorStatus, retrySeconds, type ActionError, type ErrorPayload } from './errors';

export type Recovery = 'retry' | 'signIn' | 'refresh' | 'checkStatus';
export type Feedback = {
  tone: 'success' | 'info' | 'warning' | 'error';
  message: string;
  recovery?: Recovery;
};

export function errorFeedback(issue: ActionError): Feedback {
  switch (issue.code) {
    case 'UNAUTHORIZED':
      return { tone: 'warning', message: 'Sign in with Discord to continue.', recovery: 'signIn' };
    case 'FORBIDDEN':
      return { tone: 'error', message: 'You do not have permission to do this.' };
    case 'MEMBER_REQUIRED':
      return { tone: 'error', message: 'Choose a member to view their sleep history.' };
    case 'MEMBER_UNAVAILABLE':
      return { tone: 'warning', message: 'This profile is unavailable. Return to the roster and select a member.' };
    case 'INVALID_MONTH':
      return { tone: 'error', message: 'Choose a valid month in the calendar.' };
    case 'STATUS_CHANGED':
      return { tone: 'warning', message: 'Something changed. Refresh to review the latest details.', recovery: 'refresh' };
    case 'RATE_LIMITED': {
      const seconds = retrySeconds(issue.retryAfterSeconds);
      if (!seconds) return { tone: 'warning', message: 'Please wait a moment before trying again.' };
      const minutes = Math.floor(seconds / 60);
      const remainder = seconds % 60;
      const wait = [minutes ? minutes + 'm' : '', remainder ? remainder + 's' : ''].filter(Boolean).join(' ');
      return { tone: 'warning', message: 'Try again in ' + wait + '.' };
    }
    case 'SAVE_UNCONFIRMED':
      return { tone: 'warning', message: 'We could not confirm your changes. Check your status before retrying.', recovery: 'checkStatus' };
    case 'OFFLINE':
      return { tone: 'warning', message: 'You are offline. Reconnect and try again.', recovery: 'retry' };
    case 'HISTORY_UNAVAILABLE':
      return { tone: 'error', message: 'Could not load sleep history. Please try again.', recovery: 'retry' };
    case 'SERVICE_UNAVAILABLE':
      return { tone: 'error', message: 'Z-Catchers is temporarily unavailable. Please try again.', recovery: 'retry' };
  }
}

export function apiError(issue: ActionError & { code: Exclude<ActionError['code'], 'OFFLINE'> }) {
  const body: ErrorPayload = { code: issue.code, success: false, error: errorFeedback(issue).message };
  const seconds = retrySeconds(issue.retryAfterSeconds);
  if (issue.code === 'RATE_LIMITED' && seconds) body.retryAfterSeconds = seconds;
  return { body, status: errorStatus[issue.code] };
}
