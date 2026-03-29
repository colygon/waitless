import { BottomNav } from "@/components/guest/bottom-nav";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Waitless",
  description: "AI-powered restaurant ordering",
  manifest: "/manifest.json",
  other: {
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
  },
};

export default async function GuestLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tableId: string }>;
}) {
  const { tableId } = await params;

  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex-1">{children}</div>
      <BottomNav tableId={tableId} />
    </div>
  );
}
