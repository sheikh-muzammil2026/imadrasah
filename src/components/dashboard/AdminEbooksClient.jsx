"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Library,
  Plus,
  Search,
  FileText,
  UploadCloud,
  Link2,
  Image as ImageIcon,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  Loader2,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Download,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

const DEFAULT_COVER =
  "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop";

const EBOOK_CATEGORIES = [
  "তাজবীদ ও মাখরাজ",
  "তাফসীর ও কুরআন অনুবাদ",
  "হাদীস ও সুন্নাহ",
  "ফিকহ ও মাসআলা",
  "আকীদা ও আখলাক",
  "নাহু ও ছরফ (আরবি ভাষা)",
  "সীরাত ও ইতিহাস",
  "দোয়া ও যিকির",
  "শিশুদের কুরআনিক শিক্ষা",
  "কুরআন শিক্ষা",
];

const EMPTY_FORM = {
  title: "",
  author: siteConfig.ebookAuthors?.educationPanel || `${siteConfig.identity.name.bn} শিক্ষা প্যানেল`,
  category: EBOOK_CATEGORIES[0],
  description: "",
  coverImage: "",
  coverPublicId: null,
  pdfUrl: "",
  pdfPublicId: null,
  fileSize: "",
  pages: "",
  price: "ফ্রি",
};

const toBengaliNum = (num) => {
  const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  const str = Number(num) < 10 ? `0${num}` : String(num);
  return str.replace(/\d/g, (d) => digits[Number(d)]);
};

