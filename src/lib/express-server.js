import { cookies } from "next/headers";
import { siteConfig } from "@/config/siteConfig";

/**
 * Resolves the Express backend base URL from environment variables.
 */
export function getExpressBaseUrl() {
  const configured = (
    process.env.EXPRESS_API_URL ||
    process.env.NEXT_PUBLIC_SERVER_API ||
    "http://localhost:8000"
  )
    .trim()
    .replace(/\/+$/, "");
  return configured;
}

/**
 * Extracts the authenticated user from Next.js server cookies (qk_user / qk_role).
 */
export async function getServerSessionUser() {
  try {
    const cookieStore = await cookies();
    const rawUser = cookieStore.get("qk_user")?.value;
    const rawRole = cookieStore.get("qk_role")?.value;

    let parsedUser = null;
    if (rawUser) {
      try {
        parsedUser = JSON.parse(decodeURIComponent(rawUser));
      } catch {
        parsedUser = null;
      }
    }

    const role = (
      (rawRole ? decodeURIComponent(rawRole) : "") ||
      parsedUser?.role ||
      ""
    )
      .toLowerCase()
      .trim();

    if (!parsedUser && !role) {
      return null;
    }

    return {
      id: String(parsedUser?.id || parsedUser?._id || ""),
      name: parsedUser?.name || "ব্যবহারকারী",
      email: (parsedUser?.email || "").toLowerCase().trim(),
      role: role || "student",
      image: parsedUser?.image || null,
    };
  } catch {
    return null;
  }
}

/**
 * Builds authenticated headers for Express backend requests.
 */
export async function buildExpressAuthHeaders(extraHeaders = {}) {
  const sessionUser = await getServerSessionUser();
  const headers = {
    "Content-Type": "application/json",
    ...extraHeaders,
  };

  if (sessionUser) {
    if (sessionUser.id) headers["x-user-id"] = sessionUser.id;
    if (sessionUser.role) headers["x-user-role"] = sessionUser.role;
    if (sessionUser.email) headers["x-user-email"] = sessionUser.email;
    if (sessionUser.name) headers["x-user-name"] = encodeURIComponent(sessionUser.name);
  }

  return headers;
}

/**
 * Server-only fetch helper calling Express backend directly with cache: "no-store".
 */
export async function expressFetch(path, options = {}) {
  const baseUrl = getExpressBaseUrl();
  const url = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const { auth = false, headers: customHeaders = {}, ...restOptions } = options;

  const headers = auth
    ? await buildExpressAuthHeaders(customHeaders)
    : { "Content-Type": "application/json", ...customHeaders };

  try {
    const res = await fetch(url, {
      cache: "no-store",
      ...restOptions,
      headers,
    });

    const data = await res.json().catch(() => null);
    return {
      ok: res.ok,
      status: res.status,
      data,
      error: res.ok ? null : data?.message || `HTTP ${res.status}`,
    };
  } catch (err) {
    console.error(`[expressFetch] Failed ${url}:`, err?.message || err);
    return {
      ok: false,
      status: 503,
      data: null,
      error: "এক্সপ্রেস সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।",
    };
  }
}

const DEFAULT_COURSE_IMAGE =
  "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop";

const SLUG_HOURLY_FALLBACKS = {
  "quran-foundations": "$7 / ঘণ্টা",
  "recitation-tajweed": "$8 / ঘণ্টা",
  "quran-hifz": "$10 / ঘণ্টা",
};

/**
 * Extracts ONLY the per-hour rate (never returning monthly totals like "$63/মাস" or "$72").
 */
export function extractHourlyRate(doc) {
  const direct = String(doc?.hourlyRate || doc?.hourlyFee || "").trim();
  if (direct) {
    return /ঘণ্টা|hr|hour/i.test(direct) ? direct : `${direct} / ঘণ্টা`;
  }
  const rawFee = String(doc?.fee || "").trim();
  const parenMatch = rawFee.match(/\(([^)]*(?:ঘণ্টা|hr|hour)[^)]*)\)/i);
  if (parenMatch && parenMatch[1]) {
    return parenMatch[1].replace(/\s*\/\s*/, " / ").trim();
  }
  if (/ঘণ্টা|hr|hour/i.test(rawFee)) {
    return rawFee.replace(/\s*\/\s*/, " / ").trim();
  }
  const slugKey = String(doc?.slug || doc?.id || "").toLowerCase();
  if (SLUG_HOURLY_FALLBACKS[slugKey]) {
    return SLUG_HOURLY_FALLBACKS[slugKey];
  }
  return "$7 / ঘণ্টা";
}

