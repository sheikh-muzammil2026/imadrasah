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
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

export default function InstitutionalTeaser() {
  const { identity } = siteConfig;

  // 4 Core Institutional Strengths
  const institutionalStrengths = [
    {
      id: "lang",
      titleBn: "৩টি আন্তর্জাতিক ভাষা",
      titleEn: "English • العربية • বাংলা",
      desc: "ইংরেজি, আরবি ও বাংলা—এই তিনটি আন্তর্জাতিক মাধ্যমে শিশু, তরুণ ও বয়স্ক শিক্ষার্থীদের জন্য বয়স ও যোগ্যতানুযায়ী সহজবোধ্য পাঠদান।",
      icon: Languages,
      badge: "বহুভাষিক মাধ্যম",
    },
    {
      id: "one-on-one",
      titleBn: "সরাসরি ১-অন-১ লাইভ ক্লাস",
      titleEn: "Personalized 1-on-1 Sessions",
      desc: "৪৫ মিনিটের সরাসরি ইন্টারঅ্যাক্টিভ লাইভ সেশন। কোনো কৃত্রিম রেকর্ডিং নয়; শিক্ষকের সাথে সরাসরি মাশক ও প্রতিদিনের ভুল তাৎক্ষণিক সংশোধন।",
      icon: Video,
      badge: "ব্যক্তিগত যত্ন",
    },
    {
      id: "female-faculty",
      titleBn: "নারী শিক্ষার্থীদের জন্য স্বতন্ত্র নারী শিক্ষক",
      titleEn: "Dedicated Female Instructors",
      desc: "সম্পূর্ণ শারঈ পর্দা ও আন্তরিক পরিবেশ নিশ্চিত করে আন্তর্জাতিক সনদপ্রাপ্ত অভিজ্ঞ নারী শিক্ষিকাদের মাধ্যমে স্বতন্ত্র ১-অন-১ ও দলীয় ব্যাচ।",
      icon: UserCheck,
      badge: "স্বতন্ত্র মহিলা ব্যাচ",
      isSpecial: true,
    },
    {
      id: "programs",
      titleBn: "শিশুদের হিফজ ও বয়স্কদের মাসআলা কোর্স",
      titleEn: "Kids' Hifz & Adult Essentials",
      desc: "ছোট্ট সোনামণিদের বুনিয়াদি শিক্ষা ও আন্তর্জাতিক হিফজুল কুরআন এবং প্রাপ্তবয়স্ক নারী-পুরুষদের জন্য শুদ্ধ তিলাওয়াত ও প্রাত্যহিক আহকাম।",
      icon: GraduationCap,
      badge: "সকল বয়সীদের জন্য",
    },
  ];

  return (
    <section className="py-14 sm:py-16 bg-[#E3F2FD] border-t border-[#90CAF9]/40 font-bornomala">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <div className="section-pill inline-flex items-center gap-1.5">
            <Globe2 className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>আমাদের প্রাতিষ্ঠানিক স্বকীয়তা ও শক্তি</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] tracking-tight">
            কেন কুরআন কানন আন্তর্জাতিক ইসলামিক ইনস্টিটিউট?
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl mx-auto">
            পবিত্র কুরআন ও সুন্নাহর বিশুদ্ধ জ্ঞানের সাথে আধুনিক প্রযুক্তির মেলবন্ধনে বিশ্বজুড়ে ঘরে বসেই আদর্শ দ্বীনি শিক্ষার পূর্ণাঙ্গ ব্যবস্থা।
          </p>
        </div>

        {/* 4 Core Strengths Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {institutionalStrengths.map((item) => {
            const IconComp = item.icon;
            return (
              <div
                key={item.id}
                className={`rounded-2xl p-5 sm:p-6 transition-all duration-200 flex flex-col justify-between space-y-4 group ${
                  item.isSpecial
                    ? "bg-white border-2 border-[#2196F3] shadow-md hover:-translate-y-1"
                    : "bg-white border border-[#90CAF9]/60 hover:border-[#2196F3] shadow-soft hover:-translate-y-1"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center transition ${
                        item.isSpecial
                          ? "bg-[#0D47A1] text-white"
                          : "bg-[#E3F2FD] text-[#0D47A1] group-hover:bg-[#0D47A1] group-hover:text-white"
                      }`}
                    >
                      <IconComp
                        className={`w-5 h-5 ${
                          item.isSpecial ? "text-white" : "text-[#2196F3] group-hover:text-white"
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.isSpecial
                          ? "bg-[#2196F3] text-white shadow-2xs"
                          : "bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9]/60"
                      }`}
                    >
                      {item.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-[#0D47A1] leading-snug group-hover:text-[#2196F3] transition">
                      {item.titleBn}
                    </h3>
                    <span className="text-[10px] text-slate-400 font-ubuntu-sans block mt-0.5">
                      {item.titleEn}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#90CAF9]/30 flex items-center gap-1.5 text-[11px] font-bold text-[#0D47A1]">
                  <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
                  <span>প্রামাণ্য ইসলামিক মানদণ্ড</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* High-Impact Bottom CTA Banner with Dual Navigation Links */}
        <div className="rounded-2xl bg-gradient-to-r from-white via-[#E3F2FD]/80 to-white border border-[#90CAF9]/70 p-6 sm:p-7 shadow-soft flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <span className="text-xs font-bold text-[#2196F3] uppercase tracking-wider block">
              {identity.name.en}
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-[#0D47A1]">
              সহীহ কুরআন ও দ্বীনি শিক্ষার যাত্রা শুরু করুন আজই
            </h3>
            <p className="text-xs text-slate-600 max-w-xl">
              আমাদের পূর্ণাঙ্গ প্রাতিষ্ঠানিক পরিচিতি, লক্ষ্য ও শিক্ষাদান পদ্ধতি সম্পর্কে বিস্তারিত জেনে পছন্দের কোর্সে ভর্তি আবেদন করুন।
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/about"
              className="btn-outline text-xs px-4 py-2.5 flex items-center gap-1.5"
            >
              <span>পরিচিতি ও ভিশন</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/courses"
              className="btn-accent text-xs px-5 py-2.5 flex items-center gap-1.5 shadow-sm"
            >
              <span>চলমান কোর্স ও পাঠদান পদ্ধতি</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
