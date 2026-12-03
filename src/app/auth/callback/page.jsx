"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import { Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import Link from "next/link";
import { initStore, setCurrentUser } from "@/lib/store";

function AuthCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const preferredRole = searchParams.get("role") || "student";
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function syncBetterAuthSession() {
      try {
        initStore();
        const res = await fetch("/api/auth/sync-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: preferredRole }),
        });

        const data = await res.json().catch(() => ({}));
        if (cancelled) return;

        if (!res.ok || !data.success || !data.user) {
          const msg =
            data.message ||
            "Google লগইন সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।";
          setErrorMsg(msg);
          toast.error(msg);
          return;
        }

        setCurrentUser(data.user);
        toast.success(data.message || `স্বাগতম, ${data.user.name}! লগইন সফল হয়েছে।`);

        if (callbackUrl && callbackUrl.startsWith("/")) {
          router.replace(callbackUrl);
          return;
        }

        const role = String(data.user.role || "student").toLowerCase();
        if (role === "super_admin") {
          router.replace("/dashboard/super-admin");
        } else if (role === "admin") {
          router.replace("/dashboard/admin");
        } else if (role === "teacher") {
          router.replace("/dashboard/teacher");
        } else {
          router.replace("/dashboard/student");
        }
      } catch (err) {
        if (cancelled) return;
        console.error("OAuth callback sync error:", err);
        setErrorMsg("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
      }
    }

    syncBetterAuthSession();
    return () => {
      cancelled = true;
    };
  }, [callbackUrl, preferredRole, router]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E3F2FD] via-[#F8FBFF] to-white flex items-center justify-center p-4 font-bornomala">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#90CAF9]/80 shadow-xl p-8 text-center space-y-4">
        {errorMsg ? (
          <>
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h1 className="text-lg font-extrabold text-[#072B66]">
              লগইন যাচাইকরণ সম্পন্ন হয়নি
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {errorMsg}
            </p>
            <div className="pt-2">
              <Link
                href="/login"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0D47A1] hover:bg-[#072B66] text-white text-xs sm:text-sm font-bold transition"
              >
                লগইন পেজে ফিরে যান
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E3F2FD] border border-[#90CAF9] flex items-center justify-center text-[#0D47A1]">
              <Loader2 className="w-7 h-7 animate-spin text-[#2196F3]" />
            </div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0D47A1] bg-[#E3F2FD] px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>নিরাপদ সেশন যাচাইকরণ</span>
            </div>
            <h1 className="text-lg font-extrabold text-[#072B66]">
              আপনার অ্যাকাউন্ট প্রস্তুত করা হচ্ছে...
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              অনুগ্রহ করে কয়েক মুহূর্ত অপেক্ষা করুন, আপনাকে ড্যাশবোর্ডে নিয়ে যাওয়া হচ্ছে।
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#E3F2FD] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#2196F3]" />
        </div>
      }
    >
      <AuthCallbackInner />
    </Suspense>
  );
}
