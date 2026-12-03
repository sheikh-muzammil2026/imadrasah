import crypto from "crypto";

export function getCloudinaryConfig() {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();
  return {
    cloudName,
    apiKey,
    apiSecret,
    isConfigured: Boolean(cloudName && apiKey && apiSecret),
  };
}

function getExpressApiBase() {
  return (process.env.NEXT_PUBLIC_SERVER_API || "").trim().replace(/\/+$/, "");
}

function signCloudinaryParams(params, apiSecret) {
  const toSign = Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== "")
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return crypto
    .createHash("sha1")
    .update(`${toSign}${apiSecret}`)
    .digest("hex");
}

/**
 * Upload an image or raw PDF data URI to Cloudinary.
 * Uses local CLOUDINARY_* env vars if configured; otherwise delegates to Express server API.
 */
export async function uploadToCloudinary({
  file,
  folder = "imadrasah/gallery",
  resourceType = "image",
  publicId,
  fileName,
  fileSize,
  accessMode,
  authHeaders = {},
}) {
  const { cloudName, apiKey, apiSecret, isConfigured } = getCloudinaryConfig();

  if (isConfigured) {
    const timestamp = Math.floor(Date.now() / 1000);
    const signParams = { folder, timestamp };
    if (publicId) signParams.public_id = publicId;
    if (accessMode) signParams.access_mode = accessMode;

    const signature = signCloudinaryParams(signParams, apiSecret);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", apiKey);
    formData.append("timestamp", String(timestamp));
    formData.append("folder", folder);
    formData.append("signature", signature);
    if (publicId) formData.append("public_id", publicId);
    if (accessMode) formData.append("access_mode", accessMode);

    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
      cloudName
    )}/${encodeURIComponent(resourceType)}/upload`;

    const response = await fetch(endpoint, {
      method: "POST",
      body: formData,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.error) {
      throw new Error(data?.error?.message || "Cloudinary আপলোড ব্যর্থ হয়েছে।");
    }

    return {
      url: data.secure_url || data.url,
      publicId: data.public_id,
      width: data.width || null,
      height: data.height || null,
      format: data.format || null,
      bytes: data.bytes || null,
      resourceType: data.resource_type || resourceType,
    };
  }

  // Fallback: delegate to decoupled Express server where CLOUDINARY_* keys are configured
  const serverBase = getExpressApiBase();
  if (serverBase) {
    let targetPath = `${serverBase}/api/gallery/upload`;
    if (resourceType === "raw") {
      targetPath = `${serverBase}/api/teacher-applications/upload-cv`;
    } else if (folder === "imadrasah/avatars") {
      targetPath = `${serverBase}/api/users/upload-avatar`;
    } else if (folder === "imadrasah/courses") {
      targetPath = `${serverBase}/api/courses/upload-thumbnail`;
    } else if (folder === "imadrasah/teacher-photos") {
      targetPath = `${serverBase}/api/teacher-applications/upload-photo`;
    } else if (folder === "imadrasah/teacher-certificates") {
      targetPath = `${serverBase}/api/teacher-applications/upload-certificate`;
    }

    const response = await fetch(targetPath, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders,
      },
      body: JSON.stringify({ fileData: file, folder, fileName, fileSize }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "ব্যাকএন্ড সার্ভারের মাধ্যমে Cloudinary আপলোড ব্যর্থ হয়েছে।"
      );
    }

    return {
      url: data.url,
      publicId: data.publicId || null,
      width: data.width || null,
      height: data.height || null,
      format: data.format || null,
      bytes: data.bytes || null,
      resourceType,
    };
  }

  throw new Error(
    "Cloudinary কনফিগারেশন পাওয়া যায়নি। .env ফাইলে CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY এবং CLOUDINARY_API_SECRET যুক্ত করুন অথবা Express সার্ভার চালু রাখুন।"
  );
}

/**
 * Destroy an uploaded Cloudinary asset cleanly.
 */
export async function destroyFromCloudinary(
  publicId,
  resourceType = "image",
  authHeaders = {}
) {
  if (!publicId) return { skipped: true };

  const { cloudName, apiKey, apiSecret, isConfigured } = getCloudinaryConfig();

  if (isConfigured) {
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signCloudinaryParams(
      { public_id: publicId, timestamp },
      apiSecret
    );

    const formData = new FormData();
    formData.append("public_id", publicId);
    formData.append("api_key", apiKey);
    formData.append("timestamp", String(timestamp));
    formData.append("signature", signature);

    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
      cloudName
    )}/${encodeURIComponent(resourceType)}/destroy`;

    const response = await fetch(endpoint, {
      method: "POST",
      body: formData,
    });

    return response.json().catch(() => ({}));
  }

  const serverBase = getExpressApiBase();
  if (serverBase) {
    const response = await fetch(`${serverBase}/api/gallery/cloudinary-destroy`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders,
      },
      body: JSON.stringify({ publicId, resourceType }),
    });
    return response.json().catch(() => ({}));
  }

  return { skipped: true };
}
