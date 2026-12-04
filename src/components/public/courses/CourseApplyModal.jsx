"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  UserPlus,
  X,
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
  CreditCard,
  Building,
  Copy,
  Check,
  Lock,
  Eye,
  EyeOff,
  Hash,
  Calendar,
} from "lucide-react";
import { toast } from "react-toastify";
import { initStore, getCurrentUser } from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";
import { validateEmailSyntax, toBengaliDigits } from "@/lib/email-validation";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

const PAYMENT_METHOD_OPTIONS = [
  { id: "The City Bank Limited", label: "ব্যাংক ট্রান্সফার (The City Bank)" },
  { id: "bKash", label: "বিকাশ (bKash)" },
  { id: "Nagad", label: "নগদ (Nagad)" },
  { id: "Rocket", label: "রকেট (Rocket)" },
];

const getTodayIso = () => new Date().toISOString().split("T")[0];

const DEFAULT_PAYMENT_STATE = {
  paymentMethod: "The City Bank Limited",
  senderNumber: "",
  transactionId: "",
  paidAmount: "",
  currency: "BDT",
  paymentDate: getTodayIso(),
};

const DEFAULT_FORM_STATE = {
  studentName: "",
  studentEmail: "",
  password: "",
  confirmPassword: "",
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

function parseSuggestedAmount(course) {
  const raw = String(course?.monthlyFee || course?.fee || course?.hourlyRate || "");
  const match = raw.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
  return match ? match[1] : "";
}

export default function CourseApplyModal(props) {
  const { course, isOpen } = props;
  if (!isOpen || !course) return null;
  const modalKey = String(course?._id || course?.id || course?.slug || "course");
  return <CourseApplyModalContent key={modalKey} {...props} />;
}

function CourseApplyModalContent({
  course,
  isOpen,
  onClose,
  currentUser: propUser = null,
  onSuccess = null,
  skipExistingCheck = false,
}) {
  const router = useRouter();
  const [activeUser] = useState(() => {
    if (propUser) return propUser;
    if (typeof window !== "undefined") {
      initStore();
      return getCurrentUser() || null;
    }
    return null;
  });

  const [paymentForm, setPaymentForm] = useState(() => ({
    ...DEFAULT_PAYMENT_STATE,
    paidAmount: parseSuggestedAmount(course),
    currency: String(course?.currency || "").toUpperCase() === "USD" ? "USD" : "BDT",
    paymentDate: getTodayIso(),
  }));

  const [studentForm, setStudentForm] = useState(() => ({
    ...DEFAULT_FORM_STATE,
    studentName: activeUser?.name || "",
    studentEmail: activeUser?.email || "",
    whatsapp: activeUser?.phone || "",
  }));

  const [submitting, setSubmitting] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  // Flow steps: "payment" (Step 1) -> "form" (Step 2) -> "otp" (Guest 6-digit email verification)
  const [step, setStep] = useState("payment");
  const [otpCode, setOtpCode] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [otpError, setOtpError] = useState("");

  // Existing enrollment check
  const courseIdentifier = String(course?._id || course?.id || course?.slug || "");
  const courseSlug = String(course?.slug || course?._id || course?.id || "");
  const shouldCheckExisting = Boolean(activeUser?.email && !skipExistingCheck && courseSlug);
  const [checkingExisting, setCheckingExisting] = useState(shouldCheckExisting);
  const [existingEnrollment, setExistingEnrollment] = useState(null);

  // Async server domain verification result (syntax is computed synchronously during render)
  const [mxResult, setMxResult] = useState(null);

  // Nested Policy & Conduct Preview Modals
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [showConductModal, setShowConductModal] = useState(false);

  const verifyAbortRef = useRef(null);

  const bankAccount = siteConfig.paymentAccounts?.bank || {};
  const mobileBanking = siteConfig.paymentAccounts?.mobileBanking || [];

  // Logged-in user already has an account (password optional) and possibly verified email
  const isLoggedInUser = Boolean(activeUser?.id || activeUser?._id);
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

  // Check if logged-in user already has a pending/approved enrollment for this course
  useEffect(() => {
    if (!shouldCheckExisting || !activeUser?.email) return;

    let cancelled = false;
    const params = new URLSearchParams({
      userEmail: activeUser.email,
      courseSlug,
    });
    if (courseIdentifier) params.set("courseId", courseIdentifier);

    fetch(buildApiUrl(`/api/course-enrollments?${params.toString()}`), {
      headers: buildClientAuthHeaders(),
    })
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
  }, [shouldCheckExisting, activeUser?.email, courseIdentifier, courseSlug]);

  // Synchronous RFC email syntax check + debounced async Express domain check
  const emailSyntax = validateEmailSyntax(studentForm.studentEmail);
  const targetNormalizedEmail = emailSyntax.isValid ? emailSyntax.normalized : "";
  const fallbackValidMessage = emailSyntax.message;

  useEffect(() => {
    if (verifyAbortRef.current) {
      verifyAbortRef.current.abort();
      verifyAbortRef.current = null;
    }

    if (!targetNormalizedEmail) return;

    const controller = new AbortController();
    verifyAbortRef.current = controller;

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(buildApiUrl("/api/verify-email"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: targetNormalizedEmail }),
          signal: controller.signal,
        });
        const data = await res.json().catch(() => ({}));

        if (controller.signal.aborted) return;

        if (res.ok && (data.isValid || data.valid || data.success)) {
          setMxResult({
            email: targetNormalizedEmail,
            state: "valid",
            message: data.message || fallbackValidMessage,
            suggestion: null,
            normalized: data.normalized || targetNormalizedEmail,
          });
        } else {
          setMxResult({
            email: targetNormalizedEmail,
            state: "invalid",
            message:
              data.message ||
              "অনুগ্রহ করে একটি সঠিক ও বৈধ ইমেইল ঠিকানা দিন।",
            suggestion: data.suggestion || null,
            normalized: targetNormalizedEmail,
          });
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
        setMxResult({
          email: targetNormalizedEmail,
          state: "valid",
          message: fallbackValidMessage,
          suggestion: null,
          normalized: targetNormalizedEmail,
        });
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [targetNormalizedEmail, fallbackValidMessage]);

  const emailStatus = emailSyntax.isEmpty
    ? { state: "idle", message: "", suggestion: null, normalized: "" }
    : !emailSyntax.isValid
      ? {
          state: "invalid",
          message: emailSyntax.message,
          suggestion: emailSyntax.suggestion || null,
          normalized: emailSyntax.normalized,
        }
      : mxResult && mxResult.email === targetNormalizedEmail
        ? mxResult
        : {
            state: "checking",
            message: "ইমেইল ডোমেইনের বৈধতা যাচাই করা হচ্ছে...",
            suggestion: null,
            normalized: targetNormalizedEmail,
          };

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

  const handleCopy = (text, keyName) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(keyName);
      toast.success(`${text} কপি করা হয়েছে!`);
      setTimeout(() => setCopiedKey(null), 2200);
    }
  };

  const isPaymentIncomplete =
    !paymentForm.paymentMethod ||
    !paymentForm.senderNumber.trim() ||
    !paymentForm.transactionId.trim() ||
    !Number(paymentForm.paidAmount) ||
    Number(paymentForm.paidAmount) <= 0;

  const passwordMismatch =
    !isLoggedInUser &&
    studentForm.confirmPassword &&
    studentForm.password !== studentForm.confirmPassword;

  const isPasswordInvalid =
    !isLoggedInUser &&
    (studentForm.password.length < 6 || studentForm.password !== studentForm.confirmPassword);

  const isFormIncomplete =
    emailStatus.state !== "valid" ||
    !studentForm.studentName.trim() ||
    isPasswordInvalid ||
    !studentForm.fatherName.trim() ||
    !studentForm.country.trim() ||
    !studentForm.whatsapp.trim() ||
    !studentForm.nationality.trim() ||
    !studentForm.dateOfBirth ||
    !studentForm.languagesUnderstood.trim() ||
    !studentForm.preferredSchedule.trim() ||
    !studentForm.preferredDays.trim() ||
    !studentForm.policyAgreed;

  const isFormSubmitDisabled = submitting || sendingOtp || checkingExisting || isFormIncomplete;

  // Step 1 -> Step 2 handler
  const handlePaymentNext = (e) => {
    e.preventDefault();
    if (isPaymentIncomplete) {
      toast.error(
        "অনুগ্রহ করে পেমেন্ট মাধ্যম, প্রেরকের নম্বর/হিসাব, ট্রানজেকশন আইডি এবং প্রদত্ত টাকার পরিমাণ সঠিকভাবে পূরণ করুন।"
      );
      return;
    }
    setStep("form");
  };

  // Send 6-digit OTP to applicant's Email
  const requestEnrollmentOtp = async () => {
    if (emailStatus.state !== "valid") {
      toast.error(
        emailStatus.message ||
          "অনুগ্রহ করে একটি সঠিক ও বৈধ ইমেইল ঠিকানা নিশ্চিত করুন।"
      );
      return false;
    }

    setSendingOtp(true);
    setOtpError("");
    try {
      const normalizedEmail = emailStatus.normalized || studentForm.studentEmail.trim().toLowerCase();
      const res = await fetch(buildApiUrl("/api/course-enrollments/send-otp"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: normalizedEmail,
          userEmail: normalizedEmail,
          userName: studentForm.studentName.trim(),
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

      setStep("otp");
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

  // Final submission to Express POST /api/course-enrollments
  const submitEnrollmentToServer = async (verifiedOtpCode = "") => {
    setSubmitting(true);
    setOtpError("");
    try {
      const normalizedEmail = emailStatus.normalized || studentForm.studentEmail.trim().toLowerCase();
      const res = await fetch(buildApiUrl("/api/course-enrollments"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          userId: activeUser?.id || activeUser?._id || "",
          userName: studentForm.studentName.trim(),
          userEmail: normalizedEmail,
          password: !isLoggedInUser ? studentForm.password : undefined,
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
          paymentMethod: paymentForm.paymentMethod,
          senderNumber: paymentForm.senderNumber.trim(),
          transactionId: paymentForm.transactionId.trim(),
          paidAmount: Number(paymentForm.paidAmount),
          currency: paymentForm.currency || "BDT",
          paymentDate: paymentForm.paymentDate || getTodayIso(),
          fee: course.fee || course.hourlyRate || `${paymentForm.currency} ${paymentForm.paidAmount}`,
          otpCode: verifiedOtpCode || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(
          data.message ||
            "পেমেন্ট ও ভর্তি আবেদন সফলভাবে জমা হয়েছে! অ্যাডমিন অনুমোদনের পর আপনি লগইন করতে পারবেন।"
        );
        if (typeof onSuccess === "function") {
          onSuccess(data.enrollment || null);
        }
        onClose?.();
        return;
      }

      if (data.requiresOtp && step === "form") {
        setSubmitting(false);
        await requestEnrollmentOtp();
        return;
      }

      if (data.status === "approved" || data.status === "pending") {
        setExistingEnrollment(data.enrollment || { status: data.status });
      }
      const errMsg = data.message || "আবেদন জমা দিতে ব্যর্থ হয়েছে।";
      if (step === "otp") setOtpError(errMsg);
      toast.error(errMsg);
    } catch {
      const msg = "সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।";
      if (step === "otp") setOtpError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (isFormSubmitDisabled) return;

    if (!isLoggedInUser) {
      if (studentForm.password.length < 6) {
        toast.error("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
        return;
      }
      if (studentForm.password !== studentForm.confirmPassword) {
        toast.error("পাসওয়ার্ড এবং নিশ্চিত পাসওয়ার্ড মিলছে না।");
        return;
      }
    }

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

  const handleOtpSubmit = async (e) => {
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

  const stepBadgeLabel =
    step === "payment"
      ? "ধাপ ০১ / ০২: ফি পরিশোধ ও প্রমাণ"
      : step === "form"
        ? "ধাপ ০২ / ০২: ভর্তি ফর্ম ও অ্যাকাউন্ট"
        : "চূড়ান্ত ধাপ: ইমেইল ওটিপি যাচাই";

  return (
    <>
      {/* Main 2-Step Payment & Admission Modal */}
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
          <div className="relative overflow-hidden bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white flex items-start justify-between gap-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-75"
            />
            <div className="relative z-10 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold text-[#E3F2FD]">
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>কোর্স ভর্তি পোর্টাল</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#2196F3]/40 border border-[#90CAF9]/50 text-[10px] font-bold text-white">
                  {step === "payment" ? (
                    <CreditCard className="w-3 h-3 text-[#E3F2FD]" />
                  ) : (
                    <KeyRound className="w-3 h-3 text-[#E3F2FD]" />
                  )}
                  <span>{stepBadgeLabel}</span>
                </span>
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
                    কোর্স ফি: {displayRate}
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
              className="relative z-10 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Step Indicator Bar */}
          {!checkingExisting && !existingEnrollment && (
            <div className="bg-[#F4F9FF] border-b border-[#90CAF9]/50 px-6 py-2.5 flex items-center justify-between gap-2 text-[11px] font-bold">
              <div
                className={`flex items-center gap-1.5 ${
                  step === "payment" ? "text-[#0D47A1]" : "text-emerald-700"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center ${
                    step === "payment"
                      ? "bg-[#0D47A1] text-white"
                      : "bg-emerald-600 text-white"
                  }`}
                >
                  {step === "payment" ? "০১" : <Check className="w-3 h-3" />}
                </span>
                <span>পেমেন্ট ও ট্রানজেকশন</span>
              </div>
              <div className="flex-1 h-0.5 bg-[#90CAF9]/50 mx-2 rounded-full" />
              <div
                className={`flex items-center gap-1.5 ${
                  step === "form"
                    ? "text-[#0D47A1]"
                    : step === "otp"
                      ? "text-emerald-700"
                      : "text-slate-400"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center ${
                    step === "form"
                      ? "bg-[#0D47A1] text-white"
                      : step === "otp"
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {step === "otp" ? <Check className="w-3 h-3" /> : "০২"}
                </span>
                <span>ভর্তি ফর্ম ও পাসওয়ার্ড</span>
              </div>
            </div>
          )}

          {/* Modal Body */}
          <div className="p-6 max-h-[75vh] overflow-y-auto">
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
                      : "আপনার পেমেন্ট ও ভর্তি আবেদনটি অ্যাডমিন প্যানেলে পর্যালোচনাধীন রয়েছে। অনুমোদন সম্পন্ন হলে আপনি আপনার ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করতে পারবেন।"}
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
            ) : step === "payment" ? (
              /* STEP 01: MANUAL BANK & MOBILE PAYMENT ACCOUNTS + PAYMENT PROOF FORM */
              <form onSubmit={handlePaymentNext} className="space-y-5">
                {/* Official Bank Account Card */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-4 sm:p-5 border border-[#2196F3]/40 shadow-md">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-75"
                  />
                  <div className="relative z-10 space-y-3">
                  <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                        <Building className="w-4 h-4 text-[#90CAF9]" />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold text-white">অফিশিয়াল ব্যাংক হিসাব</p>
                        <p className="text-[10px] text-[#90CAF9] font-ubuntu-sans">
                          {bankAccount.bankName || "The City Bank Limited"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[#E3F2FD]">
                      {bankAccount.branchName || "Bandar Bazar / Sylhet"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-white/10 px-3 py-2">
                      <span className="text-[10px] text-[#90CAF9] block">হিসাবের নাম (Account Name)</span>
                      <span className="font-bold font-ubuntu-sans text-white">
                        {bankAccount.accountName || "Tarek Jamil"}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white/10 px-3 py-2">
                      <span className="text-[10px] text-[#90CAF9] block">জেলা (District)</span>
                      <span className="font-bold font-ubuntu-sans text-white">
                        {bankAccount.district || "Sylhet"}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-white/15 border border-white/20 px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] text-[#90CAF9] block">
                        হিসাব নম্বর (Account Number)
                      </span>
                      <span className="font-mono font-extrabold text-sm sm:text-base tracking-wider text-white">
                        {bankAccount.accountNumber || "2104064602001"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          String(bankAccount.accountNumber || "2104064602001").replace(/\s+/g, ""),
                          "modal-bank"
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-[#2196F3] text-white text-[11px] font-bold transition cursor-pointer shrink-0"
                    >
                      {copiedKey === "modal-bank" ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-300" />
                          <span>কপি হয়েছে</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#90CAF9]" />
                          <span>কপি</span>
                        </>
                      )}
                    </button>
                  </div>
                  </div>
                </div>

                {/* Mobile Banking Quick Strip */}
                {mobileBanking.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {mobileBanking.map((ch) => (
                      <div
                        key={ch.name}
                        className="rounded-xl bg-[#F4F9FF] border border-[#90CAF9]/70 px-3 py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-extrabold text-[#0D47A1] truncate">
                            {ch.name}
                          </p>
                          <p className="font-mono text-xs font-bold text-[#072B66]">
                            {ch.formattedNumber || ch.number}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(ch.number, `modal-${ch.name}`)}
                          className="p-1.5 rounded-lg bg-white border border-[#90CAF9]/60 text-[#0D47A1] hover:bg-[#0D47A1] hover:text-white transition cursor-pointer shrink-0"
                          title="নম্বর কপি করুন"
                        >
                          {copiedKey === `modal-${ch.name}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Manual Payment Proof Fields */}
                <div className="rounded-2xl bg-[#F8FBFF] border border-[#90CAF9]/70 p-4 space-y-4">
                  <div className="flex items-center gap-2 border-b border-[#90CAF9]/40 pb-2">
                    <CreditCard className="w-4 h-4 text-[#2196F3]" />
                    <h4 className="text-xs sm:text-sm font-extrabold text-[#072B66]">
                      পেমেন্ট সম্পন্ন করে নিচের তথ্যগুলো দিন
                    </h4>
                  </div>

                  {/* Payment Method Selection */}
                  <div>
                    <label className="block text-xs font-bold text-[#0D47A1] mb-1.5">
                      পেমেন্ট মাধ্যম নির্বাচন করুন <span className="text-rose-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {PAYMENT_METHOD_OPTIONS.map((opt) => {
                        const selected = paymentForm.paymentMethod === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setPaymentForm((prev) => ({ ...prev, paymentMethod: opt.id }))
                            }
                            className={`px-3 py-2 rounded-xl text-xs font-bold border text-left transition cursor-pointer ${
                              selected
                                ? "bg-[#0D47A1] text-white border-[#0D47A1] shadow-xs"
                                : "bg-white text-[#072B66] border-[#90CAF9]/80 hover:bg-[#E3F2FD]"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                        প্রেরকের নম্বর / ব্যাংক হিসাব <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={paymentForm.senderNumber}
                        onChange={(e) =>
                          setPaymentForm((prev) => ({ ...prev, senderNumber: e.target.value }))
                        }
                        placeholder="যেমন: 017XXXXXXXX বা A/C নম্বর"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-sm text-[#072B66] focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                        ট্রানজেকশন আইডি (Transaction ID) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Hash className="w-4 h-4 text-[#2196F3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          required
                          value={paymentForm.transactionId}
                          onChange={(e) =>
                            setPaymentForm((prev) => ({
                              ...prev,
                              transactionId: e.target.value,
                            }))
                          }
                          placeholder="যেমন: TRX8A9B2C10"
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-sm font-mono font-bold text-[#072B66] focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                        প্রদত্ত টাকার পরিমাণ <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex rounded-xl overflow-hidden border border-[#90CAF9] bg-white focus-within:ring-2 focus-within:ring-[#2196F3]">
                        <select
                          value={paymentForm.currency}
                          onChange={(e) =>
                            setPaymentForm((prev) => ({ ...prev, currency: e.target.value }))
                          }
                          className="bg-[#E3F2FD] px-2.5 py-2.5 text-xs font-extrabold text-[#0D47A1] border-r border-[#90CAF9]/70 focus:outline-none cursor-pointer"
                        >
                          <option value="BDT">BDT (৳)</option>
                          <option value="USD">USD ($)</option>
                        </select>
                        <input
                          type="number"
                          min="1"
                          step="any"
                          required
                          value={paymentForm.paidAmount}
                          onChange={(e) =>
                            setPaymentForm((prev) => ({ ...prev, paidAmount: e.target.value }))
                          }
                          placeholder="পরিমাণ লিখুন"
                          className="flex-1 min-w-0 px-3 py-2.5 text-sm font-bold text-[#072B66] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                        পেমেন্টের তারিখ <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-[#2196F3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="date"
                          required
                          value={paymentForm.paymentDate}
                          onChange={(e) =>
                            setPaymentForm((prev) => ({ ...prev, paymentDate: e.target.value }))
                          }
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-sm text-[#072B66] focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 1 Actions */}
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
                    disabled={isPaymentIncomplete}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] text-white text-xs sm:text-sm font-extrabold shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>পেমেন্ট নিশ্চিত করে পরবর্তী ধাপে যান</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            ) : step === "otp" ? (
              /* GUEST EMAIL OTP VERIFICATION STEP */
              <form onSubmit={handleOtpSubmit} className="space-y-5 py-2">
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
                        setStep("form");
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
                      setStep("form");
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
              /* STEP 02: ADMISSION APPLICATION FORM + ACCOUNT PASSWORD */
              <form onSubmit={handleFormSubmit} className="space-y-4">
                {/* Payment Summary Banner from Step 1 */}
                <div className="rounded-2xl bg-[#E3F2FD]/65 border border-[#90CAF9] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2 text-[#072B66]">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-extrabold">{paymentForm.paymentMethod}</span>
                    <span className="text-slate-400">|</span>
                    <span className="font-bold text-[#0D47A1]">
                      {paymentForm.currency} {paymentForm.paidAmount}
                    </span>
                    <span className="text-slate-400">|</span>
                    <span className="font-mono font-bold text-slate-700">
                      TxnID: {paymentForm.transactionId}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep("payment")}
                    className="text-[11px] font-bold text-[#0D47A1] underline hover:text-[#2196F3] cursor-pointer"
                  >
                    পেমেন্ট সম্পাদনা
                  </button>
                </div>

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

                  {/* Valid Email Address with Live Verification */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-[#0D47A1]">
                        বৈধ ইমেইল ঠিকানা <span className="text-rose-500">*</span>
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

                  {/* Account Password Fields (Auto-account creation for guests) */}
                  {!isLoggedInUser && (
                    <div className="sm:col-span-2 rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/80 p-3.5 space-y-3">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-[#2196F3]" />
                        <span className="text-xs font-extrabold text-[#072B66]">
                          শিক্ষার্থী অ্যাকাউন্টের পাসওয়ার্ড সেট করুন
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                            পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) <span className="text-rose-500">*</span>
                          </label>
                          <div className="relative">
                            <input
                              type={showPassword ? "text" : "password"}
                              required
                              minLength={6}
                              autoComplete="new-password"
                              value={studentForm.password}
                              onChange={(e) =>
                                setStudentForm((prev) => ({
                                  ...prev,
                                  password: e.target.value,
                                }))
                              }
                              placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড"
                              className="w-full pl-3.5 pr-9 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-sm text-[#072B66] focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0D47A1] cursor-pointer"
                              aria-label="পাসওয়ার্ড দেখুন"
                            >
                              {showPassword ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                            পাসওয়ার্ড নিশ্চিত করুন <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type={showPassword ? "text" : "password"}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={studentForm.confirmPassword}
                            onChange={(e) =>
                              setStudentForm((prev) => ({
                                ...prev,
                                confirmPassword: e.target.value,
                              }))
                            }
                            placeholder="পাসওয়ার্ড পুনরায় লিখুন"
                            className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-sm text-[#072B66] focus:outline-none focus:ring-2 ${
                              passwordMismatch
                                ? "border-rose-400 focus:ring-rose-400/40"
                                : "border-[#90CAF9] focus:ring-[#2196F3]"
                            }`}
                          />
                          {passwordMismatch && (
                            <p className="mt-1 text-[11px] font-bold text-rose-600">
                              পাসওয়ার্ড দুটি মিলছে না।
                            </p>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        অ্যাডমিন আপনার পেমেন্ট ও ভর্তি আবেদন অনুমোদন করার সাথে সাথে আপনার শিক্ষার্থী অ্যাকাউন্ট সক্রিয় হবে এবং আপনি এই ইমেইল ও পাসওয়ার্ড দিয়ে ড্যাশবোর্ডে লগইন করতে পারবেন।
                      </p>
                    </div>
                  )}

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
                    onClick={() => setStep("payment")}
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl border border-[#90CAF9] bg-white text-[#0D47A1] hover:bg-[#E3F2FD] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>পেমেন্ট ধাপে ফিরুন</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isFormSubmitDisabled}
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
                        <span>ভর্তি আবেদন নিশ্চিত করুন (ওটিপি পাঠান)</span>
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
