"use client";

import Link from "next/link";
import {
  Languages,
  Video,
  UserCheck,
  GraduationCap,
  ChevronRight,
  ArrowRight,
  Globe2,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

export default function InstitutionalTeaser() {
  const { identity } = siteConfig;

  const institutionalStrengths = [
    {
      id: "lang",
      number: "০১",
      titleBn: "৩টি আন্তর্জাতিক ভাষা",
      titleEn: "English • العربية • বাংলা",
      desc: "ইংরেজি, আরবি ও বাংলা—এই তিনটি আন্তর্জাতিক মাধ্যমে শিশু, তরুণ ও বয়স্ক শিক্ষার্থীদের জন্য বয়স ও যোগ্যতানুযায়ী সহজবোধ্য পাঠদান।",
      icon: Languages,
      badge: "বহুভাষিক মাধ্যম",
      tag: "গ্লোবাল কমিউনিকেশন",
    },
    {
      id: "one-on-one",
      number: "০২",
      titleBn: "সরাসরি ১-অন-১ লাইভ ক্লাস",
      titleEn: "Personalized 1-on-1 Sessions",
      desc: "৪৫ মিনিটের সরাসরি ইন্টারঅ্যাক্টিভ লাইভ সেশন। কোনো কৃত্রিম রেকর্ডিং নয়; শিক্ষকের সাথে সরাসরি মাশক ও প্রতিদিনের ভুল তাৎক্ষণিক সংশোধন।",
      icon: Video,
      badge: "ব্যক্তিগত যত্ন",
      tag: "লাইভ মাশক ও সংশোধন",
    },
    {
      id: "female-faculty",
      number: "০৩",
      titleBn: "নারী শিক্ষার্থীদের জন্য স্বতন্ত্র নারী শিক্ষক",
      titleEn: "Dedicated Female Instructors",
      desc: "সম্পূর্ণ শারঈ পর্দা ও আন্তরিক পরিবেশ নিশ্চিত করে আন্তর্জাতিক সনদপ্রাপ্ত অভিজ্ঞ নারী শিক্ষিকাদের মাধ্যমে স্বতন্ত্র ১-অন-১ ও দলীয় ব্যাচ।",
      icon: UserCheck,
      badge: "স্বতন্ত্র মহিলা ব্যাচ",
      tag: "১০০% পর্দা ও নিরাপত্তা",
      isSpecial: true,
    },
    {
      id: "programs",
      number: "০৪",
      titleBn: "শিশুদের হিফজ ও বয়স্কদের মাসআলা কোর্স",
      titleEn: "Kids' Hifz & Adult Essentials",
      desc: "ছোট্ট সোনামণিদের বুনিয়াদি শিক্ষা ও আন্তর্জাতিক হিফজুল কুরআন এবং প্রাপ্তবয়স্ক নারী-পুরুষদের জন্য শুদ্ধ তিলাওয়াত ও প্রাত্যহিক আহকাম।",
      icon: GraduationCap,
      badge: "সকল বয়সীদের জন্য",
      tag: "ধাপে ধাপে কারিকুলাম",
    },
  ];

  const featuredStrength = institutionalStrengths.find((item) => item.isSpecial);
  const standardStrengths = institutionalStrengths.filter((item) => !item.isSpecial);

  return (
    <section className="relative overflow-hidden py-16 sm:py-24 bg-gradient-to-b from-[#F4F8FD] via-white to-[#E3F2FD]/50 border-t border-[#90CAF9]/40 font-bornomala">
      {/* Subtle Ambient Accent Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 -left-24 h-80 w-80 rounded-full bg-[#2196F3]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 -right-24 h-80 w-80 rounded-full bg-[#0D47A1]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Editorial Asymmetric Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E3F2FD] border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1]">
              <Globe2 className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>কেন আমাদের একাডেমি অনন্য</span>
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-[40px] font-extrabold text-[#0D47A1] tracking-tight leading-[1.2]">
              আমাদের প্রাতিষ্ঠানিক{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                স্বকীয়তা ও শক্তি
              </span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md lg:text-right">
            পবিত্র কুরআন ও সুন্নাহর বিশুদ্ধ জ্ঞানের সাথে আধুনিক প্রযুক্তির
            মেলবন্ধনে বিশ্বজুড়ে ঘরে বসেই আদর্শ দ্বীনি শিক্ষার পূর্ণাঙ্গ ব্যবস্থা।
          </p>
        </div>

        {/* Asymmetric 12-Column Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT SPOTLIGHT CARD: Dedicated Female Faculty (5 Columns) */}
          {featuredStrength && (
            <div className="lg:col-span-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-7 sm:p-8 shadow-[0_20px_50px_-15px_rgba(13,71,161,0.28)] flex flex-col justify-between">
              {/* Geometric Lattice Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-[#2196F3]/30 blur-2xl"
              />

              <div className="relative space-y-6">
                {/* Top Row: Icon + Special Badge */}
                <div className="flex items-center justify-between gap-3">
                  <div className="w-13 h-13 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-inner">
                    <featuredStrength.icon className="w-6 h-6 text-[#90CAF9]" />
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2196F3] px-3.5 py-1 text-[11px] font-bold text-white shadow-sm">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{featuredStrength.badge}</span>
                  </span>
                </div>

                {/* Number & Title */}
                <div className="space-y-2">
                  <span className="text-xs font-bold tracking-widest text-[#90CAF9] uppercase font-ubuntu-sans block">
                    PILLAR {featuredStrength.number} • {featuredStrength.titleEn}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold leading-snug text-white">
                    {featuredStrength.titleBn}
                  </h3>
                </div>

                {/* Description */}
                <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                  {featuredStrength.desc}
                </p>

                {/* Key Highlights Box */}
                <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    <CheckCircle2 className="w-4 h-4 text-[#90CAF9] shrink-0" />
                    <span>শতভাগ শারঈ পর্দা ও নিরাপদ অনলাইন পরিবেশ</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    <CheckCircle2 className="w-4 h-4 text-[#90CAF9] shrink-0" />
                    <span>মা ও বোনদের জন্য সুবিধাজনক ফ্লেক্সিবল সময়সূচি</span>
                  </div>
                </div>
              </div>

              {/* Bottom Footer */}
              <div className="relative mt-8 pt-4 border-t border-white/15 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#90CAF9]">
                  <Sparkles className="w-4 h-4" />
                  <span>{featuredStrength.tag}</span>
                </span>
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-1 font-bold text-white hover:text-[#90CAF9] transition-colors"
                >
                  <span>ব্যাচ দেখুন</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}

          {/* RIGHT 3 PILLARS STACK / BENTO GRID (7 Columns) */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-5">
            {standardStrengths.map((item, idx) => {
              const IconComp = item.icon;
              const isWide = idx === 2; // Third card spans full width of right column for balanced Bento geometry

              return (
                <div
                  key={item.id}
                  className={`${isWide ? "md:col-span-2" : ""
                    } group relative rounded-3xl bg-white border border-[#90CAF9]/70 p-6 sm:p-7 shadow-[0_14px_35px_-15px_rgba(13,71,161,0.1)] transition-all duration-300 hover:border-[#2196F3] hover:shadow-[0_20px_40px_-15px_rgba(33,150,243,0.2)] hover:-translate-y-1 flex flex-col justify-between`}
                >
                  {/* Subtle Watermark Index */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute top-5 right-6 text-4xl font-extrabold text-[#E3F2FD] group-hover:text-[#90CAF9]/40 transition-colors"
                  >
                    {item.number}
                  </span>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center transition-colors duration-300 group-hover:bg-[#0D47A1] group-hover:text-white">
                        <IconComp className="w-5 h-5 text-[#2196F3] group-hover:text-white transition-colors" />
                      </div>
                      <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#F4F8FD] text-[#0D47A1] border border-[#90CAF9]/60">
                        {item.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-extrabold text-[#0D47A1] leading-snug group-hover:text-[#2196F3] transition-colors">
                        {item.titleBn}
                      </h3>
                      <span className="text-[11px] font-medium text-slate-400 font-ubuntu-sans block mt-0.5">
                        {item.titleEn}
                      </span>
                    </div>

                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-[#0D47A1]">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>প্রামাণ্য ইসলামিক মানদণ্ড</span>
                    </span>
                    <span className="text-slate-400 font-medium group-hover:text-[#2196F3] transition-colors">
                      {item.tag}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Architectural Dark-Blue Bottom CTA Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#1565C0] p-7 sm:p-9 lg:p-10 text-white shadow-[0_20px_50px_-15px_rgba(13,71,161,0.3)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-[#2196F3]/30 blur-3xl"
          />

          <div className="relative flex flex-col lg:flex-row items-center justify-between gap-7">
            <div className="space-y-2 text-center lg:text-left max-w-2xl">
              <span className="inline-block text-xs font-bold text-[#90CAF9] uppercase tracking-widest font-ubuntu-sans">
                {identity.name.en}
              </span>
              <h3 className="text-xl sm:text-2xl lg:text-[28px] font-extrabold text-white leading-snug">
                সহীহ কুরআন ও দ্বীনি শিক্ষার যাত্রা শুরু করুন আজই
              </h3>
              <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                আমাদের পূর্ণাঙ্গ প্রাতিষ্ঠানিক পরিচিতি, লক্ষ্য ও শিক্ষাদান পদ্ধতি
                সম্পর্কে বিস্তারিত জেনে পছন্দের কোর্সে ভর্তি আবেদন করুন।
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3.5 shrink-0">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 backdrop-blur-md px-5 py-3 text-xs sm:text-sm font-bold text-white transition-all duration-200 hover:bg-white/20 hover:border-white/50"
              >
                <span>পরিচিতি ও ভিশন</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/courses"
                className="group inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-xs sm:text-sm font-extrabold text-[#0D47A1] shadow-lg shadow-black/20 transition-all duration-200 hover:bg-[#E3F2FD] hover:-translate-y-0.5"
              >
                <span>চলমান কোর্স ও পাঠদান পদ্ধতি</span>
                <ChevronRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}