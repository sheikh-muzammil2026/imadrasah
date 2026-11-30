"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
  CheckCircle,
  ExternalLink,
  ChevronRight,
  Layers,
  Sparkles,
  Calendar,
  Globe2,
  DollarSign,
  GraduationCap,
  RefreshCw,
  X,
  Check,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";

const DEFAULT_BATCHES = [
  {
    id: "batch-1",
    courseId: "quran-foundations",
    courseTitle: "কুরআন পাঠের ভিত্তি (Quran Reading Foundations)",
    name: "১-অন-১ লাইভ মাশক ব্যাচ (A1)",
    type: "one-on-one",
    instructor: "ক্বারী মাওলানা আহমদ উল্লাহ",
    schedule: "শনি, সোম, বুধ (সন্ধ্যা ০৮:০০ - ০৮:৪৫ PM)",
    timezone: "BST (GMT+6)",
    platform: "গুগল মিট (১-অন-১)",
    meetingLink: "https://meet.google.com/quran-live-a1",
    enrolledCount: 1,
    maxSeats: 1,
    status: "active",
  },
  {
    id: "batch-2",
    courseId: "tajweed-recitation",
    courseTitle: "সহীহ কুরআন ও তাজবীদ কোর্স",
    name: "স্বতন্ত্র মহিলা ব্যাচ (F1)",
    type: "female",
    instructor: "উস্তাজা উম্মে কুলসুম ফাতিমা",
    schedule: "রবি, মঙ্গল, বৃহস্পতি (বিকাল ০৪:০০ - ০৪:৪৫ PM)",
    timezone: "BST (GMT+6)",
    platform: "জুম লাইভ (শারঈ পর্দা)",
    meetingLink: "https://zoom.us/j/quran-female-f1",
    enrolledCount: 6,
    maxSeats: 8,
    status: "active",
  },
  {
    id: "batch-3",
    courseId: "hifz-program",
    courseTitle: "আন্তর্জাতিক হিফজুল কুরআন প্রোগ্রাম",
    name: "শিশু হিফজুল কুরআন ব্যাচ (K1)",
    type: "kids",
    instructor: "হাফেজ মাওলানা আবদুল্লাহ আল-মাহমুদ",
    schedule: "প্রতিদিন (ফজর বাদ ০৬:০০ - ০৭:০০ AM)",
    timezone: "BST (GMT+6)",
    platform: "গুগল মিট ১-অন-১",
    meetingLink: "https://meet.google.com/hifz-kids-k1",
    enrolledCount: 1,
    maxSeats: 1,
    status: "active",
  },
];

function CourseManagementContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "courses";
  const [activeTab, setActiveTab] = useState(initialTab);

  // Sync tab if URL param changes
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam) setActiveTab(tabParam);
  }, [searchParams]);

  // Tab 1: Courses Catalog State
  const [courses, setCourses] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("imadrasah_custom_courses");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch {}
      }
    }
    return siteConfig.courses || [];
  });

  const [courseSearch, setCourseSearch] = useState("");
  const [selectedCourseForModal, setSelectedCourseForModal] = useState(null);

  // Tab 2: Create Course Form State
  const [newCourse, setNewCourse] = useState({
    titleBn: "",
    titleEn: "",
    department: "কুরআন শিক্ষা বিভাগ",
    level: "Beginner",
    classDuration: "৪৫ মিনিট",
    duration: "৩ মাস (৩৬টি ক্লাস)",
    lessons: "৩৬টি লাইভ ওয়ান-টু-ওয়ান ক্লাস",
    schedule: "সপ্তাহে ৪ দিন (সুবিধাজনক সময়)",
    classPlatform: "গুগল মিট / জুম লাইভ (১-অন-১)",
    batchSize: "১-অন-১ ব্যক্তিগত যত্ন ও মাশক",
    instructor: "অভিজ্ঞ আন্তর্জাতিক ক্বারী টিম",
    instructorBio: "তাজবীদ ও মাখরাজে আন্তর্জাতিক সনদপ্রাপ্ত প্রশিক্ষক",
    specialProvision: "শিশুদের ও নতুনদের জন্য সহজ পাঠদান ও পৃথক সময়",
    fee: "$63 ($7/ঘণ্টা)",
    shortDesc: "",
    fullDesc: "",
    syllabusText: "আরবি ২৯টি হরফের সঠিক মাখরাজ ও সিফাত পরিচিতি\nহরকত ও তানভীনের সহীহ উচ্চারণ\nজযম ও তাশদীদের ব্যবহারিক মাশক\nমাদ ও গুন্নাহর মৌলিক নীতিমালা",
    image: "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop",
  });

  // Tab 3: Batches State
  const [batches, setBatches] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("imadrasah_custom_batches");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch {}
      }
    }
    return DEFAULT_BATCHES;
  });

  const [newBatchModalOpen, setNewBatchModalOpen] = useState(false);
  const [newBatch, setNewBatch] = useState({
    courseTitle: "কুরআন পাঠের ভিত্তি (Quran Reading Foundations)",
    name: "",
    type: "one-on-one",
    instructor: "ক্বারী মাওলানা আহমদ উল্লাহ",
    schedule: "শনি, সোম, বুধ (রাত ০৯:০০ PM)",
    platform: "গুগল মিট",
    meetingLink: "https://meet.google.com/new-class-link",
    maxSeats: 1,
  });

  // Save courses to localStorage on update
  const persistCourses = (updated) => {
    setCourses(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("imadrasah_custom_courses", JSON.stringify(updated));
    }
  };

  // Save batches to localStorage on update
  const persistBatches = (updated) => {
    setBatches(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("imadrasah_custom_batches", JSON.stringify(updated));
    }
  };

  // Handle Create Course
  const handleCreateCourse = (e) => {
    e.preventDefault();
    if (!newCourse.titleBn.trim()) {
      toast.error("কোর্সের বাংলা নাম আবশ্যক।");
      return;
    }

    const syllabusArray = newCourse.syllabusText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const created = {
      ...newCourse,
      id: `course-${Date.now()}`,
      slug: newCourse.titleEn ? newCourse.titleEn.toLowerCase().replace(/\s+/g, "-") : `course-${Date.now()}`,
      badge: "অনলাইন লাইভ • নতুন ব্যাচ",
      syllabus: syllabusArray.length > 0 ? syllabusArray : ["মৌলিক পাঠ্যক্রম অন্তর্ভুক্ত"],
      features: [
        "৪৫ মিনিটের সরাসরি ইন্টারঅ্যাক্টিভ ওয়ান-টু-ওয়ান লাইভ ক্লাস",
        "ডিজিটাল কালার-কোডেড শিট ও পিডিএফ",
        "নারী ও পুরুষদের পৃথক ব্যাচ ও শিক্ষক",
        "আন্তর্জাতিক সার্টিফিকেট ও অগ্রগতি রিপোর্ট",
      ],
    };

    const updated = [created, ...courses];
    persistCourses(updated);
    toast.success("নতুন কোর্স সফলভাবে যুক্ত হয়েছে!");
    setActiveTab("courses");
  };

  // Handle Delete Course
  const handleDeleteCourse = (courseId) => {
    if (!confirm("আপনি কি নিশ্চিতভাবে এই কোর্সটি তালিকা থেকে মুছে ফেলতে চান?")) return;
    const updated = courses.filter((c) => c.id !== courseId && c.slug !== courseId);
    persistCourses(updated);
    toast.success("কোর্সটি সফলভাবে মুছে ফেলা হয়েছে।");
  };

  // Handle Create Batch
  const handleCreateBatch = (e) => {
    e.preventDefault();
    if (!newBatch.name.trim()) {
      toast.error("ব্যাচের নাম আবশ্যক।");
      return;
    }

    const created = {
      ...newBatch,
      id: `batch-${Date.now()}`,
      enrolledCount: 0,
      status: "active",
      timezone: "BST (GMT+6)",
    };

    const updated = [created, ...batches];
    persistBatches(updated);
    setNewBatchModalOpen(false);
    toast.success("নতুন ব্যাচ সফলভাবে যুক্ত হয়েছে!");
  };

  // Handle Delete Batch
  const handleDeleteBatch = (batchId) => {
    if (!confirm("আপনি কি এই ব্যাচটি মুছে ফেলতে চান?")) return;
    const updated = batches.filter((b) => b.id !== batchId);
    persistBatches(updated);
    toast.success("ব্যাচ মুছে ফেলা হয়েছে।");
  };

  // Filtered Courses
  const filteredCourses = courses.filter((c) => {
    const q = courseSearch.toLowerCase();
    return (
      (c.titleBn || "").toLowerCase().includes(q) ||
      (c.titleEn || "").toLowerCase().includes(q) ||
      (c.department || "").toLowerCase().includes(q) ||
      (c.instructor || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#90CAF9]/60 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-1">
            <Link href="/dashboard/admin" className="text-[#2196F3] hover:underline">
              অ্যাডমিন ড্যাশবোর্ড
            </Link>
            <span>/</span>
            <span className="text-[#0D47A1]">কোর্স ও ব্যাচ ব্যবস্থাপনা</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1] flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#2196F3]" />
            <span>সমন্বিত কোর্স ও ব্যাচ ব্যবস্থাপনা হাব</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            কোর্স ক্যাটালগ, বিস্তারিত সিলেবাস কনফিগারেশন, ফি ব্যবস্থাপনা এবং ১-অন-১ ও গ্রুপ ব্যাচ শিডিউলিং
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("create")}
            className="btn-primary py-2 px-3.5 text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন কোর্স যোগ করুন</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#90CAF9]/60 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-[#2196F3]" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">চলমান মূল কোর্স</p>
            <h3 className="text-lg font-black text-[#0D47A1]">{courses.length}টি</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">সক্রিয় ব্যাচসমূহ</p>
            <h3 className="text-lg font-black text-emerald-700">{batches.length}টি</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-amber-200 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">১-অন-১ লাইভ সেশন</p>
            <h3 className="text-lg font-black text-amber-700">ব্যক্তিগত যত্ন</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-pink-200 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 text-pink-600" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">স্বতন্ত্র মহিলা ব্যাচ</p>
            <h3 className="text-lg font-black text-pink-700">শারঈ পর্দা</h3>
          </div>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="bg-white p-1.5 rounded-2xl border border-[#90CAF9]/50 shadow-2xs flex items-center gap-1 overflow-x-auto no-scrollbar">
        {[
          { id: "courses", label: "সকল কোর্স ও পাঠ্যক্রম", icon: BookOpen, badge: courses.length },
          { id: "create", label: "নতুন কোর্স যুক্ত করুন", icon: Plus },
          { id: "batches", label: "ব্যাচ ও রুটিন ব্যবস্থাপনা", icon: Layers, badge: batches.length },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-[#0D47A1] text-white shadow-xs"
                  : "text-slate-600 hover:text-[#0D47A1] hover:bg-[#E3F2FD]/60"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                    isActive ? "bg-white text-[#0D47A1]" : "bg-[#E3F2FD] text-[#0D47A1]"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: সকল কোর্স ও পাঠ্যক্রম ================= */}
      {activeTab === "courses" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#90CAF9]/60 shadow-2xs">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={courseSearch}
                onChange={(e) => setCourseSearch(e.target.value)}
                placeholder="কোর্সের নাম, বিভাগ বা শিক্ষক দিয়ে খুঁজুন..."
                className="w-full pl-9 pr-3 py-2 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs focus:outline-hidden focus:border-[#2196F3]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>

            <p className="text-xs text-slate-500 font-bold">
              মোট প্রদর্শিত কোর্স: {filteredCourses.length}টি
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <div
                key={course.id || course.slug}
                className="bg-white rounded-2xl border border-[#90CAF9]/60 overflow-hidden shadow-soft flex flex-col justify-between group hover:-translate-y-1 transition duration-200"
              >
                <div>
                  {/* Thumbnail */}
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                    <img
                      src={course.image}
                      alt={course.titleBn}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute top-3 left-3 bg-[#2196F3] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-md shadow-xs">
                      {course.badge || "অনলাইন লাইভ"}
                    </div>
                    <div className="absolute top-3 right-3 bg-white/95 text-[#0D47A1] text-[10px] font-black px-2 py-0.5 rounded-md shadow-xs">
                      {course.level || "Beginner"}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-3">
                    <div>
                      <span className="text-[10px] font-bold text-[#0D47A1] bg-[#E3F2FD] px-2 py-0.5 rounded-full border border-[#90CAF9]/40">
                        {course.department}
                      </span>
                      <h3 className="font-bold text-base text-[#0D47A1] mt-1.5 leading-snug">
                        {course.titleBn}
                      </h3>
                      {course.titleEn && (
                        <p className="text-[11px] text-slate-400 font-sans mt-0.5">
                          {course.titleEn}
                        </p>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {course.shortDesc || course.fullDesc}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>মেয়াদ ও ক্লাস:</span>
                        </span>
                        <span className="font-semibold text-slate-800">{course.duration}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>প্রশিক্ষক:</span>
                        </span>
                        <span className="font-semibold text-slate-800">{course.instructor}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Video className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>মাধ্যম:</span>
                        </span>
                        <span className="font-bold text-[#0D47A1]">{course.classPlatform}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-4 bg-[#F8FAFD] border-t border-[#90CAF9]/30 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold">কোর্স ফি:</span>
                    <span className="text-sm font-black text-emerald-700">
                      {course.fee || "$63/USD"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setSelectedCourseForModal(course)}
                      className="p-1.5 bg-white border border-[#90CAF9]/60 hover:bg-[#E3F2FD] text-[#0D47A1] rounded-lg text-xs font-bold transition flex items-center gap-1"
                      title="সিলেবাস ও বিবরণ"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>সিলেবাস</span>
                    </button>
                    <button
                      onClick={() => handleDeleteCourse(course.id || course.slug)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="কোর্স মুছুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 2: নতুন কোর্স যুক্ত করুন ================= */}
      {activeTab === "create" && (
        <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-6 shadow-2xs space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-[#0D47A1] flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#2196F3]" />
              <span>নতুন কোর্সের তথ্য ও সিলেবাস তৈরি করুন</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              আন্তর্জাতিক মানের পূর্ণাঙ্গ কোর্স বিবরণ, ফি এবং সিলেবাস আইটেমসমূহ যুক্ত করুন
            </p>
          </div>

          <form onSubmit={handleCreateCourse} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">কোর্সের নাম (বাংলা) *</label>
                <input
                  type="text"
                  required
                  value={newCourse.titleBn}
                  onChange={(e) => setNewCourse({ ...newCourse, titleBn: e.target.value })}
                  placeholder="যেমন: তাজবীদুল কুরআন ও ক্বিরাত কোর্স"
                  className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-[#E3F2FD]/10 focus:outline-hidden focus:border-[#2196F3]"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">কোর্সের নাম (ইংরেজি)</label>
                <input
                  type="text"
                  value={newCourse.titleEn}
                  onChange={(e) => setNewCourse({ ...newCourse, titleEn: e.target.value })}
                  placeholder="e.g. Advanced Quran Recitation with Tajweed"
                  className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-[#E3F2FD]/10 focus:outline-hidden focus:border-[#2196F3]"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">বিভাগ নির্বাচন করুন *</label>
                <select
                  value={newCourse.department}
                  onChange={(e) => setNewCourse({ ...newCourse, department: e.target.value })}
                  className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-white focus:outline-hidden focus:border-[#2196F3]"
                >
                  <option value="কুরআন শিক্ষা বিভাগ">কুরআন শিক্ষা বিভাগ</option>
                  <option value="তাজবীদুল কুরআন বিভাগ">তাজবীদুল কুরআন বিভাগ</option>
                  <option value="আন্তর্জাতিক হিফজুল কুরআন বিভাগ">আন্তর্জাতিক হিফজুল কুরআন বিভাগ</option>
                  <option value="ইসলামিক স্টাডিজ ও ভাষা বিভাগ">ইসলামিক স্টাডিজ ও ভাষা বিভাগ</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">কোর্সের স্তর (Level)</label>
                <select
                  value={newCourse.level}
                  onChange={(e) => setNewCourse({ ...newCourse, level: e.target.value })}
                  className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-white focus:outline-hidden focus:border-[#2196F3]"
                >
                  <option value="Beginner">Beginner (প্রাথমিক স্তর)</option>
                  <option value="Intermediate">Intermediate (মধ্যম স্তর)</option>
                  <option value="Advanced">Advanced (উচ্চতর স্তর)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">কোর্স ফি (USD / BDT) *</label>
                <input
                  type="text"
                  required
                  value={newCourse.fee}
                  onChange={(e) => setNewCourse({ ...newCourse, fee: e.target.value })}
                  placeholder="যেমন: $63 ($7/ঘণ্টা) অথবা ৳৭,০০০/মাস"
                  className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-[#E3F2FD]/10 focus:outline-hidden focus:border-[#2196F3]"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">কোর্স মেয়াদ ও ক্লাসের সংখ্যা</label>
                <input
                  type="text"
                  value={newCourse.duration}
                  onChange={(e) => setNewCourse({ ...newCourse, duration: e.target.value })}
                  placeholder="যেমন: ৩ মাস (৩৬টি লাইভ ক্লাস)"
                  className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-[#E3F2FD]/10 focus:outline-hidden focus:border-[#2196F3]"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">প্রশিক্ষক / উস্তাদ পরিষদ</label>
                <input
                  type="text"
                  value={newCourse.instructor}
                  onChange={(e) => setNewCourse({ ...newCourse, instructor: e.target.value })}
                  placeholder="যেমন: অভিজ্ঞ আন্তর্জাতিক ক্বারী টিম"
                  className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-[#E3F2FD]/10 focus:outline-hidden focus:border-[#2196F3]"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">ক্লাস প্ল্যাটফর্ম ও মাধ্যম</label>
                <input
                  type="text"
                  value={newCourse.classPlatform}
                  onChange={(e) => setNewCourse({ ...newCourse, classPlatform: e.target.value })}
                  placeholder="যেমন: গুগল মিট / জুম লাইভ (১-অন-১)"
                  className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-[#E3F2FD]/10 focus:outline-hidden focus:border-[#2196F3]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-700 font-bold mb-1">সংক্ষিপ্ত বিবরণ</label>
                <input
                  type="text"
                  value={newCourse.shortDesc}
                  onChange={(e) => setNewCourse({ ...newCourse, shortDesc: e.target.value })}
                  placeholder="কোর্সের মূল উদ্দেশ্য ও সারসংক্ষেপ সংক্ষেপে লিখুন..."
                  className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-[#E3F2FD]/10 focus:outline-hidden focus:border-[#2196F3]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-700 font-bold mb-1">
                  সিলেবাসের পাঠ্যসূচি (প্রতি লাইনে একটি করে বিষয় লিখুন)
                </label>
                <textarea
                  rows={4}
                  value={newCourse.syllabusText}
                  onChange={(e) => setNewCourse({ ...newCourse, syllabusText: e.target.value })}
                  placeholder="১. হরফের মাখরাজ ও সিফাত&#10;২. হরকত ও তানভীন&#10;৩. নূন সাকিন ও তানভীনের ৪টি বিধান..."
                  className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-[#E3F2FD]/10 focus:outline-hidden focus:border-[#2196F3]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-700 font-bold mb-1">থাম্বনেইল ইমেজ URL</label>
                <input
                  type="text"
                  value={newCourse.image}
                  onChange={(e) => setNewCourse({ ...newCourse, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-[#E3F2FD]/10 focus:outline-hidden focus:border-[#2196F3]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveTab("courses")}
                className="btn-outline py-2 px-4 text-xs"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="btn-primary py-2 px-6 text-xs flex items-center gap-1.5 shadow-xs"
              >
                <Check className="w-4 h-4" />
                <span>কোর্স সংরক্ষণ করুন</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= TAB 3: ব্যাচ ও রুটিন ব্যবস্থাপনা ================= */}
      {activeTab === "batches" && (
        <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#0D47A1] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#2196F3]" />
                <span>সক্রিয় ব্যাচ ও লাইভ ক্লাসরুম শিডিউল</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                ১-অন-১ লাইভ সেশন, স্বতন্ত্র মহিলা ব্যাচ এবং শিশু হিফজ ব্যাচের রুটিন ও গুগল মিট লিংক
              </p>
            </div>

            <button
              onClick={() => setNewBatchModalOpen(true)}
              className="btn-primary py-2 px-3 text-xs flex items-center gap-1.5 shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>নতুন ব্যাচ তৈরি করুন</span>
            </button>
          </div>

          <div className="overflow-x-auto border border-[#90CAF9]/40 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold border-b border-[#90CAF9]/40">
                <tr>
                  <th className="p-3">ব্যাচের নাম ও ধরন</th>
                  <th className="p-3">কোর্স</th>
                  <th className="p-3">নির্ধারিত শিক্ষক</th>
                  <th className="p-3">সময়সূচি</th>
                  <th className="p-3">লাইভ ক্লাসরুম লিংক</th>
                  <th className="p-3 text-right">পদক্ষেপ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#90CAF9]/20">
                {batches.map((batch) => (
                  <tr key={batch.id} className="hover:bg-[#F8FAFD] transition">
                    <td className="p-3">
                      <p className="font-bold text-[#0D47A1]">{batch.name}</p>
                      <span
                        className={`inline-block text-[10px] font-bold px-2 py-0.2 rounded-full mt-0.5 ${
                          batch.type === "female"
                            ? "bg-pink-100 text-pink-800"
                            : batch.type === "kids"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-[#E3F2FD] text-[#0D47A1]"
                        }`}
                      >
                        {batch.type === "female"
                          ? "স্বতন্ত্র মহিলা ব্যাচ"
                          : batch.type === "kids"
                          ? "শিশু হিফজ ব্যাচ"
                          : "১-অন-১ কেয়ার"}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600 max-w-xs truncate">
                      {batch.courseTitle}
                    </td>
                    <td className="p-3 font-semibold text-slate-700">{batch.instructor}</td>
                    <td className="p-3 text-slate-600 text-[11px]">{batch.schedule}</td>
                    <td className="p-3">
                      {batch.meetingLink ? (
                        <a
                          href={batch.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2196F3] hover:underline"
                        >
                          <Video className="w-3.5 h-3.5 text-emerald-600" />
                          <span>ক্লাসে প্রবেশ করুন</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      ) : (
                        <span className="text-[10px] text-slate-400">লিংক নেই</span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleDeleteBatch(batch.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="ব্যাচ মুছুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: Course Syllabus Viewer */}
      {selectedCourseForModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-[#90CAF9]/60 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-[#0D47A1] bg-[#E3F2FD] px-2.5 py-0.5 rounded-full border border-[#90CAF9]/40">
                  {selectedCourseForModal.department}
                </span>
                <h3 className="font-bold text-base text-[#0D47A1] mt-1">
                  {selectedCourseForModal.titleBn}
                </h3>
              </div>
              <button
                onClick={() => setSelectedCourseForModal(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <p className="text-[11px] font-bold text-slate-500 mb-1">কোর্সের পূর্ণাঙ্গ সিলেবাস:</p>
                <ul className="space-y-1.5 bg-[#F8FAFD] p-3 rounded-xl border border-slate-100">
                  {(selectedCourseForModal.syllabus || []).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-slate-700">
                      <span className="w-4 h-4 rounded-full bg-[#E3F2FD] text-[#0D47A1] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-[11px] font-bold text-slate-500 mb-1">কোর্সের সুবিধাসমূহ:</p>
                <ul className="space-y-1 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
                  {(selectedCourseForModal.features || []).map((feat, idx) => (
                    <li key={idx} className="flex items-center gap-1.5 text-emerald-900 text-[11px]">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedCourseForModal(null)}
                className="btn-primary py-1.5 px-4 text-xs"
              >
                ঠিক আছে
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Create New Batch */}
      {newBatchModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-[#90CAF9]/60 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-bold text-sm text-[#0D47A1]">নতুন ব্যাচ যুক্ত করুন</h3>
              <button
                onClick={() => setNewBatchModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">কোর্স নির্বাচন করুন</label>
                <select
                  value={newBatch.courseTitle}
                  onChange={(e) => setNewBatch({ ...newBatch, courseTitle: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-xl"
                >
                  {courses.map((c) => (
                    <option key={c.id || c.slug} value={c.titleBn}>
                      {c.titleBn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">ব্যাচের নাম *</label>
                <input
                  type="text"
                  required
                  value={newBatch.name}
                  onChange={(e) => setNewBatch({ ...newBatch, name: e.target.value })}
                  placeholder="যেমন: ১-অন-১ লাইভ মাশক ব্যাচ (B2)"
                  className="w-full p-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">ব্যাচের ধরন</label>
                  <select
                    value={newBatch.type}
                    onChange={(e) => setNewBatch({ ...newBatch, type: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-xl"
                  >
                    <option value="one-on-one">১-অন-১ মাশক সেশন</option>
                    <option value="female">স্বতন্ত্র মহিলা ব্যাচ</option>
                    <option value="kids">শিশু হিফজ ব্যাচ</option>
                    <option value="group">সাধারণ গ্রুপ ব্যাচ</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">নির্ধারিত শিক্ষক</label>
                  <input
                    type="text"
                    value={newBatch.instructor}
                    onChange={(e) => setNewBatch({ ...newBatch, instructor: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">সময়সূচি</label>
                <input
                  type="text"
                  value={newBatch.schedule}
                  onChange={(e) => setNewBatch({ ...newBatch, schedule: e.target.value })}
                  placeholder="যেমন: শনি, সোম, বুধ (রাত ০৯:০০ PM)"
                  className="w-full p-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">গুগল মিট / জুম লিংক</label>
                <input
                  type="text"
                  value={newBatch.meetingLink}
                  onChange={(e) => setNewBatch({ ...newBatch, meetingLink: e.target.value })}
                  placeholder="https://meet.google.com/..."
                  className="w-full p-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewBatchModalOpen(false)}
                  className="btn-outline py-1.5 px-3 text-xs"
                >
                  বাতিল
                </button>
                <button type="submit" className="btn-primary py-1.5 px-4 text-xs">
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CourseManagementPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-slate-500 font-bornomala">
          <RefreshCw className="w-6 h-6 text-[#2196F3] animate-spin mx-auto mb-2" />
          <span>কোর্স ব্যবস্থাপনা হাব লোড হচ্ছে...</span>
        </div>
      }
    >
      <CourseManagementContent />
    </Suspense>
  );
}