export function normalizeCourseModes(rawModes, fallbackLabel) {
  if (Array.isArray(rawModes) && rawModes.length > 0) {
    return rawModes.map((m) => String(m).trim()).filter(Boolean);
  }
  if (typeof rawModes === "string" && rawModes.trim()) {
    return rawModes
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);
  }
  if (fallbackLabel && /গ্রুপ|group|৩-৫/i.test(fallbackLabel)) {
    return ["১-অন-১ প্রাইভেট ক্লাস", "গ্রুপ ব্যাচ"];
  }
  return ["১-অন-১ প্রাইভেট ক্লাস"];
}

/**
 * Normalizes a course document returned from Express MongoDB so `_id` is always
 * a clean string and all display/status fields have safe defaults.
 */
export function normalizeCourseDoc(doc) {
  if (!doc) return null;
  const id = String(doc._id || doc.id || doc.slug || "");
  const titleBn = doc.titleBn || doc.title || "অনলাইন কোর্স";
  const status =
    doc.status || (doc.isPublished === false ? "pending" : "approved");
  const isPublished =
    typeof doc.isPublished === "boolean"
      ? doc.isPublished
      : status === "approved";

  const syllabus = Array.isArray(doc.syllabus)
    ? doc.syllabus
    : typeof doc.syllabus === "string"
    ? doc.syllabus
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const features =
    Array.isArray(doc.features) && doc.features.length > 0
      ? doc.features
      : [
          "৪৫ মিনিটের সরাসরি ইন্টারঅ্যাক্টিভ ১-অন-১ লাইভ ক্লাস",
          "অভিজ্ঞ ও আন্তর্জাতিক সনদপ্রাপ্ত উস্তাদদের তত্ত্বাবধান",
          "পুরুষ ও মহিলা শিক্ষার্থীদের জন্য সম্পূর্ণ স্বতন্ত্র ব্যাচ",
          "কোর্স শেষে ভেরিফাইড ডিজিটাল সার্টিফিকেট",
        ];

  return {
    ...doc,
    _id: id,
    id,
    slug: doc.slug || id,
    titleBn,
    title: titleBn,
    titleEn: doc.titleEn || "",
    department: doc.department || doc.category || "কুরআন শিক্ষা বিভাগ",
    badge: doc.badge || "অনলাইন লাইভ • নতুন ব্যাচ",
    level: doc.level || "Beginner",
    classDuration: doc.classDuration || "৪৫ মিনিট",
    duration: doc.duration || "৩ মাস (৩৬টি ক্লাস)",
    lessons: doc.lessons || "৩৬টি লাইভ ওয়ান-টু-ওয়ান ক্লাস",
    schedule: doc.schedule || "সপ্তাহে ৪ দিন (সুবিধাজনক সময়)",
    classPlatform: doc.classPlatform || "গুগল মিট / জুম লাইভ",
    batchSize: doc.batchSize || "নমনীয় ব্যাচ ও ব্যক্তিগত তত্ত্বাবধান",
    courseModes: normalizeCourseModes(doc.courseModes, doc.batchSize),
    customModeNote: doc.customModeNote || "",
    seats: Number(doc.seats) || 15,
    enrolledCount: Number(doc.enrolledCount) || 0,
    instructor:
      doc.instructor ||
      doc.teacherName ||
      doc.creatorName ||
      "অভিজ্ঞ আন্তর্জাতিক ক্বারী টিম",
    instructorBio:
      doc.instructorBio || "তাজবীদ ও মাখরাজে আন্তর্জাতিক সনদপ্রাপ্ত প্রশিক্ষক",
    specialProvision: doc.specialProvision || "",
    hourlyRate: extractHourlyRate(doc),
    fee: extractHourlyRate(doc),
    shortDesc: doc.shortDesc || doc.description || "",
    fullDesc: doc.fullDesc || doc.shortDesc || doc.description || "",
    syllabus,
    features,
    requirements:
      doc.requirements ||
      "স্মার্টফোন/কম্পিউটার, ইন্টারনেট সংযোগ এবং নিয়মিত ক্লাসে উপস্থিত থাকার মানসিকতা।",
    image: doc.image || DEFAULT_COURSE_IMAGE,
    status,
    isPublished,
    rejectionReason: doc.rejectionReason || "",
    createdBy: doc.createdBy ? String(doc.createdBy) : null,
    creatorName: doc.creatorName || doc.instructor || "",
    creatorEmail: (doc.creatorEmail || "").toLowerCase().trim(),
    creatorRole: doc.creatorRole || "admin",
    reviewedBy: doc.reviewedBy || null,
    reviewedAt: doc.reviewedAt ? String(doc.reviewedAt) : null,
    createdAt: doc.createdAt ? String(doc.createdAt) : null,
    updatedAt: doc.updatedAt ? String(doc.updatedAt) : null,
  };
}

