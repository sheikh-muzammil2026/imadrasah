import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getUsersCollection } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-helper";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    const usersCollection = getUsersCollection();
    await usersCollection.updateOne(
      { _id: ObjectId.isValid(user.id) ? new ObjectId(user.id) : user.id },
      { $set: { lastActiveAt: new Date() } }
    );

    return NextResponse.json({ success: true, timestamp: Date.now() });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
