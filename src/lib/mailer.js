import nodemailer from "nodemailer";
import { siteConfig } from "@/config/siteConfig";

/**
 * Creates Nodemailer Transporter using environment variables
 */
function createTransporter() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT) || 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });
}

/**
 * Sends a 6-digit OTP email for email change or verification
 */
export async function sendOtpEmail({ toEmail, otp, userName }) {
  const instituteNameBn = siteConfig.identity.name.bn;
  const instituteNameEn = siteConfig.identity.name.en;
  const fromAddress =
    process.env.SMTP_FROM || `"${instituteNameEn}" <${siteConfig.contact.email}>`;

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="bn">
    <head>
      <meta charset="utf-8">
      <title>ইমেইল পরিবর্তনের ভেরিফিকেশন কোড</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px; color: #1e293b; }
        .container { max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #90CAF9; box-shadow: 0 4px 12px rgba(13, 71, 161, 0.08); }
        .header { background: #0D47A1; color: #ffffff; padding: 32px 24px; text-align: center; }
        .header h1 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: 0.5px; }
        .header p { margin: 6px 0 0 0; font-size: 13px; color: #90CAF9; }
        .content { padding: 32px 24px; }
        .greeting { font-size: 15px; font-weight: 600; margin-bottom: 12px; }
        .message { font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 24px; }
        .otp-box { background: #E3F2FD; border: 2px dashed #2196F3; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0; }
        .otp-code { font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #0D47A1; margin: 0; }
        .otp-sub { font-size: 12px; color: #1976D2; font-weight: 600; margin-top: 8px; }
        .warning { background: #FFF8E1; border-left: 4px solid #FFA000; padding: 12px 16px; border-radius: 6px; font-size: 12px; color: #78350F; line-height: 1.5; margin-top: 24px; }
        .footer { background: #F8FAFC; padding: 20px 24px; text-align: center; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${instituteNameBn}</h1>
          <p>${instituteNameEn}</p>
        </div>
        <div class="content">
          <p class="greeting">আসসালামু আলাইকুম ${userName ? userName : "সম্মানিত ব্যবহারকারী"},</p>
          <p class="message">
            আপনার অ্যাকাউন্টের ইমেইল ঠিকানা পরিবর্তনের জন্য একটি অনুরোধ গ্রহণ করা হয়েছে। ইমেইল পরিবর্তন নিশ্চিত করতে নিচের ৬ ডিজিটের ভেরিফিকেশন ওটিপি (OTP) কোডটি ব্যবহার করুন:
          </p>
          <div class="otp-box">
            <p class="otp-code">${otp}</p>
            <p class="otp-sub">এই কোডটি পরবর্তী ১৫ মিনিটের জন্য কার্যকর থাকবে</p>
          </div>
          <div class="warning">
            <strong>সতর্কতা:</strong> আপনি যদি এই ইমেইল পরিবর্তনের অনুরোধ না করে থাকেন, তবে অবিলম্বে আমাদের সাথে যোগাযোগ করুন এবং আপনার অ্যাকাউন্টের পাসওয়ার্ড পরিবর্তন করুন। এই কোডটি কারও সাথে শেয়ার করবেন না।
          </div>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} ${instituteNameBn}। সর্বস্বত্ব সংরক্ষিত।</p>
          <p>সহযোগিতার জন্য ইমেইল: ${siteConfig.contact.email} | হোয়াটসঅ্যাপ: ${siteConfig.contact.whatsapp}</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const transporter = createTransporter();

  if (!transporter) {
    console.log(
      `\n=========================================\n[MAILER DEV MODE - NO SMTP CREDENTIALS]\nTo: ${toEmail}\nOTP Code: ${otp}\nSubject: ইমেইল পরিবর্তনের ভেরিফিকেশন কোড\n=========================================\n`
    );
    return {
      success: true,
      simulated: true,
      message: "SMTP তথ্য কনফিগার না থাকায় ডেভেলপমেন্ট মোডে লগ করা হয়েছে।",
    };
  }

  try {
    const info = await transporter.sendMail({
      from: fromAddress,
      to: toEmail,
      subject: `[${siteConfig.identity.name.shortBn}] আপনার ভেরিফিকেশন কোড: ${otp}`,
      html: htmlContent,
    });
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Nodemailer send error:", error);
    throw error;
  }
}

/**
 * Sends a password reset OTP or notification
 */
export async function sendPasswordResetEmail({ toEmail, otp, userName }) {
  const instituteNameBn = siteConfig.identity.name.bn;
  const instituteNameEn = siteConfig.identity.name.en;
  const fromAddress =
    process.env.SMTP_FROM || `"${instituteNameEn}" <${siteConfig.contact.email}>`;

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="bn">
    <head>
      <meta charset="utf-8">
      <title>পাসওয়ার্ড রিসেট ভেরিফিকেশন কোড</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px; color: #1e293b; }
        .container { max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #90CAF9; }
        .header { background: #0D47A1; color: #ffffff; padding: 28px 24px; text-align: center; }
        .header h1 { margin: 0; font-size: 18px; font-weight: 800; }
        .content { padding: 32px 24px; }
        .otp-box { background: #E3F2FD; border: 2px dashed #2196F3; border-radius: 12px; padding: 18px; text-align: center; margin: 20px 0; }
        .otp-code { font-size: 32px; font-weight: 900; letter-spacing: 6px; color: #0D47A1; margin: 0; }
        .footer { background: #F8FAFC; padding: 16px 24px; text-align: center; font-size: 11px; color: #64748b; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${instituteNameBn}</h1>
        </div>
        <div class="content">
          <p>আসসালামু আলাইকুম ${userName ? userName : "সম্মানিত ব্যবহারকারী"},</p>
          <p>আপনার অ্যাকাউন্টের পাসওয়ার্ড রিসেট করার জন্য অনুরোধ করা হয়েছে। নিচের কোডটি ব্যবহার করে নতুন পাসওয়ার্ড সেট করুন:</p>
          <div class="otp-box">
            <p class="otp-code">${otp}</p>
            <p style="font-size:12px; color:#1976D2; margin-top:6px;">মেয়াদ: ১৫ মিনিট</p>
          </div>
          <p style="font-size:12px; color:#64748b;">আপনি এই অনুরোধ না করে থাকলে অবিলম্বে অ্যাডমিনের সাথে যোগাযোগ করুন।</p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} ${instituteNameBn}। সর্বস্বত্ব সংরক্ষিত।</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const transporter = createTransporter();

  if (!transporter) {
    console.log(
      `\n=========================================\n[MAILER DEV MODE - PASSWORD RESET]\nTo: ${toEmail}\nOTP Code: ${otp}\n=========================================\n`
    );
    return {
      success: true,
      simulated: true,
      message: "SMTP কনফিগার না থাকায় ডেভেলপমেন্ট মোডে লগ করা হয়েছে।",
    };
  }

  try {
    const info = await transporter.sendMail({
      from: fromAddress,
      to: toEmail,
      subject: `[${siteConfig.identity.name.shortBn}] পাসওয়ার্ড রিসেট কোড: ${otp}`,
      html: htmlContent,
    });
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Nodemailer send error:", error);
    throw error;
  }
}