/**
 * Fetches courses for Admin / Teacher management dashboards from Express.
 * Primary: GET /api/courses/manage (with verified auth headers).
 * Backward-compatible fallback: if a remote Express deployment hasn't been
 * redeployed yet and routes `/manage` into `/:id` (returning 400 "Invalid Course ID" or 404),
 * cleanly reads `GET /api/courses` from Express, normalizes `_id`, and filters by role/status.
 */
export async function fetchManagedCoursesServer({
  status = "all",
  search = "",
  user = null,
} = {}) {
  const sessionUser = user || (await getServerSessionUser());
  const role = String(sessionUser?.role || "admin").toLowerCase();
  const isAdminActor = role === "admin" || role === "super_admin";

  const query = new URLSearchParams();
  if (status && status !== "all") query.set("status", status);
  if (search && search.trim()) query.set("search", search.trim());

  const manageResult = await expressFetch(
    `/api/courses/manage${query.toString() ? `?${query.toString()}` : ""}`,
    { auth: true }
  );

  if (manageResult.ok && Array.isArray(manageResult.data?.courses)) {
    const courses = manageResult.data.courses.map(normalizeCourseDoc);
    const publishedCourses = Array.isArray(manageResult.data?.publishedCourses)
      ? manageResult.data.publishedCourses.map(normalizeCourseDoc)
      : courses.filter((c) => c.status === "approved" && c.isPublished);

    const stats = manageResult.data?.stats || {
      total: courses.length,
      published: courses.filter((c) => c.status === "approved" && c.isPublished).length,
      pending: courses.filter((c) => c.status === "pending").length,
      rejected: courses.filter((c) => c.status === "rejected").length,
    };

    return { courses, publishedCourses, stats, error: null };
  }

  // Fallback when remote Express server has not yet deployed `/api/courses/manage`
  const isMissingManageRoute =
    manageResult.status === 400 || manageResult.status === 404;

  if (!isMissingManageRoute) {
    return {
      courses: [],
      publishedCourses: [],
      stats: { total: 0, published: 0, pending: 0, rejected: 0 },
      error: manageResult.error || "কোর্স তালিকা লোড করা যায়নি।",
    };
  }

  const allResult = await expressFetch("/api/courses", { auth: false });
  if (!allResult.ok || !Array.isArray(allResult.data)) {
    return {
      courses: [],
      publishedCourses: [],
      stats: { total: 0, published: 0, pending: 0, rejected: 0 },
      error: allResult.error || "কোর্স তালিকা লোড করা যায়নি।",
    };
  }

  const normalizedAll = allResult.data
    .map(normalizeCourseDoc)
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  const publishedCourses = normalizedAll.filter(
    (c) => c.status === "approved" && c.isPublished
  );

  const scopedCourses = isAdminActor
    ? normalizedAll
    : normalizedAll.filter((c) => {
        const matchId =
          sessionUser?.id && c.createdBy && String(c.createdBy) === String(sessionUser.id);
        const matchEmail =
          sessionUser?.email &&
          c.creatorEmail &&
          c.creatorEmail.toLowerCase() === sessionUser.email.toLowerCase();
        return Boolean(matchId || matchEmail);
      });

  const stats = {
    total: scopedCourses.length,
    published: scopedCourses.filter((c) => c.status === "approved" && c.isPublished)
      .length,
    pending: scopedCourses.filter((c) => c.status === "pending").length,
    rejected: scopedCourses.filter((c) => c.status === "rejected").length,
  };

  let filtered = scopedCourses;
  if (status === "published" || status === "approved") {
    filtered = filtered.filter((c) => c.status === "approved" && c.isPublished);
  } else if (status === "pending") {
    filtered = filtered.filter((c) => c.status === "pending");
  } else if (status === "rejected") {
    filtered = filtered.filter((c) => c.status === "rejected");
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.titleBn.toLowerCase().includes(q) ||
        c.titleEn.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q) ||
        c.creatorName.toLowerCase().includes(q)
    );
  }

  return {
    courses: filtered,
    publishedCourses,
    stats,
    error: null,
  };
}

