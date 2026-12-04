"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Briefcase,
  CheckCircle2,
  Clock,
  Send,
  Award,
  FileText,
  Upload,
  ShieldCheck,
  Quote,
  X,
  Link2,
  Loader2,
  ExternalLink,
  Trash2,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  Mail,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl } from "@/lib/api-client";
import { validateEmailSyntax, toBengaliDigits } from "@/lib/email-validation";

// Alphabetical / Neutral dial codes (no country prioritized at top)
export const COUNTRY_DIAL_CODES = [
  { code: "+61", label: "🇦🇺 +61 (Australia)" },
  { code: "+973", label: "🇧🇭 +973 (Bahrain)" },
  { code: "+880", label: "🇧🇩 +880 (Bangladesh)" },
  { code: "+20", label: "🇪🇬 +20 (Egypt)" },
  { code: "+33", label: "🇫🇷 +33 (France)" },
  { code: "+49", label: "🇩🇪 +49 (Germany)" },
  { code: "+91", label: "🇮🇳 +91 (India)" },
  { code: "+353", label: "🇮🇪 +353 (Ireland)" },
  { code: "+39", label: "🇮🇹 +39 (Italy)" },
  { code: "+81", label: "🇯🇵 +81 (Japan)" },
  { code: "+965", label: "🇰🇼 +965 (Kuwait)" },
  { code: "+60", label: "🇲🇾 +60 (Malaysia)" },
  { code: "+31", label: "🇳🇱 +31 (Netherlands)" },
  { code: "+64", label: "🇳🇿 +64 (New Zealand)" },
  { code: "+968", label: "🇴🇲 +968 (Oman)" },
  { code: "+92", label: "🇵🇰 +92 (Pakistan)" },
  { code: "+974", label: "🇶🇦 +974 (Qatar)" },
  { code: "+966", label: "🇸🇦 +966 (Saudi Arabia)" },
  { code: "+65", label: "🇸🇬 +65 (Singapore)" },
  { code: "+27", label: "🇿🇦 +27 (South Africa)" },
  { code: "+82", label: "🇰🇷 +82 (South Korea)" },
  { code: "+34", label: "🇪🇸 +34 (Spain)" },
  { code: "+46", label: "🇸🇪 +46 (Sweden)" },
  { code: "+41", label: "🇨🇭 +41 (Switzerland)" },
  { code: "+90", label: "🇹🇷 +90 (Turkey)" },
  { code: "+971", label: "🇦🇪 +971 (UAE)" },
  { code: "+44", label: "🇬🇧 +44 (UK)" },
  { code: "+1", label: "🇺🇸 +1 (USA / Canada)" },
];

export const COUNTRIES_LIST = [
  { id: "afghanistan", nameBn: "আফগানিস্তান (Afghanistan)" },
  { id: "albania", nameBn: "আলবেনিয়া (Albania)" },
  { id: "algeria", nameBn: "আলজেরিয়া (Algeria)" },
  { id: "argentina", nameBn: "আর্জেন্টিনা (Argentina)" },
  { id: "australia", nameBn: "অস্ট্রেলিয়া (Australia)" },
  { id: "austria", nameBn: "অস্ট্রিয়া (Austria)" },
  { id: "azerbaijan", nameBn: "আজারবাইজান (Azerbaijan)" },
  { id: "bahrain", nameBn: "বাহরাইন (Bahrain)" },
  { id: "bangladesh", nameBn: "বাংলাদেশ (Bangladesh)" },
  { id: "belgium", nameBn: "বেলজিয়াম (Belgium)" },
  { id: "bhutan", nameBn: "ভুটান (Bhutan)" },
  { id: "brazil", nameBn: "ব্রাজিল (Brazil)" },
  { id: "brunei", nameBn: "ব্রুনাই (Brunei)" },
  { id: "canada", nameBn: "কানাডা (Canada)" },
  { id: "china", nameBn: "চীন (China)" },
  { id: "cyprus", nameBn: "সাইপ্রাস (Cyprus)" },
  { id: "denmark", nameBn: "ডেনমার্ক (Denmark)" },
  { id: "egypt", nameBn: "মিশর (Egypt)" },
  { id: "finland", nameBn: "ফিনল্যান্ড (Finland)" },
  { id: "france", nameBn: "ফ্রান্স (France)" },
  { id: "germany", nameBn: "জার্মানি (Germany)" },
  { id: "greece", nameBn: "গ্রিস (Greece)" },
  { id: "hong_kong", nameBn: "হংকং (Hong Kong)" },
  { id: "india", nameBn: "ভারত (India)" },
  { id: "indonesia", nameBn: "ইন্দোনেশিয়া (Indonesia)" },
  { id: "iran", nameBn: "ইরান (Iran)" },
  { id: "iraq", nameBn: "ইরাক (Iraq)" },
  { id: "ireland", nameBn: "আয়ারল্যান্ড (Ireland)" },
  { id: "italy", nameBn: "ইতালি (Italy)" },
  { id: "japan", nameBn: "জাপান (Japan)" },
  { id: "jordan", nameBn: "জর্ডান (Jordan)" },
  { id: "kenya", nameBn: "কেনিয়া (Kenya)" },
  { id: "kuwait", nameBn: "কুয়েত (Kuwait)" },
  { id: "lebanon", nameBn: "লেবানন (Lebanon)" },
  { id: "libya", nameBn: "লিবিয়া (Libya)" },
  { id: "malaysia", nameBn: "মালয়েশিয়া (Malaysia)" },
  { id: "maldives", nameBn: "মালদ্বীপ (Maldives)" },
  { id: "morocco", nameBn: "মরক্কো (Morocco)" },
  { id: "myanmar", nameBn: "মিয়ানমার (Myanmar)" },
  { id: "nepal", nameBn: "নেপাল (Nepal)" },
  { id: "netherlands", nameBn: "নেদারল্যান্ডস (Netherlands)" },
  { id: "new_zealand", nameBn: "নিউজিল্যান্ড (New Zealand)" },
  { id: "nigeria", nameBn: "নাইজেরিয়া (Nigeria)" },
  { id: "norway", nameBn: "নরওয়ে (Norway)" },
  { id: "oman", nameBn: "ওমান (Oman)" },
  { id: "pakistan", nameBn: "পাকিস্তান (Pakistan)" },
  { id: "palestine", nameBn: "ফিলিস্তিন (Palestine)" },
  { id: "philippines", nameBn: "ফিলিপাইন (Philippines)" },
  { id: "poland", nameBn: "পোল্যান্ড (Poland)" },
  { id: "portugal", nameBn: "পর্তুগাল (Portugal)" },
  { id: "qatar", nameBn: "কাতার (Qatar)" },
  { id: "russia", nameBn: "রাশিয়া (Russia)" },
  { id: "saudi_arabia", nameBn: "সৌদি আরব (Saudi Arabia)" },
  { id: "singapore", nameBn: "সিঙ্গাপুর (Singapore)" },
  { id: "south_africa", nameBn: "দক্ষিণ আফ্রিকা (South Africa)" },
  { id: "south_korea", nameBn: "দক্ষিণ কোরিয়া (South Korea)" },
  { id: "spain", nameBn: "স্পেন (Spain)" },
  { id: "sri_lanka", nameBn: "শ্রীলঙ্কা (Sri Lanka)" },
  { id: "sweden", nameBn: "সুইডেন (Sweden)" },
  { id: "switzerland", nameBn: "সুইজারল্যান্ড (Switzerland)" },
  { id: "syria", nameBn: "সিরিয়া (Syria)" },
  { id: "thailand", nameBn: "থাইল্যান্ড (Thailand)" },
  { id: "turkey", nameBn: "তুরস্ক (Turkey)" },
  { id: "uae", nameBn: "সংযুক্ত আরব আমিরাত (United Arab Emirates)" },
  { id: "uk", nameBn: "যুক্তরাজ্য (United Kingdom)" },
  { id: "usa", nameBn: "যুক্তরাষ্ট্র (United States)" },
  { id: "yemen", nameBn: "ইয়েমেন (Yemen)" },
  { id: "other", nameBn: "অন্যান্য (Other)" },
];

