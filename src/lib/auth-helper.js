import { ObjectId } from "mongodb";
import { getUsersCollection } from "./db";

/**
 * Extracts and verifies the authenticated user from Next.js request headers or session cookies.
 */
export async function getAuthUser(request) {
  // 1. Extract from headers (injected by proxy.js or client)
  const headerId = request.headers.get("x-user-id");
  const headerRole = request.headers.get("x-user-role");
  const headerEmail = request.headers.get("x-user-email");

  // 2. Extract from cookies
  const qkUserCookie = request.cookies.get("qk_user")?.value;
  const qkRoleCookie = request.cookies.get("qk_role")?.value;

  let parsedCookieUser = null;
  if (qkUserCookie) {
    try {
      parsedCookieUser = JSON.parse(decodeURIComponent(qkUserCookie));
    } catch {
      // Invalid cookie format
    }
  }

  const role =
    headerRole ||
    (qkRoleCookie ? decodeURIComponent(qkRoleCookie) : null) ||
    parsedCookieUser?.role ||
    "student";

  const userId = headerId || parsedCookieUser?.id || parsedCookieUser?._id || null;
  const email = headerEmail || parsedCookieUser?.email || null;

  if (!userId && !email) {
    return null;
  }

  // Lookup in MongoDB users collection to ensure account is fresh & active
  try {
    const usersCollection = getUsersCollection();
    const query = {};
    if (userId) {
      if (ObjectId.isValid(userId)) {
        query.$or = [{ _id: new ObjectId(userId) }, { id: userId }];
      } else {
        query.id = userId;
      }
    } else if (email) {
      query.email = email.toLowerCase().trim();
    }

    const dbUser = await usersCollection.findOne(query);
    if (!dbUser) {
      // If user exists in cookie payload, allow fallback
      if (parsedCookieUser) {
        return {
          id: String(parsedCookieUser.id || parsedCookieUser._id || userId || email),
          name: parsedCookieUser.name || "User",
          email: parsedCookieUser.email || email,
          role: String(parsedCookieUser.role || role).toLowerCase(),
          image: parsedCookieUser.image || null,
        };
      }
      return null;
    }

    if (dbUser.status === "suspended") {
      return null;
    }

    return {
      id: dbUser._id.toString(),
      name: dbUser.name,
      email: dbUser.email,
      role: (dbUser.role || role).toLowerCase(),
      image: dbUser.image || null,
      studentId: dbUser.studentId || null,
      teacherId: dbUser.teacherId || null,
    };
  } catch (err) {
    console.error("getAuthUser error:", err);
    if (parsedCookieUser) {
      return {
        id: String(parsedCookieUser.id || parsedCookieUser._id),
        name: parsedCookieUser.name || "User",
        email: parsedCookieUser.email || email,
        role: String(parsedCookieUser.role || role).toLowerCase(),
        image: parsedCookieUser.image || null,
      };
    }
    return null;
  }
}
