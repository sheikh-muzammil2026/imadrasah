"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import {
  User,
  Mail,
  Lock,
  Camera,
  CheckCircle2,
  AlertCircle,
  Shield,
  KeyRound,
  Loader2,
  Phone,
  MapPin,
  Sparkles,
  GraduationCap,
  Briefcase,
  X,
  Send,
  RefreshCw,
  Eye,
  EyeOff,
  Landmark,
  Wallet,
  CreditCard,
} from "lucide-react";
import { setCurrentUser } from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

export default function ProfileSettingsView({
  section = "general",
  sessionUser = null,
  initialProfile = null,
}) {
  const seedUser = initialProfile || sessionUser || null;
  const [currentUserData, setCurrentUserData] = useState(seedUser);
  const loadingProfile = false;

  const activeTab = section;

  // 1. General Profile State
  const [formData, setFormData] = useState({
    name: seedUser?.name || "",
    phone: seedUser?.phone || "",
    bio: seedUser?.bio || "",
    designation: seedUser?.designation || "",
    address: seedUser?.address || "",
    gender: seedUser?.gender || "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // 1b. Payment Receiving Details State (Teacher / Admin / Super Admin)
  const isStaffPaymentRole = ["teacher", "admin", "super_admin"].includes(
    String(seedUser?.role || currentUserData?.role || "").toLowerCase()
  );
  const [paymentDetails, setPaymentDetails] = useState(() => ({
    bank: {
      bankName: seedUser?.paymentDetails?.bank?.bankName || "",
      branchName: seedUser?.paymentDetails?.bank?.branchName || "",
      accountHolderName: seedUser?.paymentDetails?.bank?.accountHolderName || "",
      accountNumber: seedUser?.paymentDetails?.bank?.accountNumber || "",
      routingNumber: seedUser?.paymentDetails?.bank?.routingNumber || "",
    },
    mfs: {
      bkash: seedUser?.paymentDetails?.mfs?.bkash || "",
      bkashType: seedUser?.paymentDetails?.mfs?.bkashType || "Personal",
      nagad: seedUser?.paymentDetails?.mfs?.nagad || "",
      rocket: seedUser?.paymentDetails?.mfs?.rocket || "",
    },
    otherGateway: seedUser?.paymentDetails?.otherGateway || "",
  }));
  const [savingPaymentDetails, setSavingPaymentDetails] = useState(false);

  // 2. Avatar Upload State
  const [avatarPreview, setAvatarPreview] = useState(seedUser?.image || null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // 3. Password Change State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // 4. Forgot Password Modal / Step State
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: send otp, 2: verify otp & new pass
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotNewPass, setForgotNewPass] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  // 5. Email Change State (OTP Flow)
  const [emailForm, setEmailForm] = useState({
    newEmail: "",
    currentPassword: "",
  });
  const [emailStep, setEmailStep] = useState(1); // 1: request otp, 2: verify otp
  const [emailOtp, setEmailOtp] = useState("");
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);
  const [verifyingEmailOtp, setVerifyingEmailOtp] = useState(false);

  // Refresh User Data from Express API on demand
  const fetchUserProfile = async (userEmail) => {
    try {
      const res = await fetch(
        buildApiUrl(`/api/users/profile?email=${encodeURIComponent(userEmail)}`),
        { headers: buildClientAuthHeaders() }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.user) {
        setCurrentUserData(data.user);
        setFormData({
          name: data.user.name || "",
          phone: data.user.phone || "",
          bio: data.user.bio || "",
          designation: data.user.designation || "",
          address: data.user.address || "",
          gender: data.user.gender || "",
        });
        setAvatarPreview(data.user.image || null);
        setCurrentUser({ ...data.user });
      }
    } catch (err) {
      console.error("Error loading user profile:", err);
    }
  };

  // Handler: Avatar Upload to Cloudinary & Update DB
  const handleAvatarSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!allowed.includes(file.type)) {
      toast.error("শুধুমাত্র JPG, PNG বা WebP ফরম্যাটের ছবি আপলোড করা যাবে।");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("ছবির আকার সর্বোচ্চ ৫ মেগাবাইট হতে পারবে।");
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setAvatarPreview(localPreview);
    setUploadingAvatar(true);

    try {
      const fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => reject(new Error("ছবি পড়তে সমস্যা হয়েছে।"));
        reader.readAsDataURL(file);
      });

      const res = await fetch(buildApiUrl("/api/users/upload-avatar"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          fileData,
          fileName: file.name,
          fileSize: file.size,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        throw new Error(data.message || "ছবি আপলোড করতে ব্যর্থ হয়েছে।");
      }

      const imageUrl = data.url;

      // Update Profile DB with new image
      const updateRes = await fetch(buildApiUrl("/api/users/profile"), {
        method: "PUT",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          email: currentUserData.email,
          image: imageUrl,
        }),
      });
      const updateData = await updateRes.json().catch(() => ({}));

      if (!updateRes.ok || !updateData.success) {
        throw new Error(updateData.message || "প্রোফাইল ছবি ডাটাবেজে সংরক্ষণ করা যায়নি।");
      }

      setAvatarPreview(imageUrl);
      setCurrentUserData(updateData.user);
      setCurrentUser(updateData.user);
      toast.success("প্রোফাইল ছবি সফলভাবে আপডেট করা হয়েছে!");
    } catch (err) {
      console.error("Avatar update error:", err);
      toast.error(err.message || "ছবি আপডেট করতে সমস্যা হয়েছে।");
      setAvatarPreview(currentUserData?.image || null);
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Handler: Save General Profile Details
  const handleSaveGeneral = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("আপনার পুরো নাম আবশ্যক।");
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/profile"), {
        method: "PUT",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          email: currentUserData.email,
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          bio: formData.bio.trim(),
          designation: formData.designation.trim(),
          address: formData.address.trim(),
          gender: formData.gender,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        setCurrentUserData(data.user);
        setCurrentUser(data.user);
        toast.success(data.message || "প্রোফাইল তথ্য সফলভাবে আপডেট হয়েছে!");
      } else {
        toast.error(data.message || "প্রোফাইল আপডেট করতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Save profile error:", err);
      toast.error("সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।");
    } finally {
      setSavingProfile(false);
    }
  };

  // Handler: Save Payment Receiving Details (Teacher / Admin / Super Admin)
  const handleSavePaymentDetails = async (e) => {
    e.preventDefault();
    if (!currentUserData?.email) {
      toast.error("ব্যবহারকারীর ইমেইল পাওয়া যায়নি।");
      return;
    }

    setSavingPaymentDetails(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/profile"), {
        method: "PUT",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          email: currentUserData.email,
          paymentDetails,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setCurrentUserData((prev) => ({
          ...prev,
          ...(data.user || {}),
          paymentDetails: data.user?.paymentDetails || paymentDetails,
        }));
        toast.success("পেমেন্ট রিসিভিং তথ্য সফলভাবে সংরক্ষণ করা হয়েছে!");
      } else {
        toast.error(data.message || "পেমেন্ট তথ্য সংরক্ষণ করতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Save payment details error:", err);
      toast.error("সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।");
    } finally {
      setSavingPaymentDetails(false);
    }
  };

  // Handler: Change Password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      toast.error("বর্তমান ও নতুন পাসওয়ার্ড পূরণ করুন।");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error("নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("নতুন পাসওয়ার্ড দুটি মেলেনি।");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/change-password"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          email: currentUserData.email,
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(data.message || "পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!");
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        toast.error(data.message || "পাসওয়ার্ড পরিবর্তন করতে ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Password update error:", err);
      toast.error("সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।");
    } finally {
      setSavingPassword(false);
    }
  };

  // Handler: Step 1 Email Change - Request OTP
  const handleRequestEmailOtp = async (e) => {
    e.preventDefault();
    if (!emailForm.newEmail.trim() || !emailForm.currentPassword) {
      toast.error("নতুন ইমেইল ঠিকানা ও বর্তমান পাসওয়ার্ড প্রদান করুন।");
      return;
    }

    setSendingEmailOtp(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/request-email-change"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          currentEmail: currentUserData.email,
          newEmail: emailForm.newEmail.trim(),
          currentPassword: emailForm.currentPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(data.message || "ভেরিফিকেশন ওটিপি পাঠানো হয়েছে!");
        setEmailStep(2);
      } else {
        toast.error(data.message || "ওটিপি পাঠাতে ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Email OTP request error:", err);
      toast.error("সার্ভারের সাথে যোগাযোগ করা যায়নি।");
    } finally {
      setSendingEmailOtp(false);
    }
  };

  // Handler: Step 2 Email Change - Verify OTP
  const handleVerifyEmailOtp = async (e) => {
    e.preventDefault();
    if (!emailOtp.trim() || emailOtp.trim().length !== 6) {
      toast.error("সঠিক ৬ ডিজিটের ওটিপি কোড লিখুন।");
      return;
    }

    setVerifyingEmailOtp(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/verify-email-change"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          currentEmail: currentUserData.email,
          newEmail: emailForm.newEmail.trim(),
          otp: emailOtp.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(data.message || "ইমেইল সফলভাবে পরিবর্তন করা হয়েছে!");
        setCurrentUserData(data.user);
        setCurrentUser(data.user);
        setEmailStep(1);
        setEmailForm({ newEmail: "", currentPassword: "" });
        setEmailOtp("");
      } else {
        toast.error(data.message || "ভেরিফিকেশন সম্পন্ন হয়নি।");
      }
    } catch (err) {
      console.error("Email OTP verification error:", err);
      toast.error("সার্ভারের সাথে যোগাযোগ করা যায়নি।");
    } finally {
      setVerifyingEmailOtp(false);
    }
  };

  // Handler: Forgot / Reset via Email Trigger
  const handleSendForgotOtp = async () => {
    setForgotLoading(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/forgot-password"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ email: currentUserData.email }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || "পাসওয়ার্ড রিসেট ওটিপি আপনার ইমেইলে পাঠানো হয়েছে।");
        setForgotStep(2);
      } else {
        toast.error(data.message || "ওটিপি পাঠাতে ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Forgot OTP error:", err);
      toast.error("সার্ভারের সাথে যোগাযোগ করা যায়নি।");
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPasswordWithOtp = async (e) => {
    e.preventDefault();
    if (!forgotOtp.trim() || forgotOtp.trim().length !== 6) {
      toast.error("৬ ডিজিটের ওটিপি কোড লিখুন।");
      return;
    }
    if (!forgotNewPass || forgotNewPass.length < 6) {
      toast.error("নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }

    setForgotLoading(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/reset-password-otp"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          email: currentUserData.email,
          otp: forgotOtp.trim(),
          newPassword: forgotNewPass,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || "পাসওয়ার্ড সফলভাবে রিসেট করা হয়েছে!");
        setForgotModalOpen(false);
        setForgotStep(1);
        setForgotOtp("");
        setForgotNewPass("");
      } else {
        toast.error(data.message || "পাসওয়ার্ড রিসেট করা যায়নি।");
      }
    } catch (err) {
      console.error("Reset pass with OTP error:", err);
      toast.error("সার্ভারের সাথে যোগাযোগ করা যায়নি।");
    } finally {
      setForgotLoading(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <Loader2 className="w-8 h-8 text-[#0D47A1] animate-spin" />
        <p className="text-xs text-slate-600 font-medium">প্রোফাইল তথ্য লোড হচ্ছে...</p>
      </div>
    );
  }

  const roleMeta = siteConfig.roleLabels?.[currentUserData?.role] || {
    bn: "শিক্ষার্থী",
    en: "Student",
    badgeClass: "badge-success",
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header Hero Card with Profile Picture */}
      <div className="bg-white rounded-2xl border border-[#90CAF9]/60 shadow-soft p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-[#E3F2FD] to-transparent rounded-bl-full pointer-events-none opacity-60" />

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 relative z-10">
          {/* Avatar Manager */}
          <div className="relative group shrink-0">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-white shadow-md bg-[#E3F2FD] flex items-center justify-center">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt={currentUserData?.name || "Profile"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl font-black text-[#0D47A1]">
                  {currentUserData?.name ? currentUserData.name.charAt(0) : "U"}
                </span>
              )}

              {uploadingAvatar && (
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white">
                  <Loader2 className="w-6 h-6 animate-spin mb-1" />
                  <span className="text-[10px] font-bold">আপলোড হচ্ছে...</span>
                </div>
              )}
            </div>

            <label
              htmlFor="profile-avatar-upload"
              className="absolute bottom-0 right-0 p-2 bg-[#0D47A1] hover:bg-[#2196F3] text-white rounded-full shadow-md cursor-pointer transition transform hover:scale-110"
              title="নতুন ছবি আপলোড করুন"
            >
              <Camera className="w-4 h-4" />
            </label>
            <input
              id="profile-avatar-upload"
              type="file"
              accept="image/png, image/jpeg, image/jpg, image/webp"
              onChange={handleAvatarSelect}
              className="hidden"
              disabled={uploadingAvatar}
            />
          </div>

          {/* User Details & Badges */}
          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1]">
                {currentUserData?.name || "সম্মানিত ব্যবহারকারী"}
              </h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${roleMeta.badgeClass}`}>
                {roleMeta.bn}
              </span>
              {currentUserData?.studentId && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9]">
                  আইডি: {currentUserData.studentId}
                </span>
              )}
              {currentUserData?.teacherId && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9]">
                  শিক্ষক আইডি: {currentUserData.teacherId}
                </span>
              )}
            </div>

            <p className="text-xs text-slate-600 flex items-center justify-center sm:justify-start gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#2196F3]" />
              <span>{currentUserData?.email}</span>
              <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded font-bold">
                ভেরিফাইড
              </span>
            </p>

            {currentUserData?.bio && (
              <p className="text-xs text-slate-700 bg-[#E3F2FD]/40 p-2.5 rounded-xl border border-[#90CAF9]/40 max-w-2xl leading-relaxed">
                {currentUserData.bio}
              </p>
            )}

            <p className="text-[11px] text-slate-400">
              {siteConfig.identity.name.bn} • সদস্য হিসেবে যুক্ত:{" "}
              {currentUserData?.createdAt
                ? new Date(currentUserData.createdAt).toLocaleDateString("bn-BD")
                : "সম্প্রতি"}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Section Contents (Driven by Dedicated Sidebar Submenus) */}

      {/* TAB 1: General Information */}
      {activeTab === "general" && (
        <div className="bg-white rounded-2xl border border-[#90CAF9]/60 shadow-soft p-6 sm:p-8">
          <div className="border-b border-[#90CAF9]/40 pb-4 mb-6">
            <h2 className="text-base font-bold text-[#0D47A1] flex items-center gap-2">
              <User className="w-4 h-4 text-[#2196F3]" />
              <span>ব্যক্তিগত ও প্রাতিষ্ঠানিক তথ্য হালনাগাদ</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              আপনার নাম, যোগাযোগের নম্বর ও অন্যান্য বিবরণ পরিবর্তন করে নিচে সংরক্ষণ করুন।
            </p>
          </div>

          <form onSubmit={handleSaveGeneral} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-[#0D47A1] mb-1.5">
                  পুরো নাম *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="আপনার নাম লিখুন"
                    className="w-full pl-9 pr-3 py-2.5 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                  />
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0D47A1] mb-1.5">
                  ফোন / হোয়াটসঅ্যাপ নম্বর
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+880 1XXXXXXXXX"
                    className="w-full pl-9 pr-3 py-2.5 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0D47A1] mb-1.5">
                  পদবি / শিক্ষাগত যোগ্যতা
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    placeholder="যেমন: হাফেজে কুরআন / দাওরায়ে হাদিস / শিক্ষার্থী"
                    className="w-full pl-9 pr-3 py-2.5 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                  />
                  <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0D47A1] mb-1.5">
                  লিঙ্গ নির্বাচন
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-3 py-2.5 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                >
                  <option value="">নির্বাচন করুন</option>
                  <option value="male">পুরুষ (Brother)</option>
                  <option value="female">মহিলা (Sister)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0D47A1] mb-1.5">
                ঠিকানা / শহর / দেশ
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="যেমন: ঢাকা, বাংলাদেশ / লন্ডন, যুক্তরাজ্য"
                  className="w-full pl-9 pr-3 py-2.5 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                />
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0D47A1] mb-1.5">
                সংক্ষিপ্ত পরিচিতি (Bio)
              </label>
              <textarea
                rows={3}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="আপনার ইসলামিক শিক্ষা সফর বা নিজের সম্পর্কে সংক্ষিপ্ত কিছু লিখুন..."
                className="w-full p-3 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="btn-primary py-2.5 px-6 text-xs font-bold"
              >
                {savingProfile ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>সংরক্ষণ হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>তথ্য সংরক্ষণ করুন</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Payment Receiving Details Section — Teacher & Admin Profiles Only */}
          {isStaffPaymentRole && (
            <form
              onSubmit={handleSavePaymentDetails}
              className="mt-6 rounded-3xl bg-white border border-[#90CAF9]/80 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] overflow-hidden"
            >
              <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
                />
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-0.5 text-[10px] font-bold text-[#E3F2FD]">
                      <Wallet className="w-3 h-3 text-[#90CAF9]" />
                      <span>বেতন ও হাদিয়া গ্রহণের মাধ্যম</span>
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold text-white mt-1 flex items-center gap-2">
                      <Landmark className="w-5 h-5 text-[#90CAF9]" />
                      <span>পেমেন্ট রিসিভিং তথ্য (Payment Receiving Details)</span>
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-[#E3F2FD]/85">
                    শুধুমাত্র সুপার অ্যাডমিনের জন্য দৃশ্যমান
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-5 text-xs">
                {/* 01. Bank Account Details */}
                <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/70 p-4 space-y-3.5">
                  <h4 className="font-extrabold text-[#072B66] flex items-center gap-2 text-xs sm:text-sm">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D47A1] text-[11px] font-extrabold text-white">
                      ০১
                    </span>
                    <span>ব্যাংক অ্যাকাউন্ট তথ্য (Bank Account Details)</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-bold text-[#0D47A1] mb-1">ব্যাংকের নাম (Bank Name)</label>
                      <input
                        type="text"
                        value={paymentDetails.bank.bankName}
                        onChange={(e) =>
                          setPaymentDetails((prev) => ({
                            ...prev,
                            bank: { ...prev.bank, bankName: e.target.value },
                          }))
                        }
                        placeholder="যেমন: Islami Bank Bangladesh / The City Bank"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 bg-white text-slate-800 focus:outline-none focus:border-[#2196F3]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#0D47A1] mb-1">শাখার নাম (Branch Name)</label>
                      <input
                        type="text"
                        value={paymentDetails.bank.branchName}
                        onChange={(e) =>
                          setPaymentDetails((prev) => ({
                            ...prev,
                            bank: { ...prev.bank, branchName: e.target.value },
                          }))
                        }
                        placeholder="যেমন: মতিঝিল / সিলেট শাখা"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 bg-white text-slate-800 focus:outline-none focus:border-[#2196F3]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#0D47A1] mb-1">হিসাবধারীর নাম (Account Holder)</label>
                      <input
                        type="text"
                        value={paymentDetails.bank.accountHolderName}
                        onChange={(e) =>
                          setPaymentDetails((prev) => ({
                            ...prev,
                            bank: { ...prev.bank, accountHolderName: e.target.value },
                          }))
                        }
                        placeholder="ব্যাংক হিসাবের পূর্ণ নাম"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 bg-white text-slate-800 focus:outline-none focus:border-[#2196F3]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#0D47A1] mb-1">হিসাব নম্বর (Account Number)</label>
                      <input
                        type="text"
                        value={paymentDetails.bank.accountNumber}
                        onChange={(e) =>
                          setPaymentDetails((prev) => ({
                            ...prev,
                            bank: { ...prev.bank, accountNumber: e.target.value },
                          }))
                        }
                        placeholder="যেমন: 2050XXXXXXXXX"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 bg-white font-mono text-slate-800 focus:outline-none focus:border-[#2196F3]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-[#0D47A1] mb-1">রাউটিং নম্বর (Routing Number — ঐচ্ছিক)</label>
                      <input
                        type="text"
                        value={paymentDetails.bank.routingNumber}
                        onChange={(e) =>
                          setPaymentDetails((prev) => ({
                            ...prev,
                            bank: { ...prev.bank, routingNumber: e.target.value },
                          }))
                        }
                        placeholder="৯ ডিজিটের ব্যাংক রাউটিং নম্বর"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 bg-white font-mono text-slate-800 focus:outline-none focus:border-[#2196F3]"
                      />
                    </div>
                  </div>
                </div>

                {/* 02. Mobile Banking / MFS (For Staff Salary Receiving) */}
                <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/70 p-4 space-y-3.5">
                  <h4 className="font-extrabold text-[#072B66] flex items-center gap-2 text-xs sm:text-sm">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D47A1] text-[11px] font-extrabold text-white">
                      ০২
                    </span>
                    <span>মোবাইল ব্যাংকিং / MFS (বেতন গ্রহণের নম্বর)</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-bold text-[#0D47A1] mb-1">bKash নম্বর ও ধরন</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={paymentDetails.mfs.bkash}
                          onChange={(e) =>
                            setPaymentDetails((prev) => ({
                              ...prev,
                              mfs: { ...prev.mfs, bkash: e.target.value },
                            }))
                          }
                          placeholder="01XXXXXXXXX"
                          className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 bg-white font-mono text-slate-800 focus:outline-none focus:border-[#2196F3]"
                        />
                        <select
                          value={paymentDetails.mfs.bkashType}
                          onChange={(e) =>
                            setPaymentDetails((prev) => ({
                              ...prev,
                              mfs: { ...prev.mfs, bkashType: e.target.value },
                            }))
                          }
                          className="px-2.5 py-2.5 rounded-xl border border-[#90CAF9]/80 bg-white font-bold text-[#072B66] focus:outline-none focus:border-[#2196F3]"
                        >
                          <option value="Personal">Personal</option>
                          <option value="Agent">Agent</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-[#0D47A1] mb-1">Nagad নম্বর</label>
                      <input
                        type="text"
                        value={paymentDetails.mfs.nagad}
                        onChange={(e) =>
                          setPaymentDetails((prev) => ({
                            ...prev,
                            mfs: { ...prev.mfs, nagad: e.target.value },
                          }))
                        }
                        placeholder="01XXXXXXXXX"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 bg-white font-mono text-slate-800 focus:outline-none focus:border-[#2196F3]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-[#0D47A1] mb-1">Rocket নম্বর</label>
                      <input
                        type="text"
                        value={paymentDetails.mfs.rocket}
                        onChange={(e) =>
                          setPaymentDetails((prev) => ({
                            ...prev,
                            mfs: { ...prev.mfs, rocket: e.target.value },
                          }))
                        }
                        placeholder="01XXXXXXXXX-X"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#90CAF9]/80 bg-white font-mono text-slate-800 focus:outline-none focus:border-[#2196F3]"
                      />
                    </div>
                  </div>
                </div>

                {/* 03. Other Payment Gateway / International Details */}
                <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/70 p-4 space-y-2.5">
                  <h4 className="font-extrabold text-[#072B66] flex items-center gap-2 text-xs sm:text-sm">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D47A1] text-[11px] font-extrabold text-white">
                      ০৩
                    </span>
                    <CreditCard className="w-4 h-4 text-[#2196F3]" />
                    <span>অন্যান্য পেমেন্ট গেটওয়ে / আন্তর্জাতিক তথ্য (ঐচ্ছিক)</span>
                  </h4>
                  <textarea
                    rows={2}
                    value={paymentDetails.otherGateway}
                    onChange={(e) =>
                      setPaymentDetails((prev) => ({
                        ...prev,
                        otherGateway: e.target.value,
                      }))
                    }
                    placeholder="যেমন: Payoneer Email, Wise Tag, SWIFT / IBAN অথবা প্রবাসী ব্যাংক তথ্য..."
                    className="w-full p-3 rounded-xl border border-[#90CAF9]/80 bg-white text-slate-800 focus:outline-none focus:border-[#2196F3]"
                  />
                </div>

                <div className="pt-1 flex justify-end">
                  <button
                    type="submit"
                    disabled={savingPaymentDetails}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D47A1] to-[#2196F3] hover:opacity-95 text-white px-6 py-2.5 text-xs font-extrabold shadow-md transition cursor-pointer disabled:opacity-60"
                  >
                    {savingPaymentDetails ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>সংরক্ষণ হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>পেমেন্ট তথ্য সংরক্ষণ করুন</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB 2: Change Password */}
      {activeTab === "security" && (
        <div className="bg-white rounded-2xl border border-[#90CAF9]/60 shadow-soft p-6 sm:p-8">
          <div className="border-b border-[#90CAF9]/40 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0D47A1] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#2196F3]" />
                <span>পাসওয়ার্ড পরিবর্তন ও নিরাপত্তা</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                আপনার অ্যাকাউন্ট নিরাপদ রাখতে নিয়মিত পাসওয়ার্ড পরিবর্তন করুন।
              </p>
            </div>
            <button
              type="button"
              onClick={() => setForgotModalOpen(true)}
              className="text-xs font-bold text-[#2196F3] hover:underline self-start sm:self-auto cursor-pointer"
            >
              পাসওয়ার্ড ভুলে গেছেন? ইমেইলে রিসেট করুন
            </button>
          </div>

          <form onSubmit={handleChangePassword} className="max-w-xl space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#0D47A1] mb-1.5">
                বর্তমান পাসওয়ার্ড *
              </label>
              <div className="relative">
                <input
                  type={showCurrentPass ? "text" : "password"}
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <button
                  type="button"
                  onClick={() => setShowCurrentPass(!showCurrentPass)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0D47A1] mb-1.5">
                নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *
              </label>
              <div className="relative">
                <input
                  type={showNewPass ? "text" : "password"}
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                />
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <button
                  type="button"
                  onClick={() => setShowNewPass(!showNewPass)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0D47A1] mb-1.5">
                নতুন পাসওয়ার্ড নিশ্চিত করুন *
              </label>
              <div className="relative">
                <input
                  type={showConfirmPass ? "text" : "password"}
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                />
                <CheckCircle2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingPassword}
                className="btn-primary py-2.5 px-6 text-xs font-bold"
              >
                {savingPassword ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>আপডেট হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <Shield className="w-4 h-4" />
                    <span>পাসওয়ার্ড আপডেট করুন</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: Email Change (OTP System via Nodemailer) */}
      {activeTab === "email" && (
        <div className="bg-white rounded-2xl border border-[#90CAF9]/60 shadow-soft p-6 sm:p-8">
          <div className="border-b border-[#90CAF9]/40 pb-4 mb-6">
            <h2 className="text-base font-bold text-[#0D47A1] flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#2196F3]" />
              <span>ইমেইল ঠিকানা পরিবর্তন ও ভেরিফিকেশন (OTP)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              নিরাপত্তা রক্ষার্থে নতুন ইমেইলে ৬ ডিজিটের ওটিপি কোড পাঠানো হবে। কোড নিশ্চিত করলেই নতুন ইমেইল কার্যকর হবে।
            </p>
          </div>

          <div className="max-w-xl space-y-6">
            {/* Current Email Display */}
            <div className="p-4 rounded-xl bg-[#E3F2FD]/40 border border-[#90CAF9]/60 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-[#0D47A1]">বর্তমান সক্রিয় ইমেইল</p>
                <p className="text-sm font-bold text-slate-800">{currentUserData?.email}</p>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-100 border border-emerald-300 px-2.5 py-1 rounded-full">
                সক্রিয় ও ভেরিফাইড
              </span>
            </div>

            {/* Step 1: Request OTP */}
            {emailStep === 1 && (
              <form onSubmit={handleRequestEmailOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#0D47A1] mb-1.5">
                    নতুন ইমেইল ঠিকানা *
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={emailForm.newEmail}
                      onChange={(e) => setEmailForm({ ...emailForm, newEmail: e.target.value })}
                      placeholder="newemail@example.com"
                      className="w-full pl-9 pr-3 py-2.5 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0D47A1] mb-1.5">
                    নিরাপত্তার জন্য আপনার বর্তমান পাসওয়ার্ড দিন *
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={emailForm.currentPassword}
                      onChange={(e) =>
                        setEmailForm({ ...emailForm, currentPassword: e.target.value })
                      }
                      placeholder="••••••••"
                      className="w-full pl-9 pr-3 py-2.5 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={sendingEmailOtp}
                    className="btn-primary py-2.5 px-6 text-xs font-bold"
                  >
                    {sendingEmailOtp ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>ওটিপি পাঠানো হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>ভেরিফিকেশন ওটিপি পাঠান</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Step 2: Enter & Verify OTP */}
            {emailStep === 2 && (
              <form onSubmit={handleVerifyEmailOtp} className="space-y-4">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-[#0D47A1] space-y-1">
                  <p className="font-bold">
                    ভেরিফিকেশন ওটিপি পাঠানো হয়েছে: {emailForm.newEmail}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    আপনার নতুন ইনবক্স বা স্প্যাম ফোল্ডার চেক করে ৬ ডিজিটের কোডটি লিখুন (মেয়াদ: ১৫ মিনিট)।
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0D47A1] mb-1.5">
                    ৬ ডিজিটের ওটিপি কোড (OTP) *
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={emailOtp}
                    onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full tracking-widest text-center text-lg font-black py-3 border-2 border-[#2196F3] rounded-xl bg-[#E3F2FD]/30 text-[#0D47A1] focus:outline-hidden focus:ring-2 focus:ring-[#90CAF9]"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={verifyingEmailOtp}
                    className="btn-primary py-2.5 px-6 text-xs font-bold"
                  >
                    {verifyingEmailOtp ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>যাচাই হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>ইমেইল পরিবর্তন নিশ্চিত করুন</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setEmailStep(1)}
                    className="btn-outline py-2.5 px-4 text-xs font-bold"
                  >
                    ফিরে যান
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 4. Forgot Password Modal via Mailer */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#90CAF9] shadow-2xl p-6 space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3">
              <h3 className="text-base font-bold text-[#0D47A1] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#2196F3]" />
                <span>ইমেইলের মাধ্যমে পাসওয়ার্ড রিসেট</span>
              </h3>
              <button
                onClick={() => setForgotModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {forgotStep === 1 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  আপনার নিবন্ধিত ইমেইল{" "}
                  <strong className="text-[#0D47A1]">{currentUserData?.email}</strong>-এ একটি ৬ ডিজিটের
                  রিসেট ওটিপি কোড পাঠানো হবে।
                </p>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(false)}
                    className="btn-outline text-xs"
                  >
                    বাতিল
                  </button>
                  <button
                    type="button"
                    onClick={handleSendForgotOtp}
                    disabled={forgotLoading}
                    className="btn-primary text-xs"
                  >
                    {forgotLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>ওটিপি পাঠানো হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>ওটিপি পাঠান</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {forgotStep === 2 && (
              <form onSubmit={handleResetPasswordWithOtp} className="space-y-4">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-[#0D47A1]">
                  <p className="font-bold">ওটিপি পাঠানো হয়েছে!</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    আপনার ইমেইল চেক করে ৬ ডিজিটের কোডটি এবং কাঙ্ক্ষিত নতুন পাসওয়ার্ড নিচে লিখুন।
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                    ৬ ডিজিটের ওটিপি কোড *
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full tracking-widest text-center text-base font-black py-2.5 border-2 border-[#2196F3] rounded-xl bg-[#E3F2FD]/30 text-[#0D47A1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0D47A1] mb-1">
                    নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *
                  </label>
                  <input
                    type="password"
                    required
                    value={forgotNewPass}
                    onChange={(e) => setForgotNewPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    className="btn-outline text-xs"
                  >
                    পুনরায় পাঠান
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="btn-primary text-xs"
                  >
                    {forgotLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>রিসেট হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>পাসওয়ার্ড সেট করুন</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
