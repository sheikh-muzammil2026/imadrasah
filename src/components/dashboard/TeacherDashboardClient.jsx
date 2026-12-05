"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Users,
  FileCheck,
  Plus,
  Calendar,
  CheckCircle2,
  XCircle,
  Trash2,
  Award,
  Video,
  CalendarCheck2,
  Check,
  X,
  Clock,
  Sparkles,
  FileSpreadsheet,
  CalendarX2,
  AlertTriangle,
  FileText,
  Send,
  Info,
  ShieldAlert,
  Pencil,
  MessageSquare,
  Layers,
  ArrowRightLeft,
  Eye,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  getCurrentUser,
  getAssignments,
  addAssignment,
  getEnrollments,
  getSubmissions,
  gradeSubmission,
  getAttendanceRecords,
  saveAttendanceRecord,
  initStore,
} from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";
import CourseCreationForm from "@/components/dashboard/CourseCreationForm";
import StudentDetailsModal from "@/components/dashboard/StudentDetailsModal";
import { deleteCourseAction } from "@/app/actions/courseActions";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

const toBengaliNum = (num) => {
  const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  const n = Number(num) || 0;
  const padded = n < 10 ? `0${n}` : `${n}`;
  return padded.replace(/\d/g, (d) => bnDigits[Number(d)]);
};

