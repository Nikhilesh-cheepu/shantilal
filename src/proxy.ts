import { clerkMiddleware } from "@/lib/clerk-proxy";

export default clerkMiddleware();

// Clerk only runs on the portal routes — the public marketing site needs no auth keys.
export const config = {
  matcher: ["/sign-in(.*)", "/sign-up(.*)", "/dashboard(.*)", "/hospital(.*)", "/admin(.*)"],
};
