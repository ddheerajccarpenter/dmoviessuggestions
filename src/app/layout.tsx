import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { themeInitScript } from "@/components/theme/theme-script";
import { TopNav } from "@/components/layout/top-nav";
import { BottomNav } from "@/components/layout/bottom-nav";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const APP_NAME = "DMovies Suggestions";
const APP_DESCRIPTION =
  "Find something worth watching in under 60 seconds. DMovies Suggestions is a movie and series discovery platform built to end decision fatigue.";

export const metadata: Metadata = {
  metadataBase: new URL("https://drecom.app"),
  title: {
    default: `${APP_NAME} — Find something worth watching`,
    template: `%s · ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: APP_NAME,
  },
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    siteName: APP_NAME,
    title: `${APP_NAME} — Find something worth watching`,
    description: APP_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0b09" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

import { Suspense } from "react";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://image.tmdb.org" crossOrigin="anonymous" />
        {/* No-flash theme bootstrap — runs before first paint */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full bg-app text-default">
        <Providers>
          <div className="flex min-h-dvh flex-col">
            <TopNav />
            <main className="flex-1 pb-20 lg:pb-8">{children}</main>
            <Suspense fallback={<nav className="fixed inset-x-0 bottom-0 z-50 lg:hidden border-t border-default bg-app h-16 pb-[env(safe-area-inset-bottom)]" />}>
              <BottomNav />
            </Suspense>
          </div>
        </Providers>
      </body>
    </html>
  );
}
