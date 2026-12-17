import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ROLE_HOME, resolveRole, type Role } from "./roles";

/**
 * Use inside a Server Component wrapped in <Suspense>.
 * Role is read from the Clerk user's `publicMetadata.role`
 * ("patient" | "hospital" | "admin"). Admins can access every portal.
 */
export async function requireRole(allowed: Role | Role[]) {
  const { isAuthenticated, redirectToSignIn } = await auth();
  if (!isAuthenticated) return redirectToSignIn();

  const user = await currentUser();
  if (!user) return redirectToSignIn();

  const role = resolveRole(user.publicMetadata);
  const allowedRoles = Array.isArray(allowed) ? allowed : [allowed];

  if (role !== "admin" && !allowedRoles.includes(role)) {
    redirect(ROLE_HOME[role]);
  }
  return { user, role };
}
