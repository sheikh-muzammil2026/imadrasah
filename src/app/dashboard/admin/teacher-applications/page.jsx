"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Briefcase, ArrowRight } from "lucide-react";

export default function TeacherApplicationsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard/admin/teachers-management?tab=applications");
  }, [router]);

  return (
    <div className="p-12 text-center space-y-4 bg-white rounded-2xl border border-[#90CAF9]/60 font-bornomala shadow-2xs">
      <div className="w-14 h-14 rounded-full bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center mx-auto">
        <Briefcase className="w-7 h-7 text-[#2196F3]" />
      </div>
      <div>
        <h2 className="text-base font-bold text-[#0D47A1]">
          শিক্ষক আবেদন ব্যবস্থাপনা স্থানান্তরিত হয়েছে
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          চাকরির আবেদন ও সিভি পর্যালোচনা এখন সমন্বিত শিক্ষক ব্যবস্থাপনা হাবে একীভূত করা হয়েছে। আপনাকে স্বয়ংক্রিয়ভাবে রিডাইরেক্ট করা হচ্ছে...
        </p>
      </div>
      <Link
        href="/dashboard/admin/teachers-management?tab=applications"
        className="btn-primary inline-flex items-center gap-1.5 text-xs py-2 px-4 shadow-xs"
      >
        <span>শিক্ষক ব্যবস্থাপনা হাবে প্রবেশ করুন</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
