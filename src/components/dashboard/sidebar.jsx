"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  LayoutDashboard,
  Users,
  LogOut,
  Home,
  FileCheck,
  PlusCircle,
  Briefcase,
  GraduationCap,
  CalendarCheck2,
  CalendarX2,
  FileSpreadsheet,
  FileText,
  ShieldAlert,
  ShieldCheck,
  History,
  Settings,
  Images,
  Award,
  User,
  UserCheck,
  UserCircle,
  MessageSquare,
  DollarSign,
  Layers,
  KeyRound,
  Mail,
  ChevronDown,
  X,
  Library,
  Bell,
  BarChart3,
  Wallet,
} from "lucide-react";
import { logoutUser } from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";

const ICON_MAP = {
  LayoutDashboard,
  BookOpen,
  Briefcase,
  GraduationCap,
  Users,
  CalendarCheck2,
  CalendarX2,
  FileCheck,
  FileSpreadsheet,
  FileText,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  History,
  Settings,
  Images,
  Award,
  User,
  UserCheck,
  UserCircle,
  MessageSquare,
  DollarSign,
  Layers,
  KeyRound,
  Mail,
  Library,
  Bell,
  BarChart3,
  Wallet,
};

function normalizePath(p) {
  return String(p || "").split("?")[0].split("#")[0].replace(/\/$/, "") || "/";
}

function resolveIcon(icon) {
  if (typeof icon === "string") return ICON_MAP[icon] || LayoutDashboard;
  return icon || LayoutDashboard;
}

