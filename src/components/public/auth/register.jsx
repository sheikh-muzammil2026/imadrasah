"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { FcGoogle } from "react-icons/fc";
import {
  BookOpen,
  User,
  Mail,
  Lock,
  GraduationCap,
  CheckCircle,
  CheckCircle2,
  AlertCircle,
  Camera,
  X,
  Loader2,
  Sparkles,
  KeyRound,
  ShieldCheck,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import { registerUser, initStore } from "@/lib/store";
import { authClient } from "@/lib/auth-client";
import { siteConfig } from "@/config/siteConfig";
import { validateEmailSyntax, toBengaliDigits } from "@/lib/email-validation";
import { buildApiUrl } from "@/lib/api-client";

export default function RegisterComponent() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student",
  });

  const [step, setStep] = useState(1); // 1: details, 2: 6-digit OTP verification
  const [otpCode, setOtpCode] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");

  // Live Gmail / Email validation
  const [emailStatus, setEmailStatus] = useState({
    state: "idle",
    message: "",
    suggestion: null,
    normalized: "",
  });
  const verifyAbortRef = useRef(null);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const interval = setInterval(() => {
      setResendSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendSeconds]);

  useEffect(() => {
    const trimmed = (formData.email || "").trim();
    if (verifyAbortRef.current) {
      verifyAbortRef.current.abort();
      verifyAbortRef.current = null;
    }

    if (!trimmed) {
      setEmailStatus({ state: "idle", message: "", suggestion: null, normalized: "" });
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
        const res = await fetch(buildApiUrl("/api/verify-email"), {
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
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRoleSelect = (role) => {
    setFormData({ ...formData, role });
  };

  const handleGoogleContinue = async () => {
    setIsGoogleLoading(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `/auth/callback?role=${encodeURIComponent(formData.role || "student")}`,
      });
      if (result?.error) {
        toast.error(
          result.error.message ||
            "Google দিয়ে সাইন-আপ শুরু করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
        );
        setIsGoogleLoading(false);
      }
    } catch (err) {
      console.error("Google register error:", err);
      toast.error("Google সাইন-ইনে সংযোগ সমস্যা হয়েছে। অনুগ্রহ করে ইমেইল ওটিপি ব্যবহার করুন।");
      setIsGoogleLoading(false);
    }
  };

  const handleAvatarFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("শুধুমাত্র JPG, PNG বা WebP ফরম্যাটের ছবি আপলোড করতে পারবেন।");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("ছবির আকার সর্বোচ্চ ৫ মেগাবাইট হতে পারবে।");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
    setUploadingAvatar(true);

    try {
      const fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => reject(new Error("ছবি পড়তে সমস্যা হয়েছে।"));
        reader.readAsDataURL(file);
      });

      const res = await fetch(buildApiUrl("/api/users/upload-avatar"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileData,
          fileName: file.name,
          fileSize: file.size,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.message || "ছবি আপলোড ব্যর্থ হয়েছে");
      }

      setAvatarUrl(data.url);
      toast.success("প্রোফাইল ছবি সফলভাবে আপলোড হয়েছে!");
    } catch (err) {
      console.error("Avatar upload error:", err);
      toast.error(err.message || "ছবি আপলোড করতে সমস্যা হয়েছে।");
      setAvatarPreview(null);
      setAvatarUrl("");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarPreview(null);
    setAvatarUrl("");
    const fileInput = document.getElementById("avatar-upload");
    if (fileInput) fileInput.value = "";
  };

  const handleSendRegistrationOtp = async (e) => {
    if (e) e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
      toast.error("অনুগ্রহ করে সকল আবশ্যক তথ্য পূরণ করুন।");
      return;
    }

    if (emailStatus.state !== "valid") {
      toast.error(
        emailStatus.message ||
          "অনুগ্রহ করে একটি সঠিক ও বৈধ জিমেইল/ইমেইল ঠিকানা দিন।"
      );
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("পাসওয়ার্ড দুটি মেলেনি! দয়া করে সঠিক পাসওয়ার্ড দিন।");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }

    if (uploadingAvatar) {
      toast.warning("অনুগ্রহ করে প্রোফাইল ছবি আপলোড সম্পন্ন হওয়া পর্যন্ত অপেক্ষা করুন।");
      return;
    }

    setSendingOtp(true);
    try {
      const res = await fetch(buildApiUrl("/api/auth/send-register-otp"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: emailStatus.normalized || formData.email.trim().toLowerCase(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        if (data.retryAfterSeconds) setResendSeconds(data.retryAfterSeconds);
        toast.error(data.message || "যাচাইকরণ কোড পাঠাতে সমস্যা হয়েছে।");
        return;
      }

      setStep(2);
      setOtpCode("");
      setResendSeconds(60);
      toast.success(
        data.message ||
          "আপনার ইমেইলে ৬-ডিজিটের যাচাইকরণ কোড পাঠানো হয়েছে।"
      );
    } catch {
      toast.error("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleCompleteRegistration = async (e) => {
    e.preventDefault();
    const cleanOtp = otpCode.replace(/\D/g, "").slice(0, 6);
    if (cleanOtp.length !== 6) {
      toast.error("অনুগ্রহ করে ৬-ডিজিটের সঠিক যাচাইকরণ কোডটি লিখুন।");
      return;
    }

    setLoading(true);
    initStore();

    const res = await registerUser({
      name: formData.name.trim(),
      email: emailStatus.normalized || formData.email.trim().toLowerCase(),
      password: formData.password,
      role: formData.role,
      image: avatarUrl || null,
      otpCode: cleanOtp,
    });

    setLoading(false);

    if (res.success) {
      toast.success(
        res.message || "নিবন্ধন সফলভাবে সম্পন্ন হয়েছে! অনুগ্রহ করে লগইন করুন।"
      );
      router.push("/login");
    } else {
      toast.error(res.message || "নিবন্ধন ব্যর্থ হয়েছে।");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#E3F2FD] px-4 py-12 font-bornomala">
      <div className="max-w-md w-full space-y-5 bg-white p-7 sm:p-8 rounded-3xl shadow-soft border border-[#90CAF9]/70">
        {/* Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-block">
            <div className="mx-auto w-12 h-12 rounded-full bg-[#E3F2FD] text-[#2196F3] border border-[#90CAF9] flex items-center justify-center shadow-xs hover:bg-[#0D47A1] hover:text-white transition">
              <BookOpen className="w-6 h-6" />
            </div>
          </Link>
          <h2 className="text-2xl font-black text-[#072B66]">
            নতুন অ্যাকাউন্ট তৈরি করুন
          </h2>
          <p className="text-xs text-slate-600">
            {siteConfig.identity.name.bn}-এ যোগ দিন এবং আপনার দ্বীনি শিক্ষা সফর শুরু করুন
          </p>
        </div>

        {/* Role Toggle Switcher */}
        <div className="grid grid-cols-2 gap-3 p-1 bg-[#E3F2FD]/60 border border-[#90CAF9]/60 rounded-xl">
          <button
            type="button"
            disabled={step === 2}
            onClick={() => handleRoleSelect("student")}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition duration-150 cursor-pointer disabled:opacity-60 ${
              formData.role === "student"
                ? "bg-white text-[#0D47A1] shadow-xs border border-[#90CAF9]"
                : "text-slate-600 hover:text-[#0D47A1]"
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>আমি শিক্ষার্থী</span>
          </button>
          <button
            type="button"
            disabled={step === 2}
            onClick={() => handleRoleSelect("teacher")}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition duration-150 cursor-pointer disabled:opacity-60 ${
              formData.role === "teacher"
                ? "bg-white text-[#0D47A1] shadow-xs border border-[#90CAF9]"
                : "text-slate-600 hover:text-[#0D47A1]"
            }`}
          >
            <User className="w-4 h-4" />
            <span>আমি শিক্ষক</span>
          </button>
        </div>

        {step === 1 && (
          <>
            {/* Google OAuth Sign-Up */}
            <button
              type="button"
              onClick={handleGoogleContinue}
              disabled={isGoogleLoading || sendingOtp}
              className="w-full inline-flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border-2 border-[#90CAF9]/80 bg-white hover:bg-[#E3F2FD]/50 hover:border-[#2196F3] text-[#072B66] text-xs sm:text-sm font-extrabold shadow-2xs transition-all cursor-pointer disabled:opacity-60"
            >
              {isGoogleLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#2196F3]" />
                  <span>Google-এ সংযুক্ত হচ্ছে...</span>
                </>
              ) : (
                <>
                  <FcGoogle className="w-5 h-5 shrink-0" />
                  <span>Google দিয়ে চালিয়ে যান</span>
                </>
              )}
            </button>

            <div className="relative flex items-center">
              <div className="flex-grow border-t border-[#90CAF9]/50" />
              <span className="shrink-0 mx-3 text-[11px] font-bold text-slate-500">
                অথবা ইমেইল ও ওটিপি দিয়ে নিবন্ধন
              </span>
              <div className="flex-grow border-t border-[#90CAF9]/50" />
            </div>
          </>
        )}

        {/* Step 1: Account Details Form */}
        {step === 1 ? (
          <form className="space-y-4" onSubmit={handleSendRegistrationOtp}>
            {/* Profile Photo Upload (Optional) */}
            <div className="flex items-center gap-4 p-3 rounded-xl border border-dashed border-[#90CAF9] bg-[#F8FAFC]">
              <div className="relative shrink-0">
                {avatarPreview ? (
                  <div className="relative">
                    <img
                      src={avatarPreview}
                      alt="Profile Preview"
                      className="w-16 h-16 rounded-full object-cover border-2 border-[#2196F3] shadow-xs"
                    />
                    {uploadingAvatar ? (
                      <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center">
                        <Loader2 className="w-5 h-5 text-white animate-spin" />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        className="absolute -top-1 -right-1 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 shadow-sm transition cursor-pointer"
                        title="ছবি মুছুন"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ) : (
                  <label
                    htmlFor="avatar-upload"
                    className="w-16 h-16 rounded-full bg-[#E3F2FD] border-2 border-dashed border-[#90CAF9] flex flex-col items-center justify-center text-[#2196F3] hover:bg-[#90CAF9]/20 hover:border-[#2196F3] transition cursor-pointer"
                    title="ছবি আপলোড করতে ক্লিক করুন"
                  >
                    <Camera className="w-5 h-5 text-[#2196F3]" />
                  </label>
                )}
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  onChange={handleAvatarFileSelect}
                  className="hidden"
                  disabled={uploadingAvatar}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0D47A1]">
                    প্রোফাইল ছবি
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium">ঐচ্ছিক</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                  {uploadingAvatar
                    ? "ছবি ক্লাউডে আপলোড হচ্ছে..."
                    : avatarUrl
                    ? "ছবি সফলভাবে আপলোড সম্পন্ন হয়েছে"
                    : "পাসপোর্ট/পরিষ্কার ছবি (JPG, PNG, WebP সর্বোচ্চ ৫MB)"}
                </p>
                {!avatarPreview && (
                  <label
                    htmlFor="avatar-upload"
                    className="inline-block mt-1 text-[11px] font-bold text-[#2196F3] hover:underline cursor-pointer"
                  >
                    ছবি নির্বাচন করুন
                  </label>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D47A1] mb-1">
                আপনার পুরো নাম *
              </label>
              <div className="relative">
                <input
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="যেমন: মুহাম্মদ আব্দুল্লাহ"
                  className="w-full pl-9 pr-3 py-2.5 border border-[#90CAF9]/70 rounded-xl bg-[#E3F2FD]/25 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                />
                <User className="w-4 h-4 text-[#2196F3] absolute left-3 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D47A1] mb-1">
                বৈধ জিমেইল / ইমেইল ঠিকানা *
              </label>
              <div className="relative">
                <input
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="yourname@gmail.com"
                  className={`w-full pl-9 pr-9 py-2.5 border rounded-xl bg-[#E3F2FD]/25 text-xs text-slate-800 focus:outline-hidden transition-colors ${
                    emailStatus.state === "valid"
                      ? "border-emerald-400 focus:border-emerald-500"
                      : emailStatus.state === "invalid"
                        ? "border-rose-400 focus:border-rose-500"
                        : "border-[#90CAF9]/70 focus:border-[#2196F3]"
                  }`}
                />
                <Mail className="w-4 h-4 text-[#2196F3] absolute left-3 top-2.5" />
                <div className="absolute right-3 top-2.5 pointer-events-none">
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
              <label className="block text-xs font-semibold text-[#0D47A1] mb-1">
                পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *
              </label>
              <div className="relative">
                <input
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 border border-[#90CAF9]/70 rounded-xl bg-[#E3F2FD]/25 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                />
                <Lock className="w-4 h-4 text-[#2196F3] absolute left-3 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D47A1] mb-1">
                পাসওয়ার্ড নিশ্চিত করুন *
              </label>
              <div className="relative">
                <input
                  name="confirmPassword"
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 border border-[#90CAF9]/70 rounded-xl bg-[#E3F2FD]/25 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                />
                <CheckCircle className="w-4 h-4 text-[#2196F3] absolute left-3 top-2.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={
                sendingOtp ||
                uploadingAvatar ||
                emailStatus.state !== "valid" ||
                !formData.name.trim() ||
                formData.password.length < 6 ||
                formData.password !== formData.confirmPassword
              }
              className="w-full inline-flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] hover:opacity-95 text-white text-xs sm:text-sm font-extrabold rounded-xl shadow-md transition duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sendingOtp ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>যাচাইকরণ কোড পাঠানো হচ্ছে...</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>ইমেইল যাচাই কোড পাঠান</span>
                </>
              )}
            </button>
          </form>
        ) : (
          /* Step 2: 6-Digit OTP Verification Before Final Account Creation */
          <form className="space-y-4" onSubmit={handleCompleteRegistration}>
            <div className="p-4 rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/80 space-y-3 text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E3F2FD] text-[#0D47A1] text-[11px] font-extrabold">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>ধাপ ০২: ইমেইল যাচাইকরণ</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                <strong className="text-[#072B66] font-ubuntu-sans">
                  {emailStatus.normalized || formData.email}
                </strong>{" "}
                ঠিকানায় ৬-ডিজিটের একটি যাচাইকরণ কোড পাঠানো হয়েছে।
              </p>

              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) =>
                  setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="০০০০০০"
                className="w-full text-center tracking-[0.6em] text-2xl font-black py-3 px-4 rounded-xl border-2 border-[#90CAF9] bg-white text-[#072B66] focus:outline-none focus:border-[#2196F3] font-ubuntu-sans"
              />

              <div className="flex items-center justify-between pt-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 font-bold text-slate-600 hover:text-[#0D47A1] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>তথ্য পরিবর্তন</span>
                </button>
                <button
                  type="button"
                  disabled={resendSeconds > 0 || sendingOtp}
                  onClick={() => handleSendRegistrationOtp()}
                  className="inline-flex items-center gap-1 font-bold text-[#0D47A1] hover:text-[#2196F3] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>
                    {resendSeconds > 0
                      ? `${toBengaliDigits(resendSeconds)} সে. পর পুনরায় পাঠান`
                      : "পুনরায় কোড পাঠান"}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || otpCode.length !== 6}
              className="w-full inline-flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] hover:opacity-95 text-white text-xs sm:text-sm font-extrabold rounded-xl shadow-md transition duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>যাচাই ও নিবন্ধন সম্পন্ন হচ্ছে...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>কোড যাচাই করে অ্যাকাউন্ট তৈরি করুন</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Login CTA */}
        <div className="text-center pt-2 border-t border-[#90CAF9]/40">
          <p className="text-xs text-slate-600">
            ইতোমধ্যে অ্যাকাউন্ট আছে?{" "}
            <Link
              href="/login"
              className="font-bold text-[#2196F3] hover:underline"
            >
              লগইন করুন
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
