"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ChevronRight,
  Clock,
  CheckCircle2,
  UserCheck,
  BookOpen,
  Sparkles,
  Award,
  Calendar,
  ArrowUpRight,
  Layers,
  ShieldCheck,
  Users,
  UserPlus,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import TeachingMethodology from "@/components/public/courses/TeachingMethodology";
import CourseApplyModal from "@/components/public/courses/CourseApplyModal";
import CoursesLoadingSkeleton from "@/components/public/courses/CoursesLoadingSkeleton";

const toBengaliNum = (num) => {
  const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  const padded = num < 10 ? `0${num}` : `${num}`;
  return padded.replace(/\d/g, (d) => bnDigits[Number(d)]);
};

function getHourlyDisplay(course) {
  const direct = String(course?.hourlyRate || course?.hourlyFee || "").trim();
  if (direct) {
    return /ঘণ্টা|hr|hour/i.test(direct) ? direct : `${direct} / ঘণ্টা`;
  }
  const rawFee = String(course?.fee || "").trim();
  const parenMatch = rawFee.match(/\(([^)]*(?:ঘণ্টা|hr|hour)[^)]*)\)/i);
  if (parenMatch && parenMatch[1]) {
    return parenMatch[1].replace(/\s*\/\s*/, " / ").trim();
  }
  if (/ঘণ্টা|hr|hour/i.test(rawFee)) {
    return rawFee.replace(/\s*\/\s*/, " / ").trim();
  }
  return rawFee || "আলোচনা সাপেক্ষে";
}