export default function AdminEbooksClient({ initialEbooks = [] }) {
  const [ebooks, setEbooks] = useState(Array.isArray(initialEbooks) ? initialEbooks : []);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [pdfMode, setPdfMode] = useState("upload"); // "upload" | "link"
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const pdfInputRef = useRef(null);
  const coverInputRef = useRef(null);

  const fetchEbooks = async () => {
    try {
      const res = await fetch(buildApiUrl("/api/ebooks"), {
        headers: buildClientAuthHeaders(),
        cache: "no-store",
      });
      const data = await res.json().catch(() => []);
      if (Array.isArray(data)) {
        setEbooks(data);
      }
    } catch (err) {
      console.error("Failed to reload ebooks:", err);
    }
  };

  const categoriesInUse = useMemo(() => {
    const set = new Set(EBOOK_CATEGORIES);
    ebooks.forEach((b) => {
      if (b?.category) set.add(b.category);
    });
    return Array.from(set);
  }, [ebooks]);

  const filteredEbooks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return ebooks.filter((b) => {
      const matchesCat = categoryFilter === "all" || b.category === categoryFilter;
      const matchesQ =
        !q ||
        (b.title || "").toLowerCase().includes(q) ||
        (b.author || "").toLowerCase().includes(q) ||
        (b.category || "").toLowerCase().includes(q) ||
        (b.description || "").toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [ebooks, searchTerm, categoryFilter]);

  const openCreateModal = () => {
    setEditingBook(null);
    setFormData(EMPTY_FORM);
    setPdfMode("upload");
    setModalOpen(true);
  };

  const openEditModal = (book) => {
    setEditingBook(book);
    setFormData({
      title: book.title || "",
      author: book.author || EMPTY_FORM.author,
      category: book.category || EBOOK_CATEGORIES[0],
      description: book.description || "",
      coverImage: book.coverImage || book.image || "",
      coverPublicId: book.coverPublicId || null,
      pdfUrl: book.pdfUrl || "",
      pdfPublicId: book.pdfPublicId || null,
      fileSize: book.fileSize || "",
      pages: book.pages || "",
      price: book.price || "ফ্রি",
    });
    setPdfMode(book.pdfPublicId ? "upload" : "link");
    setModalOpen(true);
  };

  const handlePdfFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
      toast.error("শুধুমাত্র পিডিএফ (.pdf) ফাইল আপলোড করা যাবে।");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("পিডিএফ ফাইলের আকার সর্বোচ্চ ১০ মেগাবাইট হতে পারবে।");
      return;
    }

    setUploadingPdf(true);
    try {
      const fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("ফাইল পড়া সম্ভব হয়নি।"));
        reader.readAsDataURL(file);
      });

      const res = await fetch(buildApiUrl("/api/ebooks/upload-pdf"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          fileData,
          fileName: file.name,
          fileSize: file.size,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.url) {
        setFormData((prev) => ({
          ...prev,
          pdfUrl: data.url,
          pdfPublicId: data.publicId || null,
          fileSize: data.fileSize || prev.fileSize,
        }));
        toast.success("পিডিএফ ফাইল সফলভাবে আপলোড হয়েছে!");
      } else {
        toast.error(data.message || "পিডিএফ আপলোড ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("PDF upload error:", err);
      toast.error("পিডিএফ আপলোড করতে সমস্যা হয়েছে।");
    } finally {
      setUploadingPdf(false);
      if (pdfInputRef.current) pdfInputRef.current.value = "";
    }
  };

  const handleCoverFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      toast.error("শুধুমাত্র JPG, PNG অথবা WebP ছবি আপলোড করা যাবে।");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("কভার ছবির আকার সর্বোচ্চ ৫ মেগাবাইট হতে পারবে।");
      return;
    }

    setUploadingCover(true);
    try {
      const fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("ছবি পড়া সম্ভব হয়নি।"));
        reader.readAsDataURL(file);
      });

      const res = await fetch(buildApiUrl("/api/ebooks/upload-cover"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ fileData, fileSize: file.size }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.url) {
        setFormData((prev) => ({
          ...prev,
          coverImage: data.url,
          coverPublicId: data.publicId || null,
        }));
        toast.success("কভার ছবি সফলভাবে আপলোড হয়েছে!");
      } else {
        toast.error(data.message || "কভার ছবি আপলোড ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Cover upload error:", err);
      toast.error("কভার ছবি আপলোড করতে সমস্যা হয়েছে।");
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error("ই-বুকের শিরোনাম আবশ্যক।");
      return;
    }
    if (!formData.pdfUrl.trim()) {
      toast.error("অনুগ্রহ করে PDF ফাইল আপলোড করুন অথবা ডাউনলোড লিংক দিন।");
      return;
    }

    setSaving(true);
    try {
      const isEdit = Boolean(editingBook?._id);
      const endpoint = isEdit ? `/api/ebooks/${editingBook._id}` : "/api/ebooks";
      const res = await fetch(buildApiUrl(endpoint), {
        method: isEdit ? "PATCH" : "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          ...formData,
          coverImage: formData.coverImage.trim() || DEFAULT_COVER,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || (isEdit ? "ই-বুক হালনাগাদ হয়েছে।" : "নতুন ই-বুক প্রকাশিত হয়েছে!"));
        setModalOpen(false);
        setEditingBook(null);
        await fetchEbooks();
      } else {
        toast.error(data.message || "সংরক্ষণ করতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Save ebook error:", err);
      toast.error("সার্ভার সংযোগে সমস্যা হয়েছে।");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      const res = await fetch(buildApiUrl(`/api/ebooks/${deleteTarget._id}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || "ই-বুকটি মুছে ফেলা হয়েছে।");
        setDeleteTarget(null);
        await fetchEbooks();
      } else {
        toast.error(data.message || "মুছে ফেলতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Delete ebook error:", err);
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
              <span>ডিজিটাল ইসলামিক লাইব্রেরি</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
              <Library className="w-7 h-7 text-[#90CAF9] shrink-0" />
              <span>ই-বুক লাইব্রেরি ব্যবস্থাপনা</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#E3F2FD]/85 leading-relaxed">
              নতুন পিডিএফ ই-বুক আপলোড বা বাহ্যিক লিংক যুক্ত করুন — প্রকাশিত বইগুলো স্বয়ংক্রিয়ভাবে হোমপেজ ও পাবলিক ই-বুক লাইব্রেরিতে প্রদর্শিত হবে।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/ebooks"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-4 py-2.5 text-xs font-bold text-white transition"
            >
              <ExternalLink className="w-4 h-4 text-[#90CAF9]" />
              <span>পাবলিক লাইব্রেরি দেখুন</span>
            </Link>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-5 py-2.5 text-xs sm:text-sm font-extrabold shadow-md transition cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#2196F3]" />
              <span>নতুন ই-বুক যুক্ত করুন</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-3xl bg-white border border-[#90CAF9]/75 p-4 sm:p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#E3F2FD] border border-[#90CAF9]/70 px-3 py-1.5 text-xs font-extrabold text-[#0D47A1]">
            <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>মোট ই-বুক: {toBengaliNum(ebooks.length)}টি</span>
          </span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-[#90CAF9] bg-[#F4F9FF] px-3.5 py-2 text-xs font-bold text-[#072B66] focus:outline-none focus:border-[#2196F3] cursor-pointer"
          >
            <option value="all">সকল ক্যাটাগরি</option>
            {categoriesInUse.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full md:w-72">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="বইয়ের নাম, লেখক বা বিভাগ খুঁজুন..."
            className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white pl-9 pr-4 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#2196F3]"
          />
          <Search className="w-4 h-4 text-[#2196F3] absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* E-Books Grid */}
      {filteredEbooks.length === 0 ? (
        <div className="rounded-3xl bg-white border-2 border-dashed border-[#90CAF9] p-12 text-center space-y-3 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.1)]">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center">
            <Library className="w-7 h-7 text-[#2196F3]" />
          </div>
          <h3 className="text-base font-extrabold text-[#072B66]">
            কোনো ই-বুক পাওয়া যায়নি
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            নতুন পিডিএফ ই-বুক আপলোড করুন অথবা বাহ্যিক ডাউনলোড লিংক যুক্ত করে আপনার ডিজিটাল লাইব্রেরি সমৃদ্ধ করুন।
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-primary inline-flex items-center gap-1.5 text-xs py-2.5 px-5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>প্রথম ই-বুক যুক্ত করুন</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredEbooks.map((book, idx) => (
            <article
              key={book._id || book.id}
              className="rounded-3xl bg-white border border-[#90CAF9]/75 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] hover:border-[#2196F3] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 bg-gradient-to-br from-[#072B66] to-[#0D47A1] overflow-hidden">
                  <img
                    src={book.coverImage || book.image || DEFAULT_COVER}
                    alt={book.title}
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#072B66]/90 via-[#072B66]/20 to-transparent" />
                  <span className="absolute top-3 left-3 rounded-full bg-white/95 text-[#072B66] border border-[#90CAF9]/80 px-2.5 py-0.5 text-[10px] font-extrabold">
                    {toBengaliNum(idx + 1)} • {book.category}
                  </span>
                  <span className="absolute top-3 right-3 rounded-full bg-[#2196F3] text-white px-2.5 py-0.5 text-[10px] font-extrabold">
                    {book.price || "ফ্রি"}
                  </span>
                  <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                    <h3 className="font-extrabold text-sm sm:text-base leading-snug line-clamp-1">
                      {book.title}
                    </h3>
                    <p className="text-[11px] text-[#E3F2FD]/85 truncate">
                      লেখক: {book.author}
                    </p>
                  </div>
                </div>

                <div className="p-5 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    {book.pages && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#F4F9FF] border border-[#90CAF9]/60 px-2.5 py-1 font-bold text-[#0D47A1]">
                        <FileText className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>{book.pages}</span>
                      </span>
                    )}
                    {book.fileSize && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#E3F2FD]/70 border border-[#90CAF9]/60 px-2.5 py-1 font-bold text-[#072B66] font-ubuntu-sans">
                        <span>{book.fileSize}</span>
                      </span>
                    )}
                  </div>
                  {book.description && (
                    <p className="text-slate-600 line-clamp-2 leading-relaxed">
                      {book.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-5 py-3.5 bg-[#F4F9FF] border-t border-[#90CAF9]/50 flex items-center justify-between gap-2">
                {book.pdfUrl ? (
                  <a
                    href={book.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] text-white px-3.5 py-2 text-xs font-bold transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF দেখুন</span>
                  </a>
                ) : (
                  <span className="text-[11px] text-slate-400 font-semibold">PDF লিংক নেই</span>
                )}

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(book)}
                    className="p-2 rounded-xl bg-white border border-[#90CAF9]/80 text-[#0D47A1] hover:bg-[#E3F2FD] transition cursor-pointer"
                    title="সম্পাদনা করুন"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(book)}
                    className="p-2 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    title="মুছে ফেলুন"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* CREATE / EDIT E-BOOK MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto border border-[#90CAF9]/80 shadow-2xl"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white flex items-center justify-between gap-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
              />
              <div className="relative z-10">
                <span className="text-[10px] font-bold text-[#90CAF9] uppercase tracking-wider">
                  {editingBook ? "ই-বুক সম্পাদনা" : "নতুন ই-বুক প্রকাশনা"}
                </span>
                <h2 className="text-lg font-extrabold text-white">
                  {editingBook ? editingBook.title : "নতুন ই-বুক আপলোড / যুক্ত করুন"}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-[#072B66]">
                    বইয়ের শিরোনাম <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="যেমন: সহীহ তাজবীদের সহজ পাঠ"
                    className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#2196F3]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-[#072B66]">লেখক / সংকলক</label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    placeholder="লেখকের নাম"
                    className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#2196F3]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-[#072B66]">বিভাগ / ক্যাটাগরি</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#2196F3]"
                  >
                    {categoriesInUse.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-[#072B66]">পৃষ্ঠা সংখ্যা</label>
                  <input
                    type="text"
                    value={formData.pages}
                    onChange={(e) => setFormData({ ...formData, pages: e.target.value })}
                    placeholder="যেমন: ৯৬ পৃষ্ঠা"
                    className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#2196F3]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-[#072B66]">ফাইল সাইজ / মূল্য</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={formData.fileSize}
                      onChange={(e) => setFormData({ ...formData, fileSize: e.target.value })}
                      placeholder="2.4 MB"
                      className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white px-3 py-2.5 text-slate-800 font-ubuntu-sans focus:outline-none focus:border-[#2196F3]"
                    />
                    <input
                      type="text"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="ফ্রি"
                      className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white px-3 py-2.5 text-slate-800 focus:outline-none focus:border-[#2196F3]"
                    />
                  </div>
                </div>
              </div>

              {/* PDF Upload OR External Link */}
              <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/75 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-extrabold text-[#072B66] flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#2196F3]" />
                    <span>PDF ফাইল বা ডাউনলোড লিংক <span className="text-rose-500">*</span></span>
                  </span>
                  <div className="inline-flex rounded-xl bg-white border border-[#90CAF9]/70 p-0.5">
                    <button
                      type="button"
                      onClick={() => setPdfMode("upload")}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                        pdfMode === "upload" ? "bg-[#0D47A1] text-white" : "text-[#072B66]"
                      }`}
                    >
                      PDF আপলোড
                    </button>
                    <button
                      type="button"
                      onClick={() => setPdfMode("link")}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                        pdfMode === "link" ? "bg-[#0D47A1] text-white" : "text-[#072B66]"
                      }`}
                    >
                      বাহ্যিক লিংক
                    </button>
                  </div>
                </div>

                {pdfMode === "upload" ? (
                  <div className="space-y-2">
                    <input
                      ref={pdfInputRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={handlePdfFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingPdf}
                      onClick={() => pdfInputRef.current?.click()}
                      className="w-full rounded-2xl border-2 border-dashed border-[#90CAF9] hover:border-[#2196F3] bg-white p-4 flex flex-col items-center justify-center gap-1.5 text-[#0D47A1] transition cursor-pointer disabled:opacity-60"
                    >
                      {uploadingPdf ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin text-[#2196F3]" />
                          <span className="font-bold">PDF আপলোড হচ্ছে...</span>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="w-5 h-5 text-[#2196F3]" />
                          <span className="font-bold">পিডিএফ ফাইল নির্বাচন করুন (সর্বোচ্চ ১০ MB)</span>
                        </>
                      )}
                    </button>
                    {formData.pdfUrl && (
                      <p className="text-[11px] text-emerald-700 font-bold flex items-center gap-1.5 break-all">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>সংযুক্ত লিংক: {formData.pdfUrl}</span>
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="relative">
                    <input
                      type="url"
                      value={formData.pdfUrl}
                      onChange={(e) =>
                        setFormData({ ...formData, pdfUrl: e.target.value, pdfPublicId: null })
                      }
                      placeholder="https://drive.google.com/... অথবা সরাসরি .pdf লিংক"
                      className="w-full rounded-2xl border border-[#90CAF9] bg-white pl-9 pr-4 py-2.5 text-xs font-ubuntu-sans text-slate-800 focus:outline-none focus:border-[#2196F3]"
                    />
                    <Link2 className="w-4 h-4 text-[#2196F3] absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                )}
              </div>

              {/* Cover Image Upload or URL */}
              <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/75 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#072B66] flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-[#2196F3]" />
                    <span>কভার ছবি (ঐচ্ছিক)</span>
                  </span>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleCoverFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingCover}
                    onClick={() => coverInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#90CAF9] hover:bg-[#E3F2FD] px-3 py-1.5 text-[11px] font-bold text-[#0D47A1] transition cursor-pointer disabled:opacity-60"
                  >
                    {uploadingCover ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <UploadCloud className="w-3.5 h-3.5 text-[#2196F3]" />
                    )}
                    <span>ছবি আপলোড করুন</span>
                  </button>
                </div>
                <input
                  type="url"
                  value={formData.coverImage}
                  onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                  placeholder="অথবা কভার ছবির URL পেস্ট করুন (খালি রাখলে ডিফল্ট কভার ব্যবহৃত হবে)"
                  className="w-full rounded-2xl border border-[#90CAF9] bg-white px-3.5 py-2 text-xs font-ubuntu-sans text-slate-800 focus:outline-none focus:border-[#2196F3]"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="block font-bold text-[#072B66]">সংক্ষিপ্ত বিবরণ</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="ই-বুকটির মূল আলোচ্য বিষয় ও উপকারিতা সম্পর্কে সংক্ষেপে লিখুন..."
                  className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-[#2196F3]"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-xl border border-[#90CAF9] text-[#0D47A1] hover:bg-[#E3F2FD] font-bold transition cursor-pointer"
                >
                  বাতিল করুন
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingPdf || uploadingCover}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] text-white font-extrabold shadow-md hover:opacity-95 transition cursor-pointer disabled:opacity-60"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>{editingBook ? "হালনাগাদ সংরক্ষণ করুন" : "ই-বুক প্রকাশ করুন"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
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
              <h3 className="text-base font-extrabold text-[#072B66]">ই-বুকটি মুছে ফেলবেন?</h3>
              <p className="text-xs text-slate-600">
                &ldquo;{deleteTarget.title}&rdquo; স্থায়ীভাবে লাইব্রেরি থেকে মুছে ফেলা হবে।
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
                onClick={handleConfirmDelete}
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
