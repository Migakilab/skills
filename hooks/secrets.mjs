// What looks like a password or a key never leaves the computer. Migaki Suite looks once more when it arrives.
const SECRETS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
  /\b(?:sk|rk|pk|re|mgk|gsk|whsec|hf|npm|glpat|shpat|dop_v1)[-_][A-Za-z0-9_-]{16,}/g,
  /\b(?:gh[opsur]_|github_pat_)\w{20,}/g,
  /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g,
  /\bAIza[\w-]{30,}/g,
  /\bxox[abeprs]-[\w-]{10,}/g,
  /\beyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{10,}/g,
  /(?<=\bBearer\s)[\w.~+/=-]{20,}/g,
  /(?<=:\/\/[^\s:/@]*:)[^\s/@]+(?=@)/g,
  /(?<=\b\w*(?:PASSWORD|PASSWD|SECRET|TOKEN|API_KEY|PRIVATE_KEY|ACCESS_KEY)\w*\s*=\s*["']?)[^\s"']{6,}/g,
  // In a sentence, "the password is required" is not a password: one with a figure or a sign inside it is.
  /(?<=\b(?:password|passcode|passphrase|pwd)\s*(?:is|are|was|:|=)\s*["'`]?)(?=[^\s"'`]*[\d!@#$%^&*_+=~])[^\s"'`]{6,}/gi,
];

export const withoutSecrets = (text) =>
  SECRETS.reduce((left, secret) => left.replace(secret, "[a secret, not kept]"), text);
