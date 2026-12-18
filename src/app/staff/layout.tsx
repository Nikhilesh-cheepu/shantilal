import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Staff", template: "%s · Shantilal Staff" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
