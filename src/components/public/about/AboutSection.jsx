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
  Rocket,
  ChevronRight,
  Eye,
  Languages,
  UserCheck,
  Sparkles,
  Library,
  GraduationCap,
  Building2,
  Check,
  ArrowRight,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

// 8 Core Values with curated Lucide icons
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

// 5-Point Strategic Development Roadmap
const futureRoadmap = [
  {
    step: "০১",
    titleBn: "বহুভাষিক কোর্সের বিস্তার",
    titleEn: "Multilingual Expansion",
    desc: "ইংরেজি, আরবি ও বাংলায় উচ্চতর তাফসির, হাদিস ও শরিয়াহ বিষয়ের সমন্বিত সিলেবাস প্রণয়ন ও পাঠদান।",
    icon: Languages,
  },
  {
    step: "০২",
    titleBn: "উন্নত LMS ও ডিজিটাল লাইব্রেরি",
    titleEn: "Smart LMS & Digital Library",
    desc: "শিক্ষার্থীদের স্বয়ংক্রিয় অগ্রগতি পর্যবেক্ষণ, অডিও-ভিডিও রিসোর্স ও প্রামাণ্য ইসলামিক ই-বুক পোর্টাল উন্মোচন।",
    icon: Library,
  },
  {
    step: "০৩",
    titleBn: "শিক্ষক প্রশিক্ষণ ও মানোন্নয়ন সেল",
    titleEn: "Faculty Excellence & Training",
    desc: "আন্তর্জাতিক মানের পাঠদান পদ্ধতি, আধুনিক পেডাগজি ও শিশু-মনোবিজ্ঞানে শিক্ষকদের নিয়মিত প্রশিক্ষণ।",
    icon: GraduationCap,
  },
  {
    step: "০৪",
    titleBn: "বৈশ্বিক প্রাতিষ্ঠানিক কোলাবরেশন",
    titleEn: "Global Institutional Collaboration",
    desc: "বিশ্বখ্যাত ইসলামিক বিশ্ববিদ্যালয় ও আন্তর্জাতিক শিক্ষা সংস্থার সঙ্গে প্রাতিষ্ঠানিক সংযুক্তি ও সহযোগিতা।",
    icon: Building2,
  },
  {
    step: "০৫",
    titleBn: "আন্তর্জাতিক স্বীকৃতি ও সনদ অনুমোদন",
    titleEn: "Official Accreditation",
    desc: "আন্তর্জাতিক ইসলামিক শিক্ষা কাউন্সিলের আনুষ্ঠানিক স্বীকৃতি অর্জন ও বৈশ্বিক মানসম্পন্ন ভেরিফায়েড সনদ প্রদান।",
    icon: Award,
  },
];

