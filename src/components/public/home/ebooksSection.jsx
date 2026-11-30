"use client";

import Link from "next/link";
import {
  ChevronRight,
  BookOpen,
  Eye,
  Sparkles,
  ArrowUpRight,
  Download,
  FileText,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

export default function EbooksSection() {
  const authorName =
    siteConfig.identity.founder?.name ||
    siteConfig.identity.leadership?.chairman?.name ||
    "শায়েখ তারেক জামিল (হাফি)";

  const ebooks = [
    {
      id: "book-1",
      title: "তাজবীদের সহজ পাঠ",
      category: "তাজবীদ ও মাখরাজ",
      pages: "৬৪ পৃষ্ঠা • PDF",
      author: authorName,
      price: "৳১০০",
      image:
        "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop",
    },
    {
      id: "book-2",
      title: "সকাল-সন্ধ্যার আমল",
      category: "মাসনূন দুআ ও যিকির",
      pages: "৪৮ পৃষ্ঠা • PDF",
      author: authorName,
      price: "ফ্রি",
      image:
        "https://images.unsplash.com/photo-1585036156171-384164a8c675?q=80&w=600&auto=format&fit=crop",
    },
    {
      id: "book-3",
      title: "আত-তামরীনুল কুরআনী",
      category: "কুরআনিক অনুশীলন",
      pages: "১১২ পৃষ্ঠা • PDF",
      author: authorName,
      price: "৳২০০",
      image:
        "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?q=80&w=600&auto=format&fit=crop",
    },
    {
      id: "book-4",
      title: "হুসনুল কুরআন",
      category: "তিলাওয়াত ও আদব",
      pages: "৮০ পৃষ্ঠা • PDF",
      author: authorName,
      price: "৳৫০",
      image:
        "https://images.unsplash.com/photo-1519817650390-64a93db51149?q=80&w=600&auto=format&fit=crop",
    },
  ];

  return (
    <section className="relative overflow-hidden py-16 sm:py-20 bg-gradient-to-b from-white via-[#F4F9FF] to-[#E3F2FD]/60 border-t border-[#90CAF9]/40">
      {/* Subtle Ambient Background Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-12 h-72 w-72 rounded-full bg-[#2196F3]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 right-12 h-72 w-72 rounded-full bg-[#0D47A1]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-10 border-b border-[#90CAF9]/50">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>ডিজিটাল ইসলামিক লাইব্রেরি</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] tracking-tight leading-tight">
              নির্বাচিত{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                ই-বুক ও প্রকাশনা
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              কেনার আগে বিনামূল্যে নমুনা অংশ পড়ে দেখুন — পছন্দ হলে তাৎক্ষণিক
              ডিজিটাল কপি সংগ্রহ করুন।
            </p>
          </div>

          <Link
            href="/ebooks"
            className="group self-start lg:self-auto inline-flex items-center gap-2 rounded-xl bg-[#0D47A1] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#0D47A1]/15 transition-all duration-200 hover:bg-[#2196F3] hover:-translate-y-0.5"
          >
            <BookOpen className="w-4 h-4" />
            <span>সব বই দেখুন</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* 4-Column 3D Book Showcase Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {ebooks.map((book) => {
            const isFree = book.price === "ফ্রি";

            return (
              <article
                key={book.id}
                className="group relative rounded-3xl bg-white border border-[#90CAF9]/70 overflow-hidden shadow-[0_14px_35px_-15px_rgba(13,71,161,0.12)] transition-all duration-300 hover:border-[#2196F3] hover:shadow-[0_22px_45px_-15px_rgba(33,150,243,0.22)] hover:-translate-y-1.5 flex flex-col justify-between"
              >
                <div>
                  {/* 3D Book Cover Presentation Stage */}
                  <div className="relative h-60 bg-gradient-to-b from-[#E3F2FD]/80 via-[#F4F9FF] to-white p-6 flex items-center justify-center overflow-hidden border-b border-[#90CAF9]/30">
                    {/* Subtle Radial Spotlight Behind Book */}
                    <div
                      aria-hidden="true"
                      className="absolute h-36 w-36 rounded-full bg-[#2196F3]/15 blur-2xl transition-transform duration-300 group-hover:scale-125"
                    />

                    {/* Top-Left Category Pill */}
                    <span className="absolute top-3.5 left-3.5 z-10 rounded-full bg-white/95 backdrop-blur-md border border-[#90CAF9]/70 px-2.5 py-0.5 text-[10px] font-bold text-[#0D47A1] shadow-2xs">
                      {book.category}
                    </span>

                    {/* Top-Right Free / Sample Indicator */}
                    <span
                      className={`absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold shadow-2xs ${isFree
                          ? "bg-emerald-600 text-white"
                          : "bg-[#0D47A1] text-white"
                        }`}
                    >
                      <Eye className="w-3 h-3" />
                      <span>নমুনা</span>
                    </span>

                    {/* Realistic 3D Hardcover Book Mockup */}
                    <Link
                      href={`/ebooks/${book.id}`}
                      className="relative z-10 mt-3 block w-34 h-46 rounded-r-lg rounded-l-xs shadow-[10px_14px_24px_-6px_rgba(7,43,102,0.35)] transition-all duration-300 group-hover:-translate-y-1.5 group-hover:rotate-1 overflow-hidden bg-[#0D47A1]"
                    >
                      <img
                        src={book.image}
                        alt={book.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />

                      {/* Realistic Left Book Spine Crease & Highlight */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/45 via-white/25 to-transparent pointer-events-none"
                      />

                      {/* Layered Book Title Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#072B66]/90 via-[#072B66]/25 to-transparent flex flex-col justify-end p-3">
                        <span className="text-[11px] text-white font-extrabold leading-snug drop-shadow-xs">
                          {book.title}
                        </span>
                      </div>
                    </Link>
                  </div>

                  {/* Book Metadata Body */}
                  <div className="p-5 pb-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#2196F3]">
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span>{book.pages}</span>
                    </div>

                    <h3 className="font-extrabold text-base sm:text-lg text-[#0D47A1] leading-snug line-clamp-1 group-hover:text-[#2196F3] transition-colors">
                      <Link href={`/ebooks/${book.id}`}>{book.title}</Link>
                    </h3>

                    <p className="text-xs text-slate-600 line-clamp-1">
                      লেখক: <span className="font-medium">{book.author}</span>
                    </p>
                  </div>
                </div>

                {/* Docked Price & Action Footer */}
                <div className="px-5 py-3.5 bg-gradient-to-r from-[#F4F9FF] to-[#E3F2FD]/60 border-t border-[#90CAF9]/50 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-500 block">
                      হাদিয়া / মূল্য
                    </span>
                    <span
                      className={`font-extrabold text-lg tracking-tight ${isFree ? "text-emerald-600" : "text-[#0D47A1]"
                        }`}
                    >
                      {book.price}
                    </span>
                  </div>

                  <Link
                    href={`/ebooks/${book.id}`}
                    className={`group/btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-all duration-200 ${isFree
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-gradient-to-r from-[#0D47A1] to-[#2196F3] hover:shadow-md hover:shadow-[#2196F3]/30"
                      }`}
                  >
                    {isFree ? (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>ফ্রি পড়ুন</span>
                      </>
                    ) : (
                      <>
                        <span>সংগ্রহ করুন</span>
                        <ChevronRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                      </>
                    )}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}