export default function CareerPage() {
  const policy = siteConfig.teacherRecruitmentPolicy;

  const [formData, setFormData] = useState({
    name: "",
    fatherName: "",
    dateOfBirth: "",
    countryCode: "", // Neutral default
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    nationality: "",
    countryOfResidence: "", // Neutral, no pre-selection
    countryOther: "",
    idType: "nid",
    idNumber: "",
    qualification:
      siteConfig.teacherQualifications?.[6] || "দাওরায়ে হাদীস (কওমি মাদরাসা)",
    fieldOfStudy: siteConfig.fieldsOfStudy?.[0] || "কুরআন ও কিরাত",
    institutionAttended: "",
    languages: "বাংলা, ইংরেজি",
    department: "কুরআন শিক্ষা বিভাগ",
    experience: "৩-৫ বছর",
    photoType: "upload",
    photoUrl: "",
    photoPublicId: "",
    cvType: "upload",
    cvUrl: "",
    cvPublicId: "",
    cvFileName: "",
    cvFileSize: null,
    certificatesType: "upload",
    certificatesUrl: "",
    certificatesPublicId: "",
    certificatesFileName: "",
    hoursAvailable: "২–৪ ঘণ্টা",
    devices: ["ল্যাপটপ", "হেডফোন / মাইক্রোফোন"],
    internetQuality: "ভালো",
    environment: "হ্যাঁ, নিরিবিলি পরিবেশ রয়েছে।",
    techSkills: ["Zoom / Google Meet পরিচালনা", "স্ক্রিন শেয়ারিং"],
    specialSkills: [
      "কুরআন তিলাওয়াত ও তাজবিদ শিক্ষা",
      "শিক্ষার্থীদের ব্যক্তিগতভাবে পাঠদান ও দিকনির্দেশনা",
    ],
    multiculturalComfort: "হ্যাঁ",
    policyAgreed: true,
  });

  const [driveCvUrl, setDriveCvUrl] = useState("");
  const [uploadedCv, setUploadedCv] = useState(null);
  const [uploadingCv, setUploadingCv] = useState(false);
  const cvFileInputRef = useRef(null);

  const [drivePhotoUrl, setDrivePhotoUrl] = useState("");
  const [uploadedPhoto, setUploadedPhoto] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const photoFileInputRef = useRef(null);

  const [driveCertUrl, setDriveCertUrl] = useState("");
  const [uploadedCert, setUploadedCert] = useState(null);
  const [uploadingCert, setUploadingCert] = useState(false);
  const certFileInputRef = useRef(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);

  // Account Password & Email OTP Verification state
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpSentEmail, setOtpSentEmail] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setInterval(() => {
      setResendSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendSeconds]);

  const emailSyntax = validateEmailSyntax(formData.email);

  const handleSendTeacherOtp = async () => {
    const check = validateEmailSyntax(formData.email);
    if (!check.isValid) {
      toast.error(check.message || "অনুগ্রহ করে একটি সঠিক ও বৈধ ইমেইল ঠিকানা দিন।");
      return;
    }

    setSendingOtp(true);
    try {
      const res = await fetch(buildApiUrl("/api/teacher-applications/send-otp"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: check.normalized,
          name: formData.name.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setOtpSent(true);
        setOtpSentEmail(check.normalized);
        setOtpCode("");
        setResendSeconds(60);
        toast.success(
          data.message || "আপনার ইমেইলে ৬-ডিজিটের ভেরিফিকেশন কোড পাঠানো হয়েছে!"
        );
      } else {
        if (data.retryAfterSeconds) setResendSeconds(data.retryAfterSeconds);
        toast.error(data.message || "ভেরিফিকেশন কোড পাঠাতে ব্যর্থ হয়েছে।");
      }
    } catch {
      toast.error("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setSendingOtp(false);
    }
  };

  const MAX_CV_FILE_BYTES = 5 * 1024 * 1024;

  const handleCvModeSwitch = (mode) => {
    setFormData((prev) => ({
      ...prev,
      cvType: mode,
    }));
  };

  const handleCvFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileNameLower = (file.name || "").toLowerCase();
    const isPdf =
      file.type === "application/pdf" || fileNameLower.endsWith(".pdf");
    const isDoc =
      file.type === "application/msword" ||
      file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      /\.(docx?)$/i.test(fileNameLower);

    if (!isPdf && !isDoc) {
      toast.error(
        "শুধুমাত্র পিডিএফ (.pdf) অথবা ওয়ার্ড (.doc, .docx) ফাইল আপলোড করা যাবে।"
      );
      e.target.value = "";
      return;
    }

    if (file.size > MAX_CV_FILE_BYTES) {
      toast.error("সিভি ফাইলের আকার সর্বোচ্চ ৫ মেগাবাইটের মধ্যে হতে হবে।");
      e.target.value = "";
      return;
    }

    setUploadingCv(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const rawResult =
          typeof reader.result === "string" ? reader.result : "";

        const res = await fetch(buildApiUrl("/api/teacher-applications/upload-cv"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileData: rawResult,
            fileName: file.name,
            fileSize: file.size,
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && data.url) {
          const uploadedMeta = {
            url: data.url,
            publicId: data.publicId || "",
            fileName: data.fileName || file.name,
            fileSize: data.fileSize || file.size,
            isDoc,
          };
          setUploadedCv(uploadedMeta);
          setFormData((prev) => ({
            ...prev,
            cvType: "upload",
            cvUrl: uploadedMeta.url,
            cvPublicId: uploadedMeta.publicId,
            cvFileName: uploadedMeta.fileName,
            cvFileSize: uploadedMeta.fileSize,
          }));
          toast.success("জীবনবৃত্তান্ত / সিভি ফাইল সফলভাবে আপলোড হয়েছে!");
        } else {
          toast.error(data.message || "সিভি ফাইল আপলোড করতে সমস্যা হয়েছে।");
          if (cvFileInputRef.current) cvFileInputRef.current.value = "";
        }
      } catch {
        toast.error(
          "সিভি আপলোডে নেটওয়ার্ক ত্রুটি হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
        );
        if (cvFileInputRef.current) cvFileInputRef.current.value = "";
      } finally {
        setUploadingCv(false);
      }
    };
    reader.onerror = () => {
      setUploadingCv(false);
      toast.error("ফাইল পড়তে সমস্যা হয়েছে।");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveUploadedCv = () => {
    setUploadedCv(null);
    setFormData((prev) => ({
      ...prev,
      cvUrl: "",
      cvPublicId: "",
      cvFileName: "",
      cvFileSize: null,
    }));
    if (cvFileInputRef.current) {
      cvFileInputRef.current.value = "";
    }
  };

  // Profile Photo Handlers
  const handlePhotoModeSwitch = (mode) => {
    setFormData((prev) => ({ ...prev, photoType: mode }));
  };

  const handlePhotoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedMimes = ["image/jpeg", "image/png", "image/webp"];
    const isAllowedExt = /\.(jpe?g|png|webp)$/i.test(file.name);
    if (!allowedMimes.includes(file.type) && !isAllowedExt) {
      toast.error(
        "শুধুমাত্র .jpg, .jpeg, .png অথবা .webp ফরম্যাটের ছবি আপলোড করা যাবে।"
      );
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("ছবির আকার সর্বোচ্চ ৫ মেগাবাইটের মধ্যে হতে হবে।");
      e.target.value = "";
      return;
    }

    setUploadingPhoto(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const fileData = typeof reader.result === "string" ? reader.result : "";
        const res = await fetch(buildApiUrl("/api/teacher-applications/upload-photo"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileData,
            fileName: file.name,
            fileSize: file.size,
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && data.url) {
          const meta = {
            url: data.url,
            publicId: data.publicId || "",
            fileName: data.fileName || file.name,
          };
          setUploadedPhoto(meta);
          setFormData((prev) => ({
            ...prev,
            photoType: "upload",
            photoUrl: meta.url,
            photoPublicId: meta.publicId,
          }));
          toast.success("প্রোফাইল ছবি সফলভাবে আপলোড হয়েছে!");
        } else {
          toast.error(
            data.message || "প্রোফাইল ছবি আপলোড করতে সমস্যা হয়েছে।"
          );
          if (photoFileInputRef.current) photoFileInputRef.current.value = "";
        }
      } catch {
        toast.error("ছবি আপলোডে নেটওয়ার্ক সমস্যা হয়েছে।");
        if (photoFileInputRef.current) photoFileInputRef.current.value = "";
      } finally {
        setUploadingPhoto(false);
      }
    };
    reader.onerror = () => {
      setUploadingPhoto(false);
      toast.error("ফাইল পড়তে সমস্যা হয়েছে।");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveUploadedPhoto = () => {
    setUploadedPhoto(null);
    setFormData((prev) => ({
      ...prev,
      photoUrl: "",
      photoPublicId: "",
    }));
    if (photoFileInputRef.current) photoFileInputRef.current.value = "";
  };

  // Certificate / Ijazah Handlers
  const handleCertModeSwitch = (mode) => {
    setFormData((prev) => ({ ...prev, certificatesType: mode }));
  };

  const handleCertFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    const isImage =
      ["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      /\.(jpe?g|png|webp)$/i.test(file.name);

    if (!isPdf && !isImage) {
      toast.error(
        "শুধুমাত্র .pdf, .jpg, .jpeg অথবা .png ফরম্যাটের সনদ আপলোড করা যাবে।"
      );
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("সনদপত্রের আকার সর্বোচ্চ ১০ মেগাবাইটের মধ্যে হতে হবে।");
      e.target.value = "";
      return;
    }

    setUploadingCert(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const fileData = typeof reader.result === "string" ? reader.result : "";
        const res = await fetch(
          buildApiUrl("/api/teacher-applications/upload-certificate"),
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fileData,
              fileName: file.name,
              fileSize: file.size,
            }),
          }
        );

        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && data.url) {
          const meta = {
            url: data.url,
            publicId: data.publicId || "",
            fileName: data.fileName || file.name,
            resourceType: data.resourceType || (isPdf ? "raw" : "image"),
          };
          setUploadedCert(meta);
          setFormData((prev) => ({
            ...prev,
            certificatesType: "upload",
            certificatesUrl: meta.url,
            certificatesPublicId: meta.publicId,
            certificatesFileName: meta.fileName,
          }));
          toast.success("সনদপত্র সফলভাবে আপলোড হয়েছে!");
        } else {
          toast.error(data.message || "সনদপত্র আপলোড করতে সমস্যা হয়েছে।");
          if (certFileInputRef.current) certFileInputRef.current.value = "";
        }
      } catch {
        toast.error("সনদ আপলোডে নেটওয়ার্ক সমস্যা হয়েছে।");
        if (certFileInputRef.current) certFileInputRef.current.value = "";
      } finally {
        setUploadingCert(false);
      }
    };
    reader.onerror = () => {
      setUploadingCert(false);
      toast.error("ফাইল পড়তে সমস্যা হয়েছে।");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveUploadedCert = () => {
    setUploadedCert(null);
    setFormData((prev) => ({
      ...prev,
      certificatesUrl: "",
      certificatesPublicId: "",
      certificatesFileName: "",
    }));
    if (certFileInputRef.current) certFileInputRef.current.value = "";
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "email") {
      const normalizedNext = String(value || "").trim().toLowerCase();
      if (otpSent && normalizedNext !== otpSentEmail) {
        setOtpSent(false);
        setOtpCode("");
      }
    }
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleMultiSelectToggle = (field, item) => {
    setFormData((prev) => {
      const currentList = Array.isArray(prev[field]) ? prev[field] : [];
      if (currentList.includes(item)) {
        return { ...prev, [field]: currentList.filter((x) => x !== item) };
      } else {
        return { ...prev, [field]: [...currentList, item] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error("অনুগ্রহ করে আপনার নাম এবং ইমেইল ঠিকানা পূরণ করুন।");
      return;
    }

    const emailCheck = validateEmailSyntax(formData.email);
    if (!emailCheck.isValid) {
      toast.error(emailCheck.message || "অনুগ্রহ করে একটি সঠিক ও বৈধ ইমেইল ঠিকানা দিন।");
      return;
    }

    if (!formData.password || formData.password.length < 6) {
      toast.error("শিক্ষক অ্যাকাউন্টের জন্য কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("পাসওয়ার্ড এবং নিশ্চিত পাসওয়ার্ড মিলছে না।");
      return;
    }

    const cleanOtp = otpCode.replace(/\D/g, "").slice(0, 6);
    if (!otpSent || emailCheck.normalized !== otpSentEmail || cleanOtp.length !== 6) {
      toast.error(
        "আবেদন জমা দেওয়ার আগে অনুগ্রহ করে ইমেইলে ভেরিফিকেশন কোড পাঠিয়ে ৬-ডিজিটের ওটিপি কোডটি দিন।"
      );
      return;
    }

    if (!formData.countryCode || !formData.phone.trim()) {
      toast.error(
        "অনুগ্রহ করে কান্ট্রি কোড নির্বাচন করুন এবং মোবাইল নম্বর পূরণ করুন।"
      );
      return;
    }

    if (!formData.countryOfResidence) {
      toast.error("অনুগ্রহ করে আপনার বর্তমানে বসবাসের দেশ নির্বাচন করুন।");
      return;
    }

    if (
      (formData.countryOfResidence === "other" ||
        formData.countryOfResidence.includes("অন্যান্য")) &&
      !formData.countryOther.trim()
    ) {
      toast.error("অনুগ্রহ করে আপনার দেশের নাম লিখুন।");
      return;
    }

    if (uploadingCv) {
      toast.info(
        "সিভি ফাইল আপলোড শেষ হওয়া পর্যন্ত অনুগ্রহ করে অপেক্ষা করুন।"
      );
      return;
    }

    if (uploadingPhoto) {
      toast.info(
        "প্রোফাইল ছবি আপলোড শেষ হওয়া পর্যন্ত অনুগ্রহ করে অপেক্ষা করুন।"
      );
      return;
    }

    if (uploadingCert) {
      toast.info("সনদপত্র আপলোড শেষ হওয়া পর্যন্ত অনুগ্রহ করে অপেক্ষা করুন।");
      return;
    }

    const activeCvType =
      formData.cvType === "upload" || formData.cvType === "pdf"
        ? "upload"
        : "drive";
    const resolvedCvUrl =
      activeCvType === "upload" ? uploadedCv?.url || "" : driveCvUrl.trim();

    if (!resolvedCvUrl) {
      toast.error(
        activeCvType === "upload"
          ? "অনুগ্রহ করে আপনার জীবনবৃত্তান্ত / সিভি (.pdf, .doc, .docx) ফাইল আপলোড করুন অথবা Google Drive লিংক দিন।"
          : "অনুগ্রহ করে আপনার সিভির Google Drive লিংক প্রদান করুন।"
      );
      return;
    }

    if (activeCvType === "drive") {
      try {
        const parsed = new URL(resolvedCvUrl);
        if (!["http:", "https:"].includes(parsed.protocol)) {
          throw new Error("invalid");
        }
      } catch {
        toast.error(
          "অনুগ্রহ করে একটি বৈধ Google Drive / সিভি লিংক (https://...) দিন।"
        );
        return;
      }
    }

    const activePhotoType = formData.photoType === "upload" ? "upload" : "url";
    const resolvedPhotoUrl =
      activePhotoType === "upload"
        ? uploadedPhoto?.url || ""
        : drivePhotoUrl.trim();

    const activeCertType =
      formData.certificatesType === "upload" ? "upload" : "url";
    const resolvedCertUrl =
      activeCertType === "upload"
        ? uploadedCert?.url || ""
        : driveCertUrl.trim();

    if (!formData.policyAgreed) {
      toast.error("শিক্ষক নিয়োগ নীতিমালা ও আচরণবিধিতে সম্মত হওয়া আবশ্যক।");
      return;
    }

    const fullPhone = `${formData.countryCode} ${formData.phone.trim()}`;
    const resolvedCountry =
      formData.countryOfResidence === "other" ||
        formData.countryOfResidence.includes("অন্যান্য")
        ? formData.countryOther.trim()
        : formData.countryOfResidence;

    const { confirmPassword: _omitConfirmPassword, ...safeFormData } = formData;
    const payload = {
      ...safeFormData,
      email: emailCheck.normalized,
      otpCode: cleanOtp,
      countryCode: formData.countryCode,
      phoneNumber: formData.phone.trim(),
      phone: fullPhone,
      countryOfResidence: resolvedCountry,
      countryOther: formData.countryOther ? formData.countryOther.trim() : null,
      photoType: activePhotoType,
      photoUrl: resolvedPhotoUrl,
      photoPublicId:
        activePhotoType === "upload" ? uploadedPhoto?.publicId || "" : "",
      cvType: activeCvType,
      cvUrl: resolvedCvUrl,
      cvPublicId: activeCvType === "upload" ? uploadedCv?.publicId || "" : "",
      cvFileName: activeCvType === "upload" ? uploadedCv?.fileName || "" : "",
      cvFileSize:
        activeCvType === "upload" ? uploadedCv?.fileSize || null : null,
      certificatesType: activeCertType,
      certificatesUrl: resolvedCertUrl,
      certificatesPublicId:
        activeCertType === "upload" ? uploadedCert?.publicId || "" : "",
      certificatesFileName:
        activeCertType === "upload" ? uploadedCert?.fileName || "" : "",
    };

    setSubmitting(true);
    try {
      const res = await fetch(buildApiUrl("/api/teacher-applications"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSubmitted(true);
        toast.success(data.message || "শিক্ষক আবেদন সফলভাবে গৃহীত হয়েছে!");
      } else {
        toast.error(data.message || "আবেদন জমা দিতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Submission error:", err);
      toast.error(
        "আবেদন জমা দিতে নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F9FF] via-white to-[#E3F2FD]/40 font-bornomala">
      {/* UPPER ARCHITECTURAL HERO HEADER */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white pt-12 pb-28 sm:pt-16 sm:pb-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-lattice"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-[#2196F3]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-10 h-64 w-64 rounded-full bg-[#90CAF9]/15 blur-3xl"
        />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs font-bold text-[#90CAF9] mb-4">
            <Briefcase className="w-3.5 h-3.5" />
            <span>আন্তর্জাতিক শিক্ষক নিয়োগ ২০২৬</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.2] text-white">
            {siteConfig.identity.name.shortBn}-এ{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#90CAF9] to-white">
              আন্তর্জাতিক শিক্ষক
            </span>{" "}
            হিসেবে যুক্ত হোন
          </h1>

          <p className="mt-4 text-xs sm:text-base text-[#E3F2FD]/90 max-w-2xl mx-auto leading-relaxed">
            বিশ্বের বিভিন্ন প্রান্তের মুসলিম শিক্ষার্থীদের বিশুদ্ধ কুরআন,
            তাজবীদ, হিফজ ও ইসলামিক স্টাডিজ শিক্ষাদানে অভিজ্ঞ ও যোগ্য
            শিক্ষক-শিক্ষিকাদের নিকট থেকে আবেদন আহ্বান করা হচ্ছে।
          </p>
        </div>
      </section>

      {/* OVERLAPPING 3 BENEFIT FEATURE CARDS */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex items-start gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0">
              <Award className="w-6 h-6 text-[#2196F3]" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0D47A1]">
                সম্মানজনক আন্তর্জাতিক হাদিয়া
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                মেধার মূল্যায়নে আকর্ষণীয় ঘণ্টাপ্রতি ও মাসিক হাদিয়া এবং
                আন্তর্জাতিক পাঠদানের সুযোগ।
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex items-start gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6 text-[#2196F3]" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0D47A1]">
                ১০০% অনলাইন নমনীয় সময়সূচি
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                আধুনিক ডিজিটাল ক্লাস প্ল্যাটফর্মে ঘরে বসেই সুবিধাজনক সময়ে দেশি ও
                প্রবাসী শিক্ষার্থীদের পাঠদান।
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] flex items-start gap-4 transition-transform duration-200 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#0D47A1] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-[#90CAF9]" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0D47A1]">
                প্রাতিষ্ঠানিক শিক্ষক আইডি (0203+)
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                অনুমোদনের সাথে সাথে ইউনিক শিক্ষক আইডি এবং ক্লাস হাজিরা ও পাঠ
                পরিচালনার ডিজিটাল ড্যাশবোর্ড।
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CENTERED FULL-FEATURED APPLICATION FORM */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="rounded-3xl bg-white border border-[#90CAF9]/80 overflow-hidden shadow-[0_22px_55px_-15px_rgba(13,71,161,0.14)]">
          {/* Top Accent Bar */}
          <div className="h-2 bg-gradient-to-r from-[#072B66] via-[#2196F3] to-[#0D47A1]" />

          <div className="p-6 sm:p-10">
            {submitted ? (
              <div className="text-center py-12 space-y-4 max-w-lg mx-auto">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 border border-emerald-300 rounded-full flex items-center justify-center mx-auto shadow-xs">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h2 className="text-2xl font-extrabold text-[#0D47A1]">
                  আবেদন সফলভাবে গৃহীত হয়েছে!
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  আলহামদুলিল্লাহ, আপনার ইমেইল যাচাইকরণসহ শিক্ষক আবেদন আমাদের অ্যাকাডেমিক
                  পর্যালোচনা প্যানেলে জমা হয়েছে। অ্যাডমিন অনুমোদন সম্পন্ন করার সাথে সাথে
                  আপনার শিক্ষক অ্যাকাউন্ট ও আইডি সক্রিয় হবে এবং আপনি আপনার দেওয়া ইমেইল ও
                  পাসওয়ার্ড দিয়ে সরাসরি শিক্ষক ড্যাশবোর্ডে লগইন করতে পারবেন।
                </p>
                <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => setSubmitted(false)}
                    className="btn-outline"
                  >
                    আরেকটি আবেদন জমা দিন
                  </button>
                  <Link href="/" className="btn-primary">
                    হোম পেজে ফিরে যান
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Form Header */}
                <div className="border-b border-[#90CAF9]/50 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F2FD] border border-[#90CAF9]/70 px-3 py-1 text-[11px] font-bold text-[#0D47A1]">
                      <GraduationCap className="w-3.5 h-3.5 text-[#2196F3]" />
                      <span>আন্তর্জাতিক শিক্ষক আবেদন পোর্টাল</span>
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D47A1] mt-2.5">
                      আন্তর্জাতিক শিক্ষক আবেদন ফরম
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">
                      দেশি ও আন্তর্জাতিক প্রার্থীরা সঠিক তথ্য দিয়ে নিচের ফরমটি
                      পূরণ করুন। লাল তারকা (*) চিহ্নিত ক্ষেত্রগুলো আবশ্যক।
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowPolicyModal(true)}
                    className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl bg-[#F4F9FF] hover:bg-[#E3F2FD] border border-[#90CAF9] px-4 py-2.5 text-xs font-bold text-[#0D47A1] transition cursor-pointer shrink-0"
                  >
                    <FileText className="w-4 h-4 text-[#2196F3]" />
                    <span>শিক্ষক নিয়োগনীতি পড়ুন</span>
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-9">
                  {/* SECTION A: Personal Identity */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2.5 border-b border-[#90CAF9]/40 pb-2.5">
                      <span className="w-7 h-7 rounded-lg bg-[#0D47A1] text-white text-xs font-extrabold flex items-center justify-center">
                        ০১
                      </span>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#0D47A1]">
                        ব্যক্তিগত ও যোগাযোগ সংক্রান্ত তথ্য
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="form-group">
                        <label className="form-label">
                          পূর্ণ নাম (সার্টিফিকেট অনুযায়ী) *
                        </label>
                        <input
                          name="name"
                          type="text"
                          required
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="যেমন: হাফেজ মাওলানা আব্দুর রহমান"
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">পিতার নাম</label>
                        <input
                          name="fatherName"
                          type="text"
                          value={formData.fatherName}
                          onChange={handleChange}
                          placeholder="পিতার নাম লিখুন"
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="form-group">
                        <label className="form-label">জন্ম তারিখ *</label>
                        <input
                          name="dateOfBirth"
                          type="date"
                          required
                          value={formData.dateOfBirth}
                          onChange={handleChange}
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">ইমেইল ঠিকানা (ভেরিফিকেশন আবশ্যক) *</label>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            name="email"
                            type="email"
                            required
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="teacher@gmail.com"
                            className="form-input flex-1"
                          />
                          <button
                            type="button"
                            disabled={!emailSyntax.isValid || sendingOtp || resendSeconds > 0}
                            onClick={handleSendTeacherOtp}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] text-white px-4 py-2.5 text-xs font-bold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                          >
                            {sendingOtp ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>পাঠানো হচ্ছে...</span>
                              </>
                            ) : resendSeconds > 0 ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>{toBengaliDigits(resendSeconds)} সেকেন্ড</span>
                              </>
                            ) : (
                              <>
                                <Mail className="w-3.5 h-3.5" />
                                <span>{otpSent ? "পুনরায় কোড পাঠান" : "ওটিপি পাঠান"}</span>
                              </>
                            )}
                          </button>
                        </div>

                        {formData.email.trim() && !emailSyntax.isValid && (
                          <p className="mt-1.5 flex items-center gap-1 text-[11px] font-bold text-rose-600">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{emailSyntax.message}</span>
                          </p>
                        )}
                        {emailSyntax.isValid && !otpSent && (
                          <p className="mt-1.5 text-[11px] font-semibold text-[#0D47A1]">
                            আবেদন জমা দেওয়ার আগে উপরের &ldquo;ওটিপি পাঠান&rdquo; বাটনে ক্লিক করে ইমেইল যাচাই করুন।
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Email OTP Input Box (Shown after sending OTP) */}
                    {otpSent && (
                      <div className="rounded-2xl bg-[#F4F9FF] border border-[#2196F3]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#072B66]">
                            <KeyRound className="w-4 h-4 text-[#2196F3]" />
                            <span>৬-ডিজিটের ইমেইল ভেরিফিকেশন কোড *</span>
                          </div>
                          <p className="text-[11px] text-slate-600">
                            <strong className="font-ubuntu-sans text-[#0D47A1]">{otpSentEmail}</strong>{" "}
                            ঠিকানায় পাঠানো ৬-ডিজিটের কোডটি লিখুন।
                          </p>
                        </div>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          required
                          value={otpCode}
                          onChange={(e) =>
                            setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                          }
                          placeholder="০০০০০০"
                          className="w-full sm:w-44 text-center tracking-[0.4em] text-lg font-black py-2 px-3 rounded-xl border-2 border-[#90CAF9] bg-white text-[#072B66] focus:outline-none focus:border-[#2196F3] font-ubuntu-sans"
                        />
                      </div>
                    )}

                    {/* Teacher Account Password Setup */}
                    <div className="rounded-2xl bg-[#F8FBFF] border border-[#90CAF9]/70 p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-[#2196F3]" />
                        <span className="text-xs sm:text-sm font-extrabold text-[#072B66]">
                          শিক্ষক ড্যাশবোর্ড অ্যাকাউন্টের পাসওয়ার্ড নির্ধারণ করুন
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="form-group">
                          <label className="form-label">
                            পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *
                          </label>
                          <div className="relative">
                            <input
                              name="password"
                              type={showPassword ? "text" : "password"}
                              required
                              minLength={6}
                              autoComplete="new-password"
                              value={formData.password}
                              onChange={handleChange}
                              placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড লিখুন"
                              className="form-input pr-10"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0D47A1] cursor-pointer"
                              aria-label="পাসওয়ার্ড দেখুন"
                            >
                              {showPassword ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="form-group">
                          <label className="form-label">পাসওয়ার্ড নিশ্চিত করুন *</label>
                          <input
                            name="confirmPassword"
                            type={showPassword ? "text" : "password"}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="পাসওয়ার্ড পুনরায় লিখুন"
                            className={`form-input ${
                              formData.confirmPassword &&
                              formData.password !== formData.confirmPassword
                                ? "border-rose-400"
                                : ""
                            }`}
                          />
                          {formData.confirmPassword &&
                            formData.password !== formData.confirmPassword && (
                              <span className="text-[11px] font-bold text-rose-600 mt-1 block">
                                পাসওয়ার্ড দুটি মিলছে না।
                              </span>
                            )}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        অ্যাডমিন আপনার আবেদন অনুমোদন করলে এই ইমেইল ও পাসওয়ার্ড দিয়ে আপনার শিক্ষক অ্যাকাউন্ট স্বয়ংক্রিয়ভাবে চালু হয়ে যাবে।
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="form-group">
                        <label className="form-label">
                          মোবাইল / হোয়াটসঅ্যাপ নম্বর *
                        </label>
                        <div className="flex rounded-xl overflow-hidden border border-[#90CAF9] focus-within:border-[#2196F3] focus-within:ring-2 focus-within:ring-[#2196F3]/20 bg-white transition shadow-2xs">
                          <select
                            name="countryCode"
                            required
                            value={formData.countryCode}
                            onChange={handleChange}
                            className="bg-[#F4F9FF] border-r border-[#90CAF9] px-2.5 sm:px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#0D47A1] focus:outline-none shrink-0 max-w-[145px] sm:max-w-[175px] cursor-pointer"
                          >
                            <option value="" disabled>
                              কোড নির্বাচন
                            </option>
                            {COUNTRY_DIAL_CODES.map((item) => (
                              <option key={item.code} value={item.code}>
                                {item.label}
                              </option>
                            ))}
                          </select>
                          <input
                            name="phone"
                            type="tel"
                            required
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="স্থানীয় নম্বর লিখুন"
                            className="flex-1 min-w-0 px-3 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                          />
                        </div>
                        <span className="text-[11px] text-slate-500 mt-1 block">
                          কান্ট্রি কোড নির্বাচন করুন এবং স্থানীয় মোবাইল নম্বর
                          লিখুন
                        </span>
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          বর্তমানে বসবাসের দেশ *
                        </label>
                        <select
                          name="countryOfResidence"
                          required
                          value={formData.countryOfResidence}
                          onChange={handleChange}
                          className="form-select cursor-pointer"
                        >
                          <option value="" disabled>
                            -- দেশ নির্বাচন করুন --
                          </option>
                          {COUNTRIES_LIST.map((c) => (
                            <option key={c.id} value={c.nameBn}>
                              {c.nameBn}
                            </option>
                          ))}
                        </select>
                        {(formData.countryOfResidence === "other" ||
                          formData.countryOfResidence.includes(
                            "অন্যান্য"
                          )) && (
                            <div className="mt-2.5">
                              <input
                                type="text"
                                name="countryOther"
                                required
                                value={formData.countryOther}
                                onChange={handleChange}
                                placeholder="আপনার দেশের নাম বাংলায় বা ইংরেজিতে লিখুন *"
                                className="form-input text-xs"
                              />
                            </div>
                          )}
                        <span className="text-[11px] text-slate-500 mt-1 block">
                          তালিকায় না পেলে &lsquo;অন্যান্য&rsquo; নির্বাচন করে টাইপ
                          করুন
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div className="form-group">
                        <label className="form-label">জাতীয়তা *</label>
                        <input
                          name="nationality"
                          type="text"
                          required
                          value={formData.nationality}
                          onChange={handleChange}
                          placeholder="যেমন: বাংলাদেশী / প্রবাসী"
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          পরিচয়পত্রের ধরন *
                        </label>
                        <select
                          name="idType"
                          value={formData.idType}
                          onChange={handleChange}
                          className="form-select"
                        >
                          <option value="nid">জাতীয় পরিচয়পত্র</option>
                          <option value="passport">পাসপোর্ট</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          {formData.idType === "nid"
                            ? "এনআইডি নম্বর *"
                            : "পাসপোর্ট নম্বর *"}
                        </label>
                        <input
                          name="idNumber"
                          type="text"
                          required
                          value={formData.idNumber}
                          onChange={handleChange}
                          placeholder={
                            formData.idType === "nid"
                              ? "NID নম্বর দিন"
                              : "পাসপোর্ট নম্বর দিন"
                          }
                          className="form-input"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SECTION B: Academic Qualification & Department */}
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center gap-2.5 border-b border-[#90CAF9]/40 pb-2.5">
                      <span className="w-7 h-7 rounded-lg bg-[#0D47A1] text-white text-xs font-extrabold flex items-center justify-center">
                        ০২
                      </span>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#0D47A1]">
                        শিক্ষাগত যোগ্যতা ও পাঠদানের বিভাগ
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="form-group">
                        <label className="form-label">
                          সর্বোচ্চ শিক্ষাগত যোগ্যতা *
                        </label>
                        <select
                          name="qualification"
                          value={formData.qualification}
                          onChange={handleChange}
                          className="form-select"
                        >
                          {siteConfig.teacherQualifications.map((q, idx) => (
                            <option key={idx} value={q}>
                              {q}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          সংশ্লিষ্ট পাঠের ক্ষেত্র *
                        </label>
                        <select
                          name="fieldOfStudy"
                          value={formData.fieldOfStudy}
                          onChange={handleChange}
                          className="form-select"
                        >
                          {siteConfig.fieldsOfStudy.map((f, idx) => (
                            <option key={idx} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div className="form-group">
                        <label className="form-label">
                          যে প্রতিষ্ঠানে অধ্যয়ন করেছেন
                        </label>
                        <input
                          name="institutionAttended"
                          type="text"
                          value={formData.institutionAttended}
                          onChange={handleChange}
                          placeholder="মাদরাসা বা বিশ্ববিদ্যালয়ের নাম"
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          আবেদনের বিভাগ *
                        </label>
                        <select
                          name="department"
                          value={formData.department}
                          onChange={handleChange}
                          className="form-select font-bold text-[#0D47A1]"
                        >
                          {siteConfig.departments.map((d) => (
                            <option key={d.id} value={d.nameBn}>
                              {d.nameBn}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          ভাষাগত দক্ষতা *
                        </label>
                        <input
                          name="languages"
                          type="text"
                          value={formData.languages}
                          onChange={handleChange}
                          placeholder="যেমন: বাংলা, ইংরেজি, আরবি"
                          className="form-input"
                        />
                      </div>
                    </div>

                    {/* Dual-Mode CV / Resume Submission */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/80 space-y-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div>
                          <label className="form-label mb-0 text-xs sm:text-sm font-extrabold text-[#0D47A1]">
                            জীবনবৃত্তান্ত / সিভি জমা দিন (CV / Resume) *
                          </label>
                          <p className="text-[11px] text-slate-500">
                            সরাসরি PDF, DOC বা DOCX ফাইল আপলোড করুন অথবা
                            Google Drive লিংক পেস্ট করুন
                          </p>
                        </div>

                        <div className="inline-flex bg-white p-1 rounded-xl border border-[#90CAF9]/80 self-start sm:self-auto shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCvModeSwitch("upload")}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${formData.cvType === "upload" ||
                                formData.cvType === "pdf"
                                ? "bg-[#0D47A1] text-white shadow-2xs"
                                : "text-[#0D47A1] hover:bg-[#E3F2FD]"
                              }`}
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>ফাইল আপলোড (PDF / Word)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCvModeSwitch("drive")}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${formData.cvType === "drive"
                                ? "bg-[#0D47A1] text-white shadow-2xs"
                                : "text-[#0D47A1] hover:bg-[#E3F2FD]"
                              }`}
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            <span>Google Drive লিংক</span>
                          </button>
                        </div>
                      </div>

                      {formData.cvType === "upload" ||
                        formData.cvType === "pdf" ? (
                        <div>
                          {uploadedCv ? (
                            <div className="bg-white rounded-xl border border-emerald-300 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                                  <FileText className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <p className="text-xs font-bold text-[#0D47A1] truncate">
                                      {uploadedCv.fileName}
                                    </p>
                                    <span className="text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                                      {uploadedCv.isDoc ? "Word DOC" : "PDF"}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>
                                      সিভি ফাইল আপলোড সম্পন্ন
                                      {uploadedCv.fileSize
                                        ? ` (${(
                                          uploadedCv.fileSize /
                                          1024 /
                                          1024
                                        ).toFixed(2)} MB)`
                                        : ""}
                                    </span>
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <a
                                  href={uploadedCv.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn-outline py-1 px-2.5 text-[11px]"
                                >
                                  <span>প্রিভিউ / ডাউনলোড</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                                <button
                                  type="button"
                                  onClick={handleRemoveUploadedCv}
                                  className="btn-danger py-1 px-2.5 text-[11px]"
                                  title="ফাইল সরান"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>পরিবর্তন</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <label
                              className={`block rounded-xl border-2 border-dashed border-[#90CAF9] bg-white hover:bg-[#E3F2FD]/30 p-5 text-center transition ${uploadingCv
                                  ? "opacity-75 cursor-wait"
                                  : "cursor-pointer"
                                }`}
                            >
                              <input
                                ref={cvFileInputRef}
                                type="file"
                                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                disabled={uploadingCv}
                                onChange={handleCvFileChange}
                                className="hidden"
                              />
                              <div className="flex flex-col items-center gap-1.5">
                                {uploadingCv ? (
                                  <>
                                    <Loader2 className="w-7 h-7 text-[#2196F3] animate-spin" />
                                    <span className="text-xs font-bold text-[#0D47A1]">
                                      আপনার সিভি ফাইল আপলোড হচ্ছে...
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] border border-[#90CAF9] text-[#2196F3] flex items-center justify-center">
                                      <Upload className="w-5 h-5" />
                                    </div>
                                    <span className="text-xs font-bold text-[#0D47A1]">
                                      সিভি ফাইল (.pdf, .doc, .docx) নির্বাচন
                                      করতে এখানে ক্লিক করুন
                                    </span>
                                    <span className="text-[11px] text-slate-500">
                                      PDF, DOC অথবা DOCX ফরম্যাট গ্রহণযোগ্য •
                                      সর্বোচ্চ ফাইল সাইজ ৫ MB
                                    </span>
                                  </>
                                )}
                              </div>
                            </label>
                          )}
                        </div>
                      ) : (
                        <div className="form-group mb-0">
                          <input
                            name="driveCvUrl"
                            type="url"
                            required={formData.cvType === "drive"}
                            value={driveCvUrl}
                            onChange={(e) => setDriveCvUrl(e.target.value)}
                            placeholder="https://drive.google.com/file/d/... (পাবলিক ভিউ অ্যাক্সেস নিশ্চিত করুন)"
                            className="form-input bg-white"
                          />
                          <p className="text-[11px] text-slate-500 mt-1">
                            Google Drive লিংকে &ldquo;Anyone with the link can
                            view&rdquo; চালু রাখুন।
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Photo & Certificates in a clean 2-column grid on desktop */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Dual-Mode Profile Photo Upload / URL */}
                      <div className="p-4 sm:p-5 rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/80 space-y-3.5 flex flex-col justify-between">
                        <div className="space-y-2.5">
                          <div>
                            <label className="form-label mb-0 text-xs sm:text-sm font-extrabold text-[#0D47A1]">
                              অফিশিয়াল প্রোফাইল ছবি (Teacher Photo)
                            </label>
                            <p className="text-[11px] text-slate-500">
                              পাসপোর্ট সাইজ ছবি আপলোড করুন অথবা লিংক দিন
                            </p>
                          </div>

                          <div className="inline-flex bg-white p-1 rounded-xl border border-[#90CAF9]/80">
                            <button
                              type="button"
                              onClick={() => handlePhotoModeSwitch("upload")}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${formData.photoType === "upload"
                                  ? "bg-[#0D47A1] text-white shadow-2xs"
                                  : "text-[#0D47A1] hover:bg-[#E3F2FD]"
                                }`}
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>ছবি আপলোড</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePhotoModeSwitch("url")}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${formData.photoType === "url"
                                  ? "bg-[#0D47A1] text-white shadow-2xs"
                                  : "text-[#0D47A1] hover:bg-[#E3F2FD]"
                                }`}
                            >
                              <Link2 className="w-3.5 h-3.5" />
                              <span>ড্রাইভ লিংক</span>
                            </button>
                          </div>
                        </div>

                        {formData.photoType === "upload" ? (
                          <div>
                            {uploadedPhoto ? (
                              <div className="bg-white rounded-xl border border-emerald-300 p-3 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <img
                                    src={uploadedPhoto.url}
                                    alt="Uploaded Teacher Photo"
                                    className="w-11 h-11 rounded-lg object-cover border border-emerald-300 shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-[#0D47A1] truncate">
                                      {uploadedPhoto.fileName}
                                    </p>
                                    <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                                      <CheckCircle2 className="w-3 h-3" />
                                      <span>আপলোড সম্পন্ন</span>
                                    </p>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={handleRemoveUploadedPhoto}
                                  className="btn-danger py-1 px-2 text-[11px] shrink-0"
                                  title="ছবি পরিবর্তন করুন"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <label
                                className={`block rounded-xl border-2 border-dashed border-[#90CAF9] bg-white hover:bg-[#E3F2FD]/30 p-4 text-center transition ${uploadingPhoto
                                    ? "opacity-75 cursor-wait"
                                    : "cursor-pointer"
                                  }`}
                              >
                                <input
                                  ref={photoFileInputRef}
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  disabled={uploadingPhoto}
                                  onChange={handlePhotoFileChange}
                                  className="hidden"
                                />
                                <div className="flex flex-col items-center gap-1">
                                  {uploadingPhoto ? (
                                    <>
                                      <Loader2 className="w-6 h-6 text-[#2196F3] animate-spin" />
                                      <span className="text-xs font-bold text-[#0D47A1]">
                                        ছবি আপলোড হচ্ছে...
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <Upload className="w-5 h-5 text-[#2196F3]" />
                                      <span className="text-xs font-bold text-[#0D47A1]">
                                        ছবি নির্বাচন করুন (.jpg, .png)
                                      </span>
                                      <span className="text-[10px] text-slate-500">
                                        সর্বোচ্চ ৫ MB
                                      </span>
                                    </>
                                  )}
                                </div>
                              </label>
                            )}
                          </div>
                        ) : (
                          <div className="form-group mb-0">
                            <input
                              name="drivePhotoUrl"
                              type="url"
                              value={drivePhotoUrl}
                              onChange={(e) => setDrivePhotoUrl(e.target.value)}
                              placeholder="https://... (ছবি বা ড্রাইভ লিংক)"
                              className="form-input bg-white text-xs"
                            />
                          </div>
                        )}
                      </div>

                      {/* Dual-Mode Certificates & Ijazah Upload / URL */}
                      <div className="p-4 sm:p-5 rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/80 space-y-3.5 flex flex-col justify-between">
                        <div className="space-y-2.5">
                          <div>
                            <label className="form-label mb-0 text-xs sm:text-sm font-extrabold text-[#0D47A1]">
                              সনদপত্র ও ইজাযত (Certificates)
                            </label>
                            <p className="text-[11px] text-slate-500">
                              সার্টিফিকেট PDF বা ছবি আপলোড করুন বা লিংক দিন
                            </p>
                          </div>

                          <div className="inline-flex bg-white p-1 rounded-xl border border-[#90CAF9]/80">
                            <button
                              type="button"
                              onClick={() => handleCertModeSwitch("upload")}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${formData.certificatesType === "upload"
                                  ? "bg-[#0D47A1] text-white shadow-2xs"
                                  : "text-[#0D47A1] hover:bg-[#E3F2FD]"
                                }`}
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>সনদ আপলোড</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCertModeSwitch("url")}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${formData.certificatesType === "url"
                                  ? "bg-[#0D47A1] text-white shadow-2xs"
                                  : "text-[#0D47A1] hover:bg-[#E3F2FD]"
                                }`}
                            >
                              <Link2 className="w-3.5 h-3.5" />
                              <span>ড্রাইভ লিংক</span>
                            </button>
                          </div>
                        </div>

                        {formData.certificatesType === "upload" ? (
                          <div>
                            {uploadedCert ? (
                              <div className="bg-white rounded-xl border border-emerald-300 p-3 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                                    <Award className="w-4 h-4" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-[#0D47A1] truncate">
                                      {uploadedCert.fileName}
                                    </p>
                                    <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                                      <CheckCircle2 className="w-3 h-3" />
                                      <span>আপলোড সম্পন্ন</span>
                                    </p>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={handleRemoveUploadedCert}
                                  className="btn-danger py-1 px-2 text-[11px] shrink-0"
                                  title="সনদ পরিবর্তন করুন"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <label
                                className={`block rounded-xl border-2 border-dashed border-[#90CAF9] bg-white hover:bg-[#E3F2FD]/30 p-4 text-center transition ${uploadingCert
                                    ? "opacity-75 cursor-wait"
                                    : "cursor-pointer"
                                  }`}
                              >
                                <input
                                  ref={certFileInputRef}
                                  type="file"
                                  accept="application/pdf,.pdf,image/jpeg,image/png,image/webp"
                                  disabled={uploadingCert}
                                  onChange={handleCertFileChange}
                                  className="hidden"
                                />
                                <div className="flex flex-col items-center gap-1">
                                  {uploadingCert ? (
                                    <>
                                      <Loader2 className="w-6 h-6 text-[#2196F3] animate-spin" />
                                      <span className="text-xs font-bold text-[#0D47A1]">
                                        সনদপত্র আপলোড হচ্ছে...
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <Award className="w-5 h-5 text-[#2196F3]" />
                                      <span className="text-xs font-bold text-[#0D47A1]">
                                        সনদ নির্বাচন করুন (.pdf, .jpg, .png)
                                      </span>
                                      <span className="text-[10px] text-slate-500">
                                        সর্বোচ্চ ১০ MB
                                      </span>
                                    </>
                                  )}
                                </div>
                              </label>
                            )}
                          </div>
                        ) : (
                          <div className="form-group mb-0">
                            <input
                              name="driveCertUrl"
                              type="url"
                              value={driveCertUrl}
                              onChange={(e) => setDriveCertUrl(e.target.value)}
                              placeholder="https://drive.google.com/... (সনদ লিংক)"
                              className="form-input bg-white text-xs"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* SECTION C: Teacher Readiness Questionnaire */}
                  <div className="space-y-5 pt-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#90CAF9]/40 pb-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-[#0D47A1] text-white text-xs font-extrabold flex items-center justify-center">
                          ০৩
                        </span>
                        <h3 className="text-base sm:text-lg font-extrabold text-[#0D47A1]">
                          শিক্ষক প্রস্তুতি ও অনলাইন পাঠদানের সক্ষমতা প্রশ্নাবলী
                        </h3>
                      </div>
                      <span className="text-[11px] text-[#0D47A1] bg-[#E3F2FD] border border-[#90CAF9]/70 px-3 py-0.5 rounded-full font-bold">
                        ৭টি মূল্যায়ন সূচক
                      </span>
                    </div>

                    {/* Question 1: Hours */}
                    <div className="form-group">
                      <label className="form-label">
                        ১. আপনি প্রতিদিন কত ঘণ্টা পাঠদানের জন্য সময় দিতে
                        পারবেন? *
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                        {siteConfig.teacherQuestionnaire.hoursAvailable.map(
                          (opt) => (
                            <button
                              type="button"
                              key={opt}
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  hoursAvailable: opt,
                                })
                              }
                              className={`p-2.5 rounded-xl text-xs font-bold border transition text-center cursor-pointer ${formData.hoursAvailable === opt
                                  ? "bg-[#0D47A1] text-white border-[#0D47A1] shadow-2xs"
                                  : "bg-[#F4F9FF] border-[#90CAF9]/70 text-slate-700 hover:bg-[#E3F2FD]"
                                }`}
                            >
                              {opt}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    {/* Question 2: Devices (Multi-select) */}
                    <div className="form-group">
                      <label className="form-label">
                        ২. অনলাইন ক্লাস পরিচালনার জন্য আপনার কাছে কী কী
                        ডিভাইস রয়েছে? (একাধিক নির্বাচনযোগ্য) *
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                        {siteConfig.teacherQuestionnaire.devices.map((dev) => {
                          const selected = formData.devices.includes(dev);
                          return (
                            <button
                              type="button"
                              key={dev}
                              onClick={() =>
                                handleMultiSelectToggle("devices", dev)
                              }
                              className={`p-2.5 rounded-xl text-xs font-semibold border flex items-center justify-between transition cursor-pointer ${selected
                                  ? "bg-[#E3F2FD] text-[#0D47A1] border-[#2196F3] font-bold"
                                  : "bg-white border-[#90CAF9]/70 text-slate-600 hover:bg-[#F8FBFF]"
                                }`}
                            >
                              <span>{dev}</span>
                              {selected ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3]" />
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Question 3: Internet Quality & 4: Environment */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="form-group">
                        <label className="form-label">
                          ৩. আপনার ইন্টারনেট সংযোগের মান কেমন? *
                        </label>
                        <select
                          name="internetQuality"
                          value={formData.internetQuality}
                          onChange={handleChange}
                          className="form-select"
                        >
                          {siteConfig.teacherQuestionnaire.internetQuality.map(
                            (iq) => (
                              <option key={iq} value={iq}>
                                {iq}
                              </option>
                            )
                          )}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          ৪. অনলাইন ক্লাস নেওয়ার জন্য আপনার কি নিরিবিলি
                          উপযুক্ত পরিবেশ রয়েছে? *
                        </label>
                        <select
                          name="environment"
                          value={formData.environment}
                          onChange={handleChange}
                          className="form-select"
                        >
                          {siteConfig.teacherQuestionnaire.environment.map(
                            (env) => (
                              <option key={env} value={env}>
                                {env}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </div>

                    {/* Question 5: Technical Skills (Multi-select) */}
                    <div className="form-group">
                      <label className="form-label">
                        ৫. অনলাইন পাঠদানের ক্ষেত্রে প্রযুক্তিগত দক্ষতা
                        (নির্বাচন করুন)
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {siteConfig.teacherQuestionnaire.techSkills.map(
                          (skill) => {
                            const selected =
                              formData.techSkills.includes(skill);
                            return (
                              <button
                                type="button"
                                key={skill}
                                onClick={() =>
                                  handleMultiSelectToggle("techSkills", skill)
                                }
                                className={`p-2.5 rounded-xl text-xs font-medium border flex items-center justify-between text-left transition cursor-pointer ${selected
                                    ? "bg-[#E3F2FD] text-[#0D47A1] border-[#2196F3] font-bold"
                                    : "bg-white border-[#90CAF9]/70 text-slate-600 hover:bg-[#F8FBFF]"
                                  }`}
                              >
                                <span>{skill}</span>
                                {selected && (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                                )}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>

                    {/* Question 6: Special Skills (Multi-select) */}
                    <div className="form-group">
                      <label className="form-label">
                        ৬. শিক্ষার্থীদের পাঠদানে সহায়তার জন্য বিশেষ দক্ষতা
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {siteConfig.teacherQuestionnaire.specialSkills.map(
                          (skill) => {
                            const selected =
                              formData.specialSkills.includes(skill);
                            return (
                              <button
                                type="button"
                                key={skill}
                                onClick={() =>
                                  handleMultiSelectToggle(
                                    "specialSkills",
                                    skill
                                  )
                                }
                                className={`p-2.5 rounded-xl text-xs font-medium border flex items-center justify-between text-left transition cursor-pointer ${selected
                                    ? "bg-[#E3F2FD] text-[#0D47A1] border-[#2196F3] font-bold"
                                    : "bg-white border-[#90CAF9]/70 text-slate-600 hover:bg-[#F8FBFF]"
                                  }`}
                              >
                                <span>{skill}</span>
                                {selected && (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                                )}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>

                    {/* Question 7: Multicultural Comfort */}
                    <div className="form-group">
                      <label className="form-label">
                        ৭. আপনি কি বিভিন্ন দেশের ও ভিন্ন সাংস্কৃতিক পরিবেশের
                        শিক্ষার্থীদের পাঠদান করতে স্বাচ্ছন্দ্যবোধ করেন? *
                      </label>
                      <div className="flex flex-wrap gap-2.5 pt-1">
                        {siteConfig.teacherQuestionnaire.multiculturalComfort.map(
                          (ans) => (
                            <button
                              type="button"
                              key={ans}
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  multiculturalComfort: ans,
                                })
                              }
                              className={`px-5 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${formData.multiculturalComfort === ans
                                  ? "bg-[#0D47A1] text-white border-[#0D47A1]"
                                  : "bg-white border-[#90CAF9]/70 text-slate-700 hover:bg-[#E3F2FD]"
                                }`}
                            >
                              {ans}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  {/* SECTION D: Policy Agreement & Submit Area */}
                  <div className="pt-5 border-t border-[#90CAF9]/50 space-y-5">
                    <div className="p-4 sm:p-5 bg-[#F4F9FF] border border-[#90CAF9]/80 rounded-2xl space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <label className="flex items-start gap-2.5 cursor-pointer text-xs sm:text-sm font-bold text-[#0D47A1]">
                          <input
                            name="policyAgreed"
                            type="checkbox"
                            checked={formData.policyAgreed}
                            onChange={handleChange}
                            className="w-4 h-4 rounded text-[#2196F3] focus:ring-[#90CAF9] mt-0.5 cursor-pointer"
                          />
                          <span>
                            আমি {siteConfig.identity.name.shortBn}-এর শিক্ষক
                            নিয়োগ নীতিমালা ও আচরণবিধি পড়ে সম্মতি জানাচ্ছি *
                          </span>
                        </label>

                        <button
                          type="button"
                          onClick={() => setShowPolicyModal(true)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#90CAF9] px-3 py-1.5 text-xs font-bold text-[#0D47A1] hover:bg-[#E3F2FD] self-start sm:self-auto shrink-0 cursor-pointer transition"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#2196F3]" />
                          <span>শিক্ষক নিয়োগনীতি পড়ুন</span>
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-500 pl-6">
                        আবেদন চূড়ান্তভাবে জমা দেওয়ার পূর্বে প্রতিষ্ঠানের ১০টি
                        শিক্ষক নিয়োগ মানদণ্ড ও দায়িত্বশীলতা নীতি সতর্কতার
                        সাথে পড়ে নেওয়া আবশ্যক।
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] px-9 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0D47A1]/20 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer disabled:opacity-60"
                      >
                        <Send className="w-4 h-4" />
                        <span>
                          {submitting
                            ? "আবেদন জমা হচ্ছে..."
                            : "শিক্ষক হিসেবে আবেদন জমা দিন"}
                        </span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Interactive Modal Teacher Recruitment Policy Review (Triggered from Form Button) */}
      {showPolicyModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-[#90CAF9]/80 max-w-3xl w-full space-y-5 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#90CAF9]/50">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F2FD] px-3 py-0.5 text-xs font-bold text-[#0D47A1]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>{policy.titleBn}</span>
                  </span>
                  <span className="text-xs font-bold text-[#0D47A1] bg-[#F4F9FF] px-2.5 py-0.5 rounded-full border border-[#90CAF9]/60">
                    {policy.badge}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#0D47A1]">
                  {policy.titleBn}
                </h3>
              </div>
              <button
                onClick={() => setShowPolicyModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/70 p-4 flex items-start gap-3">
              <Quote className="w-5 h-5 text-[#2196F3] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm font-medium text-[#0D47A1] leading-relaxed">
                {policy.leadStatement}
              </p>
            </div>

            <p className="text-xs sm:text-sm font-bold text-[#0D47A1]">
              {policy.leadIn}
            </p>

            <div className="space-y-2.5 max-h-[48vh] overflow-y-auto pr-1">
              {policy.points.map((pt) => (
                <div
                  key={pt.id}
                  className="flex items-start gap-3 rounded-xl bg-white border border-[#90CAF9]/50 p-3"
                >
                  <span className="w-6 h-6 rounded-lg bg-[#0D47A1] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {pt.numBn}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-700 leading-relaxed flex-1">
                    {pt.text}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#90CAF9]/40 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500">
                নীতিমালা সম্পূর্ণ পড়ে আবেদন ফরমে সম্মতি নিশ্চিত করুন।
              </span>
              <button
                type="button"
                onClick={() => {
                  setFormData((prev) => ({ ...prev, policyAgreed: true }));
                  setShowPolicyModal(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] text-white text-xs py-2.5 px-6 font-bold transition cursor-pointer"
              >
                সম্মত ও একমত
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}