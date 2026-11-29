"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useReactToPrint } from "react-to-print";
import {
  Award,
  Printer,
  UserCheck,
  RefreshCw,
  RotateCcw,
  Sparkles,
  FileText,
  RectangleHorizontal,
  RectangleVertical,
  Search,
  CheckCircle2,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { getCurrentUser } from "@/lib/store";
import CertificateTemplate from "@/components/dashboard/CertificateTemplate";

const GRADE_PRESETS = [
  "মুমতায (A+ / Distinction)",
  "জাইয়্যিদ জিদ্দান (A / Very Good)",
  "জাইয়্যিদ (B+ / Good)",
  "মাকবুল (Pass)",
  "Completed with Excellence",
];

function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function AdminCertificatesPage() {
  const certificateRef = useRef(null);
  const seqRef = useRef(101);

  const defaultToday = useMemo(() => getTodayIsoDate(), []);

  const [orientation, setOrientation] = useState("landscape"); // "landscape" | "portrait"
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudentKey, setSelectedStudentKey] = useState("");

  const [formData, setFormData] = useState(() => ({
    studentName: "",
    fatherName: "",
    motherName: "",
    studentId: "0401",
    courseName: `${siteConfig.courses[0]?.titleEn} (${siteConfig.courses[0]?.titleBn})`,
    completionDate: defaultToday,
    grade: GRADE_PRESETS[0],
    certificateId: `QK-${new Date().getFullYear()}-0401`,
    issueDate: defaultToday,
    certificateHeading: "CERTIFICATE OF COMPLETION",
    citationText:
      "for successfully completing all academic requirements, regular attendance, and final evaluation examinations in the program of",
    signatoryName: siteConfig.identity.leadership.chairman.nameEn,
    signatoryRole: `${siteConfig.identity.leadership.chairman.roleEn} / Principal`,
    coordinatorName: "Academic Controller",
  }));

  useEffect(() => {
    let active = true;
    async function loadStudentRecords() {
      try {
        const user = getCurrentUser();
        const headers = {
          "x-user-id": user?.id || user?._id || "",
          "x-user-role": user?.role || "admin",
          "x-user-email": user?.email || "",
        };

        const [enrRes, usersRes] = await Promise.all([
          fetch("/api/course-enrollments", { headers, cache: "no-store" }).catch(() => null),
          fetch("/api/users/users?role=student", { headers, cache: "no-store" }).catch(() => null),
        ]);

        const enrData = enrRes ? await enrRes.json().catch(() => ({})) : {};
        const usersData = usersRes ? await usersRes.json().catch(() => []) : [];

        const merged = [];
        const seenKeys = new Set();

        if (enrData?.success && Array.isArray(enrData.enrollments)) {
          enrData.enrollments.forEach((enr, idx) => {
            const key = `enr-${enr._id || idx}`;
            if (!seenKeys.has(key)) {
              seenKeys.add(key);
              merged.push({
                key,
                source: "enrollment",
                name: enr.userName || "",
                fatherName: enr.fatherName || "",
                motherName: enr.motherName || "",
                studentId: enr.studentId || "",
                email: enr.userEmail || "",
                courseName: enr.courseTitle || "",
                status: enr.status || "pending",
              });
            }
          });
        }

        if (Array.isArray(usersData)) {
          usersData.forEach((u, idx) => {
            const emailLower = (u.email || "").toLowerCase();
            const alreadyInEnrollments = merged.some(
              (m) => m.email && m.email.toLowerCase() === emailLower
            );
            if (!alreadyInEnrollments) {
              const key = `usr-${u._id || u.id || idx}`;
              merged.push({
                key,
                source: "user",
                name: u.name || "",
                fatherName: u.fatherName || "",
                motherName: u.motherName || "",
                studentId: u.studentId || "",
                email: u.email || "",
                courseName: "",
                status: u.status || "active",
              });
            }
          });
        }

        if (active) {
          setStudents(merged);
        }
      } catch {
        // Fallback smoothly to manual input
      } finally {
        if (active) setLoadingStudents(false);
      }
    }

    loadStudentRecords();
    return () => {
      active = false;
    };
  }, []);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        (s.name || "").toLowerCase().includes(q) ||
        (s.studentId || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q) ||
        (s.courseName || "").toLowerCase().includes(q)
    );
  }, [students, studentSearch]);

  const handleSelectStudent = (studentKey) => {
    setSelectedStudentKey(studentKey);
    const found = students.find((s) => s.key === studentKey);
    if (!found) return;

    const year = new Date().getFullYear();
    const idToken = (found.studentId || String(seqRef.current++)).replace(/[^A-Za-z0-9]/g, "");

    setFormData((prev) => ({
      ...prev,
      studentName: found.name || prev.studentName,
      fatherName: found.fatherName || "",
      motherName: found.motherName || "",
      studentId: found.studentId || prev.studentId,
      courseName: found.courseName || prev.courseName,
      certificateId: `QK-${year}-${idToken || "CERT"}`,
    }));

    toast.success(`${found.name}-এর তথ্য স্বয়ংক্রিয়ভাবে পূরণ করা হয়েছে!`);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerateCertId = () => {
    seqRef.current += 1;
    const year = new Date().getFullYear();
    const rollPart = (formData.studentId || "0401").replace(/[^A-Za-z0-9]/g, "");
    setFormData((prev) => ({
      ...prev,
      certificateId: `QK-${year}-${rollPart}-${seqRef.current}`,
    }));
  };

  const handleReset = () => {
    setSelectedStudentKey("");
    setFormData({
      studentName: "",
      fatherName: "",
      motherName: "",
      studentId: "0401",
      courseName: `${siteConfig.courses[0]?.titleEn} (${siteConfig.courses[0]?.titleBn})`,
      completionDate: defaultToday,
      grade: GRADE_PRESETS[0],
      certificateId: `QK-${new Date().getFullYear()}-0401`,
      issueDate: defaultToday,
      certificateHeading: "CERTIFICATE OF COMPLETION",
      citationText:
        "for successfully completing all academic requirements, regular attendance, and final evaluation examinations in the program of",
      signatoryName: siteConfig.identity.leadership.chairman.nameEn,
      signatoryRole: `${siteConfig.identity.leadership.chairman.roleEn} / Principal`,
      coordinatorName: "Academic Controller",
    });
  };

  const pageStyle = useMemo(() => {
    return `
      @page {
        size: A4 ${orientation};
        margin: 0mm !important;
      }
      @media print {
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          width: ${orientation === "landscape" ? "297mm" : "210mm"} !important;
          height: ${orientation === "landscape" ? "210mm" : "297mm"} !important;
          background: #FFFFFF !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .certificate-print-root {
          margin: 0 !important;
          transform: none !important;
          box-shadow: none !important;
          page-break-after: avoid !important;
          page-break-inside: avoid !important;
        }
      }
    `;
  }, [orientation]);

  const handlePrint = useReactToPrint({
    contentRef: certificateRef,
    documentTitle: `Certificate-${formData.certificateId || "QuranKanan"}`,
    pageStyle,
    onAfterPrint: () => {
      toast.success("সার্টিফিকেট প্রিন্ট / পিডিএফ ডায়ালগ সম্পন্ন হয়েছে।");
    },
  });

  const onTriggerPrint = () => {
    if (!formData.studentName.trim()) {
      toast.error("অনুগ্রহ করে শিক্ষার্থীর পূর্ণ নাম লিখুন।");
      return;
    }
    handlePrint();
  };

  const courseOptions = useMemo(() => {
    const list = siteConfig.courses.map((c) => `${c.titleEn} (${c.titleBn})`);
    siteConfig.programs.forEach((p) => list.push(p.titleBn));
    return list;
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/admin"
              className="text-xs font-bold text-[#2196F3] hover:underline"
            >
              অ্যাডমিন ড্যাশবোর্ড
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-xs font-bold text-[#0D47A1]">সার্টিফিকেট জেনারেটর</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#0D47A1] mt-1 flex items-center gap-2">
            <Award className="w-6 h-6 text-[#2196F3]" />
            <span>প্রাতিষ্ঠানিক সার্টিফিকেট জেনারেটর</span>
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            শিক্ষার্থীর তথ্য অটো-ফিল বা ম্যানুয়ালি যুক্ত করে A4 Landscape / Portrait ফরম্যাটে প্রিন্ট বা PDF সংরক্ষণ করুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-white p-1 rounded-xl border border-[#90CAF9]/70 shadow-2xs">
            <button
              type="button"
              onClick={() => setOrientation("landscape")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                orientation === "landscape"
                  ? "bg-[#0D47A1] text-white"
                  : "text-[#0D47A1] hover:bg-[#E3F2FD]"
              }`}
            >
              <RectangleHorizontal className="w-3.5 h-3.5" />
              <span>A4 Landscape</span>
            </button>
            <button
              type="button"
              onClick={() => setOrientation("portrait")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                orientation === "portrait"
                  ? "bg-[#0D47A1] text-white"
                  : "text-[#0D47A1] hover:bg-[#E3F2FD]"
              }`}
            >
              <RectangleVertical className="w-3.5 h-3.5" />
              <span>A4 Portrait</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onTriggerPrint}
            className="btn-primary py-2.5 px-5 text-xs shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>প্রিন্ট / PDF সংরক্ষণ</span>
          </button>
        </div>
      </div>

      {/* Main Split: Left Form + Right Live A4 Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Recipient Form & Student Auto-Fill */}
        <div className="xl:col-span-5 space-y-5 print:hidden">
          {/* Auto-Fill from Existing Student Records */}
          <div className="card-white space-y-3 p-5!">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#0D47A1] flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-[#2196F3]" />
                <span>শিক্ষার্থী রেকর্ড থেকে অটো-ফিল করুন</span>
              </h2>
              <span className="text-[11px] font-bold text-[#2196F3] bg-[#E3F2FD] px-2 py-0.5 rounded-full">
                {loadingStudents ? "লোড হচ্ছে..." : `${students.length} জন`}
              </span>
            </div>

            {students.length > 0 ? (
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="নাম, আইডি বা ইমেইল দিয়ে খুঁজুন..."
                    className="form-input pl-8 py-2"
                  />
                </div>
                <select
                  value={selectedStudentKey}
                  onChange={(e) => handleSelectStudent(e.target.value)}
                  className="form-select font-semibold text-[#0D47A1]"
                >
                  <option value="">-- শিক্ষার্থী নির্বাচন করুন (ঐচ্ছিক) --</option>
                  {filteredStudents.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.name}
                      {s.studentId ? ` (ID: ${s.studentId})` : ""}
                      {s.courseName ? ` — ${s.courseName}` : ""}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                {loadingStudents
                  ? "ডাটাবেস থেকে শিক্ষার্থীর তথ্য সংগ্রহ করা হচ্ছে..."
                  : "কোনো নিবন্ধিত শিক্ষার্থী রেকর্ড পাওয়া যায়নি। নিচের ফরমে সরাসরি তথ্য লিখুন।"}
              </p>
            )}
          </div>

          {/* Certificate Details Form */}
          <div className="card-white space-y-4 p-5!">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3">
              <h2 className="text-sm font-extrabold text-[#0D47A1] flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#2196F3]" />
                <span>সার্টিফিকেটের তথ্য পূরণ করুন</span>
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="text-[11px] font-bold text-slate-500 hover:text-[#0D47A1] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>রিসেট</span>
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="form-label">শিক্ষার্থীর পূর্ণ নাম *</label>
                <input
                  name="studentName"
                  type="text"
                  value={formData.studentName}
                  onChange={handleChange}
                  placeholder="যেমন: Muhammad Abdullah"
                  className="form-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label">পিতার নাম (Father&apos;s Name)</label>
                  <input
                    name="fatherName"
                    type="text"
                    value={formData.fatherName}
                    onChange={handleChange}
                    placeholder="পিতার নাম লিখুন"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label">মাতার নাম (Mother&apos;s Name)</label>
                  <input
                    name="motherName"
                    type="text"
                    value={formData.motherName}
                    onChange={handleChange}
                    placeholder="মাতার নাম লিখুন"
                    className="form-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label">রোল / শিক্ষার্থী আইডি (Roll / ID)</label>
                  <input
                    name="studentId"
                    type="text"
                    value={formData.studentId}
                    onChange={handleChange}
                    placeholder="যেমন: 0401"
                    className="form-input font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="form-label">সার্টিফিকেট আইডি (Certificate ID)</label>
                  <div className="flex gap-1.5">
                    <input
                      name="certificateId"
                      type="text"
                      value={formData.certificateId}
                      onChange={handleChange}
                      placeholder="QK-2026-0401"
                      className="form-input font-mono font-bold"
                    />
                    <button
                      type="button"
                      onClick={handleGenerateCertId}
                      title="নতুন সার্টিফিকেট আইডি তৈরি করুন"
                      className="px-2.5 rounded-lg border border-[#90CAF9] bg-[#E3F2FD] text-[#0D47A1] hover:bg-[#0D47A1] hover:text-white transition cursor-pointer shrink-0"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="form-label">কোর্স / শ্রেণি (Course / Class)</label>
                <input
                  name="courseName"
                  list="qk-course-presets"
                  type="text"
                  value={formData.courseName}
                  onChange={handleChange}
                  placeholder="কোর্স বা শ্রেণির নাম লিখুন বা তালিকা থেকে বেছে নিন"
                  className="form-input"
                />
                <datalist id="qk-course-presets">
                  {courseOptions.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="form-label">গ্রেড / অর্জন (Grade / Achievement)</label>
                <input
                  name="grade"
                  list="qk-grade-presets"
                  type="text"
                  value={formData.grade}
                  onChange={handleChange}
                  placeholder="যেমন: মুমতায (A+ / Distinction)"
                  className="form-input"
                />
                <datalist id="qk-grade-presets">
                  {GRADE_PRESETS.map((g) => (
                    <option key={g} value={g} />
                  ))}
                </datalist>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label">সমাপ্তির তারিখ (Completion Date)</label>
                  <input
                    name="completionDate"
                    type="date"
                    value={formData.completionDate}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label">ইস্যু তারিখ (Issue Date)</label>
                  <input
                    name="issueDate"
                    type="date"
                    value={formData.issueDate}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label">স্বাক্ষরকারী (Principal / Chairman)</label>
                  <input
                    name="signatoryName"
                    type="text"
                    value={formData.signatoryName}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label">পদবি (Designation)</label>
                  <input
                    name="signatoryRole"
                    type="text"
                    value={formData.signatoryRole}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>
              </div>

              <div>
                <label className="form-label">প্রশংসাপত্রের বিবরণ (Citation Line)</label>
                <textarea
                  name="citationText"
                  rows={2}
                  value={formData.citationText}
                  onChange={handleChange}
                  className="form-textarea"
                />
              </div>

              <button
                type="button"
                onClick={onTriggerPrint}
                className="btn-primary w-full py-3 text-xs sm:text-sm rounded-xl"
              >
                <Printer className="w-4 h-4" />
                <span>সার্টিফিকেট প্রিন্ট করুন / PDF সেভ করুন</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Live Scaled A4 Preview */}
        <div className="xl:col-span-7 space-y-3">
          <div className="card-white p-4! space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#90CAF9]/40 pb-3 print:hidden">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#2196F3]" />
                <span className="text-xs font-extrabold text-[#0D47A1]">
                  লাইভ প্রিভিউ ({orientation === "landscape" ? "A4 Landscape — 297×210 mm" : "A4 Portrait — 210×297 mm"})
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Print-Ready (Zero Headers/Footers)</span>
              </span>
            </div>

            {/* Responsive Scrollable & Crisp Preview Container */}
            <div className="w-full overflow-x-auto bg-[#E3F2FD]/50 rounded-2xl p-4 border border-[#90CAF9]/50 flex justify-center">
              <div
                className="shadow-xl rounded-sm overflow-hidden shrink-0 origin-top"
                style={{
                  zoom: orientation === "landscape" ? 0.56 : 0.62,
                }}
              >
                <CertificateTemplate
                  certificateRef={certificateRef}
                  data={formData}
                  orientation={orientation}
                />
              </div>
            </div>

            <p className="text-[11px] text-slate-500 text-center print:hidden">
              টিপস: প্রিন্ট ডায়ালগে &ldquo;Save as PDF&rdquo; নির্বাচন করে এবং &ldquo;Background graphics&rdquo; চালু রাখলে সবচেয়ে সুন্দর ফলাফল পাওয়া যাবে।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
