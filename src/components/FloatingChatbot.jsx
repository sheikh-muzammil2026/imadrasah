"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  MessageSquareText,
  X,
  Send,
  Sparkles,
  RotateCcw,
  Bot,
  User,
  ExternalLink,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl } from "@/lib/api-client";

const DEFAULT_SUGGESTIONS = [
  "কোর্স ও ফি সম্পর্কে জানুন",
  "ভর্তি প্রক্রিয়া কী?",
  "ক্লাসের সময়সূচি ও মাধ্যম",
  "নারী শিক্ষিকা আছেন কি?",
  "যোগাযোগের তথ্য",
];

function createWelcomeMessage() {
  return {
    id: "welcome",
    role: "assistant",
    content: `আস-সালামু আলাইকুম! আমি **${siteConfig.identity.name.shortBn}**-এর এআই সহায়িকা। আমাদের অনলাইন কুরআন ও হিফজ কোর্স, ফি, ভর্তি প্রক্রিয়া, সময়সূচি বা যোগাযোগ সম্পর্কে যেকোনো প্রশ্ন করতে পারেন।`,
    links: [],
  };
}

function renderFormattedText(text) {
  const lines = String(text || "").split("\n");
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? "mt-1.5" : ""}>
        {parts.map((part, partIdx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={partIdx} className="font-bold">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <span key={partIdx}>{part}</span>;
        })}
      </p>
    );
  });
}

