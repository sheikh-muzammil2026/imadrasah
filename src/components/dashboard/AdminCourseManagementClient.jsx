"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Plus,
  Search,
  Clock,
  Users,
  Video,
  Award,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  Sparkles,
  Calendar,
  ShieldCheck,
  AlertCircle,
  Loader2,
  X,
  ArrowUpRight,
  Layers,
  UserCheck,
  Pencil,
} from "lucide-react";
import { toast } from "react-toastify";
import CourseCreationForm from "@/components/dashboard/CourseCreationForm";
import { reviewCourseAction, deleteCourseAction } from "@/app/actions/courseActions";

const toBengaliNum = (num) => {
  const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  const n = Number(num) || 0;
  const padded = n < 10 ? `0${n}` : `${n}`;
  return padded.replace(/\d/g, (d) => bnDigits[Number(d)]);
};

export default function AdminCourseManagementClient({
  courses = [],
  stats = { total: 0, published: 0, pending: 0, rejected: 0 },
  currentUser = null,
  activeStatus = "all",
  activeView = "catalog",
  editCourse = null,
  initialSearch = "",
  serverError = null,
}) {

  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Strictly transient UI modal state only (zero fetched list duplication)
  const [syllabusModalCourse, setSyllabusModalCourse] = useState(null);
  const [rejectModalCourse, setRejectModalCourse] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [deleteModalCourse, setDeleteModalCourse] = useState(null);

  const buildUrl = (overrides = {}) => {
    const params = new URLSearchParams();
    const view = overrides.view !== undefined ? overrides.view : activeView;
    const status = overrides.status !== undefined ? overrides.status : activeStatus;
    const search = overrides.search !== undefined ? overrides.search : initialSearch;
    const id = overrides.id !== undefined ? overrides.id : "";

    if (view && view !== "catalog") params.set("view", view);
    if (view === "edit" && id) params.set("id", id);
    if (status && status !== "all") params.set("status", status);
    if (search && search.trim()) params.set("search", search.trim());
    const qs = params.toString();
    return `/dashboard/admin/course-management${qs ? `?${qs}` : ""}`;
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = String(formData.get("search") || "").trim();
    router.push(buildUrl({ view: "catalog", search: q }));
  };

  const handleApproveAndPublish = (courseId) => {
    startTransition(async () => {
      const res = await reviewCourseAction(courseId, "approve");
      if (res?.success) {
        toast.success(res.message || "কোর্সটি অনুমোদিত ও প্রকাশিত হয়েছে!");
        router.refresh();
      } else {
        toast.error(res?.message || "অনুমোদন করতে সমস্যা হয়েছে।");
      }
    });
  };

  const handleConfirmReject = (e) => {
    e.preventDefault();
    if (!rejectModalCourse) return;
    const courseId = rejectModalCourse._id || rejectModalCourse.id || rejectModalCourse.slug;

    startTransition(async () => {
      const res = await reviewCourseAction(courseId, "reject", rejectReason);
      if (res?.success) {
        toast.info(res.message || "কোর্স প্রস্তাবনাটি বাতিল করা হয়েছে।");
        setRejectModalCourse(null);
        setRejectReason("");
        router.refresh();
      } else {
        toast.error(res?.message || "বাতিল করতে সমস্যা হয়েছে।");
      }
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteModalCourse) return;
    const courseId = deleteModalCourse._id || deleteModalCourse.id || deleteModalCourse.slug;

    startTransition(async () => {
      const res = await deleteCourseAction(courseId);
      if (res?.success) {
        toast.success(res.message || "কোর্সটি স্থায়ীভাবে মুছে ফেলা হয়েছে।");
        setDeleteModalCourse(null);
        router.refresh();
      } else {
        toast.error(res?.message || "কোর্স মুছতে সমস্যা হয়েছে।");
      }
    });
  };

  const statusTabs = [
    { id: "all", label: "সকল কোর্স", count: stats.total },
    { id: "pending", label: "অপেক্ষমাণ অনুমোদন", count: stats.pending },
    { id: "published", label: "প্রকাশিত কোর্স", count: stats.published },
    { id: "rejected", label: "বাতিলকৃত", count: stats.rejected },
  ];

  return (
    <div className="min-h-screen font-bornomala pb-12">
      {/* DARK NAVY INSTITUTIONAL HERO HEADER WITH LATTICE TEXTURE */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white px-6 pt-8 pb-24 sm:px-10 sm:pt-10 sm:pb-28 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-16 h-72 w-72 rounded-full bg-[#2196F3]/30 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/dashboard/admin"
                className="text-xs font-bold text-[#90CAF9] hover:text-white transition"
              >
                অ্যাডমিন ড্যাশবোর্ড
              </Link>
              <span className="text-white/40">/</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-3 py-0.5 text-[11px] font-bold text-[#E3F2FD]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#90CAF9]" />
                <span>কোর্স ব্যবস্থাপনা ও অনুমোদন কেন্দ্র</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
              সমন্বিত{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#90CAF9] to-white">
                কোর্স ব্যবস্থাপনা হাব
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-[#E3F2FD]/85 leading-relaxed">
              একক MongoDB কালেকশন থেকে সকল প্রকাশিত কোর্স পরিচালনা করুন, শিক্ষকদের প্রস্তাবিত
              কোর্সসমূহ পর্যালোচনা করে অনুমোদন ও প্রকাশ করুন, অথবা সরাসরি নতুন কোর্স যুক্ত করুন।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/courses"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 px-4 py-2.5 text-xs font-bold text-white transition"
            >
              <span>পাবলিক কোর্স পেজ</span>
              <ArrowUpRight className="w-4 h-4 text-[#90CAF9]" />
            </Link>

            {activeView === "create" || activeView === "edit" ? (
              <Link
                href={buildUrl({ view: "catalog", id: "" })}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#0D47A1] shadow-md hover:bg-[#E3F2FD] transition"
              >
                <BookOpen className="w-4 h-4" />
                <span>সকল কোর্স তালিকা দেখুন</span>
              </Link>
            ) : (
              <Link
                href={buildUrl({ view: "create" })}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#0D47A1] shadow-md hover:bg-[#E3F2FD] transition"
              >
                <Plus className="w-4 h-4" />
                <span>নতুন কোর্স তৈরি ও প্রকাশ</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* OVERLAPPING FLOATING METRICS & FILTER DOCK (-mt-16) */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 space-y-8">
        {/* 4-Card Bento KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-3xl bg-white border border-[#90CAF9]/80 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex items-center justify-between hover:-translate-y-1 transition duration-200">
            <div>
              <p className="text-xs font-bold text-slate-500">মোট কোর্স</p>
              <h3 className="text-2xl font-extrabold text-[#0D47A1] mt-1">
                {toBengaliNum(stats.total)}টি
              </h3>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-[#2196F3]" />
            </div>
          </div>

          <div className="rounded-3xl bg-[#F4F9FF] border border-[#90CAF9]/80 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex items-center justify-between hover:-translate-y-1 transition duration-200">
            <div>
              <p className="text-xs font-bold text-slate-600">প্রকাশিত কোর্স</p>
              <h3 className="text-2xl font-extrabold text-emerald-700 mt-1">
                {toBengaliNum(stats.published)}টি
              </h3>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-[#072B66] to-[#0D47A1] text-white p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] flex items-center justify-between hover:-translate-y-1 transition duration-200">
            <div>
              <p className="text-xs font-bold text-[#90CAF9]">অপেক্ষমাণ অনুমোদন</p>
              <h3 className="text-2xl font-extrabold text-white mt-1">
                {toBengaliNum(stats.pending)}টি
              </h3>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-white/15 border border-white/20 text-[#90CAF9] flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-rose-200 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex items-center justify-between hover:-translate-y-1 transition duration-200">
            <div>
              <p className="text-xs font-bold text-slate-500">বাতিলকৃত প্রস্তাব</p>
              <h3 className="text-2xl font-extrabold text-rose-700 mt-1">
                {toBengaliNum(stats.rejected)}টি
              </h3>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Server Connectivity Notice if any */}
        {serverError && (
          <div className="rounded-2xl bg-amber-50 border border-amber-300 px-5 py-3.5 text-xs font-semibold text-amber-900 flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{serverError}</span>

          </div>
        )}

        {/* VIEW 1: REUSABLE COURSE CREATION / EDIT FORM */}
        {activeView === "edit" && editCourse ? (
          <CourseCreationForm
            mode="edit"
            initialCourse={editCourse}
            role={currentUser?.role || "admin"}
            defaultInstructor={editCourse.instructor || currentUser?.name || "অভিজ্ঞ আন্তর্জাতিক ক্বারী টিম"}
            onSuccess={() => router.push(buildUrl({ view: "catalog", id: "" }))}
            onCancel={() => router.push(buildUrl({ view: "catalog", id: "" }))}
          />
        ) : activeView === "create" ? (
          <CourseCreationForm
            mode="create"
            role={currentUser?.role || "admin"}
            defaultInstructor={currentUser?.name || "অভিজ্ঞ আন্তর্জাতিক ক্বারী টিম"}
            onSuccess={() => router.push(buildUrl({ view: "catalog", status: "all", id: "" }))}
            onCancel={() => router.push(buildUrl({ view: "catalog", id: "" }))}
          />
        ) : (
          /* VIEW 2: COURSE CATALOG & TEACHER REVIEW QUEUE */
          <div className="space-y-8">
            {/* Filter & Search Dock */}
            <div className="rounded-3xl bg-white border border-[#90CAF9]/80 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {statusTabs.map((tab) => {
                  const isActive = activeStatus === tab.id;
                  return (
                    <Link
                      key={tab.id}
                      href={buildUrl({ view: "catalog", status: tab.id })}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all duration-200 ${isActive
                        ? "bg-[#0D47A1] text-white shadow-sm"
                        : "bg-[#F4F9FF] text-[#0D47A1] border border-[#90CAF9]/70 hover:bg-[#E3F2FD]"
                        }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${isActive
                          ? "bg-white/20 text-white"
                          : tab.id === "pending" && tab.count > 0
                            ? "bg-amber-500 text-white"
                            : "bg-white text-[#0D47A1]"
                          }`}
                      >
                        {toBengaliNum(tab.count)}
                      </span>
                    </Link>
                  );
                })}
              </div>

              <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-80 shrink-0">
                <input
                  name="search"
                  type="text"
                  defaultValue={initialSearch}
                  placeholder="কোর্স, বিভাগ বা শিক্ষকের নাম খুঁজুন..."
                  className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
                />
                <Search className="w-4 h-4 text-[#2196F3] absolute left-3.5 top-1/2 -translate-y-1/2" />
              </form>
            </div>

            {/* Editorial Split Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#90CAF9]/50">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1] shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
                  <span>একক কোর্স রেজিস্ট্রি (Single Source of Truth)</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D47A1] tracking-tight">
                  কোর্স তালিকা ও{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                    অনুমোদন পর্যালোচনা
                  </span>
                </h2>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 max-w-md lg:text-right">
                বর্তমানে{" "}
                <span className="font-extrabold text-[#0D47A1]">
                  {toBengaliNum(courses.length)}টি
                </span>{" "}
                কোর্স প্রদর্শিত হচ্ছে। শিক্ষকদের প্রস্তাবিত কোর্স অনুমোদন করলে তাৎক্ষণিকভাবে পাবলিক পেজে প্রকাশিত হবে।
              </p>
            </div>

            {/* Empty State */}
            {courses.length === 0 ? (
              <div className="rounded-3xl bg-white border-2 border-dashed border-[#90CAF9] p-12 text-center max-w-lg mx-auto space-y-4 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)]">
                <BookOpen className="w-10 h-10 text-[#2196F3] mx-auto" />
                <h3 className="text-lg font-extrabold text-[#0D47A1]">
                  এই বিভাগে কোনো কোর্স পাওয়া যায়নি
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  নতুন কোর্স তৈরি করে সরাসরি প্রকাশ করুন অথবা শিক্ষকদের জমাকৃত কোর্স দেখতে ফিল্টার পরিবর্তন করুন।
                </p>
                <Link
                  href={buildUrl({ view: "create" })}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-5 py-2.5 text-xs font-bold text-white shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>নতুন কোর্স তৈরি করুন</span>
                </Link>
              </div>
            ) : (
              /* ASYMMETRIC 12-COLUMN BENTO COURSE GRID */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {courses.map((course, idx) => {
                  const courseId = course._id || course.id || course.slug;
                  const numBn = toBengaliNum(idx + 1);
                  const isPendingStatus = course.status === "pending";
                  const isApproved = course.status === "approved" && course.isPublished;
                  const isRejected = course.status === "rejected";

                  // Asymmetric Bento variety:
                  // Pending review items get high-visibility dark navy spotlight or full emphasis;
                  // Alternating crisp white & #F4F9FF tinted cards for published/other courses.
                  const isSpotlight = isPendingStatus && idx === 0;
                  const colSpan =
                    isSpotlight || (idx === 0 && courses.length > 2)
                      ? "lg:col-span-12"
                      : "lg:col-span-6";
                  const isTinted = !isSpotlight && idx % 2 === 1;

                  if (isSpotlight) {
                    return (
                      <article
                        key={courseId}
                        className="lg:col-span-12 group relative rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white overflow-hidden shadow-[0_20px_50px_-15px_rgba(13,71,161,0.3)] transition-all duration-300 hover:-translate-y-1"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
                        />
                        <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch">
                          <div className="lg:col-span-4 relative min-h-[220px] overflow-hidden bg-[#072B66]">
                            <img
                              src={course.image}
                              alt={course.titleBn}
                              className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition duration-500"
                            />
                            <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-extrabold text-[#072B66] shadow-sm">
                              <Clock className="w-3.5 h-3.5" />
                              <span>অনুমোদনের অপেক্ষায়</span>
                            </div>
                            <span className="absolute bottom-4 right-4 rounded-lg bg-white/95 px-2.5 py-0.5 text-xs font-extrabold text-[#0D47A1]">
                              {numBn}
                            </span>
                          </div>

                          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-5">
                            <div className="space-y-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-lg bg-[#2196F3] px-3 py-1 text-[11px] font-bold text-white">
                                  {course.department}
                                </span>
                                <span className="rounded-lg bg-white/15 border border-white/20 px-3 py-1 text-[11px] font-bold text-[#E3F2FD]">
                                  প্রস্তাবক: {course.creatorName || course.instructor} ({course.creatorRole === "teacher" ? "শিক্ষক" : "অ্যাডমিন"})
                                </span>
                              </div>

                              <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                                {course.titleBn}
                              </h3>
                              <p className="text-xs sm:text-sm text-[#E3F2FD]/85 line-clamp-2 leading-relaxed">
                                {course.shortDesc || course.fullDesc}
                              </p>

                              <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold">
                                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-3 py-1.5">
                                  <Clock className="w-3.5 h-3.5 text-[#90CAF9]" />
                                  <span>{course.duration}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-3 py-1.5">
                                  <Calendar className="w-3.5 h-3.5 text-[#90CAF9]" />
                                  <span>{course.schedule}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-3 py-1.5">
                                  <Award className="w-3.5 h-3.5 text-[#90CAF9]" />
                                  <span>ঘণ্টাপ্রতি ফি: {course.hourlyRate || course.fee}</span>
                                </span>
                              </div>

                              {Array.isArray(course.courseModes) && course.courseModes.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {course.courseModes.map((modeLabel) => (
                                    <span
                                      key={modeLabel}
                                      className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/25 px-2.5 py-0.5 text-[10px] font-bold text-[#E3F2FD]"
                                    >
                                      <Users className="w-3 h-3 text-[#90CAF9]" />
                                      <span>{modeLabel}</span>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Docked Action Bar */}
                            <div className="pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setSyllabusModalCourse(course)}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer"
                                >
                                  <Eye className="w-4 h-4" />
                                  <span>সিলেবাস ও বিবরণ</span>
                                </button>
                                <Link
                                  href={buildUrl({ view: "edit", id: courseId })}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-[#E3F2FD] px-3.5 py-2 text-xs font-extrabold text-[#0D47A1] shadow-sm transition"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>সম্পাদনা করুন</span>
                                </Link>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() => handleApproveAndPublish(courseId)}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-extrabold text-white shadow-md transition cursor-pointer disabled:opacity-50"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                  <span>অনুমোদন ও প্রকাশ করুন</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() => {
                                    setRejectModalCourse(course);
                                    setRejectReason("");
                                  }}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/90 hover:bg-rose-500 px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer disabled:opacity-50"
                                >
                                  <XCircle className="w-4 h-4" />
                                  <span>বাতিল করুন</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() => setDeleteModalCourse(course)}
                                  className="inline-flex items-center justify-center rounded-xl bg-white/10 hover:bg-rose-600 border border-white/20 p-2 text-white transition cursor-pointer"
                                  title="মুছে ফেলুন"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  }

                  return (
                    <article
                      key={courseId}
                      className={`${colSpan} group relative rounded-3xl overflow-hidden border shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] transition-all duration-300 hover:border-[#2196F3] hover:-translate-y-1 flex flex-col justify-between ${isTinted
                        ? "bg-[#F4F9FF] border-[#90CAF9]/80"
                        : "bg-white border-[#90CAF9]/70"
                        }`}
                    >
                      <div>
                        {/* Thumbnail Header */}
                        <div className="relative h-48 w-full overflow-hidden bg-[#E3F2FD]">
                          <img
                            src={course.image}
                            alt={course.titleBn}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#072B66]/75 via-transparent to-transparent"
                          />

                          {/* Status Pill */}
                          <div className="absolute top-3.5 left-3.5">
                            {isApproved && (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-3 py-1 text-[11px] font-extrabold shadow-xs">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>প্রকাশিত (Published)</span>
                              </span>
                            )}
                            {isPendingStatus && (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 text-white px-3 py-1 text-[11px] font-extrabold shadow-xs">
                                <Clock className="w-3.5 h-3.5" />
                                <span>অপেক্ষমাণ (Pending)</span>
                              </span>
                            )}
                            {isRejected && (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 text-white px-3 py-1 text-[11px] font-extrabold shadow-xs">
                                <XCircle className="w-3.5 h-3.5" />
                                <span>বাতিলকৃত (Rejected)</span>
                              </span>
                            )}
                          </div>

                          <span className="absolute top-3.5 right-3.5 rounded-lg bg-[#0D47A1]/90 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                            {numBn}
                          </span>

                          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
                            <span className="rounded-md bg-[#2196F3] px-2.5 py-0.5 text-[10px] font-bold text-white">
                              {course.department}
                            </span>
                            <span className="rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-extrabold text-[#0D47A1]">
                              {course.level}
                            </span>
                          </div>
                        </div>

                        {/* Body */}
                        <div className="p-6 space-y-3.5">
                          <div>
                            <h3 className="text-lg sm:text-xl font-extrabold text-[#0D47A1] leading-snug group-hover:text-[#2196F3] transition-colors">
                              {course.titleBn}
                            </h3>
                            <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                              {course.shortDesc || course.fullDesc}
                            </p>
                          </div>

                          {/* Creator & Meta Chips */}
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#0D47A1]">
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#90CAF9]/70 px-3 py-1">
                              <UserCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                              <span>
                                {course.creatorName || course.instructor} (
                                {course.creatorRole === "teacher" ? "শিক্ষক" : "অ্যাডমিন"})
                              </span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#90CAF9]/70 px-3 py-1">
                              <Clock className="w-3.5 h-3.5 text-[#2196F3]" />
                              <span>{course.duration}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#90CAF9]/70 px-3 py-1">
                              <Video className="w-3.5 h-3.5 text-[#2196F3]" />
                              <span>{course.classPlatform}</span>
                            </span>
                          </div>

                          {/* Course Mode Pills */}
                          {Array.isArray(course.courseModes) && course.courseModes.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {course.courseModes.map((modeLabel) => (
                                <span
                                  key={modeLabel}
                                  className="inline-flex items-center gap-1 rounded-full bg-[#E3F2FD] border border-[#90CAF9]/70 px-2.5 py-0.5 text-[10px] font-extrabold text-[#0D47A1]"
                                >
                                  <Users className="w-3 h-3 text-[#2196F3]" />
                                  <span>{modeLabel}</span>
                                </span>
                              ))}
                            </div>
                          )}

                          {isRejected && course.rejectionReason && (
                            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-[11px] text-rose-800">
                              <span className="font-bold">বাতিলের কারণ: </span>
                              {course.rejectionReason}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Docked Footer */}
                      <div
                        className={`px-6 py-4 border-t border-[#90CAF9]/50 flex flex-wrap items-center justify-between gap-3 ${isTinted ? "bg-white" : "bg-[#F4F9FF]/80"
                          }`}
                      >
                        <div>
                          <span className="text-[10px] font-semibold text-slate-500 block">
                            ঘণ্টাপ্রতি ফি
                          </span>
                          <span className="text-base sm:text-lg font-extrabold text-[#0D47A1]">
                            {course.hourlyRate || course.fee}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSyllabusModalCourse(course)}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#90CAF9] bg-white hover:bg-[#E3F2FD] px-3 py-1.5 text-xs font-bold text-[#0D47A1] transition cursor-pointer"
                            title="বিস্তারিত সিলেবাস দেখুন"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#2196F3]" />
                            <span>সিলেবাস</span>
                          </button>

                          <Link
                            href={buildUrl({ view: "edit", id: courseId })}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition"
                            title="কোর্স সম্পাদনা করুন"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>সম্পাদনা</span>
                          </Link>

                          {!isApproved && (
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => handleApproveAndPublish(courseId)}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition cursor-pointer disabled:opacity-50"
                              title="অনুমোদন ও প্রকাশ করুন"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>অনুমোদন ও প্রকাশ</span>
                            </button>
                          )}

                          {isPendingStatus && (
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => {
                                setRejectModalCourse(course);
                                setRejectReason("");
                              }}
                              className="inline-flex items-center gap-1 rounded-xl bg-rose-600 hover:bg-rose-700 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition cursor-pointer disabled:opacity-50"
                              title="বাতিল করুন"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>বাতিল</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => setDeleteModalCourse(course)}
                            className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white p-1.5 transition cursor-pointer"
                            title="স্থায়ীভাবে মুছুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODAL 1: Syllabus & Details Viewer */}
      {syllabusModalCourse && (
        <div className="fixed inset-0 z-50 bg-[#072B66]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-[#90CAF9] shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
            <div className="bg-gradient-to-r from-[#072B66] to-[#0D47A1] px-6 py-4 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#90CAF9] uppercase">
                  {syllabusModalCourse.department}
                </span>
                <h3 className="text-base font-extrabold">{syllabusModalCourse.titleBn}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSyllabusModalCourse(null)}
                className="rounded-lg bg-white/15 hover:bg-white/25 p-1.5 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-xs">
              <p className="text-slate-600 leading-relaxed">
                {syllabusModalCourse.fullDesc || syllabusModalCourse.shortDesc}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/60 p-3">
                  <span className="text-[10px] text-slate-500 block font-bold">প্রশিক্ষক</span>
                  <span className="font-extrabold text-[#0D47A1]">
                    {syllabusModalCourse.instructor}
                  </span>
                </div>
                <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/60 p-3">
                  <span className="text-[10px] text-slate-500 block font-bold">ফি ও সময়সূচি</span>
                  <span className="font-extrabold text-[#0D47A1]">
                    {syllabusModalCourse.fee} • {syllabusModalCourse.duration}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-extrabold text-[#0D47A1] mb-2 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#2196F3]" />
                  <span>কোর্সের পাঠ্যসূচি (সিলেবাস)</span>
                </h4>
                <ul className="space-y-2 rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/50 p-4">
                  {(syllabusModalCourse.syllabus || []).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-slate-700">
                      <span className="h-5 w-5 shrink-0 rounded-md bg-[#0D47A1] text-white text-[10px] font-bold flex items-center justify-center">
                        {toBengaliNum(idx + 1)}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-6 py-4 bg-[#F4F9FF] border-t border-[#90CAF9]/50 flex justify-end">
              <button
                type="button"
                onClick={() => setSyllabusModalCourse(null)}
                className="rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] px-5 py-2 text-xs font-bold text-white transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Reject Teacher Course with Reason */}
      {rejectModalCourse && (
        <div className="fixed inset-0 z-50 bg-[#072B66]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmReject}
            className="bg-white rounded-3xl max-w-md w-full p-6 border border-rose-200 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-rose-700 flex items-center gap-2">
                <XCircle className="w-4 h-4" />
                <span>কোর্স প্রস্তাবনা বাতিল করুন</span>
              </h3>
              <button
                type="button"
                onClick={() => setRejectModalCourse(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              কোর্স:{" "}
              <span className="font-extrabold text-[#0D47A1]">
                {rejectModalCourse.titleBn}
              </span>
            </p>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                বাতিলের কারণ বা সংশোধনী নির্দেশনা
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="শিক্ষককে প্রয়োজনীয় সংশোধনী বা বাতিলের কারণ জানান..."
                className="w-full rounded-2xl border border-slate-300 px-3.5 py-2.5 text-xs focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectModalCourse(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                ফিরে যান
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer disabled:opacity-50"
              >
                {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>বাতিল নিশ্চিত করুন</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 3: Delete Course Confirmation */}
      {deleteModalCourse && (
        <div className="fixed inset-0 z-50 bg-[#072B66]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-rose-200 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-rose-700">
                  কোর্সটি স্থায়ীভাবে মুছে ফেলবেন?
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  এই কাজটি আর পূর্বাবস্থায় ফেরানো যাবে না।
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/60 p-3.5 text-xs">
              <p className="font-extrabold text-[#0D47A1]">{deleteModalCourse.titleBn}</p>
              <p className="text-slate-500 mt-0.5">{deleteModalCourse.department}</p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalCourse(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer disabled:opacity-50"
              >
                {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>স্থায়ীভাবে মুছে ফেলুন</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
