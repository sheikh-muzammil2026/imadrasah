"use client";

import { useState, useMemo } from "react";
import {
  Bell,
  Plus,
  Search,
  Sparkles,
  AlertTriangle,
  Users,
  GraduationCap,
  Briefcase,
  Pencil,
  Trash2,
  X,
  Loader2,
  CheckCircle2,
  Paperclip,
  Calendar,
} from "lucide-react";
import { toast } from "react-toastify";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

const AUDIENCE_META = {
  all: { label: "সকল (শিক্ষক ও শিক্ষার্থী)", badge: "bg-[#E3F2FD] text-[#0D47A1] border-[#90CAF9]/80", icon: Users },
  teachers: { label: "শুধুমাত্র শিক্ষকবৃন্দ", badge: "bg-indigo-50 text-indigo-700 border-indigo-200", icon: Briefcase },
  students: { label: "শুধুমাত্র শিক্ষার্থীবৃন্দ", badge: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: GraduationCap },
};

const EMPTY_FORM = {
  title: "",
  description: "",
  targetAudience: "all",
  priority: "normal",
  attachmentUrl: "",
};

const toBengaliNum = (num) => {
  const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  const str = Number(num) < 10 ? `0${num}` : String(num);
  return str.replace(/\d/g, (d) => digits[Number(d)]);
};

