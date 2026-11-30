"use client";

import Link from "next/link";
import {
  BookOpen,
  Clock,
  User,
  ChevronRight,
  Award,
  Globe,
  Sparkles,
  Video,
  ShieldCheck,
  CalendarCheck,
  GraduationCap,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

export default function HeroSection() {
  const chairman = siteConfig.identity.leadership.chairman;

  return (
    <section className="relative overflow-hidden bg-[#F4F8FD]">
      {/* UPPER DARK ARCHITECTURAL HERO BAND */}
      <div className="relative bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white pt-10 pb-28 sm:pt-14 sm:pb-36 lg:pt-16 lg:pb-40 overflow-hidden">
        {/* Subtle Geometric Lattice & Radial Light Accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-1/4 h-[420px] w-[420px] rounded-full bg-[#2196F3]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-10 h-[300px] w-[300px] rounded-full bg-[#90CAF9]/15 blur-3xl"
        />

        {/* Decorative Arabic Watermark */}
        <div
          aria-hidden="true"
          dir="rtl"
          className="pointer-events-none select-none hidden xl:block absolute right-10 top-12 font-arabic text-[120px] text-white/[0.04] leading-none"
        >
          اقْرَأْ
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Metadata Bar */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-8 border-b border-white/15">
            <div className="inline-flex items-center gap-2.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs sm:text-[13px] font-medium text-[#E3F2FD]">
              <Globe className="w-4 h-4 text-[#90CAF9]" />
              <span>
                {siteConfig.presence.serviceArea} •{" "}
                {siteConfig.presence.modeOfOperation}
              </span>
            </div>

            <p
              dir="rtl"
              className="font-arabic text-2xl sm:text-3xl text-[#90CAF9] tracking-wide"
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
          </div>

          {/* Center-Aligned Editorial Hero Statement */}
          <div className="mt-10 sm:mt-12 max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-lg bg-[#2196F3]/25 border border-[#90CAF9]/30 px-3.5 py-1 text-xs font-semibold text-[#E3F2FD] mb-5">
              <Sparkles className="w-3.5 h-3.5 text-[#90CAF9]" />
              <span>আন্তর্জাতিক মানের ১-অন-১ অনলাইন কুরআন ও হিফজ একাডেমি</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[1.16] text-white">
              {siteConfig.identity.name.shortBn}
            </h1>

            <p className="mt-3 text-lg sm:text-2xl font-bold text-[#90CAF9]">
              {siteConfig.identity.tagline.bn}
            </p>

            <p className="mt-4 text-sm sm:text-base text-[#E3F2FD]/90 max-w-2xl mx-auto leading-relaxed">
              শিশু-কিশোর ও বয়স্ক শিক্ষার্থীদের জন্য অভিজ্ঞ ও সনদপ্রাপ্ত
              উস্তাদদের সরাসরি তত্ত্বাবধানে{" "}
              <span className="text-white font-semibold underline decoration-[#2196F3] decoration-2 underline-offset-4">
                ১-অন-১ লাইভ ক্লাসে
              </span>{" "}
              সহীহ তাজবীদসহ কুরআন শিক্ষা ও পূর্ণাঙ্গ হিফজ।
            </p>

            {/* High-Contrast Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/courses"
                className="group inline-flex items-center gap-2.5 rounded-xl bg-white px-7 py-3.5 text-sm sm:text-[15px] font-extrabold text-[#0D47A1] shadow-xl shadow-black/20 transition-all duration-200 hover:bg-[#E3F2FD] hover:-translate-y-0.5"
              >
                <BookOpen className="w-4 h-4 text-[#2196F3]" />
                <span>কোর্স দেখুন</span>
                <ChevronRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>

              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 backdrop-blur-md px-7 py-3.5 text-sm sm:text-[15px] font-bold text-white transition-all duration-200 hover:bg-white/20 hover:border-white/50"
              >
                <span>আমাদের জানুন</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* LOWER OVERLAPPING BENTO SHOWCASE GRID */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 sm:-mt-24 pb-14 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* BENTO CARD 1: Chairman & Supervision Spotlight (6 Cols) */}
          <div className="lg:col-span-6 rounded-2xl bg-white border border-[#90CAF9]/70 p-6 sm:p-7 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F2FD] px-3 py-1 text-[11px] font-bold text-[#0D47A1]">
                  <GraduationCap className="w-3.5 h-3.5 text-[#2196F3]" />
                  <span>সার্বিক তত্ত্বাবধান ও দিকনির্দেশনা</span>
                </span>
                <span className="text-[11px] font-semibold text-[#2196F3]">
                  {chairman.roleBn}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
                <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-2xl bg-gradient-to-br from-[#0D47A1] to-[#2196F3] p-0.5 shadow-md">
                  <div className="w-full h-full rounded-[14px] bg-[#E3F2FD] flex flex-col items-center justify-center text-[#0D47A1]">
                    <User className="w-10 h-10 text-[#0D47A1]" />
                    <span className="text-[9px] font-extrabold uppercase tracking-wider mt-0.5 text-[#2196F3]">
                      {chairman.roleBn}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1]">
                    {chairman.name}
                  </h2>
                  <p className="text-xs sm:text-sm font-semibold text-slate-700">
                    {chairman.roleBn}, {siteConfig.identity.name.shortBn}
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed pt-1">
                    {siteConfig.identity.leadership.facultyOverview.bn}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-slate-600">
                সরাসরি একাডেমিক মনিটরিং ও মান নিয়ন্ত্রণ
              </span>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#0D47A1] hover:text-[#2196F3] transition-colors"
              >
                <span>ভর্তি আবেদন</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* BENTO CARD 2: Live 1-on-1 Class Structure (3 Cols) */}
          <div className="lg:col-span-3 rounded-2xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center mb-4">
                <Video className="w-5 h-5 text-[#2196F3]" />
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#0D47A1]">
                ১-অন-১ লাইভ ক্লাস সিস্টেম
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                প্রতিটি শিক্ষার্থীর জন্য আলাদা নির্ধারিত শিক্ষক, যাতে
                উচ্চারণ ও মাখরাজ নিখুঁতভাবে শেখানো যায়।
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-xs font-semibold text-[#0D47A1]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#2196F3] shrink-0" />
                <span>ক্লাস দৈর্ঘ্য: ৪৫ মিনিট</span>
              </div>
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[#2196F3] shrink-0" />
                <span>নিজের সুবিধামতো সময় নির্বাচন</span>
              </div>
            </div>
          </div>

          {/* BENTO CARD 3: International Verification & Admission CTA (3 Cols) */}
          <div className="lg:col-span-3 rounded-2xl bg-gradient-to-br from-[#E3F2FD] via-white to-[#E3F2FD]/60 border border-[#90CAF9] p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-[#0D47A1] text-white flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#0D47A1] border border-[#90CAF9]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                  <span>QR ভেরিফাইড</span>
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-extrabold text-[#0D47A1]">
                আন্তর্জাতিক ভেরিফাইড সনদপত্র
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                কোর্স শেষে অনলাইন ভেরিফিকেশন যুক্ত অফিসিয়াল সনদ ও প্রতি মাসে
                অভিভাবক রিপোর্ট।
              </p>
            </div>

            <Link
              href="/courses"
              className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D47A1] px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#2196F3]"
            >
              <span>এখনই ভর্তি হোন</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}