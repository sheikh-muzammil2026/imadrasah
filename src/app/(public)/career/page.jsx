"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Briefcase,
  CheckCircle2,
  Clock,
  Send,
  User,
  Phone,
  Mail,
  Award,
  Globe2,
  FileText,
  Upload,
  ShieldCheck,
  HelpCircle,
  Quote,
  X,
  Link2,
  Loader2,
  ExternalLink,
  Trash2,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";

export const COUNTRY_DIAL_CODES = [
  { code: "+880", label: "🇧🇩 বাংলাদেশ (+880)" },
  { code: "+966", label: "🇸🇦 সৌদি আরব (+966)" },
  { code: "+971", label: "🇦🇪 সংযুক্ত আরব আমিরাত (+971)" },
  { code: "+974", label: "🇶🇦 কাতার (+974)" },
  { code: "+965", label: "🇰🇼 কুয়েত (+965)" },
  { code: "+968", label: "🇴🇲 ওমান (+968)" },
  { code: "+973", label: "🇧🇭 বাহরাইন (+973)" },
  { code: "+60", label: "🇲🇾 মালয়েশিয়া (+60)" },
  { code: "+65", label: "🇸🇬 সিঙ্গাপুর (+65)" },
  { code: "+44", label: "🇬🇧 যুক্তরাজ্য (+44)" },
  { code: "+1", label: "🇺🇸 যুক্তরাষ্ট্র / কানাডা (+1)" },
  { code: "+39", label: "🇮🇹 ইতালি (+39)" },
  { code: "+49", label: "🇩🇪 জার্মানি (+49)" },
  { code: "+33", label: "🇫🇷 ফ্রান্স (+33)" },
  { code: "+61", label: "🇦🇺 অস্ট্রেলিয়া (+61)" },
  { code: "+91", label: "🇮🇳 ভারত (+91)" },
  { code: "+92", label: "🇵🇰 পাকিস্তান (+92)" },
  { code: "+90", label: "🇹🇷 তুরস্ক (+90)" },
  { code: "+20", label: "🇪🇬 মিশর (+20)" },
  { code: "+81", label: "🇯🇵 জাপান (+81)" },
  { code: "+82", label: "🇰🇷 দক্ষিণ কোরিয়া (+82)" },
  { code: "+34", label: "🇪🇸 স্পেন (+34)" },
  { code: "+46", label: "🇸🇪 সুইডেন (+46)" },
  { code: "+41", label: "🇨🇭 সুইজারল্যান্ড (+41)" },
  { code: "+31", label: "🇳🇱 নেদারল্যান্ডস (+31)" },
  { code: "+353", label: "🇮🇪 আয়ারল্যান্ড (+353)" },
  { code: "+64", label: "🇳🇿 নিউজিল্যান্ড (+64)" },
  { code: "+27", label: "🇿🇦 দক্ষিণ আফ্রিকা (+27)" },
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
    countryCode: "+880",
    phone: "",
    email: "",
    nationality: "বাংলাদেশী",
    countryOfResidence: "", // Neutral, no pre-selection
    countryOther: "",
    idType: "nid", // "nid" or "passport"
    idNumber: "",
    qualification: siteConfig.teacherQualifications[6] || "দাওরায়ে হাদীস (কওমি মাদরাসা)",
    fieldOfStudy: siteConfig.fieldsOfStudy[0] || "কুরআন ও কিরাত",
    institutionAttended: "",
    languages: "বাংলা, ইংরেজি",
    department: "কুরআন শিক্ষা বিভাগ",
    experience: "৩-৫ বছর",
    photoType: "upload", // "upload" | "url"
    photoUrl: "",
    photoPublicId: "",
    cvType: "upload", // "upload" | "drive"
    cvUrl: "",
    cvPublicId: "",
    cvFileName: "",
    cvFileSize: null,
    certificatesType: "upload", // "upload" | "url"
    certificatesUrl: "",
    certificatesPublicId: "",
    certificatesFileName: "",
    // Teacher Readiness Questionnaire (Doc compliant)
    hoursAvailable: "২–৪ ঘণ্টা",
    devices: ["ল্যাপটপ", "হেডফোন / মাইক্রোফোন"],
    internetQuality: "ভালো",
    environment: "হ্যাঁ, নিরিবিলি পরিবেশ রয়েছে।",
    techSkills: ["Zoom / Google Meet পরিচালনা", "স্ক্রিন শেয়ারিং"],
    specialSkills: ["কুরআন তিলাওয়াত ও তাজবিদ শিক্ষা", "শিক্ষার্থীদের ব্যক্তিগতভাবে পাঠদান ও দিকনির্দেশনা"],
    multiculturalComfort: "হ্যাঁ",
    policyAgreed: true,
  });

  const [driveCvUrl, setDriveCvUrl] = useState("");
  const [uploadedCv, setUploadedCv] = useState(null); // { url, publicId, fileName, fileSize, isDoc }
  const [uploadingCv, setUploadingCv] = useState(false);
  const cvFileInputRef = useRef(null);

  const [drivePhotoUrl, setDrivePhotoUrl] = useState("");
  const [uploadedPhoto, setUploadedPhoto] = useState(null); // { url, publicId, fileName }
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const photoFileInputRef = useRef(null);

  const [driveCertUrl, setDriveCertUrl] = useState("");
  const [uploadedCert, setUploadedCert] = useState(null); // { url, publicId, fileName, resourceType }
  const [uploadingCert, setUploadingCert] = useState(false);
  const certFileInputRef = useRef(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);

  const MAX_CV_FILE_BYTES = 5 * 1024 * 1024; // 5MB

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
    const isPdf = file.type === "application/pdf" || fileNameLower.endsWith(".pdf");
    const isDoc =
      file.type === "application/msword" ||
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      /\.(docx?)$/i.test(fileNameLower);

    if (!isPdf && !isDoc) {
      toast.error("শুধুমাত্র পিডিএফ (.pdf) অথবা ওয়ার্ড (.doc, .docx) ফাইল আপলোড করা যাবে।");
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
        const rawResult = typeof reader.result === "string" ? reader.result : "";

        const res = await fetch("/api/teacher-applications/upload-cv", {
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
          toast.success("জীবনবৃত্তান্ত / সিভি ফাইল সফলভাবে আপলোড হয়েছে!");
        } else {
          toast.error(data.message || "সিভি ফাইল আপলোড করতে সমস্যা হয়েছে।");
          if (cvFileInputRef.current) cvFileInputRef.current.value = "";
        }
      } catch {
        toast.error("সিভি আপলোডে নেটওয়ার্ক ত্রুটি হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
        if (cvFileInputRef.current) cvFileInputRef.current.value = "";
      } finally {
        setUploadingCv(false);
      }
    };
    reader.onerror = () => {
      setUploadingCv(false);
      toast.error("ফাইল পড়তে সমস্যা হয়েছে।");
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
      toast.error("শুধুমাত্র .jpg, .jpeg, .png অথবা .webp ফরম্যাটের ছবি আপলোড করা যাবে।");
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
        const res = await fetch("/api/teacher-applications/upload-photo", {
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
          toast.success("প্রোফাইল ছবি সফলভাবে আপলোড হয়েছে!");
        } else {
          toast.error(data.message || "প্রোফাইল ছবি আপলোড করতে সমস্যা হয়েছে।");
          if (photoFileInputRef.current) photoFileInputRef.current.value = "";
        }
      } catch {
        toast.error("ছবি আপলোডে নেটওয়ার্ক সমস্যা হয়েছে।");
        if (photoFileInputRef.current) photoFileInputRef.current.value = "";
      } finally {
        setUploadingPhoto(false);
      }
    };
    reader.onerror = () => {
      setUploadingPhoto(false);
      toast.error("ফাইল পড়তে সমস্যা হয়েছে।");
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

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const isImage = ["image/jpeg", "image/png", "image/webp"].includes(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);

    if (!isPdf && !isImage) {
      toast.error("শুধুমাত্র .pdf, .jpg, .jpeg অথবা .png ফরম্যাটের সনদ আপলোড করা যাবে।");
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
        const res = await fetch("/api/teacher-applications/upload-certificate", {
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
          toast.success("সনদপত্র সফলভাবে আপলোড হয়েছে!");
        } else {
          toast.error(data.message || "সনদপত্র আপলোড করতে সমস্যা হয়েছে।");
          if (certFileInputRef.current) certFileInputRef.current.value = "";
        }
      } catch {
        toast.error("সনদ আপলোডে নেটওয়ার্ক সমস্যা হয়েছে।");
        if (certFileInputRef.current) certFileInputRef.current.value = "";
      } finally {
        setUploadingCert(false);
      }
    };
    reader.onerror = () => {
      setUploadingCert(false);
      toast.error("ফাইল পড়তে সমস্যা হয়েছে।");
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

    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      toast.error("অনুগ্রহ করে আপনার নাম, ইমেইল এবং মোবাইল নম্বর পূরণ করুন।");
      return;
    }

    if (!formData.countryOfResidence) {
      toast.error("অনুগ্রহ করে আপনার বর্তমানে বসবাসের দেশ নির্বাচন করুন।");
      return;
    }

    if (
      (formData.countryOfResidence === "other" || formData.countryOfResidence.includes("অন্যান্য")) &&
      !formData.countryOther.trim()
    ) {
      toast.error("অনুগ্রহ করে আপনার দেশের নাম লিখুন।");
      return;
    }

    if (uploadingCv) {
      toast.info("সিভি ফাইল আপলোড শেষ হওয়া পর্যন্ত অনুগ্রহ করে অপেক্ষা করুন।");
      return;
    }

    if (uploadingPhoto) {
      toast.info("প্রোফাইল ছবি আপলোড শেষ হওয়া পর্যন্ত অনুগ্রহ করে অপেক্ষা করুন।");
      return;
    }

    if (uploadingCert) {
      toast.info("সনদপত্র আপলোড শেষ হওয়া পর্যন্ত অনুগ্রহ করে অপেক্ষা করুন।");
      return;
    }

    const activeCvType =
      formData.cvType === "upload" || formData.cvType === "pdf" ? "upload" : "drive";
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
        toast.error("অনুগ্রহ করে একটি বৈধ Google Drive / সিভি লিংক (https://...) দিন।");
        return;
      }
    }

    // Resolve Photo
    const activePhotoType = formData.photoType === "upload" ? "upload" : "url";
    const resolvedPhotoUrl =
      activePhotoType === "upload" ? uploadedPhoto?.url || "" : drivePhotoUrl.trim();

    // Resolve Certificates
    const activeCertType = formData.certificatesType === "upload" ? "upload" : "url";
    const resolvedCertUrl =
      activeCertType === "upload" ? uploadedCert?.url || "" : driveCertUrl.trim();

    if (!formData.policyAgreed) {
      toast.error("শিক্ষক নিয়োগ নীতিমালা ও আচরণবিধিতে সম্মত হওয়া আবশ্যক।");
      return;
    }

    const fullPhone = `${formData.countryCode} ${formData.phone.trim()}`;
    const resolvedCountry =
      (formData.countryOfResidence === "other" || formData.countryOfResidence.includes("অন্যান্য"))
        ? formData.countryOther.trim()
        : formData.countryOfResidence;

    const payload = {
      ...formData,
      countryCode: formData.countryCode,
      phoneNumber: formData.phone.trim(),
      phone: fullPhone,
      countryOfResidence: resolvedCountry,
      countryOther: formData.countryOther ? formData.countryOther.trim() : null,
      photoType: activePhotoType,
      photoUrl: resolvedPhotoUrl,
      photoPublicId: activePhotoType === "upload" ? uploadedPhoto?.publicId || "" : "",
      cvType: activeCvType,
      cvUrl: resolvedCvUrl,
      cvPublicId: activeCvType === "upload" ? uploadedCv?.publicId || "" : "",
      cvFileName: activeCvType === "upload" ? uploadedCv?.fileName || "" : "",
      cvFileSize: activeCvType === "upload" ? uploadedCv?.fileSize || null : null,
      certificatesType: activeCertType,
      certificatesUrl: resolvedCertUrl,
      certificatesPublicId: activeCertType === "upload" ? uploadedCert?.publicId || "" : "",
      certificatesFileName: activeCertType === "upload" ? uploadedCert?.fileName || "" : "",
    };

    setSubmitting(true);
    try {
      const res = await fetch("/api/teacher-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSubmitted(true);
        toast.success(data.message || "শিক্ষক আবেদন সফলভাবে গৃহীত হয়েছে!");
      } else {
        toast.error(data.message || "আবেদন জমা দিতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Submission error:", err);
      toast.error("আবেদন জমা দিতে নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell-wide space-y-12">
      {/* Header Intro Banner */}
      <div className="page-header-block">
        <div className="section-pill mb-3">
          <Briefcase className="w-3.5 h-3.5" />
          <span>আন্তর্জাতিক শিক্ষক নিয়োগ ২০২৬</span>
        </div>

        <h1 className="page-title-main">
          {siteConfig.identity.name.shortBn}-এ আন্তর্জাতিক শিক্ষক হিসেবে যুক্ত হোন
        </h1>

        <p className="page-subtitle-muted">
          বিশ্বের বিভিন্ন প্রান্তের মুসলিম শিক্ষার্থীদের বিশুদ্ধ কুরআন, তাজবীদ, হিফজ ও ইসলামিক স্টাডিজ শিক্ষাদানে অভিজ্ঞ ও যোগ্য শিক্ষক-শিক্ষিকাদের নিকট থেকে আবেদন আহ্বান করা হচ্ছে।
        </p>
      </div>

      {/* 3 Benefit Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-white space-y-2">
          <div className="icon-box-primary">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-[#0D47A1]">সম্মানজনক আন্তর্জাতিক হাদিয়া</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            মেধার মূল্যায়নে আকর্ষণীয় ঘণ্টাপ্রতি ও মাসিক হাদিয়া এবং আন্তর্জাতিক পাঠদানের সুযোগ।
          </p>
        </div>

        <div className="card-white space-y-2">
          <div className="icon-box-primary">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-[#0D47A1]">১০০% অনলাইন নমনীয় সময়সূচি</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            আধুনিক ডিজিটাল ক্লাস প্ল্যাটফর্মে ঘরে বসেই সুবিধাজনক সময়ে দেশি ও প্রবাসী শিক্ষার্থীদের পাঠদান।
          </p>
        </div>

        <div className="card-white space-y-2">
          <div className="icon-box-primary">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-[#0D47A1]">প্রাতিষ্ঠানিক শিক্ষক আইডি (0203+)</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            অনুমোদনের সাথে সাথে ইউনিক শিক্ষক আইডি এবং ক্লাস হাজিরা ও পাঠ পরিচালনার ডিজিটাল ড্যাশবোর্ড।
          </p>
        </div>
      </div>

      {/* Main Grid: Policy Card on Left/Top + Application Form on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ===================================================================
            SECTION: Teacher Recruitment Policy (শিক্ষক নিয়োগনীতি)
            Placed in Sticky Column on desktop & Top-of-Form on mobile/tablet
            =================================================================== */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="policy-card space-y-5">
            {/* Pure Bengali Title Header & Badges */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#90CAF9]/40 pb-3">
              <div className="flex items-center gap-2">
                <span className="policy-badge font-bornomala text-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                  <span>{policy.titleBn}</span>
                </span>
                <span className="text-xs font-bold text-[#0D47A1] font-bornomala bg-[#E3F2FD] px-2 py-0.5 rounded border border-[#90CAF9]/60">
                  {policy.badge}
                </span>
              </div>
              <span className="text-xs font-bold text-[#2196F3] bg-[#E3F2FD] px-2.5 py-0.5 rounded-full font-bornomala">
                ১০টি মূলনীতি
              </span>
            </div>

            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D47A1] font-bornomala tracking-tight">
                {policy.titleBn}
              </h2>
              <p className="text-xs text-slate-500 font-bornomala">
                শিক্ষক পদপ্রার্থীদের জন্য প্রতিষ্ঠানের আনুষ্ঠানিক নির্দেশনা ও নীতিমালা
              </p>
            </div>

            {/* Introductory Statement Quote Box */}
            <div className="policy-quote font-bornomala flex items-start gap-3">
              <Quote className="w-5 h-5 text-[#2196F3] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm font-medium text-[#0D47A1] leading-relaxed">
                {policy.leadStatement}
              </p>
            </div>

            {/* Lead-in Instruction Text */}
            <p className="text-xs sm:text-sm font-bold text-[#0D47A1] font-bornomala">
              {policy.leadIn}
            </p>

            {/* 10 Numbered Policy Items (১ – ১০) */}
            <div className="space-y-2.5">
              {policy.points.map((pt) => (
                <div key={pt.id} className="policy-item font-bornomala">
                  <span className="policy-num-badge font-bornomala">
                    {pt.numBn}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-700 font-bornomala leading-relaxed flex-1">
                    {pt.text}
                  </span>
                </div>
              ))}
            </div>

            {/* Quick Helper Note */}
            <div className="pt-2 border-t border-[#90CAF9]/40 flex items-center justify-between text-xs text-slate-500 font-bornomala">
              <span>ফরমে আবেদনের আগে নিয়মাবলী প্রযোজ্য</span>
              <button
                type="button"
                onClick={() => setShowPolicyModal(true)}
                className="text-[#2196F3] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>ফুলস্ক্রিন পড়ুন</span>
              </button>
            </div>
          </div>
        </aside>

        {/* ===================================================================
            SECTION: Teacher Application Form
            =================================================================== */}
        <main className="lg:col-span-7">
          <div className="card-white">
            {submitted ? (
              <div className="text-center py-12 space-y-4 max-w-lg mx-auto">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 border border-emerald-300 rounded-full flex items-center justify-center mx-auto shadow-xs">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h2 className="text-2xl font-extrabold text-[#0D47A1] font-bornomala">
                  আবেদন সফলভাবে গৃহীত হয়েছে!
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-bornomala">
                  আলহামদুলিল্লাহ, আপনার শিক্ষক আবেদন ও তথ্য আমাদের অ্যাকাডেমিক পর্যালোচনা প্যানেলে জমা হয়েছে। আমাদের নির্বাচন কমিটি আপনার তথ্য যাচাই করে শীঘ্রই আপনার দেওয়া ইমেইলে যোগাযোগ করবে।
                </p>
                <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => setSubmitted(false)}
                    className="btn-outline font-bornomala"
                  >
                    আরেকটি আবেদন জমা দিন
                  </button>
                  <Link href="/" className="btn-primary font-bornomala">
                    হোম পেজে ফিরে যান
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="border-b border-[#90CAF9]/40 pb-4">
                  <h2 className="text-2xl font-extrabold text-[#0D47A1] font-bornomala">
                    আন্তর্জাতিক শিক্ষক আবেদন ফরম
                  </h2>
                  <p className="text-xs text-slate-600 mt-1 font-bornomala">
                    দেশি ও আন্তর্জাতিক প্রার্থীরা সঠিক তথ্য দিয়ে নিচের ফরমটি পূরণ করুন। লাল তারকা (*) চিহ্নিত ক্ষেত্রগুলো আবশ্যক।
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* SECTION A: Personal Identity */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-[#0D47A1] border-b border-[#90CAF9]/30 pb-1.5 font-bornomala">
                      ১. ব্যক্তিগত ও যোগাযোগ সংক্রান্ত তথ্য
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="form-group">
                        <label className="form-label font-bornomala">পূর্ণ নাম (সার্টিফিকেট অনুযায়ী) *</label>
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
                        <label className="form-label font-bornomala">পিতার নাম</label>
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="form-group">
                        <label className="form-label font-bornomala">জন্ম তারিখ *</label>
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
                        <label className="form-label font-bornomala">ইমেইল ঠিকানা *</label>
                        <input
                          name="email"
                          type="email"
                          required
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="teacher@example.com"
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="form-group">
                        <label className="form-label font-bornomala">মোবাইল / হোয়াটসঅ্যাপ নম্বর *</label>
                        <div className="flex rounded-xl overflow-hidden border border-[#90CAF9] focus-within:border-[#2196F3] focus-within:ring-2 focus-within:ring-[#2196F3]/20 bg-white transition shadow-2xs">
                          <select
                            name="countryCode"
                            value={formData.countryCode}
                            onChange={handleChange}
                            className="bg-slate-50 border-r border-[#90CAF9] px-2.5 sm:px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#0D47A1] focus:outline-none shrink-0 max-w-[145px] sm:max-w-[170px] cursor-pointer"
                          >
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
                            placeholder="০১XXXXXXXXX / স্থানীয় নম্বর"
                            className="flex-1 min-w-0 px-3 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                          />
                        </div>
                        <span className="text-[11px] text-slate-500 font-bornomala mt-1 block">
                          কান্ট্রি কোড নির্বাচন করুন এবং স্থানীয় মোবাইল নম্বর লিখুন
                        </span>
                      </div>

                      <div className="form-group">
                        <label className="form-label font-bornomala">বর্তমানে বসবাসের দেশ *</label>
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
                          formData.countryOfResidence.includes("অন্যান্য")) && (
                          <div className="mt-2.5">
                            <input
                              type="text"
                              name="countryOther"
                              required
                              value={formData.countryOther}
                              onChange={handleChange}
                              placeholder="আপনার দেশের নাম বাংলায় বা ইংরেজিতে লিখুন *"
                              className="form-input text-xs"
                            />
                          </div>
                        )}
                        <span className="text-[11px] text-slate-500 font-bornomala mt-1 block">
                          তালিকায় না পেলে 'অন্যান্য' নির্বাচন করে টাইপ করুন
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="form-group">
                        <label className="form-label font-bornomala">জাতীয়তা *</label>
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
                        <label className="form-label font-bornomala">পরিচয়পত্রের ধরন *</label>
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
                        <label className="form-label font-bornomala">
                          {formData.idType === "nid" ? "এনআইডি নম্বর *" : "পাসপোর্ট নম্বর *"}
                        </label>
                        <input
                          name="idNumber"
                          type="text"
                          required
                          value={formData.idNumber}
                          onChange={handleChange}
                          placeholder={formData.idType === "nid" ? "NID নম্বর দিন" : "পাসপোর্ট নম্বর দিন"}
                          className="form-input"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SECTION B: Academic Qualification & Department */}
                  <div className="space-y-4 pt-3">
                    <h3 className="text-sm font-bold text-[#0D47A1] border-b border-[#90CAF9]/30 pb-1.5 font-bornomala">
                      ২. শিক্ষাগত যোগ্যতা ও পাঠদানের বিভাগ
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="form-group">
                        <label className="form-label font-bornomala">সর্বোচ্চ শিক্ষাগত যোগ্যতা *</label>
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
                        <label className="form-label font-bornomala">সংশ্লিষ্ট পাঠের ক্ষেত্র *</label>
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

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="form-group">
                        <label className="form-label font-bornomala">যে প্রতিষ্ঠানে অধ্যয়ন করেছেন</label>
                        <input
                          name="institutionAttended"
                          type="text"
                          value={formData.institutionAttended}
                          onChange={handleChange}
                          placeholder="মাদরাসা বা বিশ্ববিদ্যালয়ের নাম"
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label font-bornomala">আবেদনের বিভাগ *</label>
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
                        <label className="form-label font-bornomala">ভাষাগত দক্ষতা *</label>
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

                    {/* Dual-Mode CV / Resume Submission (Direct File Upload: PDF/DOC/DOCX OR Google Drive URL) */}
                    <div className="p-4 rounded-xl bg-[#E3F2FD]/45 border border-[#90CAF9]/80 space-y-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div>
                          <label className="form-label font-bornomala mb-0 text-xs sm:text-sm">
                            জীবনবৃত্তান্ত / সিভি জমা দিন (CV / Resume) *
                          </label>
                          <p className="text-[11px] text-slate-500 font-bornomala">
                            সরাসরি PDF, DOC বা DOCX ফাইল আপলোড করুন অথবা Google Drive লিংক পেস্ট করুন
                          </p>
                        </div>

                        <div className="inline-flex bg-white p-1 rounded-xl border border-[#90CAF9]/80 self-start sm:self-auto shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCvModeSwitch("upload")}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer font-bornomala ${
                              formData.cvType === "upload" || formData.cvType === "pdf"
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
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer font-bornomala ${
                              formData.cvType === "drive"
                                ? "bg-[#0D47A1] text-white shadow-2xs"
                                : "text-[#0D47A1] hover:bg-[#E3F2FD]"
                            }`}
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            <span>Google Drive লিংক</span>
                          </button>
                        </div>
                      </div>

                      {formData.cvType === "upload" || formData.cvType === "pdf" ? (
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
                                        ? ` (${(uploadedCv.fileSize / 1024 / 1024).toFixed(2)} MB)`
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
                              className={`block rounded-xl border-2 border-dashed border-[#90CAF9] bg-white/85 hover:bg-white p-5 text-center transition ${
                                uploadingCv ? "opacity-75 cursor-wait" : "cursor-pointer"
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
                                    <span className="text-xs font-bold text-[#0D47A1] font-bornomala">
                                      আপনার সিভি ফাইল আপলোড হচ্ছে...
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] border border-[#90CAF9] text-[#2196F3] flex items-center justify-center">
                                      <Upload className="w-5 h-5" />
                                    </div>
                                    <span className="text-xs font-bold text-[#0D47A1] font-bornomala">
                                      সিভি ফাইল (.pdf, .doc, .docx) নির্বাচন করতে এখানে ক্লিক করুন
                                    </span>
                                    <span className="text-[11px] text-slate-500 font-bornomala">
                                      PDF, DOC অথবা DOCX ফরম্যাট গ্রহণযোগ্য • সর্বোচ্চ ফাইল সাইজ ৫ MB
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
                          <p className="text-[11px] text-slate-500 mt-1 font-bornomala">
                            Google Drive লিংকে &ldquo;Anyone with the link can view&rdquo; চালু রাখুন।
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Dual-Mode Profile Photo Upload / URL */}
                    <div className="p-4 rounded-xl bg-[#E3F2FD]/45 border border-[#90CAF9]/80 space-y-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div>
                          <label className="form-label font-bornomala mb-0 text-xs sm:text-sm">
                            অফিশিয়াল প্রোফাইল ছবি (Teacher Photo)
                          </label>
                          <p className="text-[11px] text-slate-500 font-bornomala">
                            পাসপোর্ট সাইজ ছবি সরাসরি আপলোড করুন অথবা ড্রাইভ লিংক দিন
                          </p>
                        </div>

                        <div className="inline-flex bg-white p-1 rounded-xl border border-[#90CAF9]/80 self-start sm:self-auto shrink-0">
                          <button
                            type="button"
                            onClick={() => handlePhotoModeSwitch("upload")}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer font-bornomala ${
                              formData.photoType === "upload"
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
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer font-bornomala ${
                              formData.photoType === "url"
                                ? "bg-[#0D47A1] text-white shadow-2xs"
                                : "text-[#0D47A1] hover:bg-[#E3F2FD]"
                            }`}
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            <span>ছবি / ড্রাইভ লিংক</span>
                          </button>
                        </div>
                      </div>

                      {formData.photoType === "upload" ? (
                        <div>
                          {uploadedPhoto ? (
                            <div className="bg-white rounded-xl border border-emerald-300 p-3.5 flex flex-wrap items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <img
                                  src={uploadedPhoto.url}
                                  alt="Uploaded Teacher Photo"
                                  className="w-12 h-12 rounded-lg object-cover border border-emerald-300 shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#0D47A1] truncate">
                                    {uploadedPhoto.fileName}
                                  </p>
                                  <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>ছবি সফলভাবে আপলোড হয়েছে</span>
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <a
                                  href={uploadedPhoto.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn-outline py-1 px-2.5 text-[11px]"
                                >
                                  <span>প্রিভিউ</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                                <button
                                  type="button"
                                  onClick={handleRemoveUploadedPhoto}
                                  className="btn-danger py-1 px-2.5 text-[11px]"
                                  title="ছবি পরিবর্তন করুন"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>পরিবর্তন</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <label
                              className={`block rounded-xl border-2 border-dashed border-[#90CAF9] bg-white/85 hover:bg-white p-5 text-center transition ${
                                uploadingPhoto ? "opacity-75 cursor-wait" : "cursor-pointer"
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
                              <div className="flex flex-col items-center gap-1.5">
                                {uploadingPhoto ? (
                                  <>
                                    <Loader2 className="w-7 h-7 text-[#2196F3] animate-spin" />
                                    <span className="text-xs font-bold text-[#0D47A1] font-bornomala">
                                      প্রোফাইল ছবি ক্লাউডিনারিতে আপলোড হচ্ছে...
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] border border-[#90CAF9] text-[#2196F3] flex items-center justify-center">
                                      <Upload className="w-5 h-5" />
                                    </div>
                                    <span className="text-xs font-bold text-[#0D47A1] font-bornomala">
                                      প্রোফাইল ছবি (.jpg, .png, .webp) নির্বাচন করতে এখানে ক্লিক করুন
                                    </span>
                                    <span className="text-[11px] text-slate-500 font-bornomala">
                                      সর্বোচ্চ ফাইল সাইজ ৫ MB • স্পষ্ট পাসপোর্ট সাইজ ছবি কাম্য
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
                            placeholder="https://... (ছবি অথবা গুগল ড্রাইভ লিংক পেস্ট করুন)"
                            className="form-input bg-white"
                          />
                          <p className="text-[11px] text-slate-500 mt-1 font-bornomala">
                            ড্রাইভ লিংকের ক্ষেত্রে &ldquo;Anyone with the link can view&rdquo; নিশ্চিত করুন।
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Dual-Mode Certificates & Ijazah Upload / URL */}
                    <div className="p-4 rounded-xl bg-[#E3F2FD]/45 border border-[#90CAF9]/80 space-y-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div>
                          <label className="form-label font-bornomala mb-0 text-xs sm:text-sm">
                            সনদপত্র ও ইজাযত (Certificates & Ijazah)
                          </label>
                          <p className="text-[11px] text-slate-500 font-bornomala">
                            সার্টিফিকেট PDF বা ছবি আপলোড করুন অথবা ড্রাইভ লিংক পেস্ট করুন
                          </p>
                        </div>

                        <div className="inline-flex bg-white p-1 rounded-xl border border-[#90CAF9]/80 self-start sm:self-auto shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCertModeSwitch("upload")}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer font-bornomala ${
                              formData.certificatesType === "upload"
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
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer font-bornomala ${
                              formData.certificatesType === "url"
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
                            <div className="bg-white rounded-xl border border-emerald-300 p-3.5 flex flex-wrap items-center justify-between gap-3">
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
                                    <span>সনদপত্র আপলোড সম্পন্ন</span>
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <a
                                  href={uploadedCert.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn-outline py-1 px-2.5 text-[11px]"
                                >
                                  <span>প্রিভিউ</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                                <button
                                  type="button"
                                  onClick={handleRemoveUploadedCert}
                                  className="btn-danger py-1 px-2.5 text-[11px]"
                                  title="সনদ পরিবর্তন করুন"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>পরিবর্তন</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <label
                              className={`block rounded-xl border-2 border-dashed border-[#90CAF9] bg-white/85 hover:bg-white p-5 text-center transition ${
                                uploadingCert ? "opacity-75 cursor-wait" : "cursor-pointer"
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
                              <div className="flex flex-col items-center gap-1.5">
                                {uploadingCert ? (
                                  <>
                                    <Loader2 className="w-7 h-7 text-[#2196F3] animate-spin" />
                                    <span className="text-xs font-bold text-[#0D47A1] font-bornomala">
                                      সনদপত্র আপলোড হচ্ছে...
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] border border-[#90CAF9] text-[#2196F3] flex items-center justify-center">
                                      <Award className="w-5 h-5" />
                                    </div>
                                    <span className="text-xs font-bold text-[#0D47A1] font-bornomala">
                                      সনদপত্র (.pdf, .jpg, .png) নির্বাচন করতে এখানে ক্লিক করুন
                                    </span>
                                    <span className="text-[11px] text-slate-500 font-bornomala">
                                      PDF অথবা ইমেজ ফরম্যাট • সর্বোচ্চ ফাইল সাইজ ১০ MB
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
                            placeholder="https://drive.google.com/... (সনদ বা ইজাযতের গুগল ড্রাইভ লিংক)"
                            className="form-input bg-white"
                          />
                          <p className="text-[11px] text-slate-500 mt-1 font-bornomala">
                            Google Drive লিংকটি সর্বসাধারণের দেখার উপযোগী (Public view) রাখুন।
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* SECTION C: Teacher Readiness Questionnaire (Strictly from doc) */}
                  <div className="space-y-4 pt-3">
                    <div className="flex items-center justify-between border-b border-[#90CAF9]/30 pb-1.5">
                      <h3 className="text-sm font-bold text-[#0D47A1] font-bornomala">
                        ৩. শিক্ষক প্রস্তুতি ও অনলাইন পাঠদানের সক্ষমতা প্রশ্নাবলী
                      </h3>
                      <span className="text-[11px] text-[#2196F3] font-semibold font-bornomala">৭টি মূল্যায়ন সূচক</span>
                    </div>

                    {/* Question 1: Hours */}
                    <div className="form-group">
                      <label className="form-label font-bornomala">১. আপনি প্রতিদিন কত ঘণ্টা পাঠদানের জন্য সময় দিতে পারবেন? *</label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                        {siteConfig.teacherQuestionnaire.hoursAvailable.map((opt) => (
                          <button
                            type="button"
                            key={opt}
                            onClick={() => setFormData({ ...formData, hoursAvailable: opt })}
                            className={`p-2 rounded-lg text-xs font-bold border transition text-center cursor-pointer font-bornomala ${
                              formData.hoursAvailable === opt
                                ? "bg-[#0D47A1] text-white border-[#0D47A1]"
                                : "bg-[#E3F2FD]/30 border-[#90CAF9]/60 text-slate-700 hover:bg-[#E3F2FD]"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Question 2: Devices (Multi-select) */}
                    <div className="form-group">
                      <label className="form-label font-bornomala">২. অনলাইন ক্লাস পরিচালনার জন্য আপনার কাছে কী কী ডিভাইস রয়েছে? (একাধিক নির্বাচনযোগ্য) *</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                        {siteConfig.teacherQuestionnaire.devices.map((dev) => {
                          const selected = formData.devices.includes(dev);
                          return (
                            <button
                              type="button"
                              key={dev}
                              onClick={() => handleMultiSelectToggle("devices", dev)}
                              className={`p-2 rounded-lg text-xs font-semibold border flex items-center justify-between transition cursor-pointer font-bornomala ${
                                selected
                                  ? "bg-[#E3F2FD] text-[#0D47A1] border-[#2196F3] font-bold"
                                  : "bg-white border-[#90CAF9]/60 text-slate-600"
                              }`}
                            >
                              <span>{dev}</span>
                              {selected ? <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3]" /> : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Question 3: Internet Quality & 4: Environment */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="form-group">
                        <label className="form-label font-bornomala">৩. আপনার ইন্টারনেট সংযোগের মান কেমন? *</label>
                        <select
                          name="internetQuality"
                          value={formData.internetQuality}
                          onChange={handleChange}
                          className="form-select font-bornomala"
                        >
                          {siteConfig.teacherQuestionnaire.internetQuality.map((iq) => (
                            <option key={iq} value={iq}>
                              {iq}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label font-bornomala">৪. অনলাইন ক্লাস নেওয়ার জন্য আপনার কি নিরিবিলি উপযুক্ত পরিবেশ রয়েছে? *</label>
                        <select
                          name="environment"
                          value={formData.environment}
                          onChange={handleChange}
                          className="form-select font-bornomala"
                        >
                          {siteConfig.teacherQuestionnaire.environment.map((env) => (
                            <option key={env} value={env}>
                              {env}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Question 5: Technical Skills (Multi-select) */}
                    <div className="form-group">
                      <label className="form-label font-bornomala">৫. অনলাইন পাঠদানের ক্ষেত্রে প্রযুক্তিগত দক্ষতা (নির্বাচন করুন)</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {siteConfig.teacherQuestionnaire.techSkills.map((skill) => {
                          const selected = formData.techSkills.includes(skill);
                          return (
                            <button
                              type="button"
                              key={skill}
                              onClick={() => handleMultiSelectToggle("techSkills", skill)}
                              className={`p-2 rounded-lg text-xs font-medium border flex items-center justify-between text-left transition cursor-pointer font-bornomala ${
                                selected
                                  ? "bg-[#E3F2FD] text-[#0D47A1] border-[#2196F3] font-bold"
                                  : "bg-white border-[#90CAF9]/60 text-slate-600"
                              }`}
                            >
                              <span>{skill}</span>
                              {selected && <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Question 6: Special Skills (Multi-select) */}
                    <div className="form-group">
                      <label className="form-label font-bornomala">৬. শিক্ষার্থীদের পাঠদানে সহায়তার জন্য বিশেষ দক্ষতা</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {siteConfig.teacherQuestionnaire.specialSkills.map((skill) => {
                          const selected = formData.specialSkills.includes(skill);
                          return (
                            <button
                              type="button"
                              key={skill}
                              onClick={() => handleMultiSelectToggle("specialSkills", skill)}
                              className={`p-2 rounded-lg text-xs font-medium border flex items-center justify-between text-left transition cursor-pointer font-bornomala ${
                                selected
                                  ? "bg-[#E3F2FD] text-[#0D47A1] border-[#2196F3] font-bold"
                                  : "bg-white border-[#90CAF9]/60 text-slate-600"
                              }`}
                            >
                              <span>{skill}</span>
                              {selected && <CheckCircle2 className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Question 7: Multicultural Comfort */}
                    <div className="form-group">
                      <label className="form-label font-bornomala">৭. আপনি কি বিভিন্ন দেশের ও ভিন্ন সাংস্কৃতিক পরিবেশের শিক্ষার্থীদের পাঠদান করতে স্বাচ্ছন্দ্যবোধ করেন? *</label>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {siteConfig.teacherQuestionnaire.multiculturalComfort.map((ans) => (
                          <button
                            type="button"
                            key={ans}
                            onClick={() => setFormData({ ...formData, multiculturalComfort: ans })}
                            className={`px-4 py-2 rounded-lg text-xs font-bold border transition cursor-pointer font-bornomala ${
                              formData.multiculturalComfort === ans
                                ? "bg-[#0D47A1] text-white border-[#0D47A1]"
                                : "bg-white border-[#90CAF9]/60 text-slate-700 hover:bg-[#E3F2FD]"
                            }`}
                          >
                            {ans}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* SECTION D: Policy Agreement & Submit Area */}
                  <div className="pt-4 border-t border-[#90CAF9]/40 space-y-4">
                    <div className="p-3.5 bg-[#E3F2FD]/50 border border-[#90CAF9]/70 rounded-xl space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <label className="flex items-start gap-2.5 cursor-pointer text-xs sm:text-sm font-bold text-[#0D47A1] font-bornomala">
                          <input
                            name="policyAgreed"
                            type="checkbox"
                            checked={formData.policyAgreed}
                            onChange={handleChange}
                            className="w-4 h-4 rounded text-[#2196F3] focus:ring-[#90CAF9] mt-0.5 cursor-pointer"
                          />
                          <span>আমি Quran Kanan-এর শিক্ষক নিয়োগ নীতিমালা ও আচরণবিধি পড়ে সম্মতি জানাচ্ছি *</span>
                        </label>

                        <button
                          type="button"
                          onClick={() => setShowPolicyModal(true)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2196F3] hover:text-[#0D47A1] hover:underline self-start sm:self-auto shrink-0 cursor-pointer font-bornomala"
                        >
                          <FileText className="w-4 h-4" />
                          <span>শিক্ষক নিয়োগনীতি পড়ুন</span>
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-500 font-bornomala pl-6">
                        আবেদন চূড়ান্তভাবে জমা দেওয়ার পূর্বে প্রতিষ্ঠানের ১০টি শিক্ষক নিয়োগ মানদণ্ড ও দায়িত্বশীলতা নীতি সতর্কতার সাথে পড়ে নেওয়া আবশ্যক।
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary w-full sm:w-auto py-3 px-8 text-sm font-bold font-bornomala"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? "আবেদন জমা হচ্ছে..." : "শিক্ষক হিসেবে আবেদন জমা দিন"}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ===================================================================
          Interactive Full-Screen / Modal Teacher Recruitment Policy Review
          (Opens via quick policy link without losing any form state)
          =================================================================== */}
      {showPolicyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="policy-modal-container space-y-5 p-6 sm:p-8 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#90CAF9]/50">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="policy-badge font-bornomala text-xs">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span>{policy.titleBn}</span>
                  </span>
                  <span className="text-xs font-bold text-[#0D47A1] font-bornomala bg-[#E3F2FD] px-2 py-0.5 rounded border border-[#90CAF9]/60">
                    {policy.badge}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#0D47A1] font-bornomala">
                  {policy.titleBn}
                </h3>
              </div>
              <button
                onClick={() => setShowPolicyModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Lead Quote */}
            <div className="policy-quote font-bornomala flex items-start gap-3">
              <Quote className="w-5 h-5 text-[#2196F3] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm font-medium text-[#0D47A1] leading-relaxed">
                {policy.leadStatement}
              </p>
            </div>

            <p className="text-xs sm:text-sm font-bold text-[#0D47A1] font-bornomala">
              {policy.leadIn}
            </p>

            {/* 10 Verbatim Policy Points */}
            <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
              {policy.points.map((pt) => (
                <div key={pt.id} className="policy-item font-bornomala">
                  <span className="policy-num-badge font-bornomala">
                    {pt.numBn}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-700 font-bornomala leading-relaxed flex-1">
                    {pt.text}
                  </span>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-[#90CAF9]/40 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 font-bornomala">
                নীতিমালা সম্পূর্ণ পড়ে আবেদন ফরমে সম্মতি নিশ্চিত করুন।
              </span>
              <button
                type="button"
                onClick={() => {
                  setFormData((prev) => ({ ...prev, policyAgreed: true }));
                  setShowPolicyModal(false);
                }}
                className="btn-primary text-xs py-2 px-5 font-bold font-bornomala"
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
