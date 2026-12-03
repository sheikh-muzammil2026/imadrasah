import crypto from "node:crypto";

const OTP_SECRET =
  process.env.BETTER_AUTH_SECRET ||
  process.env.OTP_SECRET ||
  "imadrasah-default-otp-secret-key";

/**
 * Generates a cryptographically secure 6-digit numeric OTP string.
 */
export function generateSixDigitOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

/**
 * Computes a salted SHA-256 hash of an OTP bound to email + purpose.
 */
export function hashOtpCode(email, otp, purpose = "course_enrollment") {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const cleanOtp = String(otp || "").trim();
  return crypto
    .createHmac("sha256", OTP_SECRET)
    .update(`${purpose}:${normalizedEmail}:${cleanOtp}`)
    .digest("hex");
}

/**
 * Constant-time verification of a 6-digit OTP against a stored hash.
 */
export function verifyOtpHash(email, otp, purpose, storedHash) {
  if (!storedHash || !otp) return false;
  const candidateHash = hashOtpCode(email, otp, purpose);
  const a = Buffer.from(candidateHash, "hex");
  const b = Buffer.from(String(storedHash), "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
