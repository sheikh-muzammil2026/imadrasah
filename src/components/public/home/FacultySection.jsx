"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Award,
  ChevronRight,
  Briefcase,
  Users,
  Sparkles,
  BookOpen,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

export default function FacultySection() {
  const [facultyList, setFacultyList] = useState(siteConfig.faculty || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadTeachers() {
      try {
        setLoading(true);
        const res = await fetch("/api/users/users?role=teacher");
        if (res.ok) {
          const data = await res.json().catch(() => []);
          if (Array.isArray(data) && data.length > 0) {
            const formatted = data.map((t, idx) => {
              const fallback =
                siteConfig.faculty?.[idx % siteConfig.faculty.length] || {};
              return {
                id: t.id || t._id || `teacher-${idx}`,
                name: t.name || fallback.name || "সম্মানিত উস্তাদ",
                nameEn: t.nameEn || fallback.nameEn,
                designation:
                  t.designation || fallback.designation || "প্রশিক্ষক ও শিক্ষক",
                department:
                  t.department || fallback.department || "কুরআন শিক্ষা বিভাগ",
                qualification:
                  t.qualification ||
                  fallback.qualification ||
                  "সনদপ্রাপ্ত ক্বারী ও আন্তর্জাতিক প্রশিক্ষক",
                experience:
                  t.experience || fallback.experience || "অভিজ্ঞ শিক্ষক",
                specialty:
                  t.specialty || fallback.specialty || "১-অন-১ তাজবীদ ও মাশক",
                gender: t.gender || fallback.gender || "male",
                image: t.image || t.avatar || fallback.image,
              };
            });
            setFacultyList(formatted);
          }
        }
      } catch (err) {
        console.error("Error loading teachers for faculty section:", err);
      } finally {
        setLoading(false);
      }
    }

    loadTeachers();
  }, []);

  // Ensure enough cards for a seamless infinite loop on ultra-wide screens
  const loopTrack = useMemo(() => {
    if (!facultyList || facultyList.length === 0) return [];
    let base = [...facultyList];
    while (base.length < 6) {
      base = [...base, ...facultyList];
    }
    return [...base, ...base];
  }, [facultyList]);

  // Scale animation duration proportionally to number of cards for consistent speed
  const animationDuration = useMemo(() => {
    const count = Math.max(loopTrack.length / 2, 4);
    return `${count * 5.5}s`;
  }, [loopTrack.length]);

  return (
    <section className="relative overflow-hidden py-16 sm:py-20 bg-gradient-to-b from-white via-[#F4F9FF] to-white border-t border-[#90CAF9]/40 font-bornomala">
      {/* Custom Keyframes for Smooth Hardware-Accelerated Right-to-Left Marquee */}
      <style jsx>{`
        @keyframes facultyMarqueeRTL {
          0% {
            transform: translate3d(0%, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .animate-faculty-marquee {
          display: flex;
          width: max-content;
          animation: facultyMarqueeRTL var(--marquee-duration, 32s) linear infinite;
          will-change: transform;
        }
        .faculty-marquee-wrapper:hover .animate-faculty-marquee {
          animation-play-state: paused;
        }
      `}</style>

      {/* Ambient Background Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 h-72 w-[620px] rounded-full bg-[#2196F3]/8 blur-3xl"
      />

      {/* Top Editorial Header (Constrained to max-w-7xl) */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#90CAF9]/50">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0D47A1] bg-[#E3F2FD] px-3.5 py-1 rounded-full border border-[#90CAF9]/70 shadow-2xs">
              <GraduationCap className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>আমাদের বিজ্ঞ শিক্ষকমণ্ডলী</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0D47A1] tracking-tight leading-tight">
              আন্তর্জাতিক মানসম্পন্ন{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                শিক্ষকবৃন্দ
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              দেশ-বিদেশের স্বনামধন্য ইসলামিক প্রতিষ্ঠান থেকে সনদপ্রাপ্ত অভিজ্ঞ
              শিক্ষক এবং নারী শিক্ষার্থীদের জন্য সম্পূর্ণ শারঈ পর্দা রক্ষা করে
              নিবেদিত নারী শিক্ষিকাদের আন্তরিক তত্ত্বাবধানে পাঠদান।
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/career"
              className="group inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#0D47A1] bg-white hover:bg-[#E3F2FD] border border-[#90CAF9] rounded-xl transition-all duration-200 shadow-2xs"
            >
              <Briefcase className="w-4 h-4 text-[#2196F3]" />
              <span>শিক্ষক হিসেবে যোগ দিন</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0D47A1] transition-colors" />
            </Link>
          </div>
        </div>
      </div>

      {/* INFINITE RIGHT-TO-LEFT MARQUEE TRACK (Bounded smoothly inside max-w-7xl) */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-10">
        <div className="faculty-marquee-wrapper relative overflow-hidden py-3">
          {/* Left & Right Soft Edge Fade Masks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-20 bg-gradient-to-r from-[#F8FBFF] via-[#F8FBFF]/80 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-20 bg-gradient-to-l from-[#F8FBFF] via-[#F8FBFF]/80 to-transparent"
          />

          {/* Scrolling Track */}
          <div
            className="animate-faculty-marquee gap-6"
            style={{ "--marquee-duration": animationDuration }}
          >
            {loopTrack.map((faculty, idx) => (
              <article
                key={`${faculty.id}-${idx}`}
                className="w-[275px] sm:w-[300px] shrink-0 rounded-3xl bg-white border border-[#90CAF9]/70 overflow-hidden shadow-[0_14px_32px_-14px_rgba(13,71,161,0.12)] hover:border-[#2196F3] hover:shadow-[0_20px_40px_-14px_rgba(33,150,243,0.24)] transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1.5"
              >
                <div>
                  {/* Subtle Top Decorative Header Band */}
                  <div className="h-14 bg-gradient-to-r from-[#0D47A1] via-[#1565C0] to-[#2196F3] relative overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 opacity-20 bg-lattice"
                    />
                    <span className="absolute top-2.5 right-3 text-[10px] font-bold text-white/90 bg-white/15 backdrop-blur-xs px-2.5 py-0.5 rounded-full">
                      {faculty.experience}
                    </span>
                  </div>

                  {/* Avatar Overlapping Header Band */}
                  <div className="px-5 pb-5 text-center -mt-11 relative">
                    <div className="relative w-22 h-22 mx-auto mb-3">
                      <img
                        src={faculty.image}
                        alt={faculty.name}
                        className="w-22 h-22 rounded-2xl object-cover bg-[#E3F2FD] ring-4 ring-white border-2 border-[#2196F3] shadow-md group-hover:scale-105 transition duration-300"
                      />
                      {faculty.gender === "female" ? (
                        <span
                          className="absolute -bottom-1.5 -right-1.5 bg-pink-600 text-white p-1.5 rounded-xl shadow-sm ring-2 ring-white"
                          title="নারী শিক্ষিকা (মহিলা ও শিশু শাখা)"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span
                          className="absolute -bottom-1.5 -right-1.5 bg-[#0D47A1] text-white p-1.5 rounded-xl shadow-sm ring-2 ring-white"
                          title="সনদপ্রাপ্ত উস্তাদ"
                        >
                          <Award className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>

                    {/* Teacher Name & English Subtitle */}
                    <h3 className="text-base sm:text-[17px] font-extrabold text-[#0D47A1] group-hover:text-[#2196F3] transition-colors leading-snug line-clamp-1">
                      {faculty.name}
                    </h3>
                    {faculty.nameEn && (
                      <p className="text-[11px] text-slate-400 font-ubuntu-sans mt-0.5 line-clamp-1">
                        {faculty.nameEn}
                      </p>
                    )}

                    {/* Designation Pill & Department */}
                    <div className="mt-2.5 space-y-1">
                      <span className="text-[10px] font-bold text-[#0D47A1] bg-[#E3F2FD] border border-[#90CAF9]/70 px-3 py-0.5 rounded-full inline-block">
                        {faculty.designation}
                      </span>
                      <p className="text-[11px] font-semibold text-[#2196F3]">
                        {faculty.department}
                      </p>
                    </div>

                    {/* Qualification Box */}
                    <div className="bg-[#F4F9FF] border border-[#90CAF9]/40 rounded-xl p-3 text-left mt-3.5">
                      <div className="flex items-start gap-2 text-[11px] text-slate-600 leading-relaxed">
                        <BookOpen className="w-3.5 h-3.5 text-[#2196F3] shrink-0 mt-0.5" />
                        <span className="line-clamp-2">
                          {faculty.qualification}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Specialty Footer */}
                <div className="px-5 py-3 bg-[#F8FBFF] border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#0D47A1]">
                  <Sparkles className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                  <span className="truncate">{faculty.specialty}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Architectural CTA Banner (Constrained to max-w-7xl) */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#1565C0] p-6 sm:p-8 text-white shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)] flex flex-col md:flex-row items-center justify-between gap-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
          />

          <div className="relative flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shrink-0">
              <Users className="w-6 h-6 text-[#90CAF9]" />
            </div>
            <div>
              <h4 className="text-base sm:text-lg font-extrabold text-white">
                আমাদের নিবেদিত শিক্ষক টিমের সাথে কুরআন শিখতে চান?
              </h4>
              <p className="text-xs sm:text-sm text-[#E3F2FD]/90 mt-0.5">
                আন্তর্জাতিক সিলেবাসে আজই আপনার বা আপনার সন্তানের জন্য ১-অন-১
                ফ্রি ট্রায়াল ক্লাসে যুক্ত হোন।
              </p>
            </div>
          </div>

          <div className="relative flex items-center gap-3 shrink-0">
            <Link
              href="/courses"
              className="group inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-xs sm:text-sm font-extrabold text-[#0D47A1] shadow-lg shadow-black/20 transition-all duration-200 hover:bg-[#E3F2FD] hover:-translate-y-0.5"
            >
              <span>কোর্সে ভর্তি হোন</span>
              <ChevronRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}