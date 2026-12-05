"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Image as ImageIcon,
  ListChecks,
  Loader2,
  X,
  UploadCloud,
  Pencil,
  Users,
  Check,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { createCourseAction, updateCourseAction } from "@/app/actions/courseActions";

export const COURSE_MODE_OPTIONS = [
  {
    value: "১-টু-১ প্রাইভেট ক্লাস",
    labelBn: "১-টু-১ প্রাইভেট ক্লাস",
    labelEn: "1-to-1 Private",
  },
  {
    value: "গ্রুপ ব্যাচ",
    labelBn: "গ্রুপ ব্যাচ",
    labelEn: "Group Batch",
  },
  {
    value: "মহিলাদের জন্য বিশেষ ব্যাচ",
    labelBn: "মহিলাদের জন্য বিশেষ ব্যাচ",
    labelEn: "Women's Special Batch",
  },
  {
    value: "শিশু-কিশোর ব্যাচ",
    labelBn: "শিশু-কিশোর ব্যাচ",
    labelEn: "Kids & Teens Batch",
  },
];

const DEFAULT_SYLLABUS_TEXT = [
  "আরবি ২৯টি হরফের সঠিক মাখরাজ ও সিফাত পরিচিতি",
  "হরকত ও তানভীনের সহীহ উচ্চারণ অনুশীলন",
  "জযম, তাশদীদ, মাদ ও গুন্নাহর ব্যবহারিক মাশক",
  "দৈনন্দিন মাসনুন দোয়া ও সহীহ কুরআন তিলাওয়াত",
].join("\n");

const DEFAULT_FEATURES_TEXT = [
  "৪৫ মিনিটের সরাসরি ইন্টারঅ্যাক্টিভ লাইভ ক্লাস",
  "ডিজিটাল কালার-কোডেড শিট ও পিডিএফ সহায়িকা",
  "নারী ও পুরুষ শিক্ষার্থীদের জন্য সম্পূর্ণ স্বতন্ত্র ব্যাচ",
  "কোর্স সমাপনী মূল্যায়ন ও আন্তর্জাতিক ভেরিফাইড সার্টিফিকেট",
].join("\n");

const DEFAULT_THUMBNAIL =
  "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=600&auto=format&fit=crop";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];

