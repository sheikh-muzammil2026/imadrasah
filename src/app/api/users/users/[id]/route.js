import { NextResponse } from "next/server";
import { expressFetch } from "@/lib/express-server";

export const dynamic = "force-dynamic";

/**
 * DELETE /api/users/users/[id]
 * Proxies permanent user deletion to the Express backend (`DELETE /api/users/users/:id`)
 * so Express enforces self-deletion protection, Super Admin hierarchy, and audit logging.
 */
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, message: "ব্যবহারকারী আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    const forwardHeaders = {};
    const xUserId = request.headers.get("x-user-id");
    const xUserRole = request.headers.get("x-user-role");
    const xUserEmail = request.headers.get("x-user-email");

    if (xUserId) forwardHeaders["x-user-id"] = xUserId;
    if (xUserRole) forwardHeaders["x-user-role"] = xUserRole;
    if (xUserEmail) forwardHeaders["x-user-email"] = xUserEmail;

    const result = await expressFetch(`/api/users/users/${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
      headers: forwardHeaders,
    });

    return NextResponse.json(
      result.data || {
        success: false,
        message: result.error || "ব্যবহারকারী মুছে ফেলা যায়নি।",
      },
      { status: result.status || (result.ok ? 200 : 500) }
    );
  } catch (error) {
    console.error("DELETE /api/users/users/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "ব্যবহারকারী মুছে ফেলতে অভ্যন্তরীণ ত্রুটি হয়েছে।" },
      { status: 500 }
    );
  }
}
