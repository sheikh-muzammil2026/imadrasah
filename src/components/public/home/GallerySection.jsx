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
      className="py-16 sm:py-20 bg-gradient-to-b from-[#E3F2FD] via-[#F2F8FE] to-[#E3F2FD]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="section-pill">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ফটো ও ভিডিও গ্যালারি</span>
          </div>
          <h2 className="page-title-main">
            {siteConfig.identity.name.shortBn} মিডিয়া গ্যালারি
          </h2>
          <p className="page-subtitle-muted">
            আমাদের অনলাইন ক্লাস, কুরআন তিলাওয়াত, হিফজ সেশন এবং প্রাতিষ্ঠানিক কার্যক্রমের নির্বাচিত ছবি ও ভিডিওসমূহ।
          </p>
        </div>

        {/* Media Type Tabs & Category Filters */}
        {!loading && items.length > 0 && (
          <div className="flex flex-col items-center gap-3">
            <div className="inline-flex flex-wrap justify-center gap-2 bg-white p-1.5 rounded-2xl border border-[#90CAF9]/70 shadow-2xs">
              {[
                { id: "all", label: `সকল (${items.length})`, icon: Sparkles },
                { id: "image", label: `ফটো গ্যালারি (${imageCount})`, icon: Images },
                { id: "video", label: `ভিডিও গ্যালারি (${videoCount})`, icon: Video },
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
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      active
                        ? "bg-[#0D47A1] text-white shadow-xs"
                        : "text-[#0D47A1] hover:bg-[#E3F2FD]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {categories.length > 2 && (
              <div className="flex flex-wrap justify-center gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setLightboxIndex(null);
                    }}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-[#2196F3] text-white border-[#2196F3]"
                        : "bg-white text-[#0D47A1] border-[#90CAF9]/70 hover:bg-[#E3F2FD]"
                    }`}
                  >
                    {cat === "all" ? "সকল ক্যাটাগরি" : cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Content Grid */}
        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-[#2196F3]" />
            <span>গ্যালারি লোড হচ্ছে...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="card-white text-center py-12 max-w-xl mx-auto space-y-2.5 border-dashed">
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] text-[#2196F3] border border-[#90CAF9] flex items-center justify-center mx-auto">
              <Images className="w-6 h-6" />
            </div>
            <h3 className="text-base font-extrabold text-[#0D47A1]">
              শীঘ্রই নতুন ছবি ও ভিডিও যুক্ত হবে
            </h3>
            <p className="text-xs text-slate-600">
              {siteConfig.identity.name.shortBn}-এর ক্লাস ও অনুষ্ঠানের স্মরণীয় মুহূর্তগুলো অ্যাডমিন প্যানেল থেকে যুক্ত করার সাথে সাথে এখানে প্রদর্শিত হবে।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item, idx) => (
              <article
                key={item._id || item.id || idx}
                onClick={() => setLightboxIndex(idx)}
                className="group bg-white rounded-2xl border border-[#90CAF9]/65 overflow-hidden shadow-soft card-interactive cursor-pointer flex flex-col"
              >
                <div className="relative aspect-video bg-[#0D47A1]/5 overflow-hidden">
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
                    <div className="w-full h-full bg-gradient-to-br from-[#0D47A1] via-[#1355BD] to-[#2196F3] flex flex-col items-center justify-center text-white p-5 text-center">
                      <Video className="w-10 h-10 text-[#E3F2FD] mb-2" />
                      <span className="text-xs font-extrabold tracking-wide uppercase">
                        {item.provider === "facebook"
                          ? "Facebook Video"
                          : "YouTube Video"}
                      </span>
                      <span className="text-[11px] text-[#E3F2FD]/85 mt-1">
                        প্লে করতে ক্লিক করুন
                      </span>
                    </div>
                  )}

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#0D47A1]/85 text-white backdrop-blur-xs">
                      {item.type === "image"
                        ? "ফটো"
                        : item.provider === "facebook"
                        ? "Facebook"
                        : "YouTube"}
                    </span>
                    {item.category && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/90 text-[#0D47A1] backdrop-blur-xs">
                        {item.category}
                      </span>
                    )}
                  </div>

                  {/* Center Action Indicator */}
                  <div
                    className={`absolute inset-0 flex items-center justify-center transition ${
                      item.type === "video"
                        ? "bg-slate-950/25 group-hover:bg-[#0D47A1]/45"
                        : "bg-[#0D47A1]/0 group-hover:bg-[#0D47A1]/35"
                    }`}
                  >
                    <span
                      className={`w-12 h-12 rounded-full bg-white text-[#0D47A1] flex items-center justify-center shadow-lg transition transform ${
                        item.type === "video"
                          ? "scale-100 group-hover:scale-110"
                          : "opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100"
                      }`}
                    >
                      {item.type === "video" ? (
                        <Play className="w-5 h-5 fill-[#0D47A1] ml-0.5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </span>
                  </div>
                </div>

                {/* Caption Area */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-1.5">
                  <h3 className="text-sm font-extrabold text-[#0D47A1] line-clamp-1 group-hover:text-[#2196F3] transition-colors">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title || "গ্যালারি প্রিভিউ"}
          className="fixed inset-0 z-[70] bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 print:hidden"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#90CAF9]/80 max-w-4xl w-full overflow-hidden shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-3.5 border-b border-[#90CAF9]/40 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-[#0D47A1] bg-[#E3F2FD] border border-[#90CAF9]/70 px-2.5 py-0.5 rounded-full">
                    {activeLightboxItem.category || "সাধারণ"}
                  </span>
                  <span className="text-[11px] text-slate-400">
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
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#0D47A1] flex items-center justify-center shadow-lg transition cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % filteredItems.length)
                    }
                    aria-label="পরবর্তী"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#0D47A1] flex items-center justify-center shadow-lg transition cursor-pointer"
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
                className="btn-outline py-1.5 px-3 text-[11px]"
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
