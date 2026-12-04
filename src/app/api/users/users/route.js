import { NextResponse } from "next/server";
import { getUsersCollection } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role");
    const search = searchParams.get("search");
    const includeInactive = searchParams.get("includeInactive") === "true";

    const query = {};
    if (role && role !== "all") query.role = role;

    // Exclude inactive/suspended students from all active endpoints by default
    if (role === "student" && !includeInactive) {
      query.status = { $nin: ["inactive", "suspended"] };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { studentId: { $regex: search, $options: "i" } },
      ];
    }

    const collection = getUsersCollection();
    const users = await collection
      .find(query, { projection: { password: 0 } })
      .toArray()
      .catch(() => []);

    return NextResponse.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json([], { status: 500 });
  }
}
