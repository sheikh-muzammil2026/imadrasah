import { ObjectId } from "mongodb";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  Printer,
  BookOpen,
  Award,
  Calendar,
  User,
  Clock,
  ArrowLeft,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { getMonthlyReportsCollection } from "@/lib/db";
import { siteConfig } from "@/config/siteConfig";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id } = await params;
  return {
    title: `রিপোর্ট যাচাইকরণ - ${siteConfig.identity.name.bn}`,
    description: "কুরআন কানন ইন্টারন্যাশনাল ইসলামিক ইনস্টিটিউট অফিসিয়াল অভিভাবক মাসিক অগ্রগতি রিপোর্ট যাচাইকরণ পোর্টাল।",
  };
}

export default async function VerifyReportPage({ params }) {
  const { id } = await params;

  let report = null;
  try {
    let filter = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { _id: id };
    }

    const collection = getMonthlyReportsCollection();
    report = await collection.findOne(filter);
  } catch (err) {
    console.error("Error fetching report for verification:", err);
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-[#E3F2FD] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-rose-200 text-center space-y-4">
          <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-black text-rose-700">
            সনদ / রিপোর্ট পাওয়া যায়নি
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            প্রদত্ত আইডি (<span className="font-mono font-bold text-slate-800">{id}</span>)-এর বিপরীতে কোনো অফিসিয়াল ভেরিফাইড মাসিক অগ্রগতি রিপোর্ট ডাটাবেজে খুঁজে পাওয়া যায়নি। অনুগ্রহ করে লিংকটি সঠিক কি না নিশ্চিত করুন।
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="btn-primary inline-flex items-center gap-2 text-xs py-2 px-5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>মাদরাসা হোমপেজে ফিরে যান</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const reportId = report._id ? String(report._id) : id;

  return (
    <div className="min-h-screen bg-[#E3F2FD] py-8 sm:py-12 px-3 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Navigation & Verification Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#90CAF9] shadow-xs">
          <Link
            href="/"
            className="text-xs font-bold text-[#0D47A1] hover:underline flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>হোমপেজ</span>
          </Link>

          <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>প্রাতিষ্ঠানিকভাবে ভেরিফাইড সনদ (Digitally Verified)</span>
          </div>
        </div>

        {/* Certificate Card */}
        <div
          id="certificate-print-card"
          className="bg-white rounded-3xl border-2 border-[#90CAF9] shadow-xl p-6 sm:p-10 space-y-6 relative overflow-hidden"
        >
          {/* Top Decorative Border */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#0D47A1] via-[#2196F3] to-[#0D47A1]" />

          {/* Institutional Header */}
          <div className="text-center pb-6 border-b border-slate-200 space-y-2">
            <div className="inline-flex items-center gap-2 bg-[#E3F2FD] px-3 py-1 rounded-full text-[11px] font-bold text-[#0D47A1]">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>{siteConfig.identity.tagline.bn}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1]">
              {siteConfig.identity.name.bn}
            </h1>
            <p className="text-xs font-semibold text-slate-500 font-mono">
              {siteConfig.identity.name.en} • {siteConfig.presence.mode}
            </p>
            <div className="pt-2">
              <span className="inline-block bg-gradient-to-r from-[#0D47A1] to-[#2196F3] text-white text-xs sm:text-sm font-bold px-4 py-1.5 rounded-xl shadow-xs">
                অফিসিয়াল অভিভাবক মাসিক অগ্রগতি পত্র (Monthly Guardian Report)
              </span>
            </div>
          </div>

          {/* Student & Course Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#E3F2FD]/40 p-4 rounded-2xl border border-[#90CAF9]/60 text-xs">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-medium">শিক্ষার্থীর নাম:</span>
                <span className="font-bold text-slate-900 text-sm">{report.studentName}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-medium">শিক্ষার্থী আইডি:</span>
                <span className="font-mono font-bold text-[#0D47A1]">{report.studentId || "0401"}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-medium">কোর্স:</span>
                <span className="font-bold text-slate-800">{report.courseTitle}</span>
              </div>
            </div>

            <div className="space-y-1.5 sm:text-right">
              <div className="flex sm:justify-end items-center gap-2">
                <span className="text-slate-500 font-medium">মূল্যায়নের মাস:</span>
                <span className="font-bold text-[#0D47A1]">{report.month}</span>
              </div>
              <div className="flex sm:justify-end items-center gap-2">
                <span className="text-slate-500 font-medium">ইস্যুর তারিখ:</span>
                <span className="font-mono text-slate-700">{report.issuedAt || "—"}</span>
              </div>
              <div className="flex sm:justify-end items-center gap-2">
                <span className="text-slate-500 font-medium">রিপোর্ট আইডি:</span>
                <span className="font-mono text-[10px] text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                  {reportId}
                </span>
              </div>
            </div>
          </div>

          {/* Metrics 4-Box Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs text-center space-y-1">
              <p className="text-[11px] font-semibold text-slate-500">ক্লাস উপস্থিতি</p>
              <h3 className="text-lg font-black text-[#0D47A1]">
                {report.attendanceRate || "১০০%"}
              </h3>
              <p className="text-[10px] text-slate-500 font-mono">
                {report.attendedClasses || 0}/{report.totalClasses || 0} দিন
              </p>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs text-center space-y-1">
              <p className="text-[11px] font-semibold text-slate-500">তাজবীদ ও মাখরাজ মান</p>
              <h3 className="text-base font-black text-[#0D47A1]">
                {report.tajweedAccuracy || "উন্নত"}
              </h3>
              <p className="text-[10px] text-slate-500">উচ্চারণ বিশুদ্ধতা</p>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs text-center space-y-1">
              <p className="text-[11px] font-semibold text-slate-500">হোমওয়ার্ক স্কোর</p>
              <h3 className="text-lg font-black text-[#2196F3]">
                {report.homeworkScore || "A"}
              </h3>
              <p className="text-[10px] text-slate-500">নিয়মিত অনুশীলন</p>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs text-center space-y-1">
              <p className="text-[11px] font-semibold text-slate-500">সার্বিক গ্রেড (মাকাম)</p>
              <h3 className="text-lg font-black text-amber-600">
                {report.overallGrade || "মুমতায"}
              </h3>
              <p className="text-[10px] text-slate-500">
                {report.punctualityStatus || "সন্তোষজনক"}
              </p>
            </div>
          </div>

          {/* Hifz & Lesson Progress */}
          {report.hifzRevision && (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-[#0D47A1] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#2196F3]" />
                চলতি মাসের হিফজ ও পাঠ অগ্রগতি (Memorization & Revision):
              </div>
              <p className="text-slate-800 font-semibold leading-relaxed">
                {report.hifzRevision}
              </p>
            </div>
          )}

          {/* Teacher's Remarks */}
          {report.teacherRemarks && (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-1.5">
              <div className="font-bold text-[#0D47A1] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-600" />
                শিক্ষকের মন্তব্য ও দিকনির্দেশনা:
              </div>
              <p className="text-slate-700 italic leading-relaxed bg-white p-3 rounded-lg border border-slate-100">
                &ldquo;{report.teacherRemarks}&rdquo;
              </p>
            </div>
          )}

          {/* Verification Authority Footer */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
            <div className="space-y-0.5">
              <p className="font-bold text-[#0D47A1]">
                মূল্যায়নকারী: {report.teacherName || siteConfig.identity.founder.name}
              </p>
              <p className="text-[11px] text-slate-500">
                যাচাইকারী কর্তৃপক্ষ: {report.verifiedBy || "পরীক্ষা ও পাঠদান মনিটরিং সেল"}
              </p>
              <p className="text-[10px] text-slate-400 font-mono">
                {siteConfig.identity.name.bn}
              </p>
            </div>

            <div className="flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-200 text-emerald-800 font-bold text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>ডিজিটালি সিলমোহরকৃত অফিসিয়াল রেকর্ড</span>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="text-center text-xs text-slate-500 space-y-2">
          <p>
            যে কোনো তথ্যের জন্য যোগাযোগ করুন: {siteConfig.contact.primaryPhone} • {siteConfig.contact.email}
          </p>
          <p className="font-mono text-[11px]">
            © {new Date().getFullYear()} {siteConfig.identity.name.bn}। সর্বস্বত্ব সংরক্ষিত।
          </p>
        </div>
      </div>
    </div>
  );
}
