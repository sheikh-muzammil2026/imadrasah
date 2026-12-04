"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Tag,
  Plus,
  Search,
  Trash2,
  ArrowLeft,
  CheckCircle,
  XCircle,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Layers,
  Edit2,
  Check,
  X,
  AlertCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

export default function AdminFinanceCategoriesClient({ initialCategories = [] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [loading, setLoading] = useState(false);
  const [typeFilter, setTypeFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Modal / Form state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newCat, setNewCat] = useState({
    name: "",
    type: "income",
    description: "",
  });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch(buildApiUrl("/api/finance/categories"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (data.success && Array.isArray(data.categories)) {
        setCategories(data.categories);
      }
    } catch (err) {
      console.error("Failed to load categories:", err);
      toast.error("ক্যাটাগরি তালিকা লোড করতে সমস্যা হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCat.name.trim()) {
      toast.error("ক্যাটাগরির নাম দিন।");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(buildApiUrl("/api/finance/categories"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(newCat),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success("নতুন ক্যাটাগরি সফলভাবে তৈরি হয়েছে!");
        setShowCreateModal(false);
        setNewCat({ name: "", type: "income", description: "" });
        fetchCategories();
      } else {
        toast.error(data.message || "ক্যাটাগরি তৈরি ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Create category error:", err);
      toast.error("সার্ভার ত্রুটি।");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (catId, currentActive) => {
    try {
      const res = await fetch(buildApiUrl(`/api/finance/categories/${catId}`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ isActive: !currentActive }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(`ক্যাটাগরি ${!currentActive ? "সক্রিয়" : "নিষ্ক্রিয়"} করা হয়েছে।`);
        setCategories((prev) =>
          prev.map((c) => (c._id === catId ? { ...c, isActive: !currentActive } : c))
        );
      } else {
        toast.error(data.message || "আপডেট ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Toggle category error:", err);
      toast.error("সার্ভার ত্রুটি।");
    }
  };

  const handleDeleteCategory = async (catId) => {
    if (!confirm("আপনি কি নিশ্চিতভাবে এই ক্যাটাগরিটি মুছে ফেলতে চান?")) return;
    try {
      const res = await fetch(buildApiUrl(`/api/finance/categories/${catId}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success("ক্যাটাগরি মুছে ফেলা হয়েছে।");
        setCategories((prev) => prev.filter((c) => c._id !== catId));
      } else {
        toast.error(data.message || "মুছতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Delete category error:", err);
      toast.error("সার্ভার ত্রুটি।");
    }
  };

  const filteredCategories = categories.filter((c) => {
    const matchesSearch =
      (c.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.description || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || c.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const incomeCount = categories.filter((c) => c.type === "income").length;
  const expenseCount = categories.filter((c) => c.type === "expense").length;

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#90CAF9]/60 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-1">
            <Link href="/dashboard/admin/finance" className="text-[#2196F3] hover:underline flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>অর্থ ও হিসাব ড্যাশবোর্ড</span>
            </Link>
            <span>/</span>
            <span className="text-[#0D47A1]">আয়-ব্যয় ক্যাটাগরি</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1] flex items-center gap-2">
            <Tag className="w-6 h-6 text-[#2196F3]" />
            <span>আয় ও ব্যয়ের খাত (ক্যাটাগরি) ব্যবস্থাপনা</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            মাদরাসার আয়ের উৎস (কোর্স ফি, সদকা) ও ব্যয়ের খাত (বেতন, সার্ভার, লাইসেন্স) সুবিন্যস্ত করুন
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary py-2 px-4 text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন খাত যোগ করুন</span>
          </button>
        </div>
      </div>

      {/* Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#90CAF9]/60 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-[#2196F3]" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">মোট ক্যাটাগরি</p>
            <h3 className="text-lg font-black text-[#0D47A1]">{categories.length}টি</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">আয়ের খাতসমূহ (Income)</p>
            <h3 className="text-lg font-black text-emerald-700">{incomeCount}টি</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-rose-200 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <TrendingDown className="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">ব্যয়ের খাতসমূহ (Expense)</p>
            <h3 className="text-lg font-black text-rose-700">{expenseCount}টি</h3>
          </div>
        </div>
      </div>

      {/* Filters & Table */}
      <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="খাতের নাম বা বিবরণ দিয়ে খুঁজুন..."
              className="w-full pl-9 pr-3 py-2 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs focus:outline-hidden focus:border-[#2196F3]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-bold shrink-0">ফিল্টার:</span>
            {[
              { id: "all", label: "সকল" },
              { id: "income", label: "আয়ের খাত" },
              { id: "expense", label: "ব্যয়ের খাত" },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setTypeFilter(st.id)}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                  typeFilter === st.id
                    ? "bg-[#0D47A1] text-white"
                    : "bg-[#E3F2FD] text-[#0D47A1] hover:bg-[#90CAF9]/40"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
            <span>ক্যাটাগরি ডাটা লোড হচ্ছে...</span>
          </div>
        ) : filteredCategories.length > 0 ? (
          <div className="overflow-x-auto border border-[#90CAF9]/40 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold border-b border-[#90CAF9]/40">
                <tr>
                  <th className="p-3">খাত / ক্যাটাগরি নাম</th>
                  <th className="p-3">ধরণ</th>
                  <th className="p-3">বিবরণ</th>
                  <th className="p-3">স্ট্যাটাস</th>
                  <th className="p-3 text-right">পদক্ষেপ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#90CAF9]/20">
                {filteredCategories.map((cat) => {
                  const isIncome = cat.type === "income";
                  const isActive = cat.isActive !== false;
                  return (
                    <tr key={cat._id} className="hover:bg-[#F8FAFD] transition">
                      <td className="p-3 font-bold text-[#0D47A1] flex items-center gap-2">
                        <Tag className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>{cat.name}</span>
                      </td>
                      <td className="p-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isIncome
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {isIncome ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          <span>{isIncome ? "আয় (Income)" : "ব্যয় (Expense)"}</span>
                        </span>
                      </td>
                      <td className="p-3 text-slate-600 max-w-sm truncate">
                        {cat.description || "—"}
                      </td>
                      <td className="p-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleToggleActive(cat._id, isActive)}
                            className="p-1.5 text-slate-500 hover:text-[#0D47A1] hover:bg-[#E3F2FD] rounded-lg transition"
                            title={isActive ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"}
                          >
                            {isActive ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat._id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-slate-500">
            কোনো ক্যাটাগরি পাওয়া যায়নি।
          </div>
        )}
      </div>

      {/* CREATE CATEGORY MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-[#90CAF9]/60 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-bold text-sm text-[#0D47A1] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#2196F3]" />
                <span>নতুন আয়/ব্যয় খাত যোগ করুন</span>
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">খাতের ধরণ *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewCat({ ...newCat, type: "income" })}
                    className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 border transition ${
                      newCat.type === "income"
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>আয়ের খাত (Income)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewCat({ ...newCat, type: "expense" })}
                    className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 border transition ${
                      newCat.type === "expense"
                        ? "bg-rose-600 text-white border-rose-600 shadow-xs"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <TrendingDown className="w-3.5 h-3.5" />
                    <span>ব্যয়ের খাত (Expense)</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">খাত / ক্যাটাগরির নাম *</label>
                <input
                  type="text"
                  required
                  value={newCat.name}
                  onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                  placeholder="যেমন: শিক্ষকদের হাদিয়া / মাসিক কোর্স ফি"
                  className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/10 text-xs focus:outline-hidden focus:border-[#2196F3]"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">বিবরণ (ঐচ্ছিক)</label>
                <textarea
                  rows={2}
                  value={newCat.description}
                  onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
                  placeholder="এই খাতের আর্থিক উদ্দেশ্য বা শর্ত..."
                  className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/10 text-xs focus:outline-hidden focus:border-[#2196F3]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn-outline py-1.5 px-3 text-xs"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary py-1.5 px-4 text-xs flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>সংরক্ষণ করুন</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
