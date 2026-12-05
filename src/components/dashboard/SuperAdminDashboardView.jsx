"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ShieldCheck,
  History,
  Settings,
  Users,
  BookOpen,
  Briefcase,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Search,
  Filter,
  RefreshCw,
  ExternalLink,
  Phone,
  Mail,
  MapPin,
  Building,
  UserX,
  UserCheck,
  Check,
  X,
  FileSpreadsheet,
  Wallet,
  Landmark,
  Copy,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { getCurrentUser } from "@/lib/store";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

export default function SuperAdminDashboardView({
  section = "overview",
  sessionUser = null,
  initialStats = { totalAdmins: 0, totalTeachers: 0, totalStudents: 0, totalLogs: 0 },
  initialAdmins = [],
  initialAuditLogs = [],
}) {
  const activeTab = section;
  const currentUser = sessionUser;

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [logFilterAction, setLogFilterAction] = useState("all");
  const [logSearchEmail, setLogSearchEmail] = useState("");
  const [logLimit, setLogLimit] = useState(25);

  // Admin Users State
  const [adminUsers, setAdminUsers] = useState(initialAdmins);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [targetAdminForRole, setTargetAdminForRole] = useState(null);
  const [newRoleConfirm, setNewRoleConfirm] = useState("");
  const [inspectPaymentAdmin, setInspectPaymentAdmin] = useState(null);
  const [copiedPaymentKey, setCopiedPaymentKey] = useState(null);

  const handleCopyPaymentValue = (val, key) => {
    if (!val || typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(String(val)).catch(() => {});
    setCopiedPaymentKey(key);
    toast.success("কপি করা হয়েছে!");
    setTimeout(() => setCopiedPaymentKey(null), 1800);
  };

  // System Stats
  const [stats, setStats] = useState(initialStats);

  const fetchAuditLogs = async () => {
    setLoadingLogs(true);
    try {
      let url = `/api/users/audit-logs?limit=${logLimit}`;
      if (logFilterAction !== "all") url += `&action=${encodeURIComponent(logFilterAction)}`;
      if (logSearchEmail.trim()) url += `&actorEmail=${encodeURIComponent(logSearchEmail.trim())}`;

      const res = await fetch(buildApiUrl(url), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (data.success && Array.isArray(data.logs)) {
        setAuditLogs(data.logs);
        setStats((prev) => ({ ...prev, totalLogs: data.count ?? data.logs.length }));
      } else {
        setAuditLogs([]);
      }
    } catch {
      setAuditLogs([]);
    } finally {
      setLoadingLogs(false);
    }
  };

  const fetchAdminUsers = async () => {
    setLoadingAdmins(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/users"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => []);
      if (Array.isArray(data)) {
        const adminsOnly = data.filter((u) => u.role === "admin" || u.role === "super_admin");
        setAdminUsers(adminsOnly);
        setStats((prev) => ({
          ...prev,
          totalAdmins: adminsOnly.length,
        }));
      } else {
        setAdminUsers([]);
      }
    } catch {
      setAdminUsers([]);
    } finally {
      setLoadingAdmins(false);
    }
  };

  const loadData = async () => {
    try {
      const resStats = await fetch(buildApiUrl("/api/users/stats"), {
        headers: buildClientAuthHeaders(),
      });
      const dataStats = await resStats.json().catch(() => ({}));
      if (dataStats.success && dataStats.stats) {
        setStats({
          totalAdmins: dataStats.stats.totalAdmins || 0,
          totalTeachers: dataStats.stats.experiencedTeachers || 0,
          totalStudents: dataStats.stats.registeredStudents || 0,
          totalLogs: dataStats.stats.totalLogs || 0,
        });
      }
    } catch {
      // Ignore stats error
    }
    await Promise.all([fetchAuditLogs(), fetchAdminUsers()]);
  };

  const handleToggleAdminStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === "suspended" ? "active" : "suspended";
    const actor = currentUser || getCurrentUser();
    try {
      const res = await fetch(buildApiUrl(`/api/users/users/${userId}/status`), {
        method: "PATCH",
        headers: buildClientAuthHeaders({
          "x-user-id": actor?.id || "",
          "x-user-role": "super_admin",
          "x-user-email": actor?.email || "",
        }),
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || "অ্যাকাউন্ট স্থিতি হালনাগাদ করা হয়েছে!");
        setAdminUsers((prev) =>
          prev.map((u) => (u._id === userId || u.id === userId ? { ...u, status: data.status } : u))
        );
      } else {
        toast.error(data.message || "অ্যাকাউন্ট স্থিতি পরিবর্তন করা যায়নি।");
      }
    } catch {
      toast.error("সার্ভারের সাথে সংযোগে সমস্যা হয়েছে।");
    }
    fetchAuditLogs();
  };

  const handleConfirmRoleChange = async () => {
    if (!targetAdminForRole || !newRoleConfirm) return;
    const userId = targetAdminForRole._id || targetAdminForRole.id;
    const actor = currentUser || getCurrentUser();

    try {
      const res = await fetch(buildApiUrl(`/api/users/users/${userId}/role`), {
        method: "PATCH",
        headers: buildClientAuthHeaders({
          "x-user-id": actor?.id || "",
          "x-user-role": "super_admin",
          "x-user-email": actor?.email || "",
        }),
        body: JSON.stringify({ role: newRoleConfirm }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(`রোল সফলভাবে ${newRoleConfirm} এ আপডেট হয়েছে!`);
        setAdminUsers((prev) =>
          prev.map((u) => (u._id === userId || u.id === userId ? { ...u, role: newRoleConfirm } : u))
        );
      } else {
        toast.error(data.message || "রোল পরিবর্তন করা যায়নি।");
      }
    } catch {
      toast.error("সার্ভারের সাথে সংযোগে সমস্যা হয়েছে।");
    } finally {
      setTargetAdminForRole(null);
      setNewRoleConfirm("");
      fetchAuditLogs();
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white rounded-2xl p-6 border border-[#90CAF9]/60 shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="badge-superadmin">
                <ShieldAlert className="w-3.5 h-3.5" />
                সর্বোচ্চ প্রশাসনিক গভর্ন্যান্স জোন
              </span>
            </div>
            <h1 className="text-2xl font-black text-[#0D47A1]">
              সুপার অ্যাডমিন ও কেন্দ্রীয় গভর্ন্যান্স পোর্টাল
            </h1>
            <p className="text-xs text-slate-600">
              {siteConfig.identity.name.bn} এর সর্বোচ্চ নীতি নির্ধারণ, অ্যাডমিন প্রিভিলেজ নিয়ন্ত্রণ ও সিস্টেম অডিট লগ পর্যবেক্ষণ।
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/admin"
              className="btn-outline py-2 px-3 text-xs"
            >
              সাধারণ অ্যাডমিন প্যানেলে যান
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#90CAF9]/60 shadow-soft space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">মোট অ্যাডমিনিস্ট্রেটর</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#0D47A1]">{adminUsers.length} জন</p>
          <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> সুপার ও স্ট্যান্ডার্ড অ্যাডমিন
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#90CAF9]/60 shadow-soft space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">সিস্টেম অডিট লগ রেকর্ড</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <History className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#0D47A1]">
            {stats.totalLogs > 0 ? `${stats.totalLogs} টি` : `${auditLogs.length} টি`}
          </p>
          <span className="text-[11px] text-slate-500">প্রশাসনিক অ্যাক্টিভিটি সুরক্ষিত</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#90CAF9]/60 shadow-soft space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">নিরাপত্তা ও এনক্রিপশন</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-700">সুরক্ষিত</p>
          <span className="text-[11px] text-slate-500">Scrypt + Edge RBAC Guard</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#90CAF9]/60 shadow-soft space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">হোয়াইট-লেবেল কনফিগ</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Settings className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#0D47A1]">১০০%</p>
          <span className="text-[11px] text-slate-500">siteConfig.js নিয়ন্ত্রিত</span>
        </div>
      </div>

      {/* TAB 1: Overview & Shortcuts */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-[#90CAF9]/60 shadow-soft space-y-4">
            <h2 className="text-base font-black text-[#0D47A1]">
              প্রশাসনিক ও প্রাতিষ্ঠানিক ব্যবস্থাপনা মডিউল
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                href="/dashboard/admin/course-enrollments"
                className="p-4 rounded-xl border border-slate-200 hover:border-[#2196F3] hover:bg-[#E3F2FD]/40 transition group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#E3F2FD] text-[#2196F3] flex items-center justify-center font-bold">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-[#0D47A1] group-hover:text-[#2196F3]">
                      কোর্স ভর্তি অনুমোদন
                    </p>
                    <p className="text-[11px] text-slate-500">শিক্ষার্থী আবেদন রিভিউ করুন (ID: 0401+)</p>
                  </div>
                </div>
              </Link>

              <Link
                href="/dashboard/admin/teacher-applications"
                className="p-4 rounded-xl border border-slate-200 hover:border-[#2196F3] hover:bg-[#E3F2FD]/40 transition group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#E3F2FD] text-[#2196F3] flex items-center justify-center font-bold">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-[#0D47A1] group-hover:text-[#2196F3]">
                      শিক্ষক নিয়োগ আবেদন
                    </p>
                    <p className="text-[11px] text-slate-500">সিভি ও ইন্টারভিউ স্ট্যাটাস (ID: 0203+)</p>
                  </div>
                </div>
              </Link>

              <Link
                href="/dashboard/super-admin/admins"
                className="p-4 rounded-xl border border-slate-200 hover:border-[#2196F3] hover:bg-[#E3F2FD]/40 transition group text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-[#0D47A1] group-hover:text-[#2196F3]">
                      অ্যাডমিন ও রোল ম্যানেজমেন্ট
                    </p>
                    <p className="text-[11px] text-slate-500">রোল পরিবর্তন ও প্রিভিলেজ এসকেলেশন</p>
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {/* Security & Architectural Highlights */}
          <div className="card-ice border border-[#90CAF9] p-6 space-y-3">
            <h3 className="text-sm font-black text-[#0D47A1] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#2196F3]" />
              নিরাপত্তা ও আর্কিটেকচার বাস্তবায়ন
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700">
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <p className="font-bold text-[#0D47A1]">১. প্রান্তিক রাউট সুরক্ষা (Edge Proxy Guard)</p>
                <p className="text-slate-500">
                  `src/proxy.js` ফাইলের মাধ্যমে এজ স্তরে প্রতিটি `/dashboard/*` রাউট যাচাই করা হয় এবং অনুমোদনহীন রাউটে প্রবেশ রোধ করা হয়।
                </p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <p className="font-bold text-[#0D47A1]">২. সার্ভার মিডলওয়্যার ও RBAC</p>
                <p className="text-slate-500">
                  `requireSuperAdmin` এবং `requireAdmin` মিডলওয়্যার দ্বারা এক্সপ্রেস ব্যাকএন্ডে রিকোয়েস্ট যাচাই ও প্রিভিলেজ এসকেলেশন প্রতিরোধ নিশ্চিত।
                </p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <p className="font-bold text-[#0D47A1]">৩. স্বয়ংক্রিয় অডিট লগিং</p>
                <p className="text-slate-500">
                  সকল প্রশাসনিক রোল পরিবর্তন, অ্যাকাউন্ট সাসপেনশন, শিক্ষক ও শিক্ষার্থী অনুমোদন অডিট লগে সংরক্ষণ করা হয়।
                </p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <p className="font-bold text-[#0D47A1]">৪. কেন্দ্রীভূত হোয়াইট-লেবেল আর্কিটেকচার</p>
                <p className="text-slate-500">
                  সকল প্রাতিষ্ঠানিক পরিচয় ও ব্র্যান্ডিং `siteConfig.js` এবং রঙের থিম `globals.css` দ্বারা নিয়ন্ত্রিত।
                </p>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <p className="font-bold text-[#0D47A1]">৫. রিডিজাইন নীতি</p>
                <p className="text-slate-500">
                  ## UI & Design System Consistency Rules (MUST FOLLOW):
                  1. **Palette & Theme:** Strictly follow the 4-color Institutional Blue palette (`#072B66`, `#0D47A1`, `#2196F3`, `#90CAF9`, `#E3F2FD`) with `bg-lattice` subtle textures on dark navy banners and `font-bornomala` / `font-ubuntu-sans` typography.
                  2. **Layout & Geometry:** Use `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` (`max-w-5xl` for standalone forms), `rounded-3xl` cards with soft blue shadows (`shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)]`), and `hover:-translate-y-1` transitions.
                  3. **Headers & Rhythm:** Use the Editorial Split Header pattern (pill badge + dual-tone gradient H2 on the left, description/CTA on the right with `border-b border-[#90CAF9]/50`), and overlapping floating cards (`-mt-16`) below dark navy hero headers.
                  4. **Card Variety:** Avoid monotonous uniform grids—use asymmetric 12-column Bento layouts mixing crisp white cards, `#F4F9FF` tinted cards, and dark navy spotlight cards with docked footers.
                  5. **Language:** Keep all UI copy in natural, polite Bengali with Bengali numerals (`০১`, `০২`) and preserve existing `siteConfig.js` and API logic intact.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Admin & Privilege Management */}
      {activeTab === "admins" && (
        <div className="card-white space-y-4 p-5!">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0D47A1] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-600" />
                অ্যাডমিনিস্ট্রেটর ও প্রিভিলেজ ম্যানেজমেন্ট
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                শুধুমাত্র সুপার অ্যাডমিন রোল পরিবর্তন বা অ্যাডমিনদের সুপার অ্যাডমিন পদে উন্নীত করতে পারেন।
              </p>
            </div>
            <button
              onClick={fetchAdminUsers}
              disabled={loadingAdmins}
              className="btn-outline py-1 px-2.5 text-xs flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingAdmins ? "animate-spin" : ""}`} />
              <span>রিফ্রেশ</span>
            </button>
          </div>

          <div className="table-wrapper">
            <table className="table-element">
              <thead className="table-head">
                <tr>
                  <th className="table-th">অ্যাডমিনের নাম</th>
                  <th className="table-th">ইমেইল</th>
                  <th className="table-th">বর্তমান রোল</th>
                  <th className="table-th text-center">অ্যাকাউন্ট স্থিতি</th>
                  <th className="table-th text-right">প্রিভিলেজ ও অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#90CAF9]/30">
                {adminUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-xs text-slate-500 font-medium">
                      {loadingAdmins ? "অ্যাডমিন তালিকা লোড হচ্ছে..." : "কোনো অ্যাডমিন পাওয়া যায়নি।"}
                    </td>
                  </tr>
                ) : (
                  adminUsers.map((admin) => {
                    const adminId = admin._id || admin.id;
                    const isSuperAdmin = admin.role === "super_admin";
                    const isSuspended = admin.status === "suspended";
                    const roleMeta = siteConfig.roleLabels?.[admin.role] || {
                      bn: admin.role,
                      badgeClass: "badge-admin",
                    };

                    return (
                      <tr key={adminId} className="hover:bg-[#E3F2FD]/20">
                        <td className="table-td font-semibold text-[#0D47A1]">{admin.name}</td>
                        <td className="table-td text-slate-600">{admin.email}</td>
                        <td className="table-td">
                          <span className={roleMeta.badgeClass}>
                            {roleMeta.bn}
                          </span>
                        </td>
                        <td className="table-td text-center">
                          <span className={isSuspended ? "badge-suspended" : "badge-active"}>
                            {isSuspended ? "স্থগিত" : "সক্রিয়"}
                          </span>
                        </td>
                        <td className="table-td text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setInspectPaymentAdmin(admin)}
                              className="inline-flex items-center gap-1 py-1 px-2.5 rounded-lg bg-[#E3F2FD] hover:bg-[#0D47A1] text-[#0D47A1] hover:text-white font-bold text-[11px] border border-[#90CAF9]/80 transition cursor-pointer"
                              title="পেমেন্ট অ্যাকাউন্ট তথ্য দেখুন"
                            >
                              <Wallet className="w-3 h-3" />
                              <span>পেমেন্ট তথ্য</span>
                            </button>

                            {isSuperAdmin ? (
                              <button
                                onClick={() => {
                                  setTargetAdminForRole(admin);
                                  setNewRoleConfirm("admin");
                                }}
                                className="btn-outline py-1 px-2 text-[11px] cursor-pointer"
                                title="সুপার অ্যাডমিন থেকে সাধারণ অ্যাডমিনে পরিবর্তন"
                              >
                                অ্যাডমিনে নামান
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  setTargetAdminForRole(admin);
                                  setNewRoleConfirm("super_admin");
                                }}
                                className="py-1 px-2 rounded bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] transition cursor-pointer"
                                title="সুপার অ্যাডমিন রোলে উন্নীত করুন"
                              >
                                সুপার অ্যাডমিন করুন
                              </button>
                            )}

                            <button
                              onClick={() => handleToggleAdminStatus(adminId, admin.status)}
                              className={`py-1 px-2 rounded text-[11px] font-bold transition cursor-pointer ${isSuspended
                                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                                : "bg-rose-600 hover:bg-rose-700 text-white"
                                }`}
                            >
                              {isSuspended ? "সক্রিয় করুন" : "স্থগিত করুন"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: System Security & Audit Log Stream */}
      {activeTab === "audit-logs" && (
        <div id="audit-logs" className="card-white space-y-4 p-5!">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-[#0D47A1] flex items-center gap-2">
                <History className="w-4 h-4 text-[#2196F3]" />
                রিয়েল-টাইম সিস্টেম সিকিউরিটি ও অডিট লগ
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                সংবেদনশীল প্রশাসনিক সকল কার্যক্রম ও রোল পরিবর্তন স্বয়ংক্রিয়ভাবে অডিট লগে সংরক্ষিত।
              </p>
            </div>
            <button
              onClick={fetchAuditLogs}
              disabled={loadingLogs}
              className="btn-outline py-1 px-2.5 text-xs flex items-center gap-1 cursor-pointer self-start sm:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingLogs ? "animate-spin" : ""}`} />
              <span>রিফ্রেশ করুন</span>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="bg-[#E3F2FD]/40 p-3 rounded-xl border border-[#90CAF9]/50 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="ইমেইল দিয়ে সার্চ করুন..."
                value={logSearchEmail}
                onChange={(e) => setLogSearchEmail(e.target.value)}
                className="form-input text-xs py-1.5 w-full"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={logFilterAction}
                onChange={(e) => setLogFilterAction(e.target.value)}
                className="form-select text-xs py-1.5 h-auto"
              >
                <option value="all">সকল অ্যাকশন (All Actions)</option>
                <option value="USER_ROLE_UPDATED">USER_ROLE_UPDATED</option>
                <option value="USER_STATUS_TOGGLED">USER_STATUS_TOGGLED</option>
                <option value="COURSE_ENROLLMENT_APPROVED">COURSE_ENROLLMENT_APPROVED</option>
                <option value="COURSE_ENROLLMENT_REJECTED">COURSE_ENROLLMENT_REJECTED</option>
                <option value="TEACHER_APPLICATION_APPROVED">TEACHER_APPLICATION_APPROVED</option>
                <option value="TEACHER_APPLICATION_REJECTED">TEACHER_APPLICATION_REJECTED</option>
                <option value="ATTENDANCE_RECORDED">ATTENDANCE_RECORDED</option>
              </select>

              <button
                onClick={fetchAuditLogs}
                className="btn-primary py-1.5 px-3 text-xs"
              >
                ফিল্টার প্রয়োগ
              </button>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="table-element">
              <thead className="table-head">
                <tr>
                  <th className="table-th">অ্যাকশন</th>
                  <th className="table-th">ব্যবহারকারী</th>
                  <th className="table-th">টার্গেট</th>
                  <th className="table-th">বিবরণ</th>
                  <th className="table-th">তারিখ ও সময়</th>
                  <th className="table-th">আইপি এড্রেস</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#90CAF9]/30">
                {auditLogs.length > 0 ? (
                  auditLogs.map((log, idx) => (
                    <tr key={log._id || idx} className="hover:bg-[#E3F2FD]/20">
                      <td className="table-td">
                        <span className="badge-admin font-mono text-[10px]">
                          {log.action}
                        </span>
                      </td>
                      <td className="table-td">
                        <p className="font-bold text-xs text-[#0D47A1]">
                          {log.actor?.name || log.actor?.email}
                        </p>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {log.actor?.email} ({log.actor?.role})
                        </span>
                      </td>
                      <td className="table-td text-xs text-slate-700 font-medium">
                        {log.target?.name || log.target?.type || "General"}
                      </td>
                      <td className="table-td text-[11px] text-slate-600 font-mono">
                        {typeof log.details === "object" ? JSON.stringify(log.details) : log.details}
                      </td>
                      <td className="table-td text-xs text-slate-500">
                        {log.timestamp ? new Date(log.timestamp).toLocaleString("bn-BD") : "এখনই"}
                      </td>
                      <td className="table-td text-[10px] font-mono text-slate-400">
                        {log.ip || "127.0.0.1"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-6 text-xs text-slate-500">
                      কোনো অডিট লগ পাওয়া যায়নি।
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Institutional White-Label Settings */}
      {activeTab === "settings" && (
        <div id="settings" className="space-y-6">
          <div className="card-white p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h2 className="text-base font-black text-[#0D47A1] flex items-center gap-2">
                  <Settings className="w-4 h-4 text-[#2196F3]" />
                  কেন্দ্রীভূত প্রাতিষ্ঠানিক হোয়াইট-লেবেল কনফিগারেশন
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  প্রতিটি তথ্য ও যোগাযোগের বিবরণ সরাসরি `siteConfig.js` এবং রঙের থিম `globals.css` থেকে ডায়নামিকভাবে নিয়ন্ত্রিত।
                </p>
              </div>
              <span className="badge-active">
                Single Source of Truth
              </span>
            </div>

            {/* Institution Identity Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-[#E3F2FD]/40 p-4 rounded-xl border border-[#90CAF9]/60 space-y-2">
                <span className="font-bold text-[#0D47A1] flex items-center gap-1.5 text-sm">
                  <Building className="w-4 h-4 text-[#2196F3]" />
                  প্রাতিষ্ঠানিক নাম ও ব্র্যান্ডিং
                </span>
                <div className="space-y-1 text-slate-700">
                  <p><span className="font-semibold text-slate-500">পূর্ণ বাংলা নাম:</span> {siteConfig.identity?.name?.bn || "তথ্য দেওয়া হয়নি"}</p>
                  <p><span className="font-semibold text-slate-500">English Name:</span> {siteConfig.identity?.name?.en || "তথ্য দেওয়া হয়নি"}</p>
                  <p><span className="font-semibold text-slate-500">সংক্ষিপ্ত নাম (Short Bn):</span> {siteConfig.identity?.name?.shortBn || "তথ্য দেওয়া হয়নি"}</p>
                  <p><span className="font-semibold text-slate-500">Short En:</span> {siteConfig.identity?.name?.shortEn || "তথ্য দেওয়া হয়নি"}</p>
                  <p><span className="font-semibold text-slate-500">প্রতিষ্ঠাকাল:</span> {siteConfig.identity?.establishedYear || "তথ্য দেওয়া হয়নি"}</p>
                </div>
              </div>

              {/* Leadership */}
              <div className="bg-[#E3F2FD]/40 p-4 rounded-xl border border-[#90CAF9]/60 space-y-2">
                <span className="font-bold text-[#0D47A1] flex items-center gap-1.5 text-sm">
                  <Users className="w-4 h-4 text-[#2196F3]" />
                  কেন্দ্রীয় পরিচালনা পরিষদ
                </span>
                <div className="space-y-1 text-slate-700">
                  <p>
                    <span className="font-semibold text-slate-500">চেয়ারম্যান:</span>{" "}
                    {siteConfig.identity?.leadership?.chairman?.name || "তথ্য দেওয়া হয়নি"}
                    {(siteConfig.identity?.leadership?.chairman?.roleBn || siteConfig.identity?.leadership?.chairman?.title)
                      ? ` (${siteConfig.identity?.leadership?.chairman?.roleBn || siteConfig.identity?.leadership?.chairman?.title})`
                      : ""}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500">প্রতিষ্ঠাতা:</span>{" "}
                    {siteConfig.identity?.founder?.name || "তথ্য দেওয়া হয়নি"}
                    {(siteConfig.identity?.founder?.roleBn || siteConfig.identity?.founder?.title)
                      ? ` (${siteConfig.identity?.founder?.roleBn || siteConfig.identity?.founder?.title})`
                      : ""}
                  </p>
                  {siteConfig.identity?.leadership?.generalSecretary?.name && (
                    <p>
                      <span className="font-semibold text-slate-500">সাধারণ সম্পাদক:</span>{" "}
                      {siteConfig.identity.leadership.generalSecretary.name}
                    </p>
                  )}
                  <p>
                    <span className="font-semibold text-slate-500">শিক্ষক মণ্ডলী:</span>{" "}
                    {siteConfig.identity?.leadership?.facultyOverview?.bn || "তথ্য দেওয়া হয়নি"}
                  </p>
                </div>
              </div>

              {/* Contact Information */}
              <div className="bg-[#E3F2FD]/40 p-4 rounded-xl border border-[#90CAF9]/60 space-y-2">
                <span className="font-bold text-[#0D47A1] flex items-center gap-1.5 text-sm">
                  <Phone className="w-4 h-4 text-[#2196F3]" />
                  যোগাযোগ ও হটলাইন
                </span>
                <div className="space-y-1 text-slate-700">
                  <p><span className="font-semibold text-slate-500">প্রধান ফোন:</span> {siteConfig.contact?.phone || "তথ্য দেওয়া হয়নি"}</p>
                  <p><span className="font-semibold text-slate-500">হোয়াটসঅ্যাপ:</span> {siteConfig.contact?.whatsapp || "তথ্য দেওয়া হয়নি"}</p>
                  <p><span className="font-semibold text-slate-500">সাপোর্ট সময়:</span> {siteConfig.contact?.supportHours?.bn || "তথ্য দেওয়া হয়নি"}</p>
                  <p><span className="font-semibold text-slate-500">ইমেইল:</span> {siteConfig.contact?.email || "তথ্য দেওয়া হয়নি"}</p>
                  <p><span className="font-semibold text-slate-500">WhatsApp লিংক:</span> {siteConfig.contact?.socialLinks?.whatsapp || siteConfig.contact?.whatsappUrl || "তথ্য দেওয়া হয়নি"}</p>
                </div>
              </div>

              {/* Online Institutional Presence / Campus */}
              <div className="bg-[#E3F2FD]/40 p-4 rounded-xl border border-[#90CAF9]/60 space-y-2">
                <span className="font-bold text-[#0D47A1] flex items-center gap-1.5 text-sm">
                  <MapPin className="w-4 h-4 text-[#2196F3]" />
                  প্রাতিষ্ঠানিক কার্যক্রম ও উপস্থিতি
                </span>
                <div className="space-y-1 text-slate-700">
                  {siteConfig.contact?.address ? (
                    <>
                      <p><span className="font-semibold text-slate-500">ক্যাম্পাস:</span> {siteConfig.contact.address.campus || "তথ্য দেওয়া হয়নি"}</p>
                      <p><span className="font-semibold text-slate-500">জেলা/বিভাগ:</span> {[siteConfig.contact.address.district, siteConfig.contact.address.division].filter(Boolean).join(", ") || "তথ্য দেওয়া হয়নি"}</p>
                      <p><span className="font-semibold text-slate-500">পোস্ট কোড:</span> {siteConfig.contact.address.postalCode || "তথ্য দেওয়া হয়নি"}</p>
                      <p><span className="font-semibold text-slate-500">দেশ:</span> {siteConfig.contact.address.country || "তথ্য দেওয়া হয়নি"}</p>
                    </>
                  ) : (
                    <>
                      <p><span className="font-semibold text-slate-500">পরিচালনা পদ্ধতি:</span> {siteConfig.presence?.modeOfOperation || "100% Online"}</p>
                      <p><span className="font-semibold text-slate-500">সেবা এলাকা:</span> {siteConfig.presence?.serviceArea || "Worldwide"}</p>
                      <p><span className="font-semibold text-slate-500">ক্লাস পরিবেশ:</span> {siteConfig.presence?.learningEnvironment || "তথ্য দেওয়া হয়নি"}</p>
                      <p><span className="font-semibold text-slate-500">যোগাযোগ মাধ্যম:</span> {siteConfig.presence?.contactMethod || "তথ্য দেওয়া হয়নি"}</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Role Promotion/Demotion Confirmation Modal */}
      {targetAdminForRole && (
        <div className="modal-backdrop">
          <div className="modal-dialog max-w-md">
            <div className="modal-header">
              <div className="flex items-center gap-2 text-[#0D47A1]">
                <ShieldAlert className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold text-base">
                  প্রশাসনিক রোল পরিবর্তন নিশ্চিতকরণ
                </h3>
              </div>
              <button
                onClick={() => setTargetAdminForRole(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="modal-body space-y-3 text-xs">
              <p className="text-slate-700">
                আপনি কি নিশ্চিতভাবে{" "}
                <span className="font-bold text-[#0D47A1]">
                  {targetAdminForRole.name}
                </span>{" "}
                ({targetAdminForRole.email})-এর রোল পরিবর্তন করে{" "}
                <span className="font-black text-purple-700">
                  {newRoleConfirm === "super_admin" ? "সুপার অ্যাডমিন (Super Admin)" : "অ্যাডমিন (Admin)"}
                </span>{" "}
                হিসেবে নির্ধারণ করতে চান?
              </p>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-[11px] space-y-1">
                <p className="font-bold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  সুপার অ্যাডমিন প্রিভিলেজ সতর্কতা:
                </p>
                <p>
                  সুপার অ্যাডমিনগণ সিস্টেমের সকল প্রশাসনিক সেটিংস, অডিট লগ এবং অন্যান্য অ্যাডমিন অ্যাকাউন্ট পরিচালনার পূর্ণ ক্ষমতা প্রাপ্ত হবেন।
                </p>
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={() => setTargetAdminForRole(null)}
                className="btn-outline text-xs cursor-pointer"
              >
                বাতিল করুন
              </button>
              <button
                onClick={handleConfirmRoleChange}
                className="btn-primary text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>পরিবর্তন নিশ্চিত করুন</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT ACCOUNT DETAILS MODAL (SUPER ADMIN INSPECTION FOR SALARY DISBURSEMENT) */}
      {inspectPaymentAdmin && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInspectPaymentAdmin(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-[#90CAF9]/80 shadow-2xl"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white flex items-center justify-between gap-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
              />
              <div className="relative z-10 min-w-0">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#90CAF9] uppercase tracking-wider">
                  <Wallet className="w-3 h-3" />
                  <span>পেমেন্ট অ্যাকাউন্ট তথ্য (বেতন প্রদানের জন্য)</span>
                </span>
                <h3 className="text-base sm:text-lg font-extrabold text-white truncate mt-0.5">
                  {inspectPaymentAdmin.name}
                </h3>
                <p className="text-[11px] text-[#E3F2FD]/85 font-ubuntu-sans truncate">
                  {inspectPaymentAdmin.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectPaymentAdmin(null)}
                className="relative z-10 p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              {inspectPaymentAdmin.paymentDetails &&
              (inspectPaymentAdmin.paymentDetails.bank?.bankName ||
                inspectPaymentAdmin.paymentDetails.bank?.accountNumber ||
                inspectPaymentAdmin.paymentDetails.mfs?.bkash ||
                inspectPaymentAdmin.paymentDetails.mfs?.nagad ||
                inspectPaymentAdmin.paymentDetails.mfs?.rocket ||
                inspectPaymentAdmin.paymentDetails.otherGateway) ? (
                <>
                  {(inspectPaymentAdmin.paymentDetails.bank?.bankName ||
                    inspectPaymentAdmin.paymentDetails.bank?.accountNumber) && (
                    <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/75 p-4 space-y-2.5">
                      <h4 className="font-extrabold text-[#072B66] flex items-center gap-1.5">
                        <Landmark className="w-4 h-4 text-[#2196F3]" />
                        <span>ব্যাংক অ্যাকাউন্ট তথ্য</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                        <div className="rounded-xl bg-white border border-[#90CAF9]/50 p-2.5">
                          <span className="text-slate-400 block">ব্যাংকের নাম</span>
                          <span className="font-bold text-[#072B66]">
                            {inspectPaymentAdmin.paymentDetails.bank?.bankName || "—"}
                          </span>
                        </div>
                        <div className="rounded-xl bg-white border border-[#90CAF9]/50 p-2.5">
                          <span className="text-slate-400 block">শাখার নাম</span>
                          <span className="font-bold text-[#072B66]">
                            {inspectPaymentAdmin.paymentDetails.bank?.branchName || "—"}
                          </span>
                        </div>
                        <div className="rounded-xl bg-white border border-[#90CAF9]/50 p-2.5">
                          <span className="text-slate-400 block">হিসাবধারীর নাম</span>
                          <span className="font-bold text-[#072B66]">
                            {inspectPaymentAdmin.paymentDetails.bank?.accountHolderName || "—"}
                          </span>
                        </div>
                        <div className="rounded-xl bg-white border border-[#90CAF9]/50 p-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-slate-400 block">হিসাব নম্বর</span>
                            <span className="font-mono font-extrabold text-[#0D47A1] break-all">
                              {inspectPaymentAdmin.paymentDetails.bank?.accountNumber || "—"}
                            </span>
                          </div>
                          {inspectPaymentAdmin.paymentDetails.bank?.accountNumber && (
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyPaymentValue(
                                  inspectPaymentAdmin.paymentDetails.bank.accountNumber,
                                  "adm-bank"
                                )
                              }
                              className="p-1.5 rounded-lg bg-[#E3F2FD] text-[#0D47A1] cursor-pointer shrink-0"
                            >
                              {copiedPaymentKey === "adm-bank" ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                        {inspectPaymentAdmin.paymentDetails.bank?.routingNumber && (
                          <div className="sm:col-span-2 rounded-xl bg-white border border-[#90CAF9]/50 p-2.5">
                            <span className="text-slate-400 block">রাউটিং নম্বর</span>
                            <span className="font-mono font-bold text-[#072B66]">
                              {inspectPaymentAdmin.paymentDetails.bank.routingNumber}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {(inspectPaymentAdmin.paymentDetails.mfs?.bkash ||
                    inspectPaymentAdmin.paymentDetails.mfs?.nagad ||
                    inspectPaymentAdmin.paymentDetails.mfs?.rocket) && (
                    <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/75 p-4 space-y-2.5">
                      <h4 className="font-extrabold text-[#072B66]">মোবাইল ব্যাংকিং (MFS)</h4>
                      <div className="space-y-2">
                        {inspectPaymentAdmin.paymentDetails.mfs?.bkash && (
                          <div className="rounded-xl bg-white border border-[#90CAF9]/50 px-3 py-2 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] font-bold text-pink-700 block">
                                bKash ({inspectPaymentAdmin.paymentDetails.mfs?.bkashType || "Personal"})
                              </span>
                              <span className="font-mono font-extrabold text-[#072B66]">
                                {inspectPaymentAdmin.paymentDetails.mfs.bkash}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyPaymentValue(
                                  inspectPaymentAdmin.paymentDetails.mfs.bkash,
                                  "adm-bkash"
                                )
                              }
                              className="p-1.5 rounded-lg bg-[#E3F2FD] text-[#0D47A1] cursor-pointer"
                            >
                              {copiedPaymentKey === "adm-bkash" ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        )}
                        {inspectPaymentAdmin.paymentDetails.mfs?.nagad && (
                          <div className="rounded-xl bg-white border border-[#90CAF9]/50 px-3 py-2 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] font-bold text-orange-700 block">Nagad</span>
                              <span className="font-mono font-extrabold text-[#072B66]">
                                {inspectPaymentAdmin.paymentDetails.mfs.nagad}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyPaymentValue(
                                  inspectPaymentAdmin.paymentDetails.mfs.nagad,
                                  "adm-nagad"
                                )
                              }
                              className="p-1.5 rounded-lg bg-[#E3F2FD] text-[#0D47A1] cursor-pointer"
                            >
                              {copiedPaymentKey === "adm-nagad" ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        )}
                        {inspectPaymentAdmin.paymentDetails.mfs?.rocket && (
                          <div className="rounded-xl bg-white border border-[#90CAF9]/50 px-3 py-2 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] font-bold text-purple-700 block">Rocket</span>
                              <span className="font-mono font-extrabold text-[#072B66]">
                                {inspectPaymentAdmin.paymentDetails.mfs.rocket}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyPaymentValue(
                                  inspectPaymentAdmin.paymentDetails.mfs.rocket,
                                  "adm-rocket"
                                )
                              }
                              className="p-1.5 rounded-lg bg-[#E3F2FD] text-[#0D47A1] cursor-pointer"
                            >
                              {copiedPaymentKey === "adm-rocket" ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {inspectPaymentAdmin.paymentDetails.otherGateway && (
                    <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/75 p-4 space-y-1">
                      <span className="text-[11px] font-extrabold text-[#072B66] block">
                        অন্যান্য পেমেন্ট গেটওয়ে / আন্তর্জাতিক তথ্য
                      </span>
                      <p className="text-slate-700 whitespace-pre-line">
                        {inspectPaymentAdmin.paymentDetails.otherGateway}
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <div className="rounded-2xl bg-[#F4F9FF] border border-dashed border-[#90CAF9] p-8 text-center space-y-2">
                  <Wallet className="w-8 h-8 text-[#90CAF9] mx-auto" />
                  <p className="font-bold text-[#072B66]">কোনো পেমেন্ট রিসিভিং তথ্য পাওয়া যায়নি</p>
                  <p className="text-[11px] text-slate-500">
                    এই অ্যাডমিন এখনও তাঁর প্রোফাইল সেটিংস থেকে ব্যাংক বা মোবাইল ব্যাংকিং তথ্য সংরক্ষণ করেননি।
                  </p>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setInspectPaymentAdmin(null)}
                  className="btn-outline py-2 px-4 text-xs cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
