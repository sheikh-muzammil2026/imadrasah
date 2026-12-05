"use client";

import { useState, useMemo } from "react";
import {
  Bell,
  Sparkles,
  AlertTriangle,
  Calendar,
  Paperclip,
  CheckCheck,
  Search,
  RefreshCw,
} from "lucide-react";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

const toBengaliNum = (num) => {
  const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  const str = Number(num) < 10 ? `0${num}` : String(num);
  return str.replace(/\d/g, (d) => digits[Number(d)]);
};

export default function RoleNoticeBoardClient({
  role = "student",
  initialNotices = [],
}) {
  const storageKey = `qn_read_notices_${role}`;
  const [notices, setNotices] = useState(Array.isArray(initialNotices) ? initialNotices : []);
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [refreshing, setRefreshing] = useState(false);

  const [readIds, setReadIds] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const persistReadIds = (nextIds) => {
    setReadIds(nextIds);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(storageKey, JSON.stringify(nextIds));
      } catch {
        // Ignore storage errors
      }
    }
  };

  const markAsRead = (id) => {
    if (!id || readIds.includes(id)) return;
    persistReadIds([...readIds, id]);
  };

  const markAllAsRead = () => {
    const allIds = notices.map((n) => String(n._id || n.id)).filter(Boolean);
    persistReadIds(Array.from(new Set([...readIds, ...allIds])));
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch(buildApiUrl("/api/notices"), {
        headers: buildClientAuthHeaders(),
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.notices)) {
        setNotices(data.notices);
      }
    } catch (err) {
      console.error("Failed to refresh notices:", err);
    } finally {
      setRefreshing(false);
    }
  };

  const unreadCount = useMemo(
    () => notices.filter((n) => !readIds.includes(String(n._id || n.id))).length,
    [notices, readIds]
  );

  const latestSpotlight = useMemo(() => {
    if (notices.length === 0) return null;
    const latestUrgent = notices.find((n) => n.priority === "urgent");
    return latestUrgent || notices[0];
  }, [notices]);

  const filteredNotices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return notices.filter((n) => {
      const matchesPriority = priorityFilter === "all" || n.priority === priorityFilter;
      const matchesSearch =
        !q ||
        (n.title || "").toLowerCase().includes(q) ||
        (n.description || "").toLowerCase().includes(q);
      return matchesPriority && matchesSearch;
    });
  }, [notices, searchTerm, priorityFilter]);

  const isTeacher = role === "teacher";

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Dark Navy Editorial Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] p-6 sm:p-8 text-white shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3.5 py-1 text-[11px] font-bold text-[#E3F2FD]">
              <Sparkles className="w-3.5 h-3.5 text-[#90CAF9]" />
              <span>{isTeacher ? "শিক্ষক প্যানেল নোটিশবোর্ড" : "শিক্ষার্থী প্যানেল নোটিশবোর্ড"}</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
              <Bell className="w-7 h-7 text-[#90CAF9] shrink-0" />
              <span>প্রাতিষ্ঠানিক নোটিশবোর্ড</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#E3F2FD]/85 leading-relaxed">
              প্রশাসন কর্তৃক প্রকাশিত সকল জরুরি ও সাধারণ ঘোষণা, ক্লাস রুটিন আপডেট এবং নির্দেশনাবলি এখানে নিয়মিত দেখুন।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-4 py-2.5 text-xs font-extrabold shadow-sm transition cursor-pointer"
              >
                <CheckCheck className="w-4 h-4 text-[#2196F3]" />
                <span>সব পঠিত চিহ্নিত করুন ({toBengaliNum(unreadCount)})</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-4 py-2.5 text-xs font-bold text-white transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>রিফ্রেশ</span>
            </button>
          </div>
        </div>
      </div>

      {/* Latest / Urgent Spotlight Card */}
      {latestSpotlight && (
        <div
          onClick={() => markAsRead(String(latestSpotlight._id || latestSpotlight.id))}
          className={`rounded-3xl border p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.16)] transition cursor-pointer ${
            latestSpotlight.priority === "urgent"
              ? "bg-gradient-to-r from-rose-50 via-white to-[#F4F9FF] border-rose-300"
              : "bg-gradient-to-r from-[#E3F2FD]/80 via-white to-[#F4F9FF] border-[#90CAF9]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-extrabold ${
                  latestSpotlight.priority === "urgent"
                    ? "bg-rose-600 text-white"
                    : "bg-[#0D47A1] text-white"
                }`}
              >
                {latestSpotlight.priority === "urgent" ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>সর্বশেষ জরুরি ঘোষণা</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-[#90CAF9]" />
                    <span>সর্বশেষ প্রকাশিত নোটিশ</span>
                  </>
                )}
              </span>
              {!readIds.includes(String(latestSpotlight._id || latestSpotlight.id)) && (
                <span className="rounded-full bg-[#2196F3] text-white px-2.5 py-0.5 text-[10px] font-extrabold">
                  নতুন / অপঠিত
                </span>
              )}
            </div>
            <span className="text-[11px] font-semibold text-slate-500">
              {latestSpotlight.createdAt
                ? new Date(latestSpotlight.createdAt).toLocaleDateString("bn-BD", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : ""}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#072B66]">
            {latestSpotlight.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mt-1.5 whitespace-pre-line">
            {latestSpotlight.description}
          </p>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="rounded-3xl bg-white border border-[#90CAF9]/75 p-4 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.1)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: `সকল নোটিশ (${toBengaliNum(notices.length)})` },
            { id: "urgent", label: "শুধু জরুরি" },
            { id: "normal", label: "সাধারণ" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPriorityFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                priorityFilter === tab.id
                  ? "bg-[#0D47A1] text-white shadow-xs"
                  : "bg-[#F4F9FF] text-[#072B66] border border-[#90CAF9]/70 hover:bg-[#E3F2FD]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="নোটিশ খুঁজুন..."
            className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white pl-9 pr-4 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#2196F3]"
          />
          <Search className="w-4 h-4 text-[#2196F3] absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Chronological Notice Cards */}
      {filteredNotices.length === 0 ? (
        <div className="rounded-3xl bg-white border-2 border-dashed border-[#90CAF9] p-12 text-center space-y-2.5">
          <Bell className="w-10 h-10 text-[#90CAF9] mx-auto" />
          <h3 className="text-base font-extrabold text-[#072B66]">এই মুহূর্তে কোনো নোটিশ নেই</h3>
          <p className="text-xs text-slate-500">
            প্রশাসন নতুন কোনো নোটিশ প্রকাশ করলে এখানে তাৎক্ষণিকভাবে প্রদর্শিত হবে।
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNotices.map((notice, idx) => {
            const idStr = String(notice._id || notice.id);
            const isUnread = !readIds.includes(idStr);
            const isUrgent = notice.priority === "urgent";

            return (
              <article
                key={idStr}
                onClick={() => markAsRead(idStr)}
                className={`rounded-3xl border p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer space-y-3 ${
                  isUnread
                    ? "bg-white border-[#2196F3] ring-1 ring-[#2196F3]/20"
                    : "bg-white/95 border-[#90CAF9]/70 hover:border-[#2196F3]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#072B66] text-xs font-extrabold text-white">
                      {toBengaliNum(idx + 1)}
                    </span>
                    {isUrgent ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 text-white px-2.5 py-0.5 text-[10px] font-extrabold">
                        <AlertTriangle className="w-3 h-3" />
                        <span>জরুরি</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9]/70 px-2.5 py-0.5 text-[10px] font-bold">
                        <span>সাধারণ নোটিশ</span>
                      </span>
                    )}
                    {isUnread && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#2196F3] text-white px-2.5 py-0.5 text-[10px] font-extrabold">
                        নতুন
                      </span>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <Calendar className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>
                      {notice.createdAt
                        ? new Date(notice.createdAt).toLocaleDateString("bn-BD", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : "—"}
                    </span>
                  </span>
                </div>

                <h3 className="text-base font-extrabold text-[#072B66] leading-snug">
                  {notice.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {notice.description}
                </p>

                <div className="pt-2.5 border-t border-[#90CAF9]/35 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>
                    প্রকাশক: <strong className="text-[#072B66]">{notice.publishedBy || "প্রশাসন"}</strong>
                  </span>
                  {notice.attachmentUrl && (
                    <a
                      href={notice.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#E3F2FD] hover:bg-[#0D47A1] text-[#0D47A1] hover:text-white px-3 py-1.5 font-bold transition"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>সংযুক্তি দেখুন</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
