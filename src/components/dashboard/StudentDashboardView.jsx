"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  FileCheck,
  Award,
  CalendarDays,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Send,
  ExternalLink,
  RotateCcw,
  IdCard,
  FileSpreadsheet,
  Printer,
  ShieldCheck,
  Sparkles,
  Quote,
  MessageSquare,
  Layers,
  ArrowRightLeft,
  UserCheck,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  getCurrentUser,
  getCourses,
  getAssignments,
  getSubmissions,
  submitAssignment,
  getMonthlyReports,
  initStore,
} from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import QRCode from "react-qr-code";

export default function StudentDashboardView({
  section = "overview",
  sessionUser = null,
  initialEnrollments = [],
  initialTeacherAssignments = [],
  initialMonthlyReports = [],
  initialPublishedCourses = [],
}) {
  const showSection = (name) => section === name;
  const [currentUser, setCurrentUser] = useState(sessionUser);
  const [allCourses, setAllCourses] = useState(() =>
    Array.isArray(initialPublishedCourses) && initialPublishedCourses.length > 0
      ? initialPublishedCourses
      : typeof window !== "undefined"
        ? getCourses()
        : []
  );
  const [assignments, setAssignments] = useState(() =>
    typeof window !== "undefined" ? getAssignments() : []
  );
  const [submissions, setSubmissions] = useState(() =>
    typeof window !== "undefined" ? getSubmissions() : []
  );
  const [monthlyReports, setMonthlyReports] = useState(initialMonthlyReports);

  // Remote enrollments & assignments pre-fetched via SSR
  const [dbEnrollments, setDbEnrollments] = useState(initialEnrollments);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);
  const [teacherAssignments, setTeacherAssignments] = useState(initialTeacherAssignments);

  // Assignment submission modal
  const [selectedAssign, setSelectedAssign] = useState(null);
  const [submitNote, setSubmitNote] = useState("");

  const fetchRemoteData = async (email, sId) => {
    if (!email) {
      setLoadingEnrollments(false);
      return;
    }
    try {
      setLoadingEnrollments(true);
      const headers = buildClientAuthHeaders();
      const res = await fetch(
        buildApiUrl(`/api/course-enrollments?userEmail=${encodeURIComponent(email)}`),
        { headers }
      );
      const data = await res.json().catch(() => ({}));
      if (data.success && Array.isArray(data.enrollments)) {
        setDbEnrollments(data.enrollments);
      }

      try {
        const assignRes = await fetch(buildApiUrl("/api/teacher-student-assignments"), { headers });
        const assignData = await assignRes.json().catch(() => ({}));
        if (assignRes.ok && assignData.success && Array.isArray(assignData.assignments)) {
          setTeacherAssignments(assignData.assignments);
        }
      } catch (assignErr) {
        console.warn("Failed to fetch assigned teachers:", assignErr);
      }

      const repRes = await fetch(
        buildApiUrl(
          `/api/monthly-reports?studentEmail=${encodeURIComponent(email)}&studentId=${encodeURIComponent(sId || "")}`
        ),
        { headers }
      );
      const repData = await repRes.json().catch(() => ({}));
      if (repData.success && Array.isArray(repData.reports) && repData.reports.length > 0) {
        setMonthlyReports(repData.reports);
      } else {
        setMonthlyReports(getMonthlyReports(email));
      }
    } catch (err) {
      console.warn("Failed to fetch remote student data, using store fallback:", err);
      setMonthlyReports(getMonthlyReports(email));
    } finally {
      setLoadingEnrollments(false);
    }
  };

  const refreshData = () => {
    initStore();
    const user = getCurrentUser() || sessionUser;
    setCurrentUser(user);
    if (allCourses.length === 0) setAllCourses(getCourses());
    setAssignments(getAssignments());
    setSubmissions(getSubmissions());
    if (user?.email) {
      fetchRemoteData(user.email, user.studentId);
    }
  };

  // Approved, pending, and rejected enrollments
  const approvedEnrollments = dbEnrollments.filter((e) => e.status === "approved");
  const pendingEnrollments = dbEnrollments.filter((e) => e.status === "pending");
  const rejectedEnrollments = dbEnrollments.filter((e) => e.status === "rejected");

  // Determine Student ID: check user profile first, then approved enrollments
  const studentId =
    currentUser?.studentId ||
    approvedEnrollments.find((e) => e.studentId)?.studentId ||
    null;

  // Filter student's submissions
  const mySubmissions = submissions.filter(
    (s) => s.studentId === currentUser?.id || s.studentEmail === currentUser?.email
  );

  // Compute metrics
  const enrolledCoursesCount = approvedEnrollments.length;
  const completedAssignmentsCount = mySubmissions.filter(
    (s) => s.status === "graded"
  ).length;
  const averageGrade =
    completedAssignmentsCount > 0
      ? "মুমতায (A+)"
      : mySubmissions.length > 0
      ? "মূল্যায়ন চলছে"
      : "এখনও শুরু হয়নি";

  // Calculate overall progress percentage
  const totalTasks = assignments.length;
  const progressPercent = totalTasks > 0
    ? Math.min(100, Math.round((mySubmissions.length / totalTasks) * 100))
    : 0;

  // Handle Submission
  const handleSubmitAssignment = (e) => {
    e.preventDefault();
    if (!selectedAssign) return;

    const res = submitAssignment({
      assignmentId: selectedAssign.id,
      assignmentTitle: selectedAssign.title,
      student: currentUser,
      courseId: selectedAssign.courseId,
      note: submitNote.trim() || "অ্যাসাইনমেন্ট সম্পন্ন হয়েছে।",
    });

    if (res.success) {
      toast.success("অ্যাসাইনমেন্ট সফলভাবে শিক্ষকের কাছে জমা দেওয়া হয়েছে!");
      setSelectedAssign(null);
      setSubmitNote("");
      refreshData();
    } else {
      toast.info(res.message);
    }
  };

  // Primary active monthly report
  const activeReport = monthlyReports.length > 0 ? monthlyReports[0] : null;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="card-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="section-pill">
              শিক্ষার্থী পোর্টাল
            </span>
            <span className="text-xs font-black text-white bg-[#0D47A1] px-3.5 py-1 rounded-full shadow-xs flex items-center gap-1.5 font-bornomala">
              <IdCard className="w-3.5 h-3.5 text-[#90CAF9]" />
              <span>শিক্ষার্থী আইডি: {studentId || "বরাদ্দ প্রক্রিয়াধীন"}</span>
            </span>
          </div>
          <h1 className="page-title-main">
            স্বাগতম, {currentUser?.name || "শিক্ষার্থী"}!
          </h1>
          <p className="page-subtitle-muted">
            {siteConfig.identity.name.bn}-এর অনলাইন ক্লাস, লেকচার নোটস এবং হোমওয়ার্ক অ্যাসাইনমেন্ট পোর্টাল।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href="#conduct"
            className="btn-outline flex items-center gap-1.5 font-bornomala"
          >
            <ShieldCheck className="w-4 h-4 text-[#2196F3]" />
            <span>আচরণবিধি</span>
          </a>
          <a
            href="#monthly-report"
            className="btn-accent flex items-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>মাসিক অভিভাবক রিপোর্ট</span>
          </a>
          <Link
            href="/dashboard/student/assignments"
            className="btn-primary flex items-center gap-2"
          >
            <FileCheck className="w-4 h-4 text-[#90CAF9]" />
            <span>অ্যাসাইনমেন্ট ও টাস্ক</span>
          </Link>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="card-white flex items-center gap-4">
          <div className="icon-box-primary">
            <BookOpen className="w-6 h-6 text-[#0D47A1]" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">অনুমোদিত কোর্স</p>
            <h3 className="text-2xl font-black text-[#0D47A1] mt-0.5">
              {enrolledCoursesCount} টি
            </h3>
          </div>
        </div>

        <div className="card-white flex items-center gap-4">
          <div className="icon-box-primary bg-sky-50 text-[#2196F3]">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">জমা দেওয়া অ্যাসাইনমেন্ট</p>
            <h3 className="text-2xl font-black text-[#2196F3] mt-0.5">
              {mySubmissions.length} টি
            </h3>
          </div>
        </div>

        <div className="card-white flex items-center gap-4">
          <div className="icon-box-primary bg-amber-50 text-amber-600 border-amber-200">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">সার্বিক পারফরম্যান্স</p>
            <h3 className="text-xl font-black text-amber-600 mt-0.5">
              {averageGrade}
            </h3>
          </div>
        </div>
      </div>

      {/* Overall Progress Tracker */}
      <div className="card-white space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="font-bold text-[#0D47A1]">
            সার্বিক পড়াশোনা ও টাস্ক অগ্রগতি (Overall Progress Tracker)
          </span>
          <span className="font-extrabold text-[#2196F3]">{progressPercent}% সম্পন্ন</span>
        </div>
        <div className="w-full bg-[#E3F2FD] border border-[#90CAF9]/60 h-3 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-[#0D47A1] to-[#2196F3] h-full transition-all duration-500 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Quick Submenu Shortcut Cards on Overview */}
      {section === "overview" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              title: "আমার কোর্সসমূহ",
              desc: "আপনার অনুমোদিত কোর্স, লাইভ ক্লাস লিংক ও সিলেবাস",
              href: "/dashboard/student/my-courses",
              icon: BookOpen,
            },
            {
              title: "সকল কোর্সে ভর্তি হোন",
              desc: "নতুন কোর্স দেখুন এবং সরাসরি ভর্তি আবেদন করুন",
              href: "/dashboard/student/available-courses",
              icon: Sparkles,
            },
            {
              title: "অ্যাসাইনমেন্ট ও টাস্ক",
              desc: "চলমান হোমওয়ার্ক দেখুন ও উত্তর জমা দিন",
              href: "/dashboard/student/assignments",
              icon: FileCheck,
            },
            {
              title: "মাসিক ভেরিফাইড রিপোর্ট",
              desc: "অভিভাবকদের জন্য মাসিক অগ্রগতি ও QR সনদ কপি",
              href: "/dashboard/student/monthly-report",
              icon: FileSpreadsheet,
            },
            {
              title: "শিক্ষার্থীদের আচরণবিধি",
              desc: "ক্লাস শিষ্টাচার ও প্রাতিষ্ঠানিক নিয়মাবলি",
              href: "/dashboard/student/conduct",
              icon: ShieldCheck,
            },
          ].map((card) => {
            const CardIcon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="card-white p-4 hover:border-[#2196F3] hover:shadow-md transition flex items-start gap-3 group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] border border-[#90CAF9]/70 text-[#0D47A1] flex items-center justify-center shrink-0 group-hover:bg-[#0D47A1] group-hover:text-white transition">
                  <CardIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-[#0D47A1] group-hover:text-[#2196F3] transition">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* SECTION: Monthly Verified Parent Report ("মাস শেষে প্যারেন্টদের ভেরিফাইডকৃত রিপোর্ট পাঠানো") */}
      {showSection("monthly-report") && (
      <>
      <div id="monthly-report" className="card-white space-y-6 scroll-mt-6 border-2 border-[#90CAF9]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-emerald-50 rounded-lg text-emerald-700 border border-emerald-200">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  অফিসিয়াল অভিভাবক কপি (Verified Guardian Copy)
                </span>
                <h2 className="text-lg font-black text-[#0D47A1] mt-0.5">
                  মাসিক ভেরিফাইড অগ্রগতি পত্র (Monthly Verified Parent Report)
                </h2>
              </div>
            </div>
            <p className="text-xs text-slate-600">
              অভিভাবকদের জন্য প্রতিষ্ঠান কর্তৃক সরাসরি যাচাইকৃত মাসিক মূল্যায়ন ও ক্লাসের সার্বিক রিপোর্ট।
            </p>
          </div>

          {activeReport && (
            <button
              onClick={() => window.print()}
              className="btn-outline flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#0D47A1]" />
              <span>রিপোর্ট প্রিন্ট / সংরক্ষণ</span>
            </button>
          )}
        </div>

        {/* Report Card Body */}
        {!activeReport ? (
          <div className="card-ice p-8 text-center space-y-3 border border-[#90CAF9]/80 rounded-2xl">
            <ShieldCheck className="w-10 h-10 text-[#90CAF9] mx-auto" />
            <h3 className="text-sm font-bold text-[#0D47A1]">
              আপনার কোনো মাসিক ভেরিফাইড অভিভাবক রিপোর্ট এখনও প্রকাশিত হয়নি
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              প্রতি মাস শেষে শিক্ষকের মূল্যায়ন ও পরীক্ষা সেল কর্তৃক যাচাইকরণের পর এখানে আপনার অফিসিয়াল অভিভাবক রিপোর্ট সংরক্ষিত ও দৃশ্যমান হবে।
            </p>
          </div>
        ) : (
          <div className="card-ice p-6 space-y-6 border border-[#90CAF9]/80 rounded-2xl">
            {/* Header Metadata */}
            <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-[#90CAF9]/40 gap-4">
              <div>
                <p className="text-[11px] font-bold text-slate-500 uppercase">প্রতিষ্ঠান:</p>
                <h3 className="text-sm font-black text-[#0D47A1]">
                  {siteConfig.identity.name.bn}
                </h3>
                <p className="text-xs text-slate-600">
                  {siteConfig.identity.name.en} &bull; {siteConfig.presence.mode}
                </p>
              </div>

              <div className="text-left md:text-right space-y-0.5 text-xs">
                <p className="font-bold text-slate-800">
                  মূল্যায়ন মাস: <span className="text-[#0D47A1]">{activeReport.month}</span>
                </p>
                <p className="text-slate-600">
                  শিক্ষার্থীর নাম: <span className="font-bold">{activeReport.studentName}</span>
                </p>
                <p className="text-slate-600 font-mono">
                  আইডি: <span className="font-bold text-[#0D47A1]">{activeReport.studentId || studentId || "—"}</span>
                </p>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                <p className="text-[11px] font-semibold text-slate-500">ক্লাসে উপস্থিতি হার</p>
                <h4 className="text-xl font-black text-emerald-700 mt-1">
                  {activeReport.attendanceRate || "১০০%"}
                </h4>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {activeReport.attendedClasses || 0} / {activeReport.totalClasses || 0} টি ক্লাস সম্পন্ন
                </p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                <p className="text-[11px] font-semibold text-slate-500">তাজবীদ ও মাখরাজ মান</p>
                <h4 className="text-base font-black text-[#0D47A1] mt-1">
                  {activeReport.tajweedAccuracy || "সন্তোষজনক"}
                </h4>
                <p className="text-[10px] text-slate-500 mt-0.5">উচ্চারণ ও হরফ স্পষ্টতা</p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                <p className="text-[11px] font-semibold text-slate-500">হোমওয়ার্ক ও টাস্ক</p>
                <h4 className="text-xl font-black text-[#2196F3] mt-1">
                  {activeReport.homeworkScore || "—"}
                </h4>
                <p className="text-[10px] text-slate-500 mt-0.5">নিয়মিত অনুশীলন জমা</p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                <p className="text-[11px] font-semibold text-slate-500">সার্বিক গ্রেড (মাকাম)</p>
                <h4 className="text-xl font-black text-amber-600 mt-1">
                  {activeReport.overallGrade || "মুমতায"}
                </h4>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {activeReport.punctualityStatus || "সময়নিষ্ঠ"}
                </p>
              </div>
            </div>

            {/* Hifz / Lesson Revision Details */}
            {activeReport.hifzRevision && (
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  চলতি মাসের হিফজ ও পাঠ অগ্রগতি (Memorization & Revision):
                </span>
                <p className="text-xs font-semibold text-slate-800">
                  {activeReport.hifzRevision}
                </p>
              </div>
            )}

            {/* Teacher's Remarks */}
            {activeReport.teacherRemarks && (
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
                  <span>উস্তাদের পর্যবেক্ষণ ও অভিভাবকের প্রতি পরামর্শ:</span>
                </span>
                <p className="text-xs text-slate-700 leading-relaxed italic bg-slate-50/60 p-3 rounded-lg border border-slate-100">
                  &ldquo;{activeReport.teacherRemarks}&rdquo;
                </p>
              </div>
            )}

            {/* Verification, QR Code & Seal Footer */}
            <div className="pt-4 border-t border-[#90CAF9]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-600 gap-4">
              <div className="space-y-0.5">
                <p className="font-bold text-[#0D47A1]">
                  মূল্যায়নকারী: {activeReport.teacherName || siteConfig.identity.founder.name}
                </p>
                <p className="text-[11px] text-slate-500">
                  যাচাইকারী কর্তৃপক্ষ: {activeReport.verifiedBy || "পরীক্ষা ও পাঠদান সেল"}
                </p>
                <p className="text-[10px] text-slate-400 font-mono">
                  আইডি: {activeReport._id || activeReport.id || "—"}
                </p>
              </div>

              {/* Dynamic QR Code & Digital Verification Seal */}
              <div className="flex items-center gap-3">
                <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col items-center">
                  <QRCode
                    value={`${
                      typeof window !== "undefined" && window.location?.origin
                        ? window.location.origin
                        : siteConfig.urls.baseUrl
                    }${siteConfig.urls.verifyReportPath}/${activeReport._id || activeReport.id || ""}`}
                    size={56}
                    level="M"
                  />
                  <span className="text-[8px] font-bold text-slate-500 mt-1 uppercase tracking-wider">
                    QR যাচাই
                  </span>
                </div>

                <div className="flex items-center gap-2 bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200 text-emerald-800 font-bold text-xs">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <div>ডিজিটালি ভেরিফাইড সনদ</div>
                    <div className="text-[10px] font-normal text-emerald-700">
                      {siteConfig.documents.reportSealInstituteBn}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Dedicated A4 Print Style for Monthly Guardian Report */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #monthly-report,
          #monthly-report * {
            visibility: visible;
          }
          #monthly-report {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 24px;
            background: white !important;
            border: 2px solid #0d47a1 !important;
            border-radius: 16px;
            page-break-inside: avoid;
          }
          #monthly-report button {
            display: none !important;
          }
        }
      `}</style>
      </>
      )}

      {/* SECTION: Rejected Enrollment Requests (Feedback from Admin) */}
      {(showSection("overview") || showSection("my-courses")) && rejectedEnrollments.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <XCircle className="w-5 h-5 text-rose-600" />
            <h2 className="text-lg font-black text-rose-700">
              প্রত্যাখ্যাত কোর্স আবেদন ও অ্যাডমিন মন্তব্য (Rejected Applications & Feedback)
            </h2>
          </div>

          <div className="space-y-3">
            {rejectedEnrollments.map((enr) => (
              <div
                key={enr._id || enr.id}
                className="bg-rose-50/70 rounded-xl border-2 border-rose-200 p-5 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge-danger">
                      আবেদন বাতিল (Rejected)
                    </span>
                    <span className="text-xs text-slate-500">
                      তারিখ: {new Date(enr.appliedAt).toLocaleDateString("bn-BD")}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-800">
                    {enr.courseTitle}
                  </h3>

                  <div className="bg-white/90 border border-rose-200 rounded-lg p-3 text-xs text-rose-900 mt-2">
                    <p className="font-bold text-rose-800 flex items-center gap-1.5 mb-1">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>কর্তৃপক্ষের প্রত্যাখ্যাত করার কারণ (Admin Feedback):</span>
                    </p>
                    <p className="italic pl-5">
                      &ldquo;{enr.adminFeedback || "আবেদনে পর্যাপ্ত তথ্য প্রদান করা হয়নি। অনুগ্রহ করে বিস্তারিত দেখে পুনরায় আবেদন করুন।"}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center">
                  <Link
                    href={`/courses/${enr.courseSlug || "course-1"}`}
                    className="btn-primary flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>পুনরায় আবেদন করুন</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION: Pending Applications */}
      {(showSection("overview") || showSection("my-courses")) && pendingEnrollments.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-black text-amber-700">
              পর্যালোচনাধীন আবেদনসমূহ (Pending Course Applications)
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingEnrollments.map((enr) => (
              <div
                key={enr._id || enr.id}
                className="bg-amber-50/60 rounded-xl border border-amber-200 p-5 shadow-soft space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="badge-pending">
                      আবেদন প্রক্রিয়াধীন (Pending)
                    </span>
                    <h3 className="font-bold text-base text-slate-800 mt-2">
                      {enr.courseTitle}
                    </h3>
                  </div>
                  <Clock className="w-5 h-5 text-amber-500 shrink-0" />
                </div>

                <p className="text-xs text-slate-600">
                  আপনার ভর্তি আবেদনটি প্রধান কার্যালয়ের অ্যাডমিন দ্বারা পর্যালোচিত হচ্ছে। অনুমোদনের সাথে সাথে আপনাকে ইউনিক স্টুডেন্ট আইডি (0401+) বরাদ্দ করা হবে এবং কোর্স কন্টেন্ট আনলক হবে।
                </p>

                <div className="pt-2 border-t border-amber-200/80 flex items-center justify-between text-[11px] text-slate-500">
                  <span>আবেদনের তারিখ: {new Date(enr.appliedAt).toLocaleDateString("bn-BD")}</span>
                  <Link
                    href={`/courses/${enr.courseSlug || "course-1"}`}
                    className="text-[#0D47A1] font-bold hover:underline"
                  >
                    কোর্স বিস্তারিত
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION: My Assigned Teachers & Batches */}
      {(showSection("overview") || showSection("my-courses")) && (
        <div id="my-teachers" className="space-y-4 scroll-mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-black text-[#0D47A1] flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-[#2196F3]" />
              <span>আমার নির্ধারিত উস্তাদ ও ব্যাচসমূহ</span>
            </h2>
            <span className="text-xs text-slate-500">
              সরাসরি উস্তাদের সাথে যোগাযোগের সুবিধা
            </span>
          </div>

          {teacherAssignments.length === 0 ? (
            <div className="card-white p-6 text-center space-y-2 border-dashed">
              <Layers className="w-8 h-8 text-[#90CAF9] mx-auto" />
              <p className="text-xs font-bold text-[#0D47A1]">
                আপনার জন্য এখনও কোনো ব্যাচ বা উস্তাদ নির্ধারিত হয়নি।
              </p>
              <p className="text-[11px] text-slate-500">
                ভর্তি অনুমোদনের পর প্রশাসন কর্তৃক ব্যাচ ও উস্তাদ নির্ধারণ করা হলে এখানে সাথে সাথে দেখা যাবে।
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teacherAssignments.map((assign) => {
                const isOneToOne = assign.type === "one_to_one";
                return (
                  <div
                    key={assign._id || assign.id}
                    className="card-white flex flex-col justify-between gap-4 border border-[#90CAF9]/70 hover:border-[#2196F3] transition"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                            isOneToOne
                              ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                              : "bg-[#E3F2FD] text-[#0D47A1] border-[#90CAF9]/60"
                          }`}
                        >
                          {isOneToOne ? (
                            <ArrowRightLeft className="w-3 h-3" />
                          ) : (
                            <Layers className="w-3 h-3" />
                          )}
                          <span>{isOneToOne ? "১-টু-১ ব্যক্তিগত ক্লাস" : assign.name || "ব্যাচ"}</span>
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          মেসেজিং সক্রিয়
                        </span>
                      </div>

                      <div className="rounded-xl bg-[#F8FBFF] border border-[#90CAF9]/45 p-3 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#0D47A1] text-white font-extrabold flex items-center justify-center shrink-0">
                          {(assign.teacherName || "উ").charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-slate-400">নির্ধারিত উস্তাদ / শিক্ষক</p>
                          <p className="text-sm font-extrabold text-[#072B66] truncate">
                            {assign.teacherName}
                          </p>
                          {assign.teacherEmail && (
                            <p className="text-[11px] text-slate-500 truncate">{assign.teacherEmail}</p>
                          )}
                        </div>
                      </div>

                      {(assign.courseTitle || assign.schedule) && (
                        <div className="text-xs text-slate-600 space-y-1">
                          {assign.courseTitle && (
                            <p className="flex items-center gap-1.5">
                              <BookOpen className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                              <span className="font-semibold text-[#072B66]">{assign.courseTitle}</span>
                            </p>
                          )}
                          {assign.schedule && (
                            <p className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{assign.schedule}</span>
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <Link
                        href={`/dashboard/messages?contactId=${encodeURIComponent(assign.teacherId)}`}
                        className="btn-primary py-2 px-3.5 text-xs flex items-center gap-1.5 w-full sm:w-auto justify-center"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[#90CAF9]" />
                        <span>উস্তাদকে বার্তা পাঠান</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION: My Enrolled Courses Section */}
      {(showSection("overview") || showSection("my-courses")) && (
      <div id="my-courses" className="space-y-5 scroll-mt-6">
        {/* Editorial Split Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#90CAF9]/50">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#90CAF9]/80 px-3 py-1 text-[11px] font-bold text-[#0D47A1] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>ভর্তিকৃত সক্রিয় ব্যাচ ও রুটিন</span>
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-[#072B66] tracking-tight">
              আমার{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                তালিকাভুক্ত কোর্সসমূহ
              </span>
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F2FD] border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-extrabold text-[#0D47A1]">
              <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>
                {String(approvedEnrollments.length)
                  .padStart(2, "0")
                  .replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)])}
                টি সক্রিয় কোর্স
              </span>
            </span>
          </div>
        </div>

        {approvedEnrollments.length === 0 ? (
          <div className="rounded-3xl bg-white border border-dashed border-[#90CAF9] p-8 sm:p-10 text-center space-y-3 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.1)]">
            <div className="w-14 h-14 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center mx-auto">
              <BookOpen className="w-7 h-7 text-[#2196F3]" />
            </div>
            <h3 className="text-base font-extrabold text-[#072B66]">
              এখনও কোনো অনুমোদিত কোর্স নেই
            </h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
              আপনি এখনো কোনো অনুমোদিত কোর্সে তালিকাভুক্ত হননি। আমাদের কোর্স ক্যাটালগ থেকে পছন্দের কোর্সে ভর্তি আবেদন করুন।
            </p>
            <div className="pt-2">
              <Link
                href="/dashboard/student/available-courses"
                className="btn-primary inline-flex items-center gap-2 text-xs py-2.5 px-5"
              >
                <BookOpen className="w-4 h-4" />
                <span>সকল কোর্স দেখুন</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {approvedEnrollments.map((enr, idx) => {
              const bnNum = String(idx + 1)
                .padStart(2, "0")
                .replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
              const matchedAssign = teacherAssignments.find(
                (a) =>
                  (enr.courseSlug && a.courseSlug === enr.courseSlug) ||
                  (enr.courseTitle && a.courseTitle === enr.courseTitle)
              );
              const matchedCourse = allCourses.find(
                (c) =>
                  (enr.courseSlug && (c.slug === enr.courseSlug || c.id === enr.courseSlug)) ||
                  (enr.courseTitle && (c.titleBn === enr.courseTitle || c.title === enr.courseTitle))
              );
              const scheduleText =
                enr.preferredSchedule ||
                matchedAssign?.schedule ||
                matchedCourse?.schedule ||
                "নিয়মিত সাপ্তাহিক রুটিন";
              const daysText =
                enr.preferredDays ||
                matchedAssign?.days ||
                matchedCourse?.duration ||
                "নির্ধারিত ব্যাচ সময়সূচি";
              const batchLabel = matchedAssign
                ? matchedAssign.type === "one_to_one"
                  ? "১-টু-১ ব্যক্তিগত ব্যাচ"
                  : matchedAssign.name || "নির্ধারিত ব্যাচ"
                : "সক্রিয় অনলাইন ব্যাচ";
              const displayProgress =
                typeof activeReport?.attendanceRate === "number" && activeReport.attendanceRate > 0
                  ? Math.min(100, Math.round(activeReport.attendanceRate))
                  : progressPercent;
              const progressLabel =
                typeof activeReport?.attendanceRate === "number" && activeReport.attendanceRate > 0
                  ? "ক্লাস উপস্থিতি ও অগ্রগতি"
                  : "অ্যাসাইনমেন্ট অগ্রগতি";

              return (
                <article
                  key={enr._id || enr.id}
                  className="rounded-3xl bg-white border border-[#90CAF9]/75 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] hover:border-[#2196F3] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between"
                >
                  <div className="p-6 space-y-4">
                    {/* Top Row: Sequence Badge + Status + Student ID */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#072B66] text-xs font-extrabold text-white shadow-2xs">
                          {bnNum}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>ভর্তি সম্পন্ন (সক্রিয়)</span>
                        </span>
                      </div>
                      {studentId && (
                        <span className="text-[11px] font-mono font-extrabold text-[#0D47A1] bg-[#E3F2FD] px-2.5 py-0.5 rounded-full border border-[#90CAF9]/70">
                          আইডি: {studentId}
                        </span>
                      )}
                    </div>

                    {/* Course Title & Approval Date */}
                    <div className="space-y-1">
                      <h3 className="font-extrabold text-base sm:text-lg text-[#072B66] leading-snug">
                        {enr.courseTitle}
                      </h3>
                      <p className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span>
                          ভর্তির তারিখ:{" "}
                          <strong className="text-slate-700">
                            {new Date(enr.approvedAt || enr.appliedAt).toLocaleDateString("bn-BD")}
                          </strong>
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="font-semibold text-[#0D47A1]">{batchLabel}</span>
                      </p>
                    </div>

                    {/* Schedule, Instructor & Progress Strip */}
                    <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/60 p-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="flex items-start gap-2">
                          <CalendarDays className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold text-slate-500 block">
                              ক্লাসের রুটিন ও সময়
                            </span>
                            <span className="font-bold text-[#072B66] block truncate">
                              {scheduleText}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <Clock className="w-4 h-4 text-[#0D47A1] shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold text-slate-500 block">
                              {matchedAssign?.teacherName ? "নির্ধারিত উস্তাদ" : "সাপ্তাহিক দিন / মেয়াদ"}
                            </span>
                            <span className="font-bold text-[#072B66] block truncate">
                              {matchedAssign?.teacherName || daysText}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Course Progress Indicator */}
                      <div className="pt-2 border-t border-[#90CAF9]/40 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-[#0D47A1]">{progressLabel}</span>
                          <span className="font-extrabold text-[#072B66] font-ubuntu-sans">
                            {displayProgress}%
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-white border border-[#90CAF9]/60 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#0D47A1] to-[#2196F3] transition-all duration-500"
                            style={{ width: `${Math.max(displayProgress, 8)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Docked Action Footer (Balanced — No Google Meet Button) */}
                  <div className="px-6 py-4 bg-gradient-to-r from-[#F4F9FF] to-[#E3F2FD]/65 border-t border-[#90CAF9]/50 flex flex-wrap items-center justify-between gap-2.5">
                    <Link
                      href={`/courses/${enr.courseSlug || "course-1"}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] text-white px-4 py-2 text-xs font-extrabold shadow-xs transition"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#90CAF9]" />
                      <span>কোর্স বিবরণ ও রুটিন</span>
                    </Link>

                    <div className="flex items-center gap-2">
                      <Link
                        href="/dashboard/student/assignments"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-[#E3F2FD] text-[#072B66] border border-[#90CAF9]/80 px-3 py-2 text-xs font-bold transition"
                      >
                        <FileCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>অ্যাসাইনমেন্ট</span>
                      </Link>
                      <Link
                        href="/dashboard/student/monthly-report"
                        className="inline-flex items-center gap-1 rounded-xl bg-white hover:bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9]/80 px-3 py-2 text-xs font-bold transition"
                        title="মাসিক রিপোর্ট দেখুন"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>রিপোর্ট</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
      )}

      {/* SECTION: Available Courses To Enroll */}
      {showSection("available-courses") && (
      <div id="available-courses" className="space-y-4 scroll-mt-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-black text-[#0D47A1]">
            নতুন কোর্সে ভর্তি হোন (Available Core Courses)
          </h2>
          <span className="text-xs text-slate-500">৩টি মূল কোর্স বিভাগ (USD ফি)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {siteConfig.courses.map((c) => {
            const isApproved = approvedEnrollments.some((e) => e.courseSlug === c.slug);
            const isPending = pendingEnrollments.some((e) => e.courseSlug === c.slug);

            return (
              <div
                key={c._id || c.id || c.slug}
                className="card-white flex flex-col justify-between space-y-4 hover:border-[#2196F3] transition"
              >
                <div>
                  <span className="text-[10px] font-bold text-[#0D47A1] bg-[#E3F2FD] px-2.5 py-0.5 rounded border border-[#90CAF9]/50">
                    {c.duration}
                  </span>
                  <h3 className="font-bold text-sm text-[#0D47A1] mt-2">
                    {c.titleBn}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                    {c.shortDesc}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-2">
                    ক্লাস শিডিউল: {c.schedule}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-base font-extrabold text-[#0D47A1]">
                    {c.fee}
                  </span>

                  {isApproved ? (
                    <span className="badge-success flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>ভর্তি আছেন</span>
                    </span>
                  ) : isPending ? (
                    <span className="badge-pending flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>আবেদন প্রক্রিয়াধীন</span>
                    </span>
                  ) : (
                    <Link
                      href={`/courses/${c.slug || c._id || c.id}`}
                      className="btn-accent text-xs px-3 py-1.5"
                    >
                      ভর্তি আবেদন
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      )}

      {/* SECTION: Assignments Section & Interactive Submission */}
      {showSection("assignments") && (
      <div id="assignments" className="space-y-4 scroll-mt-6">
        <h2 className="text-lg font-black text-[#0D47A1]">
          অ্যাসাইনমেন্ট ও হোমওয়ার্ক (Course Assignments)
        </h2>

        {assignments.length === 0 ? (
          <div className="card-white p-6 text-center text-xs text-slate-500">
            বর্তমানে আপনার কোর্সে কোনো পেন্ডিং অ্যাসাইনমেন্ট নেই।
          </div>
        ) : (
          <div className="space-y-3">
            {assignments.map((assign) => {
              const submission = mySubmissions.find((s) => s.assignmentId === assign.id);
              return (
                <div
                  key={assign.id}
                  className="card-white flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-[#0D47A1] bg-[#E3F2FD] px-2 py-0.5 rounded border border-[#90CAF9]/50">
                      {assign.courseTitle}
                    </span>
                    <h3 className="text-sm font-bold text-[#0D47A1]">{assign.title}</h3>
                    <p className="text-xs text-slate-600">{assign.instructions}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                      <span>শেষ সময়: {assign.dueDate}</span>
                      <span>পূর্ণমান: {assign.totalMarks} মার্কস</span>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-3">
                    {submission ? (
                      <div className="text-right">
                        <span
                          className={
                            submission.status === "graded"
                              ? "badge-success"
                              : "badge-pending"
                          }
                        >
                          {submission.status === "graded"
                            ? `মূল্যায়িত: ${submission.grade}`
                            : "জমা দেওয়া হয়েছে (Submitted)"}
                        </span>
                        {submission.note && (
                          <p className="text-[11px] text-slate-500 mt-1 italic">
                            মন্তব্য: {submission.note}
                          </p>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => setSelectedAssign(assign)}
                        className="btn-primary flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5 text-[#90CAF9]" />
                        <span>জমা দিন (Submit)</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}

      {/* 12. Student Code of Conduct (শিক্ষার্থীদের আচরণবিধি) Section */}
      {showSection("conduct") && (
      <div id="conduct" className="card-white space-y-6 scroll-mt-6 border-2 border-[#90CAF9]/60 shadow-soft">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#90CAF9]/40 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-ubuntu-sans text-xs font-bold text-[#0D47A1] bg-[#E3F2FD] border border-[#90CAF9] px-3 py-1 rounded-full flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>{siteConfig.studentCodeOfConduct.tag}</span>
              </span>
              <span className="text-xs font-bold text-[#0D47A1] font-bornomala bg-[#E3F2FD] px-2 py-0.5 rounded border border-[#90CAF9]/60">
                {siteConfig.studentCodeOfConduct.badge}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] font-bornomala tracking-tight">
              {siteConfig.studentCodeOfConduct.headingBn}
            </h2>
          </div>
          <span className="text-xs font-bold text-[#2196F3] bg-[#E3F2FD] px-3 py-1 rounded-full self-start sm:self-auto font-ubuntu-sans">
            ১০টি মৌলিক নিয়মাবলি
          </span>
        </div>

        {/* Lead Quote */}
        <div className="policy-quote font-bornomala flex items-start gap-3">
          <Quote className="w-5 h-5 text-[#2196F3] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm font-medium text-[#0D47A1] leading-relaxed">
            {siteConfig.studentCodeOfConduct.intro}
          </p>
        </div>

        {/* 10 Conduct Rules in 2-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {siteConfig.studentCodeOfConduct.rules.map((rule) => (
            <div key={rule.id} className="policy-item font-bornomala">
              <span className="policy-num-badge font-bornomala">
                {rule.numBn}
              </span>
              <span className="text-xs sm:text-sm text-slate-700 font-bornomala leading-relaxed flex-1">
                {rule.text}
              </span>
            </div>
          ))}
        </div>

        {/* Highlight Etiquette & Integrity Reminder Box */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2 border-t border-[#90CAF9]/40">
          <div className="p-3.5 bg-[#E3F2FD]/40 rounded-xl border border-[#90CAF9]/40 space-y-1">
            <span className="text-xs font-bold text-[#0D47A1] font-bornomala block">১. ক্লাস শিষ্টাচার ও আদব</span>
            <p className="text-[11px] text-slate-600 font-bornomala leading-relaxed">
              ক্লাসের শুরুতে শিক্ষককে সালাম দেওয়া, ক্যামেরা ও মাইক্রোফোন যথানিয়মে নিয়ন্ত্রণ এবং শিক্ষকের প্রতি পূর্ণ সম্মান প্রদর্শন করা।
            </p>
          </div>
          <div className="p-3.5 bg-[#E3F2FD]/40 rounded-xl border border-[#90CAF9]/40 space-y-1">
            <span className="text-xs font-bold text-[#0D47A1] font-bornomala block">২. হোমওয়ার্ক ও মাশক</span>
            <p className="text-[11px] text-slate-600 font-bornomala leading-relaxed">
              প্রতিদিনের তিলাওয়াত মাশক ও অ্যাসাইনমেন্ট নির্ধারিত সময়সীমার মধ্যে সম্পন্ন করে পোর্টালে জমা নিশ্চিত করা।
            </p>
          </div>
          <div className="p-3.5 bg-[#E3F2FD]/40 rounded-xl border border-[#90CAF9]/40 space-y-1">
            <span className="text-xs font-bold text-[#0D47A1] font-bornomala block">৩. পরীক্ষায় সততা ও আমানত</span>
            <p className="text-[11px] text-slate-600 font-bornomala leading-relaxed">
              মাসিক ও সমাপনী মূল্যায়নে সততা বজায় রাখা এবং যেকোনো ধরনের অসদুপায় থেকে নিজেকে সম্পূর্ণ মুক্ত রাখা।
            </p>
          </div>
        </div>
      </div>
      )}

      {/* Assignment Submission Modal */}
      {selectedAssign && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="card-white max-w-lg w-full space-y-4 shadow-2xl">
            <div>
              <span className="text-xs font-bold text-[#0D47A1] bg-[#E3F2FD] px-2.5 py-0.5 rounded">
                {selectedAssign.courseTitle}
              </span>
              <h3 className="text-lg font-black text-[#0D47A1] mt-1">
                {selectedAssign.title}
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                {selectedAssign.instructions}
              </p>
            </div>

            <form onSubmit={handleSubmitAssignment} className="space-y-4">
              <div className="form-group">
                <label className="form-label">
                  আপনার উত্তর / অডিও বা ড্রাইভ লিংক লিখুন *
                </label>
                <textarea
                  rows={4}
                  required
                  value={submitNote}
                  onChange={(e) => setSubmitNote(e.target.value)}
                  placeholder="যেমন: সূরা পাঠের গুগল ড্রাইভ অডিও লিংক অথবা অ্যাসাইনমেন্টের লিখিত উত্তর..."
                  className="form-textarea"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedAssign(null)}
                  className="btn-outline cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="btn-primary cursor-pointer"
                >
                  জমা দিন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
