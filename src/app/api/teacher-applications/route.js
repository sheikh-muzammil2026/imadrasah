import { NextResponse } from "next/server";
import { getTeacherApplicationsCollection } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/teacher-applications
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const department = searchParams.get("department");
    const search = searchParams.get("search");

    const query = {};
    if (status) query.status = status;
    if (department) query.department = department;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { teacherId: { $regex: search, $options: "i" } },
        { nationality: { $regex: search, $options: "i" } },
      ];
    }

    const collection = getTeacherApplicationsCollection();
    const rawApplications = await collection
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    const applications = rawApplications.map((doc) => ({
      ...doc,
      _id: doc._id ? String(doc._id) : "",
    }));

    return NextResponse.json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Error in GET /api/teacher-applications:", error);
    return NextResponse.json(
      { success: false, message: "আবেদন তালিকা লোড করতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}

// POST /api/teacher-applications
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      name,
      fatherName,
      dateOfBirth,
      countryCode,
      phone,
      phoneNumber,
      email,
      nationality,
      countryOfResidence,
      countryOther,
      idType,
      idNumber,
      qualification,
      fieldOfStudy,
      institutionAttended,
      languages,
      department,
      experience,
      photoUrl,
      photoType,
      photoPublicId,
      cvUrl,
      cvType,
      cvPublicId,
      cvFileName,
      cvFileSize,
      certificatesUrl,
      certificatesType,
      certificatesPublicId,
      certificatesFileName,
      hoursAvailable,
      devices,
      internetQuality,
      environment,
      techSkills,
      specialSkills,
      multiculturalComfort,
    } = body;

    const fullPhone = String(phone || (countryCode && phoneNumber ? `${countryCode} ${phoneNumber}` : phoneNumber) || "").trim();

    if (!name || !fullPhone || !email || !qualification || !department) {
      return NextResponse.json(
        {
          success: false,
          message: "অনুগ্রহ করে সকল আবশ্যক তথ্য (নাম, ফোন, ইমেইল, শিক্ষাগত যোগ্যতা ও বিভাগ) পূরণ করুন।",
        },
        { status: 400 }
      );
    }

    const resolvedCvUrl = cvUrl ? String(cvUrl).trim() : "";
    const isUploadedCv = cvType === "pdf" || cvType === "upload" || cvType === "file";
    const resolvedCvType = isUploadedCv ? "upload" : "drive";

    if (!resolvedCvUrl) {
      return NextResponse.json(
        {
          success: false,
          message:
            isUploadedCv
              ? "অনুগ্রহ করে আপনার জীবনবৃত্তান্ত / সিভি (.pdf, .doc, .docx) ফাইল আপলোড করুন।"
              : "অনুগ্রহ করে আপনার সিভির বৈধ Google Drive লিংক প্রদান করুন।",
        },
        { status: 400 }
      );
    }

    try {
      const parsedCvUrl = new URL(resolvedCvUrl);
      if (!["http:", "https:"].includes(parsedCvUrl.protocol)) {
        throw new Error("Invalid protocol");
      }
    } catch {
      return NextResponse.json(
        { success: false, message: "সিভির লিংকটি সঠিক নয়। একটি বৈধ https:// লিংক দিন।" },
        { status: 400 }
      );
    }

    const resolvedCountry =
      (countryOfResidence === "other" || countryOfResidence === "অন্যান্য")
        ? String(countryOther || "").trim() || "অন্যান্য"
        : String(countryOfResidence || "").trim();

    const applicationDoc = {
      name: name.trim(),
      fatherName: fatherName ? fatherName.trim() : "",
      dateOfBirth: dateOfBirth || "",
      countryCode: countryCode ? countryCode.trim() : null,
      phone: fullPhone,
      phoneNumber: phoneNumber ? phoneNumber.trim() : fullPhone,
      email: email.trim().toLowerCase(),
      nationality: nationality ? nationality.trim() : "",
      countryOfResidence: resolvedCountry,
      countryOther: countryOther ? countryOther.trim() : null,
      idType: idType || "nid",
      idNumber: idNumber ? idNumber.trim() : "",
      qualification: qualification.trim(),
      fieldOfStudy: fieldOfStudy ? fieldOfStudy.trim() : "",
      institutionAttended: institutionAttended ? institutionAttended.trim() : "",
      languages: languages ? languages.trim() : "বাংলা, ইংরেজি",
      department: department.trim(),
      experience: experience ? experience.trim() : "নতুন",
      photoUrl: photoUrl ? photoUrl.trim() : "",
      photoType: photoType || (photoUrl ? "url" : ""),
      photoPublicId: photoPublicId ? String(photoPublicId).trim() : null,
      cvType: resolvedCvType,
      cvUrl: resolvedCvUrl,
      cvPublicId: isUploadedCv && cvPublicId ? String(cvPublicId).trim() : null,
      cvFileName: isUploadedCv && cvFileName ? String(cvFileName).trim() : null,
      cvFileSize: isUploadedCv && cvFileSize ? Number(cvFileSize) : null,
      certificatesUrl: certificatesUrl ? certificatesUrl.trim() : "",
      certificatesType: certificatesType || (certificatesUrl ? "url" : ""),
      certificatesPublicId: certificatesPublicId ? String(certificatesPublicId).trim() : null,
      certificatesFileName: certificatesFileName ? String(certificatesFileName).trim() : null,
      questionnaire: {
        hoursAvailable: hoursAvailable || "১–২ ঘণ্টা",
        devices: Array.isArray(devices) ? devices : [],
        internetQuality: internetQuality || "ভালো",
        environment: environment || "হ্যাঁ, নিরিবিলি পরিবেশ রয়েছে।",
        techSkills: Array.isArray(techSkills) ? techSkills : [],
        specialSkills: Array.isArray(specialSkills) ? specialSkills : [],
        multiculturalComfort: multiculturalComfort || "হ্যাঁ",
      },
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const collection = getTeacherApplicationsCollection();
    const result = await collection.insertOne(applicationDoc);

    return NextResponse.json(
      {
        success: true,
        message: "আপনার শিক্ষক আবেদনটি সফলভাবে গৃহীত হয়েছে। অ্যাকাডেমিক পর্যালোচনা প্যানেল যাচাই করে দ্রুত যোগাযোগ করবে।",
        applicationId: result.insertedId,
        application: applicationDoc,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in POST /api/teacher-applications:", error);
    return NextResponse.json(
      { success: false, message: "আবেদন জমা দিতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
