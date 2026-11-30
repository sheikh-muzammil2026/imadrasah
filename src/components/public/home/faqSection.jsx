"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ChevronDown,
  HelpCircle,
  Phone,
  MessageSquare,
  Sparkles,
  ArrowUpRight,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

export default function FaqSection() {
  const faqs = siteConfig.faqs || [];
  const [openIdx, setOpenIdx] = useState(0);
  const [activeCategory, setActiveCategory] = useState("সকল");

  // Extract unique categories dynamically from siteConfig.faqs
  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(faqs.map((item) => item.category).filter(Boolean))
    );
    return ["সকল", ...unique];
  }, [faqs]);

  // Filter FAQs based on selected category pill
  const filteredFaqs = useMemo(() => {
    if (activeCategory === "সকল") return faqs;
    return faqs.filter((item) => item.category === activeCategory);
  }, [faqs, activeCategory]);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    setOpenIdx(0);
  };

  return (
    <section
      id="faq"
      className="relative overflow-hidden py-16 sm:py-24 bg-gradient-to-b from-[#F4F9FF] via-[#E3F2FD]/45 to-white border-t border-[#90CAF9]/40 scroll-mt-20 font-bornomala"
    >
      {/* Subtle Ambient Background Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-10 h-80 w-80 rounded-full bg-[#2196F3]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 right-10 h-72 w-72 rounded-full bg-[#0D47A1]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT COLUMN: Editorial Header & Sticky Support Desk Card (4 Cols) */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 bg-white text-[#0D47A1] border border-[#90CAF9]/80 px-3.5 py-1 rounded-full text-xs font-bold shadow-2xs">
                <HelpCircle className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>সচরাচর জিজ্ঞাসা</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] tracking-tight leading-[1.2]">
                প্রশ্নোত্তর ও{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                  সাধারণ জিজ্ঞাসা
                </span>
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {siteConfig.identity.name.bn}-এর অনলাইন ক্লাস, পাঠদান পদ্ধতি ও
                ভর্তি সম্পর্কিত সর্বাধিক জিজ্ঞাসিত প্রশ্নগুলোর সহজ উত্তর।
              </p>
            </div>

            {/* Dark Navy Support Card */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] p-6 sm:p-7 text-white shadow-[0_20px_45px_-15px_rgba(13,71,161,0.28)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-12 -right-12 h-40 w-40 rounded-full bg-[#2196F3]/35 blur-2xl"
              />

              <div className="relative space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-[#90CAF9]" />
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-white leading-snug">
                    আপনার প্রয়োজনীয় উত্তরটি খুঁজে পাননি?
                  </h3>
                  <p className="mt-1.5 text-xs text-[#E3F2FD]/90 leading-relaxed">
                    আমাদের একাডেমিক সাপোর্ট টিম সরাসরি কথা বলে আপনার যেকোনো
                    জিজ্ঞাসার সমাধান দিতে প্রস্তুত।
                  </p>
                </div>

                <div className="pt-1 space-y-2 text-[11px] font-medium text-[#E3F2FD]">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                    <span>প্রতিদিন সকাল ৯টা – রাত ১০টা পর্যন্ত সাপোর্ট</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
                    <span>ফ্রি ট্রায়াল ক্লাস ও সিলেবাস পরামর্শ</span>
                  </div>
                </div>

                <div className="pt-3 flex flex-col sm:flex-row lg:flex-col gap-2.5">
                  <Link
                    href="/contact"
                    className="group w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-extrabold text-[#0D47A1] shadow-md transition-all duration-200 hover:bg-[#E3F2FD]"
                  >
                    <span>যোগাযোগ পেজে যান</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>

                  <a
                    href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 backdrop-blur-xs px-4 py-3 text-xs font-bold text-white transition-all duration-200 hover:bg-white/20"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#90CAF9]" />
                    <span>সরাসরি কল করুন</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Category Filter Bar + Interactive Accordions (8 Cols) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Category Filter Pills (Only shown if multiple categories exist) */}
            {categories.length > 2 && (
              <div className="flex flex-wrap items-center gap-2 pb-2">
                {categories.map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => handleCategoryChange(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${isActive
                          ? "bg-[#0D47A1] text-white shadow-sm"
                          : "bg-white text-[#0D47A1] border border-[#90CAF9]/70 hover:bg-[#E3F2FD]"
                        }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Accordion Stack */}
            <div className="space-y-3.5">
              {filteredFaqs.map((faq, idx) => {
                const isOpen = openIdx === idx;
                const formattedNum = idx + 1 < 10 ? `০${idx + 1}` : `${idx + 1}`;

                return (
                  <div
                    key={idx}
                    className={`rounded-2xl bg-white transition-all duration-300 overflow-hidden ${isOpen
                        ? "border-2 border-[#2196F3] shadow-[0_16px_35px_-15px_rgba(33,150,243,0.22)]"
                        : "border border-[#90CAF9]/70 shadow-[0_8px_25px_-15px_rgba(13,71,161,0.08)] hover:border-[#2196F3]/80"
                      }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F8FBFF] transition-colors"
                    >
                      <div className="flex items-start sm:items-center gap-3.5">
                        <span
                          className={`w-8 h-8 rounded-xl text-xs font-extrabold flex items-center justify-center shrink-0 transition-colors ${isOpen
                              ? "bg-[#0D47A1] text-white shadow-xs"
                              : "bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9]/60"
                            }`}
                        >
                          {formattedNum}
                        </span>
                        <span
                          className={`font-bold text-sm sm:text-base leading-snug transition-colors ${isOpen ? "text-[#0D47A1]" : "text-slate-800"
                            }`}
                        >
                          {faq.q}
                        </span>
                      </div>

                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${isOpen
                            ? "bg-[#2196F3] text-white rotate-180"
                            : "bg-[#F4F9FF] text-[#2196F3] border border-[#90CAF9]/50"
                          }`}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-6 pt-3 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-[#90CAF9]/40 bg-gradient-to-b from-[#F4F9FF]/80 to-white">
                        <p className="pl-0 sm:pl-11">{faq.a}</p>

                        {faq.category && (
                          <div className="mt-4 pl-0 sm:pl-11 flex items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0D47A1] bg-[#E3F2FD] border border-[#90CAF9]/60 px-3 py-0.5 rounded-full">
                              <Sparkles className="w-3 h-3 text-[#2196F3]" />
                              <span>ক্যাটাগরি: {faq.category}</span>
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}