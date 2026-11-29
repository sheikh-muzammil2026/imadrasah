"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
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
  Loader2,
} from "lucide-react";
import { loginUser, initStore } from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";

export default function LoginComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    initStore();
  }, []);

  const handleChange = (e) => {
    if (errorMessage) setErrorMessage("");
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const redirectAfterLogin = (user) => {
    if (callbackUrl) {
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

  const handleLogin = async (email, password) => {
    setIsSubmitting(true);
    setErrorMessage("");
    initStore();

    const res = await loginUser(email, password);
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.email.trim() || !formData.password) {
      const msg = "দয়া করে ইমেইল ও পাসওয়ার্ড প্রদান করুন।";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }
    handleLogin(formData.email.trim(), formData.password);
  };

  return (
    <div className="min-h-screen bg-lattice flex flex-col justify-center items-center px-4 py-8 sm:py-12 relative overflow-hidden">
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
            {siteConfig.presence.modeOfOperation} &bull; {siteConfig.presence.serviceArea}
          </span>
        </span>
      </div>

      {/* Main Split Institutional Card */}
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-soft border border-[var(--color-secondary)]/70 overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        {/* Left Institutional Branding Panel */}
        <aside className="lg:col-span-5 bg-gradient-to-br from-[#0D47A1] via-[#0B3C8C] to-[#09357A] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          {/* Decorative Geometric Circles */}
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
                <p className="text-[11px] font-medium text-[#90CAF9]">
                  {siteConfig.identity.name.shortEn}
                </p>
              </div>
            </Link>

            <div className="space-y-3 pt-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/10 border border-white/20 text-[#E3F2FD] px-3 py-1 rounded-full">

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
            <span>সুরক্ষিত শিক্ষার্থী, শিক্ষক ও প্রাতিষ্ঠানিক অ্যাডমিন পোর্টাল</span>
          </div>
        </aside>

        {/* Right Login Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-center bg-white">
          <div className="max-w-md w-full mx-auto space-y-6">
            {/* Form Header */}
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 section-pill">
                <LogIn className="w-3.5 h-3.5" />
                <span>পোর্টাল সাইন-ইন</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-[var(--color-primary)] tracking-tight">
                আপনার অ্যাকাউন্টে লগইন করুন
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {callbackUrl
                  ? "অনুগ্রহ করে আপনার নিবন্ধিত অ্যাকাউন্টে লগইন করে পরবর্তী ধাপ সম্পন্ন করুন।"
                  : `${siteConfig.identity.name.shortBn} ড্যাশবোর্ডে প্রবেশ করতে আপনার ইমেইল ও পাসওয়ার্ড দিন।`}
              </p>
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

            {/* Email & Password Form */}
            <form className="space-y-4" onSubmit={handleSubmit} noValidate>
              {/* Email Input */}
              <div>
                <label
                  htmlFor="login-email"
                  className="form-label text-xs sm:text-sm mb-1.5"
                >
                  ইমেইল ঠিকানা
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
                    placeholder="name@example.com"
                    className="form-input !pl-10 pr-3.5 py-3 text-xs sm:text-sm bg-[var(--color-surface)]/30"
                  />
                </div>
              </div>

              {/* Password Input with Show/Hide Toggle */}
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

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full py-3 text-xs sm:text-sm rounded-xl shadow-sm mt-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>লগইন হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>লগইন করুন</span>
                  </>
                )}
              </button>
            </form>

            {/* Footer Links */}
            <div className="pt-5 border-t border-[var(--color-secondary)]/40 space-y-3 text-center">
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
