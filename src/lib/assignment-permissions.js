import {
  getContactPermissionsCollection,
  getTeacherStudentAssignmentsCollection,
} from "@/lib/db";

/**
 * Builds the canonical sorted bidirectional pair key matching
 * /api/messages/admin/permissions, /api/messages/contacts, and /api/messages/conversations.
 */
export function buildContactPairKey(idA, idB) {
  const a = String(idA || "").trim();
  const b = String(idB || "").trim();
  if (!a || !b || a === b) return null;
  const [userAId, userBId] = [a, b].sort();
  return {
    userAId,
    userBId,
    pairKey: `${userAId}_${userBId}`,
  };
}

/**
 * Automatically grants bidirectional messaging permission between a teacher and student
 * via `contact_permissions`. Preserves any existing manual Super Admin grant.
 */
export async function grantAssignmentMessaging(teacherId, studentId, actor = null) {
  const pair = buildContactPairKey(teacherId, studentId);
  if (!pair) return false;

  const permissionsCol = getContactPermissionsCollection();
  const now = new Date();

  await permissionsCol.updateOne(
    { pairKey: pair.pairKey },
    {
      $setOnInsert: {
        userAId: pair.userAId,
        userBId: pair.userBId,
        pairKey: pair.pairKey,
        source: "assignment",
        approvedBy: actor?.id ? String(actor.id) : null,
        approvedByEmail: actor?.email || "system-assignment",
        createdAt: now,
      },
      $set: {
        updatedAt: now,
      },
    },
    { upsert: true }
  );

  return true;
}

/**
 * Automatically revokes auto-granted messaging permission between a teacher and student
 * ONLY if no other active Batch or 1-to-1 assignment still connects them.
 * Preserves manual Super Admin permissions (where source !== "assignment").
 */
export async function revokeAssignmentMessagingIfUnused(teacherId, studentId) {
  const tId = String(teacherId || "").trim();
  const sId = String(studentId || "").trim();
  const pair = buildContactPairKey(tId, sId);
  if (!pair) return false;

  const assignmentsCol = getTeacherStudentAssignmentsCollection();
  const remainingCount = await assignmentsCol.countDocuments({
    status: { $ne: "deleted" },
    teacherId: tId,
    studentIds: sId,
  });

  if (remainingCount > 0) {
    return false;
  }

  const permissionsCol = getContactPermissionsCollection();
  await permissionsCol.deleteOne({
    pairKey: pair.pairKey,
    source: "assignment",
  });

  return true;
}

/**
 * Batch helper: grants messaging permissions for a teacher and an array of student IDs.
 */
export async function grantManyAssignmentMessaging(teacherId, studentIds = [], actor = null) {
  const uniqueIds = Array.from(
    new Set((studentIds || []).map((id) => String(id || "").trim()).filter(Boolean))
  );
  if (!teacherId || uniqueIds.length === 0) return;

  await Promise.all(
    uniqueIds.map((studentId) => grantAssignmentMessaging(teacherId, studentId, actor))
  );
}

/**
 * Batch helper: revokes unused auto-granted messaging permissions for a teacher and student IDs.
 */
export async function revokeManyAssignmentMessagingIfUnused(teacherId, studentIds = []) {
  const uniqueIds = Array.from(
    new Set((studentIds || []).map((id) => String(id || "").trim()).filter(Boolean))
  );
  if (!teacherId || uniqueIds.length === 0) return;

  await Promise.all(
    uniqueIds.map((studentId) => revokeAssignmentMessagingIfUnused(teacherId, studentId))
  );
}
