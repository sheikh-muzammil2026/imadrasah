"use client";

import { useState } from "react";
import {
  Mail,
  Phone,
  Globe2,
  Send,
  CheckCircle2,
  MessageSquare,
  Clock,
  Sparkles,
  ArrowUpRight,
  Headphones,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";

// Alphabetical / Neutral country codes and names (no country prioritized by default)
const COUNTRIES = [
  { code: "+61", name: "Australia (অস্ট্রেলিয়া)", iso: "AU" },
  { code: "+880", name: "Bangladesh (বাংলাদেশ)", iso: "BD" },
  { code: "+1", name: "Canada (কানাডা)", iso: "CA" },
  { code: "+33", name: "France (ফ্রান্স)", iso: "FR" },
  { code: "+49", name: "Germany (জার্মানি)", iso: "DE" },
  { code: "+91", name: "India (ভারত)", iso: "IN" },
  { code: "+39", name: "Italy (ইতালি)", iso: "IT" },
  { code: "+81", name: "Japan (জাপান)", iso: "JP" },
  { code: "+965", name: "Kuwait (কুয়েত)", iso: "KW" },
  { code: "+60", name: "Malaysia (মালয়েশিয়া)", iso: "MY" },
  { code: "+968", name: "Oman (ওমান)", iso: "OM" },
  { code: "+92", name: "Pakistan (পাকিস্তান)", iso: "PK" },
  { code: "+974", name: "Qatar (কাতার)", iso: "QA" },
  { code: "+966", name: "Saudi Arabia (সৌদি আরব)", iso: "SA" },
  { code: "+65", name: "Singapore (সিঙ্গাপুর)", iso: "SG" },
  { code: "+971", name: "United Arab Emirates (ইউএই)", iso: "AE" },
  { code: "+44", name: "United Kingdom (যুক্তরাজ্য)", iso: "GB" },
  { code: "+1", name: "United States (যুক্তরাষ্ট্র)", iso: "US" },
  { code: "other", name: "অন্যান্য দেশ (Other Country)", iso: "OTHER" },
];

export default function ContactComponent() {
  const [formData, setFormData] = useState({
    name: "",
    email: "", // Mandatory
    countryCode: "", // Neutral default
    phone: "", // Optional
    country: "", // Neutral default
    countryOther: "",
    subject: siteConfig.contactSubjects?.[0] || "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.email.trim()) {
      toast.error("ইমেইল ঠিকানা প্রদান করা বাধ্যতামূলক।");
      return;
    }
    if (!formData.country) {
      toast.error("অনুগ্রহ করে আপনার দেশ নির্বাচন করুন।");
      return;
    }
    if (formData.country.includes("অন্যান্য") && !formData.countryOther.trim()) {
      toast.error("অনুগ্রহ করে আপনার দেশের নাম লিখুন।");
      return;
    }
    setSubmitted(true);
    toast.success(
      "আপনার বার্তা সফলভাবে পাঠানো হয়েছে। দ্রুত আপনার সাথে ইমেইল অথবা হোয়াটসঅ্যাপে যোগাযোগ করা হবে।"
    );
  };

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

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs font-bold text-[#90CAF9] mb-4">
            <Headphones className="w-3.5 h-3.5" />
            <span>যোগাযোগ ও সাপোর্ট ডেস্ক</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.2] text-white">
            আমাদের সাথে{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#90CAF9] to-white">
              যোগাযোগ করুন
            </span>
          </h1>

          <p className="mt-3.5 text-xs sm:text-base text-[#E3F2FD]/90 max-w-2xl mx-auto leading-relaxed">
            কোর্সে ভর্তি পরামর্শ, ফ্রি ট্রায়াল ক্লাস অথবা যেকোনো প্রাতিষ্ঠানিক
            তথ্যের জন্য সরাসরি আমাদের সাপোর্ট টিমের সাথে যোগাযোগ করুন।
          </p>
        </div>
      </section>

      {/* OVERLAPPING FLOATING CONTACT CHANNEL CARDS (-mt-16) */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 01: Official Email */}
          <a
            href={`mailto:${siteConfig.contact.email}`}
            className="group rounded-3xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] hover:border-[#2196F3] transition-all duration-200 hover:-translate-y-1 flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0 group-hover:bg-[#0D47A1] group-hover:text-white transition-colors">
              <Mail className="w-6 h-6 text-[#2196F3] group-hover:text-white transition-colors" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#2196F3]">
                  ০১ • অফিশিয়াল ইমেইল
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0D47A1] transition-colors shrink-0" />
              </div>
              <p className="text-sm sm:text-[15px] font-extrabold text-[#0D47A1] truncate mt-0.5 font-ubuntu-sans">
                {siteConfig.contact.email}
              </p>
              <span className="text-xs text-slate-500 block mt-1">
                সকল লিখিত তথ্যের জন্য প্রধান চ্যানেল
              </span>
            </div>
          </a>

          {/* Card 02: Hotline & WhatsApp */}
          <a
            href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
            className="group rounded-3xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] hover:border-[#2196F3] transition-all duration-200 hover:-translate-y-1 flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0 group-hover:bg-[#0D47A1] group-hover:text-white transition-colors">
              <Phone className="w-6 h-6 text-[#2196F3] group-hover:text-white transition-colors" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#2196F3]">
                  ০২ • হটলাইন ও হোয়াটসঅ্যাপ
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0D47A1] transition-colors shrink-0" />
              </div>
              <p className="text-sm sm:text-[15px] font-extrabold text-[#0D47A1] mt-0.5 font-ubuntu-sans">
                {siteConfig.contact.phone}
              </p>
              <span className="text-xs text-slate-500 block mt-1">
                {siteConfig.contact.supportHours.bn}
              </span>
            </div>
          </a>

          {/* Card 03: Global Online Presence */}
          <div className="rounded-3xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex items-start gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#0D47A1] text-white flex items-center justify-center shrink-0">
              <Globe2 className="w-6 h-6 text-[#90CAF9]" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-bold text-[#2196F3] block">
                ০৩ • বৈশ্বিক কার্যক্রম
              </span>
              <h3 className="text-sm sm:text-[15px] font-extrabold text-[#0D47A1] mt-0.5">
                {siteConfig.presence.serviceArea}
              </h3>
              <span className="text-xs text-slate-500 block mt-1">
                {siteConfig.presence.modeOfOperation}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN 12-COLUMN BENTO SECTION */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
        {/* Editorial Split Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>সরাসরি বার্তা পাঠান</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] tracking-tight leading-tight">
              আপনার জিজ্ঞাসা ও{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                ভর্তি পরামর্শ ফরম
              </span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 max-w-md lg:text-right leading-relaxed">
            নিচের ফরমটি পূরণ করে আপনার বার্তা পাঠান—আমাদের একাডেমিক সমন্বয়ক দল
            দ্রুততম সময়ে আপনার সাথে যোগাযোগ করবে।
          </p>
        </div>

        {/* Asymmetric 12-Column Grid: Dark Navy Spotlight Card (5 Cols) + Form Card (7 Cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Dark Navy Institutional Presence Spotlight Card (5 Cols) */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-7 sm:p-8 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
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
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1 text-[11px] font-bold text-[#90CAF9]">
                    <Globe2 className="w-3.5 h-3.5" />
                    <span>{siteConfig.presence.modeOfOperation}</span>
                  </span>
                  <span className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-extrabold text-[#90CAF9]">
                    ২৪/৭ অনলাইন
                  </span>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                    {siteConfig.presence.titleBn}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-[#E3F2FD]/90 leading-relaxed">
                    {siteConfig.presence.summaryBn}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-4 space-y-2.5 text-xs">
                  <div className="flex items-center gap-2.5 text-white font-semibold">
                    <Clock className="w-4 h-4 text-[#90CAF9] shrink-0" />
                    <span>সাপোর্ট সময়: {siteConfig.contact.supportHours.bn}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-white font-semibold">
                    <MessageSquare className="w-4 h-4 text-[#90CAF9] shrink-0" />
                    <span>ইমেইল ও হোয়াটসঅ্যাপে দ্রুত রেসপন্স</span>
                  </div>
                </div>
              </div>

              {/* Docked Bottom Note */}
              <div className="relative mt-8 pt-4 border-t border-white/15 flex items-center justify-between text-[11px] font-bold text-[#90CAF9]">
                <span>{siteConfig.identity.name.shortBn}</span>
                <span>বিশ্বব্যাপী অনলাইন সেবা</span>
              </div>
            </div>

            {/* Tinted #F4F9FF Quick Guidance Card */}
            <div className="rounded-3xl bg-[#F4F9FF] border border-[#90CAF9]/80 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] space-y-2.5">
              <h4 className="text-sm font-extrabold text-[#0D47A1]">
                দ্রুত রেসপন্স পেতে পরামর্শ
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                সঠিক ইমেইল ঠিকানা এবং হোয়াটসঅ্যাপ নম্বর (কান্ট্রি কোডসহ) উল্লেখ
                করলে আমাদের অ্যাডমিশন টিম আপনার দেশের টাইমজোন অনুযায়ী সহজেই
                যোগাযোগ করতে পারবে।
              </p>
            </div>
          </aside>

          {/* RIGHT COLUMN: Crisp White Contact Form Card (7 Cols) */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-[#90CAF9]/80 overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)]">
            <div className="h-1.5 bg-gradient-to-r from-[#072B66] via-[#2196F3] to-[#0D47A1]" />

            <div className="p-6 sm:p-8 lg:p-9">
              {submitted ? (
                <div className="text-center py-12 space-y-4 max-w-md mx-auto">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 border border-emerald-300 flex items-center justify-center mx-auto shadow-xs">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1]">
                    ধন্যবাদ! আপনার বার্তাটি গ্রহণ করা হয়েছে।
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    আমাদের অ্যাডমিশন টিম আপনার দেওয়া ইমেইলে (
                    <span className="font-bold text-[#0D47A1] font-ubuntu-sans">
                      {formData.email}
                    </span>
                    ) দ্রুত বিস্তারিত রেসপন্স পাঠাবে।
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="btn-outline"
                    >
                      আরেকটি বার্তা পাঠান
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Row 1: Name & Mandatory Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="form-group">
                      <label className="form-label">আপনার পূর্ণ নাম *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="form-input"
                        placeholder="পুরো নাম লিখুন"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        ইমেইল ঠিকানা (বাধ্যতামূলক) *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        className="form-input"
                        placeholder="example@mail.com (রেসপন্সের জন্য জরুরি)"
                      />
                    </div>
                  </div>

                  {/* Row 2: WhatsApp Number with Neutral Country Code & Country Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="form-group">
                      <label className="form-label">
                        হোয়াটসঅ্যাপ নম্বর (ঐচ্ছিক)
                      </label>
                      <div className="flex rounded-xl overflow-hidden border border-[#90CAF9] focus-within:border-[#2196F3] focus-within:ring-2 focus-within:ring-[#2196F3]/20 bg-white transition shadow-2xs">
                        <select
                          value={formData.countryCode}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              countryCode: e.target.value,
                            })
                          }
                          className="bg-[#F4F9FF] border-r border-[#90CAF9] px-2.5 py-2.5 text-xs font-bold text-[#0D47A1] focus:outline-none w-32 shrink-0 cursor-pointer"
                        >
                          <option value="">কোড</option>
                          {COUNTRIES.filter((c) => c.code !== "other").map(
                            (c, i) => (
                              <option key={i} value={c.code}>
                                {c.iso} ({c.code})
                              </option>
                            )
                          )}
                        </select>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) =>
                            setFormData({ ...formData, phone: e.target.value })
                          }
                          className="flex-1 min-w-0 px-3 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                          placeholder="হোয়াটসঅ্যাপ নম্বর"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        আপনার দেশ (Country) *
                      </label>
                      <select
                        required
                        value={formData.country}
                        onChange={(e) =>
                          setFormData({ ...formData, country: e.target.value })
                        }
                        className="form-select cursor-pointer"
                      >
                        <option value="" disabled>
                          -- দেশ নির্বাচন করুন --
                        </option>
                        {COUNTRIES.map((c, i) => (
                          <option key={i} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>

                      {formData.country.includes("অন্যান্য") && (
                        <input
                          type="text"
                          required
                          value={formData.countryOther}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              countryOther: e.target.value,
                            })
                          }
                          placeholder="আপনার দেশের নাম লিখুন *"
                          className="form-input text-xs mt-2.5"
                        />
                      )}
                    </div>
                  </div>

                  {/* Row 3: Subject Dropdown */}
                  <div className="form-group">
                    <label className="form-label">
                      যোগাযোগের বিষয় (Subject) *
                    </label>
                    <select
                      value={formData.subject}
                      onChange={(e) =>
                        setFormData({ ...formData, subject: e.target.value })
                      }
                      className="form-select font-semibold text-[#0D47A1]"
                    >
                      {siteConfig.contactSubjects.map((sub, i) => (
                        <option key={i} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Row 4: Message */}
                  <div className="form-group">
                    <label className="form-label">
                      আপনার বার্তা / বিস্তারিত অনুসন্ধান *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      className="form-textarea"
                      placeholder="আপনি কোন কোর্সে আগ্রহী বা আপনার প্রশ্নটি বিস্তারিত লিখুন..."
                    />
                  </div>

                  {/* Docked Submit Bar */}
                  <div className="pt-3 border-t border-[#90CAF9]/40 flex justify-end">
                    <button
                      type="submit"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0D47A1]/20 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>বার্তা পাঠান</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}