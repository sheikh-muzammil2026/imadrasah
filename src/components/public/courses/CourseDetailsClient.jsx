"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Users,
  BookOpen,
  ChevronRight,
  AlertCircle,
  ShieldCheck,
  UserCheck,
  Sparkles,
  Award,
  Video,
  Mail,
  Layers,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { getCurrentUser, initStore } from "@/lib/store";
import CourseApplyModal from "@/components/public/courses/CourseApplyModal";

const toBengaliNum = (num) => {
  const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  const padded = num < 10 ? `0${num}` : `${num}`;
  return padded.replace(/\d/g, (d) => bnDigits[Number(d)]);
};

export default function CourseDetailsClient({ course: initialCourse }) {
  const router = useRouter();
  const baseCourse = initialCourse || siteConfig.courses[0];
  const course = {
    ...siteConfig.courses[0],
    ...baseCourse,
    _id: String(baseCourse?._id || baseCourse?.id || baseCourse?.slug || ""),
    syllabus: Array.isArray(baseCourse?.syllabus) ? baseCourse.syllabus : [],
    features: Array.isArray(baseCourse?.features) ? baseCourse.features : [],
  };

  const admissionPolicy = siteConfig.admissionPolicy || {
    headingBn: "ভর্তি ও কোর্স পরিচালনা নীতিমালা",
    badge: "",
    intro: "",
    points: [],
  };

  const [currentUser, setCurrentUser] = useState(null);
  const [enrollmentStatus, setEnrollmentStatus] = useState(null); // null | "pending" | "approved" | "rejected"
  const [enrollmentData, setEnrollmentData] = useState(null);
  const [showAdmissionModal, setShowAdmissionModal] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadUserAndEnrollment = async () => {
      initStore();
      const user = getCurrentUser();
      if (!cancelled) {
        setCurrentUser(user);
      }

      if (!user?.email) return;

      try {
        const params = new URLSearchParams({
          userEmail: user.email,
          courseSlug: course.slug || course._id,
        });
        if (course._id) params.set("courseId", course._id);

        const res = await fetch(`/api/course-enrollments?${params.toString()}`);
        const data = await res.json();
        if (
          !cancelled &&
          data.success &&
          Array.isArray(data.enrollments) &&
          data.enrollments.length > 0
        ) {
          const latest = data.enrollments[0];
          setEnrollmentStatus(latest.status);
          setEnrollmentData(latest);
        }
      } catch (err) {
        console.error("Failed to check enrollment status:", err);
      }
    };

    loadUserAndEnrollment();
    return () => {
      cancelled = true;
    };
  }, [course.slug, course._id]);

  const handleEnrollClick = () => {
    if (enrollmentStatus === "approved") {
      router.push("/dashboard/student#my-courses");
      return;
    }
    setShowAdmissionModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/45 font-bornomala">
      {/* UPPER DARK ARCHITECTURAL HERO BAND */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white pt-10 pb-28 sm:pt-14 sm:pb-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-[#2196F3]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-10 h-64 w-64 rounded-full bg-[#90CAF9]/15 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#90CAF9]"
          >
            <Link href="/" className="hover:text-white transition">
              হোম
            </Link>
            <span className="text-white/40">/</span>
            <Link href="/courses" className="hover:text-white transition">
              সকল কোর্স
            </Link>
            <span className="text-white/40">/</span>
            <span className="text-white font-bold">{course.titleBn}</span>
          </nav>

          {/* Hero Title & Summary */}
          <div className="max-w-4xl space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2196F3] text-white text-xs font-extrabold px-3.5 py-1 shadow-xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{course.badge}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[#E3F2FD] text-xs font-bold px-3.5 py-1">
                <span>{course.department}</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.2] text-white">
              {course.titleBn}
            </h1>

            <p className="text-xs sm:text-base text-[#E3F2FD]/90 leading-relaxed max-w-3xl">
              {course.fullDesc}
            </p>
          </div>
        </div>
      </section>

      {/* OVERLAPPING FLOATING METADATA CARDS (-mt-16) */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="rounded-3xl bg-white border border-[#90CAF9]/70 p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex items-center gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6 text-[#2196F3]" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 block">
                ক্লাসের দৈর্ঘ্য
              </span>
              <span className="text-base sm:text-lg font-extrabold text-[#0D47A1]">
                {course.classDuration} / সেশন
              </span>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-[#90CAF9]/70 p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex items-center gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6 text-[#2196F3]" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 block">
                কোর্সের মেয়াদ
              </span>
              <span className="text-base sm:text-lg font-extrabold text-[#0D47A1]">
                {course.duration}
              </span>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-[#90CAF9]/70 p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex items-center gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#0D47A1] text-white flex items-center justify-center shrink-0">
              <Users className="w-6 h-6 text-[#90CAF9]" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 block">
                ব্যাচ প্যাটার্ন
              </span>
              <span className="text-base sm:text-lg font-extrabold text-[#0D47A1]">
                {course.batchSize}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN ASYMMETRIC 12-COLUMN BENTO CONTENT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT 8 COLUMNS: Course Visual, Special Provision, Syllabus, Features & Admission Policy */}
          <div className="lg:col-span-8 space-y-8">
            {/* Course Banner Image + Special Provision Callout */}
            {course.image && (
              <div className="rounded-3xl bg-white border border-[#90CAF9]/70 overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)]">
                <div className="relative aspect-video sm:aspect-[21/9] w-full overflow-hidden bg-[#E3F2FD]">
                  <img
                    src={course.image}
                    alt={course.titleBn}
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#072B66]/75 via-transparent to-transparent"
                  />
                  <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-white">
                    <span className="text-xs font-bold bg-[#0D47A1]/90 backdrop-blur-xs px-3 py-1 rounded-lg border border-white/20">
                      {course.schedule}
                    </span>
                    <span className="text-xs font-bold bg-[#2196F3] px-3 py-1 rounded-lg">
                      {course.classPlatform}
                    </span>
                  </div>
                </div>

                {course.specialProvision && (
                  <div className="p-4 sm:p-5 bg-gradient-to-r from-[#E3F2FD] via-[#F4F9FF] to-white border-t border-[#90CAF9]/60 flex items-center gap-3 text-xs sm:text-sm font-bold text-[#0D47A1]">
                    <div className="w-9 h-9 rounded-xl bg-[#0D47A1] text-white flex items-center justify-center shrink-0">
                      <UserCheck className="w-4 h-4 text-[#90CAF9]" />
                    </div>
                    <span>বিশেষ ব্যবস্থা: {course.specialProvision}</span>
                  </div>
                )}
              </div>
            )}

            {/* SECTION 1: Detailed Curriculum & Syllabus */}
            <section className="rounded-3xl bg-white border border-[#90CAF9]/70 p-6 sm:p-8 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] space-y-6">
              {/* Editorial Split Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#90CAF9]/50">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F9FF] border border-[#90CAF9]/80 px-3 py-0.5 text-[11px] font-bold text-[#0D47A1]">
                    <Layers className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>কাঠামোগত পাঠ্যক্রম</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] tracking-tight">
                    কোর্স{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                      পাঠ্যসূচি ও সিলেবাস
                    </span>
                  </h2>
                </div>

                <span className="text-xs font-extrabold text-[#0D47A1] bg-[#E3F2FD] border border-[#90CAF9]/70 px-3.5 py-1.5 rounded-full self-start sm:self-auto">
                  {toBengaliNum(course.syllabus.length)} টি মডিউল
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {course.syllabus.map((topic, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3.5 p-4 rounded-2xl border text-xs sm:text-sm text-slate-800 font-medium transition-all duration-200 hover:border-[#2196F3] hover:-translate-y-0.5 ${idx % 2 === 0
                        ? "bg-[#F4F9FF] border-[#90CAF9]/60"
                        : "bg-white border-[#90CAF9]/50"
                      }`}
                  >
                    <span className="w-7 h-7 rounded-xl bg-[#0D47A1] text-white text-xs font-extrabold flex items-center justify-center shrink-0 shadow-2xs">
                      {toBengaliNum(idx + 1)}
                    </span>
                    <span className="leading-relaxed pt-0.5">{topic}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 2: Key Features */}
            <section className="rounded-3xl bg-[#F4F9FF] border border-[#90CAF9]/80 p-6 sm:p-8 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#90CAF9]/50">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#90CAF9]/80 px-3 py-0.5 text-[11px] font-bold text-[#0D47A1]">
                    <Award className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>শিক্ষণ সুবিধা</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] tracking-tight">
                    কোর্সের{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                      বিশেষ বৈশিষ্ট্যসমূহ
                    </span>
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {course.features.map((feat, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-4 rounded-2xl bg-white border border-[#90CAF9]/60 text-xs text-slate-700 shadow-2xs hover:border-[#2196F3] transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                    <span className="font-bold text-[#0D47A1] leading-relaxed">
                      {feat}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 3: Institutional Admission Policy Card */}
            <section className="rounded-3xl bg-white border border-[#90CAF9]/70 p-6 sm:p-8 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#90CAF9]/50">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F9FF] border border-[#90CAF9]/80 px-3 py-0.5 text-[11px] font-bold text-[#0D47A1]">
                      <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>{admissionPolicy.headingBn}</span>
                    </span>
                    <span className="text-[11px] font-bold text-[#0D47A1] bg-[#E3F2FD] px-2.5 py-0.5 rounded-full border border-[#90CAF9]/60">
                      {admissionPolicy.badge}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] tracking-tight pt-1">
                    {admissionPolicy.headingBn}
                  </h2>
                </div>

                <span className="text-xs font-extrabold text-[#0D47A1] bg-[#E3F2FD] border border-[#90CAF9]/70 px-3.5 py-1.5 rounded-full self-start sm:self-auto">
                  ৮টি ভর্তি নিয়মাবলি
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {admissionPolicy.intro}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {admissionPolicy.points.map((pt) => (
                  <div
                    key={pt.id}
                    className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/60"
                  >
                    <span className="w-6 h-6 rounded-lg bg-[#0D47A1] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                      {pt.numBn}
                    </span>
                    <span className="text-xs text-slate-700 leading-relaxed flex-1">
                      {pt.text}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT 4 COLUMNS: Sticky Dark-Header Enrollment Dock */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-3xl bg-white border border-[#90CAF9]/80 overflow-hidden shadow-[0_20px_50px_-15px_rgba(13,71,161,0.18)]">
              {/* Top Dark Navy Fee Header */}
              <div className="relative bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] p-6 sm:p-7 text-white overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
                />
                <div className="relative space-y-1.5">
                  <span className="text-xs font-bold text-[#90CAF9] block">
                    কোর্স ফি (আন্তর্জাতিক USD)
                  </span>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    {course.fee}
                  </div>
                  <span className="inline-block mt-1 rounded-lg bg-white/15 border border-white/20 px-2.5 py-1 text-[11px] font-bold text-[#E3F2FD]">
                    ঘণ্টাপ্রতি: {course.hourlyFee} • {course.classDuration}
                  </span>
                </div>
              </div>

              {/* Body Routine Summary & Action */}
              <div className="p-6 sm:p-7 space-y-5">
                <div className="space-y-3 text-xs text-slate-700">
                  <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100">
                    <span className="text-slate-500 shrink-0">শিডিউল:</span>
                    <span className="font-extrabold text-[#0D47A1] text-right">
                      {course.schedule}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100">
                    <span className="text-slate-500 shrink-0">ক্লাস মাধ্যম:</span>
                    <span className="font-extrabold text-[#2196F3] text-right flex items-center gap-1">
                      <Video className="w-3.5 h-3.5" />
                      <span>{course.classPlatform}</span>
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-500 shrink-0">সার্টিফিকেট:</span>
                    <span className="font-extrabold text-emerald-700 text-right flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>QR ভেরিফাইড সনদপত্র</span>
                    </span>
                  </div>
                </div>

                {/* Rejection Alert */}
                {enrollmentStatus === "rejected" && (
                  <div className="bg-rose-50 border border-rose-200 p-3.5 rounded-2xl space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-rose-700">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>আগের আবেদনটি বাতিল হয়েছিল</span>
                    </div>
                    {enrollmentData?.adminFeedback && (
                      <p className="text-slate-600 italic text-[11px] leading-relaxed">
                        কারণ: &ldquo;{enrollmentData.adminFeedback}&rdquo;
                      </p>
                    )}
                    <p className="text-[11px] text-slate-500">
                      সঠিক তথ্য দিয়ে পুনরায় আবেদন করতে নিচের বাটনে চাপুন।
                    </p>
                  </div>
                )}

                {/* Action Button */}
                <div>
                  {enrollmentStatus === "approved" ? (
                    <Link
                      href="/dashboard/student#my-courses"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md transition duration-150 text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>ভর্তি সম্পন্ন হয়েছে (ড্যাশবোর্ডে যান)</span>
                    </Link>
                  ) : enrollmentStatus === "pending" ? (
                    <button
                      disabled
                      className="w-full bg-amber-100 border border-amber-300 text-amber-900 font-bold py-3.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 cursor-not-allowed shadow-2xs"
                    >
                      <Clock className="w-4 h-4 text-amber-700 animate-pulse" />
                      <span>আবেদন প্রক্রিয়াধীন (Pending)</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleEnrollClick}
                      className="group w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#0D47A1]/20 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer"
                    >
                      <span>এখনই কোর্সে ভর্তি হোন</span>
                      <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  )}
                </div>
              </div>

              {/* Docked Helpline Footer */}
              <div className="px-6 py-4 bg-[#F4F9FF] border-t border-[#90CAF9]/50 text-center space-y-1">
                <p className="text-[11px] text-slate-500 font-medium">
                  ভর্তি সংক্রান্ত যেকোনো তথ্যের জন্য:
                </p>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0D47A1] hover:text-[#2196F3] transition font-ubuntu-sans"
                >
                  <Mail className="w-3.5 h-3.5 text-[#2196F3]" />
                  <span>{siteConfig.contact.email}</span>
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Shared Admission Modal (Supports both Logged-in Users & Guests) */}
      <CourseApplyModal
        course={course}
        isOpen={showAdmissionModal}
        onClose={() => setShowAdmissionModal(false)}
        currentUser={currentUser}
        skipExistingCheck={Boolean(currentUser)}
        onSuccess={(enrollment) => {
          setEnrollmentStatus("pending");
          setEnrollmentData(enrollment);
        }}
      />
    </div>
  );
}