import crypto from 'crypto';

const PASSWORD_RESET_TOKEN_PATTERN = /^[a-f0-9]{64}$/i;

export function isPasswordResetTokenFormatValid(token: string) {
  return PASSWORD_RESET_TOKEN_PATTERN.test(token);
}

export function hashPasswordResetToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function getPasswordResetTokenCandidates(token: string) {
  return [hashPasswordResetToken(token), token];
}
