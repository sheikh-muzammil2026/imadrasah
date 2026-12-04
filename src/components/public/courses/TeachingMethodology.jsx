"use client";

import Link from "next/link";
import {
  Sparkles,
  UserCheck,
  Heart,
  Video,
  Languages,
  MessageSquare,
  CheckCircle2,
  GraduationCap,
  ChevronRight,
  Award,
  ArrowUpRight,
} from "lucide-react";

export default function TeachingMethodology() {
  // 1. Educational Philosophy Pillars
  const philosophyPillars = [
    {
      id: "০১",
      titleBn: "অনুধাবন ও প্রায়োগিক বাস্তবায়ন",
      titleEn: "Understanding & Application",
      tagline: "অন্ধ মুখস্থের পরিবর্তে গভীর অনুধাবন",
      desc: "কুরআন ও সুন্নাহ কেবল মুখস্থ করার বিষয় নয়, বরং প্রতিটি আয়াত ও আহকামের সঠিক মর্ম অনুধাবন করে ব্যক্তিগত ও পারিবারিক জীবনে আমল করার মানসিকতা তৈরি করা হয়।",
      icon: Sparkles,
      highlight: "জ্ঞান ও আমলের সুষম সমন্বয়",
      isSpotlight: true,
    },
    {
      id: "০২",
      titleBn: "বয়স ও মেধানুযায়ী ব্যক্তিকেন্দ্রীক পাঠদান",
      titleEn: "Age & Pace-Tailored Learning",
      tagline: "প্রতিটি শিক্ষার্থীর স্বকীয় গতিতে শিক্ষা",
      desc: "শিশু, তরুণ কিংবা প্রাপ্তবয়স্ক—প্রতিটি শিক্ষার্থীর বয়স, পূর্ববর্তী যোগ্যতা ও মেধার স্তর বিবেচনা করে ব্যক্তিগত যত্ন ও নমনীয় সময়ে পাঠদান পরিচালনা করা হয়।",
      icon: UserCheck,
      highlight: "১-টু-১ ব্যক্তিগত পরিচর্যা",
    },
    {
      id: "০৩",
      titleBn: "সামগ্রিক চরিত্র গঠন—তাযকিয়াহ ও আদব",
      titleEn: "Tazkiyah & Character Building",
      tagline: "উত্তম আখলাক ও ইসলামী শিষ্টাচার",
      desc: "তিলাওয়াত ও মাসআলা শিক্ষার পাশাপাশি আত্মশুদ্ধি, তাকওয়া, বিনয়, শিক্ষক ও পিতামাতার প্রতি শ্রদ্ধা এবং উন্নত ইসলামী মূল্যবোধ গঠনে নিয়মিত তারবিয়াত প্রদান করা হয়।",
      icon: Heart,
      highlight: "নৈতিক ও আত্মিক উৎকর্ষ",
      isTinted: true,
    },
  ];

  // 2. 4-Card Teaching Methodology Grid
  const methodologyCards = [
    {
      step: "০১",
      titleBn: "১-টু-১ ও গ্রুপ লাইভ ক্লাস + রেকর্ডেড লেকচার",
      titleEn: "Live Interactive & Recorded Sessions",
      desc: "আন্তর্জাতিক সনদপ্রাপ্ত শিক্ষকদের মাধ্যমে গুগল মিট ও জুম লাইভে ইন্টারঅ্যাক্টিভ পাঠদান। কোনো ক্লাস মিস হলে রয়েছে সংরক্ষিত রেকর্ডেড লেকচার ও রিভিশন সুবিধা।",
      icon: Video,
      points: [
        "৪৫ মিনিটের নিবিড় ১-টু-১ লাইভ সেশন",
        "নারী শিক্ষার্থীদের জন্য স্বতন্ত্র নারী শিক্ষিকা পরিচালিত ব্যাচ",
        "ড্যাশবোর্ডে সংরক্ষিত ক্লাস সারসংক্ষেপ ও অগ্রগতি নোট",
      ],
      variant: "navy",
    },
    {
      step: "০২",
      titleBn: "সুনির্দিষ্ট সিলেবাস ও ত্রৈভাষিক উপাদান (EN/AR/BN)",
      titleEn: "Structured Syllabi & Trilingual Resources",
      desc: "আন্তর্জাতিক মানদণ্ডে তৈরি বয়স ও স্তরভিত্তিক সুশৃঙ্খল পাঠপরিকল্পনা। ইংরেজি, আরবি ও বাংলা তিনটি ভাষায় রঙিন নূরানী কায়দা, তাজবিদ শিট ও ডিজিটাল ওয়ার্কবুক।",
      icon: Languages,
      points: [
        "আন্তর্জাতিক কারিকুলাম ও সুনির্দিষ্ট লেসন প্ল্যান",
        "কালার-কোডেড তাজবিদ ও নূরানী কায়দা পিডিএফ",
        "ইংরেজি, আরবি ও বাংলা ভাষায় সহজবোধ্য ব্যাখ্যা",
      ],
      variant: "white",
    },
    {
      step: "০৩",
      titleBn: "উন্মুক্ত প্রশ্নোত্তর ও সক্রিয় আলোচনা",
      titleEn: "Interactive Q&A & Teacher Mentoring",
      desc: "ক্লাসে শিক্ষার্থীকে প্রশ্ন করার পূর্ণ স্বাধীনতা দেওয়া হয়। প্রতিটি জটিল শব্দ, মাখরাজ ও মাসআলার সংশয় শিক্ষক-শিক্ষার্থীর পারস্পরিক আলোচনায় দূর করা হয়।",
      icon: MessageSquare,
      points: [
        "ক্লাসের ভেতরেই তাৎক্ষণিক উচ্চারণ সংশোধন ও মাশক",
        "শিক্ষার্থীর জড়তা কাটাতে আন্তরিক ও সহযোগিতাপূর্ণ পরিবেশ",
        "অডিও ফিডব্যাকের মাধ্যমে প্রতিদিনের ভুল ত্রুটিহীন করা",
      ],
      variant: "tinted",
    },
    {
      step: "০৪",
      titleBn: "নিয়মিত হোমওয়ার্ক ও ধারাবাহিক অগ্রগতি মূল্যায়ন",
      titleEn: "Continuous Assessment & Certification",
      desc: "দৈনিক পাঠের অনুশীলন, হোমওয়ার্ক অডিও সাবমিশন এবং নিয়মিত অগ্রগতি পর্যবেক্ষণ। স্তর সমাপ্তিতে সমাপনী পরীক্ষা ও আন্তর্জাতিক ভেরিফাইড সনদপত্র প্রদান।",
      icon: CheckCircle2,
      points: [
        "নিয়মিত অডিও ও লিখিত হোমওয়ার্ক মূল্যায়ন",
        "অভিভাবকদের জন্য মাসিক অগ্রগতি লগবুক ও পারফরম্যান্স রিপোর্ট",
        "ভেরিফাইড ডিজিটাল সনদপত্র ও কোর্স গ্রেডশিট",
      ],
      variant: "white",
    },
  ];

  const spotlightPillar = philosophyPillars.find((p) => p.isSpotlight);
  const secondaryPillars = philosophyPillars.filter((p) => !p.isSpotlight);

  return (
    <section className="relative overflow-hidden py-16 sm:py-20 bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/50 border-t border-[#90CAF9]/40 font-bornomala">
      {/* Subtle Ambient Background Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-12 h-80 w-80 rounded-full bg-[#2196F3]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 -left-20 h-72 w-72 rounded-full bg-[#0D47A1]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20">
        {/* ===================================================================
            PART 1: EDUCATIONAL PHILOSOPHY (শিক্ষাদর্শ ও দর্শন)
            Asymmetric 12-Column Bento Grid
            =================================================================== */}
        <div className="space-y-8">
          {/* Editorial Split Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1] shadow-2xs">
                <GraduationCap className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>আমাদের শিক্ষাদর্শ • Educational Philosophy</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] tracking-tight leading-tight">
                কেবল মুখস্থ নয়;{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                  অনুধাবন, আমল ও চরিত্র গঠন
                </span>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 max-w-md lg:text-right leading-relaxed">
              প্রকৃত শিক্ষা কেবল তথ্য মুখস্থের মধ্যে সীমাবদ্ধ নয়; বরং অর্জিত
              জ্ঞানের সঠিক অনুধাবন, বাস্তব জীবনে প্রয়োগ ও সুন্দর চরিত্র গঠনেই
              এর সার্থকতা।
            </p>
          </div>

          {/* 12-Column Asymmetric Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Dark Navy Spotlight Pillar (5 Columns) */}
            {spotlightPillar && (
              <div className="lg:col-span-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-7 sm:p-8 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-[#2196F3]/35 blur-2xl"
                />

                <div className="relative space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center">
                      <spotlightPillar.icon className="w-6 h-6 text-[#90CAF9]" />
                    </div>
                    <span className="rounded-lg bg-white/15 px-3 py-1 text-xs font-extrabold text-[#90CAF9]">
                      স্তম্ভ {spotlightPillar.id}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] font-medium text-[#90CAF9] font-ubuntu-sans block">
                      {spotlightPillar.titleEn}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug mt-1">
                      {spotlightPillar.titleBn}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                    {spotlightPillar.desc}
                  </p>
                </div>

                {/* Docked Footer */}
                <div className="relative mt-8 pt-4 border-t border-white/15 flex items-center justify-between text-xs font-bold text-[#90CAF9]">
                  <span>{spotlightPillar.highlight}</span>
                  <span>{spotlightPillar.tagline}</span>
                </div>
              </div>
            )}

            {/* Right 2 Pillars (7 Columns) */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {secondaryPillars.map((pillar) => {
                const IconComp = pillar.icon;
                return (
                  <div
                    key={pillar.id}
                    className={`group rounded-3xl overflow-hidden border transition-all duration-200 hover:border-[#2196F3] hover:-translate-y-1 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex flex-col justify-between ${pillar.isTinted
                        ? "bg-[#F4F9FF] border-[#90CAF9]/80"
                        : "bg-white border-[#90CAF9]/70"
                      }`}
                  >
                    <div className="p-6 sm:p-7 space-y-4">
                      <div className="flex items-center justify-between">
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-colors ${pillar.isTinted
                              ? "bg-white border border-[#90CAF9]/70 text-[#0D47A1] group-hover:bg-[#0D47A1] group-hover:text-white"
                              : "bg-[#E3F2FD] text-[#0D47A1] group-hover:bg-[#0D47A1] group-hover:text-white"
                            }`}
                        >
                          <IconComp className="w-5 h-5 text-[#2196F3] group-hover:text-white transition-colors" />
                        </div>
                        <span className="rounded-lg bg-white border border-[#90CAF9]/60 px-2.5 py-1 text-xs font-extrabold text-[#2196F3]">
                          স্তম্ভ {pillar.id}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] font-medium text-slate-400 font-ubuntu-sans block">
                          {pillar.titleEn}
                        </span>
                        <h3 className="text-lg font-extrabold text-[#0D47A1] leading-snug mt-0.5 group-hover:text-[#2196F3] transition-colors">
                          {pillar.titleBn}
                        </h3>
                      </div>

                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>

                    {/* Docked Footer */}
                    <div
                      className={`px-6 sm:px-7 py-3.5 border-t border-[#90CAF9]/40 flex items-center gap-2 text-xs font-bold text-[#0D47A1] ${pillar.isTinted ? "bg-white" : "bg-[#F4F9FF]/80"
                        }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-[#2196F3]" />
                      <span>{pillar.highlight}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ===================================================================
            PART 2: TEACHING METHODOLOGY (৪-স্তরের আধুনিক পাঠদান পদ্ধতি)
            Asymmetric 12-Column Bento Grid
            =================================================================== */}
        <div className="space-y-8">
          {/* Editorial Split Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1] shadow-2xs">
                <Award className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>পাঠদান পদ্ধতি • Teaching Methodology</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] tracking-tight leading-tight">
                ৪টি সুশৃঙ্খল স্তরে{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                  পাঠদান ও মূল্যায়ন কাঠামো
                </span>
              </h2>
            </div>

            <div className="space-y-2 max-w-md lg:text-right">
              <span className="inline-block text-xs font-bold text-[#0D47A1] bg-[#E3F2FD] border border-[#90CAF9]/70 px-3 py-1 rounded-full">
                আধুনিক ডিজিটাল শিক্ষণপদ্ধতি
              </span>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                আধুনিক প্রযুক্তি ও কার্যকর শিক্ষণপদ্ধতির সমন্বয়ে একটি সহজ,
                সুশৃঙ্খল ও শিক্ষার্থীবান্ধব অনলাইন শিক্ষাব্যবস্থা।
              </p>
            </div>
          </div>

          {/* Asymmetric 12-Column Bento Grid (7 + 5 on Row 1, 5 + 7 on Row 2) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {methodologyCards.map((card, idx) => {
              const IconComponent = card.icon;
              const colSpan =
                idx === 0
                  ? "lg:col-span-7"
                  : idx === 1
                    ? "lg:col-span-5"
                    : idx === 2
                      ? "lg:col-span-5"
                      : "lg:col-span-7";

              // Spotlight Dark Navy Card for Step 01
              if (card.variant === "navy") {
                return (
                  <article
                    key={card.step}
                    className={`${colSpan} relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-6 sm:p-8 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1`}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-[#2196F3]/35 blur-2xl"
                    />

                    <div className="relative space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 rounded-xl bg-white/15 backdrop-blur-xs text-xs font-extrabold text-[#90CAF9]">
                          ধাপ {card.step}
                        </span>
                        <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
                          <IconComponent className="w-5 h-5 text-[#90CAF9]" />
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] font-medium text-[#90CAF9] font-ubuntu-sans block">
                          {card.titleEn}
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug mt-0.5">
                          {card.titleBn}
                        </h3>
                      </div>

                      <p className="text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                        {card.desc}
                      </p>
                    </div>

                    {/* Docked Checklist */}
                    <div className="relative mt-6 pt-4 border-t border-white/15 space-y-2">
                      {card.points.map((pt, pIdx) => (
                        <div
                          key={pIdx}
                          className="flex items-start gap-2 text-xs text-white/95"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#90CAF9] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </div>
                      ))}
                    </div>
                  </article>
                );
              }

              // Crisp White & Tinted #F4F9FF Cards
              const isTinted = card.variant === "tinted";
              return (
                <article
                  key={card.step}
                  className={`${colSpan} group rounded-3xl overflow-hidden border transition-all duration-200 hover:border-[#2196F3] hover:-translate-y-1 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex flex-col justify-between ${isTinted
                      ? "bg-[#F4F9FF] border-[#90CAF9]/80"
                      : "bg-white border-[#90CAF9]/70"
                    }`}
                >
                  <div className="p-6 sm:p-8 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-xl bg-[#0D47A1] text-white text-xs font-extrabold shadow-2xs">
                        ধাপ {card.step}
                      </span>
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-colors ${isTinted
                            ? "bg-white border border-[#90CAF9]/70 text-[#2196F3] group-hover:bg-[#0D47A1] group-hover:text-white"
                            : "bg-[#E3F2FD] text-[#2196F3] group-hover:bg-[#0D47A1] group-hover:text-white"
                          }`}
                      >
                        <IconComponent className="w-5 h-5" />
                      </div>
                    </div>

                    <div>
                      <span className="text-[11px] font-medium text-slate-400 font-ubuntu-sans block">
                        {card.titleEn}
                      </span>
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#0D47A1] leading-snug mt-0.5 group-hover:text-[#2196F3] transition-colors">
                        {card.titleBn}
                      </h3>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>

                  {/* Docked Checklist Footer */}
                  <div
                    className={`px-6 sm:px-8 py-4 border-t border-[#90CAF9]/40 space-y-2 ${isTinted ? "bg-white" : "bg-[#F4F9FF]/80"
                      }`}
                  >
                    {card.points.map((pt, pIdx) => (
                      <div
                        key={pIdx}
                        className="flex items-start gap-2 text-xs text-slate-700 font-medium"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Bottom Architectural CTA & Guidance Banner */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] p-6 sm:p-8 text-white shadow-[0_18px_40px_-15px_rgba(13,71,161,0.3)] flex flex-col lg:flex-row items-center justify-between gap-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
            />
            <div className="relative space-y-1.5 text-center lg:text-left">
              <span className="text-xs font-bold text-[#90CAF9] block">
                ভর্তি আবেদন ও যাচাইকরণ
              </span>
              <p className="text-xs sm:text-sm text-[#E3F2FD]/95 max-w-2xl leading-relaxed">
                কোর্সে ভর্তির পূর্বে শিক্ষার্থীর প্রাথমিক জ্ঞান ও পাঠের উপযুক্ত
                স্তর যাচাই করে ব্যাচ ও শিক্ষক নির্ধারণ করা হয়।
              </p>
            </div>
            <div className="relative flex flex-wrap items-center justify-center gap-3 shrink-0">
              <Link
                href="/policies#admission"
                className="px-5 py-3 rounded-xl border border-white/35 bg-white/10 backdrop-blur-xs text-white hover:bg-white/20 text-xs sm:text-sm font-bold transition"
              >
                ভর্তি নির্দেশিকা
              </Link>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-[#E3F2FD] text-[#0D47A1] px-5 py-3 text-xs sm:text-sm font-extrabold shadow-md transition"
              >
                <span>পরামর্শ নিন</span>
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}