"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  Users,
  GraduationCap,
  Library,
  MessageSquare,
  Plus,
  Trash2,
  CheckCircle,
  Briefcase,
  ChevronRight,
  UserCheck,
  UserX,
  Shield,
  Clock,
  RefreshCw,
  CalendarCheck2,
  CheckCircle2,
  CalendarX2,
  AlertTriangle,
  Check,
  X,
  Loader2,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { getCurrentUser, getStoredData, initStore } from "@/lib/store";
import { deleteUserAction } from "@/app/actions/userActions";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [deleteTargetUser, setDeleteTargetUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(false);
  const [pendingEnrollmentsCount, setPendingEnrollmentsCount] = useState(0);
  const [pendingAppsCount, setPendingAppsCount] = useState(0);

  // Courses state driven by 3 core courses from siteConfig
  const [courses, setCourses] = useState(
    siteConfig.courses.map((c, idx) => ({
      _id: String(c._id || c.slug || c.id || idx + 1),
      id: c.slug || String(idx + 1),
      title: c.titleBn,
      teacher: c.instructor,
      schedule: c.schedule,
      fee: c.fee,
      seats: "15",
      enrolled: 10,
    }))
  );

  // System stats state
  const [stats, setStats] = useState({
    registeredStudents: 0,
    runningCourses: 0,
    experiencedTeachers: 0,
    certifiedStudents: 0,
  });

  // Users state with account status and roles
  const [users, setUsers] = useState([]);

  // Teacher Attendance Monitoring State
  const [teacherAttendanceRecords, setTeacherAttendanceRecords] = useState([]);
  const [attendanceDateFilter, setAttendanceDateFilter] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [attendanceStats, setAttendanceStats] = useState({
    totalDaysPresent: 0,
    totalClassesConducted: 0,
    totalTeachingHours: 0,
  });
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  const fetchTeacherAttendanceAdmin = async (filterDate) => {
    try {
      setLoadingAttendance(true);
      const targetDate = filterDate || attendanceDateFilter;
      const res = await fetch(`/api/teacher-attendance?date=${encodeURIComponent(targetDate)}`);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setTeacherAttendanceRecords(data.records || []);
        if (data.stats) setAttendanceStats(data.stats);
      }
    } catch (err) {
      console.error("Error loading teacher attendance for admin:", err);
    } finally {
      setLoadingAttendance(false);
    }
  };

  // Teacher Leaves State for Admin
  const [teacherLeaves, setTeacherLeaves] = useState([]);
  const [loadingLeaves, setLoadingLeaves] = useState(false);
  const [leaveStatusFilter, setLeaveStatusFilter] = useState("all");
  const [pendingLeavesCount, setPendingLeavesCount] = useState(0);
  const [leaveStats, setLeaveStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    emergency: 0,
  });
  const [reviewingLeaveId, setReviewingLeaveId] = useState(null);
  const [reviewRemarks, setReviewRemarks] = useState("");
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [reviewAction, setReviewAction] = useState("approved"); // "approved" | "rejected"

  const fetchTeacherLeavesAdmin = async (filterStatus) => {
    try {
      setLoadingLeaves(true);
      const targetStatus = filterStatus !== undefined ? filterStatus : leaveStatusFilter;
      const url =
        targetStatus && targetStatus !== "all"
          ? `/api/teacher-leaves?status=${encodeURIComponent(targetStatus)}`
          : "/api/teacher-leaves";
      const res = await fetch(url);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setTeacherLeaves(data.leaves || []);
        if (data.stats) {
          setLeaveStats(data.stats);
          setPendingLeavesCount(data.stats.pending || 0);
        }
      }
    } catch (err) {
      console.error("Error loading teacher leaves for admin:", err);
    } finally {
      setLoadingLeaves(false);
    }
  };

  const handleOpenReviewModal = (leave, action) => {
    setSelectedLeave(leave);
    setReviewAction(action);
    setReviewRemarks(leave.adminRemarks || "");
    setShowReviewModal(true);
  };

  const handleConfirmReview = async () => {
    if (!selectedLeave) return;
    try {
      setReviewingLeaveId(selectedLeave._id || selectedLeave.id);
      const res = await fetch(`/api/teacher-leaves/${selectedLeave._id || selectedLeave.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": currentUser?.id || "",
          "x-user-role": currentUser?.role || "admin",
          "x-user-email": currentUser?.email || "",
        },
        body: JSON.stringify({
          status: reviewAction,
          adminRemarks: reviewRemarks,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || "ছুটির আবেদনটি আপডেট করা হয়েছে।");
        setShowReviewModal(false);
        setSelectedLeave(null);
        setReviewRemarks("");
        fetchTeacherLeavesAdmin();
      } else {
        toast.error(data.message || "আপডেট করা যায়নি।");
      }
    } catch {
      toast.error("সার্ভার ত্রুটি হয়েছে।");
    } finally {
      setReviewingLeaveId(null);
    }
  };

  const loadUsersAndStats = async () => {
    initStore();
    const curr = getCurrentUser();
    setCurrentUser(curr);

    // Fetch live stats from API
    try {
      const resStats = await fetch("/api/users/stats");
      const dataStats = await resStats.json().catch(() => ({}));
      if (dataStats.success && dataStats.stats) {
        setStats(dataStats.stats);
      }
    } catch {
      // Ignore stats fetch error
    }

    // Fetch live users
    try {
      setLoadingUsers(true);
      const res = await fetch("/api/users/users", {
        headers: {
          "x-user-id": curr?.id || "",
          "x-user-role": curr?.role || "admin",
          "x-user-email": curr?.email || "",
        },
      });
      const data = await res.json().catch(() => []);
      if (Array.isArray(data)) {
        setUsers(
          data.map((u) => ({
            ...u,
            status: u.status || "active",
          }))
        );
      } else {
        const storedUsers = getStoredData("qk_users", []);
        setUsers(storedUsers.map((u) => ({ ...u, status: u.status || "active" })));
      }
    } catch {
      const storedUsers = getStoredData("qk_users", []);
      setUsers(storedUsers.map((u) => ({ ...u, status: u.status || "active" })));
    } finally {
      setLoadingUsers(false);
    }

    // Fetch pending counts for notice banners
    try {
      const [resEnr, resApp, resLeaves] = await Promise.all([
        fetch("/api/course-enrollments?status=pending"),
        fetch("/api/teacher-applications?status=pending"),
        fetch("/api/teacher-leaves?status=pending"),
      ]);
      const dataEnr = await resEnr.json().catch(() => ({}));
      const dataApp = await resApp.json().catch(() => ({}));
      const dataLeaves = await resLeaves.json().catch(() => ({}));
      if (dataEnr.success) setPendingEnrollmentsCount(dataEnr.count || 0);
      if (dataApp.success) setPendingAppsCount(dataApp.count || 0);
      if (dataLeaves.success) setPendingLeavesCount(dataLeaves.stats?.pending || dataLeaves.count || 0);
    } catch {
      // Ignore count fetch errors
    }
  };

  useEffect(() => {
    loadUsersAndStats();
    fetchTeacherAttendanceAdmin();
    fetchTeacherLeavesAdmin();
  }, []);

  // Synchronize active tab with URL hash / search params (#users, #courses, ?tab=users)
  useEffect(() => {
    const handleUrlSync = () => {
      if (typeof window === "undefined") return;
      const hash = window.location.hash.replace(/^#/, "").toLowerCase();
      const params = new URLSearchParams(window.location.search);
      const tabParam = (params.get("tab") || "").toLowerCase();

      const activeTarget = tabParam || hash;

      if (activeTarget === "users") {
        setActiveTab("users");
        setTimeout(() => {
          const el = document.getElementById("users");
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }, 100);
      } else if (activeTarget === "courses" || activeTarget === "overview") {
        setActiveTab("overview");
        setTimeout(() => {
          const el = document.getElementById("courses");
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }, 100);
      } else if (activeTarget === "attendance") {
        setActiveTab("attendance");
        setTimeout(() => {
          const el = document.getElementById("attendance");
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }, 100);
      } else if (activeTarget === "leaves" || activeTarget === "teacher-leaves") {
        setActiveTab("leaves");
        setTimeout(() => {
          const el = document.getElementById("leaves");
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }, 100);
      }
    };

    handleUrlSync();
    window.addEventListener("hashchange", handleUrlSync);
    window.addEventListener("popstate", handleUrlSync);

    return () => {
      window.removeEventListener("hashchange", handleUrlSync);
      window.removeEventListener("popstate", handleUrlSync);
    };
  }, []);

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    if (typeof window !== "undefined") {
      const targetHash = tabId === "overview" ? "#courses" : `#${tabId}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, "", `${window.location.pathname}${targetHash}`);
        window.dispatchEvent(new Event("hashchange"));
      }
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === "suspended" ? "active" : "suspended";
    try {
      const res = await fetch(`/api/users/users/${userId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": currentUser?.id || "",
          "x-user-role": currentUser?.role || "admin",
          "x-user-email": currentUser?.email || "",
        },
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || `অ্যাকাউন্টটি ${newStatus === "active" ? "সক্রিয়" : "স্থগিত"} করা হয়েছে!`);
        setUsers((prev) =>
          prev.map((u) => (u._id === userId || u.id === userId ? { ...u, status: data.status } : u))
        );
      } else {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId || u.id === userId ? { ...u, status: newStatus } : u))
        );
        toast.success(`অ্যাকাউন্টটি ${newStatus === "active" ? "সক্রিয়" : "স্থগিত"} করা হয়েছে!`);
      }
    } catch {
      setUsers((prev) =>
        prev.map((u) => (u._id === userId || u.id === userId ? { ...u, status: newStatus } : u))
      );
      toast.success(`অ্যাকাউন্টটি ${newStatus === "active" ? "সক্রিয়" : "স্থগিত"} করা হয়েছে!`);
    }
  };

  const handleConfirmDeleteUser = async () => {
    if (!deleteTargetUser) return;
    const targetId = deleteTargetUser._id || deleteTargetUser.id;
    setDeletingUser(true);

    try {
      const res = await deleteUserAction(targetId);
      if (res?.success) {
        toast.success(res.message || "ব্যবহারকারীর অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলা হয়েছে।");
        setUsers((prev) => prev.filter((u) => String(u._id || u.id) !== String(targetId)));
        setDeleteTargetUser(null);
        loadUsersAndStats();
      } else {
        toast.error(res?.message || "ব্যবহারকারী মুছে ফেলতে সমস্যা হয়েছে।");
      }
    } catch {
      toast.error("সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।");
    } finally {
      setDeletingUser(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await fetch(`/api/users/users/${userId}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": currentUser?.id || "",
          "x-user-role": currentUser?.role || "admin",
          "x-user-email": currentUser?.email || "",
        },
        body: JSON.stringify({ role: newRole }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || `রোল সফলভাবে ${newRole} এ পরিবর্তিত হয়েছে!`);
        setUsers((prev) =>
          prev.map((u) => (u._id === userId || u.id === userId ? { ...u, role: newRole } : u))
        );
      } else {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId || u.id === userId ? { ...u, role: newRole } : u))
        );
        toast.success(`রোল সফলভাবে ${newRole} এ পরিবর্তিত হয়েছে!`);
      }
    } catch {
      setUsers((prev) =>
        prev.map((u) => (u._id === userId || u.id === userId ? { ...u, role: newRole } : u))
      );
      toast.success(`রোল সফলভাবে ${newRole} এ পরিবর্তিত হয়েছে!`);
    }
  };

  // New course form
  const [newCourse, setNewCourse] = useState({ title: "", teacher: "", fee: "", seats: "" });
  const [showAddCourse, setShowAddCourse] = useState(false);

  const handleAddCourse = (e) => {
    e.preventDefault();
    if (!newCourse.title || !newCourse.fee) return;
    const newId = String(Date.now());
    const added = {
      _id: newId,
      id: newId,
      title: newCourse.title,
      teacher: newCourse.teacher || "আন্তর্জাতিক ক্বারী পরিষদ",
      schedule: "সপ্তাহে ৩ দিন (৪৫ মিনিট)",
      fee: newCourse.fee,
      seats: newCourse.seats || "১৫",
      enrolled: 0,
    };
    setCourses([...courses, added]);
    setNewCourse({ title: "", teacher: "", fee: "", seats: "" });
    setShowAddCourse(false);
    toast.success("নতুন কোর্স সফলভাবে যুক্ত হয়েছে!");
  };

  const handleDeleteCourse = (id) => {
    setCourses(courses.filter((c) => (c._id || c.id) !== id));
    toast.info("কোর্স মুছে ফেলা হয়েছে।");
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Notices: Teacher Recruitment & Course Enrollment Management */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Course Enrollments Management Card */}
        <div className="card-ice flex flex-col justify-between gap-4 border border-[#90CAF9]">
          <div className="flex items-start gap-3">
            <div className="icon-box-primary">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#0D47A1]">
                  কোর্স ভর্তি আবেদন ও শিক্ষার্থী আইডি (0401+)
                </h2>
                {pendingEnrollmentsCount > 0 && (
                  <span className="badge-pending">
                    অপেক্ষমাণ: {pendingEnrollmentsCount} টি
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1">
                শিক্ষার্থীদের কোর্স ভর্তি আবেদন অনুমোদন করুন, স্টুডেন্ট আইডি বরাদ্দ করুন অথবা কারণ দর্শিয়ে আবেদন প্রত্যাখ্যান করুন।
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/admin/course-enrollments"
            className="btn-primary self-start"
          >
            <span>ভর্তি আবেদন তালিকা দেখুন</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Teacher Applications Card */}
        <div className="card-white flex flex-col justify-between gap-4 p-5!">
          <div className="flex items-start gap-3">
            <div className="icon-box-primary">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#0D47A1]">
                  শিক্ষক নিয়োগ আবেদন ও আইডি (0203+)
                </h2>
                {pendingAppsCount > 0 && (
                  <span className="badge-pending">
                    অপেক্ষমাণ: {pendingAppsCount} টি
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1">
                আন্তর্জাতিক শিক্ষকদের আবেদন পর্যালোচনা করুন এবং অনুমোদনের সাথে সাথে 0203+ আইডি বরাদ্দ করুন।
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/admin/teacher-applications"
            className="btn-accent self-start"
          >
            <span>শিক্ষক আবেদন দেখুন</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Overview Metric Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-white-sm relative overflow-hidden">
          <p className="text-xs font-semibold text-slate-600">নিবন্ধিত শিক্ষার্থী</p>
          <h3 className="text-2xl font-black text-[#0D47A1] mt-1">{stats.registeredStudents} জন</h3>
        </div>

        <div className="card-white-sm relative overflow-hidden">
          <p className="text-xs font-semibold text-slate-600">চলমান মূল কোর্স</p>
          <h3 className="text-2xl font-black text-[#2196F3] mt-1">{stats.runningCourses || courses.length} টি</h3>
        </div>

        <div className="card-white-sm relative overflow-hidden">
          <p className="text-xs font-semibold text-slate-600">অনুমোদিত শিক্ষক</p>
          <h3 className="text-2xl font-black text-[#2196F3] mt-1">{stats.experiencedTeachers} জন</h3>
        </div>

        <div className="card-white-sm relative overflow-hidden">
          <p className="text-xs font-semibold text-slate-600">সার্টিফিকেট প্রদান</p>
          <h3 className="text-2xl font-black text-[#0D47A1] mt-1">{stats.certifiedStudents} টি</h3>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#90CAF9]/50 pb-2">
        {[
          { id: "overview", label: "কোর্স ব্যবস্থাপনা", icon: BookOpen },
          { id: "users", label: "ব্যবহারকারী তালিকা", icon: Users },
          { id: "attendance", label: "শিক্ষক হাজিরা পর্যবেক্ষণ", icon: CalendarCheck2 },
          {
            id: "leaves",
            label: "শিক্ষক ছুটির আবেদন",
            icon: CalendarX2,
            badge: pendingLeavesCount,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer relative ${activeTab === tab.id
                ? "bg-[#0D47A1] text-white shadow-xs"
                : "bg-white text-[#0D47A1] border border-[#90CAF9] hover:bg-[#E3F2FD]"
                }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {Boolean(tab.badge && tab.badge > 0) && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-white animate-pulse">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Courses Management */}
      {activeTab === "overview" && (
        <div id="courses" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0D47A1]">চলমান কোর্স ও বিভাগসমূহ</h2>
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard/admin/course-management"
                className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1 shadow-2xs"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>কোর্স ব্যবস্থাপনা হাব</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {showAddCourse && (
            <form onSubmit={handleAddCourse} className="card-white space-y-3 p-5!">
              <h3 className="text-xs font-bold text-[#0D47A1]">নতুন কোর্সের তথ্য দিন</h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="কোর্সের নাম *"
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                  className="form-input"
                  required
                />
                <input
                  type="text"
                  placeholder="শিক্ষক / পরিষদ"
                  value={newCourse.teacher}
                  onChange={(e) => setNewCourse({ ...newCourse, teacher: e.target.value })}
                  className="form-input"
                />
                <input
                  type="text"
                  placeholder="ফি (যেমন: $70/মাস) *"
                  value={newCourse.fee}
                  onChange={(e) => setNewCourse({ ...newCourse, fee: e.target.value })}
                  className="form-input"
                  required
                />
                <input
                  type="text"
                  placeholder="আসন সংখ্যা (যেমন: ১৫)"
                  value={newCourse.seats}
                  onChange={(e) => setNewCourse({ ...newCourse, seats: e.target.value })}
                  className="form-input"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCourse(false)}
                  className="btn-outline py-1.5 px-3"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="btn-primary py-1.5 px-4"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {courses.map((course) => (
              <div
                key={course._id || course.id}
                className="card-white card-interactive p-5! space-y-3"
              >
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-sm text-[#0D47A1]">{course.title}</h3>
                  <button
                    onClick={() => handleDeleteCourse(course._id || course.id)}
                    className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-slate-500">প্রশিক্ষক: {course.teacher}</p>
                <div className="flex justify-between text-xs pt-2 border-t border-[#90CAF9]/30">
                  <span className="font-bold text-[#0D47A1]">{course.fee}</span>
                  <span className="text-slate-500">ভর্তি: {course.enrolled}/{course.seats}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Users List */}
      {activeTab === "users" && (
        <div id="users" className="card-white space-y-4 p-5!">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0D47A1]">সিস্টেম ব্যবহারকারী, শিক্ষক ও শিক্ষার্থী তালিকা</h2>
              <p className="text-xs text-slate-500 mt-0.5">অ্যাকাউন্ট সক্রিয়/স্থগিত করুন এবং প্রাতিষ্ঠানিক রোল পরিচালনা করুন।</p>
            </div>
            <button
              onClick={loadUsersAndStats}
              disabled={loadingUsers}
              className="btn-outline py-1 px-2.5 text-xs flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingUsers ? "animate-spin" : ""}`} />
              <span>রিফ্রেশ</span>
            </button>
          </div>

          <div className="table-wrapper">
            <table className="table-element">
              <thead className="table-head">
                <tr>
                  <th className="table-th">নাম</th>
                  <th className="table-th">ইমেইল</th>
                  <th className="table-th">রোল (Role)</th>
                  <th className="table-th">আইডি</th>
                  <th className="table-th text-center">অ্যাকাউন্ট স্থিতি</th>
                  <th className="table-th text-right">অ্যাকশন ও রোল পরিবর্তন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#90CAF9]/30">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-xs text-slate-500 font-medium">
                      {loadingUsers ? "ব্যবহারকারী তালিকা লোড হচ্ছে..." : "কোনো ব্যবহারকারী পাওয়া যায়নি।"}
                    </td>
                  </tr>
                ) : (
                  users.map((u) => {
                    const userId = u._id || u.id;
                    const isSuspended = u.status === "suspended";
                    const isSelf =
                      (currentUser?.id && String(currentUser.id) === String(userId)) ||
                      (currentUser?.email &&
                        u.email &&
                        currentUser.email.toLowerCase() === u.email.toLowerCase());
                    const canDelete =
                      !isSelf &&
                      u.role !== "super_admin" &&
                      !(u.role === "admin" && currentUser?.role !== "super_admin");
                    const roleMeta = siteConfig.roleLabels?.[u.role] || {
                      bn: u.role,
                      badgeClass: "badge-success",
                    };

                    return (
                      <tr key={userId} className="hover:bg-[#E3F2FD]/20">
                        <td className="table-td font-semibold text-[#0D47A1]">{u.name}</td>
                        <td className="table-td text-slate-600">{u.email}</td>
                        <td className="table-td">
                          <span className={roleMeta.badgeClass}>
                            {roleMeta.bn}
                          </span>
                        </td>
                        <td className="table-td font-mono font-bold text-slate-700">
                          {u.teacherId || u.studentId || "—"}
                        </td>
                        <td className="table-td text-center">
                          <span className={isSuspended ? "badge-suspended" : "badge-active"}>
                            {isSuspended ? "স্থগিত (Suspended)" : "সক্রিয় (Active)"}
                          </span>
                        </td>
                        <td className="table-td text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* Role selector dropdown */}
                            {u.role !== "super_admin" && (
                              <select
                                value={u.role || "student"}
                                onChange={(e) => handleRoleChange(userId, e.target.value)}
                                className="form-select text-[11px] py-1 px-1.5 h-auto rounded border border-slate-300"
                                title="ব্যবহারকারীর রোল পরিবর্তন করুন"
                              >
                                <option value="student">শিক্ষার্থী</option>
                                <option value="teacher">শিক্ষক</option>
                                <option value="admin">অ্যাডমিন</option>
                              </select>
                            )}

                            {/* Account status toggle button */}
                            {u.role !== "super_admin" && !isSelf && (
                              <button
                                onClick={() => handleToggleStatus(userId, u.status)}
                                className={`py-1 px-2.5 rounded text-[11px] font-bold transition cursor-pointer ${isSuspended
                                  ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                                  : "bg-amber-600 hover:bg-amber-700 text-white"
                                  }`}
                                title={isSuspended ? "অ্যাকাউন্ট পুনরায় সক্রিয় করুন" : "অ্যাকাউন্ট স্থগিত করুন"}
                              >
                                {isSuspended ? "সক্রিয় করুন" : "স্থগিত করুন"}
                              </button>
                            )}

                            {/* Permanent Delete User button (with self & hierarchy guard) */}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => setDeleteTargetUser(u)}
                                className="inline-flex items-center gap-1 py-1 px-2.5 rounded bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition cursor-pointer shadow-2xs"
                                title="ব্যবহারকারী স্থায়ীভাবে মুছে ফেলুন"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>মুছুন</span>
                              </button>
                            )}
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

      {/* Tab 3: Teacher Attendance Monitoring */}
      {activeTab === "attendance" && (
        <div id="attendance" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <div>
              <h2 className="text-base font-bold text-[#0D47A1] flex items-center gap-2">
                <CalendarCheck2 className="w-5 h-5 text-emerald-600" />
                শিক্ষক দৈনিক হাজিরা ও ক্লাস লগ পর্যবেক্ষণ
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                শিক্ষকবৃন্দের দৈনিক উপস্থিতি, পরিচালিত ক্লাসের বিবরণ ও পাঠদানের সময়কাল ট্র্যাক করুন
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
                <label className="text-[11px] font-semibold text-slate-600">তারিখ:</label>
                <input
                  type="date"
                  value={attendanceDateFilter}
                  onChange={(e) => {
                    setAttendanceDateFilter(e.target.value);
                    fetchTeacherAttendanceAdmin(e.target.value);
                  }}
                  className="bg-transparent text-xs font-bold text-[#0D47A1] outline-hidden cursor-pointer"
                />
              </div>

              <button
                onClick={() => fetchTeacherAttendanceAdmin(attendanceDateFilter)}
                disabled={loadingAttendance}
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-[#0D47A1] hover:bg-slate-50 transition cursor-pointer"
                title="রিফ্রেশ করুন"
              >
                <RefreshCw className={`w-4 h-4 ${loadingAttendance ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* Daily Attendance Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card-white-sm border-l-4 border-l-emerald-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-600">উপস্থিত শিক্ষক</p>
                  <h3 className="text-2xl font-black text-emerald-700 mt-1">
                    {attendanceStats.totalDaysPresent || teacherAttendanceRecords.length} জন
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <UserCheck className="w-5 h-5" />
                </div>
              </div>
            </div>

            <div className="card-white-sm border-l-4 border-l-[#2196F3]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-600">মোট পরিচালিত ক্লাস</p>
                  <h3 className="text-2xl font-black text-[#0D47A1] mt-1">
                    {attendanceStats.totalClassesConducted || 0} টি
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0D47A1] flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
              </div>
            </div>

            <div className="card-white-sm border-l-4 border-l-amber-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-600">মোট পাঠদানের সময়কাল</p>
                  <h3 className="text-2xl font-black text-amber-700 mt-1">
                    {attendanceStats.totalTeachingHours || 0} ঘণ্টা
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          {/* Teacher Attendance & Class Log Table */}
          <div className="table-responsive">
            <table className="table-default">
              <thead className="table-thead">
                <tr>
                  <th className="table-th">শিক্ষক ও আইডি</th>
                  <th className="table-th">চেক-ইন সময়</th>
                  <th className="table-th text-center">স্ট্যাটাস</th>
                  <th className="table-th text-center">মোট ক্লাস ও সময়</th>
                  <th className="table-th">পরিচালিত ক্লাসের বিবরণ ও বিষয়</th>
                </tr>
              </thead>
              <tbody className="table-tbody">
                {loadingAttendance ? (
                  <tr>
                    <td colSpan={5} className="table-td text-center py-8 text-slate-400">
                      <div className="flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin text-[#0D47A1]" />
                        <span>হাজিরা তথ্য লোড হচ্ছে...</span>
                      </div>
                    </td>
                  </tr>
                ) : teacherAttendanceRecords.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="table-td text-center py-10 text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-1">
                        <CalendarCheck2 className="w-8 h-8 text-slate-300 mb-1" />
                        <p className="text-sm font-semibold text-slate-600">
                          উক্ত তারিখে ({attendanceDateFilter}) কোনো শিক্ষকের হাজিরার তথ্য পাওয়া যায়নি।
                        </p>
                        <p className="text-xs text-slate-400">
                          শিক্ষকগণ ড্যাশবোর্ড থেকে দৈনিক চেক-ইন ও ক্লাস লগ এন্ট্রি দিলে এখানে তালিকাভুক্ত হবে।
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  teacherAttendanceRecords.map((rec) => {
                    const recId = rec._id || `${rec.teacherEmail}-${rec.date}`;
                    const classes = Array.isArray(rec.classesConducted) ? rec.classesConducted : [];
                    return (
                      <tr key={recId} className="hover:bg-[#E3F2FD]/20">
                        <td className="table-td">
                          <div className="font-bold text-[#0D47A1]">{rec.teacherName}</div>
                          <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                            ID: {rec.teacherId || "0203"} • {rec.teacherEmail}
                          </div>
                        </td>
                        <td className="table-td text-slate-700 font-semibold whitespace-nowrap">
                          {rec.checkInTime || "—"}
                        </td>
                        <td className="table-td text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${rec.status === "present"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : rec.status === "late"
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : "bg-rose-50 text-rose-700 border border-rose-200"
                              }`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            {rec.status === "present"
                              ? "উপস্থিত"
                              : rec.status === "late"
                                ? "বিলম্বিত"
                                : "অনুপস্থিত"}
                          </span>
                        </td>
                        <td className="table-td text-center whitespace-nowrap">
                          <span className="font-bold text-[#0D47A1]">{rec.totalClasses || classes.length} টি ক্লাস</span>
                          <div className="text-[11px] text-slate-500 font-medium">
                            {rec.totalHours || 0} ঘণ্টা
                          </div>
                        </td>
                        <td className="table-td">
                          {classes.length > 0 ? (
                            <div className="space-y-1.5 max-w-md">
                              {classes.map((cls, idx) => (
                                <div
                                  key={idx}
                                  className="text-xs bg-slate-50 p-2 rounded-lg border border-slate-200/80"
                                >
                                  <div className="flex items-center justify-between font-bold text-[#0D47A1] gap-2">
                                    <span>{cls.courseTitle || "সাধারণ ক্লাস"}</span>
                                    <span className="text-[11px] font-semibold text-slate-600 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                                      {cls.durationHours || 1} ঘণ্টা • {cls.studentCount || 0} জন
                                    </span>
                                  </div>
                                  {cls.topic && (
                                    <div className="text-slate-700 text-[11px] mt-0.5">
                                      <span className="font-semibold text-slate-500">বিষয়:</span> {cls.topic}
                                    </div>
                                  )}
                                  {cls.notes && (
                                    <div className="text-slate-500 text-[10px] italic mt-0.5">
                                      {cls.notes}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">কোনো ক্লাসের লগ নেই</span>
                          )}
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

      {/* Tab 4: Teacher Leaves Management */}
      {activeTab === "leaves" && (
        <div id="leaves" className="space-y-4">
          {/* Header & Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <div>
              <h2 className="text-base font-bold text-[#0D47A1] flex items-center gap-2">
                <CalendarX2 className="w-5 h-5 text-amber-600" />
                শিক্ষক ছুটির আবেদন ও পর্যালোচনা
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                শিক্ষকবৃন্দের ছুটির আবেদনসমূহ পর্যালোচনা করুন, ৭ দিনের পূর্ব বিজ্ঞপ্তি নীতি ও জরুরি ছুটি যাচাই করে অনুমোদন বা বাতিল করুন।
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchTeacherLeavesAdmin(leaveStatusFilter)}
                disabled={loadingLeaves}
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-[#0D47A1] hover:bg-slate-50 transition cursor-pointer"
                title="রিফ্রেশ করুন"
              >
                <RefreshCw className={`w-4 h-4 ${loadingLeaves ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* Metric Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="card-white-sm border-l-4 border-l-[#2196F3]">
              <p className="text-xs font-semibold text-slate-600">মোট আবেদন</p>
              <h3 className="text-2xl font-black text-[#0D47A1] mt-1">{leaveStats.total || 0} টি</h3>
            </div>
            <div className="card-white-sm border-l-4 border-l-amber-500">
              <p className="text-xs font-semibold text-slate-600">অপেক্ষমাণ আবেদন</p>
              <h3 className="text-2xl font-black text-amber-600 mt-1">{leaveStats.pending || 0} টি</h3>
            </div>
            <div className="card-white-sm border-l-4 border-l-emerald-600">
              <p className="text-xs font-semibold text-slate-600">অনুমোদিত আবেদন</p>
              <h3 className="text-2xl font-black text-emerald-700 mt-1">{leaveStats.approved || 0} টি</h3>
            </div>
            <div className="card-white-sm border-l-4 border-l-rose-500">
              <p className="text-xs font-semibold text-slate-600">জরুরি ছুটি (Emergency)</p>
              <h3 className="text-2xl font-black text-rose-700 mt-1">{leaveStats.emergency || 0} টি</h3>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: "সকল আবেদন" },
              { id: "pending", label: "অপেক্ষমাণ", count: leaveStats.pending },
              { id: "approved", label: "অনুমোদিত", count: leaveStats.approved },
              { id: "rejected", label: "প্রত্যাখ্যাত", count: leaveStats.rejected },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setLeaveStatusFilter(f.id);
                  fetchTeacherLeavesAdmin(f.id);
                }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${leaveStatusFilter === f.id
                  ? "bg-[#0D47A1] text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                  }`}
              >
                <span>{f.label}</span>
                {f.count !== undefined && f.count > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] ${leaveStatusFilter === f.id
                      ? "bg-white text-[#0D47A1]"
                      : "bg-slate-100 text-slate-700"
                      }`}
                  >
                    {f.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Leaves Table */}
          <div className="table-responsive">
            <table className="table-default">
              <thead className="table-thead">
                <tr>
                  <th className="table-th">শিক্ষক ও আইডি</th>
                  <th className="table-th">ছুটির ধরন ও মেয়াদ</th>
                  <th className="table-th">নীতিমালা ও কারণ</th>
                  <th className="table-th">বিকল্প শিক্ষক</th>
                  <th className="table-th text-center">স্ট্যাটাস</th>
                  <th className="table-th text-right">কার্যক্রম</th>
                </tr>
              </thead>
              <tbody className="table-tbody">
                {loadingLeaves ? (
                  <tr>
                    <td colSpan={6} className="table-td text-center py-8 text-slate-400">
                      <div className="flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin text-[#0D47A1]" />
                        <span>ছুটির আবেদন লোড হচ্ছে...</span>
                      </div>
                    </td>
                  </tr>
                ) : teacherLeaves.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="table-td text-center py-10 text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-1">
                        <CalendarX2 className="w-8 h-8 text-slate-300 mb-1" />
                        <p className="text-sm font-semibold text-slate-600">
                          কোনো ছুটির আবেদন পাওয়া যায়নি।
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  teacherLeaves.map((leave) => {
                    const lid = leave._id || leave.id;
                    const typeLabel =
                      leave.leaveType === "medical"
                        ? "অসুস্থতাজনিত"
                        : leave.leaveType === "umrah_hajj"
                          ? "হজ্জ / ওমরাহ"
                          : leave.leaveType === "educational"
                            ? "শিক্ষামূলক"
                            : leave.leaveType === "other"
                              ? "অন্যান্য"
                              : "ব্যক্তিগত / পারিবারিক";

                    return (
                      <tr key={lid} className="hover:bg-[#E3F2FD]/20">
                        <td className="table-td">
                          <div className="font-bold text-[#0D47A1]">{leave.teacherName}</div>
                          <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                            ID: {leave.teacherId || "0203"} • {leave.teacherEmail}
                          </div>
                        </td>
                        <td className="table-td">
                          <div className="font-semibold text-slate-800 text-xs">{typeLabel}</div>
                          <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                            {leave.startDate} হতে {leave.endDate}
                          </div>
                          <div className="text-[11px] font-bold text-[#0D47A1] mt-0.5">
                            {leave.daysCount} দিন
                          </div>
                        </td>
                        <td className="table-td max-w-xs">
                          {leave.isEmergency ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 mb-1">
                              <ShieldAlert className="w-3 h-3" />
                              জরুরি ছুটি (Emergency)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 mb-1">
                              ✓ ৭ দিনের সাধারণ ছুটি
                            </span>
                          )}
                          <p className="text-xs text-slate-700 line-clamp-2">{leave.reason}</p>
                          {leave.emergencyReason && leave.isEmergency && (
                            <p className="text-[11px] text-rose-700 italic mt-0.5">
                              জরুরি কারণ: {leave.emergencyReason}
                            </p>
                          )}
                          {leave.adminRemarks && (
                            <div className="text-[11px] bg-slate-100 p-1.5 rounded text-slate-600 mt-1">
                              <span className="font-semibold text-[#0D47A1]">নোট:</span> {leave.adminRemarks}
                            </div>
                          )}
                        </td>
                        <td className="table-td text-xs text-slate-600">
                          {leave.substituteTeacher || <span className="text-slate-400">—</span>}
                        </td>
                        <td className="table-td text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${leave.status === "approved"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : leave.status === "rejected"
                                ? "bg-rose-50 text-rose-700 border border-rose-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                              }`}
                          >
                            {leave.status === "approved"
                              ? "অনুমোদিত"
                              : leave.status === "rejected"
                                ? "প্রত্যাখ্যাত"
                                : "অপেক্ষমাণ"}
                          </span>
                        </td>
                        <td className="table-td text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {leave.status === "pending" ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleOpenReviewModal(leave, "approved")}
                                  className="btn-primary text-[11px] py-1 px-2.5 bg-emerald-600 hover:bg-emerald-700"
                                  title="ছুটি অনুমোদন করুন"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>অনুমোদন</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenReviewModal(leave, "rejected")}
                                  className="py-1 px-2 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition cursor-pointer"
                                  title="ছুটি বাতিল করুন"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>বাতিল</span>
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleOpenReviewModal(leave, leave.status)}
                                className="text-[11px] text-slate-600 hover:text-[#0D47A1] underline cursor-pointer"
                              >
                                মন্তব্য পরিবর্তন
                              </button>
                            )}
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

      {/* Admin Leave Review Modal */}
      {showReviewModal && selectedLeave && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#90CAF9] shadow-2xl p-6 space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3">
              <h3 className="text-sm font-bold text-[#0D47A1] flex items-center gap-1.5">
                <CalendarX2 className="w-4 h-4 text-amber-600" />
                ছুটির আবেদন পর্যালোচনা
              </h3>
              <button
                onClick={() => {
                  setShowReviewModal(false);
                  setSelectedLeave(null);
                }}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-[#0D47A1]">{selectedLeave.teacherName}</div>
              <div className="text-slate-600">
                তারিখ: {selectedLeave.startDate} হতে {selectedLeave.endDate} ({selectedLeave.daysCount} দিন)
              </div>
              <div className="text-slate-600">
                <span className="font-semibold">কারণ:</span> {selectedLeave.reason}
              </div>
              {selectedLeave.isEmergency && (
                <div className="text-rose-700 font-bold">
                  🚨 জরুরি ছুটি: {selectedLeave.emergencyReason}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="form-label text-xs">সিদ্ধান্ত নির্বাচন করুন *</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setReviewAction("approved")}
                    className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${reviewAction === "approved"
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                  >
                    অনুমোদন করুন (Approve)
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewAction("rejected")}
                    className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${reviewAction === "rejected"
                      ? "bg-rose-600 text-white border-rose-600 shadow-xs"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                  >
                    প্রত্যাখ্যান করুন (Reject)
                  </button>
                </div>
              </div>

              <div>
                <label className="form-label text-xs">প্রশাসনিক মন্তব্য / নোট (ঐচ্ছিক)</label>
                <textarea
                  rows={2}
                  value={reviewRemarks}
                  onChange={(e) => setReviewRemarks(e.target.value)}
                  placeholder="শিক্ষকের জ্ঞাতার্থে কোনো দিকনির্দেশনা বা নোট..."
                  className="form-textarea text-xs"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#90CAF9]/40">
              <button
                type="button"
                onClick={() => {
                  setShowReviewModal(false);
                  setSelectedLeave(null);
                }}
                className="btn-outline text-xs py-2 px-3.5"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleConfirmReview}
                disabled={Boolean(reviewingLeaveId)}
                className={`text-xs py-2 px-5 font-bold rounded-xl text-white transition cursor-pointer ${reviewAction === "approved"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-rose-600 hover:bg-rose-700"
                  }`}
              >
                {reviewingLeaveId ? "সংরক্ষণ হচ্ছে..." : "সিদ্ধান্ত নিশ্চিত করুন"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanent Delete User Confirmation Modal */}
      {deleteTargetUser && (
        <div className="fixed inset-0 z-50 bg-[#072B66]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full border border-rose-200 shadow-2xl overflow-hidden font-bornomala">
            <div className="bg-gradient-to-r from-[#072B66] to-[#0D47A1] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-300" />
                <h3 className="text-sm font-extrabold">ব্যবহারকারী অ্যাকাউন্ট মুছে ফেলুন</h3>
              </div>
              <button
                type="button"
                disabled={deletingUser}
                onClick={() => setDeleteTargetUser(null)}
                className="rounded-lg bg-white/15 hover:bg-white/25 p-1 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                আপনি কি নিশ্চিতভাবে নিচের ব্যবহারকারীর অ্যাকাউন্টটি ডেটাবেজ থেকে{" "}
                <span className="font-extrabold text-rose-700">স্থায়ীভাবে মুছে ফেলতে</span> চান? এই কাজটি আর পূর্বাবস্থায় ফিরিয়ে আনা যাবে না।
              </p>

              <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/70 p-4 space-y-1 text-xs">
                <p className="font-extrabold text-[#0D47A1] text-sm">
                  {deleteTargetUser.name || "ব্যবহারকারী"}
                </p>
                <p className="text-slate-600">{deleteTargetUser.email}</p>
                <p className="text-[11px] font-bold text-[#2196F3] pt-1">
                  রোল: {siteConfig.roleLabels?.[deleteTargetUser.role]?.bn || deleteTargetUser.role}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={deletingUser}
                  onClick={() => setDeleteTargetUser(null)}
                  className="rounded-xl border border-[#90CAF9] bg-white px-4 py-2 text-xs font-bold text-[#0D47A1] hover:bg-[#E3F2FD] transition cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  disabled={deletingUser}
                  onClick={handleConfirmDeleteUser}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-5 py-2 text-xs font-extrabold text-white shadow-md transition cursor-pointer disabled:opacity-60"
                >
                  {deletingUser ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>মুছে ফেলা হচ্ছে...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>স্থায়ীভাবে মুছে ফেলুন</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
