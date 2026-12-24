export const ROLES = ["patient", "hospital", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const SIGN_IN_URL = "/sign-in";
export const SIGN_UP_URL = "/sign-up";

export const ROLE_HOME: Record<Role, string> = {
  patient: "/dashboard",
  hospital: "/hospital",
  admin: "/admin",
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

/** Users without an assigned role are treated as patients. */
export function resolveRole(publicMetadata: unknown): Role {
  const role = (publicMetadata as { role?: unknown } | null)?.role;
  return isRole(role) ? role : "patient";
}