export default function AdminNoticesClient({ initialNotices = [] }) {
  const [notices, setNotices] = useState(Array.isArray(initialNotices) ? initialNotices : []);
  const [searchTerm, setSearchTerm] = useState("");
  const [audienceFilter, setAudienceFilter] = useState("all_filter");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchNotices = async () => {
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
      console.error("Failed to reload notices:", err);
    }
  };

  const filteredNotices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return notices.filter((n) => {
      const matchesAudience =
        audienceFilter === "all_filter" || n.targetAudience === audienceFilter;
      const matchesPriority = priorityFilter === "all" || n.priority === priorityFilter;
      const matchesSearch =
        !q ||
        (n.title || "").toLowerCase().includes(q) ||
        (n.description || "").toLowerCase().includes(q);
      return matchesAudience && matchesPriority && matchesSearch;
    });
  }, [notices, searchTerm, audienceFilter, priorityFilter]);

  const urgentCount = useMemo(
    () => notices.filter((n) => n.priority === "urgent").length,
    [notices]
  );

  const openCreateModal = () => {
    setEditingNotice(null);
    setFormData(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (notice) => {
    setEditingNotice(notice);
    setFormData({
      title: notice.title || "",
      description: notice.description || "",
      targetAudience: notice.targetAudience || "all",
      priority: notice.priority || "normal",
      attachmentUrl: notice.attachmentUrl || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error("নোটিশের শিরোনাম এবং বিস্তারিত বিবরণ আবশ্যক।");
      return;
    }

    setSaving(true);
    try {
      const isEdit = Boolean(editingNotice?._id);
      const endpoint = isEdit ? `/api/notices/${editingNotice._id}` : "/api/notices";
      const res = await fetch(buildApiUrl(endpoint), {
        method: isEdit ? "PATCH" : "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(formData),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || (isEdit ? "নোটিশ হালনাগাদ হয়েছে।" : "নোটিশ প্রকাশিত হয়েছে!"));
        setModalOpen(false);
        setEditingNotice(null);
        await fetchNotices();
      } else {
        toast.error(data.message || "সংরক্ষণ করতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Save notice error:", err);
      toast.error("সার্ভার সংযোগে সমস্যা হয়েছে।");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      const res = await fetch(buildApiUrl(`/api/notices/${deleteTarget._id}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || "নোটিশ মুছে ফেলা হয়েছে।");
        setDeleteTarget(null);
        await fetchNotices();
      } else {
        toast.error(data.message || "মুছে ফেলতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Delete notice error:", err);
      toast.error("সার্ভার ত্রুটি।");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Dark Navy Editorial Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] p-6 sm:p-8 text-white shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3.5 py-1 text-[11px] font-bold text-[#E3F2FD]">
              <Sparkles className="w-3.5 h-3.5 text-[#90CAF9]" />
              <span>কেন্দ্রীয় নোটিশ ও ঘোষণা কেন্দ্র</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
              <Bell className="w-7 h-7 text-[#90CAF9] shrink-0" />
              <span>নোটিশ ব্যবস্থাপনা (Notice Board)</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#E3F2FD]/85 leading-relaxed">
              সকল শিক্ষক ও শিক্ষার্থী অথবা নির্দিষ্ট শ্রেণির জন্য জরুরি ও সাধারণ প্রাতিষ্ঠানিক নোটিশ প্রকাশ ও পরিচালনা করুন।
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="self-start lg:self-auto inline-flex items-center gap-2 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-5 py-3 text-xs sm:text-sm font-extrabold shadow-md transition cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 text-[#2196F3]" />
            <span>নতুন নোটিশ প্রকাশ করুন</span>
          </button>
        </div>
      </div>

      {/* Filters & KPI Strip */}
      <div className="rounded-3xl bg-white border border-[#90CAF9]/75 p-4 sm:p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#E3F2FD] border border-[#90CAF9]/70 px-3 py-1.5 text-xs font-extrabold text-[#0D47A1]">
            <Bell className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>মোট: {toBengaliNum(notices.length)}টি</span>
          </span>
          {urgentCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-extrabold text-rose-700">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>জরুরি: {toBengaliNum(urgentCount)}টি</span>
            </span>
          )}
          <select
            value={audienceFilter}
            onChange={(e) => setAudienceFilter(e.target.value)}
            className="rounded-xl border border-[#90CAF9] bg-[#F4F9FF] px-3 py-2 text-xs font-bold text-[#072B66] focus:outline-none focus:border-[#2196F3] cursor-pointer"
          >
            <option value="all_filter">সকল শ্রোতা (All)</option>
            <option value="all">সকল (শিক্ষক ও শিক্ষার্থী)</option>
            <option value="teachers">শুধুমাত্র শিক্ষক</option>
            <option value="students">শুধুমাত্র শিক্ষার্থী</option>
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-xl border border-[#90CAF9] bg-[#F4F9FF] px-3 py-2 text-xs font-bold text-[#072B66] focus:outline-none focus:border-[#2196F3] cursor-pointer"
          >
            <option value="all">সকল গুরুত্ব</option>
            <option value="urgent">জরুরি (Urgent)</option>
            <option value="normal">সাধারণ (Normal)</option>
          </select>
        </div>

        <div className="relative w-full lg:w-72">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="নোটিশের শিরোনাম বা বিবরণ খুঁজুন..."
            className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white pl-9 pr-4 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#2196F3]"
          />
          <Search className="w-4 h-4 text-[#2196F3] absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Notices List */}
      {filteredNotices.length === 0 ? (
        <div className="rounded-3xl bg-white border-2 border-dashed border-[#90CAF9] p-12 text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center">
            <Bell className="w-7 h-7 text-[#2196F3]" />
          </div>
          <h3 className="text-base font-extrabold text-[#072B66]">কোনো নোটিশ পাওয়া যায়নি</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            শিক্ষক ও শিক্ষার্থীদের তাৎক্ষণিক নির্দেশনা পাঠাতে নতুন নোটিশ প্রকাশ করুন।
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-primary inline-flex items-center gap-1.5 text-xs py-2.5 px-5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>প্রথম নোটিশ প্রকাশ করুন</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredNotices.map((notice, idx) => {
            const aud = AUDIENCE_META[notice.targetAudience] || AUDIENCE_META.all;
            const AudIcon = aud.icon;
            const isUrgent = notice.priority === "urgent";

            return (
              <article
                key={notice._id || notice.id}
                className={`rounded-3xl border p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4 ${
                  isUrgent
                    ? "bg-gradient-to-br from-white via-[#F4F9FF] to-rose-50/40 border-rose-300/80"
                    : "bg-white border-[#90CAF9]/75 hover:border-[#2196F3]"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#072B66] text-xs font-extrabold text-white">
                        {toBengaliNum(idx + 1)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${aud.badge}`}
                      >
                        <AudIcon className="w-3 h-3" />
                        <span>{aud.label}</span>
                      </span>
                      {isUrgent && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 text-white px-2.5 py-0.5 text-[10px] font-extrabold">
                          <AlertTriangle className="w-3 h-3" />
                          <span>জরুরি</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(notice)}
                        className="p-1.5 rounded-xl bg-[#F4F9FF] border border-[#90CAF9]/70 text-[#0D47A1] hover:bg-[#E3F2FD] transition cursor-pointer"
                        title="সম্পাদনা করুন"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(notice)}
                        className="p-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-base font-extrabold text-[#072B66] leading-snug">
                    {notice.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    {notice.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#90CAF9]/40 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>
                        {notice.createdAt
                          ? new Date(notice.createdAt).toLocaleDateString("bn-BD", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </span>
                    </span>
                    <span>প্রকাশক: <strong className="text-[#072B66]">{notice.publishedBy}</strong></span>
                  </div>

                  {notice.attachmentUrl && (
                    <a
                      href={notice.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#E3F2FD] text-[#0D47A1] hover:bg-[#0D47A1] hover:text-white px-2.5 py-1 font-bold transition"
                    >
                      <Paperclip className="w-3 h-3" />
                      <span>সংযুক্তি</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* PUBLISH / EDIT MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto border border-[#90CAF9]/80 shadow-2xl"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white flex items-center justify-between gap-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
              />
              <div className="relative z-10">
                <span className="text-[10px] font-bold text-[#90CAF9] uppercase tracking-wider">
                  {editingNotice ? "নোটিশ সম্পাদনা" : "নতুন প্রাতিষ্ঠানিক নোটিশ"}
                </span>
                <h2 className="text-lg font-extrabold text-white">
                  {editingNotice ? editingNotice.title : "নোটিশ তৈরি ও প্রকাশ করুন"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="relative z-10 p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="block font-bold text-[#072B66]">
                  নোটিশের শিরোনাম <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="যেমন: পবিত্র রমজান মাসের বিশেষ ক্লাস সময়সূচি সংক্রান্ত বিজ্ঞপ্তি"
                  className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#2196F3]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-[#072B66]">কারা দেখতে পারবেন (Target)</label>
                  <select
                    value={formData.targetAudience}
                    onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                    className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white px-3.5 py-2.5 font-bold text-[#072B66] focus:outline-none focus:border-[#2196F3]"
                  >
                    <option value="all">সকল (শিক্ষক ও শিক্ষার্থী)</option>
                    <option value="teachers">শুধুমাত্র শিক্ষকবৃন্দ (Teachers)</option>
                    <option value="students">শুধুমাত্র শিক্ষার্থীবৃন্দ (Students)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-[#072B66]">গুরুত্ব (Priority)</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white px-3.5 py-2.5 font-bold text-[#072B66] focus:outline-none focus:border-[#2196F3]"
                  >
                    <option value="normal">সাধারণ নোটিশ (Normal)</option>
                    <option value="urgent">জরুরি নোটিশ (Urgent)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-[#072B66]">
                  বিস্তারিত বিবরণ <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={5}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="নোটিশের পূর্ণ বিবরণ ও নির্দেশনা এখানে লিখুন..."
                  className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#2196F3]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-[#072B66]">
                  সংযুক্তি / PDF লিংক (ঐচ্ছিক)
                </label>
                <input
                  type="url"
                  value={formData.attachmentUrl}
                  onChange={(e) => setFormData({ ...formData, attachmentUrl: e.target.value })}
                  placeholder="https://... (ঐচ্ছিক)"
                  className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white px-3.5 py-2.5 font-ubuntu-sans text-slate-800 focus:outline-none focus:border-[#2196F3]"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-xl border border-[#90CAF9] text-[#0D47A1] hover:bg-[#E3F2FD] font-bold transition cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] text-white font-extrabold shadow-md hover:opacity-95 transition cursor-pointer disabled:opacity-60"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>{editingNotice ? "হালনাগাদ করুন" : "নোটিশ প্রকাশ করুন"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-sm w-full p-6 border border-[#90CAF9]/80 shadow-2xl space-y-4 text-center"
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-[#072B66]">নোটিশটি মুছে ফেলবেন?</h3>
              <p className="text-xs text-slate-600">
                &ldquo;{deleteTarget.title}&rdquo; স্থায়ীভাবে মুছে ফেলা হবে।
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="px-4 py-2 rounded-xl border border-[#90CAF9] text-[#0D47A1] font-bold text-xs cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>স্থায়ীভাবে মুছুন</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
