import { clerkMiddleware } from "@/lib/clerk-proxy";
import { SIGN_IN_URL, SIGN_UP_URL } from "@/lib/roles";

export default clerkMiddleware({ signInUrl: SIGN_IN_URL, signUpUrl: SIGN_UP_URL });

// Clerk only runs on the portal routes — the public marketing site needs no auth keys.
export const config = {
  matcher: ["/sign-in(.*)", "/sign-up(.*)", "/dashboard(.*)", "/hospital(.*)", "/admin(.*)"],
};
