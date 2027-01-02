import { errorStatus, retrySeconds, type ActionError, type ErrorPayload } from './errors';

export type Recovery = 'retry' | 'signIn' | 'refresh' | 'checkStatus';
export type Feedback = {
  tone: 'success' | 'info' | 'warning' | 'error';
  message: string;
  recovery?: Recovery;
};

export function errorFeedback(issue: ActionError): Feedback {
  switch (issue.code) {
    case 'REAUTH_REQUIRED':
      return { tone: 'warning', message: 'Confirm your Discord account before continuing.', recovery: 'signIn' };
    case 'INVALID_DEADLINE':
      return { tone: 'error', message: 'Enter a valid completion deadline with a timezone.' };
    case 'INVALID_METASTRIKE':
      return { tone: 'error', message: 'Choose an available sleep cycle and enter a reason of 1–500 characters.' };
    case 'METASTRIKE_MISSING':
      return { tone: 'warning', message: 'This request is no longer available. Refresh your Metastrike history.', recovery: 'refresh' };
    case 'INVALID_MOD_ACTION':
      return { tone: 'error', message: 'Check the selected record and required fields before submitting.' };
    case 'MOD_TARGET_MISSING':
      return { tone: 'warning', message: 'This record is no longer available. Refresh to review the latest details.', recovery: 'refresh' };
    case 'PUNISHMENT_ROLLOUT_CLOSED':
      return { tone: 'info', message: 'Punishment tools are closed for now.' };
    case 'PUNISHMENT_SERVICE_UNAVAILABLE':
      return { tone: 'error', message: 'Could not reach the punishment service. Try again.', recovery: 'retry' };
    case 'UNAUTHORIZED':
      return { tone: 'warning', message: 'Sign in with Discord to continue.', recovery: 'signIn' };
    case 'FORBIDDEN':
      return { tone: 'error', message: 'You do not have permission to do this.' };
    case 'MEMBER_REQUIRED':
      return { tone: 'error', message: 'Choose a member to view their sleep history.' };
    case 'NO_PUSH_DEVICE':
      return { tone: 'warning', message: 'No active device is registered. Enable or repair alerts on this device.' };
    case 'MEMBER_UNAVAILABLE':
      return { tone: 'warning', message: 'This profile is unavailable. Return to the roster and select a member.' };
    case 'INVALID_SLEEP':
      return { tone: 'error', message: 'Check the selected night and wake time. You can edit nights from the last seven days.' };
    case 'WAKE_FUTURE':
      return { tone: 'error', message: 'Choose a wake time that has already passed in your profile time zone.' };
    case 'WAKE_BEFORE_BED':
      return { tone: 'error', message: 'Choose a wake time after your check-in.' };
    case 'WAKE_CLOCK_CHANGE':
      return { tone: 'error', message: 'Choose an unambiguous local time outside the clock change.' };
    case 'INVALID_SETTINGS':
      return { tone: 'error', message: 'Check your journal link, time zone and daily sleep times.' };
    case 'REMINDER_FAILED':
      return { tone: 'error', message: 'Could not deliver the reminder. Please retry.' };
    case 'PENDING_REVIEW':
      return { tone: 'warning', message: 'Reload the page, review the pending schedule, and try again.', recovery: 'refresh' };
    case 'INVALID_REMINDER':
      return { tone: 'warning', message: 'A reminder is unavailable for this member right now.' };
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
    case 'STRIKE_HISTORY_UNAVAILABLE':
      return { tone: 'error', message: 'Strike history is currently unavailable.', recovery: 'retry' };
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
