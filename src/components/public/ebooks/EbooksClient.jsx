"use client";

import { useState, useMemo } from "react";
import {
  Search,
  BookOpen,
  Download,
  Eye,
  Sparkles,
  FileText,
  X,
  CheckCircle2,
  Library,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";

export default function EbooksClient({ initialEbooks = [] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("সকল");
  const [activeBook, setActiveBook] = useState(null);

  const defaultEbooks = useMemo(() => [
    {
      id: "book-1",
      numBn: "০১",
      title: "তাজবীদের সহজ পাঠ ও অনুশীলন",
      author: siteConfig.ebookAuthors.educationPanel,
      pages: "১২০ পৃষ্ঠা",
      price: "$2 (ফ্রি প্রিভিউ)",
      category: "তাজবীদ",
      description:
        "কুরআন শুদ্ধ তিলাওয়াতের মৌলিক নিয়মাবলি সহজ ভাষায় লিখিত আন্তর্জাতিক প্র্যাক্টিক্যাল গাইড বুক।",
      image:
        "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop",
      isSpotlight: true,
    },
    {
      id: "book-2",
      numBn: "০২",
      title: "দৈনন্দিন মাসনূন দোয়া ও সকাল-সন্ধ্যার জিকির",
      author: siteConfig.ebookAuthors.researchDepartment,
      pages: "৬৪ পৃষ্ঠা",
      price: "ফ্রি (Free)",
      category: "দোয়া",
      description:
        "সহীহ হাদীসভিত্তিক দৈনন্দিন জীবনের সকল জরুরি মাসনূন দোয়া ও সকাল-সন্ধ্যার প্রামাণ্য জিকির।",
      image:
        "https://images.unsplash.com/photo-1585036156171-384164a8c675?q=80&w=600&auto=format&fit=crop",
    },
    {
      id: "book-3",
      numBn: "০৩",
      title: "আত-তামরীনুল কুরআনী (মাশক নির্দেশিকা)",
      author: "আন্তর্জাতিক ক্বিরাত পরিষদ",
      pages: "১৮০ পৃষ্ঠা",
      price: "$3 (ফ্রি প্রিভিউ)",
      category: "মাশক ও অনুশীলন",
      description:
        "হরফের মাখরাজ ও সিফাত দ্রুত আয়ত্ত করার প্র্যাকটিস এক্সারসাইজ শিট ও নির্দেশিকা।",
      image:
        "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?q=80&w=600&auto=format&fit=crop",
      isTinted: true,
    },
    {
      id: "book-4",
      numBn: "০৪",
      title: "তারতীল ও সুরের সৌন্দর্যসহ কুরআন পাঠ",
      author: siteConfig.ebookAuthors.teacherCouncil,
      pages: "৮০ পৃষ্ঠা",
      price: "ফ্রি (Free)",
      category: "তিলাওয়াত",
      description:
        "তারতীল ও সুরের সৌন্দর্যসহ কুরআন তিলাওয়াতের আন্তর্জাতিক নিয়মাবলি।",
      image:
        "https://images.unsplash.com/photo-1519817650390-64a93db51149?q=80&w=600&auto=format&fit=crop",
    },
  ], []);

  const handleDownloadBook = (book) => {
    const targetUrl = String(book?.pdfUrl || book?.downloadUrl || "").trim();
    if (targetUrl) {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
      toast.success(`"${book.title}" পিডিএফ খোলা হয়েছে।`);
    } else {
      toast.info(`"${book.title}"-এর পিডিএফ শীঘ্রই যুক্ত করা হবে।`);
    }
  };

  const ebooks = useMemo(() => {
    if (Array.isArray(initialEbooks) && initialEbooks.length > 0) {
      return initialEbooks.map((b, idx) => ({
        ...b,
        id: String(b._id || b.id || `ebook-${idx}`),
        numBn: b.numBn || String(idx + 1).padStart(2, "0").replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]),
        title: b.title || b.titleBn || "ই-বুক",
        author: b.author || siteConfig.ebookAuthors.defaultAuthor,
        pages: b.pages || (b.fileSize ? `PDF • ${b.fileSize}` : "ডিজিটাল PDF"),
        fileSize: b.fileSize || "",
        pdfUrl: b.pdfUrl || b.downloadUrl || "",
        price: b.price || "ফ্রি (Free)",
        category: b.category || "কুরআন শিক্ষা",
        description: b.description || "",
        image:
          b.coverImage ||
          b.image ||
          "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop",
        isSpotlight: idx === 0,
      }));
    }
    return defaultEbooks;
  }, [initialEbooks, defaultEbooks]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(ebooks.map((b) => b.category)));
    return ["সকল", ...unique];
  }, [ebooks]);

  const filtered = useMemo(() => {
    return ebooks.filter((b) => {
      const matchesSearch =
        b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCat =
        selectedCategory === "সকল" || b.category === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [ebooks, searchTerm, selectedCategory]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/45 font-bornomala">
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
            <Library className="w-3.5 h-3.5" />
            <span>ডিজিটাল ইসলামিক লাইব্রেরি</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.2] text-white">
            {siteConfig.identity.name.shortBn}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#90CAF9] to-white">
              ডিজিটাল ই-বুক লাইব্রেরি
            </span>
          </h1>

          <p className="mt-3.5 text-xs sm:text-base text-[#E3F2FD]/90 max-w-2xl mx-auto leading-relaxed">
            কুরআন ও ইসলামিক স্টাডিজের বিশুদ্ধ বইসমূহ বিনামূল্যে নমুনা পড়ে
            দেখুন এবং অনলাইনে পড়ুন ও সংগ্রহ করুন।
          </p>
        </div>
      </section>

      {/* OVERLAPPING FLOATING SEARCH & FILTER DOCK (-mt-16) */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20">
        <div className="rounded-3xl bg-white border border-[#90CAF9]/80 p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.16)] space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3.5">
            {/* Search Input */}
            <div className="relative flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="বইয়ের নাম, লেখক বা বিষয় খুঁজুন..."
                className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white pl-11 pr-4 py-3 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
              <Search className="w-4 h-4 text-[#2196F3] absolute left-4 top-1/2 -translate-y-1/2" />
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${isActive
                        ? "bg-[#0D47A1] text-white shadow-xs"
                        : "bg-[#F4F9FF] text-[#0D47A1] border border-[#90CAF9]/70 hover:bg-[#E3F2FD]"
                      }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT SECTION */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 space-y-10">
        {/* Editorial Split Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#90CAF9]/50">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>প্রামাণ্য প্রকাশনা ও গাইড বুক</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D47A1] tracking-tight">
              নির্বাচিত{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                ই-বুক সংগ্রহশালা
              </span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 max-w-md lg:text-right">
            প্রতিটি বইয়ের নমুনা পৃষ্ঠা প্রিভিউ দেখে সরাসরি ডিজিটাল সংস্করণ
            ডাউনলোড বা সংগ্রহ করুন।
          </p>
        </div>

        {/* Empty Search State */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-white border-2 border-dashed border-[#90CAF9] p-12 text-center max-w-lg mx-auto space-y-3 shadow-soft">
            <BookOpen className="w-10 h-10 text-[#2196F3] mx-auto" />
            <h3 className="text-lg font-extrabold text-[#0D47A1]">
              কোনো বই খুঁজে পাওয়া যায়নি
            </h3>
            <p className="text-xs text-slate-600">
              অন্য কোনো কীওয়ার্ড দিয়ে অনুসন্ধান করুন অথবা ফিল্টার পরিবর্তন করুন।
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("সকল");
              }}
              className="btn-outline text-xs mt-2"
            >
              সব বই দেখুন
            </button>
          </div>
        ) : (
          /* ASYMMETRIC 12-COLUMN BENTO GRID */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            {filtered.map((book) => {
              const isFree = book.price.includes("ফ্রি");

              // CARD STYLE 1: Dark Navy Spotlight Featured Book (Full 12 Cols on Desktop when index 0 & spotlight)
              if (book.isSpotlight && selectedCategory === "সকল" && !searchTerm) {
                return (
                  <article
                    key={book.id}
                    className="lg:col-span-12 group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white shadow-[0_20px_50px_-15px_rgba(13,71,161,0.3)] transition-all duration-300 hover:-translate-y-1"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-[#2196F3]/35 blur-3xl"
                    />

                    <div className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-6 p-6 sm:p-8 lg:p-10">
                      {/* Left 3D Hardcover Book Presentation (4 Cols) */}
                      <div className="lg:col-span-4 flex justify-center">
                        <div className="relative w-40 h-56 sm:w-44 sm:h-60 rounded-r-xl rounded-l-xs shadow-[12px_18px_30px_-8px_rgba(0,0,0,0.45)] overflow-hidden border border-white/25 transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-1">
                          <img
                            src={book.image}
                            alt={book.title}
                            className="w-full h-full object-cover"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/50 via-white/25 to-transparent pointer-events-none"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#072B66]/90 via-transparent to-transparent flex items-end p-3.5">
                            <span className="text-xs font-extrabold text-white leading-snug">
                              {book.title}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right Metadata & Docked Actions (8 Cols) */}
                      <div className="lg:col-span-8 space-y-5 text-center lg:text-left">
                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                          <span className="rounded-lg bg-white/15 px-3 py-1 text-xs font-extrabold text-[#90CAF9]">
                            {book.numBn} • ফিচার্ড ই-বুক
                          </span>
                          <span className="rounded-full bg-[#2196F3] px-3 py-1 text-[11px] font-bold text-white">
                            {book.category}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-[11px] font-semibold text-[#E3F2FD]">
                            <FileText className="w-3 h-3 text-[#90CAF9]" />
                            <span>{book.pages}</span>
                          </span>
                        </div>

                        <div className="space-y-2">
                          <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-snug">
                            {book.title}
                          </h3>
                          <p className="text-xs sm:text-sm font-semibold text-[#90CAF9]">
                            লেখক / সম্পাদনা: {book.author}
                          </p>
                          <p className="text-xs sm:text-sm text-[#E3F2FD]/90 max-w-2xl mx-auto lg:mx-0 leading-relaxed pt-1">
                            {book.description}
                          </p>
                        </div>

                        {/* Docked Action Bar */}
                        <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-center lg:justify-between gap-4">
                          <div>
                            <span className="text-[11px] text-[#90CAF9] block">
                              হাদিয়া / মূল্য
                            </span>
                            <span className="text-xl sm:text-2xl font-extrabold text-white">
                              {book.price}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setActiveBook(book)}
                              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 backdrop-blur-xs hover:bg-white/20 px-5 py-3 text-xs sm:text-sm font-bold text-white transition cursor-pointer"
                            >
                              <Eye className="w-4 h-4 text-[#90CAF9]" />
                              <span>নমুনা পড়ুন</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDownloadBook(book)}
                              className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-[#E3F2FD] px-6 py-3 text-xs sm:text-sm font-extrabold text-[#0D47A1] shadow-lg transition cursor-pointer"
                            >
                              <Download className="w-4 h-4 text-[#2196F3]" />
                              <span>{book.pdfUrl ? "ডাউনলোড করুন" : "সংগ্রহ করুন"}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              }

              // CARD STYLE 2 & 3: Crisp White & Tinted #F4F9FF 3D Hardcover Book Cards (4 Cols each)
              const isTinted = book.isTinted;
              return (
                <article
                  key={book.id}
                  className={`lg:col-span-4 group rounded-3xl overflow-hidden border shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] hover:border-[#2196F3] transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between ${isTinted
                      ? "bg-[#F4F9FF] border-[#90CAF9]/80"
                      : "bg-white border-[#90CAF9]/70"
                    }`}
                >
                  <div>
                    {/* 3D Book Stage */}
                    <div
                      className={`relative h-56 p-6 flex items-center justify-center overflow-hidden border-b border-[#90CAF9]/35 ${isTinted
                          ? "bg-gradient-to-b from-[#E3F2FD]/80 to-[#F4F9FF]"
                          : "bg-gradient-to-b from-[#E3F2FD]/65 to-white"
                        }`}
                    >
                      <span className="absolute top-3.5 left-3.5 rounded-full bg-white/95 border border-[#90CAF9]/70 px-2.5 py-0.5 text-[10px] font-extrabold text-[#0D47A1]">
                        {book.category}
                      </span>

                      <span className="absolute top-3.5 right-3.5 rounded-lg bg-[#0D47A1] px-2 py-0.5 text-[10px] font-extrabold text-white">
                        {book.numBn}
                      </span>

                      {/* 3D Book Mockup */}
                      <div
                        onClick={() => setActiveBook(book)}
                        className="relative mt-2 w-32 h-44 rounded-r-lg rounded-l-xs shadow-[10px_14px_24px_-6px_rgba(7,43,102,0.32)] transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-1 overflow-hidden cursor-pointer bg-[#0D47A1]"
                      >
                        <img
                          src={book.image}
                          alt={book.title}
                          className="w-full h-full object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/45 via-white/25 to-transparent pointer-events-none"
                        />
                      </div>
                    </div>

                    {/* Metadata Body */}
                    <div className="p-6 pb-4 space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#2196F3]">
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span>{book.pages} • PDF</span>
                      </div>

                      <h3 className="font-extrabold text-base sm:text-lg text-[#0D47A1] line-clamp-1 group-hover:text-[#2196F3] transition-colors">
                        {book.title}
                      </h3>

                      <p className="text-xs font-semibold text-slate-600">
                        {book.author}
                      </p>

                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed pt-0.5">
                        {book.description}
                      </p>
                    </div>
                  </div>

                  {/* Docked Price & Action Footer */}
                  <div
                    className={`px-6 py-4 border-t border-[#90CAF9]/45 flex items-center justify-between gap-2 ${isTinted ? "bg-white" : "bg-[#F4F9FF]/80"
                      }`}
                  >
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 block">
                        হাদিয়া / মূল্য
                      </span>
                      <span
                        className={`font-extrabold text-base ${isFree ? "text-emerald-600" : "text-[#0D47A1]"
                          }`}
                      >
                        {book.price}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveBook(book)}
                        className="p-2 rounded-xl border border-[#90CAF9]/80 bg-white text-[#0D47A1] hover:text-[#2196F3] hover:bg-[#E3F2FD] transition cursor-pointer"
                        title="নমুনা পড়ুন"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadBook(book)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:shadow-md transition cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{book.pdfUrl ? "ডাউনলোড" : "সংগ্রহ"}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {activeBook && (
        <div
          onClick={() => setActiveBook(null)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="rounded-3xl bg-white border border-[#90CAF9]/80 max-w-lg w-full overflow-hidden shadow-2xl"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-[#90CAF9] uppercase tracking-wider block">
                  নমুনা পৃষ্ঠা প্রিভিউ • {activeBook.category}
                </span>
                <h3 className="text-base sm:text-lg font-extrabold truncate mt-0.5">
                  {activeBook.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveBook(null)}
                className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/70 p-4 text-xs leading-relaxed space-y-2.5 text-slate-700">
                <p className="font-extrabold text-[#0D47A1] text-sm">
                  বইয়ের পরিচিতি ও তথ্য:
                </p>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded-full bg-white border border-[#90CAF9]/70 px-2.5 py-0.5 font-bold text-[#072B66]">
                    লেখক: {activeBook.author}
                  </span>
                  {activeBook.pages && (
                    <span className="rounded-full bg-white border border-[#90CAF9]/70 px-2.5 py-0.5 font-bold text-[#0D47A1]">
                      {activeBook.pages}
                    </span>
                  )}
                  {activeBook.fileSize && (
                    <span className="rounded-full bg-white border border-[#90CAF9]/70 px-2.5 py-0.5 font-bold text-[#072B66] font-ubuntu-sans">
                      {activeBook.fileSize}
                    </span>
                  )}
                </div>
                {activeBook.description ? (
                  <p className="text-slate-700 leading-relaxed pt-1">
                    {activeBook.description}
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                      <span>০১. বিশুদ্ধ মাখরাজ ও হরফের উচ্চারণ স্থানসমূহ</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                      <span>০২. গুন্নাহ ও তাজবীদের ব্যবহারিক প্রয়োগ</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                      <span>০৩. প্রতিদিনের তারতীল ও অনুশীলন চার্ট</span>
                    </p>
                  </div>
                )}
                <p className="text-emerald-700 font-bold pt-2 border-t border-[#90CAF9]/40">
                  সম্পূর্ণ বইটি পড়ার জন্য নিচের বাটনে ক্লিক করে পিডিএফ ডাউনলোড বা ওপেন করুন।
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveBook(null)}
                  className="btn-outline"
                >
                  বন্ধ করুন
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDownloadBook(activeBook);
                    setActiveBook(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-5 py-2.5 text-xs font-bold text-white shadow-md cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{activeBook.pdfUrl ? "PDF পড়ুন / ডাউনলোড" : "ডাউনলোড করুন"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}