export default function CourseCreationForm({
  role = "teacher",
  defaultInstructor = "",
  mode = "create",
  initialCourse = null,
  onSuccess,
  onCancel,
  compact = false,
}) {
  const router = useRouter();
  const formRef = useRef(null);
  const fileInputRef = useRef(null);
  const [isPending, startTransition] = useTransition();

  const isEditMode = mode === "edit" && Boolean(initialCourse?._id);
  const normalizedRole = String(role || "teacher").toLowerCase();
  const isAdmin = normalizedRole === "admin" || normalizedRole === "super_admin";

  // Minimal transient state strictly for direct thumbnail upload
  const [imageUrl, setImageUrl] = useState(
    initialCourse?.image || DEFAULT_THUMBNAIL
  );
  const [uploadingImage, setUploadingImage] = useState(false);

  const initialModes =
    Array.isArray(initialCourse?.courseModes) && initialCourse.courseModes.length > 0
      ? initialCourse.courseModes
      : ["১-টু-১ প্রাইভেট ক্লাস"];

  const initialSyllabusText =
    Array.isArray(initialCourse?.syllabus) && initialCourse.syllabus.length > 0
      ? initialCourse.syllabus.join("\n")
      : DEFAULT_SYLLABUS_TEXT;

  const initialFeaturesText =
    Array.isArray(initialCourse?.features) && initialCourse.features.length > 0
      ? initialCourse.features.join("\n")
      : DEFAULT_FEATURES_TEXT;

  const initialHourlyRate =
    initialCourse?.hourlyRate || initialCourse?.hourlyFee || "$7 / ঘণ্টা";

  const handleImageFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("শুধুমাত্র JPG, PNG, WEBP অথবা GIF ফরম্যাটের ছবি আপলোড করা যাবে।");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      toast.error("থাম্বনেইল ছবির আকার সর্বোচ্চ ৫ মেগাবাইটের মধ্যে হতে হবে।");
      event.target.value = "";
      return;
    }

    setUploadingImage(true);
    try {
      const fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => reject(new Error("ছবি পড়তে সমস্যা হয়েছে।"));
        reader.readAsDataURL(file);
      });

      const res = await fetch(buildApiUrl("/api/courses/upload-thumbnail"), {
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
        setImageUrl(data.url);
        toast.success("কোর্সের থাম্বনেইল সফলভাবে আপলোড হয়েছে!");
      } else {
        toast.error(data.message || "ছবি আপলোড করতে সমস্যা হয়েছে।");
      }
    } catch {
      toast.error("সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। পুনরায় চেষ্টা করুন।");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (uploadingImage) {
      toast.info("ছবি আপলোড সম্পন্ন হওয়া পর্যন্ত অনুগ্রহ করে অপেক্ষা করুন।");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const titleBn = String(formData.get("titleBn") || "").trim();
    if (!titleBn) {
      toast.error("অনুগ্রহ করে কোর্সের বাংলা শিরোনাম প্রদান করুন।");
      return;
    }

    const selectedModes = formData
      .getAll("courseModes")
      .map((m) => String(m).trim())
      .filter(Boolean);

    if (selectedModes.length === 0) {
      toast.error("অনুগ্রহ করে কমপক্ষে একটি ক্লাসের ধরন (Course Mode) নির্বাচন করুন।");
      return;
    }

    const hourlyRate = String(formData.get("hourlyRate") || "$7 / ঘণ্টা").trim();

    const payload = {
      titleBn,
      titleEn: String(formData.get("titleEn") || "").trim(),
      department: String(formData.get("department") || "কুরআন শিক্ষা বিভাগ").trim(),
      level: String(formData.get("level") || "Beginner").trim(),
      badge: String(formData.get("badge") || "").trim(),
      hourlyRate,
      fee: hourlyRate,
      duration: String(formData.get("duration") || "৩ মাস (৩৬টি ক্লাস)").trim(),
      classDuration: String(formData.get("classDuration") || "৪৫ মিনিট").trim(),
      lessons: String(formData.get("lessons") || "৩৬টি লাইভ ক্লাস").trim(),
      schedule: String(formData.get("schedule") || "সপ্তাহে ৪ দিন (সুবিধাজনক সময়)").trim(),
      classPlatform: String(formData.get("classPlatform") || "গুগল মিট / জুম লাইভ").trim(),
      batchSize: selectedModes.join(" • "),
      courseModes: selectedModes,
      customModeNote: String(formData.get("customModeNote") || "").trim(),
      seats: Number(formData.get("seats") || 15),
      instructor: String(formData.get("instructor") || defaultInstructor || "").trim(),
      instructorBio: String(formData.get("instructorBio") || "").trim(),
      specialProvision: String(formData.get("specialProvision") || "").trim(),
      shortDesc: String(formData.get("shortDesc") || "").trim(),
      fullDesc: String(formData.get("fullDesc") || "").trim(),
      syllabusText: String(formData.get("syllabusText") || "").trim(),
      featuresText: String(formData.get("featuresText") || "").trim(),
      requirements: String(formData.get("requirements") || "").trim(),
      image: imageUrl || DEFAULT_THUMBNAIL,
      slug: initialCourse?.slug || undefined,
    };

    startTransition(async () => {
      const res = isEditMode
        ? await updateCourseAction(initialCourse._id, payload)
        : await createCourseAction(payload);

      if (res?.success) {
        toast.success(
          res.message ||
            (isEditMode
              ? "কোর্সের তথ্য সফলভাবে হালনাগাদ হয়েছে!"
              : isAdmin
              ? "নতুন কোর্স সফলভাবে তৈরি ও প্রকাশিত হয়েছে!"
              : "কোর্সটি অনুমোদনের জন্য সফলভাবে জমা দেওয়া হয়েছে!")
        );
        if (!isEditMode) {
          formRef.current?.reset();
          setImageUrl(DEFAULT_THUMBNAIL);
        }
        router.refresh();
        if (typeof onSuccess === "function") {
          onSuccess(res.course);
        }
      } else {
        toast.error(res?.message || "কোর্স সংরক্ষণ করতে সমস্যা হয়েছে।");
      }
    });
  };

  return (
    <div
      className={`rounded-3xl bg-white border border-[#90CAF9]/80 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] overflow-hidden font-bornomala ${
        compact ? "" : "max-w-5xl mx-auto"
      }`}
    >
      {/* Top Role & Mode-Aware Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 sm:px-8 sm:py-6 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
        />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-3.5 py-1 text-[11px] font-bold text-[#E3F2FD]">
              {isEditMode ? (
                <>
                  <Pencil className="w-3.5 h-3.5 text-[#90CAF9]" />
                  <span>কোর্স সম্পাদনা মোড (Edit Course)</span>
                </>
              ) : isAdmin ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-[#90CAF9]" />
                  <span>অ্যাডমিন ডাইরেক্ট পাবলিশিং ফর্ম</span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5 text-[#90CAF9]" />
                  <span>শিক্ষক কোর্স প্রস্তাবনা ফর্ম</span>
                </>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              {isEditMode
                ? `কোর্স সম্পাদনা করুন: ${initialCourse.titleBn}`
                : isAdmin
                ? "নতুন কোর্স তৈরি ও সরাসরি প্রকাশ করুন"
                : "নতুন কোর্স তৈরি করুন ও অনুমোদনের জন্য পাঠান"}
            </h2>
            <p className="text-xs text-[#E3F2FD]/85 leading-relaxed max-w-2xl">
              {isEditMode
                ? "কোর্সের যেকোনো তথ্য, ব্যাচের ধরন, ঘণ্টাপ্রতি ফি বা থাম্বনেইল ছবি পরিবর্তন করে সংরক্ষণ করুন। পরিবর্তনটি তাৎক্ষণিকভাবে ডেটাবেজে হালনাগাদ হবে।"
                : isAdmin
                ? "অ্যাডমিন হিসেবে সংরক্ষিত প্রতিটি কোর্স তাৎক্ষণিকভাবে মূল courses কালেকশনে অনুমোদিত ও প্রকাশিত হবে এবং হোমপেজ ও পাবলিক কোর্স পেজে দৃশ্যমান হবে।"
                : "শিক্ষক হিসেবে জমা দেওয়া কোর্সটি 'অপেক্ষমাণ (Pending)' অবস্থায় সংরক্ষিত হবে। অ্যাডমিন পর্যালোচনা ও অনুমোদনের পর এটি পাবলিক কোর্স পেজ ও হোমপেজে প্রকাশিত হবে।"}
            </p>
          </div>

          {typeof onCancel === "function" && (
            <button
              type="button"
              onClick={onCancel}
              className="self-start sm:self-center inline-flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 p-2 text-white transition cursor-pointer"
              title="বন্ধ করুন"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Unified Form Body */}
      <form
        key={initialCourse?._id || "new-course"}
        ref={formRef}
        onSubmit={handleSubmit}
        className="p-6 sm:p-8 space-y-6"
      >
        {/* Section 01: Core Identity & Hourly Pricing */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#90CAF9]/50">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D47A1] text-[11px] font-extrabold text-white">
              ০১
            </span>
            <h3 className="text-sm font-extrabold text-[#0D47A1] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#2196F3]" />
              <span>কোর্সের মূল পরিচিতি ও ঘণ্টাপ্রতি ফি</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1]">
                কোর্সের শিরোনাম (বাংলা) <span className="text-rose-600">*</span>
              </label>
              <input
                name="titleBn"
                type="text"
                required
                defaultValue={initialCourse?.titleBn || ""}
                placeholder="যেমন: সহীহ তাজবীদুল কুরআন ও মাখরাজ কোর্স"
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1]">
                কোর্সের শিরোনাম (ইংরেজি — URL স্লাগের জন্য সহায়ক)
              </label>
              <input
                name="titleEn"
                type="text"
                defaultValue={initialCourse?.titleEn || ""}
                placeholder="e.g. Quran Recitation & Tajweed Mastery"
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1]">বিভাগ (Department / বিভাগ)</label>
              <select
                name="department"
                defaultValue={initialCourse?.department || "কুরআন শিক্ষা বিভাগ"}
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              >
                {initialCourse?.department &&
                  !(siteConfig.courseDepartments || []).some(
                    (d) => d.value === initialCourse.department
                  ) && (
                    <option value={initialCourse.department}>
                      {initialCourse.department}
                    </option>
                  )}
                {(siteConfig.courseDepartments || []).map((dept) => (
                  <option key={dept.value} value={dept.value}>
                    {dept.labelBn} ({dept.labelEn})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1]">কোর্সের স্তর (Level)</label>
              <select
                name="level"
                defaultValue={initialCourse?.level || "Beginner"}
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              >
                <option value="Beginner">Beginner (প্রাথমিক স্তর)</option>
                <option value="Intermediate">Intermediate (মধ্যম স্তর)</option>
                <option value="Advanced">Advanced (উচ্চতর স্তর)</option>
                <option value="Personalized">Personalized (ব্যক্তিগত অগ্রগতি)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1]">ব্যাজ লেবেল</label>
              <input
                name="badge"
                type="text"
                defaultValue={initialCourse?.badge || "অনলাইন লাইভ • নমনীয় ব্যাচ"}
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1]">
                ঘণ্টাপ্রতি ফি (Per Hour Rate) <span className="text-rose-600">*</span>
              </label>
              <input
                name="hourlyRate"
                type="text"
                required
                defaultValue={initialHourlyRate}
                placeholder="যেমন: $7 / ঘণ্টা অথবা ৳৫০০ / ঘণ্টা"
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-[#0D47A1] placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
              <p className="text-[11px] text-slate-500">
                মাসিক মোট ফি নয় — শুধুমাত্র প্রতি ঘণ্টার ফি লিখুন (যেমন: $7 / ঘণ্টা)।
              </p>
            </div>
          </div>
        </div>

        {/* Section 02: Selectable Course Mode / Audience Options */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#90CAF9]/50">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D47A1] text-[11px] font-extrabold text-white">
              ০২
            </span>
            <h3 className="text-sm font-extrabold text-[#0D47A1] flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#2196F3]" />
              <span>ক্লাসের ধরন ও ব্যাচ অপশন (একাধিক নির্বাচন করা যাবে)</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {COURSE_MODE_OPTIONS.map((opt) => {
              const checkedByDefault = initialModes.includes(opt.value);
              return (
                <label
                  key={opt.value}
                  className="relative cursor-pointer block"
                >
                  <input
                    type="checkbox"
                    name="courseModes"
                    value={opt.value}
                    defaultChecked={checkedByDefault}
                    className="peer sr-only"
                  />
                  <div className="rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/50 px-4 py-3 flex items-center justify-between gap-3 transition-all duration-200 hover:border-[#2196F3] peer-checked:bg-[#0D47A1] peer-checked:border-[#0D47A1] peer-checked:text-white peer-checked:shadow-md peer-checked:shadow-[#0D47A1]/15">
                    <div>
                      <p className="text-xs sm:text-sm font-extrabold leading-snug">
                        {opt.labelBn}
                      </p>
                      <p className="text-[11px] opacity-75 font-ubuntu-sans">
                        {opt.labelEn}
                      </p>
                    </div>
                    <span className="h-6 w-6 shrink-0 rounded-full border border-[#90CAF9] bg-white/90 text-[#0D47A1] flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="text-xs space-y-1.5">
            <label className="block font-bold text-[#0D47A1]">
              অতিরিক্ত ব্যাচ নোট / কাস্টম ট্যাগ (ঐচ্ছিক)
            </label>
            <input
              name="customModeNote"
              type="text"
              defaultValue={initialCourse?.customModeNote || ""}
              placeholder="যেমন: প্রবাসী শিক্ষার্থীদের জন্য উইকেন্ড স্পেশাল স্লট"
              className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
            />
          </div>
        </div>

        {/* Section 03: Direct Thumbnail Upload & Schedule/Delivery */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#90CAF9]/50">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D47A1] text-[11px] font-extrabold text-white">
              ০৩
            </span>
            <h3 className="text-sm font-extrabold text-[#0D47A1] flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#2196F3]" />
              <span>থাম্বনেইল ছবি আপলোড, সময়সূচি ও পাঠদান পদ্ধতি</span>
            </h3>
          </div>

          {/* Direct Image File Upload Dropzone */}
          <div className="rounded-3xl bg-[#F4F9FF] border border-[#90CAF9]/80 p-4 sm:p-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Live Thumbnail Preview */}
              <div className="md:col-span-5 relative h-40 sm:h-44 rounded-2xl overflow-hidden border border-[#90CAF9]/70 bg-white shadow-xs">
                <img
                  src={imageUrl || DEFAULT_THUMBNAIL}
                  alt="কোর্স থাম্বনেইল প্রিভিউ"
                  className="w-full h-full object-cover"
                />
                {uploadingImage && (
                  <div className="absolute inset-0 bg-[#072B66]/70 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-white">
                    <Loader2 className="w-6 h-6 animate-spin text-[#90CAF9]" />
                    <span className="text-xs font-bold">Cloudinary-তে আপলোড হচ্ছে...</span>
                  </div>
                )}
              </div>

              {/* Upload Controls */}
              <div className="md:col-span-7 space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#0D47A1]">
                  <ImageIcon className="w-4 h-4 text-[#2196F3]" />
                  <span>কোর্সের থাম্বনেইল ছবি (সরাসরি আপলোড)</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  ডিভাইস থেকে সরাসরি ছবি নির্বাচন করুন (JPG, PNG, WEBP, GIF — সর্বোচ্চ ৫ মেগাবাইট)।
                  ছবিটি স্বয়ংক্রিয়ভাবে Cloudinary-তে সংরক্ষিত হবে।
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageFileSelect}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={uploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition cursor-pointer disabled:opacity-60"
                  >
                    {uploadingImage ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>আপলোড হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <UploadCloud className="w-4 h-4" />
                        <span>
                          {isEditMode ? "থাম্বনেইল ছবি পরিবর্তন করুন" : "ছবি নির্বাচন ও আপলোড করুন"}
                        </span>
                      </>
                    )}
                  </button>

                  {imageUrl !== DEFAULT_THUMBNAIL && (
                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={() => setImageUrl(DEFAULT_THUMBNAIL)}
                      className="rounded-xl border border-[#90CAF9] bg-white hover:bg-[#E3F2FD] px-3.5 py-2.5 text-xs font-bold text-[#0D47A1] transition cursor-pointer"
                    >
                      ডিফল্ট ছবি ব্যবহার করুন
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1]">কোর্সের মেয়াদ</label>
              <input
                name="duration"
                type="text"
                defaultValue={initialCourse?.duration || "৩ মাস (৩৬টি ক্লাস)"}
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1]">প্রতি ক্লাসের সময়কাল</label>
              <input
                name="classDuration"
                type="text"
                defaultValue={initialCourse?.classDuration || "৪৫ মিনিট"}
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1]">আসন সংখ্যা</label>
              <input
                name="seats"
                type="number"
                min={1}
                defaultValue={initialCourse?.seats || 15}
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1]">সাপ্তাহিক সময়সূচি</label>
              <input
                name="schedule"
                type="text"
                defaultValue={initialCourse?.schedule || "সপ্তাহে ৪ দিন (সুবিধাজনক সময়)"}
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1]">ক্লাস প্ল্যাটফর্ম</label>
              <input
                name="classPlatform"
                type="text"
                defaultValue={initialCourse?.classPlatform || "গুগল মিট / জুম লাইভ"}
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1]">প্রশিক্ষক / উস্তাদ</label>
              <input
                name="instructor"
                type="text"
                defaultValue={
                  initialCourse?.instructor ||
                  defaultInstructor ||
                  "অভিজ্ঞ আন্তর্জাতিক ক্বারী টিম"
                }
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>
          </div>

          <div className="text-xs space-y-1.5">
            <label className="block font-bold text-[#0D47A1]">বিশেষ সুবিধা (ঐচ্ছিক)</label>
            <input
              name="specialProvision"
              type="text"
              defaultValue={
                initialCourse?.specialProvision ??
                "নারী ও শিশুদের জন্য সম্পূর্ণ পৃথক ব্যাচ ও ব্যক্তিগত তত্ত্বাবধান"
              }
              className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
            />
          </div>
        </div>

        {/* Section 04: Descriptions & Syllabus */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#90CAF9]/50">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D47A1] text-[11px] font-extrabold text-white">
              ০৪
            </span>
            <h3 className="text-sm font-extrabold text-[#0D47A1] flex items-center gap-1.5">
              <ListChecks className="w-4 h-4 text-[#2196F3]" />
              <span>বিবরণ, সিলেবাস ও কোর্স বৈশিষ্ট্য</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5 md:col-span-2">
              <label className="block font-bold text-[#0D47A1]">
                সংক্ষিপ্ত বিবরণ (কার্ডে প্রদর্শিত) <span className="text-rose-600">*</span>
              </label>
              <input
                name="shortDesc"
                type="text"
                required
                defaultValue={initialCourse?.shortDesc || ""}
                placeholder="কোর্সের মূল লক্ষ্য ও উপযোগিতা এক-দুই বাক্যে লিখুন..."
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="block font-bold text-[#0D47A1]">
                বিস্তারিত বিবরণ (কোর্স ডিটেইলস পেজে প্রদর্শিত)
              </label>
              <textarea
                name="fullDesc"
                rows={3}
                defaultValue={initialCourse?.fullDesc || ""}
                placeholder="কোর্সটির পাঠদান পদ্ধতি, অর্জিত দক্ষতা ও মূল্যায়ন প্রক্রিয়া বিস্তারিত লিখুন..."
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1]">
                পাঠ্যসূচি / সিলেবাস (প্রতি লাইনে একটি বিষয়)
              </label>
              <textarea
                name="syllabusText"
                rows={4}
                defaultValue={initialSyllabusText}
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#0D47A1]">
                বিশেষ বৈশিষ্ট্যসমূহ (প্রতি লাইনে একটি বৈশিষ্ট্য)
              </label>
              <textarea
                name="featuresText"
                rows={4}
                defaultValue={initialFeaturesText}
                className="w-full rounded-2xl border border-[#90CAF9]/80 bg-[#F4F9FF]/60 focus:bg-white px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20 transition"
              />
            </div>
          </div>
        </div>

        {/* Role Submission Status Notice + Action Dock */}
        <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-2.5 text-xs text-[#0D47A1]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0D47A1] text-white">
              {isEditMode ? (
                <Pencil className="w-4 h-4" />
              ) : isAdmin ? (
                <Sparkles className="w-4 h-4" />
              ) : (
                <UserCheck className="w-4 h-4" />
              )}
            </div>
            <div>
              <p className="font-extrabold">
                {isEditMode
                  ? "কোর্স আপডেট সংরক্ষণ (Update MongoDB Record)"
                  : isAdmin
                  ? "সরাসরি প্রকাশনা (Status: Approved & Published)"
                  : "অ্যাডমিন রিভিউ কিউ (Status: Pending Approval)"}
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                {isEditMode
                  ? "হালনাগাদকৃত তথ্য সাথে সাথেই সংশ্লিষ্ট পেজগুলোতে প্রতিফলিত হবে।"
                  : isAdmin
                  ? "সংরক্ষণের সাথে সাথেই কোর্সটি হোমপেজ ও পাবলিক কোর্স তালিকায় যুক্ত হবে।"
                  : "জমা দেওয়ার পর আপনার কোর্স তালিকায় 'অপেক্ষমাণ' ব্যাজসহ দেখা যাবে এবং অ্যাডমিন প্যানেলে অনুমোদনের জন্য পৌঁছাবে।"}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 shrink-0">
            {typeof onCancel === "function" && (
              <button
                type="button"
                onClick={onCancel}
                disabled={isPending || uploadingImage}
                className="rounded-xl border border-[#90CAF9] bg-white px-4 py-2.5 text-xs font-bold text-[#0D47A1] hover:bg-[#E3F2FD] transition cursor-pointer"
              >
                বাতিল
              </button>
            )}
            <button
              type="submit"
              disabled={isPending || uploadingImage}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#0D47A1]/20 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>সংরক্ষণ হচ্ছে...</span>
                </>
              ) : isEditMode ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>পরিবর্তন সংরক্ষণ করুন</span>
                </>
              ) : isAdmin ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>কোর্স তৈরি ও প্রকাশ করুন</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>অনুমোদনের জন্য জমা দিন</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
