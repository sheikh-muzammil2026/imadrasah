"use client";

import Link from "next/link";
import {
  Sparkles,
  BookOpen,
  UserCheck,
  Heart,
  Video,
  Languages,
  MessageSquare,
  CheckCircle2,
  GraduationCap,
  ChevronRight,
  ShieldCheck,
  Clock,
  Award,
} from "lucide-react";

export default function TeachingMethodology() {
  // 1. Educational Philosophy Pillars
  const philosophyPillars = [
    {
      id: 1,
      titleBn: "অনুধাবন ও প্রায়োগিক বাস্তবায়ন",
      titleEn: "Understanding & Application",
      tagline: "অন্ধ মুখস্থের পরিবর্তে গভীর অনুধাবন",
      desc: "কুরআন ও সুন্নাহ কেবল মুখস্থ করার বিষয় নয়, বরং প্রতিটি আয়াত ও আহকামের সঠিক মর্ম অনুধাবন করে ব্যক্তিগত ও পারিবারিক জীবনে আমল করার মানসিকতা তৈরি করা হয়।",
      icon: Sparkles,
      highlight: "জ্ঞান ও আমলের সুষম সমন্বয়",
    },
    {
      id: 2,
      titleBn: "বয়স ও মেধানুযায়ী ব্যক্তিকেন্দ্রীক পাঠদান",
      titleEn: "Age & Pace-Tailored Learning",
      tagline: "প্রতিটি শিক্ষার্থীর স্বকীয় গতিতে শিক্ষা",
      desc: "শিশু, তরুণ কিংবা প্রাপ্তবয়স্ক—প্রতিটি শিক্ষার্থীর বয়স, পূর্ববর্তী যোগ্যতা ও মেধার স্তর বিবেচনা করে ব্যক্তিগত যত্ন ও নমনীয় সময়ে পাঠদান পরিচালনা করা হয়।",
      icon: UserCheck,
      highlight: "১-অন-১ ব্যক্তিগত পরিচর্যা",
    },
    {
      id: 3,
      titleBn: "সামগ্রিক চরিত্র গঠন—তাযকিয়াহ ও আদব",
      titleEn: "Tazkiyah & Character Building",
      tagline: "উত্তম আখলাক ও ইসলামী শিষ্টাচার",
      desc: "তিলাওয়াত ও মাসআলা শিক্ষার পাশাপাশি আত্মশুদ্ধি, তাকওয়া, বিনয়, শিক্ষক ও পিতামাতার প্রতি শ্রদ্ধা এবং উন্নত ইসলামী মূল্যবোধ গঠনে নিয়মিত তারবিয়াত প্রদান করা হয়।",
      icon: Heart,
      highlight: "নৈতিক ও আত্মিক উৎকর্ষ",
    },
  ];

  // 2. 4-Card Teaching Methodology Grid
  const methodologyCards = [
    {
      step: "০১",
      titleBn: "১-অন-১ ও গ্রুপ লাইভ ক্লাস + রেকর্ডেড লেকচার",
      titleEn: "Live Interactive & Recorded Sessions",
      desc: "আন্তর্জাতিক সনদপ্রাপ্ত শিক্ষকদের মাধ্যমে গুগল মিট ও জুম লাইভে ইন্টারঅ্যাক্টিভ পাঠদান। কোনো ক্লাস মিস হলে রয়েছে সংরক্ষিত রেকর্ডেড লেকচার ও রিভিশন সুবিধা।",
      icon: Video,
      points: [
        "৪৫ মিনিটের নিবিড় ১-অন-১ লাইভ সেশন",
        "নারী শিক্ষার্থীদের জন্য স্বতন্ত্র নারী শিক্ষিকা পরিচালিত ব্যাচ",
        "ড্যাশবোর্ডে সংরক্ষিত ক্লাস সারসংক্ষেপ ও অগ্রগতি নোট",
      ],
    },
    {
      step: "০২",
      titleBn: "সুনির্দিষ্ট সিলেবাস ও ত্রৈভাষিক উপাদান (EN/AR/BN)",
      titleEn: "Structured Syllabi & Trilingual Resources",
      desc: "আন্তর্জাতিক মানদণ্ডে তৈরি বয়স ও স্তরভিত্তিক সুশৃঙ্খল পাঠপরিকল্পনা। ইংরেজি, আরবি ও বাংলা তিনটি ভাষায় রঙিন নূরানী কায়দা, তাজবিদ শিট ও ডিজিটাল ওয়ার্কবুক।",
      icon: Languages,
      points: [
        "আন্তর্জাতিক কারিকুলাম ও সুনির্দিষ্ট লেসন প্ল্যান",
        "কালার-কোডেড তাজবিদ ও নূরানী কায়দা পিডিএফ",
        "ইংরেজি, আরবি ও বাংলা ভাষায় সহজবোধ্য ব্যাখ্যা",
      ],
    },
    {
      step: "০৩",
      titleBn: "উন্মুক্ত প্রশ্নোত্তর ও সক্রিয় আলোচনা",
      titleEn: "Interactive Q&A & Teacher Mentoring",
      desc: "ক্লাসে শিক্ষার্থীকে প্রশ্ন করার পূর্ণ স্বাধীনতা দেওয়া হয়। প্রতিটি জটিল শব্দ, মাখরাজ ও মাসআলার সংশয় শিক্ষক-শিক্ষার্থীর পারস্পরিক আলোচনায় দূর করা হয়।",
      icon: MessageSquare,
      points: [
        "ক্লাসের ভেতরেই তাৎক্ষণিক উচ্চারণ সংশোধন ও মাশক",
        "শিক্ষার্থীর জড়তা কাটাতে আন্তরিক ও সহযোগিতাপূর্ণ পরিবেশ",
        "অডিও ফিডব্যাকের মাধ্যমে প্রতিদিনের ভুল ত্রুটিহীন করা",
      ],
    },
    {
      step: "০৪",
      titleBn: "নিয়মিত হোমওয়ার্ক ও ধারাবাহিক অগ্রগতি মূল্যায়ন",
      titleEn: "Continuous Assessment & Certification",
      desc: "দৈনিক পাঠের অনুশীলন, হোমওয়ার্ক অডিও সাবমিশন এবং নিয়মিত অগ্রগতি পর্যবেক্ষণ। স্তর সমাপ্তিতে সমাপনী পরীক্ষা ও আন্তর্জাতিক ভেরিফাইড সনদপত্র প্রদান।",
      icon: CheckCircle2,
      points: [
        "নিয়মিত অডিও ও লিখিত হোমওয়ার্ক মূল্যায়ন",
        "অভিভাবকদের জন্য মাসিক অগ্রগতি লগবুক ও পারফরম্যান্স রিপোর্ট",
        "ভেরিফাইড ডিজিটাল সনদপত্র ও কোর্স গ্রেডশিট",
      ],
    },
  ];

  return (
    <section className="mt-14 sm:mt-16 space-y-12 sm:space-y-14 font-bornomala">
      {/* ===================================================================
          PART 1: EDUCATIONAL PHILOSOPHY (শিক্ষাদর্শ ও দর্শন)
          Understanding over rote memorization, personalized pace, and Tazkiyah/Adab
          =================================================================== */}
      <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-6 sm:p-8 lg:p-10 shadow-soft space-y-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2">
          <div className="section-pill inline-flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>আমাদের শিক্ষাদর্শ • Educational Philosophy</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D47A1] tracking-tight">
            কেবল মুখস্থ নয়; অনুধাবন, আমল ও উন্নত চরিত্র গঠন
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Quran Kanan বিশ্বাস করে, প্রকৃত শিক্ষা কেবল তথ্য ও অন্ধ মুখস্থের মধ্যে সীমাবদ্ধ নয়; বরং অর্জিত জ্ঞানের সঠিক অনুধাবন, বাস্তব জীবনে প্রয়োগ এবং সুন্দর চরিত্র গঠনের মধ্যেই শিক্ষার প্রকৃত সার্থকতা নিহিত।
          </p>
        </div>

        {/* 3 Pillars Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {philosophyPillars.map((pillar) => {
            const IconComp = pillar.icon;
            return (
              <div
                key={pillar.id}
                className="p-5 sm:p-6 rounded-xl bg-gradient-to-b from-[#E3F2FD]/30 to-white border border-[#90CAF9]/50 hover:border-[#2196F3] shadow-2xs hover:shadow-soft transition-all duration-200 flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center group-hover:bg-[#0D47A1] group-hover:text-white transition">
                      <IconComp className="w-5 h-5 text-[#2196F3] group-hover:text-white" />
                    </div>
                    <span className="text-[11px] font-bold text-[#2196F3] bg-[#E3F2FD] border border-[#90CAF9]/60 px-2.5 py-0.5 rounded-full font-ubuntu-sans">
                      Pillar 0{pillar.id}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-[#0D47A1] group-hover:text-[#2196F3] transition">
                      {pillar.titleBn}
                    </h3>
                    <span className="text-[10px] text-slate-400 font-ubuntu-sans block mt-0.5">
                      {pillar.titleEn}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#90CAF9]/30">
                  <span className="text-[11px] font-bold text-[#0D47A1] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2196F3]" />
                    <span>{pillar.highlight}</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ===================================================================
          PART 2: TEACHING METHODOLOGY (৪-স্তরের আধুনিক পাঠদান পদ্ধতি)
          Live 1-on-1 + recorded, structured multilingual syllabi, Q&A, and homework/assessments
          =================================================================== */}
      <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-6 sm:p-8 lg:p-10 shadow-soft space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#90CAF9]/40 pb-4">
          <div className="space-y-1">
            <div className="section-pill inline-flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>পাঠদান পদ্ধতি • Teaching Methodology</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1]">
              ৪টি সুশৃঙ্খল স্তরে পাঠদান ও মূল্যায়ন কাঠামো
            </h2>
          </div>
          <span className="text-xs font-bold text-[#2196F3] bg-[#E3F2FD] border border-[#90CAF9]/60 px-3 py-1 rounded-full self-start sm:self-auto font-ubuntu-sans">
            আধুনিক ডিজিটাল শিক্ষণপদ্ধতি
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Quran Kanan আধুনিক প্রযুক্তি ও কার্যকর শিক্ষণপদ্ধতির সমন্বয়ে একটি সহজ, সুশৃঙ্খল ও শিক্ষার্থীবান্ধব অনলাইন শিক্ষাব্যবস্থা পরিচালনা করে:
        </p>

        {/* 4-Card Methodology Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {methodologyCards.map((card) => {
            const IconComponent = card.icon;
            return (
              <div
                key={card.step}
                className="p-5 sm:p-6 rounded-xl bg-white border border-[#90CAF9]/60 hover:border-[#2196F3] shadow-soft hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-full bg-[#0D47A1] text-white text-xs font-bold flex items-center justify-center shadow-xs">
                      {card.step}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#E3F2FD] text-[#2196F3] flex items-center justify-center group-hover:bg-[#0D47A1] group-hover:text-white transition">
                      <IconComponent className="w-5 h-5 text-[#2196F3] group-hover:text-white" />
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-[#0D47A1]">
                      {card.titleBn}
                    </h3>
                    <span className="text-[10px] text-slate-400 font-ubuntu-sans block mt-0.5">
                      {card.titleEn}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {card.desc}
                  </p>

                  {/* Bullet points */}
                  <div className="space-y-1.5 pt-2 border-t border-[#90CAF9]/30">
                    {card.points.map((pt, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA & Guidance Box */}
        <div className="rounded-xl bg-[#E3F2FD]/50 border border-[#90CAF9]/60 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-xs font-bold text-[#0D47A1] block">
              ভর্তি আবেদন ও যাচাইকরণ
            </span>
            <p className="text-xs text-slate-600">
              কোর্সে ভর্তির পূর্বে শিক্ষার্থীর প্রাথমিক জ্ঞান ও পাঠের উপযুক্ত স্তর যাচাই করে ব্যাচ ও শিক্ষক নির্ধারণ করা হয়।
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/policies#admission"
              className="btn-outline text-xs px-3.5 py-2 font-bold"
            >
              ভর্তি নির্দেশিকা
            </Link>
            <Link
              href="/contact"
              className="btn-primary text-xs px-3.5 py-2 font-bold"
            >
              <span>পরামর্শ নিন</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
