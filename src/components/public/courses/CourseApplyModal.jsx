"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  UserPlus,
  X,
  FileText,
  Quote,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  Mail,
  User,
  Sparkles,
  ChevronRight,
  GraduationCap,
  KeyRound,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import { toast } from "react-toastify";
import { initStore, getCurrentUser } from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";
import { validateEmailSyntax, toBengaliDigits } from "@/lib/email-validation";

const DEFAULT_FORM_STATE = {
  studentName: "",
  studentEmail: "",
  fatherName: "",
  country: "বাংলাদেশ",
  whatsapp: "",
  nationality: "বাংলাদেশী",
  dateOfBirth: "",
  languagesUnderstood: "বাংলা, ইংরেজি",
  preferredSchedule: "সন্ধ্যা ৭:৩০ - ৮:১৫",
  preferredDays: "শনি, সোম, বুধ",
  policyAgreed: true,
};

export default function CourseApplyModal({
  course,
  isOpen,
  onClose,
  currentUser: propUser = null,
  onSuccess = null,
  skipExistingCheck = false,
}) {
  const router = useRouter();
  const [activeUser, setActiveUser] = useState(propUser);
  const [studentForm, setStudentForm] = useState(DEFAULT_FORM_STATE);
  const [submitting, setSubmitting] = useState(false);

  // 2-step guest/unverified OTP flow: 1 = Form, 2 = 6-Digit OTP Verification
  const [step, setStep] = useState(1);
  const [otpCode, setOtpCode] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [otpError, setOtpError] = useState("");

  // Existing enrollment check
  const [checkingExisting, setCheckingExisting] = useState(false);
  const [existingEnrollment, setExistingEnrollment] = useState(null);

  // Live Gmail / Email authenticity state (syntax + Gmail 6-30 char rule + debounced server MX check)
  const [emailStatus, setEmailStatus] = useState({
    state: "idle", // "idle" | "checking" | "valid" | "invalid"
    message: "",
    suggestion: null,
    normalized: "",
  });

  // Nested Policy & Conduct Preview Modals
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [showConductModal, setShowConductModal] = useState(false);

  const verifyAbortRef = useRef(null);

  const courseIdentifier = String(course?._id || course?.id || course?.slug || "");
  const courseSlug = String(course?.slug || course?._id || course?.id || "");

  // Whether the logged-in user already has a verified email matching the entered email
  const isPreVerifiedUser = Boolean(
    activeUser?.email &&
      activeUser?.emailVerified === true &&
      (studentForm.studentEmail || "").trim().toLowerCase() ===
        activeUser.email.toLowerCase().trim()
  );

  // Countdown timer for OTP resend
  useEffect(() => {
    if (resendSeconds <= 0) return;
    const interval = setInterval(() => {
      setResendSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendSeconds]);

  // Sync user & reset form whenever modal opens for a course
  useEffect(() => {
    if (!isOpen || !course) return;

    initStore();
    const resolvedUser = propUser || getCurrentUser();
    setActiveUser(resolvedUser || null);
    setExistingEnrollment(null);
    setShowPolicyModal(false);
    setShowConductModal(false);
    setStep(1);
    setOtpCode("");
    setOtpError("");
    setResendSeconds(0);

    setStudentForm({
      ...DEFAULT_FORM_STATE,
      studentName: resolvedUser?.name || "",
      studentEmail: resolvedUser?.email || "",
      whatsapp: resolvedUser?.phone || "",
    });

    if (resolvedUser?.email && !skipExistingCheck && courseSlug) {
      let cancelled = false;
      setCheckingExisting(true);
      const params = new URLSearchParams({
        userEmail: resolvedUser.email,
        courseSlug,
      });
      if (courseIdentifier) params.set("courseId", courseIdentifier);

      fetch(`/api/course-enrollments?${params.toString()}`)
        .then((res) => res.json())
        .then((data) => {
          if (cancelled) return;
          if (data?.success && Array.isArray(data.enrollments) && data.enrollments.length > 0) {
            const approved = data.enrollments.find((e) => e.status === "approved");
            const pending = data.enrollments.find((e) => e.status === "pending");
            setExistingEnrollment(approved || pending || null);
          }
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setCheckingExisting(false);
        });

      return () => {
        cancelled = true;
      };
    }
  }, [isOpen, courseIdentifier, courseSlug, propUser, skipExistingCheck, course]);

  // Real-time email syntax + Gmail 6-30 rule + debounced server MX verification
  useEffect(() => {
    if (!isOpen) return;

    const raw = studentForm.studentEmail || "";
    const trimmed = raw.trim();

    if (verifyAbortRef.current) {
      verifyAbortRef.current.abort();
      verifyAbortRef.current = null;
    }

    if (!trimmed) {
      setEmailStatus({
        state: "idle",
        message: "",
        suggestion: null,
        normalized: "",
      });
      return;
    }

    const syntax = validateEmailSyntax(trimmed);
    if (!syntax.isValid) {
      setEmailStatus({
        state: "invalid",
        message: syntax.message,
        suggestion: syntax.suggestion || null,
        normalized: syntax.normalized,
      });
      return;
    }

    setEmailStatus({
      state: "checking",
      message: "ইমেইল ডোমেইনের বৈধতা যাচাই করা হচ্ছে...",
      suggestion: null,
      normalized: syntax.normalized,
    });

    const controller = new AbortController();
    verifyAbortRef.current = controller;

    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: syntax.normalized }),
          signal: controller.signal,
        });
        const data = await res.json().catch(() => ({}));

        if (controller.signal.aborted) return;

        if (res.ok && data.isValid) {
          setEmailStatus({
            state: "valid",
            message: data.message || syntax.message,
            suggestion: null,
            normalized: data.normalized || syntax.normalized,
          });
        } else {
          setEmailStatus({
            state: "invalid",
            message:
              data.message ||
              "অনুগ্রহ করে একটি সঠিক ও বৈধ জিমেইল/ইমেইল ঠিকানা দিন।",
            suggestion: data.suggestion || null,
            normalized: syntax.normalized,
          });
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
        setEmailStatus({
          state: "invalid",
          message: "ইমেইল যাচাই করতে সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
          suggestion: null,
          normalized: syntax.normalized,
        });
      }
    }, 380);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [studentForm.studentEmail, isOpen]);

  // Escape key close handler & body scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (showConductModal) setShowConductModal(false);
        else if (showPolicyModal) setShowPolicyModal(false);
        else onClose?.();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, showPolicyModal, showConductModal, onClose]);

  if (!isOpen || !course) return null;

  const isFormIncomplete =
    emailStatus.state !== "valid" ||
    !studentForm.studentName.trim() ||
    !studentForm.fatherName.trim() ||
    !studentForm.country.trim() ||
    !studentForm.whatsapp.trim() ||
    !studentForm.nationality.trim() ||
    !studentForm.dateOfBirth ||
    !studentForm.languagesUnderstood.trim() ||
    !studentForm.preferredSchedule.trim() ||
    !studentForm.preferredDays.trim() ||
    !studentForm.policyAgreed;

  const isStep1Disabled = submitting || sendingOtp || checkingExisting || isFormIncomplete;

  // Send 6-digit OTP to applicant's Gmail/Email
  const requestEnrollmentOtp = async () => {
    if (emailStatus.state !== "valid") {
      toast.error(
        emailStatus.message ||
          "অনুগ্রহ করে একটি সঠিক ও বৈধ জিমেইল/ইমেইল ঠিকানা নিশ্চিত করুন।"
      );
      return false;
    }

    setSendingOtp(true);
    setOtpError("");
    try {
      const res = await fetch("/api/course-enrollments/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: studentForm.studentName.trim(),
          userEmail: emailStatus.normalized || studentForm.studentEmail.trim().toLowerCase(),
          courseId: courseIdentifier,
          courseSlug,
          courseTitle: course.titleBn || course.titleEn || "কোর্স",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        if (data.status === "approved" || data.status === "pending") {
          setExistingEnrollment(data.enrollment || { status: data.status });
        }
        if (data.retryAfterSeconds) {
          setResendSeconds(data.retryAfterSeconds);
        }
        toast.error(data.message || "যাচাইকরণ কোড পাঠাতে ব্যর্থ হয়েছে।");
        return false;
      }

      setStep(2);
      setOtpCode("");
      setResendSeconds(60);
      toast.success(
        data.message ||
          "আপনার ইমেইলে ৬-ডিজিটের যাচাইকরণ কোড পাঠানো হয়েছে। কোডটি লিখে আবেদন সম্পন্ন করুন।"
      );
      return true;
    } catch {
      toast.error("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
      return false;
    } finally {
      setSendingOtp(false);
    }
  };

  // Final submission to POST /api/course-enrollments (with otpCode for guests/unverified)
  const submitEnrollmentToServer = async (verifiedOtpCode = "") => {
    setSubmitting(true);
    setOtpError("");
    try {
      const res = await fetch("/api/course-enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: activeUser?.id || activeUser?._id || "",
          userName: studentForm.studentName.trim(),
          userEmail: emailStatus.normalized || studentForm.studentEmail.trim().toLowerCase(),
          phone: studentForm.whatsapp.trim(),
          courseId: courseIdentifier,
          courseSlug,
          courseTitle: course.titleBn || course.titleEn || "কোর্স",
          fatherName: studentForm.fatherName.trim(),
          country: studentForm.country.trim(),
          whatsapp: studentForm.whatsapp.trim(),
          nationality: studentForm.nationality.trim(),
          dateOfBirth: studentForm.dateOfBirth,
          languagesUnderstood: studentForm.languagesUnderstood.trim(),
          preferredSchedule: studentForm.preferredSchedule.trim(),
          preferredDays: studentForm.preferredDays.trim(),
          policyAgreed: studentForm.policyAgreed,
          otpCode: verifiedOtpCode || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(
          data.message ||
            "কোর্সে ভর্তির আবেদন সফলভাবে জমা হয়েছে! অ্যাডমিন প্যানেল পর্যালোচনা করে আপনাকে অবহিত করবে।"
        );
        if (typeof onSuccess === "function") {
          onSuccess(data.enrollment || null);
        }
        onClose?.();
        return;
      }

      // If server requires OTP (e.g., logged-in legacy user without emailVerified flag yet)
      if (data.requiresOtp && step === 1) {
        setSubmitting(false);
        await requestEnrollmentOtp();
        return;
      }

      if (data.status === "approved" || data.status === "pending") {
        setExistingEnrollment(data.enrollment || { status: data.status });
      }
      const errMsg = data.message || "আবেদন জমা দিতে ব্যর্থ হয়েছে।";
      if (step === 2) setOtpError(errMsg);
      toast.error(errMsg);
    } catch {
      const msg = "সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।";
      if (step === 2) setOtpError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStep1Submit = async (e) => {
    e.preventDefault();
    if (isStep1Disabled) return;

    if (!studentForm.policyAgreed) {
      toast.error("ভর্তির নিয়মাবলি ও শিক্ষার্থীর আচরণবিধির সাথে একমত হওয়া আবশ্যক।");
      return;
    }

    if (isPreVerifiedUser) {
      await submitEnrollmentToServer("");
    } else {
      await requestEnrollmentOtp();
    }
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();
    const cleanOtp = otpCode.replace(/\D/g, "").slice(0, 6);
    if (cleanOtp.length !== 6) {
      const msg = "অনুগ্রহ করে ইমেইলে পাঠানো ৬-ডিজিটের সঠিক ওটিপি কোডটি লিখুন।";
      setOtpError(msg);
      toast.error(msg);
      return;
    }
    await submitEnrollmentToServer(cleanOtp);
  };

  const displayRate = course.hourlyRate || course.fee || "";
  const primaryMode =
    Array.isArray(course.courseModes) && course.courseModes.length > 0
      ? course.courseModes[0]
      : null;

  return (
    <>
      {/* Main Admission Form Modal */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#072B66]/70 backdrop-blur-sm overflow-y-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose?.();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-apply-modal-title"
          className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#90CAF9]/70 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200 font-bornomala"
        >
          {/* Modal Header */}
          <div className="bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold text-[#E3F2FD]">
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>কোর্স ভর্তি আবেদন ফর্ম</span>
                </span>
                {!isPreVerifiedUser && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#2196F3]/40 border border-[#90CAF9]/40 text-[10px] font-bold text-white">
                    <KeyRound className="w-3 h-3 text-[#E3F2FD]" />
                    <span>
                      {step === 1 ? "ধাপ ০১ / ০২: তথ্য পূরণ" : "ধাপ ০২ / ০২: ওটিপি যাচাই"}
                    </span>
                  </span>
                )}
              </div>
              <h3
                id="course-apply-modal-title"
                className="text-lg sm:text-xl font-black text-white leading-snug font-bornomala"
              >
                {course.titleBn || course.titleEn}
              </h3>
              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] text-[#E3F2FD]">
                {displayRate && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/12 border border-white/15 font-bold">
                    <Clock className="w-3 h-3 text-[#90CAF9]" />
                    ঘণ্টাপ্রতি ফি: {displayRate}
                  </span>
                )}
                {primaryMode && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/12 border border-white/15 font-semibold">
                    <GraduationCap className="w-3 h-3 text-[#90CAF9]" />
                    {primaryMode}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onClose?.()}
              aria-label="মোডাল বন্ধ করুন"
              className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 max-h-[78vh] overflow-y-auto">
            {checkingExisting ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-[#0D47A1]">
                <Loader2 className="w-7 h-7 animate-spin text-[#2196F3]" />
                <p className="text-sm font-semibold">আপনার পূর্বের আবেদন যাচাই করা হচ্ছে...</p>
              </div>
            ) : existingEnrollment ? (
              <div className="py-6 text-center space-y-4">
                <div
                  className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center ${
                    existingEnrollment.status === "approved"
                      ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                      : "bg-amber-50 text-amber-600 border border-amber-200"
                  }`}
                >
                  {existingEnrollment.status === "approved" ? (
                    <CheckCircle2 className="w-7 h-7" />
                  ) : (
                    <Clock className="w-7 h-7" />
                  )}
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-lg font-extrabold text-[#072B66]">
                    {existingEnrollment.status === "approved"
                      ? "আপনি ইতোমধ্যে এই কোর্সে ভর্তি রয়েছেন"
                      : "আপনার ভর্তির আবেদন প্রক্রিয়াধীন রয়েছে"}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                    {existingEnrollment.status === "approved"
                      ? "এই কোর্সের ক্লাস লিংক, অ্যাসাইনমেন্ট ও সময়সূচি দেখতে আপনার শিক্ষার্থী ড্যাশবোর্ডে প্রবেশ করুন।"
                      : "আপনার আবেদনটি অ্যাডমিন প্যানেলে পর্যালোচনাধীন রয়েছে। অনুমোদন সম্পন্ন হলে আপনাকে জানিয়ে দেওয়া হবে।"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {existingEnrollment.status === "approved" && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose?.();
                        router.push("/dashboard/student#my-courses");
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] text-white text-xs sm:text-sm font-bold shadow-md hover:opacity-95 transition-all cursor-pointer"
                    >
                      <span>ড্যাশবোর্ডে প্রবেশ করুন</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onClose?.()}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-[#90CAF9] bg-[#E3F2FD]/60 text-[#0D47A1] text-xs sm:text-sm font-bold hover:bg-[#E3F2FD] transition-colors cursor-pointer"
                  >
                    বন্ধ করুন
                  </button>
                </div>
              </div>
            ) : step === 2 ? (
              /* STEP 02: 6-DIGIT OTP VERIFICATION BEFORE FINAL SUBMIT */
              <form onSubmit={handleStep2Submit} className="space-y-5 py-2">
                <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/80 p-5 text-center space-y-3">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-[#E3F2FD] border border-[#90CAF9] flex items-center justify-center text-[#0D47A1]">
                    <KeyRound className="w-6 h-6 text-[#2196F3]" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base sm:text-lg font-extrabold text-[#072B66]">
                      ৬-ডিজিটের ইমেইল যাচাইকরণ কোড লিখুন
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
                      ভর্তি আবেদন চূড়ান্ত করতে{" "}
                      <strong className="text-[#0D47A1] font-ubuntu-sans">
                        {emailStatus.normalized || studentForm.studentEmail}
                      </strong>{" "}
                      ঠিকানায় পাঠানো ৬-ডিজিটের ওটিপি (OTP) কোডটি নিচে লিখুন।
                    </p>
                  </div>

                  {otpError && (
                    <div
                      role="alert"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{otpError}</span>
                    </div>
                  )}

                  <div className="max-w-xs mx-auto pt-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                      autoFocus
                      value={otpCode}
                      onChange={(e) => {
                        if (otpError) setOtpError("");
                        setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                      }}
                      placeholder="০০০০০০"
                      className="w-full text-center tracking-[0.65em] text-2xl font-black py-3.5 px-4 rounded-2xl border-2 border-[#90CAF9] bg-white text-[#072B66] focus:outline-none focus:border-[#2196F3] shadow-2xs font-ubuntu-sans"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        setOtpError("");
                      }}
                      className="inline-flex items-center gap-1 font-bold text-slate-600 hover:text-[#0D47A1] cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>তথ্য পরিবর্তন করুন</span>
                    </button>

                    <button
                      type="button"
                      disabled={resendSeconds > 0 || sendingOtp}
                      onClick={requestEnrollmentOtp}
                      className="inline-flex items-center gap-1.5 font-bold text-[#0D47A1] hover:text-[#2196F3] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${sendingOtp ? "animate-spin" : ""}`}
                      />
                      <span>
                        {resendSeconds > 0
                          ? `${toBengaliDigits(resendSeconds)} সেকেন্ড পর পুনরায় পাঠান`
                          : "পুনরায় কোড পাঠান"}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-[#E3F2FD]/50 border border-[#90CAF9]/60 px-4 py-3 flex items-start gap-2.5 text-[11px] text-[#072B66]">
                  <ShieldCheck className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                  <span>
                    কোডটি পরবর্তী ১০ মিনিটের জন্য কার্যকর থাকবে। ইনবক্সে না পেলে অনুগ্রহ করে স্প্যাম (Spam) ফোল্ডার যাচাই করুন।
                  </span>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E3F2FD]">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setOtpError("");
                    }}
                    className="px-5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-[#0D47A1] hover:bg-[#E3F2FD] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    পেছনে যান
                  </button>

                  <button
                    type="submit"
                    disabled={submitting || otpCode.length !== 6}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] text-white text-xs sm:text-sm font-extrabold shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>কোড যাচাই ও আবেদন জমা হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>কোড যাচাই করে আবেদন জমা দিন</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              /* STEP 01: ADMISSION APPLICATION FORM */
              <form onSubmit={handleStep1Submit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Student Full Name */}
                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                      শিক্ষার্থীর পূর্ণ নাম <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#2196F3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={studentForm.studentName}
                        onChange={(e) =>
                          setStudentForm((prev) => ({
                            ...prev,
                            studentName: e.target.value,
                          }))
                        }
                        placeholder="যেমন: মুহাম্মদ আব্দুল্লাহ"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-sm font-medium text-[#072B66] focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-[#2196F3]"
                      />
                    </div>
                  </div>

                  {/* Valid Gmail / Email Address with Live Verification */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-[#0D47A1]">
                        বৈধ জিমেইল / ইমেইল ঠিকানা{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      {isPreVerifiedUser && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>যাচাইকৃত</span>
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#2196F3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={studentForm.studentEmail}
                        onChange={(e) =>
                          setStudentForm((prev) => ({
                            ...prev,
                            studentEmail: e.target.value,
                          }))
                        }
                        placeholder="yourname@gmail.com"
                        className={`w-full pl-9 pr-9 py-2.5 rounded-xl border bg-white text-sm font-medium text-[#072B66] focus:outline-none focus:ring-2 transition-colors ${
                          emailStatus.state === "valid"
                            ? "border-emerald-400 focus:ring-emerald-400/40 focus:border-emerald-500"
                            : emailStatus.state === "invalid"
                              ? "border-rose-400 focus:ring-rose-400/40 focus:border-rose-500"
                              : "border-[#90CAF9] focus:ring-[#2196F3] focus:border-[#2196F3]"
                        }`}
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                        {emailStatus.state === "checking" && (
                          <Loader2 className="w-4 h-4 text-[#2196F3] animate-spin" />
                        )}
                        {emailStatus.state === "valid" && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        )}
                        {emailStatus.state === "invalid" && (
                          <AlertCircle className="w-4 h-4 text-rose-600" />
                        )}
                      </div>
                    </div>

                    {/* Live Email Authenticity Feedback */}
                    {emailStatus.state === "valid" && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-emerald-600">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{emailStatus.message}</span>
                      </p>
                    )}
                    {emailStatus.state === "checking" && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#0D47A1]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-[#2196F3]" />
                        <span>{emailStatus.message}</span>
                      </p>
                    )}
                    {emailStatus.state === "invalid" && (
                      <div className="mt-1.5 space-y-1">
                        <p className="flex items-start gap-1.5 text-[11px] font-bold text-rose-600 leading-snug">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{emailStatus.message}</span>
                        </p>
                        {emailStatus.suggestion && (
                          <button
                            type="button"
                            onClick={() =>
                              setStudentForm((prev) => ({
                                ...prev,
                                studentEmail: emailStatus.suggestion,
                              }))
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0D47A1] bg-[#E3F2FD] hover:bg-[#90CAF9]/40 px-2.5 py-0.5 rounded-full border border-[#90CAF9] transition-colors cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3 text-[#2196F3]" />
                            <span>সংশোধন করুন: {emailStatus.suggestion}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Father Name */}
                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                      পিতার নাম <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.fatherName}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          fatherName: e.target.value,
                        }))
                      }
                      placeholder="আপনার পিতার নাম লিখুন"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-sm text-[#072B66] focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                    />
                  </div>

                  {/* WhatsApp Number */}
                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                      হোয়াটসঅ্যাপ নম্বর <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={studentForm.whatsapp}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          whatsapp: e.target.value,
                        }))
                      }
                      placeholder="+8801XXXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-sm text-[#072B66] focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                    />
                  </div>

                  {/* Country */}
                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                      দেশের নাম <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.country}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          country: e.target.value,
                        }))
                      }
                      placeholder="বাংলাদেশ / যুক্তরাজ্য / যুক্তরাষ্ট্র"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-sm text-[#072B66] focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                    />
                  </div>

                  {/* Nationality */}
                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                      জাতীয়তা <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.nationality}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          nationality: e.target.value,
                        }))
                      }
                      placeholder="বাংলাদেশী / প্রবাসী"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-sm text-[#072B66] focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                    />
                  </div>

                  {/* Date of Birth */}
                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                      জন্ম তারিখ <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={studentForm.dateOfBirth}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          dateOfBirth: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-sm text-[#072B66] focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                    />
                  </div>

                  {/* Languages Understood */}
                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                      শিক্ষার্থীর জানা ভাষাসমূহ <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.languagesUnderstood}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          languagesUnderstood: e.target.value,
                        }))
                      }
                      placeholder="বাংলা, ইংরেজি, আরবি"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-sm text-[#072B66] focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                    />
                  </div>

                  {/* Preferred Schedule */}
                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                      পছন্দের ক্লাসের সময় <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.preferredSchedule}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          preferredSchedule: e.target.value,
                        }))
                      }
                      placeholder="যেমন: সন্ধ্যা ৭:৩০ - ৮:১৫ (বাংলাদেশ সময়)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-sm text-[#072B66] focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                    />
                  </div>

                  {/* Preferred Days */}
                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                      সপ্তাহের পছন্দের দিনসমূহ <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.preferredDays}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          preferredDays: e.target.value,
                        }))
                      }
                      placeholder="যেমন: শনি, সোম, বুধ"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-sm text-[#072B66] focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                    />
                  </div>
                </div>

                {/* Policy Agreement Checkbox + Modals */}
                <div className="p-3.5 rounded-2xl bg-[#E3F2FD]/65 border border-[#90CAF9]/70 space-y-2.5">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={studentForm.policyAgreed}
                      onChange={(e) =>
                        setStudentForm((prev) => ({
                          ...prev,
                          policyAgreed: e.target.checked,
                        }))
                      }
                      className="mt-0.5 w-4 h-4 rounded border-[#90CAF9] text-[#0D47A1] focus:ring-[#2196F3]"
                    />
                    <span className="text-xs text-[#072B66] leading-relaxed font-medium">
                      আমি কোরআন কানন ইন্টারন্যাশনাল ইসলামিক ইনস্টিটিউটের{" "}
                      <button
                        type="button"
                        onClick={() => setShowPolicyModal(true)}
                        className="font-extrabold text-[#0D47A1] underline hover:text-[#2196F3] cursor-pointer"
                      >
                        ভর্তি ও কোর্স পরিচালনা নীতিমালা
                      </button>{" "}
                      এবং{" "}
                      <button
                        type="button"
                        onClick={() => setShowConductModal(true)}
                        className="font-extrabold text-[#0D47A1] underline hover:text-[#2196F3] cursor-pointer"
                      >
                        শিক্ষার্থীর আচরণবিধি
                      </button>{" "}
                      মেনে চলতে অঙ্গীকারবদ্ধ।
                    </span>
                  </label>
                </div>

                {/* Form Actions */}
                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E3F2FD]">
                  <button
                    type="button"
                    onClick={() => onClose?.()}
                    className="px-5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-[#0D47A1] hover:bg-[#E3F2FD] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    বাতিল করুন
                  </button>

                  <button
                    type="submit"
                    disabled={isStep1Disabled}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] text-white text-xs sm:text-sm font-extrabold shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                  >
                    {sendingOtp ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>যাচাইকরণ কোড পাঠানো হচ্ছে...</span>
                      </>
                    ) : submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>আবেদন জমা হচ্ছে...</span>
                      </>
                    ) : isPreVerifiedUser ? (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>ভর্তি আবেদন জমা দিন</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="w-4 h-4" />
                        <span>ভর্তি আবেদন নিশ্চিত করুন (যাচাইকরণ কোড পাঠান)</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Admission Policy Preview Modal */}
      {showPolicyModal && siteConfig.admissionPolicy && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#072B66]/75 backdrop-blur-sm overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPolicyModal(false);
          }}
        >
          <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-[#90CAF9]/80 space-y-5 p-6 sm:p-8 my-8 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#90CAF9]/50">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F2FD] px-3 py-0.5 text-xs font-bold text-[#0D47A1]">
                    <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>{siteConfig.admissionPolicy.headingBn}</span>
                  </span>
                  {siteConfig.admissionPolicy.badge && (
                    <span className="text-xs font-bold text-[#0D47A1] bg-[#F4F9FF] px-2.5 py-0.5 rounded-full border border-[#90CAF9]/60">
                      {siteConfig.admissionPolicy.badge}
                    </span>
                  )}
                </div>
                <h4 className="text-lg sm:text-xl font-extrabold text-[#0D47A1]">
                  {siteConfig.admissionPolicy.headingBn}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowPolicyModal(false)}
                aria-label="বন্ধ করুন"
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {siteConfig.admissionPolicy.intro && (
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {siteConfig.admissionPolicy.intro}
              </p>
            )}

            <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
              {(siteConfig.admissionPolicy.points || []).map((pt, idx) => (
                <div
                  key={pt.id || idx}
                  className="flex items-start gap-3 rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/60 p-3.5"
                >
                  <span className="w-6 h-6 rounded-lg bg-[#0D47A1] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {pt.numBn || idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-700 leading-relaxed flex-1">
                    {pt.text}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#90CAF9]/40 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setStudentForm((prev) => ({ ...prev, policyAgreed: true }));
                  setShowPolicyModal(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] text-white text-xs py-2.5 px-6 font-bold transition cursor-pointer"
              >
                বুঝেছি ও একমত
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Code of Conduct Preview Modal */}
      {showConductModal && siteConfig.studentCodeOfConduct && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#072B66]/75 backdrop-blur-sm overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowConductModal(false);
          }}
        >
          <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-[#90CAF9]/80 space-y-5 p-6 sm:p-8 my-8 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#90CAF9]/50">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F2FD] px-3 py-0.5 text-xs font-bold text-[#0D47A1] font-ubuntu-sans">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>{siteConfig.studentCodeOfConduct.tag}</span>
                  </span>
                  {siteConfig.studentCodeOfConduct.badge && (
                    <span className="text-xs font-bold text-[#0D47A1] bg-[#F4F9FF] px-2.5 py-0.5 rounded-full border border-[#90CAF9]/60">
                      {siteConfig.studentCodeOfConduct.badge}
                    </span>
                  )}
                </div>
                <h4 className="text-lg sm:text-xl font-extrabold text-[#0D47A1]">
                  {siteConfig.studentCodeOfConduct.headingBn}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowConductModal(false)}
                aria-label="বন্ধ করুন"
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {siteConfig.studentCodeOfConduct.intro && (
              <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/70 p-4 flex items-start gap-2.5">
                <Quote className="w-5 h-5 text-[#2196F3] shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm font-medium text-[#0D47A1] leading-relaxed">
                  {siteConfig.studentCodeOfConduct.intro}
                </p>
              </div>
            )}

            <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
              {(siteConfig.studentCodeOfConduct.rules || []).map((rule, idx) => (
                <div
                  key={rule.id || idx}
                  className="flex items-start gap-3 rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/60 p-3.5"
                >
                  <span className="w-6 h-6 rounded-lg bg-[#0D47A1] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {rule.numBn || idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-700 leading-relaxed flex-1">
                    {rule.text}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#90CAF9]/40 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setStudentForm((prev) => ({ ...prev, policyAgreed: true }));
                  setShowConductModal(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] text-white text-xs py-2.5 px-6 font-bold transition cursor-pointer"
              >
                বুঝেছি ও একমত
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
