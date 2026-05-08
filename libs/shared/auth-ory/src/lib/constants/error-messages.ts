export const ERROR_MESSAGES = {
  INVALID_OTP_ERROR: 'Invalid code. Please try again or resend a new one.',
  EXPIRED_OTP_ERROR: `The code has expired. Tap "Resend" to get a new one.`,
  NO_ACTIVE_LOGIN_FLOW: 'No active login flow found',
  FAILED_LOGIN_FLOW_INIT: 'Failed to initialize login flow',
  FAILED_OTP_ERROR: 'Failed to send OTP. Please check your email and try again.',
  VALID_EMAIL_TO_EXISTING_ACCOUNT: 'Enter a valid email address linked to an existing account.',
} as const;