export default function TeacherDashboardClient({
  teacherCourses = [],
  publishedCourses = [],
  sessionUser = null,
  section = "overview",
  initialEnrollments = [],
  initialAssignedGroups = [],
  initialAttendanceLogs = [],
  initialTeacherAttendance = [],
  initialTeacherAttendanceStats = {
    totalDaysPresent: 0,
    totalClassesConducted: 0,
    totalTeachingHours: 0,
  },
  initialTeacherLeaves = [],
}) {
  const showSection = (name) => section === name;
  const router = useRouter();
  const [isMutatingCourse, startCourseTransition] = useTransition();
  const [currentUser, setCurrentUser] = useState(sessionUser);
  const [assignments, setAssignments] = useState(() =>
    typeof window !== "undefined" ? getAssignments() : []
  );
  const [enrollments, setEnrollments] = useState(initialEnrollments);
  const [submissions, setSubmissions] = useState(() =>
    typeof window !== "undefined" ? getSubmissions() : []
  );
  const [attendanceLogs, setAttendanceLogs] = useState(initialAttendanceLogs);
  const [assignedGroups, setAssignedGroups] = useState(initialAssignedGroups);
  const [loadingAssignedGroups, setLoadingAssignedGroups] = useState(false);
  const [viewingStudent, setViewingStudent] = useState(null);

  // Derived course lists strictly from SSR props (zero duplicated useState)
  const courses = teacherCourses;
  const dropdownCourses =
    publishedCourses.length > 0
      ? publishedCourses
      : teacherCourses.length > 0
      ? teacherCourses
      : siteConfig.courses || [];

  // Modal state for shared Course Creation / Edit Form
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  // Modal / Form state for Assignment
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignForm, setAssignForm] = useState({
    courseId: "",
    title: "",
    dueDate: "",
    totalMarks: 20,
    instructions: "",
  });

  // Easy Attendance taking state ("হাজিরা নেয়ার অপশন সহজ করা")
  const [attendanceCourse, setAttendanceCourse] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [lessonTopic, setLessonTopic] = useState("মাখরাজ ও গুন্নাহর মাশক");
  const [rosterAttendance, setRosterAttendance] = useState(() => {
    const initial = {};
    (initialEnrollments || []).forEach((enr) => {
      initial[enr.id || enr.studentEmail] = "present";
    });
    return initial;
  });
  const [savingAttendance, setSavingAttendance] = useState(false);

  // Teacher Daily Attendance & Class Log State
  const [teacherAttendanceLogs, setTeacherAttendanceLogs] = useState(initialTeacherAttendance);
  const [teacherAttendanceStats, setTeacherAttendanceStats] = useState(
    initialTeacherAttendanceStats
  );
  const [loadingTeacherAttendance, setLoadingTeacherAttendance] = useState(false);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [checkInSubmitting, setCheckInSubmitting] = useState(false);
  const [checkInForm, setCheckInForm] = useState({
    date: new Date().toISOString().split("T")[0],
    checkInTime: new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" }),
    status: "present",
    courseTitle: "",
    topic: "",
    durationHours: "1.5",
    studentCount: "12",
    notes: "",
  });

  // Grading state
  const [gradingSubId, setGradingSubId] = useState(null);
  const [gradeInput, setGradeInput] = useState("");
  const [feedbackInput, setFeedbackInput] = useState("");

  const fetchTeacherAttendance = async () => {
    try {
      setLoadingTeacherAttendance(true);
      const res = await fetch(buildApiUrl("/api/teacher-attendance"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setTeacherAttendanceLogs(data.records || []);
        if (data.stats) {
          setTeacherAttendanceStats(data.stats);
        }
      }
    } catch (err) {
      console.error("Error loading teacher attendance:", err);
    } finally {
      setLoadingTeacherAttendance(false);
    }
  };

  const handleTeacherCheckIn = async (e) => {
    if (e) e.preventDefault();
    setCheckInSubmitting(true);
    try {
      const payload = {
        date: checkInForm.date,
        checkInTime: checkInForm.checkInTime,
        status: checkInForm.status,
        teacherId: currentUser?.teacherId || currentUser?.id || "0203",
        teacherName: currentUser?.name || "সম্মানিত শিক্ষক",
        teacherEmail: currentUser?.email || "",
        totalHours: Number(checkInForm.durationHours) || 1.5,
        totalClasses: checkInForm.courseTitle ? 1 : 1,
        classesConducted: checkInForm.courseTitle
          ? [
              {
                courseTitle: checkInForm.courseTitle,
                topic: checkInForm.topic || "দৈনিক পাঠ ও তিলাওয়াত",
                durationHours: Number(checkInForm.durationHours) || 1.5,
                studentCount: Number(checkInForm.studentCount) || 10,
                notes: checkInForm.notes || "",
              },
            ]
          : [],
        notes: checkInForm.notes || "",
      };

      const res = await fetch(buildApiUrl("/api/teacher-attendance"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || "আজকের হাজিরা ও ক্লাস লগ সংরক্ষিত হয়েছে!");
        setShowCheckInModal(false);
        fetchTeacherAttendance();
      } else {
        toast.error(data.message || "হাজিরা সংরক্ষণ করা যায়নি।");
      }
    } catch {
      toast.error("সার্ভার ত্রুটি হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setCheckInSubmitting(false);
    }
  };

  // Teacher Leave Management State
  const [teacherLeaves, setTeacherLeaves] = useState(initialTeacherLeaves);
  const [loadingTeacherLeaves, setLoadingTeacherLeaves] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveModalTab, setLeaveModalTab] = useState("form"); // "form" | "policy" | "history"
  const [leaveFormSubmitting, setLeaveFormSubmitting] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    leaveType: "personal",
    startDate: "",
    endDate: "",
    isEmergency: false,
    emergencyReason: "",
    reason: "",
    substituteTeacher: "",
  });

  const fetchTeacherLeaves = async () => {
    try {
      setLoadingTeacherLeaves(true);
      const res = await fetch(buildApiUrl("/api/teacher-leaves"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setTeacherLeaves(data.leaves || []);
      }
    } catch (err) {
      console.error("Error loading teacher leaves:", err);
    } finally {
      setLoadingTeacherLeaves(false);
    }
  };

  const handleLeaveSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!leaveForm.startDate || !leaveForm.endDate) {
      toast.error("ছুটি শুরুর তারিখ এবং সমাপ্তির তারিখ নির্বাচন করুন।");
      return;
    }

    // Check 7-day rule on client
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startCompare = new Date(leaveForm.startDate);
    startCompare.setHours(0, 0, 0, 0);
    const diffDays = Math.round((startCompare.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (!leaveForm.isEmergency && diffDays < 7) {
      toast.error(
        "সাধারণ ছুটির জন্য কমপক্ষে ৭ দিন পূর্বে আবেদন করা আবশ্যক। জরুরি পরিস্থিতিতে 'জরুরি ছুটি' টিক দিয়ে উপযুক্ত কারণ উল্লেখ করুন।"
      );
      return;
    }

    if (leaveForm.isEmergency && !leaveForm.emergencyReason.trim() && !leaveForm.reason.trim()) {
      toast.error("জরুরি ছুটির উপযুক্ত কারণ ও ব্যাখ্যা উল্লেখ করুন।");
      return;
    }

    if (!leaveForm.reason.trim()) {
      toast.error("ছুটির কারণ লিখুন।");
      return;
    }

    setLeaveFormSubmitting(true);
    try {
      const payload = {
        ...leaveForm,
        teacherId: currentUser?.teacherId || currentUser?.id || "0203",
        teacherName: currentUser?.name || "সম্মানিত শিক্ষক",
        teacherEmail: currentUser?.email || "",
      };

      const res = await fetch(buildApiUrl("/api/teacher-leaves"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || "ছুটির আবেদন সফলভাবে জমা হয়েছে!");
        setLeaveForm({
          leaveType: "personal",
          startDate: "",
          endDate: "",
          isEmergency: false,
          emergencyReason: "",
          reason: "",
          substituteTeacher: "",
        });
        fetchTeacherLeaves();
        setLeaveModalTab("history");
      } else {
        toast.error(data.message || "ছুটির আবেদন জমা দেওয়া সম্ভব হয়নি।");
      }
    } catch {
      toast.error("সার্ভার ত্রুটি হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।");
    } finally {
      setLeaveFormSubmitting(false);
    }
  };

  const handleCancelLeave = async (leaveId) => {
    if (!confirm("আপনি কি নিশ্চিতভাবে এই ছুটির আবেদনটি বাতিল করতে চান?")) return;
    try {
      const res = await fetch(buildApiUrl(`/api/teacher-leaves/${leaveId}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success("ছুটির আবেদন সফলভাবে বাতিল করা হয়েছে।");
        fetchTeacherLeaves();
      } else {
        toast.error(data.message || "আবেদন বাতিল করা যায়নি।");
      }
    } catch {
      toast.error("বাতিল করতে সমস্যা হয়েছে।");
    }
  };

  // Student Monthly Report Generation State
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportForm, setReportForm] = useState({
    studentEmail: "",
    studentId: "",
    studentName: "",
    courseTitle: "",
    month: "নভেম্বর ২০২৬",
    totalClasses: "12",
    attendedClasses: "11",
    attendanceRate: "92%",
    tajweedAccuracy: "উন্নত (Excellent)",
    hifzRevision: "",
    homeworkScore: "A+",
    overallGrade: "মুমতায (A+)",
    teacherRemarks: "",
  });

  const handleOpenReportModal = (student) => {
    if (student) {
      setReportForm({
        studentEmail: student.studentEmail || "",
        studentId: student.studentId || "0401",
        studentName: student.studentName || "",
        courseTitle: student.courseTitle || "",
        month: "নভেম্বর ২০২৬",
        totalClasses: "12",
        attendedClasses: "11",
        attendanceRate: "92%",
        tajweedAccuracy: "উন্নত (Excellent)",
        hifzRevision: "কুরআন পাঠ ও নিয়মিত তিলাওয়াত অনুশীলন চলমান।",
        homeworkScore: "A+",
        overallGrade: "মুমতায (A+)",
        teacherRemarks: "মাশাআল্লাহ, ক্লাসে মনোযোগ ও তাজবীদ সুন্দর হয়েছে। নিয়মিত তিলাওয়াত বজায় রাখার পরামর্শ দেওয়া হলো।",
      });
    } else if (enrollments.length > 0) {
      const first = enrollments[0];
      setReportForm({
        studentEmail: first.studentEmail || "",
        studentId: first.studentId || "0401",
        studentName: first.studentName || "",
        courseTitle: first.courseTitle || "",
        month: "নভেম্বর ২০২৬",
        totalClasses: "12",
        attendedClasses: "11",
        attendanceRate: "92%",
        tajweedAccuracy: "উন্নত (Excellent)",
        hifzRevision: "কুরআন পাঠ ও নিয়মিত তিলাওয়াত অনুশীলন চলমান।",
        homeworkScore: "A+",
        overallGrade: "মুমতায (A+)",
        teacherRemarks: "মাশাআল্লাহ, ক্লাসে মনোযোগ ও তাজবীদ সুন্দর হয়েছে। নিয়মিত তিলাওয়াত বজায় রাখার পরামর্শ দেওয়া হলো।",
      });
    }
    setShowReportModal(true);
  };

  const handleReportSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!reportForm.studentEmail) {
      toast.error("শিক্ষার্থী নির্বাচন করুন।");
      return;
    }

    setReportSubmitting(true);
    try {
      const payload = {
        ...reportForm,
        teacherName: currentUser?.name || siteConfig.identity.founder.name,
      };

      const res = await fetch(buildApiUrl("/api/monthly-reports"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || "অভিভাবক মাসিক অগ্রগতি পত্র সফলভাবে জারি করা হয়েছে!");
        setShowReportModal(false);
      } else {
        toast.error(data.message || "রিপোর্ট জারি করতে ব্যর্থ হয়েছে।");
      }
    } catch {
      toast.error("সার্ভার ত্রুটি হয়েছে। পুনরায় চেষ্টা করুন।");
    } finally {
      setReportSubmitting(false);
    }
  };

  const refreshData = async () => {
    initStore();
    const user = getCurrentUser() || sessionUser;
    setCurrentUser(user);
    setAssignments(getAssignments());
    setSubmissions(getSubmissions());

    if (dropdownCourses.length > 0 && !attendanceCourse) {
      setAttendanceCourse(
        dropdownCourses[0].slug || dropdownCourses[0]._id || dropdownCourses[0].id
      );
    }

    // Fetch live course enrollments (approved & active students only)
    try {
      const resEnr = await fetch(
        buildApiUrl("/api/course-enrollments?status=approved&activeStudentsOnly=true"),
        { headers: buildClientAuthHeaders() }
      );
      const dataEnr = await resEnr.json().catch(() => ({}));
      if (dataEnr.success && Array.isArray(dataEnr.enrollments)) {
        const liveEnrollments = dataEnr.enrollments.map((enr) => ({
          id: enr._id || enr.id,
          userId: enr.userId ? String(enr.userId) : "",
          studentId: enr.studentId || "—",
          studentName: enr.userName,
          studentEmail: enr.userEmail,
          courseId: enr.courseSlug,
          courseTitle: enr.courseTitle,
          teacherName: enr.teacherName || user?.name || "মাওলানা ক্বারী লোকমান আল মাহমুদ",
          enrolledAt: enr.approvedAt ? new Date(enr.approvedAt).toLocaleDateString("bn-BD") : "—",
          progress: enr.progress || 0,
        }));
        setEnrollments(liveEnrollments);

        // Initialize roster state for attendance
        const initialRoster = {};
        liveEnrollments.forEach((enr) => {
          initialRoster[enr.id || enr.studentEmail] = "present";
        });
        setRosterAttendance(initialRoster);
      } else {
        const storedEnrollments = getEnrollments();
        setEnrollments(storedEnrollments);
        const initialRoster = {};
        storedEnrollments.forEach((enr) => {
          initialRoster[enr.id || enr.studentEmail] = "present";
        });
        setRosterAttendance((prev) =>
          Object.keys(prev).length === 0 ? initialRoster : prev
        );
      }
    } catch {
      const storedEnrollments = getEnrollments();
      setEnrollments(storedEnrollments);
    }

    // Fetch teacher's assigned batches & 1-to-1 students from Express
    try {
      setLoadingAssignedGroups(true);
      const resAssign = await fetch(buildApiUrl("/api/teacher-student-assignments"), {
        headers: buildClientAuthHeaders(),
      });
      const dataAssign = await resAssign.json().catch(() => ({}));
      if (resAssign.ok && dataAssign.success && Array.isArray(dataAssign.assignments)) {
        setAssignedGroups(dataAssign.assignments);
      }
    } catch (err) {
      console.error("Failed to fetch teacher assignments:", err);
    } finally {
      setLoadingAssignedGroups(false);
    }

    // Fetch attendance logs (API or fallback)
    try {
      const res = await fetch(buildApiUrl("/api/attendance"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.records)) {
        setAttendanceLogs(data.records);
      } else {
        setAttendanceLogs(getAttendanceRecords());
      }
    } catch {
      setAttendanceLogs(getAttendanceRecords());
    }
  };

  // Compute metrics
  const totalStudents = enrollments.length;
  const activeCoursesCount = courses.length;
  const pendingGradingCount = submissions.filter(
    (s) => s.status !== "graded"
  ).length;

  // Handle Assignment Creation
  const handleCreateAssignment = (e) => {
    e.preventDefault();
    if (!assignForm.title.trim() || !assignForm.courseId) {
      toast.error("অ্যাসাইনমেন্টের শিরোনাম এবং কোর্স নির্বাচন আবশ্যক।");
      return;
    }

    const selectedCourse = dropdownCourses.find(
      (c) => String(c._id || c.id || c.slug) === String(assignForm.courseId)
    );

    addAssignment({
      ...assignForm,
      courseTitle: selectedCourse?.titleBn || selectedCourse?.title || "অনলাইন কোর্স",
    });

    toast.success("নতুন অ্যাসাইনমেন্ট সফলভাবে প্রকাশ করা হয়েছে!");
    setAssignForm({
      courseId: "",
      title: "",
      dueDate: "",
      totalMarks: 20,
      instructions: "",
    });
    setShowAssignModal(false);
    refreshData();
  };

  // Handle Delete Teacher's Own Course (via Express Backend Server Action)
  const handleDeleteCourse = (id) => {
    if (!confirm("আপনি কি নিশ্চিতভাবে এই কোর্সটি মুছে ফেলতে চান?")) return;
    startCourseTransition(async () => {
      const res = await deleteCourseAction(id);
      if (res?.success) {
        toast.info(res.message || "কোর্স মুছে ফেলা হয়েছে।");
        router.refresh();
      } else {
        toast.error(res?.message || "কোর্স মুছতে সমস্যা হয়েছে।");
      }
    });
  };

  // Handle Grading
  const handleSaveGrade = (submissionId) => {
    if (!gradeInput.trim()) {
      toast.error("দয়া করে মার্ক বা গ্রেড প্রদান করুন।");
      return;
    }
    gradeSubmission(submissionId, gradeInput.trim(), feedbackInput.trim());
    toast.success("অ্যাসাইনমেন্ট মূল্যায়ন সম্পন্ন হয়েছে!");
    setGradingSubId(null);
    setGradeInput("");
    setFeedbackInput("");
    refreshData();
  };

  // Mark all present in 1 click
  const handleMarkAllPresent = () => {
    const updated = {};
    enrollments.forEach((enr) => {
      updated[enr.id || enr.studentEmail] = "present";
    });
    setRosterAttendance(updated);
    toast.info("সকল শিক্ষার্থীকে 'উপস্থিত' হিসেবে চিহ্নিত করা হয়েছে।");
  };

  // Toggle single student attendance
  const handleToggleStatus = (studentKey, newStatus) => {
    setRosterAttendance((prev) => ({
      ...prev,
      [studentKey]: newStatus,
    }));
  };

  // Submit Class Attendance ("হাজিরা নেয়ার অপশন সহজ করা")
  const handleSaveAttendance = async (e) => {
    e.preventDefault();
    if (!attendanceCourse) {
      toast.error("দয়া করে কোর্স সিলেক্ট করুন।");
      return;
    }

    setSavingAttendance(true);
    const selectedCourseObj = dropdownCourses.find(
      (c) => c._id === attendanceCourse || c.slug === attendanceCourse || c.id === attendanceCourse
    );

    const recordsArray = enrollments.map((enr) => {
      const key = enr.id || enr.studentEmail;
      return {
        studentId: enr.studentId || "0401",
        studentName: enr.studentName,
        studentEmail: enr.studentEmail,
        status: rosterAttendance[key] || "present",
      };
    });

    const payload = {
      courseSlug: selectedCourseObj?.slug || attendanceCourse,
      courseTitle: selectedCourseObj?.title || selectedCourseObj?.titleBn || "কুরআন ক্লাস",
      date: attendanceDate,
      teacherId: currentUser?.id || "teacher-1",
      teacherName: currentUser?.name || siteConfig.identity.founder.name,
      lessonTopic: lessonTopic.trim() || "দৈনিক পাঠ ও তিলাওয়াত মাশক",
      records: recordsArray,
    };

    try {
      const res = await fetch(buildApiUrl("/api/attendance"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success("আজকের ক্লাসের হাজিরা সফলভাবে সংরক্ষিত হয়েছে!");
      } else {
        saveAttendanceRecord(payload);
        toast.success("হাজিরা সফলভাবে সংরক্ষিত হয়েছে (লোকাল স্টোরেজ)!");
      }
    } catch {
      saveAttendanceRecord(payload);
      toast.success("হাজিরা সফলভাবে সংরক্ষিত হয়েছে!");
    } finally {
      setSavingAttendance(false);
      refreshData();
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="card-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="section-pill">
              শিক্ষক ব্যবস্থাপনা প্যানেল (Teacher Portal)
            </span>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
              {siteConfig.identity.name.bn}
            </span>
          </div>
          <h1 className="page-title-main">
            আসসালামু আলাইকুম, {currentUser?.name || siteConfig.identity.founder.name}
          </h1>
          <p className="page-subtitle-muted">
            সহজেই ক্লাসের হাজিরা গ্রহণ করুন, নতুন কোর্স ও অ্যাসাইনমেন্ট তৈরি করুন এবং শিক্ষার্থীদের মূল্যায়ন পরিচালনা করুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowCheckInModal(true)}
            className="btn-primary flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Clock className="w-4 h-4" />
            <span>দৈনিক চেক-ইন</span>
          </button>
          <a
            href="#teacher-attendance"
            className="btn-accent flex items-center gap-1.5"
          >
            <CalendarCheck2 className="w-4 h-4" />
            <span>আমার হাজিরা লগ</span>
          </a>
          <button
            type="button"
            onClick={() => handleOpenReportModal(null)}
            className="btn-accent flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Award className="w-4 h-4" />
            <span>মাসিক রিপোর্ট প্রদান</span>
          </button>
          <button
            type="button"
            onClick={() => setShowLeaveModal(true)}
            className="btn-outline flex items-center gap-1.5 cursor-pointer text-[#0D47A1] border-[#90CAF9] hover:bg-[#E3F2FD]"
          >
            <CalendarX2 className="w-4 h-4 text-amber-600" />
            <span>ছুটির আবেদন ও নীতিমালা</span>
            {teacherLeaves.some((l) => l.status === "pending") && (
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            )}
          </button>
          <button
            onClick={() => {
              setEditingCourse(null);
              setShowCourseModal(true);
            }}
            className="btn-outline flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন কোর্স</span>
          </button>
          <button
            onClick={() => setShowAssignModal(true)}
            className="btn-outline flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>অ্যাসাইনমেন্ট</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <div className="card-white flex items-center gap-4">
          <div className="icon-box-primary">
            <Users className="w-6 h-6 text-[#0D47A1]" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">মোট শিক্ষার্থী</p>
            <h3 className="text-2xl font-black text-[#0D47A1] mt-0.5">
              {totalStudents} জন
            </h3>
          </div>
        </div>

        <div className="card-white flex items-center gap-4">
          <div className="icon-box-primary bg-sky-50 text-[#2196F3]">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">চলমান কোর্স</p>
            <h3 className="text-2xl font-black text-[#2196F3] mt-0.5">
              {activeCoursesCount} টি
            </h3>
          </div>
        </div>

        <div className="card-white flex items-center gap-4">
          <div className="icon-box-primary bg-amber-50 text-amber-600 border-amber-200">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">মূল্যায়ন বাকি</p>
            <h3 className="text-2xl font-black text-amber-600 mt-0.5">
              {pendingGradingCount} টি
            </h3>
          </div>
        </div>

        <div className="card-white flex items-center gap-4">
          <div className="icon-box-primary bg-emerald-50 text-emerald-600 border-emerald-200">
            <CalendarCheck2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">হাজিরা লগ সংখ্যা</p>
            <h3 className="text-2xl font-black text-emerald-700 mt-0.5">
              {attendanceLogs.length} টি
            </h3>
          </div>
        </div>
      </div>

      {/* Quick Navigation Shortcuts on Overview */}
      {section === "overview" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              title: "শিক্ষক দৈনিক চেক-ইন",
              desc: "আজকের উপস্থিতি ও ক্লাস লগ রেকর্ড করুন",
              href: "/dashboard/teacher/check-in",
              icon: Clock,
            },
            {
              title: "শিক্ষার্থী ক্লাস হাজিরা",
              desc: "১-ক্লিকে শিক্ষার্থীদের দৈনিক হাজিরা গ্রহণ করুন",
              href: "/dashboard/teacher/attendance",
              icon: CalendarCheck2,
            },
            {
              title: "আমার কোর্স ও অ্যাসাইনমেন্ট",
              desc: "কোর্স প্রস্তাবনা, এডিট ও নতুন অ্যাসাইনমেন্ট পরিচালনা",
              href: "/dashboard/teacher/courses",
              icon: BookOpen,
            },
            {
              title: "তালিকাভুক্ত শিক্ষার্থী",
              desc: "ভর্তিকৃত শিক্ষার্থীদের অগ্রগতি ও মাসিক রিপোর্ট প্রদান",
              href: "/dashboard/teacher/students",
              icon: Users,
            },
            {
              title: "জমা পড়া অ্যাসাইনমেন্ট",
              desc: "শিক্ষার্থীদের জমা দেওয়া টাস্ক মূল্যায়ন ও মার্কিং",
              href: "/dashboard/teacher/submissions",
              icon: FileCheck,
            },
          ].map((card) => {
            const CardIcon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="card-white p-4 hover:border-[#2196F3] hover:shadow-md transition flex items-start gap-3 group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] border border-[#90CAF9]/70 text-[#0D47A1] flex items-center justify-center shrink-0 group-hover:bg-[#0D47A1] group-hover:text-white transition">
                  <CardIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-[#0D47A1] group-hover:text-[#2196F3] transition">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* SECTION: Teacher Daily Check-in & Class Log (শিক্ষক দৈনিক হাজিরা ও ক্লাস পরিচালনা) */}
      {(showSection("overview") || showSection("check-in")) && (() => {
        const todayDateStr = new Date().toISOString().split("T")[0];
        const todayCheckInRecord = teacherAttendanceLogs.find((r) => r.date === todayDateStr);

        return (
          <div id="teacher-attendance" className="card-white space-y-5 border border-[#2196F3]/40 shadow-soft scroll-mt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#90CAF9]/40 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] border border-[#90CAF9] text-[#0D47A1] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-[#2196F3]" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base sm:text-lg font-black text-[#0D47A1]">
                      শিক্ষক দৈনিক উপস্থিতি ও ক্লাস পরিচালনা লগ
                    </h2>
                    {todayCheckInRecord ? (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>আজকের চেক-ইন সম্পন্ন ({todayCheckInRecord.checkInTime})</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                        আজকের চেক-ইন বাকি
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 font-bornomala">
                    আপনার প্রাতিষ্ঠানিক দৈনিক উপস্থিতি নিশ্চিত করুন এবং পাঠদানকৃত ক্লাস ও বিষয় রেকর্ড রাখুন।
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (todayCheckInRecord) {
                    setCheckInForm({
                      date: todayCheckInRecord.date || todayDateStr,
                      checkInTime: todayCheckInRecord.checkInTime || "",
                      status: todayCheckInRecord.status || "present",
                      courseTitle: todayCheckInRecord.classesConducted?.[0]?.courseTitle || "",
                      topic: todayCheckInRecord.classesConducted?.[0]?.topic || "",
                      durationHours: String(todayCheckInRecord.totalHours || 1.5),
                      studentCount: String(todayCheckInRecord.classesConducted?.[0]?.studentCount || 10),
                      notes: todayCheckInRecord.notes || "",
                    });
                  }
                  setShowCheckInModal(true);
                }}
                className="btn-primary flex items-center gap-1.5 self-start sm:self-auto text-xs py-2 px-4 shadow-xs cursor-pointer font-bornomala"
              >
                <Plus className="w-4 h-4" />
                <span>{todayCheckInRecord ? "হাজিরা ও ক্লাস লগ হালনাগাদ করুন" : "আজকের চেক-ইন ও ক্লাস লগ দিন"}</span>
              </button>
            </div>

            {/* Attendance Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="card-ice p-3.5 space-y-1">
                <span className="text-slate-500 text-[11px] font-bold font-bornomala block">উপস্থিত কর্মদিবস (চলতি মাস)</span>
                <h4 className="text-xl font-black text-[#0D47A1]">
                  {teacherAttendanceStats.totalDaysPresent} দিন
                </h4>
              </div>
              <div className="card-ice p-3.5 space-y-1">
                <span className="text-slate-500 text-[11px] font-bold font-bornomala block">মোট পরিচালিত ক্লাস</span>
                <h4 className="text-xl font-black text-[#2196F3]">
                  {teacherAttendanceStats.totalClassesConducted} টি
                </h4>
              </div>
              <div className="card-ice p-3.5 space-y-1">
                <span className="text-slate-500 text-[11px] font-bold font-bornomala block">মোট পাঠদানের সময়কাল</span>
                <h4 className="text-xl font-black text-emerald-700">
                  {teacherAttendanceStats.totalTeachingHours} ঘণ্টা
                </h4>
              </div>
            </div>

            {/* Recent Check-In History Table */}
            <div className="overflow-x-auto rounded-xl border border-[#90CAF9]/50">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#E3F2FD]/80 text-[#0D47A1] font-bold border-b border-[#90CAF9]/60">
                  <tr>
                    <th className="py-2.5 px-3">তারিখ</th>
                    <th className="py-2.5 px-3">চেক-ইন সময়</th>
                    <th className="py-2.5 px-3">স্ট্যাটাস</th>
                    <th className="py-2.5 px-3">পরিচালিত ক্লাস ও বিষয়</th>
                    <th className="py-2.5 px-3">সময়কাল</th>
                    <th className="py-2.5 px-3 text-right">উপস্থিত শিক্ষার্থী</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {teacherAttendanceLogs.length > 0 ? (
                    teacherAttendanceLogs.slice(0, 7).map((log, idx) => (
                      <tr key={log._id || idx} className="hover:bg-slate-50 transition">
                        <td className="py-2.5 px-3 font-semibold text-slate-800">
                          {log.date}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-medium text-slate-600">
                          {log.checkInTime || "—"}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            log.status === "present"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : log.status === "late"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}>
                            {log.status === "present" ? "উপস্থিত" : log.status === "late" ? "দেরিতে" : "ছুটি"}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          {log.classesConducted && log.classesConducted.length > 0 ? (
                            <div className="space-y-0.5">
                              <p className="font-bold text-[#0D47A1]">
                                {log.classesConducted[0].courseTitle || "নিয়মিত ক্লাস"}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {log.classesConducted[0].topic || "সাধারণ পাঠদান"}
                              </p>
                            </div>
                          ) : (
                            <span className="text-slate-400">সাধারণ দৈনিক উপস্থিতি</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[#0D47A1] font-bold">
                          {log.totalHours || 1.5} ঘণ্টা
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-700">
                          {log.classesConducted?.[0]?.studentCount || "১০"} জন
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-400">
                        {loadingTeacherAttendance ? "হাজিরা তথ্য লোড হচ্ছে..." : "এখনও কোনো শিক্ষক হাজিরা রেকর্ড পাওয়া যায়নি। উপরের বাটন দিয়ে আজকের চেক-ইন সম্পন্ন করুন।"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {/* SECTION: 1-Click Easy Attendance Tool ("হাজিরা নেয়ার অপশন সহজ করা") */}
      {showSection("attendance") && (
      <div id="attendance" className="card-white space-y-6 scroll-mt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-[#E3F2FD] rounded-lg text-[#0D47A1]">
                <CalendarCheck2 className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-black text-[#0D47A1]">
                ক্লাস হাজিরা গ্রহণ (1-Click Easy Attendance Taking)
              </h2>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              উস্তাদদের জন্য সহজ হাজিরা পোর্টাল: ১-ক্লিকে উপস্থিতি নিশ্চিত করুন ও দৈনিক পাঠ রেকর্ড রাখুন।
            </p>
          </div>

          <button
            type="button"
            onClick={handleMarkAllPresent}
            className="btn-accent flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>সবাইকে &lsquo;উপস্থিত&rsquo; মার্ক করুন</span>
          </button>
        </div>

        <form onSubmit={handleSaveAttendance} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="form-group">
              <label className="form-label">কোর্স নির্বাচন করুন *</label>
              <select
                value={attendanceCourse}
                onChange={(e) => setAttendanceCourse(e.target.value)}
                className="form-select"
                required
              >
                {dropdownCourses.map((c) => (
                  <option key={c._id || c.id || c.slug} value={c.slug || c._id || c.id}>
                    {c.titleBn || c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">তারিখ (Class Date) *</label>
              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">আজকের পাঠের বিষয়বস্তু / সূরা</label>
              <input
                type="text"
                value={lessonTopic}
                onChange={(e) => setLessonTopic(e.target.value)}
                placeholder="যেমন: সূরা আল-মুলক ১-১০ আয়াত মাশক"
                className="form-input"
                required
              />
            </div>
          </div>

          {/* Roster of Students for Attendance */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                শিক্ষার্থীদের তালিকা ও তাৎক্ষণিক হাজিরা টগল ({enrollments.length} জন শিক্ষার্থী)
              </h3>
              <span className="text-xs text-slate-500">
                সবুজ = উপস্থিত, লাল = অনুপস্থিত, হলুদ = ছুটি/ওজর
              </span>
            </div>

            <div className="table-wrapper">
              <table className="table-element">
                <thead className="table-head">
                  <tr>
                    <th className="table-th">আইডি / রোল</th>
                    <th className="table-th">শিক্ষার্থীর নাম</th>
                    <th className="table-th">ইমেইল</th>
                    <th className="table-th text-center">উপস্থিতি স্থিতি (১-ক্লিক টগল)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enrollments.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="table-td text-center text-slate-400 py-6">
                        বর্তমানে কোনো সক্রিয় শিক্ষার্থী তালিকাভুক্ত নেই।
                      </td>
                    </tr>
                  ) : (
                    enrollments.map((enr) => {
                      const key = enr.id || enr.studentEmail;
                      const currentStatus = rosterAttendance[key] || "present";

                      return (
                        <tr key={key} className="hover:bg-slate-50/60">
                          <td className="table-td font-mono font-bold text-[#0D47A1]">
                            {enr.studentId || "—"}
                          </td>
                          <td className="table-td font-bold text-slate-800">
                            {enr.studentName}
                          </td>
                          <td className="table-td text-slate-500">
                            {enr.studentEmail}
                          </td>
                          <td className="table-td">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(key, "present")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                                  currentStatus === "present"
                                    ? "bg-emerald-600 text-white shadow-xs"
                                    : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                                }`}
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>উপস্থিত</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleToggleStatus(key, "absent")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                                  currentStatus === "absent"
                                    ? "bg-rose-600 text-white shadow-xs"
                                    : "bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                                }`}
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>অনুপস্থিত</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleToggleStatus(key, "excused")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                                  currentStatus === "excused"
                                    ? "bg-amber-500 text-white shadow-xs"
                                    : "bg-slate-100 text-slate-600 hover:bg-amber-50 hover:text-amber-700"
                                }`}
                              >
                                <Clock className="w-3.5 h-3.5" />
                                <span>ছুটি / ওজর</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={savingAttendance}
              className="btn-primary flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {savingAttendance ? "সংরক্ষণ হচ্ছে..." : "আজকের ক্লাস হাজিরা সংরক্ষণ করুন"}
              </span>
            </button>
          </div>
        </form>

        {/* Recent Attendance History */}
        {attendanceLogs.length > 0 && (
          <div className="pt-6 border-t border-slate-200 space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              সম্প্রতি গৃহীত হাজিরা রেকর্ড ({attendanceLogs.length} টি সেশন)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {attendanceLogs.slice(0, 4).map((log, idx) => (
                <div
                  key={log._id || log.id || idx}
                  className="card-ice p-3 text-xs space-y-1.5"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#0D47A1]">
                      {log.courseTitle || log.courseSlug}
                    </span>
                    <span className="font-mono text-slate-500 text-[11px]">
                      {log.date}
                    </span>
                  </div>
                  <p className="text-slate-600">পাঠ: {log.lessonTopic}</p>
                  <div className="text-[11px] text-slate-500 flex items-center gap-3 pt-1">
                    <span>হাজিরা নেওয়া হয়েছে: {log.records?.length || 0} জন</span>
                    <span className="text-emerald-700 font-bold">
                      উপস্থিত: {log.records?.filter((r) => r.status === "present").length || 0}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      )}

      {/* Teacher Courses Section (Connected to main MongoDB `courses` collection via SSR) */}
      {showSection("courses") && (
      <div id="courses" className="space-y-6 scroll-mt-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#90CAF9]/50">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#90CAF9]/80 px-3.5 py-1 text-xs font-bold text-[#0D47A1] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>কোর্স প্রস্তাবনা ও প্রকাশনা অবস্থা</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] tracking-tight">
              আমার{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D47A1] to-[#2196F3]">
                কোর্সসমূহ
              </span>
            </h2>
            <p className="text-xs text-slate-600">
              নতুন কোর্স তৈরি করলে তা অপেক্ষমাণ (Pending) অবস্থায় সংরক্ষিত হবে এবং অ্যাডমিন অনুমোদনের পর পাবলিক পেজে প্রকাশিত হবে।
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingCourse(null);
              setShowCourseModal(true);
            }}
            className="self-start sm:self-auto inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#0D47A1]/20 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন কোর্স প্রস্তাব করুন</span>
          </button>
        </div>

        {courses.length === 0 ? (
          <div className="rounded-3xl bg-white border-2 border-dashed border-[#90CAF9] p-10 text-center space-y-3 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.1)]">
            <BookOpen className="w-9 h-9 text-[#2196F3] mx-auto" />
            <h3 className="text-base font-extrabold text-[#0D47A1]">
              এখনো কোনো কোর্স তৈরি করা হয়নি
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              উপরের &ldquo;নতুন কোর্স প্রস্তাব করুন&rdquo; বাটনে ক্লিক করে আপনার নতুন কোর্স অ্যাডমিন অনুমোদনের জন্য জমা দিন।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {courses.map((course, idx) => {
              const cId = course._id || course.id || course.slug;
              const isApproved = course.status === "approved" && course.isPublished;
              const isRejected = course.status === "rejected";
              const isPendingReview = !isApproved && !isRejected;
              const isTinted = idx % 2 === 1;

              return (
                <article
                  key={cId}
                  className={`lg:col-span-6 group rounded-3xl overflow-hidden border shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] transition-all duration-300 hover:border-[#2196F3] hover:-translate-y-1 flex flex-col justify-between ${
                    isTinted
                      ? "bg-[#F4F9FF] border-[#90CAF9]/80"
                      : "bg-white border-[#90CAF9]/70"
                  }`}
                >
                  <div className="p-6 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-[#0D47A1] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                          কোর্স {toBengaliNum(idx + 1)}
                        </span>
                        <span className="rounded-lg bg-[#E3F2FD] border border-[#90CAF9]/70 px-2.5 py-0.5 text-[10px] font-bold text-[#0D47A1]">
                          {course.department || course.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {isApproved && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-extrabold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>প্রকাশিত</span>
                          </span>
                        )}
                        {isPendingReview && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[10px] font-extrabold">
                            <Clock className="w-3 h-3" />
                            <span>অনুমোদনের অপেক্ষায়</span>
                          </span>
                        )}
                        {isRejected && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 text-rose-800 px-2.5 py-0.5 text-[10px] font-extrabold">
                            <XCircle className="w-3 h-3" />
                            <span>বাতিলকৃত</span>
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setEditingCourse(course);
                            setShowCourseModal(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#E3F2FD] hover:bg-[#0D47A1] text-[#0D47A1] hover:text-white px-2 py-1 text-[10px] font-bold transition cursor-pointer"
                          title="কোর্স সম্পাদনা করুন"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>সম্পাদনা</span>
                        </button>

                        <button
                          type="button"
                          disabled={isMutatingCourse}
                          onClick={() => handleDeleteCourse(cId)}
                          className="text-rose-400 hover:text-rose-600 transition cursor-pointer p-1"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-extrabold text-base sm:text-lg text-[#0D47A1] leading-snug">
                        {course.titleBn || course.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                        {course.shortDesc || course.description || "কোর্সের বিস্তারিত তথ্য..."}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 text-[11px] font-bold text-[#0D47A1]">
                      <span className="inline-flex items-center gap-1 rounded-xl bg-white border border-[#90CAF9]/70 px-2.5 py-1">
                        <Clock className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>{course.duration || "৩ মাস"}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-xl bg-white border border-[#90CAF9]/70 px-2.5 py-1">
                        <Calendar className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>{course.schedule}</span>
                      </span>
                    </div>

                    {Array.isArray(course.courseModes) && course.courseModes.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {course.courseModes.map((modeLabel) => (
                          <span
                            key={modeLabel}
                            className="inline-flex items-center gap-1 rounded-full bg-[#E3F2FD] border border-[#90CAF9]/70 px-2.5 py-0.5 text-[10px] font-extrabold text-[#0D47A1]"
                          >
                            <Users className="w-3 h-3 text-[#2196F3]" />
                            <span>{modeLabel}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    {isRejected && course.rejectionReason && (
                      <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-[11px] text-rose-800">
                        <span className="font-bold">অ্যাডমিনের মন্তব্য: </span>
                        {course.rejectionReason}
                      </div>
                    )}
                  </div>

                  <div
                    className={`px-6 py-4 border-t border-[#90CAF9]/50 flex items-center justify-between ${
                      isTinted ? "bg-white" : "bg-[#F4F9FF]/80"
                    }`}
                  >
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 block">
                        ঘণ্টাপ্রতি ফি
                      </span>
                      <span className="text-base font-extrabold text-[#0D47A1]">
                        {course.hourlyRate || course.fee}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-600">
                      আসন: {toBengaliNum(course.seats || 15)}টি
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
      )}

      {/* Assigned Batches & 1-to-1 Students Section (Overview & Students) */}
      {(showSection("overview") || showSection("students")) && (
        <div id="assigned-groups" className="card-white space-y-5 border border-[#90CAF9]/70 scroll-mt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#0D47A1] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#2196F3]" />
                <span>আমার নির্ধারিত ব্যাচ ও ১-টু-১ শিক্ষার্থী</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                অ্যাডমিন কর্তৃক বরাদ্দকৃত ব্যাচ এবং ১-টু-১ শিক্ষার্থীরা এখানে দেখা যাবে — প্রতিটি শিক্ষার্থীর সাথে সরাসরি বার্তা বিনিময় চালু রয়েছে।
              </p>
            </div>
            <span className="text-xs font-bold text-[#0D47A1] bg-[#E3F2FD] px-3 py-1 rounded-full border border-[#90CAF9]/60 self-start sm:self-auto">
              মোট: {toBengaliNum(assignedGroups.length)} টি অ্যাসাইনমেন্ট
            </span>
          </div>

          {loadingAssignedGroups ? (
            <p className="text-xs text-slate-500 py-6 text-center">ব্যাচ ও শিক্ষার্থীর তথ্য লোড হচ্ছে...</p>
          ) : assignedGroups.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#90CAF9] bg-[#F8FBFF] p-6 text-center space-y-1.5">
              <Users className="w-8 h-8 text-[#90CAF9] mx-auto" />
              <p className="text-xs font-bold text-[#0D47A1]">
                আপনার জন্য এখনও কোনো ব্যাচ বা ১-টু-১ শিক্ষার্থী বরাদ্দ করা হয়নি।
              </p>
              <p className="text-[11px] text-slate-500">
                প্রশাসন থেকে ব্যাচ বা ১-টু-১ শিক্ষার্থী নির্ধারণ করলে এখানে সাথে সাথে প্রদর্শিত হবে।
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {assignedGroups.map((group) => {
                const isOneToOne = group.type === "one_to_one";
                const studentsList = Array.isArray(group.students) ? group.students : [];
                return (
                  <div
                    key={group._id || group.id}
                    className="rounded-2xl border border-[#90CAF9]/60 bg-[#F8FBFF]/60 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            isOneToOne
                              ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                              : "bg-[#E3F2FD] text-[#0D47A1] border-[#90CAF9]/60"
                          }`}
                        >
                          {isOneToOne ? (
                            <ArrowRightLeft className="w-3 h-3" />
                          ) : (
                            <Layers className="w-3 h-3" />
                          )}
                          <span>{isOneToOne ? "১-টু-১ ক্লাস" : "ব্যাচ / গ্রুপ"}</span>
                        </span>
                        <h3 className="text-sm font-extrabold text-[#072B66] mt-1.5">
                          {isOneToOne ? (group.courseTitle || "১-টু-১ ব্যক্তিগত ক্লাস") : group.name}
                        </h3>
                        {!isOneToOne && group.courseTitle && (
                          <p className="text-xs text-slate-600 mt-0.5">{group.courseTitle}</p>
                        )}
                        {group.schedule && (
                          <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3 text-[#2196F3]" />
                            <span>{group.schedule}</span>
                          </p>
                        )}
                      </div>
                      <span className="text-[10px] font-bold text-[#0D47A1] bg-white px-2 py-1 rounded-lg border border-[#90CAF9]/50 shrink-0">
                        {toBengaliNum(studentsList.length)} জন
                      </span>
                    </div>

                    {studentsList.length === 0 ? (
                      <p className="text-[11px] text-slate-400 italic">এই ব্যাচে বর্তমানে কোনো সক্রিয় শিক্ষার্থী নেই।</p>
                    ) : (
                      <div className="space-y-2">
                        {studentsList.map((st) => {
                          const sid = st._id || st.id;
                          return (
                            <div
                              key={sid}
                              className="rounded-xl bg-white border border-[#90CAF9]/45 px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <p className="text-xs font-extrabold text-[#072B66] truncate">
                                    {st.name}
                                  </p>
                                  {st.studentId && (
                                    <span className="font-mono text-[10px] font-bold bg-[#E3F2FD] text-[#0D47A1] px-1.5 py-0.5 rounded shrink-0">
                                      {st.studentId}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-slate-500 truncate">{st.email}</p>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setViewingStudent({
                                      mode: "student",
                                      student: st,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F4F9FF] hover:bg-[#0D47A1] text-[#0D47A1] hover:text-white border border-[#90CAF9]/80 text-[11px] font-bold transition cursor-pointer"
                                  title="শিক্ষার্থীর সম্পূর্ণ প্রোফাইল ও একাডেমিক বিবরণ দেখুন"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>বিস্তারিত</span>
                                </button>
                                <Link
                                  href={`/dashboard/messages?contactId=${encodeURIComponent(sid)}`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0D47A1] hover:bg-[#072B66] text-white text-[11px] font-bold transition"
                                >
                                  <MessageSquare className="w-3 h-3 text-[#90CAF9]" />
                                  <span>বার্তা পাঠান</span>
                                </Link>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenReportModal({
                                      studentEmail: st.email,
                                      studentId: st.studentId || "0401",
                                      studentName: st.name,
                                      courseTitle: group.courseTitle || group.name || "",
                                    })
                                  }
                                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#E3F2FD] hover:bg-[#2196F3] text-[#0D47A1] hover:text-white text-[11px] font-bold transition cursor-pointer"
                                  title="মাসিক মূল্যায়ন রিপোর্ট দিন"
                                >
                                  <Award className="w-3 h-3" />
                                  <span>রিপোর্ট</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Enrolled Students Table */}
      {showSection("students") && (
      <div id="students" className="space-y-4 scroll-mt-6">
        <h2 className="text-lg font-black text-[#0D47A1]">
          তালিকাভুক্ত শিক্ষার্থীদের বিবরণ (Enrolled Students)
        </h2>

        <div className="table-wrapper">
          <table className="table-element">
            <thead className="table-head">
              <tr>
                <th className="table-th">আইডি</th>
                <th className="table-th">শিক্ষার্থীর নাম</th>
                <th className="table-th">ইমেইল</th>
                <th className="table-th">কোর্সের নাম</th>
                <th className="table-th">ভর্তির তারিখ</th>
                <th className="table-th">অগ্রগতি</th>
                <th className="table-th text-right">মাসিক মূল্যায়ন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enrollments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="table-td text-center text-slate-400 py-8">
                    এখনো কোনো শিক্ষার্থী তালিকাভুক্ত হয়নি।
                  </td>
                </tr>
              ) : (
                enrollments.map((enr) => (
                  <tr key={enr.id} className="hover:bg-slate-50/60">
                    <td className="table-td font-mono font-bold text-[#0D47A1]">
                      {enr.studentId || "—"}
                    </td>
                    <td className="table-td font-bold text-slate-800">
                      {enr.studentName}
                    </td>
                    <td className="table-td text-slate-600">{enr.studentEmail}</td>
                    <td className="table-td font-semibold text-[#0D47A1]">
                      {enr.courseTitle}
                    </td>
                    <td className="table-td text-slate-500">{enr.enrolledAt}</td>
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-[#2196F3] h-full"
                            style={{ width: `${enr.progress || 10}%` }}
                          />
                        </div>
                        <span className="font-bold text-slate-700 text-xs">
                          {enr.progress || 10}%
                        </span>
                      </div>
                    </td>
                    <td className="table-td text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setViewingStudent(
                              enr.userId
                                ? {
                                    mode: "student",
                                    student: {
                                      _id: enr.userId,
                                      name: enr.studentName,
                                      email: enr.studentEmail,
                                      studentId: enr.studentId,
                                    },
                                  }
                                : {
                                    mode: "admission",
                                    enrollment: {
                                      _id: enr.id,
                                      userName: enr.studentName,
                                      userEmail: enr.studentEmail,
                                      courseTitle: enr.courseTitle,
                                      studentId: enr.studentId,
                                    },
                                  }
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#F4F9FF] hover:bg-[#0D47A1] text-[#0D47A1] hover:text-white border border-[#90CAF9]/80 text-[11px] font-bold py-1 px-2.5 transition cursor-pointer"
                          title="শিক্ষার্থীর সম্পূর্ণ প্রোফাইল ও একাডেমিক বিবরণ দেখুন"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>বিস্তারিত</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenReportModal(enr)}
                          className="btn-accent text-[11px] py-1 px-2.5 inline-flex items-center gap-1 cursor-pointer"
                          title="এই শিক্ষার্থীর অভিভাবক মাসিক রিপোর্ট প্রদান করুন"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>রিপোর্ট দিন</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* Submitted Assignments & Grading Section */}
      {showSection("submissions") && (
      <div id="submissions" className="space-y-4 scroll-mt-6">
        <h2 className="text-lg font-black text-[#0D47A1]">
          জমা পড়া অ্যাসাইনমেন্ট ও মূল্যায়ন (Submitted Assignments)
        </h2>

        <div className="table-wrapper">
          <table className="table-element">
            <thead className="table-head">
              <tr>
                <th className="table-th">অ্যাসাইনমেন্টের নাম</th>
                <th className="table-th">শিক্ষার্থী</th>
                <th className="table-th">জমা দেওয়ার তারিখ</th>
                <th className="table-th">স্ট্যাটাস</th>
                <th className="table-th">প্রাপ্ত মার্কস</th>
                <th className="table-th text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {submissions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="table-td text-center text-slate-400 py-8">
                    এখনো কোনো অ্যাসাইনমেন্ট জমা পড়েনি।
                  </td>
                </tr>
              ) : (
                submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/60">
                    <td className="table-td font-bold text-[#0D47A1]">
                      {sub.assignmentTitle}
                    </td>
                    <td className="table-td font-semibold text-slate-800">
                      {sub.studentName}
                    </td>
                    <td className="table-td text-slate-500">{sub.submittedAt}</td>
                    <td className="table-td">
                      <span
                        className={
                          sub.status === "graded" ? "badge-success" : "badge-pending"
                        }
                      >
                        {sub.status === "graded" ? "মূল্যায়িত" : "মূল্যায়ন অপেক্ষমান"}
                      </span>
                    </td>
                    <td className="table-td font-bold text-[#2196F3]">
                      {sub.grade}
                    </td>
                    <td className="table-td text-right">
                      <button
                        onClick={() => {
                          setGradingSubId(sub.id);
                          setGradeInput(
                            sub.grade === "মূল্যায়ন অপেক্ষমান" ? "১৯/২০" : sub.grade
                          );
                          setFeedbackInput(sub.note || "");
                        }}
                        className="btn-primary text-xs px-3 py-1 cursor-pointer"
                      >
                        মার্ক দিন / এডিট
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* Modal: Shared Reusable Course Creation / Edit Form (Identical to Admin) */}
      {showCourseModal && (
        <div className="fixed inset-0 z-50 bg-[#072B66]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="w-full max-w-4xl my-6 max-h-[92vh] overflow-y-auto rounded-3xl">
            <CourseCreationForm
              mode={editingCourse ? "edit" : "create"}
              initialCourse={editingCourse}
              role="teacher"
              defaultInstructor={currentUser?.name || siteConfig.identity.founder.name}
              onSuccess={() => {
                setShowCourseModal(false);
                setEditingCourse(null);
              }}
              onCancel={() => {
                setShowCourseModal(false);
                setEditingCourse(null);
              }}
              compact
            />
          </div>
        </div>
      )}

      {/* Modal: Create Assignment */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="card-white max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200">
              <h3 className="text-base font-black text-[#0D47A1]">
                নতুন অ্যাসাইনমেন্ট দিন (Create Assignment)
              </h3>
              <button
                onClick={() => setShowAssignModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-3">
              <div className="form-group">
                <label className="form-label">কোর্স নির্বাচন করুন *</label>
                <select
                  required
                  value={assignForm.courseId}
                  onChange={(e) =>
                    setAssignForm({ ...assignForm, courseId: e.target.value })
                  }
                  className="form-select"
                >
                  <option value="">-- কোর্স সিলেক্ট করুন --</option>
                  {dropdownCourses.map((c) => (
                    <option key={c._id || c.id || c.slug} value={c._id || c.id || c.slug}>
                      {c.titleBn || c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">অ্যাসাইনমেন্টের শিরোনাম *</label>
                <input
                  type="text"
                  required
                  value={assignForm.title}
                  onChange={(e) =>
                    setAssignForm({ ...assignForm, title: e.target.value })
                  }
                  placeholder="যেমন: সূরা বাকারার শেষ দুই আয়াতের তিলাওয়াত"
                  className="form-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label">জমা দেওয়ার শেষ তারিখ</label>
                  <input
                    type="date"
                    required
                    value={assignForm.dueDate}
                    onChange={(e) =>
                      setAssignForm({ ...assignForm, dueDate: e.target.value })
                    }
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">মোট মার্কস</label>
                  <input
                    type="number"
                    value={assignForm.totalMarks}
                    onChange={(e) =>
                      setAssignForm({
                        ...assignForm,
                        totalMarks: Number(e.target.value),
                      })
                    }
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">নির্দেশনাবলি (Instructions)</label>
                <textarea
                  rows={3}
                  value={assignForm.instructions}
                  onChange={(e) =>
                    setAssignForm({
                      ...assignForm,
                      instructions: e.target.value,
                    })
                  }
                  placeholder="কীভাবে জমা দিতে হবে..."
                  className="form-textarea"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="btn-outline cursor-pointer"
                >
                  বাতিল
                </button>
                <button type="submit" className="btn-primary cursor-pointer">
                  প্রকাশ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Grading Submission */}
      {gradingSubId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="card-white max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-black text-[#0D47A1]">
              শিক্ষার্থীর কাজ মূল্যায়ন করুন
            </h3>

            <div className="form-group">
              <label className="form-label">প্রাপ্ত মার্কস / গ্রেড *</label>
              <input
                type="text"
                value={gradeInput}
                onChange={(e) => setGradeInput(e.target.value)}
                placeholder="যেমন: ১৯/২০"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">শিক্ষকের মন্তব্য / সংশোধন</label>
              <textarea
                rows={3}
                value={feedbackInput}
                onChange={(e) => setFeedbackInput(e.target.value)}
                placeholder="মাশাল্লাহ, সুন্দর তিলাওয়াত..."
                className="form-textarea"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setGradingSubId(null)}
                className="btn-outline text-xs cursor-pointer"
              >
                বাতিল
              </button>
              <button
                onClick={() => handleSaveGrade(gradingSubId)}
                className="btn-primary text-xs cursor-pointer"
              >
                মার্ক সংরক্ষণ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Teacher Daily Check-in & Class Log */}
      {showCheckInModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-[#90CAF9] shadow-2xl p-6 space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#2196F3]" />
                <h3 className="text-base font-bold text-[#0D47A1]">
                  শিক্ষক দৈনিক চেক-ইন ও ক্লাস লগ
                </h3>
              </div>
              <button
                onClick={() => setShowCheckInModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleTeacherCheckIn} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label text-xs">তারিখ *</label>
                  <input
                    type="date"
                    required
                    value={checkInForm.date}
                    onChange={(e) => setCheckInForm({ ...checkInForm, date: e.target.value })}
                    className="form-input text-xs"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label text-xs">চেক-ইন সময় *</label>
                  <input
                    type="text"
                    required
                    value={checkInForm.checkInTime}
                    onChange={(e) => setCheckInForm({ ...checkInForm, checkInTime: e.target.value })}
                    placeholder="যেমন: ১০:১৫ AM"
                    className="form-input text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label text-xs">উপস্থিতি স্ট্যাটাস *</label>
                  <select
                    value={checkInForm.status}
                    onChange={(e) => setCheckInForm({ ...checkInForm, status: e.target.value })}
                    className="form-select text-xs"
                  >
                    <option value="present">উপস্থিত (Present)</option>
                    <option value="late">দেরিতে আগমন (Late)</option>
                    <option value="leave">অনুমোদিত ছুটি (On Leave)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label text-xs">পাঠদানের মোট সময় (ঘণ্টা)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="12"
                    value={checkInForm.durationHours}
                    onChange={(e) => setCheckInForm({ ...checkInForm, durationHours: e.target.value })}
                    className="form-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label text-xs">কোর্স বা পাঠের নাম</label>
                <select
                  value={checkInForm.courseTitle}
                  onChange={(e) => setCheckInForm({ ...checkInForm, courseTitle: e.target.value })}
                  className="form-select text-xs"
                >
                  <option value="">-- কোর্স নির্বাচন করুন (বা খালি রাখুন) --</option>
                  {dropdownCourses.map((c) => (
                    <option key={c._id || c.id || c.slug} value={c.titleBn || c.title}>
                      {c.titleBn || c.title}
                    </option>
                  ))}
                  <option value="হিফজুল কুরআন ও তাজবীদ মাশক">হিফজুল কুরআন ও তাজবীদ মাশক</option>
                  <option value="সহজ নূরানী কুরআন শিক্ষা">সহজ নূরানী কুরআন শিক্ষা</option>
                  <option value="মাসনূন দুআ ও কিতাব পাঠ">মাসনূন দুআ ও কিতাব পাঠ</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label text-xs">আজকের পাঠের বিষয় (Topic)</label>
                  <input
                    type="text"
                    value={checkInForm.topic}
                    onChange={(e) => setCheckInForm({ ...checkInForm, topic: e.target.value })}
                    placeholder="যেমন: সূরা মুলক ১-১০ আয়াত মাশক"
                    className="form-input text-xs"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label text-xs">উপস্থিত শিক্ষার্থী সংখ্যা</label>
                  <input
                    type="number"
                    min="1"
                    value={checkInForm.studentCount}
                    onChange={(e) => setCheckInForm({ ...checkInForm, studentCount: e.target.value })}
                    className="form-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label text-xs">নোট বা বিশেষ মন্তব্য (ঐচ্ছিক)</label>
                <input
                  type="text"
                  value={checkInForm.notes}
                  onChange={(e) => setCheckInForm({ ...checkInForm, notes: e.target.value })}
                  placeholder="আজকের ক্লাসের অগ্রগতি বা বিশেষ নোট..."
                  className="form-input text-xs"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#90CAF9]/40">
                <button
                  type="button"
                  onClick={() => setShowCheckInModal(false)}
                  className="btn-outline text-xs py-2 px-3.5"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={checkInSubmitting}
                  className="btn-primary text-xs py-2 px-5 font-bold"
                >
                  {checkInSubmitting ? "সংরক্ষণ হচ্ছে..." : "হাজিরা ও ক্লাস লগ জমা দিন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Leave Application & Policy Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-[#90CAF9] shadow-2xl p-5 sm:p-6 space-y-4 my-8 animate-in fade-in duration-150 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3">
              <div className="flex items-center gap-2">
                <CalendarX2 className="w-5 h-5 text-amber-600" />
                <div>
                  <h3 className="text-base font-bold text-[#0D47A1]">
                    শিক্ষক ছুটির আবেদন ও প্রাতিষ্ঠানিক নীতিমালা
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    ৭ দিনের পূর্ব বিজ্ঞপ্তি নীতি ও জরুরি ছুটির আবেদন ব্যবস্থাপনা
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowLeaveModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
              <button
                type="button"
                onClick={() => setLeaveModalTab("form")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  leaveModalTab === "form"
                    ? "bg-[#0D47A1] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>নতুন আবেদন</span>
              </button>
              <button
                type="button"
                onClick={() => setLeaveModalTab("policy")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  leaveModalTab === "policy"
                    ? "bg-[#0D47A1] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>ছুটির নীতিমালা</span>
              </button>
              <button
                type="button"
                onClick={() => setLeaveModalTab("history")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  leaveModalTab === "history"
                    ? "bg-[#0D47A1] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <CalendarX2 className="w-3.5 h-3.5" />
                <span>আমার আবেদনসমূহ ({teacherLeaves.length})</span>
              </button>
            </div>

            {/* Tab 1: Leave Form */}
            {leaveModalTab === "form" && (
              <form onSubmit={handleLeaveSubmit} className="space-y-4">
                {/* 7-Day Advance Notice Checker Banner */}
                {leaveForm.startDate && (() => {
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const startD = new Date(leaveForm.startDate);
                  startD.setHours(0, 0, 0, 0);
                  const noticeDays = Math.round((startD.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                  const isUnder7Days = noticeDays < 7;

                  if (isUnder7Days && !leaveForm.isEmergency) {
                    return (
                      <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-900 animate-in fade-in">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold">৭ দিনের কম সময়ের আবেদন ({noticeDays < 0 ? "অতীতের তারিখ" : `${noticeDays} দিন পূর্বে`})</div>
                          <p className="text-[11px] text-amber-800 mt-0.5">
                            সাধারণ ছুটির জন্য কমপক্ষে ৭ দিন পূর্বে আবেদন করা আবশ্যক। জরুরি পরিস্থিতিতে আবেদন করতে নিচের <span className="font-bold underline">&ldquo;জরুরি ছুটি (Emergency Leave)&rdquo;</span> অপশনে টিক দিন এবং কারণ ব্যাখ্যা করুন।
                          </p>
                        </div>
                      </div>
                    );
                  }

                  if (!isUnder7Days) {
                    return (
                      <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-2.5 flex items-center gap-2 text-xs text-emerald-800">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>৭ দিনের পূর্ব বিজ্ঞপ্তি নীতি বজায় রয়েছে ({noticeDays} দিন পূর্বে আবেদন)।</span>
                      </div>
                    );
                  }

                  return null;
                })()}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="form-group">
                    <label className="form-label text-xs">ছুটির ধরন *</label>
                    <select
                      value={leaveForm.leaveType}
                      onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
                      className="form-select text-xs"
                      required
                    >
                      <option value="personal">ব্যক্তিগত বা পারিবারিক প্রয়োজন</option>
                      <option value="medical">অসুস্থতাজনিত ছুটি (Medical Leave)</option>
                      <option value="umrah_hajj">পবিত্র হজ্জ বা ওমরাহ পালন</option>
                      <option value="educational">শিক্ষামূলক বা প্রশিক্ষণমূলক ছুটি</option>
                      <option value="other">অন্যান্য বিশেষ প্রয়োজন</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label text-xs">বিকল্প বা বদলি শিক্ষক (ঐচ্ছিক)</label>
                    <input
                      type="text"
                      value={leaveForm.substituteTeacher}
                      onChange={(e) => setLeaveForm({ ...leaveForm, substituteTeacher: e.target.value })}
                      placeholder="যেমন: মাওলানা আব্দুর রহমান (প্রস্তাবিত)"
                      className="form-input text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="form-group">
                    <label className="form-label text-xs">ছুটি শুরুর তারিখ *</label>
                    <input
                      type="date"
                      required
                      value={leaveForm.startDate}
                      onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                      className="form-input text-xs"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label text-xs">ছুটি সমাপ্তির তারিখ *</label>
                    <input
                      type="date"
                      required
                      value={leaveForm.endDate}
                      min={leaveForm.startDate || undefined}
                      onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                      className="form-input text-xs"
                    />
                  </div>
                </div>

                {/* Days calculation badge */}
                {leaveForm.startDate && leaveForm.endDate && (
                  <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg flex items-center justify-between font-medium">
                    <span>ছুটির সময়কাল:</span>
                    <span className="font-bold text-[#0D47A1]">
                      {Math.max(
                        1,
                        Math.round(
                          (new Date(leaveForm.endDate).getTime() - new Date(leaveForm.startDate).getTime()) /
                            (1000 * 60 * 60 * 24)
                        ) + 1
                      )}{" "}
                      দিন
                    </span>
                  </div>
                )}

                {/* Emergency Leave Toggle */}
                <div className="p-3 rounded-xl border border-rose-200 bg-rose-50/60 space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={leaveForm.isEmergency}
                      onChange={(e) => setLeaveForm({ ...leaveForm, isEmergency: e.target.checked })}
                      className="w-4 h-4 text-rose-600 rounded focus:ring-rose-500 border-gray-300 cursor-pointer"
                    />
                    <span className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                      জরুরি ছুটি (Emergency Leave - ৭ দিনের কম সময়ের আকস্মিক প্রয়োজন)
                    </span>
                  </label>
                  <p className="text-[11px] text-rose-700/90 pl-6">
                    আকস্মিক অসুস্থতা বা অনিবার্য পারিবারিক জরুরি ক্ষেত্রে এটি নির্বাচন করুন।
                  </p>

                  {leaveForm.isEmergency && (
                    <div className="pt-2">
                      <label className="form-label text-xs text-rose-900">
                        জরুরি ছুটির কারণ ও পরিস্থিতি বিস্তারিত উল্লেখ করুন *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={leaveForm.emergencyReason}
                        onChange={(e) => setLeaveForm({ ...leaveForm, emergencyReason: e.target.value })}
                        placeholder="কী জরুরি পরিস্থিতির কারণে ৭ দিন পূর্বে আবেদন সম্ভব হয়নি বিস্তারিত লিখুন..."
                        className="form-textarea text-xs bg-white"
                      />
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label text-xs">ছুটির মূল কারণ ও বিস্তারিত বিবরণ *</label>
                  <textarea
                    rows={3}
                    required
                    value={leaveForm.reason}
                    onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                    placeholder="ছুটির সুনির্দিষ্ট কারণ ও প্রেক্ষাপট লিখুন..."
                    className="form-textarea text-xs"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#90CAF9]/40">
                  <button
                    type="button"
                    onClick={() => setShowLeaveModal(false)}
                    className="btn-outline text-xs py-2 px-3.5"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    disabled={leaveFormSubmitting}
                    className="btn-primary text-xs py-2 px-5 font-bold"
                  >
                    {leaveFormSubmitting ? "আবেদন জমা হচ্ছে..." : "ছুটির আবেদন জমা দিন"}
                  </button>
                </div>
              </form>
            )}

            {/* Tab 2: Leave Policy Guidelines */}
            {leaveModalTab === "policy" && (
              <div className="space-y-3.5 text-xs text-slate-700">
                <div className="p-3.5 bg-[#E3F2FD]/50 border border-[#90CAF9] rounded-xl">
                  <h4 className="font-bold text-sm text-[#0D47A1] mb-1 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-[#2196F3]" />
                    {siteConfig.documents.teacherLeavePolicyHeadingBn}
                  </h4>
                  <p className="text-slate-600">
                    আমাদের ইনস্টিটিউটের বিশ্বব্যাপী শিক্ষার্থীদের নিয়মিত পাঠদান ও পাঠ্যক্রমের ধারাবাহিকতা বজায় রাখতে সম্মানিত শিক্ষকবৃন্দকে নিম্নলিখিত নীতিমালা অনুসরণের অনুরোধ করা হচ্ছে:
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1">
                    <div className="font-bold text-[#0D47A1] flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#2196F3]" />
                      ১. ৭ দিনের অগ্রিম নোটিশ নীতি
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      যেকোনো পূর্বপরিকল্পিত বা সাধারণ ছুটির আবেদন ছুটি শুরুর ন্যূনতম ৭ দিন পূর্বে জমা দিতে হবে। এতে শিক্ষার্থীদের নোটিশ ও ক্লাস রুটিন সমন্বয় সহজ হয়।
                    </p>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-rose-200 shadow-2xs space-y-1">
                    <div className="font-bold text-rose-800 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-rose-600" />
                      ২. জরুরি ছুটির ব্যতিক্রম
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      আকস্মিক গুরুতর অসুস্থতা, পরিবারের জরুরি সংকট বা দুর্ঘটনার ক্ষেত্রে জরুরি ছুটি প্রযোজ্য। এক্ষেত্রে উপযুক্ত কারণ উল্লেখ করতে হবে।
                    </p>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1">
                    <div className="font-bold text-[#0D47A1] flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-[#2196F3]" />
                      ৩. বিকল্প/বদলি শিক্ষক ব্যবস্থা
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      ছুটিকালীন সময়ে শিক্ষার্থীদের ক্লাস যাতে বন্ধ না থাকে, সেজন্য সম্ভব হলে সহকর্মী শিক্ষকের সাথে আলোচনা সাপেক্ষে বদলি শিক্ষকের নাম প্রস্তাব করুন।
                    </p>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-emerald-200 shadow-2xs space-y-1">
                    <div className="font-bold text-emerald-800 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ৪. প্রশাসনিক অনুমোদন ও ট্র্যাকিং
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      ছুটির আবেদন সাবমিট করার পর প্রশাসন তা পর্যালোচনা করে সিদ্ধান্ত জানাবে। অনুমোদিত হলে ড্যাশবোর্ডে স্ট্যাটাস &lsquo;অনুমোদিত&rsquo; প্রদর্শিত হবে।
                    </p>
                  </div>
                </div>

                <div className="pt-2 text-right">
                  <button
                    type="button"
                    onClick={() => setLeaveModalTab("form")}
                    className="btn-accent text-xs py-2 px-4"
                  >
                    আবেদন ফর্মে ফিরে যান
                  </button>
                </div>
              </div>
            )}

            {/* Tab 3: Leave Application History */}
            {leaveModalTab === "history" && (
              <div className="space-y-3">
                {loadingTeacherLeaves ? (
                  <div className="text-center py-8 text-slate-400 text-xs">
                    ছুটির তথ্য লোড হচ্ছে...
                  </div>
                ) : teacherLeaves.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <CalendarX2 className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    <p className="text-xs font-semibold text-slate-600">
                      আপনার কোনো ছুটির আবেদন পাওয়া যায়নি।
                    </p>
                    <button
                      type="button"
                      onClick={() => setLeaveModalTab("form")}
                      className="btn-primary text-xs py-1.5 px-3 mt-3"
                    >
                      নতুন ছুটির আবেদন করুন
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
                    {teacherLeaves.map((leave) => {
                      const lid = leave._id || leave.id;
                      const typeLabel =
                        leave.leaveType === "medical"
                          ? "অসুস্থতাজনিত"
                          : leave.leaveType === "umrah_hajj"
                          ? "হজ্জ / ওমরাহ"
                          : leave.leaveType === "educational"
                          ? "শিক্ষামূলক"
                          : leave.leaveType === "other"
                          ? "অন্যান্য"
                          : "ব্যক্তিগত / পারিবারিক";

                      return (
                        <div
                          key={lid}
                          className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100/80 transition space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-[#0D47A1]">
                                {typeLabel}
                              </span>
                              {leave.isEmergency && (
                                <span className="text-[10px] bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full font-bold">
                                  🚨 জরুরি ছুটি
                                </span>
                              )}
                              <span className="text-xs text-slate-500 font-mono">
                                {leave.startDate} হতে {leave.endDate} ({leave.daysCount} দিন)
                              </span>
                            </div>

                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                leave.status === "approved"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : leave.status === "rejected"
                                  ? "bg-rose-100 text-rose-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {leave.status === "approved"
                                ? "অনুমোদিত"
                                : leave.status === "rejected"
                                ? "প্রত্যাখ্যাত"
                                : "অপেক্ষমাণ"}
                            </span>
                          </div>

                          <p className="text-xs text-slate-700 leading-relaxed">
                            <span className="font-semibold text-slate-500">কারণ:</span> {leave.reason}
                          </p>

                          {leave.substituteTeacher && (
                            <div className="text-[11px] text-slate-600">
                              <span className="font-semibold text-slate-500">প্রস্তাবিত বদলি শিক্ষক:</span>{" "}
                              {leave.substituteTeacher}
                            </div>
                          )}

                          {leave.adminRemarks && (
                            <div className="text-[11px] bg-white p-2 rounded-lg border border-slate-200 text-slate-700">
                              <span className="font-bold text-[#0D47A1]">প্রশাসনিক মন্তব্য:</span>{" "}
                              {leave.adminRemarks}
                            </div>
                          )}

                          {leave.status === "pending" && (
                            <div className="text-right pt-1">
                              <button
                                type="button"
                                onClick={() => handleCancelLeave(lid)}
                                className="text-[11px] font-bold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer"
                              >
                                আবেদন বাতিল করুন
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Monthly Progress Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full border border-[#90CAF9] shadow-2xl p-5 sm:p-6 space-y-4 my-8 animate-in fade-in duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600" />
                <div>
                  <h3 className="text-base font-bold text-[#0D47A1]">
                    অভিভাবক মাসিক অগ্রগতি পত্র জারি (Parent Monthly Report)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    শিক্ষার্থীর তাজবীদ, হিফজ, হোমওয়ার্ক ও সার্বিক মূল্যায়ন রেকর্ড প্রস্তুত করুন
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReportSubmit} className="space-y-3.5">
              {/* Student selection */}
              <div className="form-group">
                <label className="form-label text-xs">শিক্ষার্থী নির্বাচন করুন *</label>
                <select
                  required
                  value={reportForm.studentEmail}
                  onChange={(e) => {
                    const sel = enrollments.find((enr) => enr.studentEmail === e.target.value);
                    if (sel) {
                      setReportForm({
                        ...reportForm,
                        studentEmail: sel.studentEmail,
                        studentId: sel.studentId || "0401",
                        studentName: sel.studentName,
                        courseTitle: sel.courseTitle,
                      });
                    } else {
                      setReportForm({ ...reportForm, studentEmail: e.target.value });
                    }
                  }}
                  className="form-select text-xs"
                >
                  <option value="">-- শিক্ষার্থী নির্বাচন করুন --</option>
                  {enrollments.map((enr) => (
                    <option key={enr.id} value={enr.studentEmail}>
                      {enr.studentName} (ID: {enr.studentId || "—"}) — {enr.courseTitle}
                    </option>
                  ))}
                </select>
              </div>

              {/* Student info summary */}
              {reportForm.studentEmail && (
                <div className="bg-[#E3F2FD]/50 p-2.5 rounded-xl border border-[#90CAF9]/50 text-xs flex justify-between items-center text-slate-700">
                  <div>
                    <span className="font-semibold text-slate-500">নাম:</span> {reportForm.studentName}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-500">আইডি:</span>{" "}
                    <span className="font-mono font-bold text-[#0D47A1]">{reportForm.studentId}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-500">কোর্স:</span> {reportForm.courseTitle}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label text-xs">মূল্যায়নের মাস *</label>
                  <input
                    type="text"
                    required
                    value={reportForm.month}
                    onChange={(e) => setReportForm({ ...reportForm, month: e.target.value })}
                    placeholder="যেমন: নভেম্বর ২০২৬"
                    className="form-input text-xs"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label text-xs">উপস্থিতির হার (%)</label>
                  <input
                    type="text"
                    value={reportForm.attendanceRate}
                    onChange={(e) => setReportForm({ ...reportForm, attendanceRate: e.target.value })}
                    placeholder="যেমন: ৯২%"
                    className="form-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label text-xs">মোট পরিচালিত ক্লাস</label>
                  <input
                    type="number"
                    min="1"
                    value={reportForm.totalClasses}
                    onChange={(e) => {
                      const tot = Number(e.target.value) || 1;
                      const att = Number(reportForm.attendedClasses) || 0;
                      const rate = `${Math.min(100, Math.round((att / tot) * 100))}%`;
                      setReportForm({ ...reportForm, totalClasses: e.target.value, attendanceRate: rate });
                    }}
                    className="form-input text-xs font-mono"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label text-xs">উপস্থিত ক্লাস সংখ্যা</label>
                  <input
                    type="number"
                    min="0"
                    value={reportForm.attendedClasses}
                    onChange={(e) => {
                      const att = Number(e.target.value) || 0;
                      const tot = Number(reportForm.totalClasses) || 1;
                      const rate = `${Math.min(100, Math.round((att / tot) * 100))}%`;
                      setReportForm({ ...reportForm, attendedClasses: e.target.value, attendanceRate: rate });
                    }}
                    className="form-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label text-xs">তাজবীদ ও মাখরাজ মান *</label>
                  <select
                    value={reportForm.tajweedAccuracy}
                    onChange={(e) => setReportForm({ ...reportForm, tajweedAccuracy: e.target.value })}
                    className="form-select text-xs"
                  >
                    <option value="উন্নত (Excellent)">উন্নত (Excellent)</option>
                    <option value="সন্তোষজনক (Good)">সন্তোষজনক (Good)</option>
                    <option value="অগ্রগতিশীল (Improving)">অগ্রগতিশীল (Improving)</option>
                    <option value="বিশেষ যত্ন প্রয়োজন (Needs Practice)">বিশেষ যত্ন প্রয়োজন (Needs Practice)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label text-xs">সার্বিক গ্রেড (মাকাম) *</label>
                  <select
                    value={reportForm.overallGrade}
                    onChange={(e) => setReportForm({ ...reportForm, overallGrade: e.target.value })}
                    className="form-select text-xs"
                  >
                    <option value="মুমতায (A+)">মুমতায (A+)</option>
                    <option value="জায়্যিদ জিদ্দান (A)">জায়্যিদ জিদ্দান (A)</option>
                    <option value="জায়্যিদ (B)">জায়্যিদ (B)</option>
                    <option value="মাকবুল (C)">মাকবুল (C)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label text-xs">চলতি মাসের হিফজ ও পাঠ অগ্রগতি (সুরার নাম / পারা)</label>
                <input
                  type="text"
                  value={reportForm.hifzRevision}
                  onChange={(e) => setReportForm({ ...reportForm, hifzRevision: e.target.value })}
                  placeholder="যেমন: সূরা মুলক ১-৩০ আয়াত মুখস্থ ও সূরা ওয়াকিয়াহ রিভিশন..."
                  className="form-input text-xs"
                />
              </div>

              <div className="form-group">
                <label className="form-label text-xs">শিক্ষকের মূল্যায়ন ও অভিভাবকের প্রতি পরামর্শ *</label>
                <textarea
                  rows={3}
                  required
                  value={reportForm.teacherRemarks}
                  onChange={(e) => setReportForm({ ...reportForm, teacherRemarks: e.target.value })}
                  placeholder="শিক্ষার্থীর আগ্রহ, তিলাওয়াত মান এবং বাসায় অনুশীলনের দিকনির্দেশনা..."
                  className="form-textarea text-xs"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#90CAF9]/40">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="btn-outline text-xs py-2 px-3.5"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={reportSubmitting}
                  className="btn-primary text-xs py-2 px-5 font-bold"
                >
                  {reportSubmitting ? "জারি হচ্ছে..." : "অফিসিয়াল রিপোর্ট জারি করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Read-Only Full Student Details Modal (Shared with Admin) */}
      <StudentDetailsModal
        mode={viewingStudent?.mode || "student"}
        student={viewingStudent?.student || null}
        enrollment={viewingStudent?.enrollment || null}
        isOpen={Boolean(viewingStudent)}
        onClose={() => setViewingStudent(null)}
      />
    </div>
  );
}