export default function AboutSection({ isFullPage = true }) {
  const { identity, presence, coreValues } = siteConfig;

  // Core curriculum disciplines covered by the Institute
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
  // Clean, high-impact scannable snapshot for the landing page
  // =========================================================================
  if (!isFullPage) {
    return (
      <section className="py-14 bg-[#E3F2FD] border-t border-[#90CAF9]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <div className="section-pill inline-flex items-center gap-1.5 font-bornomala">
              <Globe2 className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>প্রাতিষ্ঠানিক পরিচয় ও শিক্ষাদর্শ</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D47A1] font-bornomala tracking-tight">
              {identity.name.shortBn}—জ্ঞান, বিশ্বাস ও উত্তম চরিত্র গঠনের শিক্ষাঙ্গন
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-bornomala leading-relaxed">
              পবিত্র কুরআন ও সুন্নাহর আলোকে বিশুদ্ধ জ্ঞান প্রচার ও বিশ্বব্যাপী মুসলিম জনগোষ্ঠীর জন্য মানসম্মত দ্বীনি শিক্ষাঙ্গন।
            </p>
          </div>

          {/* 3 Core Highlights Bento Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Card 1: 3 Languages & Global Outreach */}
            <div className="bento-card bg-white p-5 space-y-3 border border-[#90CAF9]/60 shadow-soft">
              <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center">
                <Languages className="w-5 h-5 text-[#2196F3]" />
              </div>
              <h3 className="font-bold text-base text-[#0D47A1] font-bornomala">
                ৩টি ভাষায় বৈশ্বিক শিক্ষা
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-bornomala">
                ইংরেজি, আরবি ও বাংলা—এই তিনটি আন্তর্জাতিক ভাষায় শিশু, কিশোর ও প্রাপ্তবয়স্কদের জন্য বয়স ও যোগ্যতানুযায়ী পাঠদান।
              </p>
            </div>

            {/* Card 2: 1-on-1 Personalized Care & Female Teachers */}
            <div className="bento-card bg-white p-5 space-y-3 border border-[#90CAF9]/60 shadow-soft">
              <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center">
                <UserCheck className="w-5 h-5 text-[#2196F3]" />
              </div>
              <h3 className="font-bold text-base text-[#0D47A1] font-bornomala">
                ১-অন-১ লাইভ ও স্বতন্ত্র নারী শিক্ষক
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-bornomala">
                প্রত্যেক শিক্ষার্থীর প্রতি একক মনোযোগ, প্রতিদিনের মাশক এবং নারী শিক্ষার্থীদের জন্য সম্পূর্ণ স্বতন্ত্র নারী শিক্ষিকা।
              </p>
            </div>

            {/* Card 3: Holistic Islamic Syllabus */}
            <div className="bento-card bg-white p-5 space-y-3 border border-[#90CAF9]/60 shadow-soft">
              <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-[#2196F3]" />
              </div>
              <h3 className="font-bold text-base text-[#0D47A1] font-bornomala">
                কুরআন, হাদিস ও মৌলিক শরিয়াহ
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-bornomala">
                কুরআন পাঠ, তাজবিদ ও হিফজ ছাড়াও তাফসির, হাদিস, আকিদা, ফিকহ, সিরাত ও আরবি ভাষার প্রামাণ্য সিলেবাস।
              </p>
            </div>
          </div>

          {/* Quick Cross-Link Banner */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#90CAF9]/60 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left space-y-0.5">
              <span className="text-xs font-bold text-[#0D47A1] font-bornomala block">
                Quran Kanan International Islamic Institute
              </span>
              <p className="text-xs text-slate-600 font-bornomala">
                আমাদের লক্ষ্য, ভিশন, ৮টি মূলনীতি এবং ভবিষ্যৎ রোডম্যাপ বিস্তারিত পড়ুন
              </p>
            </div>
            <Link
              href="/about"
              className="btn-primary text-xs shrink-0 flex items-center gap-1.5 font-bornomala"
            >
              <span>সম্পূর্ণ প্রাতিষ্ঠানিক প্রোফাইল</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // VIEW MODE B: FULL ABOUT PAGE (/about) — INSTITUTIONAL IDENTITY ONLY
  // Strictly structured into 4 compact, high-impact, scannable sections:
  // 1. Hero / Institutional Introduction
  // 2. Vision & Mission (2 Side-by-Side Cards)
  // 3. Core Values (8 Compact Icon Badges)
  // 4. Future Development Plan (4-5 Point Roadmap)
  // =========================================================================
  return (
    <div className="page-shell space-y-12 sm:space-y-14 font-bornomala">
      {/* Page Header Block */}
      <div className="page-header-block mb-4">
        <div className="section-pill mb-2.5">
          <Globe2 className="w-3.5 h-3.5 text-[#2196F3]" />
          <span>প্রাতিষ্ঠানিক পরিচিতি ও লক্ষ্য</span>
        </div>
        <h1 className="page-title-main">
          {identity.name.bn}
        </h1>
        <p className="page-subtitle-muted">
          {identity.name.en} • {identity.tagline.en}
        </p>
      </div>

      {/* ===================================================================
          SECTION 1: HERO / INSTITUTIONAL INTRODUCTION
          Compact, low-word-count introduction covering languages, age groups,
          and core subjects without walls of text.
          =================================================================== */}
      <section className="relative overflow-hidden rounded-2xl bg-white border border-[#90CAF9]/60 p-6 sm:p-8 lg:p-10 shadow-soft">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Top Badges */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E3F2FD] border border-[#90CAF9] text-xs font-bold text-[#0D47A1]">
              <span className="w-2 h-2 rounded-full bg-[#2196F3] animate-pulse" />
              <span>১০০% অনলাইনভিত্তিক আন্তর্জাতিক ইসলামিক একাডেমি</span>
            </span>
            <span className="text-xs font-bold text-[#2196F3] bg-[#E3F2FD] border border-[#90CAF9]/60 px-3 py-1 rounded-full">
              {presence.serviceArea} • {presence.modeOfOperation}
            </span>
          </div>

          {/* Main Statement */}
          <div className="space-y-3">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#0D47A1] leading-snug">
              পবিত্র কুরআন ও সুন্নাহর আলোকে বিশুদ্ধ জ্ঞান ও নৈতিক উৎকর্ষের আন্তর্জাতিক শিক্ষাঙ্গন
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Quran Kanan International Islamic Institute বিশ্বব্যাপী মুসলিম জনগোষ্ঠীর জন্য মানসম্মত দ্বীনি শিক্ষার সুযোগ সৃষ্টিতে নিবেদিত। ইংরেজি, আরবি ও বাংলা—এই তিনটি আন্তর্জাতিক ভাষায় শিশু-কিশোর, তরুণ ও প্রাপ্তবয়স্ক শিক্ষার্থীদের বয়স ও মেধানুযায়ী পাঠদান করা হয়।
            </p>
          </div>

          {/* Key Facts: Languages & Target Learners Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {/* Box 1: 3 Languages */}
            <div className="p-4 rounded-xl bg-[#E3F2FD]/40 border border-[#90CAF9]/50 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0D47A1]">
                <Languages className="w-4 h-4 text-[#2196F3]" />
                <span>শিক্ষাদানের ৩টি আন্তর্জাতিক মাধ্যম</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-0.5">
                <span className="px-2.5 py-1 bg-white border border-[#90CAF9]/70 rounded-md text-xs font-bold text-[#0D47A1]">
                  English (আন্তর্জাতিক)
                </span>
                <span className="px-2.5 py-1 bg-white border border-[#90CAF9]/70 rounded-md text-xs font-bold text-[#0D47A1]">
                  العربية (মূল ভাষা)
                </span>
                <span className="px-2.5 py-1 bg-white border border-[#90CAF9]/70 rounded-md text-xs font-bold text-[#0D47A1]">
                  বাংলা (সহজ পাঠ)
                </span>
              </div>
            </div>

            {/* Box 2: Target Age Groups */}
            <div className="p-4 rounded-xl bg-[#E3F2FD]/40 border border-[#90CAF9]/50 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0D47A1]">
                <Users className="w-4 h-4 text-[#2196F3]" />
                <span>সকল বয়সের জন্য স্তরভিত্তিক শিক্ষা</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-0.5">
                <span className="px-2.5 py-1 bg-white border border-[#90CAF9]/70 rounded-md text-xs font-bold text-[#0D47A1]">
                  শিশু-কিশোর
                </span>
                <span className="px-2.5 py-1 bg-white border border-[#90CAF9]/70 rounded-md text-xs font-bold text-[#0D47A1]">
                  তরুণ শিক্ষার্থী
                </span>
                <span className="px-2.5 py-1 bg-white border border-[#90CAF9]/70 rounded-md text-xs font-bold text-[#0D47A1]">
                  প্রাপ্তবয়স্ক নারী ও পুরুষ
                </span>
              </div>
            </div>
          </div>

          {/* Core Curriculum Disciplines */}
          <div className="space-y-2.5 pt-2">
            <span className="text-xs font-bold text-[#0D47A1] block">
              আমাদের পাঠ্যক্রমভুক্ত ৭টি মৌলিক ইসলামিক শাস্ত্র:
            </span>
            <div className="flex flex-wrap gap-2">
              {academicDisciplines.map((item) => (
                <span
                  key={item.nameEn}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#90CAF9] text-xs font-bold text-[#0D47A1] shadow-2xs hover:border-[#2196F3] transition"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2196F3]" />
                  <span>{item.nameBn}</span>
                  <span className="text-[10px] text-slate-500 font-ubuntu-sans">({item.nameEn})</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SECTION 2: VISION & MISSION (2 SIDE-BY-SIDE CARDS)
          Highlights: Tech accessibility, moral generation, kids' basics & Hifz,
          adult Quran & Mas'alah, dedicated female teachers, research/publications.
          =================================================================== */}
      <section className="space-y-4">
        <div className="text-center max-w-2xl mx-auto space-y-1">
          <div className="section-pill inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>দিকদর্শন ও প্রাতিষ্ঠানিক লক্ষ্য</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1]">
            আমাদের ভিশন ও মিশন
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Card A: Vision */}
          <div className="bg-white rounded-2xl border border-[#90CAF9]/70 p-6 sm:p-7 shadow-soft flex flex-col justify-between space-y-5 hover:border-[#2196F3] transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0 border border-[#90CAF9]/60">
                    <Eye className="w-5 h-5 text-[#2196F3]" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-[#2196F3] uppercase tracking-wider block">
                      Our Vision
                    </span>
                    <h3 className="text-lg font-bold text-[#0D47A1]">
                      আমাদের ভিশন ও স্বপ্ন
                    </h3>
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-[#E3F2FD]/30 p-3 rounded-xl border border-[#90CAF9]/30">
                আধুনিক প্রযুক্তির সর্বোত্তম ব্যবহারে বিশ্বের প্রতিটি ঘরে খাঁটি ইসলামিক শিক্ষার আলোকবর্তিকা পৌঁছে দেওয়া এবং আদর্শ, নৈতিক ও আলোকিত মুসলিম প্রজন্ম গড়ে তোলা।
              </p>

              {/* Vision Core Points */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                  <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                  <div className="text-slate-700">
                    <strong className="text-[#0D47A1] font-bold block mb-0.5">প্রযুক্তির মাধ্যমে বিশ্বব্যাপী প্রবেশাধিকার:</strong>
                    ভৌগোলিক সীমানা পেরিয়ে আন্তর্জাতিক ডিজিটাল ক্লাসরুমে বিশ্বের যে কোনো প্রান্ত থেকে নির্ভরযোগ্য দ্বীনি শিক্ষা।
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                  <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                  <div className="text-slate-700">
                    <strong className="text-[#0D47A1] font-bold block mb-0.5">জ্ঞানী ও চরিত্রবান প্রজন্ম গঠন:</strong>
                    জ্ঞান ও আমলের সুষম সমন্বয়ে আত্মশুদ্ধি, তাকওয়া ও চারিত্রিক উৎকর্ষে সমৃদ্ধ দায়িত্বশীল নাগরিক তৈরি।
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#E3F2FD]/40 border border-[#90CAF9]/50 text-xs">
                  <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                  <div className="text-slate-700">
                    <strong className="text-[#0D47A1] font-bold block mb-0.5">শিশুদের বুনিয়াদি ইসলামি শিক্ষা ও হিফজ:</strong>
                    ছোট্ট সোনামণিদের জন্য ঘরে বসেই আনন্দের সাথে কুরআন পাঠ, প্রয়োজনীয় দোয়া, আদব ও সুশৃঙ্খল হিফজুল কুরআন।
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 text-[11px] text-slate-500 font-medium">
              • পবিত্র কুরআন ও সুন্নাহর প্রামাণ্য আদর্শে প্রতিষ্ঠিত
            </div>
          </div>

          {/* Card B: Mission */}
          <div className="bg-white rounded-2xl border border-[#90CAF9]/70 p-6 sm:p-7 shadow-soft flex flex-col justify-between space-y-5 hover:border-[#2196F3] transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0 border border-[#90CAF9]/60">
                    <Target className="w-5 h-5 text-[#2196F3]" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-[#2196F3] uppercase tracking-wider block">
                      Our Mission
                    </span>
                    <h3 className="text-lg font-bold text-[#0D47A1]">
                      আমাদের মিশন ও কর্মসূচি
                    </h3>
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-[#E3F2FD]/30 p-3 rounded-xl border border-[#90CAF9]/30">
                রাসুলুল্লাহ ﷺ-এর নির্দেশিত পন্থায় বিশুদ্ধ দ্বীনি জ্ঞান পরিবেশন এবং শিশু থেকে প্রাপ্তবয়স্ক সকল স্তরের মানুষের বাস্তবমুখী জীবন গঠনে নির্ভরযোগ্য পাঠদান নিশ্চিত করা।
              </p>

              {/* Mission Core Points */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                  <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                  <div className="text-slate-700">
                    <strong className="text-[#0D47A1] font-bold block mb-0.5">প্রাপ্তবয়স্কদের কুরআন ও প্রয়োজনীয় মাসআলা:</strong>
                    বয়স্ক নারী ও পুরুষদের জন্য বিশুদ্ধ তিলাওয়াত, নামাজের বিধিবিধান ও দৈনন্দিন জীবনের জরুরি মাসআলা-মাসাঈল পাঠ।
                  </div>
                </div>

                {/* Highlighted Feature: Dedicated Female Teachers */}
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-gradient-to-r from-[#E3F2FD] to-white border border-[#2196F3] shadow-xs text-xs">
                  <UserCheck className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                  <div className="text-slate-700">
                    <strong className="text-[#0D47A1] font-bold flex items-center gap-1.5 mb-0.5">
                      <span>নারী শিক্ষার্থীদের জন্য নিবেদিত নারী শিক্ষিকা</span>
                      <span className="px-1.5 py-0.2 bg-[#2196F3] text-white rounded text-[10px]">স্বতন্ত্র ব্যাচ</span>
                    </strong>
                    সম্পূর্ণ শারঈ পর্দা ও স্বাচ্ছন্দ্য নিশ্চিত করে আন্তর্জাতিক সনদপ্রাপ্ত অভিজ্ঞ নারী শিক্ষিকাদের মাধ্যমে একক ও দলীয় পাঠদান।
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                  <Check className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                  <div className="text-slate-700">
                    <strong className="text-[#0D47A1] font-bold block mb-0.5">গবেষণা, প্রকাশনা ও ডিজিটাল রিসোর্স:</strong>
                    ইসলামিক গবেষণা, প্রামাণ্য অনুবাদ, ডিজিটাল প্রকাশনা ও উন্মুক্ত জ্ঞানভান্ডার গড়ে তোলার মাধ্যমে দ্বীনি শিক্ষার প্রসার।
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 text-[11px] text-slate-500 font-medium">
              • অভিজ্ঞ আন্তর্জাতিক ক্বারী ও ওলামা পরিষদের প্রত্যক্ষ তত্ত্বাবধান
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SECTION 3: CORE VALUES (8 COMPACT ICON BADGES)
          Authenticity, Excellence, Integrity, Knowledge, Character, Respect,
          Accessibility, Responsibility — in a tight, scannable grid.
          =================================================================== */}
      <section className="bg-white rounded-2xl border border-[#90CAF9]/60 p-6 sm:p-8 shadow-soft space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-1">
          <div className="section-pill inline-flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>প্রাতিষ্ঠানিক মূল্যবোধ</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1]">
            আমাদের ৮টি মূলনীতি ও আদর্শ (Core Values)
          </h2>
          <p className="text-xs text-slate-600">
            প্রতিষ্ঠানের প্রতিটি সিদ্ধান্ত, পাঠদান পদ্ধতি ও কার্যক্রম যে সুদৃঢ় ভিত্তির ওপর পরিচালিত
          </p>
        </div>

        {/* 8 Compact Badges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {coreValues.map((val) => {
            const IconComponent = coreValueIcons[val.title] || ShieldCheck;
            return (
              <div
                key={val.title}
                className="p-3.5 rounded-xl bg-[#E3F2FD]/30 border border-[#90CAF9]/40 hover:border-[#2196F3] hover:bg-white transition-all space-y-1.5 flex flex-col justify-between group shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center group-hover:bg-[#0D47A1] group-hover:text-white transition">
                    <IconComponent className="w-4 h-4 text-[#2196F3] group-hover:text-white" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 font-ubuntu-sans">
                    {val.title}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-xs text-[#0D47A1] font-bornomala">
                    {val.bn}
                  </h4>
                  <p className="text-[11px] text-slate-600 leading-snug line-clamp-2 mt-0.5">
                    {val.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ===================================================================
          SECTION 4: FUTURE DEVELOPMENT PLAN (4–5 POINT ROADMAP)
          Expanding multilingual courses, building an advanced LMS & Digital Library,
          teacher training, global institutional collaboration, and official accreditation.
          =================================================================== */}
      <section className="bg-white rounded-2xl border border-[#90CAF9]/60 p-6 sm:p-8 lg:p-10 shadow-soft space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#90CAF9]/40 pb-4">
          <div className="space-y-1">
            <div className="section-pill inline-flex items-center gap-1.5">
              <Rocket className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>অগ্রযাত্রার রোডম্যাপ</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1]">
              ভবিষ্যৎ উন্নয়ন পরিকল্পনা (Strategic Roadmap)
            </h2>
          </div>
          <span className="text-xs font-bold text-[#2196F3] bg-[#E3F2FD] border border-[#90CAF9]/60 px-3 py-1 rounded-full self-start sm:self-auto font-ubuntu-sans">
            ৫-ধাপের কৌশলগত রূপরেখা
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Quran Kanan-কে আন্তর্জাতিক মানসম্পন্ন স্বয়ংসম্পূর্ণ ইসলামিক শিক্ষাপ্রতিষ্ঠানে রূপান্তরের লক্ষ্যে পর্যায়ক্রমে বাস্তবায়িতব্য ৫টি প্রধান উদ্যোগ:
        </p>

        {/* 5-Point Milestone Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {futureRoadmap.map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div
                key={item.step}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between space-y-3 ${
                  idx === 0
                    ? "bg-gradient-to-br from-[#E3F2FD]/60 to-white border-[#2196F3] shadow-xs"
                    : "bg-white border-[#90CAF9]/50 hover:border-[#2196F3] shadow-2xs"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="w-7 h-7 rounded-full bg-[#0D47A1] text-white text-xs font-bold flex items-center justify-center font-bornomala shadow-xs">
                    {item.step}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#E3F2FD] text-[#2196F3] flex items-center justify-center">
                    <IconComp className="w-4 h-4" />
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-[#0D47A1] font-bornomala">
                    {item.titleBn}
                  </h4>
                  <span className="text-[10px] text-slate-400 font-ubuntu-sans block">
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

        {/* Closing Institutional Pledge Banner */}
        <div className="mt-6 rounded-xl bg-gradient-to-r from-[#0D47A1] via-[#1565C0] to-[#0D47A1] p-5 sm:p-6 text-white text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[#90CAF9] block">
              আমাদের অঙ্গীকার
            </span>
            <p className="text-xs sm:text-sm font-semibold max-w-2xl leading-relaxed">
              {identity.pledge.bn}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/courses"
              className="px-4 py-2 bg-white text-[#0D47A1] hover:bg-[#E3F2FD] font-bold text-xs rounded-lg transition shadow-xs flex items-center gap-1.5"
            >
              <span>কোর্সসমূহ দেখুন</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/contact"
              className="px-4 py-2 border border-white/60 text-white hover:bg-white/10 font-bold text-xs rounded-lg transition"
            >
              যোগাযোগ
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
