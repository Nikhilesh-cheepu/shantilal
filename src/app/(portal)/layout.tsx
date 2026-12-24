import Link from "next/link";
import { Suspense } from "react";
import { ClerkProvider, Show, SignInButton, UserButton } from "@clerk/nextjs";
import { ROLE_HOME, SIGN_IN_URL, SIGN_UP_URL } from "@/lib/roles";

export const metadata = {
  title: "Portal",
  robots: { index: false, follow: false },
};

/** Patient / hospital / admin portals. Clerk is scoped here so the public site never needs auth keys. */
export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      signInUrl={SIGN_IN_URL}
      signUpUrl={SIGN_UP_URL}
      signInFallbackRedirectUrl={ROLE_HOME.patient}
      signUpFallbackRedirectUrl={ROLE_HOME.patient}
    >
      <header className="flex items-center justify-between border-b border-line bg-alabaster px-6 py-4">
        <Link href="/" className="text-lg font-extrabold tracking-tight">
          Shantilal Hospital
        </Link>
        <nav className="flex items-center gap-4 text-sm font-semibold">
          <Suspense>
            <Show when="signed-out">
              <SignInButton />
            </Show>
            <Show when="signed-in">
              <Link href="/dashboard">Portal</Link>
              <UserButton />
            </Show>
          </Suspense>
        </nav>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </ClerkProvider>
  );
}
