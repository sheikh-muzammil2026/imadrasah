/**
 * Shared client & server email syntax, typo, and disposable domain validation.
 * Plain JavaScript utility (safe to import in both Client and Server Components).
 */

export const EMAIL_DOMAIN_TYPOS = {
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmali.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gimail.com": "gmail.com",
  "gemail.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.om": "gmail.com",
  "gmail.cmo": "gmail.com",
  "gmail.ocm": "gmail.com",
  "gmail.org": "gmail.com",
  "gmail.net": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "yhoo.com": "yahoo.com",
  "yaoo.com": "yahoo.com",
  "yahoo.co": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "outlok.com": "outlook.com",
  "outllook.com": "outlook.com",
  "outlook.con": "outlook.com",
  "iclod.com": "icloud.com",
  "icoud.com": "icloud.com",
};

export const DISPOSABLE_EMAIL_DOMAINS = new Set([
  "mailinator.com",
  "tempmail.com",
  "temp-mail.org",
  "temp-mail.io",
  "guerrillamail.com",
  "guerrillamail.net",
  "guerrillamail.org",
  "sharklasers.com",
  "10minutemail.com",
  "10minutemail.net",
  "yopmail.com",
  "yopmail.fr",
  "throwawaymail.com",
  "trashmail.com",
  "trashmail.net",
  "fakeinbox.com",
  "getnada.com",
  "nada.email",
  "maildrop.cc",
  "dispostable.com",
  "mintemail.com",
  "mohmal.com",
  "emailondeck.com",
  "burnermail.io",
  "mailnesia.com",
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "testing.com",
  "invalid.com",
  "fake.com",
  "asdf.com",
  "abc.com",
  "xyz.xyz",
]);

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const GMAIL_BASE_LOCAL_REGEX = /^[a-z0-9.]+$/;
const GMAIL_TAG_REGEX = /^[a-z0-9._-]+$/;

/**
 * Convert ASCII digits in a number or string into Bengali numerals (০-৯).
 */
export function toBengaliDigits(value) {
  const bn = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(value ?? "").replace(/\d/g, (d) => bn[Number(d)]);
}

/**
 * Normalize and validate an email string synchronously.
 * Returns structured validation info with polite Bengali feedback.
 */
export function validateEmailSyntax(rawEmail) {
  const normalized = String(rawEmail || "").trim().toLowerCase();

  if (!normalized) {
    return {
      isValid: false,
      isEmpty: true,
      normalized: "",
      domain: "",
      isGmail: false,
      reason: "empty",
      suggestion: null,
      message: "অনুগ্রহ করে আপনার বৈধ জিমেইল বা ইমেইল ঠিকানা দিন।",
    };
  }

  if (normalized.length > 254 || !EMAIL_REGEX.test(normalized)) {
    return {
      isValid: false,
      isEmpty: false,
      normalized,
      domain: "",
      isGmail: false,
      reason: "format",
      suggestion: null,
      message: "অনুগ্রহ করে একটি সঠিক ও বৈধ জিমেইল বা ইমেইল ঠিকানা দিন।",
    };
  }

  const parts = normalized.split("@");
  if (parts.length !== 2) {
    return {
      isValid: false,
      isEmpty: false,
      normalized,
      domain: "",
      isGmail: false,
      reason: "format",
      suggestion: null,
      message: "অনুগ্রহ করে একটি সঠিক ও বৈধ জিমেইল বা ইমেইল ঠিকানা দিন।",
    };
  }

  const [localPart, domain] = parts;

  if (
    !localPart ||
    localPart.length > 64 ||
    localPart.startsWith(".") ||
    localPart.endsWith(".") ||
    localPart.includes("..") ||
    domain.startsWith(".") ||
    domain.endsWith(".") ||
    domain.startsWith("-") ||
    domain.endsWith("-") ||
    domain.includes("..")
  ) {
    return {
      isValid: false,
      isEmpty: false,
      normalized,
      domain,
      isGmail: false,
      reason: "format",
      suggestion: null,
      message: "অনুগ্রহ করে একটি সঠিক ও বৈধ জিমেইল বা ইমেইল ঠিকানা দিন।",
    };
  }

  // Check common typos (e.g., @gmial.com, @gmal.com, @gmail.co)
  if (EMAIL_DOMAIN_TYPOS[domain]) {
    const correctedDomain = EMAIL_DOMAIN_TYPOS[domain];
    const suggestion = `${localPart}@${correctedDomain}`;
    return {
      isValid: false,
      isEmpty: false,
      normalized,
      domain,
      isGmail: false,
      reason: "typo",
      suggestion,
      message: `ইমেইল ডোমেইনে বানান ভুল আছে। আপনি কি "${suggestion}" লিখতে চেয়েছেন?`,
    };
  }

  // Block disposable or placeholder domains
  if (DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
    return {
      isValid: false,
      isEmpty: false,
      normalized,
      domain,
      isGmail: false,
      reason: "disposable",
      suggestion: null,
      message: "অস্থায়ী বা ভুয়া ইমেইল গ্রহণযোগ্য নয়। অনুগ্রহ করে একটি বৈধ জিমেইল বা ইমেইল ঠিকানা দিন।",
    };
  }

  const domainLabels = domain.split(".");
  const tld = domainLabels[domainLabels.length - 1];
  if (domainLabels.some((lbl) => !lbl || lbl.startsWith("-") || lbl.endsWith("-")) || !/^[a-z]{2,24}$/.test(tld)) {
    return {
      isValid: false,
      isEmpty: false,
      normalized,
      domain,
      isGmail: false,
      reason: "domain",
      suggestion: null,
      message: "ইমেইল ডোমেইনটি সঠিক নয়। অনুগ্রহ করে একটি বৈধ জিমেইল বা ইমেইল ঠিকানা দিন।",
    };
  }

  const isGmail = domain === "gmail.com" || domain === "googlemail.com";

  // Strict Gmail username authenticity check (6–30 chars, letters/numbers/dots only, optional +alias)
  if (isGmail) {
    const plusIndex = localPart.indexOf("+");
    const baseLocal = plusIndex >= 0 ? localPart.slice(0, plusIndex) : localPart;
    const aliasTag = plusIndex >= 0 ? localPart.slice(plusIndex + 1) : "";

    if (
      !GMAIL_BASE_LOCAL_REGEX.test(baseLocal) ||
      baseLocal.startsWith(".") ||
      baseLocal.endsWith(".") ||
      baseLocal.includes("..") ||
      baseLocal.length < 6 ||
      baseLocal.length > 30 ||
      (plusIndex >= 0 && (!aliasTag || !GMAIL_TAG_REGEX.test(aliasTag)))
    ) {
      return {
        isValid: false,
        isEmpty: false,
        normalized,
        domain,
        isGmail: true,
        reason: "gmail_format",
        suggestion: null,
        message:
          "সঠিক জিমেইল ঠিকানা দিন (ইউজারনেম ৬ থেকে ৩০ অক্ষরের মধ্যে এবং শুধু ইংরেজি অক্ষর, সংখ্যা ও ডট হতে হবে)।",
      };
    }
  }

  return {
    isValid: true,
    isEmpty: false,
    normalized,
    domain,
    isGmail,
    reason: "valid",
    suggestion: null,
    message: isGmail
      ? "বৈধ জিমেইল ঠিকানা নিশ্চিত করা হয়েছে"
      : "বৈধ ইমেইল ঠিকানা নিশ্চিত করা হয়েছে",
  };
}
