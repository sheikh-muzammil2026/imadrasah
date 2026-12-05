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
  Calendar,
  CreditCard,
  Languages,
  GraduationCap,
  BookOpen,
  Building2,
  Briefcase,
  Award,
  Laptop,
  Wifi,
  Home,
  Cpu,
  Sparkles,
  FileText,
  Download,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  Loader2,
  MessageSquare,
  Wallet,
  Landmark,
  Copy,
  Check,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { getCurrentUser } from "@/lib/store";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

const EMPTY_FALLBACK = "তথ্য দেওয়া হয়নি";

const ID_TYPE_LABELS = {
  nid: "জাতীয় পরিচয়পত্র (NID)",
  passport: "পাসপোর্ট (Passport)",
  birth_certificate: "জন্ম নিবন্ধন সনদ",
};

function formatDisplayPhone(record) {
  const phone = String(record?.phone || record?.phoneNumber || "").trim();
  const code = String(record?.countryCode || "").trim();
  if (!phone) return EMPTY_FALLBACK;
  if (code && !phone.startsWith(code) && !phone.startsWith("+")) {
    return `${code} ${phone}`;
  }
  return phone;
}

function formatFileSize(bytes) {
  const n = Number(bytes);
  if (!n || Number.isNaN(n)) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateBn(dateVal) {
  if (!dateVal) return EMPTY_FALLBACK;
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleDateString("bn-BD", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function isLikelyImageUrl(url) {
  if (!url) return false;
  const lower = String(url).toLowerCase();
  return (
    /\.(jpg|jpeg|png|webp|gif)(\?|#|$)/i.test(lower) ||
    (lower.includes("cloudinary.com") && lower.includes("/image/upload/"))
  );
}

function InfoCell({ icon: Icon, label, value }) {
  const display =
    value !== undefined && value !== null && String(value).trim() !== ""
      ? String(value).trim()
      : EMPTY_FALLBACK;
  const isEmpty = display === EMPTY_FALLBACK;

  return (
    <div className="rounded-xl bg-[#F8FBFF] border border-[#90CAF9]/45 px-3.5 py-2.5 space-y-0.5 print:border-slate-200 print:bg-white">
      <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
        {Icon && <Icon className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />}
        <span>{label}</span>
      </p>
      <p
        className={`text-xs sm:text-[13px] font-bold leading-snug break-words ${isEmpty ? "text-slate-400 italic font-medium" : "text-[#072B66]"
          }`}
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

export default function TeacherCvModal({
  application = null,
  teacherUser = null,
  isOpen = false,
  onClose,
  onApprove,
  onReject,
  processingId = null,
}) {
  const cvPrintRef = useRef(null);
  const [fetchedRecord, setFetchedRecord] = useState(null);
  const [loadingFresh, setLoadingFresh] = useState(false);
  const [financeHistory, setFinanceHistory] = useState(null);

  const appId = application?._id || application?.id || null;
  const financeLookupId = teacherUser?._id || teacherUser?.id || "lookup";
  const financeLookupEmail = (teacherUser?.email || application?.email || "").trim().toLowerCase();
  const financeLookupTid = (teacherUser?.teacherId || application?.teacherId || "").trim();
  const financeCacheKey = `${financeLookupId}|${financeLookupEmail}|${financeLookupTid}`;

  // Fetch teacher salary/honorarium finance history when Admin opens modal
  useEffect(() => {
    if (!isOpen || (!financeLookupEmail && !financeLookupTid && financeLookupId === "lookup")) {
      return;
    }

    let cancelled = false;
    const params = new URLSearchParams();
    if (financeLookupEmail) params.set("email", financeLookupEmail);
    if (financeLookupTid) params.set("teacherId", financeLookupTid);

    fetch(
      buildApiUrl(
        `/api/finance/user-history/${encodeURIComponent(financeLookupId)}?${params.toString()}`
      ),
      { headers: buildClientAuthHeaders() }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.success) {
          setFinanceHistory({
            cacheKey: financeCacheKey,
            user: data.user || null,
            summary: data.summary || { totalIncome: 0, totalExpense: 0, count: 0 },
            transactions: Array.isArray(data.transactions) ? data.transactions : [],
          });
        }
      })
      .catch(() => { });

    return () => {
      cancelled = true;
    };
  }, [isOpen, financeLookupId, financeLookupEmail, financeLookupTid, financeCacheKey]);

  const activeFinance =
    financeHistory && financeHistory.cacheKey === financeCacheKey ? financeHistory : null;
  const [copiedPaymentField, setCopiedPaymentField] = useState(null);
  const isViewerSuperAdmin =
    typeof window !== "undefined" &&
    String(getCurrentUser()?.role || "").toLowerCase() === "super_admin";

  const handleCopyPaymentField = (val, key) => {
    if (!val || typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(String(val)).catch(() => {});
    setCopiedPaymentField(key);
    setTimeout(() => setCopiedPaymentField(null), 1800);
  };

  // Fetch complete MongoDB document by _id whenever modal opens for an application
  useEffect(() => {
    if (!isOpen || !appId) return;

    let cancelled = false;
    const loadFullApplication = async () => {
      setLoadingFresh(true);
      try {
        const res = await fetch(
          buildApiUrl(`/api/teacher-applications/${encodeURIComponent(appId)}`),
          { headers: buildClientAuthHeaders() }
        );
        const data = await res.json().catch(() => ({}));
        if (!cancelled && res.ok && data.success && data.application) {
          setFetchedRecord(data.application);
        }
      } catch (err) {
        console.error("Failed to fetch full teacher application:", err);
      } finally {
        if (!cancelled) setLoadingFresh(false);
      }
    };

    loadFullApplication();
    return () => {
      cancelled = true;
    };
  }, [isOpen, appId]);

  // Escape key close & scroll lock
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

  // Merge fresh DB document (if matching current appId) + passed application + teacherUser
  const activeFetched =
    fetchedRecord && appId && String(fetchedRecord._id || fetchedRecord.id) === String(appId)
      ? fetchedRecord
      : null;

  const record = {
    ...(teacherUser || {}),
    ...(application || {}),
    ...(activeFetched || {}),
  };

  const resolvedPaymentDetails =
    record?.paymentDetails || activeFinance?.user?.paymentDetails || null;

  const fullName = record.name || "শিক্ষক প্রোফাইল";
  const handlePrint = useReactToPrint({
    contentRef: cvPrintRef,
    documentTitle: `Teacher_CV_${String(fullName).replace(/\s+/g, "_")}`,
  });

  if (!isOpen || (!application && !teacherUser)) return null;

  const isApplicationRecord = Boolean(appId);
  const status = String(record.status || (isApplicationRecord ? "pending" : "active")).toLowerCase();
  const isPending = status === "pending";
  const isApproved = status === "approved" || status === "active";
  const isRejected = status === "rejected";
  const isProcessing = Boolean(processingId && appId && String(processingId) === String(appId));

  const photoSrc = record.photoUrl || record.image || "";
  const countryDisplay =
    record.countryOfResidence || record.countryOther || record.country || EMPTY_FALLBACK;
  const phoneDisplay = formatDisplayPhone(record);
  const whatsappDisplay = record.whatsapp || phoneDisplay;
  const idTypeLabel = ID_TYPE_LABELS[record.idType] || record.idType || EMPTY_FALLBACK;

  // Questionnaire fields (nested in questionnaire OR legacy top-level)
  const q = record.questionnaire || {};
  const hoursAvailable = q.hoursAvailable || record.hoursAvailable || "";
  const internetQuality = q.internetQuality || record.internetQuality || "";
  const environment = q.environment || record.environment || "";
  const multiculturalComfort = q.multiculturalComfort || record.multiculturalComfort || "";
  const devices = Array.isArray(q.devices)
    ? q.devices
    : Array.isArray(record.devices)
      ? record.devices
      : [];
  const techSkills = Array.isArray(q.techSkills)
    ? q.techSkills
    : Array.isArray(record.techSkills)
      ? record.techSkills
      : [];
  const specialSkills = Array.isArray(q.specialSkills)
    ? q.specialSkills
    : Array.isArray(record.specialSkills)
      ? record.specialSkills
      : [];

  const bioStatement = record.bio || record.statement || record.coverLetter || "";
  const rejectionReason = record.rejectionReason || record.rejectReason || "";

  return (
    <div
      className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="teacher-cv-modal-title"
        className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-[#90CAF9]/80 overflow-hidden my-4 flex flex-col max-h-[92vh] font-bornomala"
      >
        {/* Top Sticky Modal Toolbar (Non-Printable) */}
        <div className="px-5 sm:px-6 py-3.5 bg-[#F4F9FF] border-b border-[#90CAF9]/60 flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#0D47A1] text-white flex items-center justify-center shadow-2xs">
              <FileText className="w-4 h-4 text-[#90CAF9]" />
            </div>
            <div>
              <h3
                id="teacher-cv-modal-title"
                className="text-sm font-extrabold text-[#072B66]"
              >
                শিক্ষক একাডেমিক সিভি ও পূর্ণাঙ্গ প্রোফাইল
              </h3>
              <p className="text-[11px] text-slate-500">
                {isApplicationRecord
                  ? "আবেদনকারীর জমাকৃত সকল তথ্যের পূর্ণাঙ্গ রিড-অনলি পর্যালোচনা"
                  : "নিবন্ধিত শিক্ষকের পূর্ণাঙ্গ প্রাতিষ্ঠানিক প্রোফাইল"}
              </p>
            </div>
            {loadingFresh && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2196F3] bg-white px-2.5 py-0.5 rounded-full border border-[#90CAF9]/60">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>সিঙ্ক হচ্ছে...</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] bg-white hover:bg-[#E3F2FD] px-3.5 py-2 text-xs font-extrabold text-[#0D47A1] transition cursor-pointer shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>প্রোফাইল প্রিন্ট করুন</span>
            </button>
            <button
              type="button"
              onClick={() => onClose?.()}
              aria-label="বন্ধ করুন"
              className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable CV Document Body */}
        <div className="flex-1 overflow-y-auto bg-[#F8FBFF]/60 p-4 sm:p-6">
          <div
            ref={cvPrintRef}
            className="bg-white rounded-2xl border border-[#90CAF9]/70 shadow-sm overflow-hidden print:border-0 print:shadow-none print:rounded-none"
          >
            {/* CV INSTITUTIONAL HEADER BANNER */}
            <div className="relative bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-6 sm:p-8 overflow-hidden print:bg-[#0D47A1] print:text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15 bg-lattice print:hidden"
              />
              <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
                {/* Profile Photo */}
                <div className="shrink-0">
                  {photoSrc ? (
                    <img
                      src={photoSrc}
                      alt={fullName}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-3 border-white/80 shadow-lg bg-white"
                    />
                  ) : (
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white/15 border-2 border-white/30 flex items-center justify-center text-3xl font-black text-white shadow-inner">
                      {fullName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                {/* Name, Role, Department, Status & Meta */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[#E3F2FD]">
                      {siteConfig.identity.name.shortBn} &bull; Academic CV
                    </span>

                    {isPending && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-400/20 border border-amber-300/60 text-amber-100">
                        <Clock className="w-3 h-3" />
                        <span>অপেক্ষমাণ (Pending)</span>
                      </span>
                    )}
                    {isApproved && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-400/20 border border-emerald-300/60 text-emerald-100">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>অনুমোদিত (Approved)</span>
                      </span>
                    )}
                    {isRejected && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-400/25 border border-rose-300/60 text-rose-100">
                        <XCircle className="w-3 h-3" />
                        <span>বাতিলকৃত (Rejected)</span>
                      </span>
                    )}

                    {record.teacherId && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-white text-[#0D47A1] font-ubuntu-sans">
                        ID: {record.teacherId}
                      </span>
                    )}
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                    {fullName}
                  </h2>

                  <p className="text-xs sm:text-sm font-bold text-[#90CAF9]">
                    {record.department || "বিভাগ উল্লেখ করা হয়নি"}
                    {record.designation ? ` • ${record.designation}` : ""}
                  </p>

                  {/* Contact Summary Strip */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-[#E3F2FD]">
                    <span className="inline-flex items-center gap-1.5 font-ubuntu-sans">
                      <Mail className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                      <span>{record.email || EMPTY_FALLBACK}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-ubuntu-sans">
                      <Phone className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                      <span>{phoneDisplay}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Globe2 className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                      <span>{countryDisplay}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* CV CONTENT SECTIONS */}
            <div className="p-6 sm:p-8 space-y-7">
              {/* Rejection Reason Alert if Rejected */}
              {isRejected && rejectionReason && (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-extrabold text-rose-800">
                      আবেদন বাতিলের কারণ
                    </p>
                    <p className="text-xs text-rose-700 leading-relaxed">
                      {rejectionReason}
                    </p>
                  </div>
                </div>
              )}

              {/* SECTION 01: Personal, Contact & Identity Details */}
              <section className="space-y-3.5">
                <SectionHeading
                  numberBn="০১"
                  icon={User}
                  titleBn="ব্যক্তিগত, যোগাযোগ ও পরিচয় সংক্রান্ত তথ্য"
                  titleEn="Personal & Contact Information"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <InfoCell icon={User} label="পূর্ণ নাম" value={record.name} />
                  <InfoCell icon={User} label="পিতার নাম" value={record.fatherName} />
                  <InfoCell
                    icon={Calendar}
                    label="জন্ম তারিখ"
                    value={record.dateOfBirth ? formatDateBn(record.dateOfBirth) : ""}
                  />
                  <InfoCell icon={Mail} label="ইমেইল ঠিকানা" value={record.email} />
                  <InfoCell icon={Phone} label="ফোন নম্বর" value={phoneDisplay} />
                  <InfoCell
                    icon={MessageSquare}
                    label="হোয়াটসঅ্যাপ নম্বর"
                    value={whatsappDisplay}
                  />
                  <InfoCell icon={Globe2} label="জাতীয়তা" value={record.nationality} />
                  <InfoCell icon={MapPin} label="বসবাসের দেশ" value={countryDisplay} />
                  <InfoCell icon={MapPin} label="ঠিকানা" value={record.address} />
                  <InfoCell
                    icon={CreditCard}
                    label="পরিচয়পত্রের ধরন"
                    value={record.idNumber || record.idType ? idTypeLabel : ""}
                  />
                  <InfoCell
                    icon={ShieldCheck}
                    label="পরিচয়পত্র নম্বর (NID / Passport)"
                    value={record.idNumber}
                  />
                  <InfoCell
                    icon={Languages}
                    label="ভাষাগত দক্ষতা"
                    value={record.languages}
                  />
                </div>
              </section>

              {/* SECTION 02: Academic Qualifications & Teaching Experience */}
              <section className="space-y-3.5">
                <SectionHeading
                  numberBn="০২"
                  icon={GraduationCap}
                  titleBn="শিক্ষাগত যোগ্যতা ও শিক্ষকতার অভিজ্ঞতা"
                  titleEn="Academic Qualifications & Experience"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InfoCell
                    icon={GraduationCap}
                    label="সর্বোচ্চ শিক্ষাগত যোগ্যতা / ইসলামিক ডিগ্রি"
                    value={record.qualification}
                  />
                  <InfoCell
                    icon={BookOpen}
                    label="পড়াশোনার বিষয় / বিশেষায়িত ক্ষেত্র"
                    value={record.fieldOfStudy}
                  />
                  <InfoCell
                    icon={Building2}
                    label="শিক্ষা প্রতিষ্ঠান / মাদরাসা / বিশ্ববিদ্যালয়"
                    value={record.institutionAttended}
                  />
                  <InfoCell
                    icon={Briefcase}
                    label="আবেদিত বিভাগ / পদবি"
                    value={
                      record.department
                        ? record.designation
                          ? `${record.department} (${record.designation})`
                          : record.department
                        : record.designation
                    }
                  />
                  <InfoCell
                    icon={Award}
                    label="শিক্ষকতার অভিজ্ঞতা"
                    value={record.experience}
                  />
                  <InfoCell
                    icon={Clock}
                    label="দৈনিক পাঠদানের জন্য প্রাপ্য সময়"
                    value={hoursAvailable}
                  />
                </div>

                {/* Bio / Statement */}
                <div className="rounded-xl bg-[#F8FBFF] border border-[#90CAF9]/45 px-4 py-3 space-y-1 print:border-slate-200 print:bg-white">
                  <p className="text-[11px] font-bold text-slate-500">
                    সংক্ষিপ্ত পরিচিতি / শিক্ষকতার উদ্দেশ্য (Bio / Statement)
                  </p>
                  <p
                    className={`text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${bioStatement
                      ? "text-slate-700 font-medium"
                      : "text-slate-400 italic"
                      }`}
                  >
                    {bioStatement || "প্রযোজ্য নয় / তথ্য দেওয়া হয়নি"}
                  </p>
                </div>
              </section>

              {/* SECTION 03: Online Class & Technical Readiness */}
              <section className="space-y-3.5">
                <SectionHeading
                  numberBn="০৩"
                  icon={Laptop}
                  titleBn="অনলাইন ক্লাস ও কারিগরি প্রস্তুতি"
                  titleEn="Online Teaching & Technical Setup"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <InfoCell
                    icon={Wifi}
                    label="ইন্টারনেট সংযোগের মান"
                    value={internetQuality}
                  />
                  <InfoCell
                    icon={Home}
                    label="নিরিবিলি পাঠদান পরিবেশ"
                    value={environment}
                  />
                  <InfoCell
                    icon={Globe2}
                    label="আন্তর্জাতিক / বহু-সাংস্কৃতিক শিক্ষার্থীদের পাঠদান"
                    value={multiculturalComfort}
                  />
                </div>

                {/* Skill & Device Tag Groups */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-[#F8FBFF] border border-[#90CAF9]/45 p-3.5 space-y-2 print:border-slate-200 print:bg-white">
                    <p className="text-[11px] font-bold text-[#0D47A1] flex items-center gap-1.5">
                      <Laptop className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>ব্যবহৃত ডিভাইসসমূহ</span>
                    </p>
                    {devices.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {devices.map((item, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#E3F2FD] border border-[#90CAF9]/70 text-[11px] font-bold text-[#072B66]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">{EMPTY_FALLBACK}</p>
                    )}
                  </div>

                  <div className="rounded-xl bg-[#F8FBFF] border border-[#90CAF9]/45 p-3.5 space-y-2 print:border-slate-200 print:bg-white">
                    <p className="text-[11px] font-bold text-[#0D47A1] flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>প্রযুক্তিগত দক্ষতা (Zoom / Meet)</span>
                    </p>
                    {techSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {techSkills.map((item, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#E3F2FD] border border-[#90CAF9]/70 text-[11px] font-bold text-[#072B66]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">{EMPTY_FALLBACK}</p>
                    )}
                  </div>

                  <div className="rounded-xl bg-[#F8FBFF] border border-[#90CAF9]/45 p-3.5 space-y-2 print:border-slate-200 print:bg-white">
                    <p className="text-[11px] font-bold text-[#0D47A1] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>বিশেষ শিক্ষণ দক্ষতা</span>
                    </p>
                    {specialSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {specialSkills.map((item, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#E3F2FD] border border-[#90CAF9]/70 text-[11px] font-bold text-[#072B66]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">{EMPTY_FALLBACK}</p>
                    )}
                  </div>
                </div>
              </section>

              {/* SECTION 04: Attached Documents (CV & Certificates) */}
              <section className="space-y-3.5">
                <SectionHeading
                  numberBn="০৪"
                  icon={FileText}
                  titleBn="সংযুক্ত ডকুমেন্টস — সিভি ও সনদপত্র"
                  titleEn="Resume / CV & Certificates"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* CV Card */}
                  <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/75 p-4 flex flex-col justify-between gap-3 print:border-slate-200 print:bg-white">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#0D47A1] text-white flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-[#90CAF9]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-[#072B66]">
                          জীবনবৃত্তান্ত / সিভি (CV / Resume)
                        </p>
                        {record.cvUrl ? (
                          <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                            {record.cvFileName ||
                              (record.cvType === "drive"
                                ? "Google Drive / বাহ্যিক লিংক"
                                : "আপলোডকৃত সিভি ডকুমেন্ট")}
                            {record.cvFileSize ? ` • ${formatFileSize(record.cvFileSize)}` : ""}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400 italic mt-0.5">
                            কোনো সিভি সংযুক্ত করা হয়নি
                          </p>
                        )}
                      </div>
                    </div>

                    {record.cvUrl && (
                      <div className="flex flex-wrap items-center gap-2 print:hidden">
                        <a
                          href={record.cvUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] text-white px-3.5 py-2 text-xs font-bold transition shadow-2xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>সিভি খুলুন</span>
                        </a>
                        <a
                          href={record.cvUrl}
                          download={record.cvFileName || true}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] bg-white hover:bg-[#E3F2FD] text-[#0D47A1] px-3.5 py-2 text-xs font-bold transition"
                        >
                          <Download className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>ডাউনলোড</span>
                        </a>
                      </div>
                    )}
                    {record.cvUrl && (
                      <p className="hidden print:block text-[10px] text-slate-500 break-all">
                        লিংক: {record.cvUrl}
                      </p>
                    )}
                  </div>

                  {/* Certificates Card */}
                  <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/75 p-4 flex flex-col justify-between gap-3 print:border-slate-200 print:bg-white">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#0D47A1] text-white flex items-center justify-center shrink-0">
                        <Award className="w-5 h-5 text-[#90CAF9]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-[#072B66]">
                          শিক্ষাগত ও তাজবীদ সনদপত্র (Certificates)
                        </p>
                        {record.certificatesUrl ? (
                          <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                            {record.certificatesFileName ||
                              (record.certificatesType === "upload"
                                ? "আপলোডকৃত সনদপত্র"
                                : "সনদপত্রের লিংক")}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400 italic mt-0.5">
                            প্রযোজ্য নয় / কোনো সনদপত্র সংযুক্ত নেই
                          </p>
                        )}
                      </div>
                    </div>

                    {record.certificatesUrl && isLikelyImageUrl(record.certificatesUrl) && (
                      <a
                        href={record.certificatesUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block rounded-xl overflow-hidden border border-[#90CAF9]/60 bg-white max-h-36"
                      >
                        <img
                          src={record.certificatesUrl}
                          alt="সনদপত্র প্রিভিউ"
                          className="w-full h-36 object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </a>
                    )}

                    {record.certificatesUrl && (
                      <div className="flex flex-wrap items-center gap-2 print:hidden">
                        <a
                          href={record.certificatesUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] text-white px-3.5 py-2 text-xs font-bold transition shadow-2xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>সনদপত্র দেখুন</span>
                        </a>
                        <a
                          href={record.certificatesUrl}
                          download={record.certificatesFileName || true}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] bg-white hover:bg-[#E3F2FD] text-[#0D47A1] px-3.5 py-2 text-xs font-bold transition"
                        >
                          <Download className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>ডাউনলোড</span>
                        </a>
                      </div>
                    )}
                    {record.certificatesUrl && (
                      <p className="hidden print:block text-[10px] text-slate-500 break-all">
                        লিংক: {record.certificatesUrl}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* SECTION 05: Application Metadata & Audit Info */}
              <section className="space-y-3.5">
                <SectionHeading
                  numberBn="০৫"
                  icon={ShieldCheck}
                  titleBn="আবেদন ও প্রশাসনিক সারসংক্ষেপ"
                  titleEn="Application Metadata"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <InfoCell
                    icon={Calendar}
                    label="আবেদনের তারিখ"
                    value={formatDateBn(record.createdAt)}
                  />
                  <InfoCell
                    icon={ShieldCheck}
                    label="বর্তমান স্ট্যাটাস"
                    value={
                      isApproved
                        ? "অনুমোদিত / সক্রিয়"
                        : isRejected
                          ? "বাতিলকৃত"
                          : "অপেক্ষমাণ (পর্যালোচনাধীন)"
                    }
                  />
                  <InfoCell
                    icon={CreditCard}
                    label="ডাটাবেস রেফারেন্স আইডি"
                    value={String(record._id || record.id || EMPTY_FALLBACK)}
                  />
                </div>
              </section>

              {/* SECTION 05B: Payment Receiving Details (Visible to Super Admin Only) */}
              {isViewerSuperAdmin && !isApplicationRecord && (
                <section className="space-y-3.5 print:hidden">
                  <SectionHeading
                    numberBn="০৬"
                    icon={Wallet}
                    titleBn="পেমেন্ট অ্যাকাউন্ট তথ্য (বেতন প্রদানের জন্য)"
                    titleEn="Payment Receiving Details — Super Admin View"
                  />
                  {resolvedPaymentDetails &&
                  (resolvedPaymentDetails.bank?.bankName ||
                    resolvedPaymentDetails.bank?.accountNumber ||
                    resolvedPaymentDetails.mfs?.bkash ||
                    resolvedPaymentDetails.mfs?.nagad ||
                    resolvedPaymentDetails.mfs?.rocket ||
                    resolvedPaymentDetails.otherGateway) ? (
                    <div className="rounded-2xl bg-gradient-to-br from-[#F4F9FF] via-white to-[#E3F2FD]/50 border border-[#90CAF9]/80 p-4 space-y-3 text-xs">
                      {(resolvedPaymentDetails.bank?.bankName ||
                        resolvedPaymentDetails.bank?.accountNumber) && (
                        <div className="rounded-xl bg-white border border-[#90CAF9]/60 p-3.5 space-y-2">
                          <div className="font-extrabold text-[#072B66] flex items-center gap-1.5">
                            <Landmark className="w-4 h-4 text-[#2196F3]" />
                            <span>ব্যাংক অ্যাকাউন্ট</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                            <div>
                              <span className="text-slate-400 block">ব্যাংকের নাম</span>
                              <span className="font-bold text-[#072B66]">
                                {resolvedPaymentDetails.bank?.bankName || "—"}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 block">শাখা</span>
                              <span className="font-bold text-[#072B66]">
                                {resolvedPaymentDetails.bank?.branchName || "—"}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 block">হিসাবধারী</span>
                              <span className="font-bold text-[#072B66]">
                                {resolvedPaymentDetails.bank?.accountHolderName || "—"}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <span className="text-slate-400 block">হিসাব নম্বর</span>
                                <span className="font-mono font-extrabold text-[#0D47A1]">
                                  {resolvedPaymentDetails.bank?.accountNumber || "—"}
                                </span>
                              </div>
                              {resolvedPaymentDetails.bank?.accountNumber && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyPaymentField(
                                      resolvedPaymentDetails.bank.accountNumber,
                                      "t-bank"
                                    )
                                  }
                                  className="p-1.5 rounded-lg bg-[#E3F2FD] text-[#0D47A1] hover:bg-[#0D47A1] hover:text-white transition cursor-pointer"
                                  title="কপি করুন"
                                >
                                  {copiedPaymentField === "t-bank" ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              )}
                            </div>
                            {resolvedPaymentDetails.bank?.routingNumber && (
                              <div className="sm:col-span-2">
                                <span className="text-slate-400 block">রাউটিং নম্বর</span>
                                <span className="font-mono font-bold text-[#072B66]">
                                  {resolvedPaymentDetails.bank.routingNumber}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {(resolvedPaymentDetails.mfs?.bkash ||
                        resolvedPaymentDetails.mfs?.nagad ||
                        resolvedPaymentDetails.mfs?.rocket) && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {resolvedPaymentDetails.mfs?.bkash && (
                            <div className="rounded-xl bg-white border border-[#90CAF9]/60 p-3 flex items-center justify-between gap-2">
                              <div>
                                <span className="text-[10px] font-bold text-pink-700 block">
                                  bKash ({resolvedPaymentDetails.mfs?.bkashType || "Personal"})
                                </span>
                                <span className="font-mono font-extrabold text-[#072B66]">
                                  {resolvedPaymentDetails.mfs.bkash}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyPaymentField(
                                    resolvedPaymentDetails.mfs.bkash,
                                    "t-bkash"
                                  )
                                }
                                className="p-1.5 rounded-lg bg-[#E3F2FD] text-[#0D47A1] cursor-pointer"
                              >
                                {copiedPaymentField === "t-bkash" ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          )}
                          {resolvedPaymentDetails.mfs?.nagad && (
                            <div className="rounded-xl bg-white border border-[#90CAF9]/60 p-3 flex items-center justify-between gap-2">
                              <div>
                                <span className="text-[10px] font-bold text-orange-700 block">
                                  Nagad
                                </span>
                                <span className="font-mono font-extrabold text-[#072B66]">
                                  {resolvedPaymentDetails.mfs.nagad}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyPaymentField(
                                    resolvedPaymentDetails.mfs.nagad,
                                    "t-nagad"
                                  )
                                }
                                className="p-1.5 rounded-lg bg-[#E3F2FD] text-[#0D47A1] cursor-pointer"
                              >
                                {copiedPaymentField === "t-nagad" ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          )}
                          {resolvedPaymentDetails.mfs?.rocket && (
                            <div className="rounded-xl bg-white border border-[#90CAF9]/60 p-3 flex items-center justify-between gap-2">
                              <div>
                                <span className="text-[10px] font-bold text-purple-700 block">
                                  Rocket
                                </span>
                                <span className="font-mono font-extrabold text-[#072B66]">
                                  {resolvedPaymentDetails.mfs.rocket}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyPaymentField(
                                    resolvedPaymentDetails.mfs.rocket,
                                    "t-rocket"
                                  )
                                }
                                className="p-1.5 rounded-lg bg-[#E3F2FD] text-[#0D47A1] cursor-pointer"
                              >
                                {copiedPaymentField === "t-rocket" ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {resolvedPaymentDetails.otherGateway && (
                        <div className="rounded-xl bg-white border border-[#90CAF9]/60 p-3">
                          <span className="text-[10px] font-bold text-[#0D47A1] block mb-0.5">
                            অন্যান্য গেটওয়ে / আন্তর্জাতিক তথ্য
                          </span>
                          <p className="text-slate-700 font-medium whitespace-pre-line">
                            {resolvedPaymentDetails.otherGateway}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic bg-[#F8FBFF] border border-[#90CAF9]/40 rounded-xl px-4 py-3">
                      এই শিক্ষক এখনও প্রোফাইলে পেমেন্ট রিসিভিং তথ্য যুক্ত করেননি।
                    </p>
                  )}
                </section>
              )}

              {/* SECTION 06: Live Teacher Finance & Salary Report History (Admin View) */}
              {activeFinance && (
                <section className="space-y-3.5">
                  <SectionHeading
                    numberBn="০৬"
                    icon={CreditCard}
                    titleBn="বেতন ও আর্থিক লেনদেনের ইতিহাস"
                    titleEn="Salary & Finance History"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#F4F9FF] border border-[#90CAF9]/70 px-4 py-3 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-600">মোট প্রদত্ত বেতন / হাদিয়া</span>
                      <span className="text-base font-black text-[#0D47A1]">
                        ৳{Number(activeFinance.summary?.totalExpense || 0).toLocaleString("bn-BD")}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#F8FBFF] border border-[#90CAF9]/60 px-4 py-3 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-600">মোট ভাউচার সংখ্যা</span>
                      <span className="text-base font-black text-[#072B66]">
                        {Number(activeFinance.summary?.count || 0).toLocaleString("bn-BD")}টি
                      </span>
                    </div>
                  </div>

                  {activeFinance.transactions.length > 0 ? (
                    <div className="overflow-x-auto rounded-xl border border-[#90CAF9]/50">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#E3F2FD] text-[#072B66] font-bold">
                          <tr>
                            <th className="p-2.5">ভাউচার নং</th>
                            <th className="p-2.5">তারিখ / মাস</th>
                            <th className="p-2.5">খাত ও মাধ্যম</th>
                            <th className="p-2.5 text-right">পরিমাণ</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {activeFinance.transactions.map((tx) => (
                            <tr key={tx._id}>
                              <td className="p-2.5 font-mono font-bold text-[#0D47A1]">
                                {tx.voucherNo || "—"}
                              </td>
                              <td className="p-2.5 text-slate-600">
                                {tx.date || "—"}
                                {tx.salaryMonth ? ` (${tx.salaryMonth})` : ""}
                              </td>
                              <td className="p-2.5 text-slate-700">
                                <span className="font-bold block">{tx.categoryName}</span>
                                <span className="text-[10px] text-slate-400">
                                  {tx.paymentMethod}
                                  {tx.reference ? ` • Ref: ${tx.reference}` : ""}
                                </span>
                              </td>
                              <td className="p-2.5 text-right font-extrabold text-rose-700">
                                ৳{Number(tx.amount || 0).toLocaleString("bn-BD")}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic bg-[#F8FBFF] border border-[#90CAF9]/40 rounded-xl px-4 py-3">
                      এই শিক্ষকের নামে এখনও কোনো বেতন বা খরচ ভাউচার লিপিবদ্ধ হয়নি।
                    </p>
                  )}
                </section>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Admin Action Bar (Non-Printable) */}
        <div className="px-5 sm:px-6 py-3.5 bg-white border-t border-[#90CAF9]/60 flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden">
          <button
            type="button"
            onClick={() => onClose?.()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] bg-white hover:bg-[#E3F2FD] px-4 py-2 text-xs font-bold text-[#0D47A1] transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>বন্ধ করুন</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] bg-[#F4F9FF] hover:bg-[#E3F2FD] px-4 py-2 text-xs font-extrabold text-[#0D47A1] transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>Print profile</span>
            </button>

            {isApplicationRecord && isPending && typeof onReject === "function" && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onReject(record)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-xs font-extrabold shadow-xs transition cursor-pointer disabled:opacity-50"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>বাতিল করুন</span>
              </button>
            )}

            {isApplicationRecord &&
              (isPending || isRejected) &&
              typeof onApprove === "function" && (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => onApprove(appId)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] hover:opacity-95 text-white px-5 py-2 text-xs font-extrabold shadow-md transition cursor-pointer disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>প্রক্রিয়াকরণ চলছে...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>অনুমোদন করুন</span>
                    </>
                  )}
                </button>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
