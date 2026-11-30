"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useEffect, useMemo } from "react";
import {
  Images,
  Video,
  Play,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Loader2,
  Maximize2,
  Film,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

export default function GallerySection() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all"); // "all" | "image" | "video"
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadGallery() {
      try {
        const res = await fetch("/api/gallery", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (active && res.ok && data.success && Array.isArray(data.items)) {
          setItems(data.items);
        }
      } catch {
        // Graceful empty state
      } finally {
        if (active) setLoading(false);
      }
    }
    loadGallery();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set();
    items.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return ["all", ...Array.from(set)];
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesTab = activeTab === "all" || item.type === activeTab;
      const matchesCat =
        selectedCategory === "all" || item.category === selectedCategory;
      return matchesTab && matchesCat;
    });
  }, [items, activeTab, selectedCategory]);

  const activeLightboxItem =
    lightboxIndex !== null && filteredItems[lightboxIndex]
      ? filteredItems[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((idx) =>
          idx === null ? null : (idx + 1) % filteredItems.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((idx) =>
          idx === null
            ? null
            : (idx - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxIndex, filteredItems.length]);

  const imageCount = items.filter((i) => i.type === "image").length;
  const videoCount = items.filter((i) => i.type === "video").length;

  return (
    <section
      id="gallery"
      className="relative overflow-hidden py-16 sm:py-22 bg-gradient-to-b from-white via-[#F4F9FF] to-[#E3F2FD]/65 border-t border-[#90CAF9]/40 scroll-mt-20"
    >
      {/* Subtle Ambient Mesh Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-12 h-80 w-80 rounded-full bg-[#2196F3]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 right-12 h-80 w-80 rounded-full bg-[#0D47A1]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-9">
        {/* Editorial Split Header + Media Type Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>ফটো ও ভিডিও গ্যালারি</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] tracking-tight leading-tight">
              {siteConfig.identity.name.shortBn}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                মিডিয়া গ্যালারি
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              আমাদের অনলাইন ক্লাস, কুরআন তিলাওয়াত, হিফজ সেশন এবং প্রাতিষ্ঠানিক
              কার্যক্রমের নির্বাচিত ছবি ও ভিডিওসমূহ।
            </p>
          </div>

          {/* Segmented Media Type Tabs */}
          {!loading && items.length > 0 && (
            <div className="inline-flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-[#90CAF9]/80 shadow-xs self-start lg:self-auto">
              {[
                { id: "all", label: `সকল (${items.length})`, icon: Sparkles },
                { id: "image", label: `ফটো (${imageCount})`, icon: Images },
                { id: "video", label: `ভিডিও (${videoCount})`, icon: Video },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setLightboxIndex(null);
                    }}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${active
                        ? "bg-gradient-to-r from-[#0D47A1] to-[#2196F3] text-white shadow-sm"
                        : "text-[#0D47A1] hover:bg-[#E3F2FD]/70"
                      }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Category Filter Strip */}
        {!loading && items.length > 0 && categories.length > 2 && (
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setLightboxIndex(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all duration-200 cursor-pointer ${isSelected
                      ? "bg-[#0D47A1] text-white border-[#0D47A1] shadow-2xs"
                      : "bg-white text-[#0D47A1] border-[#90CAF9]/70 hover:bg-[#E3F2FD]"
                    }`}
                >
                  {cat === "all" ? "সকল ক্যাটাগরি" : cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Content Grid */}
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-xs font-semibold text-slate-500">
            <div className="w-11 h-11 rounded-2xl bg-white border border-[#90CAF9]/70 flex items-center justify-center shadow-xs">
              <Loader2 className="w-5 h-5 animate-spin text-[#2196F3]" />
            </div>
            <span>মিডিয়া গ্যালারি লোড হচ্ছে...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-3xl bg-white border-2 border-dashed border-[#90CAF9] text-center py-14 px-6 max-w-xl mx-auto space-y-3 shadow-soft">
            <div className="w-14 h-14 rounded-2xl bg-[#E3F2FD] text-[#2196F3] border border-[#90CAF9] flex items-center justify-center mx-auto">
              <Images className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-extrabold text-[#0D47A1]">
              শীঘ্রই নতুন ছবি ও ভিডিও যুক্ত হবে
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {siteConfig.identity.name.shortBn}-এর ক্লাস ও অনুষ্ঠানের স্মরণীয়
              মুহূর্তগুলো অ্যাডমিন প্যানেল থেকে যুক্ত করার সাথে সাথে এখানে
              প্রদর্শিত হবে।
            </p>
          </div>
        ) : (
          /* BENTO MOSAIC GRID: Repeating 5-card architectural rhythm */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 items-stretch">
            {filteredItems.map((item, idx) => {
              const patternPos = idx % 5;
              const isHeroFeature = patternPos === 0; // Wide 7-col Cinema Overlay Card
              const isNavySpotlight = patternPos === 1; // 5-col Deep Royal Navy Card

              const colSpanClass = isHeroFeature
                ? "md:col-span-2 lg:col-span-7"
                : isNavySpotlight
                  ? "md:col-span-2 lg:col-span-5"
                  : "md:col-span-1 lg:col-span-4";

              // STYLE 1: Wide Cinema Overlay Showcase Card
              if (isHeroFeature) {
                return (
                  <article
                    key={item._id || item.id || idx}
                    onClick={() => setLightboxIndex(idx)}
                    className={`${colSpanClass} group relative min-h-[300px] sm:min-h-[360px] rounded-3xl overflow-hidden border border-[#90CAF9]/80 shadow-[0_18px_45px_-15px_rgba(13,71,161,0.18)] cursor-pointer bg-[#072B66]`}
                  >
                    {item.type === "image" ? (
                      <img
                        src={item.url}
                        alt={item.title || "Gallery photo"}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : item.thumbnailUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title || "Gallery video"}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#2196F3] flex items-center justify-center">
                        <Film className="w-16 h-16 text-white/25" />
                      </div>
                    )}

                    {/* Rich Bottom Gradient Overlay */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#072B66]/95 via-[#072B66]/35 to-black/15 transition-opacity duration-300"
                    />

                    {/* Top Bar Badges */}
                    <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#2196F3] text-white shadow-sm">
                          {item.type === "image"
                            ? "ফিচার্ড ফটো"
                            : item.provider === "facebook"
                              ? "Facebook ভিডিও"
                              : "YouTube ভিডিও"}
                        </span>
                        {item.category && (
                          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/95 text-[#0D47A1] backdrop-blur-md">
                            {item.category}
                          </span>
                        )}
                      </div>

                      <span className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:bg-white group-hover:text-[#0D47A1]">
                        {item.type === "video" ? (
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        ) : (
                          <Maximize2 className="w-4 h-4" />
                        )}
                      </span>
                    </div>

                    {/* Bottom Overlay Caption */}
                    <div className="absolute bottom-0 inset-x-0 z-10 p-5 sm:p-7 space-y-1.5">
                      <h3 className="text-lg sm:text-2xl font-extrabold text-white leading-snug group-hover:text-[#90CAF9] transition-colors line-clamp-1">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-xs sm:text-sm text-[#E3F2FD]/85 line-clamp-2 max-w-2xl leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </article>
                );
              }

              // STYLE 2: Deep Architectural Navy Spotlight Card
              if (isNavySpotlight) {
                return (
                  <article
                    key={item._id || item.id || idx}
                    onClick={() => setLightboxIndex(idx)}
                    className={`${colSpanClass} group relative rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-5 sm:p-6 shadow-[0_18px_45px_-15px_rgba(13,71,161,0.28)] cursor-pointer flex flex-col justify-between overflow-hidden transition-all duration-300 hover:-translate-y-1`}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
                    />

                    <div className="relative space-y-4">
                      {/* Inset Media Frame */}
                      <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/20 bg-[#072B66] shadow-md">
                        {item.type === "image" ? (
                          <img
                            src={item.url}
                            alt={item.title || "Gallery photo"}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : item.thumbnailUrl ? (
                          <img
                            src={item.thumbnailUrl}
                            alt={item.title || "Gallery video"}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-white p-4 text-center">
                            <Video className="w-9 h-9 text-[#90CAF9] mb-1.5" />
                            <span className="text-xs font-extrabold uppercase tracking-wider">
                              {item.provider === "facebook"
                                ? "Facebook Video"
                                : "YouTube Video"}
                            </span>
                          </div>
                        )}

                        <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-slate-950/40 transition flex items-center justify-center">
                          <span
                            className={`w-11 h-11 rounded-full bg-white text-[#0D47A1] flex items-center justify-center shadow-lg transition-transform duration-300 ${item.type === "video"
                                ? "scale-100 group-hover:scale-110"
                                : "opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100"
                              }`}
                          >
                            {item.type === "video" ? (
                              <Play className="w-4 h-4 fill-[#0D47A1] ml-0.5" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Badges & Title */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#2196F3] text-white">
                            {item.type === "image"
                              ? "ফটো"
                              : item.provider === "facebook"
                                ? "Facebook"
                                : "YouTube"}
                          </span>
                          {item.category && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/15 text-[#E3F2FD] border border-white/15">
                              {item.category}
                            </span>
                          )}
                        </div>

                        <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug line-clamp-1 group-hover:text-[#90CAF9] transition-colors">
                          {item.title}
                        </h3>
                        {item.description && (
                          <p className="text-xs text-[#E3F2FD]/85 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              }

              // STYLE 3: Crisp Modern Editorial Card (4-Column Row)
              return (
                <article
                  key={item._id || item.id || idx}
                  onClick={() => setLightboxIndex(idx)}
                  className={`${colSpanClass} group bg-white rounded-3xl border border-[#90CAF9]/70 p-4 shadow-[0_14px_32px_-15px_rgba(13,71,161,0.12)] hover:border-[#2196F3] hover:shadow-[0_20px_40px_-15px_rgba(33,150,243,0.2)] transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between`}
                >
                  <div>
                    <div className="relative aspect-video rounded-2xl bg-[#E3F2FD]/60 overflow-hidden border border-[#90CAF9]/40">
                      {item.type === "image" ? (
                        <img
                          src={item.url}
                          alt={item.title || "Gallery photo"}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                      ) : item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title || "Gallery video"}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#0D47A1] via-[#1355BD] to-[#2196F3] flex flex-col items-center justify-center text-white p-4 text-center">
                          <Video className="w-9 h-9 text-[#E3F2FD] mb-1.5" />
                          <span className="text-[11px] font-extrabold tracking-wide uppercase">
                            {item.provider === "facebook"
                              ? "Facebook Video"
                              : "YouTube Video"}
                          </span>
                        </div>
                      )}

                      {/* Top Badges */}
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#0D47A1]/90 text-white backdrop-blur-xs">
                          {item.type === "image"
                            ? "ফটো"
                            : item.provider === "facebook"
                              ? "Facebook"
                              : "YouTube"}
                        </span>
                        {item.category && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/95 text-[#0D47A1] backdrop-blur-xs">
                            {item.category}
                          </span>
                        )}
                      </div>

                      {/* Center Action Indicator */}
                      <div
                        className={`absolute inset-0 flex items-center justify-center transition ${item.type === "video"
                            ? "bg-slate-950/25 group-hover:bg-[#0D47A1]/45"
                            : "bg-[#0D47A1]/0 group-hover:bg-[#0D47A1]/35"
                          }`}
                      >
                        <span
                          className={`w-11 h-11 rounded-full bg-white text-[#0D47A1] flex items-center justify-center shadow-lg transition transform ${item.type === "video"
                              ? "scale-100 group-hover:scale-110"
                              : "opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100"
                            }`}
                        >
                          {item.type === "video" ? (
                            <Play className="w-4 h-4 fill-[#0D47A1] ml-0.5" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Caption Area */}
                    <div className="pt-4 px-1 space-y-1.5">
                      <h3 className="text-sm sm:text-base font-extrabold text-[#0D47A1] line-clamp-1 group-hover:text-[#2196F3] transition-colors">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title || "গ্যালারি প্রিভিউ"}
          className="fixed inset-0 z-[70] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 print:hidden"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="bg-white rounded-3xl border border-[#90CAF9]/80 max-w-4xl w-full overflow-hidden shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 bg-gradient-to-r from-[#F4F9FF] to-white border-b border-[#90CAF9]/40 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-[#0D47A1] bg-[#E3F2FD] border border-[#90CAF9]/70 px-2.5 py-0.5 rounded-full">
                    {activeLightboxItem.category || "সাধারণ"}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {lightboxIndex + 1} / {filteredItems.length}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#0D47A1] truncate mt-1">
                  {activeLightboxItem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="বন্ধ করুন"
                className="p-2 rounded-xl text-slate-500 hover:text-[#0D47A1] hover:bg-[#E3F2FD] transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Media Player / Image */}
            <div className="relative bg-slate-950 flex items-center justify-center">
              {activeLightboxItem.type === "image" ? (
                <img
                  src={activeLightboxItem.url}
                  alt={activeLightboxItem.title}
                  className="max-h-[68vh] w-auto object-contain"
                />
              ) : (
                <div className="w-full aspect-video">
                  <iframe
                    src={activeLightboxItem.embedUrl}
                    title={activeLightboxItem.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              )}

              {/* Prev / Next Controls */}
              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredItems.length) %
                        filteredItems.length
                      )
                    }
                    aria-label="পূর্ববর্তী"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#0D47A1] flex items-center justify-center shadow-lg transition cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % filteredItems.length)
                    }
                    aria-label="পরবর্তী"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#0D47A1] flex items-center justify-center shadow-lg transition cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 bg-white flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600">
                {activeLightboxItem.description ||
                  `${siteConfig.identity.name.bn} — গ্যালারি`}
              </p>
              <a
                href={activeLightboxItem.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] bg-[#F4F9FF] hover:bg-[#E3F2FD] text-[#0D47A1] font-bold py-1.5 px-3.5 text-[11px] transition"
              >
                <span>মূল লিংকে দেখুন</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}