export default function PublicCoursesClient({
  courses: initialCourses = [],
  isLoading = false,
  fetchError = null,
}) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [selectedCourseForApply, setSelectedCourseForApply] = useState(null);
  const [retrying, setRetrying] = useState(false);

  // Strictly live MongoDB courses (no static/mock fallback)
  const courses = useMemo(
    () =>
      Array.isArray(initialCourses)
        ? initialCourses.filter((c) => c && c._id)
        : [],
    [initialCourses]
  );

  const categories = useMemo(() => {
    const seen = new Set();
    const levelTabs = [];
    courses.forEach((c) => {
      const levelKey = c.level || "Beginner";
      if (!seen.has(levelKey)) {
        seen.add(levelKey);
        levelTabs.push({ id: levelKey, name: levelKey });
      }
    });
    return [{ id: "all", name: "সকল কোর্স" }, ...levelTabs];
  }, [courses]);

  const departmentOptions = useMemo(() => {
    const map = new Map();
    (siteConfig.courseDepartments || []).forEach((d) => {
      map.set(d.value, `${d.labelBn} (${d.labelEn})`);
    });
    courses.forEach((c) => {
      const dept = String(c.department || "").trim();
      if (dept && !map.has(dept)) {
        map.set(dept, dept);
      }
    });
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return courses.filter((c) => {
      const deptMeta = (siteConfig.courseDepartments || []).find(
        (d) => d.value === c.department
      );
      const matchesSearch =
        (c.titleBn || "").toLowerCase().includes(q) ||
        (c.titleEn || "").toLowerCase().includes(q) ||
        (c.shortDesc || "").toLowerCase().includes(q) ||
        (c.department || "").toLowerCase().includes(q) ||
        (deptMeta?.labelEn || "").toLowerCase().includes(q);
      const matchesCategory =
        selectedCategory === "all" ||
        c.slug === selectedCategory ||
        c.level === selectedCategory;
      const matchesDepartment =
        selectedDepartment === "all" ||
        String(c.department || "").trim() === selectedDepartment;
      return matchesSearch && matchesCategory && matchesDepartment;
    });
  }, [courses, searchTerm, selectedCategory, selectedDepartment]);

  const isDefaultUnfilteredView =
    selectedCategory === "all" &&
    selectedDepartment === "all" &&
    !searchTerm.trim();

  const handleRetry = () => {
    setRetrying(true);
    router.refresh();
    setTimeout(() => setRetrying(false), 900);
  };

  if (isLoading) {
    return <CoursesLoadingSkeleton variant="page" />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/45 font-bornomala">
      {/* UPPER DARK ARCHITECTURAL HERO BAND */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white pt-12 pb-28 sm:pt-16 sm:pb-32">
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

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs font-bold text-[#90CAF9] mb-4">
            <BookOpen className="w-3.5 h-3.5" />
            <span>আন্তর্জাতিক সিলেবাস ও পাঠ্যক্রম</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.2] text-white">
            চলমান{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#90CAF9] to-white">
              কোর্সসমূহ
            </span>
          </h1>

          <p className="mt-3.5 text-xs sm:text-base text-[#E3F2FD]/90 max-w-2xl mx-auto leading-relaxed">
            ১-টু-১ প্রাইভেট, গ্রুপ, মহিলা ও শিশু-কিশোর ব্যাচে আন্তর্জাতিক সনদপ্রাপ্ত
            শিক্ষকদের সরাসরি তত্ত্বাবধানে সহীহ কুরআন শিক্ষা ও পূর্ণাঙ্গ হিফজ প্রোগ্রাম।
          </p>

          <div className="mt-5 flex items-center justify-center">
            <Link
              href="/policies#admission"
              className="group inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 px-4 py-1.5 text-xs font-bold text-[#E3F2FD] transition"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />
              <span>
                কোর্সে আবেদনের পূর্বে প্রাতিষ্ঠানিক ভর্তি নীতিমালা ও শিক্ষার্থীদের
                আচরণবিধি দেখুন
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#90CAF9] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      {/* OVERLAPPING FLOATING FILTER & SEARCH DOCK (-mt-16) */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20">
        <div className="rounded-3xl bg-white border border-[#90CAF9]/80 p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.16)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${isSelected
                    ? "bg-[#0D47A1] text-white shadow-xs"
                    : "bg-[#F4F9FF] text-[#0D47A1] border border-[#90CAF9]/70 hover:bg-[#E3F2FD]"
                    }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* Department Filter + Search Input */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              aria-label="বিভাগ অনুযায়ী ফিল্টার"
              className="w-full sm:w-64 rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/70 focus:bg-white px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#072B66] focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition cursor-pointer"
            >
              <option value="all">সকল বিভাগ (All Departments)</option>
              {departmentOptions.map((dept) => (
                <option key={dept.value} value={dept.value}>
                  {dept.label}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-64 shrink-0">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="কোর্স, বিভাগ বা স্তর খুঁজুন..."
                className="w-full rounded-2xl border border-[#90CAF9] bg-[#F4F9FF]/60 focus:bg-white pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
              <Search className="w-4 h-4 text-[#2196F3] absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>
      </div>

      {/* MAIN COURSES SHOWCASE SECTION */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-18 pb-6 space-y-10">
        {/* Editorial Split Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#90CAF9]/50">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>বয়স ও স্তরভিত্তিক ১-টু-১ কোর্স</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D47A1] tracking-tight">
              আপনার উপযুক্ত{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                কোর্স নির্বাচন করুন
              </span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 max-w-md lg:text-right">
            মোট{" "}
            <span className="font-extrabold text-[#0D47A1]">
              {toBengaliNum(filteredCourses.length)}টি
            </span>{" "}
            কোর্স প্রদর্শিত হচ্ছে — প্রতিটি কোর্সেই রয়েছে ব্যক্তিগত পরিচর্যা ও
            ভেরিফাইড সনদ।
          </p>
        </div>

        {/* Empty / Error State */}
        {courses.length === 0 ? (
          <div className="rounded-3xl bg-white border-2 border-dashed border-[#90CAF9] p-12 text-center max-w-xl mx-auto space-y-3.5 shadow-soft">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E3F2FD] border border-[#90CAF9]/80 flex items-center justify-center">
              {fetchError ? (
                <AlertCircle className="w-7 h-7 text-rose-600" />
              ) : (
                <BookOpen className="w-7 h-7 text-[#2196F3]" />
              )}
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#072B66]">
              বর্তমানে কোনো কোর্স পাওয়া যায়নি
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {fetchError
                ? fetchError
                : "এই মুহূর্তে ডাটাবেসে কোনো প্রকাশিত কোর্স নেই। নতুন কোর্স যুক্ত হলে এখানে স্বয়ংক্রিয়ভাবে প্রদর্শিত হবে।"}
            </p>
            <p className="text-[11px] font-medium text-slate-500 font-ubuntu-sans">
              {fetchError
                ? "Unable to fetch courses from the database right now."
                : "No published courses are currently available."}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleRetry}
                disabled={retrying}
                className="inline-flex items-center gap-2 rounded-xl border border-[#90CAF9] bg-[#F4F9FF] hover:bg-[#E3F2FD] px-5 py-2.5 text-xs font-bold text-[#0D47A1] transition cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#2196F3] ${retrying ? "animate-spin" : ""}`} />
                <span>পুনরায় চেষ্টা করুন</span>
              </button>
            </div>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-3xl bg-white border-2 border-dashed border-[#90CAF9] p-12 text-center max-w-lg mx-auto space-y-3 shadow-soft">
            <BookOpen className="w-10 h-10 text-[#2196F3] mx-auto" />
            <h3 className="text-lg font-extrabold text-[#0D47A1]">
              কোনো কোর্স খুঁজে পাওয়া যায়নি
            </h3>
            <p className="text-xs text-slate-600">
              অন্য কোনো কীওয়ার্ড দিয়ে অনুসন্ধান করুন অথবা সব কোর্স দেখতে
              ফিল্টার রিসেট করুন।
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("all");
                setSelectedDepartment("all");
              }}
              className="btn-outline text-xs mt-2 cursor-pointer"
            >
              সব কোর্স দেখুন
            </button>
          </div>
        ) : (
          /* ASYMMETRIC 12-COLUMN BENTO GRID */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            {filteredCourses.map((course, idx) => {
              const numBn = toBengaliNum(idx + 1);

              // CARD STYLE 1: Flagship Horizontal Showcase Card (12 Columns when unfiltered first item)
              if (idx === 0 && isDefaultUnfilteredView) {
                return (
                  <article
                    key={course._id}
                    className="lg:col-span-12 group relative rounded-3xl bg-white border border-[#90CAF9]/80 overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] transition-all duration-300 hover:border-[#2196F3] hover:-translate-y-1"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                      {/* Left Visual Gallery Pane (5 Columns) */}
                      <div className="lg:col-span-5 relative min-h-[240px] sm:min-h-[300px] overflow-hidden bg-[#E3F2FD]">
                        <img
                          src={course.image}
                          alt={course.titleBn}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-tr from-[#072B66]/80 via-[#072B66]/20 to-transparent"
                        />

                        <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-3.5 py-1 text-[11px] font-extrabold text-[#0D47A1] shadow-sm">
                          <Award className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>{course.badge}</span>
                        </div>

                        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                          <span className="inline-block rounded-lg bg-[#2196F3] px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase shadow-xs">
                            {course.department}
                          </span>
                          <span className="rounded-lg bg-[#0D47A1]/90 backdrop-blur-xs px-2.5 py-1 text-xs font-extrabold text-white">
                            কোর্স {numBn}
                          </span>
                        </div>
                      </div>

                      {/* Right Content & Docked Action Pane (7 Columns) */}
                      <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F9FF] border border-[#90CAF9]/70 px-3 py-1.5 text-xs font-bold text-[#0D47A1]">
                              <Clock className="w-3.5 h-3.5 text-[#2196F3]" />
                              <span>{course.classDuration} / ক্লাস</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F9FF] border border-[#90CAF9]/70 px-3 py-1.5 text-xs font-bold text-[#0D47A1]">
                              <Calendar className="w-3.5 h-3.5 text-[#2196F3]" />
                              <span>{course.schedule}</span>
                            </span>
                            {(course.courseModes || ["১-টু-১ প্রাইভেট ক্লাস"]).map((modeLabel) => (
                              <span
                                key={modeLabel}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E3F2FD] border border-[#90CAF9]/80 px-3 py-1.5 text-xs font-extrabold text-[#0D47A1]"
                              >
                                <Users className="w-3.5 h-3.5 text-[#2196F3]" />
                                <span>{modeLabel}</span>
                              </span>
                            ))}
                          </div>

                          <div>
                            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] leading-snug group-hover:text-[#2196F3] transition-colors">
                              {course.titleBn}
                            </h3>
                            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                              {course.shortDesc}
                            </p>
                          </div>

                          {course.specialProvision && (
                            <div className="rounded-2xl bg-gradient-to-r from-[#E3F2FD] to-[#F4F9FF] border border-[#90CAF9]/80 px-4 py-3 text-xs font-bold text-[#0D47A1] flex items-center gap-2.5">
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0D47A1] text-white">
                                <UserCheck className="w-4 h-4" />
                              </div>
                              <span>{course.specialProvision}</span>
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                            {(course.features || []).slice(0, 4).map((feat, fIdx) => (
                              <div
                                key={fIdx}
                                className="flex items-start gap-2 text-xs text-slate-700 bg-[#F4F9FF]/70 rounded-xl px-3 py-2 border border-[#90CAF9]/40"
                              >
                                <CheckCircle2 className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                                <span className="line-clamp-1 font-medium">
                                  {feat}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Docked Footer */}
                        <div className="pt-4 border-t border-[#90CAF9]/50 flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <span className="text-[11px] font-semibold text-slate-500 block">
                              ঘণ্টাপ্রতি ফি (Per Hour)
                            </span>
                            <span className="text-xl sm:text-2xl font-extrabold text-[#0D47A1]">
                              {getHourlyDisplay(course)}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                              href={`/courses/${course.slug || course._id}`}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] bg-white px-4 py-3 text-xs sm:text-sm font-bold text-[#0D47A1] transition-all duration-200 hover:bg-[#E3F2FD] hover:border-[#2196F3]"
                            >
                              <BookOpen className="w-4 h-4 text-[#2196F3]" />
                              <span>বিস্তারিত</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => setSelectedCourseForApply(course)}
                              className="group/btn inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#0D47A1]/20 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
                            >
                              <UserPlus className="w-4 h-4" />
                              <span>ভর্তি আবেদন করুন</span>
                              <ChevronRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              }

              // CARD STYLE 2: Dark Navy Architectural Spotlight Card (Second item when unfiltered)
              if (idx === 1 && isDefaultUnfilteredView) {
                return (
                  <article
                    key={course._id}
                    className="lg:col-span-6 group relative rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white overflow-hidden shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-[#2196F3]/35 blur-3xl"
                    />

                    <div className="relative p-6 sm:p-7 space-y-5">
                      <div className="relative h-48 sm:h-52 w-full rounded-2xl overflow-hidden border border-white/20 shadow-md">
                        <img
                          src={course.image}
                          alt={course.titleBn}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#072B66]/85 via-transparent to-transparent"
                        />
                        <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#0D47A1]/90 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-bold text-[#E3F2FD]">
                          <Layers className="w-3 h-3 text-[#90CAF9]" />
                          <span>{course.badge}</span>
                        </div>
                        <div className="absolute top-3 right-3 rounded-lg bg-white/95 px-2.5 py-0.5 text-[11px] font-extrabold text-[#0D47A1]">
                          {numBn}
                        </div>
                        <span className="absolute bottom-3 left-3 rounded-md bg-[#2196F3] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                          {course.department}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug group-hover:text-[#90CAF9] transition-colors">
                          {course.titleBn}
                        </h3>
                        <p className="mt-2 text-xs sm:text-[13px] text-[#E3F2FD]/85 line-clamp-2 leading-relaxed">
                          {course.shortDesc}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/20 px-3 py-1.5 text-[11px] font-bold text-white">
                          <Clock className="w-3.5 h-3.5 text-[#90CAF9]" />
                          <span>{course.classDuration} / ক্লাস</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/20 px-3 py-1.5 text-[11px] font-bold text-white">
                          <Calendar className="w-3.5 h-3.5 text-[#90CAF9]" />
                          <span>{course.schedule}</span>
                        </span>
                        {(course.courseModes || ["১-টু-১ প্রাইভেট ক্লাস"]).map((modeLabel) => (
                          <span
                            key={modeLabel}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2196F3]/30 border border-[#90CAF9]/40 px-3 py-1.5 text-[11px] font-extrabold text-white"
                          >
                            <Users className="w-3.5 h-3.5 text-[#90CAF9]" />
                            <span>{modeLabel}</span>
                          </span>
                        ))}
                      </div>

                      {course.specialProvision && (
                        <div className="rounded-xl bg-white/10 border border-white/20 px-3.5 py-2.5 text-[11px] font-semibold text-[#E3F2FD] flex items-center gap-2">
                          <UserCheck className="w-4 h-4 text-[#90CAF9] shrink-0" />
                          <span>{course.specialProvision}</span>
                        </div>
                      )}

                      <div className="space-y-2 pt-1">
                        {(course.features || []).slice(0, 3).map((feat, fIdx) => (
                          <div
                            key={fIdx}
                            className="flex items-start gap-2 text-xs text-[#E3F2FD]/90"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#90CAF9] shrink-0 mt-0.5" />
                            <span className="line-clamp-1 font-medium">
                              {feat}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Docked Glass Footer */}
                    <div className="relative px-6 sm:px-7 py-4 bg-white/10 backdrop-blur-md border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-medium text-[#90CAF9] block">
                          ঘণ্টাপ্রতি ফি (Per Hour)
                        </span>
                        <span className="text-lg sm:text-xl font-extrabold text-white">
                          {getHourlyDisplay(course)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/courses/${course.slug || course._id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 hover:bg-white/25 px-3.5 py-2.5 text-xs font-bold text-white transition-all duration-200"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[#90CAF9]" />
                          <span>বিস্তারিত</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => setSelectedCourseForApply(course)}
                          className="group/btn inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#0D47A1] shadow-md transition-all duration-200 hover:bg-[#E3F2FD] cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>ভর্তি আবেদন করুন</span>
                          <ChevronRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              }

              // CARD STYLE 3: Crisp White & #F4F9FF Tinted Cards (6 Cols when unfiltered, 4 Cols when filtered)
              const colSpan = isDefaultUnfilteredView
                ? "lg:col-span-6"
                : "lg:col-span-4";
              const isTinted = idx % 2 === 0;

              return (
                <article
                  key={course._id}
                  className={`${colSpan} group relative rounded-3xl overflow-hidden border shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] transition-all duration-300 hover:border-[#2196F3] hover:-translate-y-1 flex flex-col justify-between ${isTinted
                    ? "bg-[#F4F9FF] border-[#90CAF9]/80"
                    : "bg-white border-[#90CAF9]/70"
                    }`}
                >
                  <div>
                    <div className="relative aspect-video w-full overflow-hidden bg-[#E3F2FD]">
                      <img
                        src={course.image}
                        alt={course.titleBn}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#072B66]/70 via-transparent to-transparent"
                      />
                      <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-3 py-1 text-[11px] font-extrabold text-[#0D47A1] shadow-xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#2196F3]" />
                        <span>{course.badge}</span>
                      </div>
                      <div className="absolute top-3.5 right-3.5 rounded-lg bg-[#0D47A1]/90 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                        {numBn}
                      </div>
                      <span className="absolute bottom-3 left-3.5 rounded-md bg-[#2196F3] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                        {course.department}
                      </span>
                    </div>

                    <div className="p-6 pb-5 space-y-4">
                      <div>
                        <h3 className="text-lg sm:text-xl font-extrabold text-[#0D47A1] leading-snug group-hover:text-[#2196F3] transition-colors">
                          {course.titleBn}
                        </h3>
                        <p className="mt-2 text-xs sm:text-[13px] text-slate-600 line-clamp-2 leading-relaxed">
                          {course.shortDesc}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#90CAF9]/70 px-3 py-1.5 text-[11px] font-bold text-[#0D47A1]">
                          <Clock className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>{course.classDuration} / ক্লাস</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#90CAF9]/70 px-3 py-1.5 text-[11px] font-bold text-[#0D47A1]">
                          <Calendar className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>{course.schedule}</span>
                        </span>
                        {(course.courseModes || ["১-টু-১ প্রাইভেট ক্লাস"]).map((modeLabel) => (
                          <span
                            key={modeLabel}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E3F2FD] border border-[#90CAF9]/80 px-3 py-1.5 text-[11px] font-extrabold text-[#0D47A1]"
                          >
                            <Users className="w-3.5 h-3.5 text-[#2196F3]" />
                            <span>{modeLabel}</span>
                          </span>
                        ))}
                      </div>

                      {course.specialProvision && (
                        <div className="rounded-xl bg-[#E3F2FD]/75 border border-[#90CAF9]/70 px-3.5 py-2.5 text-[11px] font-bold text-[#0D47A1] flex items-center gap-2">
                          <UserCheck className="w-4 h-4 text-[#2196F3] shrink-0" />
                          <span>{course.specialProvision}</span>
                        </div>
                      )}

                      <div className="pt-3 border-t border-[#90CAF9]/40 space-y-2">
                        {(course.features || []).slice(0, 3).map((feat, fIdx) => (
                          <div
                            key={fIdx}
                            className="flex items-start gap-2 text-xs text-slate-600"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#2196F3] shrink-0 mt-0.5" />
                            <span className="line-clamp-1 font-medium">
                              {feat}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Docked Footer */}
                  <div
                    className={`px-6 py-4 border-t border-[#90CAF9]/50 flex flex-wrap items-center justify-between gap-3 ${isTinted ? "bg-white" : "bg-[#F4F9FF]/80"
                      }`}
                  >
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 block">
                        ঘণ্টাপ্রতি ফি (Per Hour)
                      </span>
                      <span className="text-lg sm:text-xl font-extrabold text-[#0D47A1]">
                        {getHourlyDisplay(course)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/courses/${course.slug || course._id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#90CAF9] bg-white px-3.5 py-2.5 text-xs font-bold text-[#0D47A1] transition-all duration-200 hover:bg-[#E3F2FD] hover:border-[#2196F3]"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>বিস্তারিত</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setSelectedCourseForApply(course)}
                        className="group/btn inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:shadow-md hover:shadow-[#2196F3]/30 cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>ভর্তি আবেদন করুন</span>
                        <ChevronRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Institutional Educational Philosophy & Teaching Methodology */}
      <TeachingMethodology />

      {/* Direct Admission Form Modal (Supports Logged-in Users & Guests) */}
      <CourseApplyModal
        course={selectedCourseForApply}
        isOpen={Boolean(selectedCourseForApply)}
        onClose={() => setSelectedCourseForApply(null)}
      />
    </div>
  );
}