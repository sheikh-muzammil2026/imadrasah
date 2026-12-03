import dns from "node:dns/promises";
import { validateEmailSyntax } from "@/lib/email-validation";

// In-memory MX verification cache (10-minute TTL) to keep repeated checks instant
const MX_CACHE = new Map();
const MX_CACHE_TTL_MS = 10 * 60 * 1000;
const DNS_TIMEOUT_MS = 3500;

const KNOWN_VALID_MAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "icloud.com",
  "me.com",
  "proton.me",
  "protonmail.com",
  "zoho.com",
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
  const cached = MX_CACHE.get(domain);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.result;
  }

  try {
    const records = await withTimeout(dns.resolveMx(domain), DNS_TIMEOUT_MS);
    const hasMx =
      Array.isArray(records) &&
      records.some((rec) => rec && typeof rec.exchange === "string" && rec.exchange.trim() !== "" && rec.exchange.trim() !== ".");

    const result = {
      hasMx,
      code: hasMx ? "OK" : "NO_MX",
    };

    MX_CACHE.set(domain, { result, expiresAt: Date.now() + MX_CACHE_TTL_MS });
    return result;
  } catch (err) {
    const code = err?.code || "DNS_ERROR";

    // Definitive non-existent domain or no MX records
    if (
      code === "ENOTFOUND" ||
      code === "ENODATA" ||
      code === "NOTFOUND" ||
      code === "NODATA" ||
      code === "NXDOMAIN"
    ) {
      const result = { hasMx: false, code };
      MX_CACHE.set(domain, { result, expiresAt: Date.now() + MX_CACHE_TTL_MS });
      return result;
    }

    // Transient network/DNS timeout: allow well-known mail providers, reject unknown unverified domains conservatively
    if (KNOWN_VALID_MAIL_DOMAINS.has(domain)) {
      return { hasMx: true, code: "TRUSTED_PROVIDER_FALLBACK" };
    }

    return { hasMx: false, code };
  }
}

/**
 * Full server-side email verification:
 * 1. Syntax, typo, and disposable domain check
 * 2. DNS MX record verification via dns.promises.resolveMx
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
        "এই ইমেইল ডোমেইনটির কোনো বৈধ মেইল সার্ভার পাওয়া যায়নি। অনুগ্রহ করে একটি সঠিক ও সক্রিয় জিমেইল/ইমেইল ঠিকানা দিন।",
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
