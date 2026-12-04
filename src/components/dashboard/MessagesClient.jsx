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
import { getCurrentUser } from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

const QUICK_PHRASES = [
  "আসসালামু আলাইকুম",
  "ওয়ালাইকুমুস সালাম",
  "জাযাকাল্লাহু খাইরান",
  "বারাকাল্লাহু ফিকুম",
  "মাশাআল্লাহ",
  "ইনশাআল্লাহ",
];

const REACTION_EMOJIS = ["👍", "❤️", "🤲", "😂", "😮", "😢"];

const EMOJI_CATEGORIES = [
  {
    name: "ইসলামিক ও সম্ভাষণ",
    emojis: ["🤲", "🕌", "📖", "🌙", "🕋", "✨", "🌸", "🌿", "🕊️", "💚"],
  },
  {
    name: "অনুভূতি ও অভিব্যক্তি",
    emojis: ["😊", "😃", "😇", "🙂", "😌", "😍", "🤩", "🤔", "🙌", "👏"],
  },
  {
    name: "প্রতিক্রিয়া ও প্রতীক",
    emojis: ["👍", "👌", "❤️", "💯", "🎉", "💐", "⭐", "🌷", "🤝", "🙏"],
  },
];

export default function MessagesClient({
  sessionUser = null,
  initialConversations = [],
  initialContacts = [],
  initialPermissions = [],
  initialAllUsers = [],
}) {
  const currentUser = sessionUser || getCurrentUser();
  const loadingInitial = false;

  // Conversations & Contacts
  const [conversations, setConversations] = useState(initialConversations);
  const [contacts, setContacts] = useState(initialContacts);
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
  const [clearHistoryModalOpen, setClearHistoryModalOpen] = useState(false);
  const [clearingHistory, setClearingHistory] = useState(false);

  // Super Admin Permissions State
  const [permissionsList, setPermissionsList] = useState(initialPermissions);
  const [allUsersList, setAllUsersList] = useState(initialAllUsers);
  const [selectedUserA, setSelectedUserA] = useState("");
  const [selectedUserB, setSelectedUserB] = useState("");
  const [grantingPerm, setGrantingPerm] = useState(false);
  const [revokingId, setRevokingId] = useState(null);

  // Mobile split view toggle
  const [mobileShowChat, setMobileShowChat] = useState(false);

  // Emoji Picker & Reaction States
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [activeReactionMsgId, setActiveReactionMsgId] = useState(null);

  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const isNearBottomRef = useRef(true);
  const activeConvIdRef = useRef(null);
  const fileInputRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const autoOpenedContactRef = useRef(null);

  // Close emoji picker and reaction container on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target)) {
        setShowEmojiPicker(false);
      }
      if (!e.target.closest(".reaction-container")) {
        setActiveReactionMsgId(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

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
        fetch(buildApiUrl("/api/messages/heartbeat"), {
          method: "POST",
          headers: buildClientAuthHeaders(),
        }).catch(() => {});
      }
    };
    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch Conversations List
  const fetchConversations = async (silent = false) => {
    try {
      const res = await fetch(buildApiUrl("/api/messages/conversations"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setConversations(data.conversations || []);
      }
    } catch (err) {
      if (!silent) console.error("Error fetching conversations:", err);
    }
  };

  // Fetch Contacts List
  const fetchContacts = async () => {
    try {
      const res = await fetch(buildApiUrl("/api/messages/contacts"), {
        headers: buildClientAuthHeaders(),
      });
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
      const res = await fetch(buildApiUrl(`/api/messages/${convId}`), {
        headers: buildClientAuthHeaders(),
      });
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
      const res = await fetch(buildApiUrl("/api/messages/admin/permissions"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setPermissionsList(data.permissions || []);
        setAllUsersList(data.users || []);
      }
    } catch (err) {
      console.error("Error fetching permissions:", err);
    }
  };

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
      const res = await fetch(buildApiUrl("/api/messages/conversations"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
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
        toast.error(data.message || "কথোপকথন শুরু করতে ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Error starting conversation:", err);
      toast.error("সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।");
    }
  };

  // Auto-open or start direct chat when navigated with ?contactId=<userId>
  useEffect(() => {
    if (!currentUser || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const contactId = params.get("contactId") || params.get("userId");
    if (!contactId || autoOpenedContactRef.current === contactId) return;

    autoOpenedContactRef.current = contactId;
    const timer = setTimeout(() => {
      handleStartConversationWithContact(contactId);
      window.history.replaceState({}, "", window.location.pathname);
    }, 0);
    return () => clearTimeout(timer);
  }, [currentUser]);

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
      const res = await fetch(buildApiUrl(`/api/messages/${activeConversation.id}`), {
        method: "POST",
        headers: buildClientAuthHeaders(),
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
        toast.error(data.message || "বার্তা পাঠাতে ব্যর্থ হয়েছে।");
        setInputText(textToSend);
        setAttachment(attachmentToSend);
      }
    } catch (err) {
      console.error("Send message error:", err);
      toast.error("বার্তা প্রেরণে সমস্যা হয়েছে।");
      setInputText(textToSend);
      setAttachment(attachmentToSend);
    } finally {
      setSending(false);
    }
  };

  // Clear Chat History Handler
  const handleClearChatHistory = async () => {
    if (!activeConversation?.id) return;
    setClearingHistory(true);
    try {
      const res = await fetch(buildApiUrl(`/api/messages/${activeConversation.id}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || "চ্যাট হিস্ট্রি সফলভাবে মুছে ফেলা হয়েছে!");
        setMessages([]);
        setClearHistoryModalOpen(false);
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConversation.id ? { ...c, lastMessage: null } : c
          )
        );
      } else {
        toast.error(data.message || "চ্যাট হিস্ট্রি মুছতে ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Clear chat history error:", err);
      toast.error("সার্ভার ত্রুটি হয়েছে। পুনরায় চেষ্টা করুন।");
    } finally {
      setClearingHistory(false);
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
      const fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => reject(new Error("ফাইল পড়তে সমস্যা হয়েছে।"));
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
        toast.success("সংযুক্তি ফাইল সফলভাবে আপলোড হয়েছে!");
      } else {
        toast.error(data.message || "ফাইল আপলোড ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Attachment upload error:", err);
      toast.error("ফাইল আপলোড করতে সমস্যা হয়েছে।");
    } finally {
      setUploadingAttachment(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Toggle Reaction Handler
  const handleToggleReaction = async (messageId, emoji) => {
    if (!activeConversation?.id || !currentUser) return;

    const currentUserId = String(currentUser.id || currentUser._id);
    const userName = currentUser.name || "ব্যবহারকারী";

    setMessages((prevMessages) =>
      prevMessages.map((msg) => {
        const msgKey = String(msg.id || msg._id);
        if (msgKey !== String(messageId)) return msg;

        const existing = Array.isArray(msg.reactions) ? [...msg.reactions] : [];
        const existingIdx = existing.findIndex((r) => String(r.userId) === currentUserId);

        let newReactions;
        if (existingIdx > -1) {
          if (existing[existingIdx].emoji === emoji) {
            newReactions = existing.filter((_, idx) => idx !== existingIdx);
          } else {
            newReactions = existing.map((r, idx) =>
              idx === existingIdx ? { ...r, emoji, updatedAt: new Date() } : r
            );
          }
        } else {
          newReactions = [
            ...existing,
            { userId: currentUserId, userName, emoji, createdAt: new Date() },
          ];
        }

        return { ...msg, reactions: newReactions };
      })
    );

    setActiveReactionMsgId(null);

    try {
      const res = await fetch(buildApiUrl(`/api/messages/${activeConversation.id}`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ messageId, emoji }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        fetchMessages(activeConversation.id, true);
        toast.error(data.message || "রিঅ্যাকশন আপডেট করতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Error toggling reaction:", err);
      fetchMessages(activeConversation.id, true);
    }
  };

  // Super Admin: Grant Permission
  const handleGrantPermission = async (e) => {
    e.preventDefault();
    if (!selectedUserA || !selectedUserB) {
      toast.error("উভয় ব্যবহারকারী নির্বাচন করুন।");
      return;
    }

    if (selectedUserA === selectedUserB) {
      toast.error("দুটি ভিন্ন ব্যবহারকারী নির্বাচন করুন।");
      return;
    }

    setGrantingPerm(true);
    try {
      const res = await fetch(buildApiUrl("/api/messages/admin/permissions"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          userAId: selectedUserA,
          userBId: selectedUserB,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || "অনুমতি সফলভাবে প্রদান করা হয়েছে!");
        setSelectedUserA("");
        setSelectedUserB("");
        fetchPermissionsData();
        fetchContacts();
      } else {
        toast.error(data.message || "অনুমতি প্রদান করতে সমস্যা হয়েছে।");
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
      const res = await fetch(buildApiUrl(`/api/messages/admin/permissions/${permId}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(data.message || "অনুমতি প্রত্যাহার করা হয়েছে।");
        fetchPermissionsData();
        fetchContacts();
      } else {
        toast.error(data.message || "অনুমতি প্রত্যাহার করা যায়নি।");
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
    <div className="h-[calc(100dvh-4.75rem)] sm:h-[calc(100dvh-5.5rem)] lg:h-[calc(100vh-6rem)] flex flex-col gap-2 sm:gap-3 pb-1 sm:pb-2 min-w-0">
      {/* Top Action Bar for Super Admin */}
      {currentUser?.role === "super_admin" && (
        <div className="bg-white border border-[#90CAF9]/60 rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 flex flex-col xs:flex-row sm:flex-row sm:items-center justify-between gap-2 shadow-2xs shrink-0">
          <div className="flex items-center flex-wrap gap-1.5 sm:gap-2 min-w-0">
            <Shield className="w-4 h-4 text-[#0D47A1] shrink-0" />
            <span className="text-[11px] sm:text-xs font-bold text-[#0D47A1] truncate">
              সুপার অ্যাডমিন যোগাযোগ নিয়ন্ত্রণ প্যানেল
            </span>
            <span className="bg-[#E3F2FD] text-[#0D47A1] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#90CAF9] shrink-0">
              অনুমোদিত পেয়ার: {permissionsList.length}টি
            </span>
          </div>

          <button
            onClick={() => setAdminModalOpen(true)}
            className="btn-primary py-1.5 px-3 text-[11px] sm:text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs shrink-0 w-full sm:w-auto"
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>অনুমোদন ও যোগাযোগ ব্যবস্থাপনা</span>
          </button>
        </div>
      )}

      {/* Split-Pane Main Container */}
      <div className="flex-1 min-h-0 bg-white border border-[#90CAF9]/60 rounded-xl sm:rounded-2xl shadow-soft overflow-hidden flex">
        {/* LEFT PANE: Conversation & Contacts List */}
        <div
          className={`w-full md:w-72 lg:w-80 xl:w-96 md:border-r border-[#90CAF9]/50 flex flex-col bg-white shrink-0 min-h-0 ${mobileShowChat ? "hidden md:flex" : "flex"
            }`}
        >
          {/* Header & New Chat Button */}
          <div className="p-3 sm:p-3.5 border-b border-[#90CAF9]/40 flex items-center justify-between gap-2 bg-[#F8FAFD] shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <MessageSquare className="w-4 h-4 text-[#0D47A1] shrink-0" />
              <h2 className="text-xs sm:text-sm font-black text-[#0D47A1] truncate">
                ইনবক্স ও কথোপকথন
              </h2>
            </div>
            <button
              onClick={() => setNewChatModalOpen(true)}
              className="py-1.5 px-2.5 bg-[#0D47A1] hover:bg-[#2196F3] text-white rounded-lg transition shadow-xs cursor-pointer flex items-center gap-1 text-[11px] font-bold shrink-0"
              title="নতুন বার্তা শুরু করুন"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>নতুন বার্তা</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="p-2.5 border-b border-[#90CAF9]/30 shrink-0">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="নাম বা বার্তা খুঁজুন..."
                className="w-full pl-8 pr-3 py-2 sm:py-1.5 border border-[#90CAF9]/50 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3]"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </div>

            {/* Role Filter Pills */}
            <div className="flex items-center gap-1.5 mt-2 overflow-x-auto no-scrollbar pb-0.5">
              {[
                { id: "all", label: "সকল" },
                { id: "teacher", label: "উস্তাদ" },
                { id: "student", label: "শিক্ষার্থী" },
                { id: "admin", label: "অ্যাডমিন" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setRoleFilter(tab.id)}
                  className={`text-[10px] sm:text-[11px] font-bold px-2.5 py-1 sm:py-0.5 rounded-full transition cursor-pointer whitespace-nowrap ${roleFilter === tab.id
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
          <div className="flex-1 overflow-y-auto divide-y divide-[#90CAF9]/20 overscroll-contain">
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
                    className={`w-full p-3 text-left transition flex items-center gap-3 cursor-pointer active:bg-[#E3F2FD]/60 ${isActive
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
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <p className="text-xs font-bold text-[#0D47A1] truncate">
                          {other.name || "ব্যবহারকারী"}
                        </p>
                        <span className="text-[9px] text-slate-400 whitespace-nowrap shrink-0">
                          {conv.updatedAt
                            ? new Date(conv.updatedAt).toLocaleTimeString("bn-BD", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                            : ""}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] text-slate-500 truncate flex-1 min-w-0">
                          {conv.lastMessage?.text || "কথোপকথন শুরু করুন..."}
                        </p>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${roleMeta.badgeClass}`}
                        >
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
                      ? "আপনার যোগাযোগ তালিকায় কোনো অনুমোদিত ব্যক্তি নেই। বার্তা প্রেরণের জন্য সুপার অ্যাডমিনের অনুমোদনের অপেক্ষা করুন।"
                      : "নতুন বার্তা পাঠাতে উপরের বাটনে ক্লিক করুন।"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Active Chat Window */}
        <div
          className={`flex-1 flex flex-col bg-[#FDFEFE] min-w-0 min-h-0 ${!mobileShowChat ? "hidden md:flex" : "flex"
            }`}
        >
          {activeConversation ? (
            <>
              {/* Chat Window Top Header */}
              <div className="px-2.5 py-2.5 sm:p-3.5 border-b border-[#90CAF9]/40 bg-white flex items-center justify-between gap-2 shadow-2xs shrink-0">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                  {/* Mobile Back Button */}
                  <button
                    onClick={() => setMobileShowChat(false)}
                    className="p-2 sm:px-2.5 sm:py-1.5 bg-[#E3F2FD] text-[#0D47A1] hover:bg-[#90CAF9]/40 rounded-xl text-xs font-bold md:hidden cursor-pointer flex items-center gap-1 border border-[#90CAF9]/50 shadow-2xs shrink-0"
                    title="কথোপকথন তালিকায় ফিরে যান"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span className="hidden xs:inline">ফিরে যান</span>
                  </button>

                  {/* Recipient Avatar */}
                  <div className="relative shrink-0">
                    {activeConversation.recipient?.image ? (
                      <img
                        src={activeConversation.recipient.image}
                        alt={activeConversation.recipient.name || "Recipient"}
                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-[#90CAF9]"
                      />
                    ) : (
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9] font-bold text-xs flex items-center justify-center">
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

                  {/* Recipient Name, Role & Status */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                      <h3 className="text-xs sm:text-sm font-bold text-[#0D47A1] truncate max-w-[140px] sm:max-w-xs">
                        {activeConversation.recipient?.name || "ব্যবহারকারী"}
                      </h3>
                      <span className="text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9] shrink-0">
                        {siteConfig.roleLabels?.[activeConversation.recipient?.role]?.bn ||
                          "ব্যবহারকারী"}
                      </span>
                      {activeConversation.recipient?.isOnline ? (
                        <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1 shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>অনলাইন</span>
                        </span>
                      ) : (
                        <span className="hidden sm:inline text-[10px] text-slate-400 shrink-0">
                          {activeConversation.recipient?.lastActiveAt
                            ? `সর্বশেষ: ${new Date(
                              activeConversation.recipient.lastActiveAt
                            ).toLocaleTimeString("bn-BD", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}`
                            : "অফলাইন"}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 truncate">
                      {activeConversation.recipient?.email}
                    </p>
                  </div>
                </div>

                {/* Header Right Actions */}
                <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                  <div
                    className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E3F2FD]/60 border border-[#90CAF9]/40 text-[10px] text-[#0D47A1] font-medium"
                    title="কথোপকথনের বার্তাগুলো ৭ দিন পর স্বয়ংক্রিয়ভাবে মুছে যায়"
                  >
                    <Clock className="w-3 h-3 text-[#2196F3]" />
                    <span>৭ দিনে স্বয়ংক্রিয় ডিলিট</span>
                  </div>

                  <button
                    onClick={() => setClearHistoryModalOpen(true)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                    title="চ্যাট হিস্ট্রি মুছুন"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => fetchMessages(activeConversation.id)}
                    className="p-2 text-slate-400 hover:text-[#0D47A1] hover:bg-[#E3F2FD]/50 rounded-lg transition cursor-pointer"
                    title="রিফ্রেশ করুন"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Messages Body */}
              <div
                ref={chatContainerRef}
                onScroll={handleChatScroll}
                className="flex-1 overflow-y-auto px-3 py-4 sm:p-4 space-y-3.5 bg-[#F8FAFD]/60 overscroll-contain"
              >
                {loadingMessages ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="w-6 h-6 text-[#0D47A1] animate-spin" />
                  </div>
                ) : messages.length > 0 ? (
                  messages.map((msg) => {
                    const msgId = msg.id || msg._id;
                    const isSelf = String(msg.senderId) === String(currentUser?.id);

                    const reactionsMap = (Array.isArray(msg.reactions) ? msg.reactions : []).reduce(
                      (acc, r) => {
                        acc[r.emoji] = acc[r.emoji] || [];
                        acc[r.emoji].push(r);
                        return acc;
                      },
                      {}
                    );

                    return (
                      <div
                        key={msgId}
                        className={`flex flex-col group relative ${isSelf ? "items-end" : "items-start"
                          }`}
                      >
                        {/* Wrapper for hover/tap reaction bar, bubble and reaction chips */}
                        <div
                          className={`relative max-w-[85%] sm:max-w-[75%] lg:max-w-[68%] ${isSelf ? "text-right" : "text-left"
                            }`}
                        >
                          {/* Quick Reactions Bar */}
                          <div
                            className={`reaction-container absolute -top-9 ${isSelf ? "right-0" : "left-0"
                              } z-20 flex items-center gap-0.5 bg-white border border-[#90CAF9]/60 shadow-md rounded-full px-1.5 py-1 transition-all duration-150 ${activeReactionMsgId === msgId
                                ? "opacity-100 scale-100 pointer-events-auto"
                                : "opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto"
                              }`}
                          >
                            {REACTION_EMOJIS.map((emoji) => {
                              const hasReacted =
                                Array.isArray(msg.reactions) &&
                                msg.reactions.some(
                                  (r) =>
                                    String(r.userId) === String(currentUser?.id) &&
                                    r.emoji === emoji
                                );
                              return (
                                <button
                                  key={emoji}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleReaction(msgId, emoji);
                                  }}
                                  className={`w-7 h-7 sm:w-6 sm:h-6 flex items-center justify-center text-sm sm:text-xs hover:scale-125 transition-transform rounded-full cursor-pointer ${hasReacted
                                      ? "bg-[#E3F2FD] ring-1 ring-[#2196F3]"
                                      : "hover:bg-slate-100"
                                    }`}
                                  title={emoji}
                                >
                                  {emoji}
                                </button>
                              );
                            })}
                          </div>

                          {/* Message Bubble */}
                          <div
                            onClick={() => {
                              setActiveReactionMsgId((prev) => (prev === msgId ? null : msgId));
                            }}
                            className={`rounded-2xl px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs shadow-xs text-left cursor-pointer sm:cursor-default break-words ${isSelf
                                ? "bg-[#0D47A1] text-white rounded-br-xs"
                                : "bg-white text-slate-800 border border-[#90CAF9]/50 rounded-bl-xs"
                              }`}
                          >
                            {/* Text */}
                            {msg.text && (
                              <p className="whitespace-pre-wrap leading-relaxed break-words">
                                {msg.text}
                              </p>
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
                                      className="max-h-44 sm:max-h-52 w-full rounded-lg object-cover hover:opacity-95"
                                    />
                                  </a>
                                ) : (
                                  <a
                                    href={msg.attachment.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`flex items-center gap-2 p-2 rounded-lg text-[11px] font-bold ${isSelf
                                        ? "bg-white/10 text-white"
                                        : "bg-[#E3F2FD] text-[#0D47A1]"
                                      }`}
                                  >
                                    <Paperclip className="w-3.5 h-3.5 shrink-0" />
                                    <span className="truncate">
                                      {msg.attachment.fileName || "সংযুক্ত ফাইল"}
                                    </span>
                                  </a>
                                )}
                              </div>
                            )}

                            {/* Timestamp & Read Tick */}
                            <div
                              className={`flex items-center gap-1 justify-end text-[9px] mt-1 ${isSelf ? "text-blue-200" : "text-slate-400"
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

                          {/* Reaction Badges Below Bubble */}
                          {Object.keys(reactionsMap).length > 0 && (
                            <div
                              className={`flex flex-wrap gap-1 mt-1 ${isSelf ? "justify-end" : "justify-start"
                                }`}
                            >
                              {Object.entries(reactionsMap).map(([emoji, reacts]) => {
                                const myReact = reacts.some(
                                  (r) => String(r.userId) === String(currentUser?.id)
                                );
                                const userNames = reacts
                                  .map((r) => r.userName || "ব্যবহারকারী")
                                  .join(", ");
                                return (
                                  <button
                                    key={emoji}
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleReaction(msgId, emoji);
                                    }}
                                    title={`${userNames} (${reacts.length})`}
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition shadow-2xs cursor-pointer ${myReact
                                        ? "bg-[#E3F2FD] border-[#2196F3] text-[#0D47A1]"
                                        : "bg-white/95 border-slate-200 text-slate-700 hover:bg-slate-50"
                                      }`}
                                  >
                                    <span>{emoji}</span>
                                    <span>{reacts.length}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-4 sm:p-6 space-y-2">
                    <Sparkles className="w-8 h-8 text-[#2196F3]" />
                    <p className="text-xs font-bold text-[#0D47A1]">
                      কোনো পূর্ববর্তী বার্তা পাওয়া যায়নি
                    </p>
                    <p className="text-[11px] text-slate-500 max-w-sm">
                      নিচের বার্তা বাক্সে লিখে সহজে ইসলামিক সম্ভাষণ বা প্রশ্নের মাধ্যমে আলোচনা শুরু করুন।
                    </p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Islamic Phrases */}
              <div className="px-3 sm:px-4 py-1.5 bg-white border-t border-[#90CAF9]/30 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
                <span className="text-[10px] text-slate-400 shrink-0">দ্রুত বার্তা:</span>
                {QUICK_PHRASES.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => setInputText((prev) => (prev ? `${prev} ${phrase}` : phrase))}
                    className="text-[10px] font-semibold text-[#0D47A1] bg-[#E3F2FD]/50 hover:bg-[#E3F2FD] border border-[#90CAF9]/40 rounded-full px-2.5 py-1 sm:py-0.5 whitespace-nowrap transition cursor-pointer shrink-0"
                  >
                    {phrase}
                  </button>
                ))}
              </div>

              {/* Attachment Preview Box */}
              {attachment && (
                <div className="px-3 sm:px-4 py-2 bg-blue-50/70 border-t border-blue-200 flex items-center justify-between gap-2 text-xs text-[#0D47A1] shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <Paperclip className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                    <span className="font-bold truncate">{attachment.fileName}</span>
                  </div>
                  <button
                    onClick={() => setAttachment(null)}
                    className="text-red-500 hover:text-red-700 p-1 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Message Input Area with Emoji Picker */}
              <div className="relative shrink-0">
                {/* Floating Emoji Picker Popover */}
                {showEmojiPicker && (
                  <div
                    ref={emojiPickerRef}
                    className="absolute bottom-full left-2 right-2 sm:left-3 sm:right-auto mb-2 sm:w-80 bg-white rounded-2xl shadow-xl border border-[#90CAF9]/60 p-3 z-30 animate-in fade-in slide-in-from-bottom-2 duration-150"
                  >
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                      <span className="text-xs font-bold text-[#0D47A1] flex items-center gap-1.5">
                        <Smile className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>ইমোজি বাছাই করুন</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowEmojiPicker(false)}
                        className="text-slate-400 hover:text-slate-600 p-1 rounded-md cursor-pointer"
                        title="বন্ধ করুন"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-3 max-h-52 sm:max-h-56 overflow-y-auto pr-1">
                      {EMOJI_CATEGORIES.map((cat) => (
                        <div key={cat.name}>
                          <p className="text-[10px] font-bold text-slate-400 mb-1.5">{cat.name}</p>
                          <div className="grid grid-cols-5 gap-1">
                            {cat.emojis.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => {
                                  setInputText((prev) => (prev ? `${prev} ${emoji}` : emoji));
                                }}
                                className="h-9 sm:h-8 flex items-center justify-center text-lg hover:bg-[#E3F2FD] rounded-xl transition cursor-pointer hover:scale-110"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleSendMessage}
                  className="p-2 sm:p-3 bg-white border-t border-[#90CAF9]/40 flex items-end gap-1.5 sm:gap-2"
                >
                  {/* File Attachment Button */}
                  <div className="shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingAttachment}
                      className="p-2 sm:p-2.5 text-slate-500 hover:text-[#0D47A1] hover:bg-[#E3F2FD] rounded-xl transition cursor-pointer"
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

                  {/* Emoji Picker Toggle Button */}
                  <button
                    type="button"
                    onClick={() => setShowEmojiPicker((prev) => !prev)}
                    className={`p-2 sm:p-2.5 rounded-xl transition cursor-pointer shrink-0 ${showEmojiPicker
                        ? "bg-[#E3F2FD] text-[#0D47A1]"
                        : "text-slate-500 hover:text-[#0D47A1] hover:bg-[#E3F2FD]"
                      }`}
                    title="ইমোজি"
                  >
                    <Smile className="w-4 h-4" />
                  </button>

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
                    placeholder="আপনার বার্তা লিখুন..."
                    className="flex-1 min-w-0 max-h-28 p-2 sm:p-2.5 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs text-slate-800 focus:outline-hidden focus:border-[#2196F3] resize-none"
                  />

                  {/* Send Button */}
                  <button
                    type="submit"
                    disabled={sending || (!inputText.trim() && !attachment)}
                    className="p-2 sm:p-2.5 bg-[#0D47A1] hover:bg-[#2196F3] disabled:opacity-40 text-white rounded-xl shadow-xs transition cursor-pointer shrink-0"
                    title="বার্তা পাঠান"
                  >
                    {sending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </form>
              </div>
            </>
          ) : (
            /* Empty State when no conversation is selected */
            <div className="h-full flex flex-col items-center justify-center p-6 sm:p-8 text-center space-y-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9] flex items-center justify-center shadow-xs">
                <MessageSquare className="w-7 h-7 sm:w-8 sm:h-8" />
              </div>
              <div className="max-w-md space-y-1.5">
                <h3 className="text-sm sm:text-base font-bold text-[#0D47A1]">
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
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl max-w-md w-full border border-[#90CAF9] shadow-2xl p-4 sm:p-5 space-y-4 animate-in fade-in duration-150 max-h-[88dvh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3 shrink-0">
              <h3 className="text-xs sm:text-sm font-bold text-[#0D47A1] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#2196F3] shrink-0" />
                <span>নতুন বার্তা প্রেরণের প্রাপক নির্বাচন</span>
              </h3>
              <button
                onClick={() => setNewChatModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 shrink-0">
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

            <div className="flex-1 overflow-y-auto divide-y divide-[#90CAF9]/20 overscroll-contain">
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
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9] shrink-0">
                      {siteConfig.roleLabels?.[contact.role]?.bn || contact.role}
                    </span>
                  </button>
                ))
              ) : (
                <div className="p-6 text-center space-y-2">
                  <Lock className="w-6 h-6 text-amber-500 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">কোনো অনুমোদিত যোগাযোগ নেই</p>
                  <p className="text-[11px] text-slate-500">
                    প্রতিষ্ঠানিক নিরাপত্তা নীতির অংশ হিসেবে সুপার অ্যাডমিনের অনুমোদন ছাড়া সরাসরি কাউকে বার্তা পাঠানো যায় না।
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Super Admin Contact Permission Management */}
      {adminModalOpen && currentUser?.role === "super_admin" && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl max-w-2xl w-full border border-[#90CAF9] shadow-2xl p-4 sm:p-6 space-y-4 sm:space-y-5 animate-in fade-in duration-150 max-h-[92dvh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3 shrink-0 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Shield className="w-5 h-5 text-[#0D47A1] shrink-0" />
                <h3 className="text-sm sm:text-base font-black text-[#0D47A1] truncate">
                  সুপার অ্যাডমিন: যোগাযোগ অনুমতি ব্যবস্থাপনা
                </h3>
              </div>
              <button
                onClick={() => setAdminModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Grant Permission Form */}
            <form
              onSubmit={handleGrantPermission}
              className="p-3 sm:p-4 rounded-xl bg-[#E3F2FD]/40 border border-[#90CAF9]/60 space-y-3 shrink-0"
            >
              <p className="text-xs font-bold text-[#0D47A1]">
                নতুন ব্যবহারকারীদ্বয়ের মধ্যে বার্তা প্রেরণের অনুমতি প্রদান করুন:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="min-w-0">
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

                <div className="min-w-0">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    দ্বিতীয় ব্যবহারকারী (User B) *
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
                  className="btn-primary py-2 px-4 sm:px-5 text-xs flex items-center justify-center gap-1.5 cursor-pointer w-full sm:w-auto"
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
            <div className="flex-1 overflow-y-auto space-y-2 border border-[#90CAF9]/30 rounded-xl p-2.5 sm:p-3 overscroll-contain">
              <p className="text-xs font-bold text-[#0D47A1] mb-2">
                বর্তমানে অনুমোদিত যোগাযোগের তালিকা ({permissionsList.length}টি জোড়া):
              </p>

              {permissionsList.length > 0 ? (
                permissionsList.map((perm) => (
                  <div
                    key={perm.id}
                    className="p-2.5 sm:p-3 rounded-xl border border-[#90CAF9]/40 bg-white flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 flex-wrap">
                      <div className="text-left min-w-0">
                        <p className="font-bold text-[#0D47A1] truncate">{perm.userA.name}</p>
                        <span className="text-[10px] text-slate-500">
                          {siteConfig.roleLabels?.[perm.userA.role]?.bn || perm.userA.role}
                        </span>
                      </div>
                      <span className="text-[#2196F3] font-black text-sm shrink-0">⇄</span>
                      <div className="text-left min-w-0">
                        <p className="font-bold text-[#0D47A1] truncate">{perm.userB.name}</p>
                        <span className="text-[10px] text-slate-500">
                          {siteConfig.roleLabels?.[perm.userB.role]?.bn || perm.userB.role}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRevokePermission(perm.id)}
                      disabled={revokingId === perm.id}
                      className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition cursor-pointer shrink-0"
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

      {/* Clear Chat History Confirmation Modal */}
      {clearHistoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-[#90CAF9]/40 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 text-center mb-1">
              চ্যাট হিস্ট্রি মুছবেন?
            </h3>
            <p className="text-xs text-slate-500 text-center mb-4 leading-relaxed">
              আপনি কি নিশ্চিত যে এই কথোপকথনের সমস্ত বার্তা মুছে ফেলতে চান? এটি মুছে ফেলার পর আর পুনরুদ্ধার করা যাবে না।
            </p>
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => setClearHistoryModalOpen(false)}
                disabled={clearingHistory}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer flex-1"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleClearChatHistory}
                disabled={clearingHistory}
                className="px-3.5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition cursor-pointer flex-1 flex items-center justify-center gap-1.5 shadow-xs"
              >
                {clearingHistory ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>মুছছে...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>হ্যাঁ, মুছে ফেলুন</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}