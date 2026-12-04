import { Loader2 } from "lucide-react";

/**
 * Reusable Institutional Blue Bento loading skeleton for both
 * Home <CoursesSection /> ("home") and Public /courses page ("page").
 */
export default function CoursesLoadingSkeleton({ variant = "home" }) {
  const isFullPage = variant === "page";

  return (
    <section
      aria-busy="true"
      aria-label="কোর্স তালিকা লোড হচ্ছে"
      className={
        isFullPage
          ? "min-h-screen bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/45 font-bornomala"
          : "relative overflow-hidden py-16 sm:py-22 bg-gradient-to-b from-[#E3F2FD]/60 via-[#F8FBFF] to-white border-t border-[#90CAF9]/40 font-bornomala"
      }
    >
      {isFullPage && (
        <div className="bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] pt-12 pb-28 sm:pt-16 sm:pb-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <div className="h-6 w-48 rounded-full bg-white/15 animate-pulse" />
            <div className="h-10 w-80 max-w-full rounded-2xl bg-white/20 animate-pulse" />
            <div className="h-4 w-96 max-w-full rounded-xl bg-white/15 animate-pulse" />
          </div>
        </div>
      )}

      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${
          isFullPage ? "-mt-14 pb-16 space-y-10" : "space-y-10"
        }`}
      >
        {/* Loading Status Pill */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#90CAF9]/50">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#90CAF9]/80 px-3.5 py-1.5 text-xs font-bold text-[#0D47A1] shadow-2xs">
              <Loader2 className="w-3.5 h-3.5 text-[#2196F3] animate-spin" />
              <span>ডাটাবেস থেকে কোর্সসমূহ লোড হচ্ছে...</span>
            </div>
            <div className="h-8 w-64 rounded-xl bg-[#E3F2FD] animate-pulse" />
          </div>
          <div className="h-10 w-40 rounded-xl bg-[#E3F2FD] animate-pulse" />
        </div>

        {/* Bento Skeleton Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Flagship 12-Col Card Skeleton */}
          <div className="lg:col-span-12 rounded-3xl bg-white border border-[#90CAF9]/70 overflow-hidden shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 min-h-[240px] bg-[#E3F2FD] animate-pulse" />
              <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
                <div className="flex gap-2">
                  <div className="h-6 w-28 rounded-lg bg-[#E3F2FD] animate-pulse" />
                  <div className="h-6 w-32 rounded-lg bg-[#E3F2FD] animate-pulse" />
                </div>
                <div className="h-7 w-3/4 rounded-xl bg-[#E3F2FD] animate-pulse" />
                <div className="h-4 w-full rounded-lg bg-[#F4F9FF] animate-pulse" />
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <div className="h-9 rounded-xl bg-[#F4F9FF] animate-pulse" />
                  <div className="h-9 rounded-xl bg-[#F4F9FF] animate-pulse" />
                </div>
                <div className="pt-4 border-t border-[#E3F2FD] flex items-center justify-between">
                  <div className="h-8 w-28 rounded-lg bg-[#E3F2FD] animate-pulse" />
                  <div className="flex gap-2">
                    <div className="h-10 w-24 rounded-xl bg-[#E3F2FD] animate-pulse" />
                    <div className="h-10 w-36 rounded-xl bg-[#90CAF9]/50 animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Two 6-Col Secondary Card Skeletons */}
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="lg:col-span-6 rounded-3xl bg-white border border-[#90CAF9]/70 overflow-hidden shadow-sm p-6 space-y-4"
            >
              <div className="h-48 w-full rounded-2xl bg-[#E3F2FD] animate-pulse" />
              <div className="h-6 w-2/3 rounded-xl bg-[#E3F2FD] animate-pulse" />
              <div className="h-4 w-full rounded-lg bg-[#F4F9FF] animate-pulse" />
              <div className="pt-4 border-t border-[#E3F2FD] flex items-center justify-between">
                <div className="h-7 w-24 rounded-lg bg-[#E3F2FD] animate-pulse" />
                <div className="flex gap-2">
                  <div className="h-9 w-20 rounded-xl bg-[#E3F2FD] animate-pulse" />
                  <div className="h-9 w-32 rounded-xl bg-[#90CAF9]/50 animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
