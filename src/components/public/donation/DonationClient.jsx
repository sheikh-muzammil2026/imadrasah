"use client";

import { useState } from "react";
import Link from "next/link";
import {
  HeartHandshake,
  BookOpen,
  Landmark,
  Activity,
  Sun,
  Globe2,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  HelpCircle,
  PhoneCall,
  Mail,
  MessageCircle,
  ArrowRight,
  Sparkles,
  ChevronRight,
  Award,
  CreditCard,
  Building,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";

// 6 Core Islamic Charity Categories
const DONATION_CATEGORIES = [
  {
    id: "orphan-needy",
    title: "এতিম ও অসহায় শিক্ষার্থী তহবিল",
    titleEn: "Orphan & Needy Students Fund",
    icon: HeartHandshake,
    badge: "সর্বোচ্চ অগ্রাধিকার",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
    description:
      "চরম অসচ্ছল, পিতৃহীন ও সুবিধাবঞ্চিত মেধাবী শিক্ষার্থীদের সম্পূর্ণ বিনামূল্যে কুরআন শিক্ষা, বাসস্থান, খাবার, পোশাক ও চিকিৎসা সামগ্রীর স্থায়ী ব্যবস্থা।",
    impact: "৳১,৫০০ প্রদান করলে একজন এতিম শিক্ষার্থীর ১ মাসের সম্পূর্ণ শিক্ষা ও ভরণপোষণ নিশ্চিত হয়।",
    suggestedAmounts: [500, 1500, 3000, 5000],
    referenceCode: "এতিম-তহবিল",
  },
  {
    id: "quran-distribution",
    title: "কুরআন ও কিতাব বিতরণ তহবিল",
    titleEn: "Quran & Islamic Books Distribution",
    icon: BookOpen,
    badge: "সাদাকাহ জারিয়া",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    description:
      "দেশ-বিদেশের প্রত্যন্ত অঞ্চলের মক্তব, হিফজখানা ও নতুন শিক্ষার্থীদের মাঝে বিনামূল্যে বিশুদ্ধ নূরানী কুরআন মাজীদ, সহজ তাজবীদ কায়দা ও মৌলিক দ্বীনি বই বিতরণ।",
    impact: "৳৩৫০ অনুদানে একটি সম্পূর্ণ কুরআন মাজীদ ও তাজবীদ কায়দা উপহার পৌঁছে দেওয়া হয়।",
    suggestedAmounts: [350, 700, 1400, 3500],
    referenceCode: "কুরআন-বিতরণ",
  },
  {
    id: "madrasah-infra",
    title: "মসজিদ ও মাদরাসা উন্নয়ন তহবিল",
    titleEn: "Mosque & Madrasah Development",
    icon: Landmark,
    badge: "আজীবন সওয়াব",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-200",
    description:
      "স্থায়ী অবকাঠামো সংস্কার, আধুনিক ডিজিটাল স্মার্ট ক্লাসরুম, হাই-স্পিড ব্রডকাস্টিং স্টুডিও এবং অডিও-ভিডিও শিক্ষা উপকরণের স্থায়ী সম্প্রসারণ ও উন্নয়ন।",
    impact: "আপনার অনুদানে গড়ে উঠবে আন্তর্জাতিক মানের অত্যাধুনিক ইসলামিক ডিজিটাল শিক্ষা অবকাঠামো।",
    suggestedAmounts: [1000, 2500, 5000, 10000],
    referenceCode: "মাদরাসা-উন্নয়ন",
  },
  {
    id: "medical-aid",
    title: "অসুস্থ ও দুস্থ চিকিৎসা সহায়তা",
    titleEn: "Medical Aid for Needy & Ustadhs",
    icon: Activity,
    badge: "জরুরি সেবা",
    badgeColor: "bg-rose-100 text-rose-800 border-rose-200",
    description:
      "অসচ্ছল শিক্ষার্থী, সম্মানিত উস্তাদ ও তাদের পরিবারের জরুরি চিকিৎসা, পরীক্ষা-নিরীক্ষা ও প্রেসক্রিপশন ওষুধের ব্যয়ভার বহনে প্রত্যক্ষ আর্থিক সহায়তা।",
    impact: "জরুরি মুহূর্তে অসহায় শিক্ষার্থী ও দ্বীনের খাদেমদের পাশে দাঁড়ানোর শ্রেষ্ঠ সুযোগ।",
    suggestedAmounts: [500, 1000, 2000, 5000],
    referenceCode: "চিকিৎসা-সহায়তা",
  },
  {
    id: "winter-relief",
    title: "শীতবস্ত্র ও জরুরি ত্রাণ তহবিল",
    titleEn: "Winter Clothes & Disaster Relief",
    icon: Sun,
    badge: "মৌসুমি উদ্যোগ",
    badgeColor: "bg-purple-100 text-purple-800 border-purple-200",
    description:
      "কনকনে শীতে শীতার্ত মানুষের মাঝে উষ্ণ কম্বল ও শীতবস্ত্র বিতরণ এবং বন্যা বা যে কোনো প্রাকৃতিক দুর্যোগে ক্ষতিগ্রস্ত পরিবারগুলোতে খাদ্য ও জরুরি পুনর্বাসন সামগ্রী প্রদান।",
    impact: "৳৬০০ অনুদানে একটি মানসম্মত উষ্ণ কম্বল ও প্রয়োজনীয় শীতবস্ত্র পৌঁছে দেওয়া হয়।",
    suggestedAmounts: [600, 1200, 2400, 6000],
    referenceCode: "ত্রাণ-তহবিল",
  },
  {
    id: "general-sadaqah",
    title: "সাধারণ সদকা ও পরিচালন তহবিল",
    titleEn: "General Sadaqah & Operations",
    icon: Globe2,
    badge: "উন্মুক্ত সদকা",
    badgeColor: "bg-teal-100 text-teal-800 border-teal-200",
    description:
      "সার্বক্ষণিক হাই-স্পিড ক্লাউড সার্ভার, জুম প্ল্যাটফর্ম, আন্তর্জাতিক ব্রডকাস্টিং এবং প্রতিষ্ঠানের নিরবচ্ছিন্ন দ্বীনি শিক্ষাসেবা সচল রাখার সাধারণ কল্যাণ তহবিল।",
    impact: "যেকোনো পরিমাণ অর্থ প্রদান করে বিশ্বজুড়ে কুরআন শিক্ষা প্রসারের মূল ধারায় অংশ নিন।",
    suggestedAmounts: [300, 500, 1000, 2000],
    referenceCode: "সাধারণ-সদকা",
  },
];

// FAQs
const FAQS = [
  {
    q: "আমার সদকা ও অনুদানের অর্থ কি নির্দিষ্ট খাতেই ব্যয় করা হয়?",
    a: "হ্যাঁ, সম্পূর্ণ শরিয়াহ নীতি মেনে আপনি যে খাতের রেফারেন্স দিয়ে অর্থ পাঠাবেন, সেই খাতেই আপনার প্রতিটি টাকা শতভাগ আমানতদারিতার সাথে ব্যয় করা হয়।",
  },
  {
    q: "অনুদান পাঠানোর পর কীভাবে নিশ্চিত হব বা রসিদ পাব?",
    a: `অনুদান পাঠানোর পর আপনার ট্রানজেকশন আইডি (TxnID) অথবা স্ক্রিনশট আমাদের অফিসিয়াল হোয়াটসঅ্যাপ (${siteConfig.contact.whatsapp}) বা ইমেইলে পাঠালে তাৎক্ষণিক ডিজিটাল ডোনেশন রসিদ প্রদান করা হয়।`,
  },
  {
    q: "প্রবাস থেকে কীভাবে অনুদান পাঠাতে পারি?",
    a: "প্রবাসী ভাই-বোনেরা আমাদের ব্যাংক অ্যাকাউন্টে সরাসরি রেমিট্যান্স পাঠাতে পারেন, অথবা Western Union, MoneyGram, TapTap Send ও এক্সচেঞ্জ হাউজের মাধ্যমে পাঠিয়ে আমাদের হোয়াটসঅ্যাপে অবগত করতে পারেন।",
  },
  {
    q: "যাকাতের অর্থ কি এতিম ফান্ডে দেওয়া যাবে?",
    a: "জি, এতিম ও দরিদ্র অসচ্ছল শিক্ষার্থীরা কুরআন ও ইসলামিক শরিয়াহর বিধান অনুযায়ী যাকাত গ্রহণের পূর্ণ হকদার। যাকাত দেওয়ার সময় রেফারেন্সে 'যাকাত' উল্লেখ করুন।",
  },
];

export default function DonationClient({
  paymentAccounts = siteConfig.paymentAccounts,
  contact = siteConfig.contact,
}) {
  const bankAccount = paymentAccounts?.bank || siteConfig.paymentAccounts.bank;
  const [selectedCategory, setSelectedCategory] = useState(DONATION_CATEGORIES[0]);
  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopy = (text, keyName) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(keyName);
      toast.success(`${text} কপি করা হয়েছে!`);
      setTimeout(() => setCopiedKey(null), 2500);
    }
  };

  return (
    <div className="page-shell space-y-12">
      {/* Header Banner */}
      <div className="page-header-block">
        <div className="section-pill mb-3">
          <HeartHandshake className="w-4 h-4 text-[#2196F3]" />
          <span>সাদাকাহ জারিয়াহ ও কল্যাণ তহবিল</span>
        </div>
        <h1 className="page-title-main">
          দ্বীনি শিক্ষা প্রসারে অংশীদার হোন
        </h1>
        <p className="page-subtitle-muted max-w-2xl mx-auto">
          {siteConfig.identity.name.shortBn}-এর বিশ্বব্যাপী বিশুদ্ধ কুরআন শিক্ষা, এতিম ও সুবিধাবঞ্চিত শিক্ষার্থীদের কল্যাণ এবং স্থায়ী শিক্ষা অবকাঠামো বিনির্মাণে আপনার সদকা পৌঁছে দিন।
        </p>
      </div>

      {/* Quranic Verse & Hadith Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0D47A1] via-[#09357A] to-[#0D47A1] text-white p-6 sm:p-8 shadow-xl relative overflow-hidden border border-[#90CAF9]/40">
        <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-[#2196F3]/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -left-8 -top-8 w-48 h-48 bg-[#90CAF9]/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Quran Verse */}
          <div className="space-y-3 lg:border-r lg:border-white/15 lg:pr-8">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold font-bornomala uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>পবিত্র কুরআনের বাণী</span>
            </div>
            <p className="text-sm sm:text-base text-amber-100/90 leading-relaxed font-arabic italic">
              &ldquo;مَّثَلُ الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنبَتَتْ سَبْعَ سَنَابِلَ فِي كُلِّ سُنبُلَةٍ مِّائَةُ حَبَّةٍ ۗ وَاللَّهُ يُضَاعِفُ لِمَن يَشَاءُ&rdquo;
            </p>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-bornomala">
              &ldquo;যারা আল্লাহর রাস্তায় তাদের ধন-সম্পদ ব্যয় করে, তাদের দৃষ্টান্ত একটি শস্যবীজের ন্যায়, যা সাতটি শিষ উৎপন্ন করে এবং প্রতিটি শিষে থাকে একশত দানা। আর আল্লাহ যাকে ইচ্ছা বহুগুণ বৃদ্ধি করে দেন।&rdquo;
            </p>
            <span className="text-[11px] text-[#90CAF9] font-medium block">
              — সূরা আল-বাকারা: ২৬১
            </span>
          </div>

          {/* Hadith */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold font-bornomala uppercase tracking-wider">
              <Award className="w-4 h-4" />
              <span>রাসূলুল্লাহ ﷺ-এর অমর হাদিস</span>
            </div>
            <p className="text-xs sm:text-sm text-white/95 leading-relaxed font-bornomala">
              &ldquo;মানুষ যখন মৃত্যুবরণ করে, তখন তার সমস্ত আমলের দরজা বন্ধ হয়ে যায় তিনটি আমল ছাড়া:
              <br />
              ১. <strong className="text-amber-200">সাদাকাহ জারিয়া (স্থায়ী দান)</strong>
              <br />
              ২. <strong className="text-emerald-200">উপকারী দ্বীনি জ্ঞান</strong>
              <br />
              ৩. <strong className="text-cyan-200">নেক সন্তান—যে তার পিতা-মাতার জন্য দোয়া করে।</strong>&rdquo;
            </p>
            <span className="text-[11px] text-[#90CAF9] font-medium block">
              — সহীহ মুসলিম: ১৬৩১
            </span>
          </div>
        </div>
      </div>

      {/* Donation Categories Grid */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-[#2196F3] uppercase tracking-wider font-bornomala">
              বরকতময় খাতসমূহ
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] font-bornomala mt-1">
              সদকা ও অনুদানের ৬টি প্রধান ক্ষেত্র
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-bornomala sm:max-w-xs sm:text-right">
            আপনার পছন্দের খাতে ক্লিক করে সরাসরি নির্ধারিত রেফারেন্স কোড দেখুন
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DONATION_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory.id === cat.id;

            return (
              <div
                key={cat.id}
                onClick={() => setSelectedCategory(cat)}
                className={`card-white card-interactive cursor-pointer flex flex-col justify-between transition-all duration-200 relative overflow-hidden ${isSelected
                    ? "ring-2 ring-[#2196F3] border-[#2196F3] shadow-lg bg-gradient-to-b from-white to-[#E3F2FD]/30"
                    : "hover:border-[#2196F3]/60"
                  }`}
              >
                {isSelected && (
                  <div className="absolute top-0 right-0 w-12 h-12 overflow-hidden">
                    <div className="bg-[#2196F3] text-white text-[10px] font-bold py-1 px-4 transform rotate-45 translate-x-3 -translate-y-2 flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3" />
                    </div>
                  </div>
                )}

                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="icon-box-primary shrink-0">
                      <Icon className="w-5 h-5 text-[#2196F3]" />
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${cat.badgeColor}`}>
                      {cat.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-[#0D47A1] font-bornomala">
                      {cat.title}
                    </h3>
                    <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                      {cat.titleEn}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed font-bornomala">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#90CAF9]/40 space-y-2">
                  <div className="p-2.5 rounded-lg bg-[#E3F2FD]/50 border border-[#90CAF9]/50 text-[11px] text-[#0D47A1] font-medium font-bornomala flex items-start gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#2196F3] shrink-0 mt-0.5" />
                    <span>{cat.impact}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-500 font-bornomala">রেফারেন্স কোড:</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(cat.referenceCode, `ref-${cat.id}`);
                      }}
                      className="inline-flex items-center gap-1 font-bold text-[#2196F3] hover:underline cursor-pointer"
                    >
                      <span>{cat.referenceCode}</span>
                      {copiedKey === `ref-${cat.id}` ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Sector Quick Action Box */}
      {selectedCategory && (
        <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#2196F3]/50 shadow-md flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="space-y-1 text-center md:text-left">
            <span className="text-xs font-bold text-[#2196F3] uppercase tracking-wider font-bornomala">
              নির্বাচিত অনুদানের খাত
            </span>
            <h3 className="text-lg font-extrabold text-[#0D47A1] font-bornomala">
              {selectedCategory.title}
            </h3>
            <p className="text-xs text-slate-600 font-bornomala max-w-xl">
              অনুদান পাঠানোর সময় রেফারেন্সে লিখুন:{" "}
              <strong className="text-[#0D47A1] bg-[#E3F2FD] px-2 py-0.5 rounded border border-[#90CAF9]/60 font-mono">
                {selectedCategory.referenceCode}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
            {selectedCategory.suggestedAmounts.map((amt) => (
              <span
                key={amt}
                className="px-3 py-1.5 rounded-lg bg-[#E3F2FD] border border-[#90CAF9] text-xs font-bold text-[#0D47A1]"
              >
                ৳{amt.toLocaleString("bn-BD")}
              </span>
            ))}
            <a
              href={`https://wa.me/${siteConfig.contact.whatsappNumberOnly}?text=${encodeURIComponent(
                `আসসালামু আলাইকুম। আমি "${selectedCategory.title}" খাতে অনুদান পাঠাতে আগ্রহী। বিস্তারিত নির্দেশনা দিয়ে সহযোগিতা করুন।`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-xs py-2 px-4 inline-flex items-center gap-1.5 shadow-xs"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>হোয়াটসঅ্যাপে যোগাযোগ</span>
            </a>
          </div>
        </div>
      )}

      {/* Payment Channels Section */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1.5">
          <span className="text-xs font-bold text-[#2196F3] uppercase tracking-wider font-bornomala">
            অর্থ প্রেরণের উপায়
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] font-bornomala">
            অফিশিয়াল ব্যাংক হিসাব ও অনুদান নির্দেশিকা
          </h2>
          <p className="text-xs text-slate-500 font-bornomala">
            সরাসরি অফিসিয়াল ব্যাংক অ্যাকাউন্ট অথবা আন্তর্জাতিক রেমিট্যান্সের মাধ্যমে নিরাপদে অনুদান পাঠাতে পারেন
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Official Bank Account Details Card (7 Cols on LG) */}
          <div className="lg:col-span-7 flex flex-col justify-between rounded-3xl bg-gradient-to-br from-white via-[#F4F9FF] to-[#E3F2FD]/60 p-6 sm:p-7 space-y-5 border border-[#90CAF9]/80 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] hover:-translate-y-1 transition-all duration-300">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#90CAF9]/50 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#0D47A1] text-white flex items-center justify-center shadow-xs">
                    <Building className="w-4 h-4 text-[#90CAF9]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#072B66] font-bornomala">
                      অফিশিয়াল ব্যাংক হিসাব
                    </h3>
                    <p className="text-[11px] text-slate-500 font-bornomala">
                      সরাসরি ব্যাংক ট্রান্সফার ও রেমিট্যান্স
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9]/80 px-2.5 py-0.5 rounded-full">
                  {bankAccount.accountTypeBn || "সঞ্চয়ী হিসাব"}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="rounded-xl bg-white/90 border border-[#90CAF9]/50 px-3.5 py-2.5">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">
                    ব্যাংকের নাম (Bank Name)
                  </span>
                  <span className="font-extrabold text-[#072B66] text-sm font-ubuntu-sans">
                    {bankAccount.bankName}
                  </span>
                </div>

                <div className="rounded-xl bg-white/90 border border-[#90CAF9]/50 px-3.5 py-2.5">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">
                    হিসাবের নাম (Account Name)
                  </span>
                  <span className="font-bold text-[#0D47A1] text-sm font-ubuntu-sans">
                    {bankAccount.accountName}
                  </span>
                </div>

                <div className="relative overflow-hidden p-3.5 rounded-xl bg-gradient-to-r from-[#072B66] to-[#0D47A1] text-white border border-[#2196F3]/40 flex items-center justify-between gap-2 shadow-sm">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-75"
                  />
                  <div className="relative z-10 min-w-0">
                    <span className="text-[#90CAF9] block text-[10px] uppercase font-bold tracking-wider">
                      হিসাব নম্বর (Account Number)
                    </span>
                    <span className="font-mono font-extrabold text-base sm:text-lg text-white tracking-wider break-all">
                      {bankAccount.accountNumber}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(String(bankAccount.accountNumber || "").replace(/\s+/g, ""), "bank-acc")
                    }
                    className="relative z-10 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-[#2196F3] text-white border border-white/20 text-[11px] font-bold transition cursor-pointer shrink-0"
                    title="হিসাব নম্বর কপি করুন"
                  >
                    {copiedKey === "bank-acc" ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                        <span>কপি হয়েছে</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#90CAF9]" />
                        <span>কপি</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-0.5">
                  <div className="rounded-xl bg-white/90 border border-[#90CAF9]/50 px-3.5 py-2.5">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">
                      শাখা (Branch Name)
                    </span>
                    <span className="font-bold text-[#072B66] font-ubuntu-sans">
                      {bankAccount.branchName}
                    </span>
                  </div>
                  <div className="rounded-xl bg-white/90 border border-[#90CAF9]/50 px-3.5 py-2.5">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wide">
                      জেলা (District)
                    </span>
                    <span className="font-bold text-[#072B66] font-ubuntu-sans">
                      {bankAccount.district}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#E3F2FD]/80 border border-[#90CAF9]/70 text-[11px] text-[#072B66] leading-relaxed font-bornomala flex items-start gap-2.5">
              <Globe2 className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
              <p>
                <strong>ব্যাংক ট্রান্সফার নির্দেশনা:</strong> অনুদান পাঠানোর সময় হিসাবের নাম (
                <span className="font-ubuntu-sans font-bold">{bankAccount.accountName}</span>), হিসাব নম্বর এবং রেফারেন্সে খাতের নাম ({selectedCategory.referenceCode}) উল্লেখ করুন।
              </p>
            </div>
          </div>

          {/* Dark Navy Spotlight: International Remittance & Quick Steps (5 Cols on LG) */}
          <div className="relative overflow-hidden lg:col-span-5 flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#0B3B8C] text-white p-6 sm:p-7 space-y-5 border border-[#2196F3]/40 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.24)] hover:-translate-y-1 transition-all duration-300">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
            />
            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/15 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/15 text-[#90CAF9] flex items-center justify-center border border-white/15">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-white font-bornomala">
                      আন্তর্জাতিক ও সরাসরি অনুদান ধাপ
                    </h3>
                    <p className="text-[11px] text-[#90CAF9] font-bornomala">
                      ব্যাংক ট্রান্সফার, কার্ড ও রেমিট্যান্স সহায়তা
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-xs font-bornomala">
                <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 flex items-start gap-3">
                  <span className="w-7 h-7 rounded-xl bg-[#2196F3] text-white font-extrabold flex items-center justify-center shrink-0">
                    ০১
                  </span>
                  <div>
                    <p className="font-bold text-white">অনুদানের খাত ও রেফারেন্স</p>
                    <p className="text-[11px] text-[#E3F2FD]/85 mt-0.5 leading-relaxed">
                      রেফারেন্সে আপনার নাম অথবা খাতের নাম (যেমন: {selectedCategory.referenceCode}) যুক্ত করুন।
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 flex items-start gap-3">
                  <span className="w-7 h-7 rounded-xl bg-[#2196F3] text-white font-extrabold flex items-center justify-center shrink-0">
                    ০২
                  </span>
                  <div>
                    <p className="font-bold text-white">ব্যাংক বা আন্তর্জাতিক রেমিট্যান্স</p>
                    <p className="text-[11px] text-[#E3F2FD]/85 mt-0.5 leading-relaxed">
                      সরাসরি ব্যাংক ট্রান্সফার, ভিসা/মাস্টারকার্ড অথবা TapTap Send, Wise ও রেমিট্যান্স চ্যানেল ব্যবহার করুন।
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 flex items-start gap-3">
                  <span className="w-7 h-7 rounded-xl bg-[#2196F3] text-white font-extrabold flex items-center justify-center shrink-0">
                    ০৩
                  </span>
                  <div>
                    <p className="font-bold text-white">ডিজিটাল রসিদ নিশ্চিতকরণ</p>
                    <p className="text-[11px] text-[#E3F2FD]/85 mt-0.5 leading-relaxed">
                      ট্রানজেকশন স্লিপ আমাদের হোয়াটসঅ্যাপ ({contact.whatsapp}) বা ইমেইলে পাঠিয়ে রসিদ সংগ্রহ করুন।
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <span className="font-ubuntu-sans font-bold text-[#E3F2FD]">
                WhatsApp: {contact.whatsapp}
              </span>
              <a
                href={`https://wa.me/${contact.whatsappNumberOnly}?text=${encodeURIComponent(
                  siteConfig.donation.whatsappPrefillMessageBn
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-3.5 py-2 font-extrabold transition"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>স্লিপ পাঠান</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation & Transparency Banner */}
      <div className="card-white bg-gradient-to-r from-emerald-50 via-white to-blue-50 border border-emerald-300 p-6 sm:p-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm font-bornomala">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>শতভাগ স্বচ্ছতা ও ডিজিটাল রসিদ প্রাপ্তির নিশ্চয়তা</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#0D47A1] font-bornomala">
              অনুদান সম্পন্ন করে ট্রানজেকশন আইডি আমাদের জানান
            </h3>
            <p className="text-xs text-slate-600 max-w-2xl leading-relaxed font-bornomala">
              যেকোনো মাধ্যমে অর্থ পাঠানোর পর স্ক্রিনশট অথবা ট্রানজেকশন আইডি আমাদের অফিসিয়াল হোয়াটসঅ্যাপ নম্বরে পাঠালে আপনাকে তাৎক্ষণিক সিলমোহরযুক্ত ডিজিটাল ডোনেশন রসিদ (Donation Certificate) প্রদান করা হবে।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={`https://wa.me/${contact.whatsappNumberOnly}?text=${encodeURIComponent(
                siteConfig.donation.whatsappPrefillMessageBn
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-xs py-2.5 px-4 font-bornomala inline-flex items-center gap-2 shadow-xs"
            >
              <MessageCircle className="w-4 h-4" />
              <span>হোয়াটসঅ্যাপে রসিদ চান</span>
            </a>
            <a
              href={`mailto:${contact.email}?subject=${encodeURIComponent(
                siteConfig.donation.emailReceiptSubjectBn
              )}`}
              className="btn-outline text-xs py-2.5 px-4 font-bornomala inline-flex items-center gap-2"
            >
              <Mail className="w-4 h-4" />
              <span>ইমেইল করুন</span>
            </a>
          </div>
        </div>
      </div>

      {/* FAQs Section */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <span className="text-xs font-bold text-[#2196F3] uppercase tracking-wider font-bornomala">
            জিজ্ঞাসা ও উত্তর
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] font-bornomala">
            সাদাকাহ ও অনুদান সংক্রান্ত সাধারণ প্রশ্নাবলী
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto">
          {FAQS.map((faq, idx) => (
            <div key={idx} className="card-white p-5 space-y-2 border border-[#90CAF9]/60">
              <h4 className="text-sm font-bold text-[#0D47A1] font-bornomala flex items-start gap-2">
                <HelpCircle className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                <span>{faq.q}</span>
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed font-bornomala pl-6">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA to Contact Page */}
      <div className="text-center pt-4 border-t border-[#90CAF9]/40">
        <p className="text-xs text-slate-600 font-bornomala">
          বৃহত্তর প্রকল্প বা প্রাতিষ্ঠানিক অনুদানের জন্য সরাসরি আমাদের প্রতিনিধির সাথে যোগাযোগ করতে চান?{" "}
          <Link href="/contact" className="text-[#2196F3] font-bold hover:underline inline-flex items-center gap-1">
            <span>যোগাযোগ পেজে যান</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </p>
      </div>
    </div>
  );
}
