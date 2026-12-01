"use client";

import Link from "next/link";
import {
  Globe2,
  BookOpen,
  Award,
  ShieldCheck,
  Scale,
  Heart,
  Users,
  CheckCircle2,
  Target,
  ChevronRight,
  Eye,
  Languages,
  UserCheck,
  Sparkles,
  Library,
  GraduationCap,
  Building2,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

const coreValueIcons = {
  Authenticity: ShieldCheck,
  Excellence: Award,
  Integrity: Scale,
  Knowledge: BookOpen,
  Character: Heart,
  Respect: Users,
  Accessibility: Globe2,
  Responsibility: CheckCircle2,
};

const futureRoadmap = [
  {
    step: "০১",
    titleBn: "বহুভাষিক কোর্সের বিস্তার",
    titleEn: "Multilingual Expansion",
    desc: "ইংরেজি, আরবি ও বাংলায় উচ্চতর তাফসির, হাদিস ও শরিয়াহ বিষয়ের সমন্বিত সিলেবাস প্রণয়ন ও পাঠদান।",
    icon: Languages,
  },
  {
    step: "০২",
    titleBn: "উন্নত LMS ও ডিজিটাল লাইব্রেরি",
    titleEn: "Smart LMS & Digital Library",
    desc: "শিক্ষার্থীদের স্বয়ংক্রিয় অগ্রগতি পর্যবেক্ষণ, অডিও-ভিডিও রিসোর্স ও প্রামাণ্য ইসলামিক ই-বুক পোর্টাল উন্মোচন।",
    icon: Library,
  },
  {
    step: "০৩",
    titleBn: "শিক্ষক প্রশিক্ষণ ও মানোন্নয়ন সেল",
    titleEn: "Faculty Excellence & Training",
    desc: "আন্তর্জাতিক মানের পাঠদান পদ্ধতি, আধুনিক পেডাগজি ও শিশু-মনোবিজ্ঞানে শিক্ষকদের নিয়মিত প্রশিক্ষণ।",
    icon: GraduationCap,
  },
  {
    step: "০৪",
    titleBn: "বৈশ্বিক প্রাতিষ্ঠানিক কোলাবরেশন",
    titleEn: "Global Institutional Collaboration",
    desc: "বিশ্বখ্যাত ইসলামিক বিশ্ববিদ্যালয় ও আন্তর্জাতিক শিক্ষা সংস্থার সঙ্গে প্রাতিষ্ঠানিক সংযুক্তি ও সহযোগিতা।",
    icon: Building2,
  },
  {
    step: "০৫",
    titleBn: "আন্তর্জাতিক স্বীকৃতি ও সনদ অনুমোদন",
    titleEn: "Official Accreditation",
    desc: "আন্তর্জাতিক ইসলামিক শিক্ষা কাউন্সিলের আনুষ্ঠানিক স্বীকৃতি অর্জন ও বৈশ্বিক মানসম্পন্ন ভেরিফায়েড সনদ প্রদান।",
    icon: Award,
  },
];

export default function AboutSection({ isFullPage = true }) {
  const { identity, presence, coreValues } = siteConfig;

  const academicDisciplines = [
    { nameBn: "কুরআন", nameEn: "Quran" },
    { nameBn: "হাদিস", nameEn: "Hadith" },
    { nameBn: "তাফসির", nameEn: "Tafsir" },
    { nameBn: "ফিকহ", nameEn: "Fiqh" },
    { nameBn: "আকিদা", nameEn: "Aqeedah" },
    { nameBn: "সিরাত", nameEn: "Seerah" },
    { nameBn: "আরবি ভাষা", nameEn: "Arabic" },
  ];

  // =========================================================================
  // VIEW MODE A: COMPACT HOME PAGE SUMMARY HOOK (isFullPage === false)
  // =========================================================================
  if (!isFullPage) {
    return (
      <section className="relative overflow-hidden py-16 sm:py-20 bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/60 border-t border-[#90CAF9]/40 font-bornomala">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-12 h-72 w-72 rounded-full bg-[#2196F3]/10 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Editorial Split Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1] shadow-2xs">
                <Globe2 className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>প্রাতিষ্ঠানিক পরিচয় ও শিক্ষাদর্শ</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] tracking-tight leading-tight">
                {identity.name.shortBn}—{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                  জ্ঞান, বিশ্বাস ও চরিত্র গঠনের শিক্ষাঙ্গন
                </span>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 max-w-md lg:text-right leading-relaxed">
              পবিত্র কুরআন ও সুন্নাহর আলোকে বিশুদ্ধ জ্ঞান প্রচার ও বিশ্বব্যাপী
              মুসলিম জনগোষ্ঠীর জন্য মানসম্মত দ্বীনি শিক্ষাঙ্গন।
            </p>
          </div>

          {/* Asymmetric 12-Column Bento Highlights */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Spotlight Dark Navy Card (5 Columns) */}
            <div className="lg:col-span-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-7 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
              />
              <div className="relative space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center">
                    <UserCheck className="w-5 h-5 text-[#90CAF9]" />
                  </div>
                  <span className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-extrabold text-[#90CAF9]">
                    ০১
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-white leading-snug">
                  ১-অন-১ লাইভ ও স্বতন্ত্র নারী শিক্ষক
                </h3>

                <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                  প্রত্যেক শিক্ষার্থীর প্রতি একক মনোযোগ, প্রতিদিনের মাশক এবং
                  নারী শিক্ষার্থীদের জন্য সম্পূর্ণ শারঈ পর্দায় স্বতন্ত্র নারী
                  শিক্ষিকা।
                </p>
              </div>

              <div className="relative mt-6 pt-3.5 border-t border-white/15 flex items-center justify-between text-[11px] font-bold text-[#90CAF9]">
                <span>১০০% পর্দা ও ব্যক্তিগত যত্ন</span>
                <span className="font-ubuntu-sans uppercase tracking-wider">
                  1-ON-1 LIVE
                </span>
              </div>
            </div>

            {/* Right 2 Cards (7 Columns) */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Card 02: White Card */}
              <div className="group rounded-3xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] hover:border-[#2196F3] transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center group-hover:bg-[#0D47A1] group-hover:text-white transition-colors">
                      <Languages className="w-5 h-5 text-[#2196F3] group-hover:text-white transition-colors" />
                    </div>
                    <span className="rounded-lg bg-[#F4F9FF] border border-[#90CAF9]/60 px-2.5 py-1 text-xs font-extrabold text-[#2196F3]">
                      ০২
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-[#0D47A1]">
                    ৩টি ভাষায় বৈশ্বিক শিক্ষা
                  </h3>

                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                    ইংরেজি, আরবি ও বাংলা—এই তিনটি আন্তর্জাতিক ভাষায় শিশু,
                    কিশোর ও প্রাপ্তবয়স্কদের জন্য বয়স ও যোগ্যতানুযায়ী পাঠদান।
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 text-[11px] font-bold text-[#0D47A1] font-ubuntu-sans">
                  English • العربية • বাংলা
                </div>
              </div>

              {/* Card 03: Tinted #F4F9FF Card */}
              <div className="group rounded-3xl bg-[#F4F9FF] border border-[#90CAF9]/80 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] hover:border-[#2196F3] transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-white border border-[#90CAF9]/70 text-[#0D47A1] flex items-center justify-center group-hover:bg-[#0D47A1] group-hover:text-white transition-colors">
                      <BookOpen className="w-5 h-5 text-[#2196F3] group-hover:text-white transition-colors" />
                    </div>
                    <span className="rounded-lg bg-white border border-[#90CAF9]/60 px-2.5 py-1 text-xs font-extrabold text-[#2196F3]">
                      ০৩
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-[#0D47A1]">
                    কুরআন, হাদিস ও মৌলিক শরিয়াহ
                  </h3>

                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                    কুরআন পাঠ, তাজবিদ ও হিফজ ছাড়াও তাফসির, হাদিস, আকিদা, ফিকহ,
                    সিরাত ও আরবি ভাষার প্রামাণ্য সিলেবাস।
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#90CAF9]/40 text-[11px] font-bold text-[#0D47A1]">
                  ৭টি মৌলিক ইসলামিক শাস্ত্র
                </div>
              </div>
            </div>
          </div>

          {/* Docked Cross-Link Banner */}
          <div className="rounded-3xl bg-gradient-to-r from-[#F4F9FF] via-white to-[#E3F2FD]/70 border border-[#90CAF9]/80 p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left space-y-1">
              <span className="text-xs font-extrabold text-[#0D47A1] font-ubuntu-sans block">
                {identity.name.en}
              </span>
              <p className="text-xs sm:text-sm text-slate-600">
                আমাদের লক্ষ্য, ভিশন, ৮টি মূলনীতি এবং ভবিষ্যৎ রোডম্যাপ বিস্তারিত
                পড়ুন
              </p>
            </div>
            <Link
              href="/about"
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#0D47A1]/20 transition-all hover:shadow-lg hover:-translate-y-0.5 shrink-0"
            >
              <span>সম্পূর্ণ প্রাতিষ্ঠানিক প্রোফাইল</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // VIEW MODE B: FULL ABOUT PAGE (/about)
  // =========================================================================
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/40 font-bornomala">
      {/* UPPER DARK ARCHITECTURAL HERO BAND */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white pt-12 pb-28 sm:pt-16 sm:pb-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-[#2196F3]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-10 h-64 w-64 rounded-full bg-[#90CAF9]/15 blur-3xl"
        />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs font-bold text-[#90CAF9] mb-4">
            <Globe2 className="w-3.5 h-3.5" />
            <span>প্রাতিষ্ঠানিক পরিচিতি ও লক্ষ্য</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.2] text-white">
            {identity.name.bn}
          </h1>

          <p className="mt-3 text-xs sm:text-base text-[#E3F2FD]/90 font-ubuntu-sans tracking-wide">
            {identity.name.en} • {identity.tagline.en}
          </p>
        </div>
      </section>

      {/* OVERLAPPING FLOATING HIGHLIGHTS (-mt-16) */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex items-start gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0">
              <Globe2 className="w-6 h-6 text-[#2196F3]" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-[#2196F3] uppercase tracking-wider block">
                বৈশ্বিক পরিসর
              </span>
              <h3 className="text-base font-extrabold text-[#0D47A1] mt-0.5">
                {presence.serviceArea}
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                {presence.modeOfOperation}
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex items-start gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0">
              <Languages className="w-6 h-6 text-[#2196F3]" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-[#2196F3] uppercase tracking-wider block">
                বহুভাষিক মাধ্যম
              </span>
              <h3 className="text-base font-extrabold text-[#0D47A1] mt-0.5">
                ৩টি আন্তর্জাতিক ভাষা
              </h3>
              <p className="text-xs text-slate-600 mt-1 font-ubuntu-sans">
                English • العربية • বাংলা
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex items-start gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#0D47A1] text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6 text-[#90CAF9]" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-[#2196F3] uppercase tracking-wider block">
                সমন্বিত সিলেবাস
              </span>
              <h3 className="text-base font-extrabold text-[#0D47A1] mt-0.5">
                ৭টি মৌলিক ইসলামিক শাস্ত্র
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                শিশু থেকে প্রাপ্তবয়স্ক সকল স্তর
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT SECTIONS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-16 sm:space-y-20">
        {/* ===================================================================
            SECTION 1: INSTITUTIONAL INTRODUCTION (ASYMMETRIC 12-COL BENTO)
            =================================================================== */}
        <section className="space-y-8">
          {/* Editorial Split Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1] shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>১০০% অনলাইনভিত্তিক আন্তর্জাতিক একাডেমি</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] tracking-tight leading-tight">
                পবিত্র কুরআন ও সুন্নাহর আলোকে{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                  বিশুদ্ধ জ্ঞান ও নৈতিক উৎকর্ষ
                </span>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 max-w-md lg:text-right leading-relaxed">
              বিশ্বব্যাপী মুসলিম জনগোষ্ঠীর জন্য বয়স ও মেধানুযায়ী মানসম্মত দ্বীনি
              শিক্ষার নির্ভরযোগ্য ডিজিটাল শিক্ষাঙ্গন।
            </p>
          </div>

          {/* 12-Column Bento Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Dark Navy Spotlight Card (5 Columns) */}
            <div className="lg:col-span-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-7 sm:p-8 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
              />
              <div className="relative space-y-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1 text-[11px] font-bold text-[#90CAF9]">
                  <span className="w-2 h-2 rounded-full bg-[#90CAF9] animate-pulse" />
                  <span>আমাদের মূল দর্শন</span>
                </span>

                <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                  ঘরে বসেই আন্তর্জাতিক মানের দ্বীনি শিক্ষা
                </h3>

                <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                  {identity.name.en} বিশ্বব্যাপী মুসলিম জনগোষ্ঠীর জন্য মানসম্মত
                  দ্বীনি শিক্ষার সুযোগ সৃষ্টিতে নিবেদিত। ইংরেজি, আরবি ও
                  বাংলা—এই তিনটি আন্তর্জাতিক ভাষায় শিশু-কিশোর, তরুণ ও
                  প্রাপ্তবয়স্ক শিক্ষার্থীদের বয়স ও মেধানুযায়ী পাঠদান করা হয়।
                </p>
              </div>

              <div className="relative mt-8 pt-4 border-t border-white/15 flex items-center justify-between text-xs font-bold text-[#90CAF9]">
                <span>{presence.serviceArea}</span>
                <span>{presence.modeOfOperation}</span>
              </div>
            </div>

            {/* Right Bento Stack (7 Columns) */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Box 1: 3 Languages */}
              <div className="rounded-3xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] space-y-3 transition-transform duration-200 hover:-translate-y-1">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#0D47A1]">
                  <div className="w-9 h-9 rounded-xl bg-[#E3F2FD] flex items-center justify-center">
                    <Languages className="w-4 h-4 text-[#2196F3]" />
                  </div>
                  <span>শিক্ষাদানের ৩টি আন্তর্জাতিক মাধ্যম</span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="px-3 py-1.5 bg-[#F4F9FF] border border-[#90CAF9]/70 rounded-xl text-xs font-bold text-[#0D47A1]">
                    English (আন্তর্জাতিক)
                  </span>
                  <span className="px-3 py-1.5 bg-[#F4F9FF] border border-[#90CAF9]/70 rounded-xl text-xs font-bold text-[#0D47A1]">
                    العربية (মূল ভাষা)
                  </span>
                  <span className="px-3 py-1.5 bg-[#F4F9FF] border border-[#90CAF9]/70 rounded-xl text-xs font-bold text-[#0D47A1]">
                    বাংলা (সহজ পাঠ)
                  </span>
                </div>
              </div>

              {/* Box 2: Target Age Groups */}
              <div className="rounded-3xl bg-[#F4F9FF] border border-[#90CAF9]/80 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] space-y-3 transition-transform duration-200 hover:-translate-y-1">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#0D47A1]">
                  <div className="w-9 h-9 rounded-xl bg-white border border-[#90CAF9]/70 flex items-center justify-center">
                    <Users className="w-4 h-4 text-[#2196F3]" />
                  </div>
                  <span>সকল বয়সের জন্য স্তরভিত্তিক শিক্ষা</span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="px-3 py-1.5 bg-white border border-[#90CAF9]/70 rounded-xl text-xs font-bold text-[#0D47A1]">
                    শিশু-কিশোর
                  </span>
                  <span className="px-3 py-1.5 bg-white border border-[#90CAF9]/70 rounded-xl text-xs font-bold text-[#0D47A1]">
                    তরুণ শিক্ষার্থী
                  </span>
                  <span className="px-3 py-1.5 bg-white border border-[#90CAF9]/70 rounded-xl text-xs font-bold text-[#0D47A1]">
                    প্রাপ্তবয়স্ক নারী ও পুরুষ
                  </span>
                </div>
              </div>

              {/* Box 3: 7 Core Disciplines (Full 2 Sub-Columns) */}
              <div className="sm:col-span-2 rounded-3xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] space-y-3.5 transition-transform duration-200 hover:-translate-y-1">
                <span className="text-xs sm:text-sm font-extrabold text-[#0D47A1] block">
                  আমাদের পাঠ্যক্রমভুক্ত ৭টি মৌলিক ইসলামিক শাস্ত্র:
                </span>
                <div className="flex flex-wrap gap-2">
                  {academicDisciplines.map((item) => (
                    <span
                      key={item.nameEn}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#F4F9FF] border border-[#90CAF9]/80 text-xs font-bold text-[#0D47A1] hover:border-[#2196F3] hover:bg-white transition"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2196F3]" />
                      <span>{item.nameBn}</span>
                      <span className="text-[10px] text-slate-500 font-ubuntu-sans">
                        ({item.nameEn})
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 2: VISION & MISSION (2 SIDE-BY-SIDE DISTINCT CARDS)
            =================================================================== */}
        <section className="space-y-8">
          {/* Editorial Split Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1] shadow-2xs">
                <Target className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>দিকদর্শন ও প্রাতিষ্ঠানিক লক্ষ্য</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] tracking-tight">
                আমাদের{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                  ভিশন ও মিশন
                </span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md lg:text-right leading-relaxed">
              সুন্নাহভিত্তিক বিশুদ্ধ জ্ঞান ও আধুনিক প্রযুক্তির সমন্বয়ে আমাদের
              স্বপ্ন এবং বাস্তবমুখী কর্মপরিকল্পনা।
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-stretch">
            {/* Card A: Vision (Crisp White Card with Docked Footer) */}
            <div className="rounded-3xl bg-white border border-[#90CAF9]/70 overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex flex-col justify-between transition-all duration-200 hover:border-[#2196F3] hover:-translate-y-1">
              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0 border border-[#90CAF9]/60">
                      <Eye className="w-5 h-5 text-[#2196F3]" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-[#2196F3] uppercase tracking-wider font-ubuntu-sans block">
                        Our Vision
                      </span>
                      <h3 className="text-xl font-extrabold text-[#0D47A1]">
                        আমাদের ভিশন ও স্বপ্ন
                      </h3>
                    </div>
                  </div>
                  <span className="rounded-lg bg-[#F4F9FF] border border-[#90CAF9]/60 px-2.5 py-1 text-xs font-extrabold text-[#2196F3]">
                    ০১
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-[#F4F9FF] p-4 rounded-2xl border border-[#90CAF9]/50">
                  আধুনিক প্রযুক্তির সর্বোত্তম ব্যবহারে বিশ্বের প্রতিটি ঘরে খাঁটি
                  ইসলামিক শিক্ষার আলোকবর্তিকা পৌঁছে দেওয়া এবং আদর্শ, নৈতিক ও
                  আলোকিত মুসলিম প্রজন্ম গড়ে তোলা।
                </p>

                <div className="space-y-3 pt-1">
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                    <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                    <div className="text-slate-700">
                      <strong className="text-[#0D47A1] font-bold block mb-0.5">
                        প্রযুক্তির মাধ্যমে বিশ্বব্যাপী প্রবেশাধিকার:
                      </strong>
                      ভৌগোলিক সীমানা পেরিয়ে আন্তর্জাতিক ডিজিটাল ক্লাসরুমে
                      বিশ্বের যে কোনো প্রান্ত থেকে নির্ভরযোগ্য দ্বীনি শিক্ষা।
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                    <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                    <div className="text-slate-700">
                      <strong className="text-[#0D47A1] font-bold block mb-0.5">
                        জ্ঞানী ও চরিত্রবান প্রজন্ম গঠন:
                      </strong>
                      জ্ঞান ও আমলের সুষম সমন্বয়ে আত্মশুদ্ধি, তাকওয়া ও
                      চারিত্রিক উৎকর্ষে সমৃদ্ধ দায়িত্বশীল নাগরিক তৈরি।
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#E3F2FD]/45 border border-[#90CAF9]/60 text-xs">
                    <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                    <div className="text-slate-700">
                      <strong className="text-[#0D47A1] font-bold block mb-0.5">
                        শিশুদের বুনিয়াদি ইসলামি শিক্ষা ও হিফজ:
                      </strong>
                      ছোট্ট সোনামণিদের জন্য ঘরে বসেই আনন্দের সাথে কুরআন পাঠ,
                      প্রয়োজনীয় দোয়া, আদব ও সুশৃঙ্খল হিফজুল কুরআন।
                    </div>
                  </div>
                </div>
              </div>

              {/* Docked Footer */}
              <div className="px-6 sm:px-8 py-3.5 bg-gradient-to-r from-[#F4F9FF] to-[#E3F2FD]/60 border-t border-[#90CAF9]/50 text-[11px] font-bold text-[#0D47A1]">
                • পবিত্র কুরআন ও সুন্নাহর প্রামাণ্য আদর্শে প্রতিষ্ঠিত
              </div>
            </div>

            {/* Card B: Mission (Tinted #F4F9FF Card with Docked Footer) */}
            <div className="rounded-3xl bg-[#F4F9FF] border border-[#90CAF9]/80 overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex flex-col justify-between transition-all duration-200 hover:border-[#2196F3] hover:-translate-y-1">
              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-white text-[#0D47A1] flex items-center justify-center shrink-0 border border-[#90CAF9]/70">
                      <Target className="w-5 h-5 text-[#2196F3]" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-[#2196F3] uppercase tracking-wider font-ubuntu-sans block">
                        Our Mission
                      </span>
                      <h3 className="text-xl font-extrabold text-[#0D47A1]">
                        আমাদের মিশন ও কর্মসূচি
                      </h3>
                    </div>
                  </div>
                  <span className="rounded-lg bg-white border border-[#90CAF9]/60 px-2.5 py-1 text-xs font-extrabold text-[#2196F3]">
                    ০২
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-white p-4 rounded-2xl border border-[#90CAF9]/50">
                  রাসুলুল্লাহ ﷺ-এর নির্দেশিত পন্থায় বিশুদ্ধ দ্বীনি জ্ঞান
                  পরিবেশন এবং শিশু থেকে প্রাপ্তবয়স্ক সকল স্তরের মানুষের
                  বাস্তবমুখী জীবন গঠনে নির্ভরযোগ্য পাঠদান নিশ্চিত করা।
                </p>

                <div className="space-y-3 pt-1">
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-white border border-[#90CAF9]/40 text-xs">
                    <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                    <div className="text-slate-700">
                      <strong className="text-[#0D47A1] font-bold block mb-0.5">
                        প্রাপ্তবয়স্কদের কুরআন ও প্রয়োজনীয় মাসআলা:
                      </strong>
                      বয়স্ক নারী ও পুরুষদের জন্য বিশুদ্ধ তিলাওয়াত, নামাজের
                      বিধিবিধান ও দৈনন্দিন জীবনের জরুরি মাসআলা-মাসাঈল পাঠ।
                    </div>
                  </div>

                  {/* Highlighted Feature: Dedicated Female Teachers */}
                  <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-gradient-to-r from-[#E3F2FD] to-white border border-[#2196F3] shadow-2xs text-xs">
                    <UserCheck className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                    <div className="text-slate-700">
                      <strong className="text-[#0D47A1] font-bold flex flex-wrap items-center gap-1.5 mb-0.5">
                        <span>নারী শিক্ষার্থীদের জন্য নিবেদিত নারী শিক্ষিকা</span>
                        <span className="px-2 py-0.5 bg-[#0D47A1] text-white rounded-full text-[10px]">
                          স্বতন্ত্র ব্যাচ
                        </span>
                      </strong>
                      সম্পূর্ণ শারঈ পর্দা ও স্বাচ্ছন্দ্য নিশ্চিত করে আন্তর্জাতিক
                      সনদপ্রাপ্ত অভিজ্ঞ নারী শিক্ষিকাদের মাধ্যমে একক ও দলীয়
                      পাঠদান।
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-white border border-[#90CAF9]/40 text-xs">
                    <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                    <div className="text-slate-700">
                      <strong className="text-[#0D47A1] font-bold block mb-0.5">
                        গবেষণা, প্রকাশনা ও ডিজিটাল রিসোর্স:
                      </strong>
                      ইসলামিক গবেষণা, প্রামাণ্য অনুবাদ, ডিজিটাল প্রকাশনা ও
                      উন্মুক্ত জ্ঞানভান্ডার গড়ে তোলার মাধ্যমে দ্বীনি শিক্ষার
                      প্রসার।
                    </div>
                  </div>
                </div>
              </div>

              {/* Docked Footer */}
              <div className="px-6 sm:px-8 py-3.5 bg-white border-t border-[#90CAF9]/50 text-[11px] font-bold text-[#0D47A1]">
                • অভিজ্ঞ আন্তর্জাতিক ক্বারী ও ওলামা পরিষদের প্রত্যক্ষ তত্ত্বাবধানে পরিচালিত
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 3: CORE VALUES (8 COMPACT ICON BADGES)
            =================================================================== */}
        <section className="rounded-3xl bg-white border border-[#90CAF9]/70 p-6 sm:p-8 lg:p-10 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] space-y-8">
          {/* Editorial Split Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#90CAF9]/50">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F4F9FF] border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1]">
                <Award className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>প্রাতিষ্ঠানিক মূল্যবোধ</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D47A1] tracking-tight">
                আমাদের{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                  মূলনীতি ও আদর্শ
                </span>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 max-w-md lg:text-right">
              প্রতিষ্ঠানের প্রতিটি সিদ্ধান্ত, পাঠদান পদ্ধতি ও কার্যক্রম যে সুদৃঢ়
              ভিত্তির ওপর পরিচালিত।
            </p>
          </div>

          {/* 8 Compact Badges Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {coreValues.map((val, idx) => {
              const IconComponent = coreValueIcons[val.title] || ShieldCheck;
              const numBn = idx + 1 < 10 ? `০${idx + 1}` : `${idx + 1}`;
              return (
                <div
                  key={val.title}
                  className="p-4 rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/60 hover:border-[#2196F3] hover:bg-white transition-all duration-200 hover:-translate-y-1 space-y-2.5 flex flex-col justify-between group shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-white border border-[#90CAF9]/60 text-[#0D47A1] flex items-center justify-center group-hover:bg-[#0D47A1] group-hover:text-white transition">
                      <IconComponent className="w-4 h-4 text-[#2196F3] group-hover:text-white" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-slate-400 font-ubuntu-sans">
                        {val.title}
                      </span>
                      <span className="text-[10px] font-extrabold text-[#0D47A1] bg-white px-1.5 py-0.5 rounded-md border border-[#90CAF9]/50">
                        {numBn}
                      </span>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-[#0D47A1]">
                      {val.bn}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mt-1">
                      {val.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ===================================================================
            SECTION 4: FUTURE DEVELOPMENT PLAN (5-POINT ROADMAP)
            =================================================================== */}
        <section className="rounded-3xl bg-white border border-[#90CAF9]/70 p-6 sm:p-8 lg:p-10 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] space-y-8">
          {/* Editorial Split Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#90CAF9]/50">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F4F9FF] border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1]">
                <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>অগ্রযাত্রার রোডম্যাপ</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D47A1] tracking-tight">
                ভবিষ্যৎ{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                  উন্নয়ন পরিকল্পনা
                </span>
              </h2>
            </div>

            <span className="text-xs font-bold text-[#0D47A1] bg-[#E3F2FD] border border-[#90CAF9]/70 px-3.5 py-1.5 rounded-full self-start lg:self-auto">
              ৫-ধাপের কৌশলগত রূপরেখা
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {identity.name.shortBn}-কে আন্তর্জাতিক মানসম্পন্ন স্বয়ংসম্পূর্ণ
            ইসলামিক শিক্ষাপ্রতিষ্ঠানে রূপান্তরের লক্ষ্যে পর্যায়ক্রমে
            বাস্তবায়িতব্য ৫টি প্রধান উদ্যোগ:
          </p>

          {/* 5-Point Milestone Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {futureRoadmap.map((item, idx) => {
              const IconComp = item.icon;
              const isFirst = idx === 0;
              return (
                <div
                  key={item.step}
                  className={`p-5 rounded-3xl border transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between space-y-4 ${isFirst
                    ? "bg-gradient-to-br from-[#F4F9FF] via-white to-[#E3F2FD]/70 border-2 border-[#2196F3] shadow-soft"
                    : "bg-white border-[#90CAF9]/70 hover:border-[#2196F3] shadow-2xs"
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-xl bg-[#0D47A1] text-white text-xs font-extrabold flex items-center justify-center shadow-2xs">
                      {item.step}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#E3F2FD] text-[#2196F3] flex items-center justify-center">
                      <IconComp className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-extrabold text-base text-[#0D47A1]">
                      {item.titleBn}
                    </h4>
                    <span className="text-[11px] font-medium text-slate-400 font-ubuntu-sans block">
                      {item.titleEn}
                    </span>
                    <p className="text-xs text-slate-600 leading-relaxed pt-1">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Closing Dark Navy Architectural Pledge Banner */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] p-6 sm:p-8 text-white text-center sm:text-left flex flex-col lg:flex-row items-center justify-between gap-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.3)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
            />
            <div className="relative space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#90CAF9]">
                <ShieldCheck className="w-4 h-4" />
                <span>আমাদের অঙ্গীকার</span>
              </span>
              <p className="text-xs sm:text-sm text-[#E3F2FD]/95 font-semibold max-w-2xl leading-relaxed">
                {identity.pledge.bn}
              </p>
            </div>
            <div className="relative flex flex-wrap items-center justify-center gap-3 shrink-0">
              <Link
                href="/courses"
                className="group px-5 py-3 bg-white text-[#0D47A1] hover:bg-[#E3F2FD] font-extrabold text-xs sm:text-sm rounded-xl transition shadow-md flex items-center gap-1.5"
              >
                <span>কোর্সসমূহ দেখুন</span>
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/contact"
                className="px-5 py-3 border border-white/35 bg-white/10 backdrop-blur-xs text-white hover:bg-white/20 font-bold text-xs sm:text-sm rounded-xl transition"
              >
                যোগাযোগ
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}