export default function Sidebar({ isOpen, setIsOpen, user }) {
  const pathname = usePathname();
  const router = useRouter();
  const userRole = user?.role?.toLowerCase() || "student";
  const cleanPath = normalizePath(pathname);

  const navItems = useMemo(() => {
    const rawNav =
      siteConfig.dashboardNav?.[userRole] ||
      siteConfig.dashboardNav?.student ||
      [];
    return rawNav.map((item, idx) => ({
      ...item,
      key: item.id || item.href || `${item.title}-${idx}`,
      icon: resolveIcon(item.icon),
      children: Array.isArray(item.children)
        ? item.children.map((child, cIdx) => ({
            ...child,
            key: child.href || `${child.title}-${cIdx}`,
            icon: resolveIcon(child.icon),
          }))
        : null,
    }));
  }, [userRole]);

  // Helper to check whether a specific leaf href is active
  const isLeafActive = (href) => {
    if (!href) return false;
    return cleanPath === normalizePath(href);
  };

  // Identify which parent group currently owns the active route
  const activeParentKey = useMemo(() => {
    for (const item of navItems) {
      if (item.children && item.children.some((child) => isLeafActive(child.href))) {
        return item.key;
      }
    }
    return null;
  }, [navItems, cleanPath]);

  // Track user's manual expand/collapse toggles (key -> boolean)
  const [manualOpenState, setManualOpenState] = useState({});

  const isGroupExpanded = (groupKey) => {
    if (Object.prototype.hasOwnProperty.call(manualOpenState, groupKey)) {
      return manualOpenState[groupKey];
    }
    return groupKey === activeParentKey;
  };

  const toggleGroup = (groupKey) => {
    setManualOpenState((prev) => {
      const current = Object.prototype.hasOwnProperty.call(prev, groupKey)
        ? prev[groupKey]
        : groupKey === activeParentKey;
      return { ...prev, [groupKey]: !current };
    });
  };

  const handleLogout = () => {
    logoutUser();
    setIsOpen(false);
    router.push("/login");
  };

  const roleMeta = siteConfig.roleLabels?.[userRole] || {
    bn: "ব্যবহারকারী",
    en: "User",
    badgeClass: "badge-success",
  };

  return (
    <>
      {/* Mobile / Tablet Backdrop Overlay */}
      {isOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-[#072B66]/50 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        aria-label="ড্যাশবোর্ড নেভিগেশন"
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 lg:w-64 bg-white border-r border-[#90CAF9]/60 flex flex-col justify-between transition-transform duration-250 ease-out lg:static lg:translate-x-0 shadow-2xl lg:shadow-none font-bornomala ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Top Branding Header */}
        <div className="h-16 px-4 sm:px-5 border-b border-[#90CAF9]/60 flex items-center justify-between shrink-0">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="w-9 h-9 rounded-xl bg-[#E3F2FD] text-[#2196F3] flex items-center justify-center font-bold border border-[#90CAF9] shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="font-extrabold text-xs sm:text-sm text-[#0D47A1] block leading-tight truncate">
                {siteConfig.identity.name.shortBn}
              </span>
              <span className={`text-[10px] mt-0.5 inline-block ${roleMeta.badgeClass}`}>
                {roleMeta.bn}
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="সাইডবার বন্ধ করুন"
            className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-[#0D47A1] hover:bg-[#E3F2FD] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation Links with Collapsible Accordion Submenus */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;

            // Collapsible Parent Menu Item
            if (item.children && item.children.length > 0) {
              const hasActiveChild = item.key === activeParentKey;
              const expanded = isGroupExpanded(item.key);

              return (
                <div key={item.key} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleGroup(item.key)}
                    aria-expanded={expanded}
                    className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-150 cursor-pointer text-left ${
                      hasActiveChild
                        ? "bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9]/80 shadow-2xs"
                        : "text-slate-700 hover:bg-[#E3F2FD]/70 hover:text-[#0D47A1] border border-transparent"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          hasActiveChild ? "text-[#2196F3]" : "text-slate-500"
                        }`}
                      />
                      <span className="leading-snug truncate">{item.title}</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        expanded ? "rotate-180 text-[#2196F3]" : "text-slate-400"
                      }`}
                    />
                  </button>

                  {/* Animated Submenu Panel */}
                  <div
                    className={`grid transition-all duration-200 ease-out ${
                      expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="ml-4 pl-2.5 py-1 border-l-2 border-[#90CAF9]/70 space-y-1">
                        {item.children.map((child) => {
                          const ChildIcon = child.icon;
                          const childActive = isLeafActive(child.href);
                          return (
                            <Link
                              key={child.key}
                              href={child.href}
                              onClick={() => setIsOpen(false)}
                              className={`min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-150 ${
                                childActive
                                  ? "bg-[#0D47A1] text-white shadow-xs"
                                  : "text-slate-600 hover:bg-[#E3F2FD]/80 hover:text-[#0D47A1]"
                              }`}
                            >
                              <ChildIcon
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  childActive ? "text-[#90CAF9]" : "text-[#2196F3]"
                                }`}
                              />
                              <span className="leading-snug">{child.title}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            // Standalone Leaf Menu Item
            const active = isLeafActive(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`min-h-[44px] flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-150 ${
                  active
                    ? "bg-[#0D47A1] text-white shadow-xs"
                    : "text-slate-700 hover:bg-[#E3F2FD]/70 hover:text-[#0D47A1]"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-[#90CAF9]" : "text-slate-500"
                  }`}
                />
                <span className="leading-snug truncate">{item.title}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Footer Profile & Actions */}
        <div className="p-3.5 border-t border-[#90CAF9]/60 space-y-3 shrink-0 bg-[#F8FBFF]/60">
          <Link
            href="/dashboard/profile/general"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-2 py-1.5 rounded-xl hover:bg-[#E3F2FD] transition group cursor-pointer"
            title="প্রোফাইল সেটিংস দেখুন"
          >
            {user?.image ? (
              <img
                src={user.image}
                alt={user.name || "User"}
                className="w-9 h-9 rounded-full object-cover border border-[#90CAF9] shadow-xs shrink-0 group-hover:border-[#2196F3]"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9] font-black flex items-center justify-center text-sm shrink-0 group-hover:border-[#2196F3]">
                {user?.name ? user.name.charAt(0) : "U"}
              </div>
            )}
            <div className="overflow-hidden min-w-0">
              <p className="text-xs font-bold text-[#0D47A1] truncate group-hover:text-[#2196F3] transition-colors">
                {user?.name || "ব্যবহারকারী"}
              </p>
              <p className="text-[10px] text-slate-500 truncate font-ubuntu-sans">
                {user?.email}
              </p>
            </div>
          </Link>

          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <Link
              href="/"
              onClick={() => setIsOpen(false)}
              className="btn-outline min-h-[38px] py-1.5 px-2 text-[11px] justify-center"
            >
              <Home className="w-3.5 h-3.5" />
              <span>হোম সাইট</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-danger min-h-[38px] py-1.5 px-2 text-[11px] justify-center cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>লগআউট</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
