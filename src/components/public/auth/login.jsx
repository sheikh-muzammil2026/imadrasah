"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import { FcGoogle } from "react-icons/fc";
import {
  BookOpen,
  LogIn,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  Globe2,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Loader2,
  KeyRound,
  RefreshCw,
} from "lucide-react";
import { loginUser, initStore, setCurrentUser } from "@/lib/store";
import { authClient } from "@/lib/auth-client";
import { siteConfig } from "@/config/siteConfig";
import { validateEmailSyntax, toBengaliDigits } from "@/lib/email-validation";

export default function LoginComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  // "otp" (Better Auth Email OTP) | "password" (Existing Password Accounts)
  const [loginMode, setLoginMode] = useState("otp");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Email OTP state (Better Auth emailOTP plugin)
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);

  // Live Gmail / Email validation state
  const [emailStatus, setEmailStatus] = useState({
    state: "idle", // "idle" | "checking" | "valid" | "invalid"
    message: "",
    suggestion: null,
    normalized: "",
  });
  const verifyAbortRef = useRef(null);

  useEffect(() => {
    initStore();
  }, []);

  // Countdown timer for OTP resend
  useEffect(() => {
    if (resendSeconds <= 0) return;
    const interval = setInterval(() => {
      setResendSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendSeconds]);

  // Real-time email syntax + Gmail 6-30 char rules + debounced server MX check
  useEffect(() => {
    const trimmed = (formData.email || "").trim();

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
      message: "ইমেইল ডোমেইন যাচাই করা হচ্ছে...",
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
  }, [formData.email]);

  const handleChange = (e) => {
    if (errorMessage) setErrorMessage("");
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const redirectAfterLogin = (user) => {
    if (callbackUrl && callbackUrl.startsWith("/")) {
      router.push(callbackUrl);
      return;
    }
    const role = user.role?.toLowerCase();
    if (role === "super_admin") {
      router.push("/dashboard/super-admin");
    } else if (role === "admin") {
      router.push("/dashboard/admin");
    } else if (role === "teacher") {
      router.push("/dashboard/teacher");
    } else {
      router.push("/dashboard/student");
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setErrorMessage("");
    try {
      const cbParams = new URLSearchParams();
      if (callbackUrl && callbackUrl.startsWith("/")) {
        cbParams.set("callbackUrl", callbackUrl);
      }
      const bridgeUrl = cbParams.toString()
        ? `/auth/callback?${cbParams.toString()}`
        : "/auth/callback";

      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: bridgeUrl,
      });

      if (result?.error) {
        const msg =
          result.error.message ||
          "Google লগইন শুরু করা যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।";
        setErrorMessage(msg);
        toast.error(msg);
        setIsGoogleLoading(false);
      }
    } catch (err) {
      console.error("Google OAuth error:", err);
      const msg =
        "Google লগইন কনফিগারেশন বা সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে ইমেইল ওটিপি ব্যবহার করুন।";
      setErrorMessage(msg);
      toast.error(msg);
      setIsGoogleLoading(false);
    }
  };

  const handleSendEmailOtp = async () => {
    if (emailStatus.state !== "valid") {
      const msg =
        emailStatus.message ||
        "অনুগ্রহ করে একটি সঠিক ও বৈধ জিমেইল/ইমেইল ঠিকানা দিন।";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setSendingOtp(true);
    setErrorMessage("");
    try {
      const targetEmail = emailStatus.normalized || formData.email.trim().toLowerCase();
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email: targetEmail,
        type: "sign-in",
      });

      if (error) {
        const msg =
          error.message ||
          "ওটিপি কোড পাঠাতে ব্যর্থ হয়েছে। অনুগ্রহ করে সঠিক জিমেইল দিন।";
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }

      setOtpSent(true);
      setOtpCode("");
      setResendSeconds(60);
      toast.success(
        "আপনার জিমেইলে ৬-ডিজিটের যাচাইকরণ কোড পাঠানো হয়েছে। অনুগ্রহ করে ইনবক্স দেখুন।"
      );
    } catch (err) {
      console.error("Send login OTP error:", err);
      const msg = "সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtpLogin = async (e) => {
    e.preventDefault();
    const cleanOtp = otpCode.replace(/\D/g, "").slice(0, 6);
    if (cleanOtp.length !== 6) {
      const msg = "অনুগ্রহ করে ৬-ডিজিটের সঠিক ওটিপি কোডটি লিখুন।";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    initStore();

    try {
      const targetEmail = emailStatus.normalized || formData.email.trim().toLowerCase();
      const { error } = await authClient.signIn.emailOtp({
        email: targetEmail,
        otp: cleanOtp,
      });

      if (error) {
        const msg =
          error.message ||
          "ওটিপি কোডটি সঠিক নয় বা মেয়াদ শেষ হয়ে গেছে। অনুগ্রহ করে আবার চেষ্টা করুন।";
        setErrorMessage(msg);
        toast.error(msg);
        setIsSubmitting(false);
        return;
      }

      // Sync verified Better Auth session into MongoDB 'users' + RBAC cookies
      const syncRes = await fetch("/api/auth/sync-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const syncData = await syncRes.json().catch(() => ({}));

      if (!syncRes.ok || !syncData.success || !syncData.user) {
        const msg =
          syncData.message || "অ্যাকাউন্ট সেশন প্রস্তুত করতে সমস্যা হয়েছে।";
        setErrorMessage(msg);
        toast.error(msg);
        setIsSubmitting(false);
        return;
      }

      setCurrentUser(syncData.user);
      toast.success(
        syncData.message || `স্বাগতম, ${syncData.user.name}! লগইন সফল হয়েছে।`
      );
      redirectAfterLogin(syncData.user);
    } catch (err) {
      console.error("OTP sign-in error:", err);
      const msg = "লগইন যাচাই করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email.trim() || !formData.password) {
      const msg = "দয়া করে ইমেইল ও পাসওয়ার্ড প্রদান করুন।";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }
    if (emailStatus.state !== "valid") {
      const msg =
        emailStatus.message ||
        "অনুগ্রহ করে একটি সঠিক ও বৈধ জিমেইল/ইমেইল ঠিকানা দিন।";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    initStore();

    const res = await loginUser(
      emailStatus.normalized || formData.email.trim(),
      formData.password
    );
    setIsSubmitting(false);

    if (res.success) {
      toast.success(res.message || `স্বাগতম, ${res.user.name}! লগইন সফল হয়েছে।`);
      redirectAfterLogin(res.user);
    } else {
      const msg = res.message || "ভুল ইমেইল বা পাসওয়ার্ড।";
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen bg-lattice flex flex-col justify-center items-center px-4 py-8 sm:py-12 relative overflow-hidden font-bornomala">
      {/* Subtle Ambient Background Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[var(--color-accent)]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[var(--color-primary)]/10 blur-3xl"
      />

      {/* Top Return Navigation */}
      <div className="w-full max-w-4xl mb-4 flex items-center justify-between relative z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)] hover:text-[var(--color-accent)] bg-white/90 hover:bg-white px-3.5 py-2 rounded-full border border-[var(--color-secondary)]/70 shadow-2xs transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>হোম পেজে ফিরে যান</span>
        </Link>

        <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--color-primary)] bg-white/85 px-3 py-1.5 rounded-full border border-[var(--color-secondary)]/60">
          <Globe2 className="w-3.5 h-3.5 text-[var(--color-accent)]" />
          <span>
            {siteConfig.presence.modeOfOperation} &bull;{" "}
            {siteConfig.presence.serviceArea}
          </span>
        </span>
      </div>

      {/* Main Split Institutional Card */}
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-soft border border-[var(--color-secondary)]/70 overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        {/* Left Institutional Branding Panel */}
        <aside className="lg:col-span-5 bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full border border-white/10 bg-white/5"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-16 w-56 h-56 rounded-full border border-[#90CAF9]/15 bg-[#2196F3]/10"
          />

          <div className="space-y-6 relative z-10">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-xs border border-white/25 flex items-center justify-center text-[#90CAF9] group-hover:bg-white group-hover:text-[var(--color-primary)] transition-all shadow-xs">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-extrabold tracking-tight text-white leading-snug">
                  {siteConfig.identity.name.shortBn}
                </p>
                <p className="text-[11px] font-medium text-[#90CAF9] font-ubuntu-sans">
                  {siteConfig.identity.name.shortEn}
                </p>
              </div>
            </Link>

            <div className="space-y-3 pt-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/10 border border-white/20 text-[#E3F2FD] px-3 py-1 rounded-full font-ubuntu-sans">
                <span>{siteConfig.identity.tagline.en}</span>
              </span>

              <h1 className="text-2xl sm:text-3xl font-black leading-snug tracking-tight text-white">
                {siteConfig.identity.name.bn}
              </h1>

              <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                {siteConfig.identity.tagline.bn}
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-4 space-y-2.5">
              <p className="text-xs text-[#E3F2FD] leading-relaxed">
                {siteConfig.identity.pledge.bn}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {siteConfig.identity.languages.map((lang) => (
                  <span
                    key={lang}
                    className="text-[10px] font-bold bg-white/15 text-white px-2.5 py-0.5 rounded-full border border-white/15"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-white/15 flex items-center gap-2.5 text-[11px] text-[#E3F2FD]/85 relative z-10">
            <ShieldCheck className="w-4 h-4 text-[#90CAF9] shrink-0" />
            <span>
              সুরক্ষিত Google OAuth ও ৬-ডিজিট ওটিপি যাচাইকৃত পোর্টাল
            </span>
          </div>
        </aside>

        {/* Right Login Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 lg:p-11 flex flex-col justify-center bg-white">
          <div className="max-w-md w-full mx-auto space-y-5">
            {/* Form Header */}
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 section-pill">
                <LogIn className="w-3.5 h-3.5" />
                <span>পোর্টাল সাইন-ইন</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-[#072B66] tracking-tight">
                আপনার অ্যাকাউন্টে লগইন করুন
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {callbackUrl
                  ? "অনুগ্রহ করে আপনার যাচাইকৃত অ্যাকাউন্টে লগইন করে পরবর্তী ধাপ সম্পন্ন করুন।"
                  : "Google অ্যাকাউন্ট অথবা ৬-ডিজিট ইমেইল ওটিপি যাচাইয়ের মাধ্যমে নিরাপদে প্রবেশ করুন।"}
              </p>
            </div>

            {/* Google OAuth Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isGoogleLoading || isSubmitting}
              className="w-full inline-flex items-center justify-center gap-3 py-3 px-4 rounded-xl border-2 border-[#90CAF9]/80 bg-white hover:bg-[#E3F2FD]/50 hover:border-[#2196F3] text-[#072B66] text-xs sm:text-sm font-extrabold shadow-2xs transition-all cursor-pointer disabled:opacity-60"
            >
              {isGoogleLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#2196F3]" />
                  <span>Google-এ সংযুক্ত হচ্ছে...</span>
                </>
              ) : (
                <>
                  <FcGoogle className="w-5 h-5 shrink-0" />
                  <span>Google দিয়ে লগইন করুন</span>
                </>
              )}
            </button>

            {/* Divider */}
            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-[#90CAF9]/50" />
              <span className="shrink-0 mx-3 text-[11px] font-bold text-slate-500">
                অথবা ইমেইল ব্যবহার করুন
              </span>
              <div className="flex-grow border-t border-[#90CAF9]/50" />
            </div>

            {/* Login Mode Tabs: Email OTP vs Password */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#E3F2FD]/70 border border-[#90CAF9]/70">
              <button
                type="button"
                onClick={() => {
                  setLoginMode("otp");
                  setErrorMessage("");
                }}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  loginMode === "otp"
                    ? "bg-[#0D47A1] text-white shadow-xs"
                    : "text-[#0D47A1] hover:bg-white/70"
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>ইমেইল ওটিপি লগইন</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMode("password");
                  setErrorMessage("");
                }}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  loginMode === "password"
                    ? "bg-[#0D47A1] text-white shadow-xs"
                    : "text-[#0D47A1] hover:bg-white/70"
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>পাসওয়ার্ড লগইন</span>
              </button>
            </div>

            {/* Inline Error Alert */}
            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-xs font-semibold text-rose-700"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* MODE 1: Better Auth Email OTP Sign-In */}
            {loginMode === "otp" ? (
              <form
                className="space-y-4"
                onSubmit={
                  otpSent
                    ? handleVerifyOtpLogin
                    : (e) => {
                        e.preventDefault();
                        handleSendEmailOtp();
                      }
                }
                noValidate
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="login-email-otp"
                      className="form-label text-xs sm:text-sm mb-0"
                    >
                      বৈধ জিমেইল / ইমেইল ঠিকানা
                    </label>
                    {otpSent && (
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setOtpCode("");
                          setErrorMessage("");
                        }}
                        className="text-[11px] font-bold text-[#2196F3] hover:text-[#0D47A1] hover:underline cursor-pointer"
                      >
                        ইমেইল পরিবর্তন করুন
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[var(--color-accent)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-email-otp"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      disabled={otpSent}
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="yourname@gmail.com"
                      className={`form-input !pl-10 !pr-10 py-3 text-xs sm:text-sm bg-[var(--color-surface)]/30 transition-colors disabled:opacity-75 ${
                        emailStatus.state === "valid"
                          ? "!border-emerald-400 focus:!border-emerald-500"
                          : emailStatus.state === "invalid"
                            ? "!border-rose-400 focus:!border-rose-500"
                            : ""
                      }`}
                    />
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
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
                            setFormData((prev) => ({
                              ...prev,
                              email: emailStatus.suggestion,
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

                {otpSent && (
                  <div className="p-4 rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/80 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="login-otp-code"
                        className="text-xs font-extrabold text-[#072B66]"
                      >
                        ৬-ডিজিটের যাচাইকরণ কোড (OTP)
                      </label>
                      <button
                        type="button"
                        disabled={resendSeconds > 0 || sendingOtp}
                        onClick={handleSendEmailOtp}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0D47A1] hover:text-[#2196F3] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>
                          {resendSeconds > 0
                            ? `${toBengaliDigits(resendSeconds)} সে. পর পুনরায় পাঠান`
                            : "পুনরায় কোড পাঠান"}
                        </span>
                      </button>
                    </div>

                    <input
                      id="login-otp-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => {
                        if (errorMessage) setErrorMessage("");
                        setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                      }}
                      placeholder="০০০০০০"
                      className="w-full text-center tracking-[0.6em] text-xl font-black py-3 px-4 rounded-xl border-2 border-[#90CAF9] bg-white text-[#072B66] focus:outline-none focus:border-[#2196F3] font-ubuntu-sans"
                    />
                    <p className="text-[11px] text-slate-600 text-center">
                      আপনার ইমেইলের ইনবক্স বা স্প্যাম ফোল্ডারে পাঠানো ৬-ডিজিট কোডটি লিখুন (মেয়াদ ১০ মিনিট)।
                    </p>
                  </div>
                )}

                {!otpSent ? (
                  <button
                    type="submit"
                    disabled={sendingOtp || emailStatus.state !== "valid"}
                    className="btn-primary w-full py-3 text-xs sm:text-sm rounded-xl shadow-sm mt-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {sendingOtp ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>যাচাইকরণ কোড পাঠানো হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="w-4 h-4" />
                        <span>৬-ডিজিট ওটিপি কোড পাঠান</span>
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting || otpCode.length !== 6}
                    className="btn-primary w-full py-3 text-xs sm:text-sm rounded-xl shadow-sm mt-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>কোড যাচাই ও লগইন হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>কোড যাচাই করে লগইন করুন</span>
                      </>
                    )}
                  </button>
                )}
              </form>
            ) : (
              /* MODE 2: Password Login for Existing Institutional Accounts */
              <form className="space-y-4" onSubmit={handlePasswordSubmit} noValidate>
                <div>
                  <label
                    htmlFor="login-email"
                    className="form-label text-xs sm:text-sm mb-1.5"
                  >
                    বৈধ জিমেইল / ইমেইল ঠিকানা
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[var(--color-accent)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="yourname@gmail.com"
                      className={`form-input !pl-10 !pr-10 py-3 text-xs sm:text-sm bg-[var(--color-surface)]/30 transition-colors ${
                        emailStatus.state === "valid"
                          ? "!border-emerald-400 focus:!border-emerald-500"
                          : emailStatus.state === "invalid"
                            ? "!border-rose-400 focus:!border-rose-500"
                            : ""
                      }`}
                    />
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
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
                            setFormData((prev) => ({
                              ...prev,
                              email: emailStatus.suggestion,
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

                <div>
                  <label
                    htmlFor="login-password"
                    className="form-label text-xs sm:text-sm mb-1.5"
                  >
                    পাসওয়ার্ড
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[var(--color-accent)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="আপনার পাসওয়ার্ড লিখুন"
                      className="form-input !pl-10 pr-11 py-3 text-xs sm:text-sm bg-[var(--color-surface)]/30"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                      aria-pressed={showPassword}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-500 hover:text-[var(--color-primary)] hover:bg-[var(--color-surface)] transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    emailStatus.state !== "valid" ||
                    !formData.password
                  }
                  className="btn-primary w-full py-3 text-xs sm:text-sm rounded-xl shadow-sm mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>লগইন হচ্ছে...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span>পাসওয়ার্ড দিয়ে লগইন করুন</span>
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Footer Links */}
            <div className="pt-4 border-t border-[var(--color-secondary)]/40 space-y-2.5 text-center">
              <p className="text-xs sm:text-sm text-slate-600">
                এখনো অ্যাকাউন্ট নেই?{" "}
                <Link
                  href="/register"
                  className="font-bold text-[var(--color-accent)] hover:text-[var(--color-primary)] hover:underline transition-colors"
                >
                  নতুন অ্যাকাউন্ট খুলুন
                </Link>
              </p>
              <p className="text-[11px] text-slate-500">
                লগইন সহায়তার জন্য যোগাযোগ:{" "}
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="font-semibold text-[var(--color-primary)] hover:underline"
                >
                  {siteConfig.contact.email}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