/**
 * Merges published courses fetched from Express MongoDB `courses` collection
 * with fallback static `siteConfig.courses` (deduplicated by slug) so newly
 * published DB courses always appear immediately without losing core catalog items.
 */
export async function fetchPublishedCoursesServer({ limit, search } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (limit) params.set("limit", String(limit));

  const endpoint = limit
    ? `/api/courses/available${params.toString() ? `?${params.toString()}` : ""}`
    : `/api/courses${params.toString() ? `?${params.toString()}` : ""}`;

  const result = await expressFetch(endpoint, { auth: false });
  const rawDbCourses = Array.isArray(result.data) ? result.data : [];

  // Safeguard: strictly keep only approved & published courses even if remote Express is pre-redeploy
  const dbCourses = rawDbCourses
    .map(normalizeCourseDoc)
    .filter((c) => c && c.status === "approved" && c.isPublished);

  const seenSlugs = new Set(
    dbCourses.map((c) => String(c.slug || c._id || c.id || "").toLowerCase())
  );

  const fallbackCourses = (siteConfig.courses || [])
    .filter((c) => !seenSlugs.has(String(c.slug || c._id || c.id || "").toLowerCase()))
    .map((c) => {
      const rate = extractHourlyRate(c);
      return {
        ...c,
        _id: String(c._id || c.id || c.slug),
        status: "approved",
        isPublished: true,
        hourlyRate: rate,
        fee: rate,
        courseModes: normalizeCourseModes(c.courseModes, c.batchSize),
        customModeNote: c.customModeNote || "",
        features: Array.isArray(c.features) ? c.features : [],
        syllabus: Array.isArray(c.syllabus) ? c.syllabus : [],
      };
    });

  const merged = [...dbCourses, ...fallbackCourses];
  if (limit && Number.isFinite(Number(limit))) {
    return merged.slice(0, Number(limit));
  }
  return merged;
}

/**
 * Fetches a single published/accessible course by ObjectId or slug from Express,
 * falling back to `siteConfig.courses` for legacy/static slugs.
 */
export async function fetchCourseBySlugOrIdServer(idOrSlug) {
  const param = decodeURIComponent(String(idOrSlug || "")).trim();
  if (param) {
    const result = await expressFetch(`/api/courses/${encodeURIComponent(param)}`, {
      auth: false,
    });
    if (result.ok && result.data && (result.data.slug || result.data._id || result.data.id)) {
      return normalizeCourseDoc(result.data);
    }

    // If remote Express only supports ObjectId on /:id, scan GET /api/courses by slug
    if (result.status === 400 || result.status === 404) {
      const listResult = await expressFetch("/api/courses", { auth: false });
      if (listResult.ok && Array.isArray(listResult.data)) {
        const lowerParam = param.toLowerCase();
        const matched = listResult.data.find(
          (c) =>
            String(c._id || "").toLowerCase() === lowerParam ||
            String(c.slug || "").toLowerCase() === lowerParam
        );
        if (matched) return normalizeCourseDoc(matched);
      }
    }
  }

  const lower = param.toLowerCase();
  const fallback =
    (siteConfig.courses || []).find((c) => {
      const slugMatch = (c.slug || "").toLowerCase() === lower;
      const idMatch = String(c._id || c.id || "").toLowerCase() === lower;
      const aliasMatch =
        (lower === "nurani" && c.slug === "quran-foundations") ||
        (lower === "nazera" && c.slug === "recitation-tajweed") ||
        (lower === "hifz" && c.slug === "quran-hifz");
      return slugMatch || idMatch || aliasMatch;
    }) || siteConfig.courses?.[0] || null;

  return fallback
    ? {
        ...fallback,
        _id: String(fallback._id || fallback.id || fallback.slug),
        hourlyRate: extractHourlyRate(fallback),
        fee: extractHourlyRate(fallback),
        courseModes: normalizeCourseModes(fallback.courseModes, fallback.batchSize),
        customModeNote: fallback.customModeNote || "",
        status: "approved",
        isPublished: true,
      }
    : null;
}
