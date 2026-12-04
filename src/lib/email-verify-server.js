import dns from "node:dns/promises";
import { validateEmailSyntax } from "@/lib/email-validation";

// In-memory MX verification cache (10-minute TTL) to keep repeated checks instant
const MX_CACHE = new Map();
const MX_CACHE_TTL_MS = 10 * 60 * 1000;
const DNS_TIMEOUT_MS = 4000;

const KNOWN_VALID_MAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "ymail.com",
  "rocketmail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "proton.me",
  "protonmail.com",
  "zoho.com",
  "aol.com",
  "gmx.com",
  "yandex.com",
  "mail.com",
]);

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      const err = new Error("DNS_TIMEOUT");
      err.code = "ETIMEOUT";
      setTimeout(() => reject(err), ms);
    }),
  ]);
}

async function checkDomainMx(domain) {
  if (KNOWN_VALID_MAIL_DOMAINS.has(domain)) {
    return { hasMx: true, code: "KNOWN_PROVIDER" };
  }

  const cached = MX_CACHE.get(domain);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.result;
  }

  try {
    const records = await withTimeout(dns.resolveMx(domain), DNS_TIMEOUT_MS);
    const hasMx =
      Array.isArray(records) &&
      records.some(
        (rec) => rec && typeof rec.exchange === "string" && rec.exchange.trim() !== "" && rec.exchange.trim() !== "."
      );

    if (hasMx) {
      const result = { hasMx: true, code: "OK" };
      MX_CACHE.set(domain, { result, expiresAt: Date.now() + MX_CACHE_TTL_MS });
      return result;
    }
  } catch (err) {
    const code = err?.code || "DNS_ERROR";
    if (!["ENOTFOUND", "ENODATA", "NOTFOUND", "NODATA", "NXDOMAIN"].includes(code)) {
      // Transient DNS/network failure: fail-open so real emails are never falsely rejected
      return { hasMx: true, code: `FALLBACK_${code}` };
    }
  }

  // RFC 5321 fallback: check A / AAAA records if no MX record exists
  try {
    const aRecords = await withTimeout(dns.resolve4(domain), DNS_TIMEOUT_MS);
    if (Array.isArray(aRecords) && aRecords.length > 0) {
      const result = { hasMx: true, code: "A_RECORD_OK" };
      MX_CACHE.set(domain, { result, expiresAt: Date.now() + MX_CACHE_TTL_MS });
      return result;
    }
  } catch (err) {
    const code = err?.code || "DNS_ERROR";
    if (!["ENOTFOUND", "ENODATA", "NOTFOUND", "NODATA", "NXDOMAIN"].includes(code)) {
      return { hasMx: true, code: `FALLBACK_${code}` };
    }
  }

  try {
    const aaaaRecords = await withTimeout(dns.resolve6(domain), DNS_TIMEOUT_MS);
    if (Array.isArray(aaaaRecords) && aaaaRecords.length > 0) {
      const result = { hasMx: true, code: "AAAA_RECORD_OK" };
      MX_CACHE.set(domain, { result, expiresAt: Date.now() + MX_CACHE_TTL_MS });
      return result;
    }
  } catch (err) {
    const code = err?.code || "DNS_ERROR";
    if (!["ENOTFOUND", "ENODATA", "NOTFOUND", "NODATA", "NXDOMAIN"].includes(code)) {
      return { hasMx: true, code: `FALLBACK_${code}` };
    }
  }

  const result = { hasMx: false, code: "NO_DNS_RECORDS" };
  MX_CACHE.set(domain, { result, expiresAt: Date.now() + MX_CACHE_TTL_MS });
  return result;
}

/**
 * Full server-side email verification:
 * 1. RFC-compliant syntax, typo, and disposable domain check
 * 2. Non-false-positive DNS MX / A-record check
 */
export async function verifyEmailServer(rawEmail) {
  const syntax = validateEmailSyntax(rawEmail);

  if (!syntax.isValid) {
    return {
      isValid: false,
      normalized: syntax.normalized,
      domain: syntax.domain,
      isGmail: syntax.isGmail,
      reason: syntax.reason,
      suggestion: syntax.suggestion,
      message: syntax.message,
    };
  }

  const mxCheck = await checkDomainMx(syntax.domain);
  if (!mxCheck.hasMx) {
    return {
      isValid: false,
      normalized: syntax.normalized,
      domain: syntax.domain,
      isGmail: syntax.isGmail,
      reason: "mx_invalid",
      suggestion: null,
      message:
        "এই ইমেইল ডোমেইনটির কোনো সক্রিয় মেইল সার্ভার পাওয়া যায়নি। অনুগ্রহ করে একটি সঠিক ও সক্রিয় ইমেইল ঠিকানা দিন।",
    };
  }

  return {
    isValid: true,
    normalized: syntax.normalized,
    domain: syntax.domain,
    isGmail: syntax.isGmail,
    reason: "verified",
    suggestion: null,
    message: syntax.isGmail
      ? "বৈধ জিমেইল ঠিকানা নিশ্চিত করা হয়েছে"
      : "বৈধ ইমেইল ঠিকানা নিশ্চিত করা হয়েছে",
  };
}
