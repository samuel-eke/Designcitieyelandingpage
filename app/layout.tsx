import type { Metadata } from "next";
import "./globals.css";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Toaster } from "@/components/ui/sonner";
import QueryProvider from "@/components/providers/QueryProvider";
import { APP_NAME } from "@/lib/constants/brand";

export const metadata: Metadata = {
  title: `${APP_NAME} — Citizen Lifecycle Management Platform`,
  description:
    `${APP_NAME} connects Nigerian citizens with welfare programmes, field officers, and government services — helping build a better Nigeria, one profile at a time.`,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white font-sans text-stone-900 selection:bg-amber-400 selection:text-stone-900 flex flex-col relative">
        <QueryProvider>
          {children}
        </QueryProvider>
        <Toaster position="top-right" />
        <SpeedInsights />
      </body>
    </html>
  );
}
// TODO: change the academic record tab to read records: for users to provide their records on academics, business, health and pension; just like the mobile app