export default function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => [createWelcomeMessage()]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState("");
  const [quickPrompts, setQuickPrompts] = useState(DEFAULT_SUGGESTIONS);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const msgSeqRef = useRef(1);

  const nextMsgId = (prefix) => {
    msgSeqRef.current += 1;
    return `${prefix}-${msgSeqRef.current}`;
  };

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, messages, isSending]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const sendMessage = async (textOverride) => {
    const text = (typeof textOverride === "string" ? textOverride : input).trim();
    if (!text || isSending) return;

    setErrorBanner("");
    const userMsg = {
      id: nextMsgId("user"),
      role: "user",
      content: text,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (typeof textOverride !== "string") {
      setInput("");
    }
    setIsSending(true);

    try {
      const historyPayload = nextMessages
        .filter((m) => m.id !== "welcome")
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch(buildApiUrl("/api/chatbot"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: historyPayload.slice(0, -1),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        const errMsg =
          data.message ||
          "এই মুহূর্তে উত্তর পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন অথবা হোয়াটসঅ্যাপে যোগাযোগ করুন।";
        setErrorBanner(errMsg);
        setMessages((prev) => [
          ...prev,
          {
            id: nextMsgId("err"),
            role: "assistant",
            isError: true,
            content: errMsg,
            links: [{ label: "যোগাযোগ পেজ", href: "/contact" }],
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: nextMsgId("bot"),
            role: "assistant",
            content: data.reply,
            links: Array.isArray(data.links) ? data.links : [],
          },
        ]);
        if (Array.isArray(data.suggestions) && data.suggestions.length > 0) {
          setQuickPrompts(data.suggestions);
        }
      }
    } catch {
      const fallbackErr = `সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে ইন্টারনেট পরীক্ষা করুন অথবা সরাসরি হোয়াটসঅ্যাপে (${siteConfig.contact.phone}) যোগাযোগ করুন।`;
      setErrorBanner(fallbackErr);
      setMessages((prev) => [
        ...prev,
        {
          id: nextMsgId("neterr"),
          role: "assistant",
          isError: true,
          content: fallbackErr,
          links: [{ label: "যোগাযোগ পেজ", href: "/contact" }],
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleReset = () => {
    setMessages([createWelcomeMessage()]);
    setQuickPrompts(DEFAULT_SUGGESTIONS);
    setErrorBanner("");
    setInput("");
  };

  return (
    <div className="print:hidden">
      {/* Floating Trigger Button — Stacked cleanly above WhatsAppButton */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={`${siteConfig.identity.name.shortBn} AI সহায়িকা খুলুন`}
          className="fixed bottom-36 md:bottom-24 right-3 z-50 bg-gradient-to-br from-[#0D47A1] to-[#2196F3] text-white p-3.5 rounded-full shadow-[0_6px_20px_rgba(13,71,161,0.38)] border border-white/25 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2 group cursor-pointer"
        >
          <span className="relative flex items-center justify-center">
            <MessageSquareText className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0D47A1]" />
          </span>
          <span className="hidden sm:inline text-xs font-bold pr-1">
            AI সহায়িকা
          </span>
        </button>
      )}

      {/* Collapsible Chat Drawer */}
      {isOpen && (
        <section
          role="dialog"
          aria-label={`${siteConfig.identity.name.shortBn} AI চ্যাটবট`}
          className="fixed bottom-4 right-3 sm:right-4 z-[60] w-[calc(100vw-1.5rem)] sm:w-[390px] max-h-[min(78vh,560px)] flex flex-col bg-white rounded-2xl shadow-[0_20px_50px_rgba(13,71,161,0.24)] border border-[#90CAF9]/80 overflow-hidden"
        >
          {/* Drawer Header */}
          <div className="bg-gradient-to-r from-[#0D47A1] via-[#1053B8] to-[#1976D2] text-white px-4 py-3.5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-[#E3F2FD]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold leading-tight truncate">
                  {siteConfig.identity.name.shortBn} AI সহায়িকা
                </h3>
                <p className="text-[11px] text-[#E3F2FD]/90 flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  <span className="truncate">কোর্স, ভর্তি ও তথ্যে ২৪/৭ সহায়তা</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                title="নতুন কথোপকথন শুরু করুন"
                aria-label="নতুন কথোপকথন শুরু করুন"
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="চ্যাট বন্ধ করুন"
                aria-label="চ্যাট বন্ধ করুন"
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F4F9FE]">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2 ${
                    isUser ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                      isUser
                        ? "bg-[#0D47A1] text-white border-[#0D47A1]"
                        : "bg-[#E3F2FD] text-[#0D47A1] border-[#90CAF9]"
                    }`}
                  >
                    {isUser ? (
                      <User className="w-3.5 h-3.5" />
                    ) : (
                      <Bot className="w-3.5 h-3.5" />
                    )}
                  </div>

                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs ${
                      isUser
                        ? "bg-[#0D47A1] text-white rounded-tr-sm"
                        : msg.isError
                        ? "bg-rose-50 text-rose-800 border border-rose-200 rounded-tl-sm"
                        : "bg-white text-slate-700 border border-[#90CAF9]/50 rounded-tl-sm"
                    }`}
                  >
                    {renderFormattedText(msg.content)}

                    {Array.isArray(msg.links) && msg.links.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2 border-t border-[#90CAF9]/35">
                        {msg.links.map((lk) => (
                          <Link
                            key={`${msg.id}-${lk.href}`}
                            href={lk.href}
                            onClick={() => setIsOpen(false)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0D47A1] bg-[#E3F2FD] hover:bg-[#0D47A1] hover:text-white border border-[#90CAF9] px-2.5 py-1 rounded-full transition"
                          >
                            <span>{lk.label}</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-start gap-2">
                <div className="w-7 h-7 rounded-full bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9] flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="bg-white border border-[#90CAF9]/50 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-xs text-slate-500 flex items-center gap-2 shadow-2xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2196F3]" />
                  <span>উত্তর প্রস্তুত হচ্ছে...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestion Chips */}
          <div className="px-3 py-2 bg-white border-t border-[#90CAF9]/40 flex gap-1.5 overflow-x-auto shrink-0">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isSending}
                onClick={() => sendMessage(prompt)}
                className="shrink-0 text-[11px] font-semibold text-[#0D47A1] bg-[#E3F2FD]/75 hover:bg-[#0D47A1] hover:text-white border border-[#90CAF9]/70 px-2.5 py-1 rounded-full transition cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Error Notice Strip */}
          {errorBanner && (
            <div className="px-3 py-1.5 bg-rose-50 border-t border-rose-200 flex items-center gap-1.5 text-[11px] text-rose-700 shrink-0">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{errorBanner}</span>
            </div>
          )}

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-[#90CAF9]/50 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={600}
              disabled={isSending}
              placeholder="আপনার প্রশ্ন লিখুন..."
              aria-label="আপনার প্রশ্ন লিখুন"
              className="flex-1 px-3 py-2 text-xs rounded-xl border border-[#90CAF9]/80 bg-[#E3F2FD]/25 text-slate-800 focus:outline-hidden focus:border-[#2196F3] focus:ring-1 focus:ring-[#90CAF9]"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              aria-label="বার্তা পাঠান"
              className="p-2.5 rounded-xl bg-[#0D47A1] hover:bg-[#09357A] text-white transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
