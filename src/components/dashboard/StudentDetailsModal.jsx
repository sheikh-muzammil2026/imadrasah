"use client";

import { useState, useEffect, useRef } from "react";
import { useReactToPrint } from "react-to-print";
import {
  X,
  Printer,
  CheckCircle2,
  XCircle,
  Clock,
  Mail,
  Phone,
  Globe2,
  MapPin,
  User,
  Users,
  Calendar,
  BookOpen,
  GraduationCap,
  Languages,
  ShieldCheck,
  CreditCard,
  Clock3,
  CalendarDays,
  FileText,
  Sparkles,
  Hash,
  Loader2,
  MessageSquare,
  AlertCircle,
  UserCheck,
  Award,
  Layers,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

const EMPTY_FALLBACK = "তথ্য দেওয়া হয়নি";

function hasVal(v) {
  if (v === undefined || v === null) return false;
  if (Array.isArray(v)) return v.length > 0;
  return String(v).trim() !== "";
}

function formatDateBn(dateVal, includeTime = false) {
  if (!dateVal) return EMPTY_FALLBACK;
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return String(dateVal);
  if (includeTime) {
    return d.toLocaleString("bn-BD", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return d.toLocaleDateString("bn-BD", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatListOrText(val) {
  if (Array.isArray(val)) {
    const cleaned = val.map((item) => String(item || "").trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned.join(", ") : EMPTY_FALLBACK;
  }
  return hasVal(val) ? String(val).trim() : EMPTY_FALLBACK;
}

function formatGender(val) {
  const g = String(val || "").toLowerCase().trim();
  if (!g) return EMPTY_FALLBACK;
  if (g === "male" || g === "পুরুষ") return "পুরুষ (Male)";
  if (g === "female" || g === "মহিলা" || g === "নারী") return "মহিলা (Female)";
  return String(val);
}

function formatStatusLabel(status, isAdmission = false) {
  const s = String(status || (isAdmission ? "pending" : "active")).toLowerCase();
  if (isAdmission) {
    if (s === "approved") return "অনুমোদিত";
    if (s === "rejected") return "বাতিলকৃত";
    return "অপেক্ষমাণ";
  }
  if (s === "inactive") return "নিষ্ক্রিয়";
  if (s === "suspended") return "স্থগিত";
  return "সক্রিয়";
}

function formatAuthProvider(val) {
  const p = String(val || "").toLowerCase().trim();
  if (!p) return "ইমেইল ও পাসওয়ার্ড";
  if (p === "google") return "Google OAuth";
  if (p === "credentials" || p === "email") return "ইমেইল ও পাসওয়ার্ড";
  return String(val);
}

function InfoCell({ icon: Icon, label, value, mono = false }) {
  const display = hasVal(value) ? String(value).trim() : EMPTY_FALLBACK;
  const isEmpty = display === EMPTY_FALLBACK;

  return (
    <div className="rounded-xl bg-[#F8FBFF] border border-[#90CAF9]/45 px-3.5 py-2.5 space-y-0.5 print:border-slate-200 print:bg-white">
      <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
        {Icon && <Icon className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />}
        <span>{label}</span>
      </p>
      <p
        className={`text-xs sm:text-[13px] font-bold leading-snug break-words ${
          mono ? "font-mono" : ""
        } ${isEmpty ? "text-slate-400 italic font-medium" : "text-[#072B66]"}`}
      >
        {display}
      </p>
    </div>
  );
}

function SectionHeading({ numberBn, icon: Icon, titleBn, titleEn }) {
  return (
    <div className="flex items-center justify-between gap-2 pb-2 border-b-2 border-[#E3F2FD] print:border-slate-200">
      <div className="flex items-center gap-2.5">
        <span className="w-7 h-7 rounded-lg bg-[#0D47A1] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
          {numberBn}
        </span>
        <div className="flex items-center gap-1.5">
          {Icon && <Icon className="w-4 h-4 text-[#2196F3] shrink-0" />}
          <h4 className="text-sm sm:text-base font-extrabold text-[#072B66]">
            {titleBn}
          </h4>
        </div>
      </div>
      {titleEn && (
        <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-wider text-slate-400 font-ubuntu-sans">
          {titleEn}
        </span>
      )}
    </div>
  );
}

export default function StudentDetailsModal({
  mode = "student", // "student" | "admission"
  student = null,
  enrollment = null,
  fallbackEnrollments = [],
  isOpen = false,
  onClose,
  onApprove,
  onReject,
  processingId = null,
}) {
  const printRef = useRef(null);
  const [freshData, setFreshData] = useState(null);
  const [loadingFresh, setLoadingFresh] = useState(false);
  const [financeHistory, setFinanceHistory] = useState(null);

  const isAdmissionMode = mode === "admission";
  const targetId = isAdmissionMode
    ? enrollment?._id || enrollment?.id || null
    : student?._id || student?.id || null;

  const financeStudentEmail = (
    isAdmissionMode ? enrollment?.userEmail : student?.email
  )?.trim()?.toLowerCase() || "";
  const financeStudentId = (
    isAdmissionMode ? enrollment?.studentId : student?.studentId
  )?.trim() || "";
  const financeCacheKey = `${targetId || ""}|${financeStudentEmail}|${financeStudentId}`;

  // Fetch student finance payment history for Admin view (silently skipped for non-admin roles)
  useEffect(() => {
    if (!isOpen || isAdmissionMode || (!targetId && !financeStudentEmail)) return;

    let cancelled = false;
    const params = new URLSearchParams();
    if (financeStudentEmail) params.set("email", financeStudentEmail);
    if (financeStudentId) params.set("studentId", financeStudentId);

    fetch(
      buildApiUrl(
        `/api/finance/user-history/${encodeURIComponent(targetId || "lookup")}?${params.toString()}`
      ),
      { headers: buildClientAuthHeaders() }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.success) {
          setFinanceHistory({
            cacheKey: financeCacheKey,
            summary: data.summary || { totalIncome: 0, totalExpense: 0, count: 0 },
            transactions: Array.isArray(data.transactions) ? data.transactions : [],
          });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isOpen, isAdmissionMode, targetId, financeStudentEmail, financeStudentId, financeCacheKey]);

  const activeFinanceHistory =
    !isAdmissionMode && financeHistory && financeHistory.cacheKey === financeCacheKey
      ? financeHistory
      : null;

  // Fetch complete fresh MongoDB record when modal opens
  useEffect(() => {
    if (!isOpen || !targetId) return;

    let cancelled = false;
    const loadFullRecord = async () => {
      setLoadingFresh(true);
      try {
        const endpoint = isAdmissionMode
          ? `/api/course-enrollments/${encodeURIComponent(targetId)}`
          : `/api/users/users/${encodeURIComponent(targetId)}`;

        const res = await fetch(buildApiUrl(endpoint), {
          headers: buildClientAuthHeaders(),
        });
        const data = await res.json().catch(() => ({}));
        if (!cancelled && res.ok && data.success) {
          setFreshData({
            targetId: String(targetId),
            mode,
            ...data,
          });
        }
      } catch (err) {
        console.error("Failed to fetch full student/admission details:", err);
      } finally {
        if (!cancelled) setLoadingFresh(false);
      }
    };

    loadFullRecord();
    return () => {
      cancelled = true;
    };
  }, [isOpen, targetId, isAdmissionMode, mode]);

  // Escape key close & body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);

  const activeFresh =
    freshData && targetId && freshData.targetId === String(targetId) && freshData.mode === mode
      ? freshData
      : null;

  // Resolve merged objects depending on mode (keep live status/ID updates from parent state on top)
  const admissionDoc = isAdmissionMode
    ? {
        ...(enrollment || {}),
        ...(activeFresh?.enrollment || {}),
        ...(enrollment?.status ? { status: enrollment.status } : {}),
        ...(enrollment?.studentId ? { studentId: enrollment.studentId } : {}),
        ...(enrollment?.adminFeedback !== undefined ? { adminFeedback: enrollment.adminFeedback } : {}),
      }
    : null;

  const studentUserDoc = isAdmissionMode
    ? activeFresh?.user || null
    : { ...(student || {}), ...(activeFresh?.user || {}) };

  const studentEnrollments = isAdmissionMode
    ? admissionDoc
      ? [admissionDoc]
      : []
    : Array.isArray(activeFresh?.enrollments) && activeFresh.enrollments.length > 0
      ? activeFresh.enrollments
      : Array.isArray(fallbackEnrollments)
        ? fallbackEnrollments
        : [];

  const latestEnrollment = studentEnrollments[0] || null;
  const studentAssignments = Array.isArray(activeFresh?.assignments) ? activeFresh.assignments : [];

  const displayName = isAdmissionMode
    ? admissionDoc?.userName || studentUserDoc?.name || "ভর্তি আবেদনকারী"
    : studentUserDoc?.name || latestEnrollment?.userName || "শিক্ষার্থী প্রোফাইল";

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${isAdmissionMode ? "Admission_Form" : "Student_Profile"}_${String(displayName).replace(/\s+/g, "_")}`,
  });

  if (!isOpen || (!student && !enrollment)) return null;

  const photoSrc = studentUserDoc?.image || studentUserDoc?.photoUrl || "";
  const studentIdDisplay =
    (isAdmissionMode ? admissionDoc?.studentId : studentUserDoc?.studentId) ||
    studentUserDoc?.studentId ||
    latestEnrollment?.studentId ||
    "";

  const statusRaw = isAdmissionMode
    ? String(admissionDoc?.status || "pending").toLowerCase()
    : String(studentUserDoc?.status || "active").toLowerCase();

  const isPending = isAdmissionMode && statusRaw === "pending";
  const isApprovedOrActive = isAdmissionMode
    ? statusRaw === "approved"
    : statusRaw === "active";
  const isRejectedOrInactive = isAdmissionMode
    ? statusRaw === "rejected"
    : statusRaw === "inactive" || statusRaw === "suspended";

  const isProcessing = Boolean(
    processingId && targetId && String(processingId) === String(targetId)
  );

  // Unified field getters (fallback to latest enrollment in student directory mode so zero submitted fields are missed)
  const emailVal = isAdmissionMode
    ? admissionDoc?.userEmail || studentUserDoc?.email
    : studentUserDoc?.email || latestEnrollment?.userEmail;
  const phoneVal = isAdmissionMode
    ? admissionDoc?.phone || studentUserDoc?.phone
    : studentUserDoc?.phone || latestEnrollment?.phone;
  const whatsappVal = isAdmissionMode
    ? admissionDoc?.whatsapp || studentUserDoc?.whatsapp || admissionDoc?.phone
    : studentUserDoc?.whatsapp || latestEnrollment?.whatsapp || phoneVal;
  const fatherNameVal = isAdmissionMode
    ? admissionDoc?.fatherName || studentUserDoc?.fatherName
    : studentUserDoc?.fatherName || latestEnrollment?.fatherName;
  const dobVal = isAdmissionMode
    ? admissionDoc?.dateOfBirth || studentUserDoc?.dateOfBirth
    : studentUserDoc?.dateOfBirth || latestEnrollment?.dateOfBirth;
  const countryVal = isAdmissionMode
    ? admissionDoc?.country || studentUserDoc?.country
    : studentUserDoc?.country || latestEnrollment?.country;
  const nationalityVal = isAdmissionMode
    ? admissionDoc?.nationality || studentUserDoc?.nationality
    : studentUserDoc?.nationality || latestEnrollment?.nationality;
  const languagesVal = isAdmissionMode
    ? admissionDoc?.languagesUnderstood || studentUserDoc?.languagesUnderstood
    : studentUserDoc?.languagesUnderstood || latestEnrollment?.languagesUnderstood;
  const addressVal = studentUserDoc?.address || admissionDoc?.address || "";
  const genderVal = studentUserDoc?.gender || admissionDoc?.gender || "";
  const bioVal = studentUserDoc?.bio || "";

  const enrolledCourses = Array.isArray(studentUserDoc?.enrolledCourses)
    ? studentUserDoc.enrolledCourses
    : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-details-modal-title"
        className="relative w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-[#90CAF9]/80 overflow-hidden my-3 sm:my-4 flex flex-col max-h-[92vh] font-bornomala"
      >
        {/* Top Sticky Toolbar (Non-Printable) */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#90CAF9]/50 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0">
              {isAdmissionMode ? (
                <FileText className="w-5 h-5" />
              ) : (
                <GraduationCap className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <h2
                id="student-details-modal-title"
                className="text-sm sm:text-base font-extrabold text-[#072B66] truncate"
              >
                {isAdmissionMode
                  ? "সম্পূর্ণ ভর্তি আবেদনপত্র"
                  : "শিক্ষার্থীর পূর্ণাঙ্গ একাডেমিক প্রোফাইল"}
              </h2>
              <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <span>শুধুমাত্র পাঠযোগ্য রেকর্ড</span>
                {loadingFresh && (
                  <span className="inline-flex items-center gap-1 text-[#2196F3] font-bold">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>ডাটাবেজ থেকে হালনাগাদ হচ্ছে...</span>
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E3F2FD] hover:bg-[#2196F3] text-[#0D47A1] hover:text-white text-xs font-bold transition cursor-pointer"
              title="প্রিন্ট বা পিডিএফ সংরক্ষণ করুন"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">প্রিন্ট / PDF</span>
            </button>

            {isPending && onApprove && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onApprove(targetId)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold transition cursor-pointer"
              >
                {isProcessing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>অনুমোদন করুন</span>
              </button>
            )}

            {isPending && onReject && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onReject(admissionDoc)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-bold transition cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>বাতিল করুন</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 hover:text-[#072B66] hover:bg-[#E3F2FD]/70 transition cursor-pointer"
              aria-label="বন্ধ করুন"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Academic Record Body */}
        <div className="overflow-y-auto flex-1 bg-slate-50/70 p-3 sm:p-6">
          <div
            ref={printRef}
            className="bg-white rounded-2xl border border-[#90CAF9]/70 shadow-sm overflow-hidden print:border-0 print:shadow-none print:rounded-none"
          >
            {/* Institutional Hero Banner */}
            <div className="bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white px-5 sm:px-8 py-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-white/15">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-[#90CAF9]" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-extrabold tracking-tight leading-tight">
                      {siteConfig.nameBn}
                    </p>
                    <p className="text-[10px] text-[#90CAF9] font-ubuntu-sans uppercase tracking-wider">
                      {siteConfig.nameEn}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest bg-white/15 border border-white/20 px-2.5 py-1 rounded-full font-ubuntu-sans">
                  {isAdmissionMode ? "ADMISSION APPLICATION" : "OFFICIAL STUDENT RECORD"}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                {/* Profile Avatar */}
                <div className="shrink-0">
                  {photoSrc ? (
                    <img
                      src={photoSrc}
                      alt={displayName}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-3 border-white/80 shadow-lg bg-white"
                    />
                  ) : (
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white/15 border-2 border-white/40 flex items-center justify-center text-3xl sm:text-4xl font-extrabold text-white shadow-inner">
                      {String(displayName).charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                {/* Primary Identity Details */}
                <div className="flex-1 text-center sm:text-left space-y-2.5 min-w-0">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white break-words">
                      {displayName}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        isApprovedOrActive
                          ? "bg-emerald-400/20 text-emerald-100 border border-emerald-300/40"
                          : isRejectedOrInactive
                            ? "bg-red-400/20 text-red-100 border border-red-300/40"
                            : "bg-amber-400/20 text-amber-100 border border-amber-300/40"
                      }`}
                    >
                      {isApprovedOrActive ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : isRejectedOrInactive ? (
                        <XCircle className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      <span>{formatStatusLabel(statusRaw, isAdmissionMode)}</span>
                    </span>
                  </div>

                  {isAdmissionMode && admissionDoc?.courseTitle && (
                    <p className="text-xs sm:text-sm font-bold text-[#E3F2FD]">
                      আবেদনকৃত কোর্স: {admissionDoc.courseTitle}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5 text-xs text-[#E3F2FD]">
                    {hasVal(studentIdDisplay) && (
                      <span className="inline-flex items-center gap-1.5 bg-white/15 px-2.5 py-1 rounded-lg font-mono font-bold text-white border border-white/20">
                        <Hash className="w-3.5 h-3.5 text-[#90CAF9]" />
                        <span>ID: {studentIdDisplay}</span>
                      </span>
                    )}
                    {hasVal(emailVal) && (
                      <span className="inline-flex items-center gap-1.5 break-all">
                        <Mail className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                        <span>{emailVal}</span>
                      </span>
                    )}
                    {hasVal(phoneVal) && (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                        <span>{phoneVal}</span>
                      </span>
                    )}
                    {hasVal(countryVal) && (
                      <span className="inline-flex items-center gap-1.5">
                        <Globe2 className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                        <span>{countryVal}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Structured Content Sections */}
            <div className="p-4 sm:p-7 space-y-6">
              {/* Alert Banner if Admission Rejected with Feedback */}
              {isAdmissionMode && statusRaw === "rejected" && hasVal(admissionDoc?.adminFeedback) && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-extrabold text-red-800">আবেদন বাতিলের কারণ / মন্তব্য</p>
                    <p className="text-xs text-red-700 leading-relaxed">{admissionDoc.adminFeedback}</p>
                  </div>
                </div>
              )}

              {/* SECTION 1: ব্যক্তিগত ও অভিভাবক তথ্য */}
              <section className="space-y-3">
                <SectionHeading
                  numberBn="১"
                  icon={User}
                  titleBn="ব্যক্তিগত ও অভিভাবক তথ্য"
                  titleEn="Personal & Guardian Information"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <InfoCell icon={User} label="শিক্ষার্থীর পূর্ণ নাম" value={displayName} />
                  <InfoCell icon={Users} label="পিতা / অভিভাবকের নাম" value={fatherNameVal} />
                  <InfoCell icon={Calendar} label="জন্ম তারিখ" value={formatDateBn(dobVal)} />
                  <InfoCell icon={Globe2} label="জাতীয়তা" value={nationalityVal} />
                  <InfoCell icon={Globe2} label="বসবাসের দেশ" value={countryVal} />
                  <InfoCell
                    icon={Languages}
                    label="জানা / বোঝা ভাষা"
                    value={formatListOrText(languagesVal)}
                  />
                  {!isAdmissionMode && (
                    <InfoCell icon={UserCheck} label="লিঙ্গ" value={formatGender(genderVal)} />
                  )}
                  <InfoCell
                    icon={Hash}
                    label="শিক্ষার্থী আইডি"
                    value={studentIdDisplay}
                    mono
                  />
                  <InfoCell
                    icon={ShieldCheck}
                    label={isAdmissionMode ? "আবেদনের স্ট্যাটাস" : "অ্যাকাউন্ট স্ট্যাটাস"}
                    value={formatStatusLabel(statusRaw, isAdmissionMode)}
                  />
                </div>

                {!isAdmissionMode && (
                  <div className="rounded-xl bg-[#F8FBFF] border border-[#90CAF9]/45 px-4 py-3 space-y-1">
                    <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>সংক্ষিপ্ত পরিচিতি / বায়ো</span>
                    </p>
                    <p
                      className={`text-xs sm:text-[13px] leading-relaxed ${
                        hasVal(bioVal) ? "text-[#072B66] font-medium" : "text-slate-400 italic"
                      }`}
                    >
                      {hasVal(bioVal) ? bioVal : EMPTY_FALLBACK}
                    </p>
                  </div>
                )}
              </section>

              {/* SECTION 2: যোগাযোগ, ঠিকানা ও ভেরিফিকেশন */}
              <section className="space-y-3">
                <SectionHeading
                  numberBn="২"
                  icon={Phone}
                  titleBn="যোগাযোগ ও ঠিকানা"
                  titleEn="Contact & Address Details"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <InfoCell icon={Mail} label="ইমেইল ঠিকানা" value={emailVal} />
                  <InfoCell icon={Phone} label="মোবাইল / ফোন নম্বর" value={phoneVal} />
                  <InfoCell icon={MessageSquare} label="হোয়াটসঅ্যাপ নম্বর" value={whatsappVal} />
                  <InfoCell icon={MapPin} label="সম্পূর্ণ ঠিকানা" value={addressVal} />
                  <InfoCell
                    icon={ShieldCheck}
                    label="ইমেইল ভেরিফিকেশন"
                    value={
                      (isAdmissionMode ? admissionDoc?.emailVerified : studentUserDoc?.emailVerified)
                        ? "ভেরিফাইড (Verified)"
                        : "ভেরিফাইড নয়"
                    }
                  />
                  {isAdmissionMode ? (
                    <>
                      <InfoCell
                        icon={UserCheck}
                        label="আবেদনকারীর ধরন"
                        value={
                          admissionDoc?.isGuest
                            ? "গেস্ট আবেদনকারী (Guest OTP)"
                            : "নিবন্ধিত শিক্ষার্থী অ্যাকাউন্ট"
                        }
                      />
                      <InfoCell
                        icon={ShieldCheck}
                        label="ভেরিফিকেশন মাধ্যম"
                        value={
                          admissionDoc?.verificationMethod ||
                          (admissionDoc?.emailVerifiedByMx ? "MX ডোমেইন যাচাইকৃত" : EMPTY_FALLBACK)
                        }
                      />
                      <InfoCell
                        icon={Calendar}
                        label="ইমেইল ভেরিফাই তারিখ"
                        value={formatDateBn(admissionDoc?.verifiedAt, true)}
                      />
                    </>
                  ) : (
                    <InfoCell
                      icon={ShieldCheck}
                      label="লগইন মাধ্যম"
                      value={formatAuthProvider(studentUserDoc?.authProvider)}
                    />
                  )}
                </div>
              </section>

              {/* SECTION 3: ADMISSION COURSE DETAILS OR STUDENT ENROLLED COURSES */}
              {isAdmissionMode ? (
                <section className="space-y-3">
                  <SectionHeading
                    numberBn="৩"
                    icon={BookOpen}
                    titleBn="কোর্স, ক্লাস সময়সূচি ও ফি তথ্য"
                    titleEn="Course, Schedule & Billing Details"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <InfoCell icon={BookOpen} label="নির্বাচিত কোর্স" value={admissionDoc?.courseTitle} />
                    <InfoCell icon={Layers} label="কোর্স স্লাগ" value={admissionDoc?.courseSlug} mono />
                    <InfoCell icon={Hash} label="কোর্স আইডি" value={admissionDoc?.courseId} mono />
                    <InfoCell
                      icon={Clock3}
                      label="পছন্দের ক্লাসের সময়"
                      value={admissionDoc?.preferredSchedule}
                    />
                    <InfoCell
                      icon={CalendarDays}
                      label="পছন্দের ক্লাসের দিনসমূহ"
                      value={formatListOrText(admissionDoc?.preferredDays)}
                    />
                    <InfoCell icon={CreditCard} label="কোর্স ফি" value={admissionDoc?.fee} />
                    <InfoCell
                      icon={CreditCard}
                      label="পেমেন্ট মাধ্যম"
                      value={admissionDoc?.paymentMethod}
                    />
                    <InfoCell
                      icon={CreditCard}
                      label="প্রদত্ত অর্থ"
                      value={
                        hasVal(admissionDoc?.paidAmount)
                          ? `${admissionDoc?.currency || "BDT"} ${admissionDoc.paidAmount}`
                          : EMPTY_FALLBACK
                      }
                      mono
                    />
                    <InfoCell
                      icon={Hash}
                      label="ট্রানজেকশন আইডি (TxnID)"
                      value={admissionDoc?.transactionId}
                      mono
                    />
                    <InfoCell
                      icon={Phone}
                      label="প্রেরকের নম্বর / হিসাব"
                      value={admissionDoc?.senderNumber}
                      mono
                    />
                    <InfoCell
                      icon={Calendar}
                      label="পেমেন্টের তারিখ"
                      value={formatDateBn(admissionDoc?.paymentDate)}
                    />
                    <InfoCell
                      icon={User}
                      label="লিংকড ইউজার আইডি"
                      value={admissionDoc?.userId}
                      mono
                    />
                  </div>
                </section>
              ) : (
                <>
                  {/* Student Mode Section 3: ভর্তিকৃত কোর্স ও আবেদন ইতিহাস */}
                  <section className="space-y-3">
                    <SectionHeading
                      numberBn="৩"
                      icon={BookOpen}
                      titleBn="ভর্তিকৃত কোর্স ও ভর্তি ইতিহাস"
                      titleEn="Enrolled Courses & Admission History"
                    />

                    {/* Active Enrolled Courses Pills */}
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-[#0D47A1]">
                        সক্রিয় ভর্তিকৃত কোর্সসমূহ ({enrolledCourses.length}টি):
                      </p>
                      {enrolledCourses.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {enrolledCourses.map((c, idx) => (
                            <div
                              key={`${c.courseSlug || c.courseTitle || idx}-${idx}`}
                              className="rounded-xl bg-[#E3F2FD]/45 border border-[#90CAF9]/60 px-3.5 py-2.5 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-extrabold text-[#072B66] truncate">
                                  {c.courseTitle || c.courseSlug || "কোর্স"}
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  ভর্তির তারিখ: {formatDateBn(c.enrolledAt)}
                                </p>
                              </div>
                              <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                সক্রিয়
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic bg-[#F8FBFF] border border-[#90CAF9]/35 rounded-xl px-3.5 py-2.5">
                          {EMPTY_FALLBACK}
                        </p>
                      )}
                    </div>

                    {/* All Admission Submissions History */}
                    <div className="space-y-2 pt-1">
                      <p className="text-xs font-bold text-[#0D47A1]">
                        ভর্তি আবেদনের রেকর্ডসমূহ ({studentEnrollments.length}টি):
                      </p>
                      {studentEnrollments.length > 0 ? (
                        <div className="space-y-2.5">
                          {studentEnrollments.map((enr) => {
                            const enrStatus = String(enr.status || "pending").toLowerCase();
                            return (
                              <div
                                key={enr._id || enr.id}
                                className="rounded-xl bg-[#F8FBFF] border border-[#90CAF9]/45 p-3.5 space-y-2"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <p className="text-xs sm:text-sm font-extrabold text-[#072B66]">
                                    {enr.courseTitle || enr.courseSlug || "কোর্স আবেদন"}
                                  </p>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      enrStatus === "approved"
                                        ? "bg-emerald-100 text-emerald-800"
                                        : enrStatus === "rejected"
                                          ? "bg-red-100 text-red-800"
                                          : "bg-amber-100 text-amber-800"
                                    }`}
                                  >
                                    {formatStatusLabel(enrStatus, true)}
                                  </span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-600">
                                  <p>
                                    <span className="text-slate-400 font-bold">পছন্দের সময়: </span>
                                    <span className="font-semibold text-[#072B66]">
                                      {hasVal(enr.preferredSchedule) ? enr.preferredSchedule : EMPTY_FALLBACK}
                                    </span>
                                  </p>
                                  <p>
                                    <span className="text-slate-400 font-bold">পছন্দের দিন: </span>
                                    <span className="font-semibold text-[#072B66]">
                                      {formatListOrText(enr.preferredDays)}
                                    </span>
                                  </p>
                                  <p>
                                    <span className="text-slate-400 font-bold">আবেদনের তারিখ: </span>
                                    <span className="font-semibold text-[#072B66]">
                                      {formatDateBn(enr.appliedAt)}
                                    </span>
                                  </p>
                                  <p>
                                    <span className="text-slate-400 font-bold">ফি / পেমেন্ট: </span>
                                    <span className="font-semibold text-[#072B66]">
                                      {hasVal(enr.paidAmount)
                                        ? `${enr.currency || "BDT"} ${enr.paidAmount}`
                                        : hasVal(enr.fee)
                                          ? enr.fee
                                          : EMPTY_FALLBACK}
                                      {hasVal(enr.paymentMethod) ? ` (${enr.paymentMethod})` : ""}
                                    </span>
                                  </p>
                                  {hasVal(enr.transactionId) && (
                                    <p>
                                      <span className="text-slate-400 font-bold">ট্রানজেকশন আইডি: </span>
                                      <span className="font-mono font-semibold text-[#0D47A1]">
                                        {enr.transactionId}
                                      </span>
                                    </p>
                                  )}
                                  {hasVal(enr.adminFeedback) && (
                                    <p className="sm:col-span-2 text-red-600">
                                      <span className="font-bold">অ্যাডমিন মন্তব্য: </span>
                                      <span>{enr.adminFeedback}</span>
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic bg-[#F8FBFF] border border-[#90CAF9]/35 rounded-xl px-3.5 py-2.5">
                          কোনো ভর্তি আবেদনের রেকর্ড পাওয়া যায়নি।
                        </p>
                      )}
                    </div>
                  </section>

                  {/* Student Mode Section 4: নির্ধারিত ব্যাচ ও উস্তাদ */}
                  <section className="space-y-3">
                    <SectionHeading
                      numberBn="৪"
                      icon={Award}
                      titleBn="নির্ধারিত ব্যাচ ও উস্তাদ"
                      titleEn="Assigned Batches & Teachers"
                    />
                    {studentAssignments.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {studentAssignments.map((assign) => (
                          <div
                            key={assign._id || assign.id}
                            className="rounded-xl bg-[#F8FBFF] border border-[#90CAF9]/55 p-3.5 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-extrabold text-[#072B66]">
                                {assign.type === "one_to_one"
                                  ? "১-টু-১ ব্যক্তিগত ক্লাস"
                                  : assign.name || "ব্যাচ"}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E3F2FD] text-[#0D47A1]">
                                {assign.type === "one_to_one" ? "১-টু-১" : "ব্যাচ / গ্রুপ"}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600">
                              <span className="text-slate-400 font-bold">উস্তাদ: </span>
                              <span className="font-bold text-[#0D47A1]">
                                {assign.teacherName || EMPTY_FALLBACK}
                              </span>
                            </p>
                            {hasVal(assign.courseTitle) && (
                              <p className="text-[11px] text-slate-600">
                                <span className="text-slate-400 font-bold">কোর্স: </span>
                                <span>{assign.courseTitle}</span>
                              </p>
                            )}
                            {hasVal(assign.schedule) && (
                              <p className="text-[11px] text-slate-600">
                                <span className="text-slate-400 font-bold">সময়সূচি: </span>
                                <span>{assign.schedule}</span>
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic bg-[#F8FBFF] border border-[#90CAF9]/35 rounded-xl px-3.5 py-2.5">
                        এখনও কোনো ব্যাচ বা উস্তাদ নির্ধারিত হয়নি।
                      </p>
                    )}
                  </section>
                  {/* Student Mode Section 5 (Admin): আর্থিক ও ফি পেমেন্ট ইতিহাস */}
                  {activeFinanceHistory && (
                    <section className="space-y-3">
                      <SectionHeading
                        numberBn="৫"
                        icon={CreditCard}
                        titleBn="আর্থিক ও ফি পেমেন্ট ইতিহাস"
                        titleEn="Fee & Finance Report History"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="rounded-xl bg-[#F4F9FF] border border-[#90CAF9]/70 px-4 py-3 flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-600">মোট পরিশোধিত ফি</span>
                          <span className="text-base font-black text-emerald-700">
                            ৳{Number(activeFinanceHistory.summary?.totalIncome || 0).toLocaleString("bn-BD")}
                          </span>
                        </div>
                        <div className="rounded-xl bg-[#F8FBFF] border border-[#90CAF9]/60 px-4 py-3 flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-600">মোট রসিদ / লেনদেন</span>
                          <span className="text-base font-black text-[#072B66]">
                            {Number(activeFinanceHistory.summary?.count || 0).toLocaleString("bn-BD")}টি
                          </span>
                        </div>
                      </div>

                      {activeFinanceHistory.transactions.length > 0 ? (
                        <div className="overflow-x-auto rounded-xl border border-[#90CAF9]/50">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-[#E3F2FD] text-[#072B66] font-bold">
                              <tr>
                                <th className="p-2.5">ভাউচার নং</th>
                                <th className="p-2.5">তারিখ</th>
                                <th className="p-2.5">খাত ও পেমেন্ট মাধ্যম</th>
                                <th className="p-2.5 text-right">পরিমাণ</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                              {activeFinanceHistory.transactions.map((tx) => (
                                <tr key={tx._id}>
                                  <td className="p-2.5 font-mono font-bold text-[#0D47A1]">
                                    {tx.voucherNo || "—"}
                                  </td>
                                  <td className="p-2.5 text-slate-600">{tx.date || "—"}</td>
                                  <td className="p-2.5 text-slate-700">
                                    <span className="font-bold block">{tx.categoryName}</span>
                                    <span className="text-[10px] text-slate-400">
                                      {tx.paymentMethod}
                                      {tx.transactionId || tx.reference
                                        ? ` • TxnID: ${tx.transactionId || tx.reference}`
                                        : ""}
                                    </span>
                                  </td>
                                  <td className="p-2.5 text-right font-extrabold text-emerald-700">
                                    {tx.currency === "USD" ? "$" : "৳"}
                                    {Number(tx.amount || 0).toLocaleString("bn-BD")}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic bg-[#F8FBFF] border border-[#90CAF9]/35 rounded-xl px-3.5 py-2.5">
                          এই শিক্ষার্থীর নামে এখনও কোনো অনুমোদিত পেমেন্ট ভাউচার লিপিবদ্ধ হয়নি।
                        </p>
                      )}
                    </section>
                  )}
                </>
              )}

              {/* LAST SECTION: সময়রেখা ও সিস্টেম মেটাডাটা */}
              <section className="space-y-3">
                <SectionHeading
                  numberBn={isAdmissionMode ? "৪" : activeFinanceHistory ? "৬" : "৫"}
                  icon={Clock}
                  titleBn="সময়রেখা ও রেকর্ড তথ্য"
                  titleEn="Timestamps & Record Metadata"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {isAdmissionMode ? (
                    <>
                      <InfoCell
                        icon={Calendar}
                        label="আবেদনের তারিখ ও সময়"
                        value={formatDateBn(admissionDoc?.appliedAt, true)}
                      />
                      <InfoCell
                        icon={CheckCircle2}
                        label="অনুমোদনের তারিখ"
                        value={formatDateBn(admissionDoc?.approvedAt, true)}
                      />
                      <InfoCell
                        icon={XCircle}
                        label="বাতিলের তারিখ"
                        value={formatDateBn(admissionDoc?.rejectedAt, true)}
                      />
                      <InfoCell
                        icon={Clock}
                        label="সর্বশেষ হালনাগাদ"
                        value={formatDateBn(admissionDoc?.updatedAt, true)}
                      />
                      <InfoCell
                        icon={FileText}
                        label="অ্যাডমিন মন্তব্য"
                        value={admissionDoc?.adminFeedback}
                      />
                      <InfoCell
                        icon={Hash}
                        label="আবেদন রেকর্ড আইডি"
                        value={admissionDoc?._id}
                        mono
                      />
                    </>
                  ) : (
                    <>
                      <InfoCell
                        icon={Calendar}
                        label="নিবন্ধনের তারিখ"
                        value={formatDateBn(studentUserDoc?.createdAt, true)}
                      />
                      <InfoCell
                        icon={Clock}
                        label="সর্বশেষ হালনাগাদ"
                        value={formatDateBn(studentUserDoc?.updatedAt, true)}
                      />
                      <InfoCell
                        icon={Clock3}
                        label="সর্বশেষ সক্রিয়তা"
                        value={formatDateBn(studentUserDoc?.lastActiveAt, true)}
                      />
                      <InfoCell
                        icon={Hash}
                        label="ডাটাবেজ রেকর্ড আইডি"
                        value={studentUserDoc?._id}
                        mono
                      />
                    </>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
