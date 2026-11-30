"use client";

import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import {
  MessageSquare,
  Send,
  Search,
  Plus,
  User,
  Shield,
  GraduationCap,
  Briefcase,
  Check,
  CheckCheck,
  Paperclip,
  X,
  Loader2,
  RefreshCw,
  Sparkles,
  Lock,
  UserCheck,
  Trash2,
  Clock,
  ArrowLeft,
  Smile,
} from "lucide-react";
import { getCurrentUser, initStore } from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";

const QUICK_PHRASES = [
  "আসসালামু আলাইকুম",
  "ওয়ালাইকুমুস সালাম",
  "জাযাকাল্লাহু খাইরান",
  "বারাকাল্লাহু ফিকুম",
  "মাশাআল্লাহ",
  "ইনশাআল্লাহ",
];

export default function MessagesPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Conversations & Contacts
  const [conversations, setConversations] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  // Chat Input
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [attachment, setAttachment] = useState(null);

  // Modals
  const [newChatModalOpen, setNewChatModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  // Super Admin Permissions State
  const [permissionsList, setPermissionsList] = useState([]);
  const [allUsersList, setAllUsersList] = useState([]);
  const [selectedUserA, setSelectedUserA] = useState("");
  const [selectedUserB, setSelectedUserB] = useState("");
  const [grantingPerm, setGrantingPerm] = useState(false);
  const [revokingId, setRevokingId] = useState(null);

  // Mobile split view toggle
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const isNearBottomRef = useRef(true);
  const activeConvIdRef = useRef(null);
  const fileInputRef = useRef(null);

  // Scroll to bottom of chat
  const scrollToBottom = (behavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  const handleChatScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    isNearBottomRef.current = scrollHeight - scrollTop - clientHeight < 60;
  };

  useEffect(() => {
    if (!activeConversation?.id) return;
    const convChanged = activeConvIdRef.current !== activeConversation.id;
    if (convChanged) {
      activeConvIdRef.current = activeConversation.id;
      isNearBottomRef.current = true;
      scrollToBottom("auto");
      return;
    }

    if (isNearBottomRef.current) {
      scrollToBottom("smooth");
    }
  }, [messages, activeConversation?.id]);

  // Periodic heartbeat while tab is active
  useEffect(() => {
    const sendHeartbeat = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        fetch("/api/messages/heartbeat", { method: "POST" }).catch(() => {});
      }
    };
    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 30000);
    return () => clearInterval(interval);
  }, []);

  // Load User on Mount
  useEffect(() => {
    initStore();
    const user = getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  // Fetch Conversations List
  const fetchConversations = async (silent = false) => {
    try {
      const res = await fetch("/api/messages/conversations");
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setConversations(data.conversations || []);
      }
    } catch (err) {
      if (!silent) console.error("Error fetching conversations:", err);
    } finally {
      setLoadingInitial(false);
    }
  };

  // Fetch Contacts List
  const fetchContacts = async () => {
    try {
      const res = await fetch("/api/messages/contacts");
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setContacts(data.contacts || []);
      }
    } catch (err) {
      console.error("Error fetching contacts:", err);
    }
  };

  // Fetch Messages for Active Conversation
  const fetchMessages = async (convId, silent = false) => {
    if (!convId) return;
    if (!silent) setLoadingMessages(true);
    try {
      const res = await fetch(`/api/messages/${convId}`);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setMessages(data.messages || []);
      }
    } catch (err) {
      if (!silent) console.error("Error loading messages:", err);
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  };

  // Super Admin: Fetch Permissions & Users List
  const fetchPermissionsData = async () => {
    try {
      const res = await fetch("/api/messages/admin/permissions");
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setPermissionsList(data.permissions || []);
        setAllUsersList(data.users || []);
      }
    } catch (err) {
      console.error("Error fetching permissions:", err);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchConversations();
      fetchContacts();
      if (currentUser.role === "super_admin") {
        fetchPermissionsData();
      }
    }
  }, [currentUser]);

  // Tab-Aware Polling (every 4 seconds when tab is visible)
  useEffect(() => {
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        fetchConversations(true);
        if (activeConversation?.id) {
          fetchMessages(activeConversation.id, true);
        }
      }
    }, 4500);

    return () => clearInterval(interval);
  }, [activeConversation?.id]);

  // Open Conversation
  const handleSelectConversation = (conv) => {
    setActiveConversation(conv);
    setMobileShowChat(true);
    isNearBottomRef.current = true;
    fetchMessages(conv.id);
  };

  // Start or open direct conversation with a contact
  const handleStartConversationWithContact = async (contactId) => {
    try {
      const res = await fetch("/api/messages/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientId: contactId }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.conversation) {
        setNewChatModalOpen(false);
        setActiveConversation(data.conversation);
        setMobileShowChat(true);
        fetchConversations(true);
        fetchMessages(data.conversation.id);
      } else {
        toast.error(data.message || "কথোপকথন শুরু করতে ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Error starting conversation:", err);
      toast.error("সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।");
    }
  };

  // Send Message
  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && !attachment) return;
    if (!activeConversation?.id) return;

    const textToSend = inputText.trim();
    const attachmentToSend = attachment;

    setInputText("");
    setAttachment(null);
    setSending(true);

    try {
      const res = await fetch(`/api/messages/${activeConversation.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textToSend,
          attachment: attachmentToSend,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.message) {
        setMessages((prev) => [...prev, data.message]);
        isNearBottomRef.current = true;
        scrollToBottom("smooth");
        fetchConversations(true);
      } else {
        toast.error(data.message || "বার্তা পাঠাতে ব্যর্থ হয়েছে।");
        setInputText(textToSend);
        setAttachment(attachmentToSend);
      }
    } catch (err) {
      console.error("Send message error:", err);
      toast.error("বার্তা প্রেরণে সমস্যা হয়েছে।");
      setInputText(textToSend);
      setAttachment(attachmentToSend);
    } finally {
      setSending(false);
    }
  };

  // Attachment Upload Handler (Cloudinary)
  const handleAttachmentUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      toast.error("ফাইলের আকার সর্বোচ্চ ৮ মেগাবাইট হতে পারবে।");
      return;
    }

    setUploadingAttachment(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/users/upload-avatar", {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.url) {
        setAttachment({
          url: data.url,
          fileName: file.name,
          type: file.type.startsWith("image/")
            ? "image"
            : file.type.startsWith("audio/")
            ? "audio"
            : "document",
        });
        toast.success("সংযুক্তি ফাইল সফলভাবে আপলোড হয়েছে!");
      } else {
        toast.error(data.message || "ফাইল আপলোড ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Attachment upload error:", err);
      toast.error("ফাইল আপলোড করতে সমস্যা হয়েছে।");
    } finally {
      setUploadingAttachment(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Super Admin: Grant Permission
  const handleGrantPermission = async (e) => {
    e.preventDefault();
    if (!selectedUserA || !selectedUserB) {
      toast.error("উভয় ব্যবহারকারী নির্বাচন করুন।");
      return;
    }

    if (selectedUserA === selectedUserB) {
      toast.error("দুটি ভিন্ন ব্যবহারকারী নির্বাচন করুন।");
      return;
    }

    setGrantingPerm(true);
    try {
      const res = await fetch("/api/messages/admin/permissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userAId: selectedUserA,
          userBId: selectedUserB,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || "অনুমতি সফলভাবে প্রদান করা হয়েছে!");
        setSelectedUserA("");
        setSelectedUserB("");
        fetchPermissionsData();
        fetchContacts();
      } else {
        toast.error(data.message || "অনুমতি প্রদান করতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Grant permission error:", err);
      toast.error("সার্ভার এরর।");
    } finally {
      setGrantingPerm(false);
    }
  };

  // Super Admin: Revoke Permission
  const handleRevokePermission = async (permId) => {
    if (!confirm("আপনি কি নিশ্চিতভাবে এই অনুমতি প্রত্যাহার করতে চান?")) return;

    setRevokingId(permId);
    try {
      const res = await fetch(`/api/messages/admin/permissions/${permId}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || "অনুমতি প্রত্যাহার করা হয়েছে।");
        fetchPermissionsData();
        fetchContacts();
      } else {
        toast.error(data.message || "অনুমতি প্রত্যাহার করা যায়নি।");
      }
    } catch (err) {
      console.error("Revoke permission error:", err);
      toast.error("সার্ভার এরর।");
    } finally {
      setRevokingId(null);
    }
  };

  // Filter conversations
  const filteredConversations = conversations.filter((c) => {
    const other = c.recipient || {};
    const matchesSearch =
      (other.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (other.email || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.lastMessage?.text || "").toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRole = roleFilter === "all" || other.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col space-y-3 pb-2">
      {/* Top Action Bar for Super Admin */}
      {currentUser?.role === "super_admin" && (
        <div className="bg-white border border-[#90CAF9]/60 rounded-xl px-4 py-2.5 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#0D47A1]" />
            <span className="text-xs font-bold text-[#0D47A1]">
              সুপার অ্যাডমিন যোগাযোগ নিয়ন্ত্রণ প্যানেল
            </span>
            <span className="bg-[#E3F2FD] text-[#0D47A1] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#90CAF9]">
              অনুমোদিত জোড়া: {permissionsList.length}টি
            </span>
          </div>

          <button
            onClick={() => setAdminModalOpen(true)}
            className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>অনুমোদন ও যোগাযোগ ব্যবস্থাপনা</span>
          </button>
        </div>
      )}

      {/* Split-Pane Main Container */}
      <div className="flex-1 bg-white border border-[#90CAF9]/60 rounded-2xl shadow-soft overflow-hidden flex">
        {/* LEFT PANE: Conversation & Contacts List */}
        <div
          className={`w-full md:w-80 lg:w-96 border-r border-[#90CAF9]/50 flex flex-col bg-white shrink-0 ${
            mobileShowChat ? "hidden md:flex" : "flex"
          }`}
        >
          {/* Header & New Chat Button */}
          <div className="p-3.5 border-b border-[#90CAF9]/40 flex items-center justify-between bg-[#F8FAFD]">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#0D47A1]" />
              <h2 className="text-sm font-black text-[#0D47A1]">ইনবক্স ও কথোপকথন</h2>
            </div>
            <button
              onClick={() => setNewChatModalOpen(true)}
              className="p-1.5 bg-[#0D47A1] hover:bg-[#2196F3] text-white rounded-lg transition shadow-xs cursor-pointer flex items-center gap-1 text-[11px] font-bold px-2"
              title="নতুন বার্তা শুরু করুন"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>নতুন বার্তা</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="p-2.5 border-b border-[#90CAF9]/30">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="নাম বা বার্তা খুঁজুন..."
                className="w-full pl-8 pr-3 py-1.5 border border-[#90CAF9]/50 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3]"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </div>

            {/* Role Filter Pills */}
            <div className="flex items-center gap-1.5 mt-2 overflow-x-auto no-scrollbar">
              {[
                { id: "all", label: "সকল" },
                { id: "teacher", label: "উস্তাদ" },
                { id: "student", label: "শিক্ষার্থী" },
                { id: "admin", label: "অ্যাডমিন" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setRoleFilter(tab.id)}
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full transition cursor-pointer whitespace-nowrap ${
                    roleFilter === tab.id
                      ? "bg-[#0D47A1] text-white"
                      : "bg-[#E3F2FD]/50 text-slate-600 hover:text-[#0D47A1]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Conversations Scrollable List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#90CAF9]/20">
            {loadingInitial ? (
              <div className="p-8 text-center space-y-2">
                <Loader2 className="w-5 h-5 text-[#0D47A1] animate-spin mx-auto" />
                <p className="text-[11px] text-slate-500">কথোপকথন লোড হচ্ছে...</p>
              </div>
            ) : filteredConversations.length > 0 ? (
              filteredConversations.map((conv) => {
                const other = conv.recipient || {};
                const isActive = activeConversation?.id === conv.id;
                const roleMeta = siteConfig.roleLabels?.[other.role] || {
                  bn: "ব্যবহারকারী",
                  badgeClass: "badge-success",
                };

                return (
                  <button
                    key={conv.id}
                    onClick={() => handleSelectConversation(conv)}
                    className={`w-full p-3 text-left transition flex items-center gap-3 cursor-pointer ${
                      isActive
                        ? "bg-[#E3F2FD]/70 border-l-4 border-[#2196F3]"
                        : "hover:bg-[#F8FAFD]"
                    }`}
                  >
                    {/* Avatar */}
                    <div className="relative shrink-0">
                      {other.image ? (
                        <img
                          src={other.image}
                          alt={other.name || "User"}
                          className="w-10 h-10 rounded-full object-cover border border-[#90CAF9]"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#E3F2FD] border border-[#90CAF9] text-[#0D47A1] font-bold text-xs flex items-center justify-center">
                          {other.name ? other.name.charAt(0).toUpperCase() : "U"}
                        </div>
                      )}
                      {other.isOnline && (
                        <span
                          className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full shadow-xs"
                          title="অনলাইন আছেন"
                        />
                      )}
                      {conv.unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-600 text-white font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>

                    {/* Metadata */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <p className="text-xs font-bold text-[#0D47A1] truncate">
                          {other.name || "ব্যবহারকারী"}
                        </p>
                        <span className="text-[9px] text-slate-400 whitespace-nowrap">
                          {conv.updatedAt
                            ? new Date(conv.updatedAt).toLocaleTimeString("bn-BD", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : ""}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <p className="text-[11px] text-slate-500 truncate max-w-[170px]">
                          {conv.lastMessage?.text || "কথোপকথন শুরু করুন..."}
                        </p>
                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${roleMeta.badgeClass}`}>
                          {roleMeta.bn}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9] flex items-center justify-center mx-auto">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0D47A1]">কোনো কথোপকথন নেই</p>
                  <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                    {contacts.length === 0 && currentUser?.role !== "super_admin"
                      ? "আপনার যোগাযোগ তালিকায় কোনো অনুমোদিত ব্যক্তি নেই। বার্তা প্রেরণের জন্য সুপার অ্যাডমিনের অনুমোদনের অপেক্ষা করুন।"
                      : "নতুন বার্তা পাঠাতে উপরের বাটনে ক্লিক করুন।"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Active Chat Window */}
        <div
          className={`flex-1 flex flex-col bg-[#FDFEFE] ${
            !mobileShowChat ? "hidden md:flex" : "flex"
          }`}
        >
          {activeConversation ? (
            <>
              {/* Chat Window Top Header */}
              <div className="p-3.5 border-b border-[#90CAF9]/40 bg-white flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-3">
                  {/* Mobile Back Button */}
                  <button
                    onClick={() => setMobileShowChat(false)}
                    className="px-2 py-1 bg-[#E3F2FD] text-[#0D47A1] hover:bg-[#90CAF9]/40 rounded-lg text-xs font-bold md:hidden cursor-pointer flex items-center gap-1 border border-[#90CAF9]/50 shadow-2xs"
                    title="সকল চ্যাট তালিকায় ফিরে যান"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span className="text-[11px]">সব চ্যাট</span>
                  </button>

                  {/* Recipient Avatar */}
                  <div className="relative shrink-0">
                    {activeConversation.recipient?.image ? (
                      <img
                        src={activeConversation.recipient.image}
                        alt={activeConversation.recipient.name || "Recipient"}
                        className="w-9 h-9 rounded-full object-cover border border-[#90CAF9]"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9] font-bold text-xs flex items-center justify-center">
                        {activeConversation.recipient?.name
                          ? activeConversation.recipient.name.charAt(0).toUpperCase()
                          : "U"}
                      </div>
                    )}
                    {activeConversation.recipient?.isOnline && (
                      <span
                        className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full shadow-xs"
                        title="অনলাইন আছেন"
                      />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs sm:text-sm font-bold text-[#0D47A1]">
                        {activeConversation.recipient?.name || "ব্যবহারকারী"}
                      </h3>
                      <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9]">
                        {siteConfig.roleLabels?.[activeConversation.recipient?.role]?.bn ||
                          "ব্যবহারকারী"}
                      </span>
                      {activeConversation.recipient?.isOnline ? (
                        <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>অনলাইন</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400">
                          {activeConversation.recipient?.lastActiveAt
                            ? `সর্বশেষ: ${new Date(activeConversation.recipient.lastActiveAt).toLocaleTimeString("bn-BD", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}`
                            : "অফলাইন"}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400">
                      {activeConversation.recipient?.email}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => fetchMessages(activeConversation.id)}
                  className="p-2 text-slate-400 hover:text-[#0D47A1] rounded-lg transition cursor-pointer"
                  title="রিফ্রেশ করুন"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {/* Messages Body */}
              <div
                ref={chatContainerRef}
                onScroll={handleChatScroll}
                className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFD]/60"
              >
                {loadingMessages ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="w-6 h-6 text-[#0D47A1] animate-spin" />
                  </div>
                ) : messages.length > 0 ? (
                  messages.map((msg) => {
                    const isSelf = String(msg.senderId) === String(currentUser?.id);

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isSelf ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 text-xs shadow-xs ${
                            isSelf
                              ? "bg-[#0D47A1] text-white rounded-br-xs"
                              : "bg-white text-slate-800 border border-[#90CAF9]/50 rounded-bl-xs"
                          }`}
                        >
                          {/* Text */}
                          {msg.text && (
                            <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                          )}

                          {/* Attachment (Image or File) */}
                          {msg.attachment?.url && (
                            <div className="mt-2">
                              {msg.attachment.type === "image" ? (
                                <a
                                  href={msg.attachment.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block rounded-lg overflow-hidden border border-white/30"
                                >
                                  <img
                                    src={msg.attachment.url}
                                    alt="সংযুক্তি"
                                    className="max-h-48 rounded-lg object-cover hover:opacity-95"
                                  />
                                </a>
                              ) : (
                                <a
                                  href={msg.attachment.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`flex items-center gap-2 p-2 rounded-lg text-[11px] font-bold ${
                                    isSelf ? "bg-white/10 text-white" : "bg-[#E3F2FD] text-[#0D47A1]"
                                  }`}
                                >
                                  <Paperclip className="w-3.5 h-3.5" />
                                  <span className="truncate">
                                    {msg.attachment.fileName || "সংযুক্ত ফাইল"}
                                  </span>
                                </a>
                              )}
                            </div>
                          )}

                          {/* Timestamp & Read Tick */}
                          <div
                            className={`flex items-center gap-1 justify-end text-[9px] mt-1 ${
                              isSelf ? "text-blue-200" : "text-slate-400"
                            }`}
                          >
                            <span>
                              {msg.createdAt
                                ? new Date(msg.createdAt).toLocaleTimeString("bn-BD", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })
                                : ""}
                            </span>
                            {isSelf && (
                              <span>
                                {msg.isRead ? (
                                  <CheckCheck className="w-3 h-3 text-cyan-300" />
                                ) : (
                                  <Check className="w-3 h-3 text-blue-300" />
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
                    <Sparkles className="w-8 h-8 text-[#2196F3]" />
                    <p className="text-xs font-bold text-[#0D47A1]">
                      কোনো পূর্ববর্তী বার্তা পাওয়া যায়নি
                    </p>
                    <p className="text-[11px] text-slate-500 max-w-sm">
                      নিচের বার্তা বাক্সে লিখে সহজে ইসলামিক সম্ভাষণ বা প্রশ্নের মাধ্যমে আলোচনা শুরু করুন।
                    </p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Islamic Phrases */}
              <div className="px-4 py-1.5 bg-white border-t border-[#90CAF9]/30 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <span className="text-[10px] text-slate-400 shrink-0">দ্রুত বার্তা:</span>
                {QUICK_PHRASES.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => setInputText((prev) => (prev ? `${prev} ${phrase}` : phrase))}
                    className="text-[10px] font-semibold text-[#0D47A1] bg-[#E3F2FD]/50 hover:bg-[#E3F2FD] border border-[#90CAF9]/40 rounded-full px-2.5 py-0.5 whitespace-nowrap transition cursor-pointer"
                  >
                    {phrase}
                  </button>
                ))}
              </div>

              {/* Attachment Preview Box */}
              {attachment && (
                <div className="px-4 py-2 bg-blue-50/70 border-t border-blue-200 flex items-center justify-between text-xs text-[#0D47A1]">
                  <div className="flex items-center gap-2 truncate">
                    <Paperclip className="w-3.5 h-3.5 text-[#2196F3]" />
                    <span className="font-bold truncate">{attachment.fileName}</span>
                  </div>
                  <button
                    onClick={() => setAttachment(null)}
                    className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Message Input Form */}
              <form
                onSubmit={handleSendMessage}
                className="p-3 bg-white border-t border-[#90CAF9]/40 flex items-end gap-2"
              >
                {/* File Attachment Button */}
                <div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingAttachment}
                    className="p-2.5 text-slate-500 hover:text-[#0D47A1] hover:bg-[#E3F2FD] rounded-xl transition cursor-pointer"
                    title="ফাইল বা ছবি সংযুক্তি করুন"
                  >
                    {uploadingAttachment ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#2196F3]" />
                    ) : (
                      <Paperclip className="w-4 h-4" />
                    )}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleAttachmentUpload}
                    className="hidden"
                  />
                </div>

                {/* Textarea */}
                <textarea
                  rows={1}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="আপনার বার্তা লিখুন... (Enter চাপলে সেন্ড হবে)"
                  className="flex-1 max-h-28 p-2.5 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] resize-none"
                />

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={sending || (!inputText.trim() && !attachment)}
                  className="p-2.5 bg-[#0D47A1] hover:bg-[#2196F3] disabled:opacity-40 text-white rounded-xl shadow-xs transition cursor-pointer"
                  title="বার্তা পাঠান"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </form>
            </>
          ) : (
            /* Empty State when no conversation is selected */
            <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9] flex items-center justify-center shadow-xs">
                <MessageSquare className="w-8 h-8" />
              </div>
              <div className="max-w-md space-y-1.5">
                <h3 className="text-base font-bold text-[#0D47A1]">
                  একটি কথোপকথন নির্বাচন করুন
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  বামের তালিকা থেকে যেকোনো কথোপকথনে ক্লিক করুন অথবা উপরের &ldquo;নতুন বার্তা&rdquo; বাটন ব্যবহার করে অনুমোদিত শিক্ষকদের বা শিক্ষার্থীদের বার্তা পাঠান।
                </p>
              </div>
              <button
                onClick={() => setNewChatModalOpen(true)}
                className="btn-primary py-2 px-5 text-xs flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>নতুন কথোপকথন শুরু করুন</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* MODAL 1: New Chat Contact Selector */}
      {newChatModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#90CAF9] shadow-2xl p-5 space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3">
              <h3 className="text-sm font-bold text-[#0D47A1] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#2196F3]" />
                <span>নতুন বার্তা প্রেরণের প্রাপক নির্বাচন</span>
              </h3>
              <button
                onClick={() => setNewChatModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <input
                type="text"
                placeholder="প্রাপকের নাম বা ইমেইল খুঁজুন..."
                onChange={(e) => {
                  const q = e.target.value.toLowerCase();
                  // local filter
                }}
                className="w-full px-3 py-2 border border-[#90CAF9]/50 rounded-xl bg-[#E3F2FD]/20 text-xs"
              />
            </div>

            <div className="max-h-64 overflow-y-auto divide-y divide-[#90CAF9]/20">
              {contacts.length > 0 ? (
                contacts.map((contact) => (
                  <button
                    key={contact.id}
                    onClick={() => handleStartConversationWithContact(contact.id)}
                    className="w-full p-2.5 text-left flex items-center gap-3 hover:bg-[#E3F2FD]/50 rounded-xl transition cursor-pointer"
                  >
                    <div className="relative shrink-0">
                      {contact.image ? (
                        <img
                          src={contact.image}
                          alt={contact.name}
                          className="w-9 h-9 rounded-full object-cover border border-[#90CAF9]"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-[#E3F2FD] border border-[#90CAF9] text-[#0D47A1] font-bold text-xs flex items-center justify-center">
                          {contact.name.charAt(0)}
                        </div>
                      )}
                      {contact.isOnline && (
                        <span
                          className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full shadow-xs"
                          title="অনলাইন আছেন"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#0D47A1] truncate">{contact.name}</p>
                      <p className="text-[10px] text-slate-400 truncate">{contact.email}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9]">
                      {siteConfig.roleLabels?.[contact.role]?.bn || contact.role}
                    </span>
                  </button>
                ))
              ) : (
                <div className="p-6 text-center space-y-2">
                  <Lock className="w-6 h-6 text-amber-500 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">কোনো অনুমোদিত যোগাযোগ নেই</p>
                  <p className="text-[11px] text-slate-500">
                    প্রতিষ্ঠানিক নিরাপত্তা নীতির অংশ হিসেবে সুপার অ্যাডমিনের অনুমোদন ছাড়া সরাসরি কাউকে বার্তা পাঠানো যায় না।
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Super Admin Contact Permission Management */}
      {adminModalOpen && currentUser?.role === "super_admin" && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-[#90CAF9] shadow-2xl p-6 space-y-5 animate-in fade-in duration-150 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#0D47A1]" />
                <h3 className="text-base font-black text-[#0D47A1]">
                  সুপার অ্যাডমিন: যোগাযোগ অনুমতি ব্যবস্থাপনা
                </h3>
              </div>
              <button
                onClick={() => setAdminModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Grant Permission Form */}
            <form
              onSubmit={handleGrantPermission}
              className="p-4 rounded-xl bg-[#E3F2FD]/40 border border-[#90CAF9]/60 space-y-3 shrink-0"
            >
              <p className="text-xs font-bold text-[#0D47A1]">
                নতুন ব্যবহারকারীদ্বয়ের মধ্যে বার্তা প্রেরণের অনুমতি প্রদান করুন:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    প্রথম ব্যবহারকারী (User A) *
                  </label>
                  <select
                    required
                    value={selectedUserA}
                    onChange={(e) => setSelectedUserA(e.target.value)}
                    className="w-full p-2 border border-[#90CAF9]/60 rounded-lg text-xs bg-white"
                  >
                    <option value="">ব্যবহারকারী নির্বাচন করুন</option>
                    {allUsersList.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({siteConfig.roleLabels?.[u.role]?.bn || u.role} - {u.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    দ্বিতীয় ব্যবহারকারী (User B) *
                  </label>
                  <select
                    required
                    value={selectedUserB}
                    onChange={(e) => setSelectedUserB(e.target.value)}
                    className="w-full p-2 border border-[#90CAF9]/60 rounded-lg text-xs bg-white"
                  >
                    <option value="">ব্যবহারকারী নির্বাচন করুন</option>
                    {allUsersList.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({siteConfig.roleLabels?.[u.role]?.bn || u.role} - {u.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={grantingPerm}
                  className="btn-primary py-2 px-5 text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  {grantingPerm ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <UserCheck className="w-3.5 h-3.5" />
                  )}
                  <span>অনুমতি অনুমোদন করুন</span>
                </button>
              </div>
            </form>

            {/* Approved Permissions List */}
            <div className="flex-1 overflow-y-auto space-y-2 border border-[#90CAF9]/30 rounded-xl p-3">
              <p className="text-xs font-bold text-[#0D47A1] mb-2">
                বর্তমানে অনুমোদিত যোগাযোগের তালিকা ({permissionsList.length}টি জোড়া):
              </p>

              {permissionsList.length > 0 ? (
                permissionsList.map((perm) => (
                  <div
                    key={perm.id}
                    className="p-3 rounded-xl border border-[#90CAF9]/40 bg-white flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-left">
                        <p className="font-bold text-[#0D47A1]">{perm.userA.name}</p>
                        <span className="text-[10px] text-slate-500">
                          {siteConfig.roleLabels?.[perm.userA.role]?.bn || perm.userA.role}
                        </span>
                      </div>
                      <span className="text-[#2196F3] font-black text-sm">⇄</span>
                      <div className="text-left">
                        <p className="font-bold text-[#0D47A1]">{perm.userB.name}</p>
                        <span className="text-[10px] text-slate-500">
                          {siteConfig.roleLabels?.[perm.userB.role]?.bn || perm.userB.role}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRevokePermission(perm.id)}
                      disabled={revokingId === perm.id}
                      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      title="অনুমতি প্রত্যাহার করুন"
                    >
                      {revokingId === perm.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-xs text-slate-500">
                  বর্তমানে কোনো অনুমোদিত যোগাযোগের রেকর্ড নেই।
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
