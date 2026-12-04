"use client";

import { useState, useMemo } from "react";
import {
  UserCheck,
  UserX,
  Users,
  Search,
  RefreshCw,
  Globe2,
  Eye,
  ShieldAlert,
  Loader2,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { getCurrentUser } from "@/lib/store";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import StudentDetailsModal from "./StudentDetailsModal";

export default function StudentStatusManager({ initialStudents = [] }) {
  const [students, setStudents] = useState(initialStudents);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "active" | "inactive"
  const [togglingId, setTogglingId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchAllStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/users?role=student&includeInactive=true"), {
        headers: buildClientAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json().catch(() => []);
        setStudents(Array.isArray(data) ? data : []);
      } else {
        toast.error("শিক্ষার্থী তালিকা লোড করা যায়নি।");
      }
    } catch (err) {
      console.error("Failed to fetch all students:", err);
      toast.error("সার্ভার সংযোগে সমস্যা হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  const handleSetStatus = async (student, nextStatus) => {
    const stId = student._id || student.id;
    setTogglingId(stId);
    try {
      const actor = getCurrentUser();
      const res = await fetch(buildApiUrl(`/api/users/users/${encodeURIComponent(stId)}/status`), {
        method: "PATCH",
        headers: buildClientAuthHeaders({
          "x-user-id": actor?.id || "",
          "x-user-role": actor?.role || "admin",
          "x-user-email": actor?.email || "",
        }),
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        const resolvedStatus = data.status || nextStatus;
        setStudents((prev) =>
          prev.map((s) =>
            (s._id || s.id) === stId ? { ...s, status: resolvedStatus } : s
          )
        );
        toast.success(
          resolvedStatus === "active"
            ? `"${student.name}"-কে সক্রিয় করা হয়েছে। শিক্ষার্থীটি এখন ডিরেক্টরি, ব্যাচ ও মেসেজিংয়ে দৃশ্যমান।`
            : `"${student.name}"-কে নিষ্ক্রিয় করা হয়েছে। শিক্ষার্থীটি সকল সক্রিয় তালিকা থেকে আড়াল করা হয়েছে।`
        );
      } else {
        toast.error(data.message || "স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Toggle status error:", err);
      toast.error("সার্ভার ত্রুটি হয়েছে।");
    } finally {
      setTogglingId(null);
    }
  };

  const activeCount = useMemo(
    () => students.filter((s) => (s.status || "active") === "active").length,
    [students]
  );

  const inactiveCount = useMemo(
    () => students.filter((s) => (s.status || "active") !== "active").length,
    [students]
  );

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((st) => {
      const isActive = (st.status || "active") === "active";
      if (statusFilter === "active" && !isActive) return false;
      if (statusFilter === "inactive" && isActive) return false;
      if (!q) return true;
      return (
        (st.name || "").toLowerCase().includes(q) ||
        (st.email || "").toLowerCase().includes(q) ||
        (st.studentId || "").toLowerCase().includes(q) ||
        (st.phone || "").toLowerCase().includes(q) ||
        (st.country || "").toLowerCase().includes(q)
      );
    });
  }, [students, searchQuery, statusFilter]);

  return (
    <div className="space-y-6 font-bornomala">
      {/* Page Header */}
      <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0D47A1] bg-[#E3F2FD] px-2.5 py-0.5 rounded-full border border-[#90CAF9]/60">
            <UserCheck className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>শিক্ষার্থী স্ট্যাটাস কন্ট্রোল প্যানেল</span>
          </div>
          <h1 className="text-lg sm:text-xl font-black text-[#072B66]">
            শিক্ষার্থী সক্রিয় / নিষ্ক্রিয় ব্যবস্থাপনা
          </h1>
          <p className="text-xs text-slate-500">
            সকল শিক্ষার্থীর সক্রিয় (Active) ও নিষ্ক্রিয় (Inactive) অবস্থা এখান থেকে এক ক্লিকে নিয়ন্ত্রণ করুন।
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAllStudents}
          className="btn-outline py-2 px-3.5 text-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>তালিকা রিফ্রেশ করুন</span>
        </button>
      </div>

      {/* Info Notice Banner */}
      <div className="rounded-2xl bg-[#E3F2FD]/60 border border-[#90CAF9]/70 px-4 py-3.5 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#0D47A1] shrink-0 mt-0.5" />
        <p className="text-xs text-[#072B66] leading-relaxed">
          <span className="font-extrabold">গুরুত্বপূর্ণ নিয়ম:</span> কোনো শিক্ষার্থীকে{" "}
          <span className="font-bold text-red-700">নিষ্ক্রিয় (Inactive)</span> করা হলে সেই শিক্ষার্থী
          স্বয়ংক্রিয়ভাবে শিক্ষার্থী ডিরেক্টরি, ব্যাচ/১-টু-১ অ্যাসাইনমেন্ট, শিক্ষকের শিক্ষার্থী ও হাজিরা
          তালিকা এবং মেসেজিং কন্টাক্ট তালিকা থেকে আড়াল হয়ে যাবে। শুধুমাত্র এই পাতায় নিষ্ক্রিয় শিক্ষার্থীরা
          দৃশ্যমান থাকবে যাতে যেকোনো সময় পুনরায় সক্রিয় করা যায়।
        </p>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="w-11 h-11 rounded-xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-bold">মোট শিক্ষার্থী</p>
            <p className="text-2xl font-black text-[#072B66]">{students.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-200 p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-bold">সক্রিয় (Active)</p>
            <p className="text-2xl font-black text-emerald-700">{activeCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-red-200 p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-bold">নিষ্ক্রিয় (Inactive)</p>
            <p className="text-2xl font-black text-red-600">{inactiveCount}</p>
          </div>
        </div>
      </div>

      {/* Main List Card */}
      <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-4 sm:p-5 shadow-2xs space-y-4">
        {/* Search & Status Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="নাম, ইমেইল, আইডি, ফোন বা দেশ দিয়ে খুঁজুন..."
              className="w-full pl-9 pr-3 py-2 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs focus:outline-hidden focus:border-[#2196F3]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: "all", label: `সকল (${students.length})` },
              { id: "active", label: `সক্রিয় (${activeCount})` },
              { id: "inactive", label: `নিষ্ক্রিয় (${inactiveCount})` },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  statusFilter === pill.id
                    ? "bg-[#0D47A1] text-white"
                    : "bg-[#E3F2FD] text-[#0D47A1] hover:bg-[#90CAF9]/40"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
            <span>সকল শিক্ষার্থীর তালিকা লোড হচ্ছে...</span>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            নির্বাচিত ফিল্টারে কোনো শিক্ষার্থী পাওয়া যায়নি।
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto border border-[#90CAF9]/40 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold border-b border-[#90CAF9]/40">
                  <tr>
                    <th className="p-3">শিক্ষার্থী</th>
                    <th className="p-3">শিক্ষার্থী আইডি</th>
                    <th className="p-3">যোগাযোগ / দেশ</th>
                    <th className="p-3">বর্তমান অবস্থা</th>
                    <th className="p-3 text-right">স্ট্যাটাস পরিবর্তন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20">
                  {filteredStudents.map((st) => {
                    const stId = st._id || st.id;
                    const isActive = (st.status || "active") === "active";
                    const isBusy = togglingId === stId;

                    return (
                      <tr
                        key={stId}
                        className={`transition ${
                          isActive ? "hover:bg-[#F8FAFD]" : "bg-red-50/35 hover:bg-red-50/60"
                        }`}
                      >
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            {st.image ? (
                              <img
                                src={st.image}
                                alt={st.name}
                                className="w-8 h-8 rounded-full object-cover border border-[#90CAF9]"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-[#E3F2FD] text-[#0D47A1] font-bold flex items-center justify-center border border-[#90CAF9]">
                                {st.name ? st.name.charAt(0).toUpperCase() : "S"}
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-[#072B66]">{st.name}</p>
                              <p className="text-[10px] text-slate-500">{st.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="font-mono font-bold text-[#0D47A1] bg-[#E3F2FD] px-2 py-0.5 rounded-md border border-[#90CAF9]/40">
                            {st.studentId || "—"}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600">
                          <p className="font-semibold">{st.phone || "তথ্য দেওয়া হয়নি"}</p>
                          <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <Globe2 className="w-3 h-3 text-[#2196F3]" />
                            <span>{st.country || "বাংলাদেশ"}</span>
                          </p>
                        </td>
                        <td className="p-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              isActive
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isActive ? "bg-emerald-500" : "bg-red-500"
                              }`}
                            />
                            <span>{isActive ? "সক্রিয় (Active)" : "নিষ্ক্রিয় (Inactive)"}</span>
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedStudent(st)}
                              className="p-1.5 rounded-lg text-[#0D47A1] hover:bg-[#E3F2FD] transition cursor-pointer"
                              title="পূর্ণাঙ্গ প্রোফাইল দেখুন"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleSetStatus(st, isActive ? "inactive" : "active")
                              }
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-60 ${
                                isActive
                                  ? "bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200"
                                  : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                              }`}
                            >
                              {isBusy ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : isActive ? (
                                <UserX className="w-3.5 h-3.5" />
                              ) : (
                                <UserCheck className="w-3.5 h-3.5" />
                              )}
                              <span>{isActive ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredStudents.map((st) => {
                const stId = st._id || st.id;
                const isActive = (st.status || "active") === "active";
                const isBusy = togglingId === stId;

                return (
                  <div
                    key={stId}
                    className={`rounded-xl border p-3.5 space-y-3 ${
                      isActive
                        ? "border-[#90CAF9]/55 bg-[#F8FBFF]/60"
                        : "border-red-200 bg-red-50/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[#072B66] truncate">{st.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{st.email}</p>
                      </div>
                      <span
                        className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        <span>{isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] bg-white rounded-lg p-2.5 border border-[#90CAF9]/30">
                      <div>
                        <span className="text-slate-400 block text-[10px]">আইডি</span>
                        <span className="font-mono font-bold text-[#0D47A1]">
                          {st.studentId || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">ফোন</span>
                        <span className="font-semibold text-slate-700">
                          {st.phone || "তথ্য দেওয়া হয়নি"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedStudent(st)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E3F2FD] text-[#0D47A1] text-xs font-bold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>বিস্তারিত</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleSetStatus(st, isActive ? "inactive" : "active")
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-60 ${
                          isActive
                            ? "bg-red-600 text-white"
                            : "bg-emerald-600 text-white"
                        }`}
                      >
                        {isBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : isActive ? (
                          <UserX className="w-3.5 h-3.5" />
                        ) : (
                          <UserCheck className="w-3.5 h-3.5" />
                        )}
                        <span>{isActive ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Full Student Profile Modal */}
      <StudentDetailsModal
        mode="student"
        student={selectedStudent}
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
      />
    </div>
  );
}
