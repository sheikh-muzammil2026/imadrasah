import { NextResponse } from "next/server";
import { checkRateLimit, generateChatbotResponse } from "@/lib/chatbot-engine";

export const dynamic = "force-dynamic";

function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "anonymous";
}

export async function POST(request) {
  try {
    const clientIp = getClientIp(request);
    const rate = checkRateLimit(clientIp);

    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন। আপনি অনুমোদিত সীমা অতিক্রম করেছেন (${rate.retryAfterSec} সেকেন্ড পর আবার চেষ্টা করুন)।`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSec) },
        }
      );
    }

    const body = await request.json().catch(() => null);
    const rawMessage = typeof body?.message === "string" ? body.message.trim() : "";

    if (!rawMessage) {
      return NextResponse.json(
        { success: false, message: "অনুগ্রহ করে আপনার প্রশ্নটি লিখুন।" },
        { status: 400 }
      );
    }

    if (rawMessage.length > 600) {
      return NextResponse.json(
        {
          success: false,
          message: "প্রশ্নটি ৬০০ অক্ষরের মধ্যে সংক্ষিপ্ত করে লিখুন।",
        },
        { status: 400 }
      );
    }

    const history = Array.isArray(body?.history) ? body.history : [];
    const result = await generateChatbotResponse(rawMessage, history);

    return NextResponse.json(
      {
        success: true,
        reply: result.reply,
        links: result.links || [],
        suggestions: result.suggestions || [],
        source: result.source,
      },
      {
        status: 200,
        headers: { "X-RateLimit-Remaining": String(rate.remaining) },
      }
    );
  } catch (error) {
    console.error("Error in POST /api/chatbot:", error);
    return NextResponse.json(
      {
        success: false,
        message: "দুঃখিত, এই মুহূর্তে উত্তর দিতে সমস্যা হচ্ছে। অনুগ্রহ করে একটু পর আবার চেষ্টা করুন।",
      },
      { status: 500 }
    );
  }
}
