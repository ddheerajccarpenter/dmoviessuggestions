import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "@fortawesome/fontawesome-svg-core/styles.css";
import "./globals.css";
import { Providers } from "@/components/providers";
import { themeInitScript } from "@/components/theme/theme-script";
import { TopNav } from "@/components/layout/top-nav";
import { BottomNav } from "@/components/layout/bottom-nav";

const APP_NAME = "DMovies Suggestions";
const APP_DESCRIPTION =
  "Find something worth watching in under 60 seconds. DMovies Suggestions is a movie and series discovery platform built to end decision fatigue.";

export const metadata: Metadata = {
  metadataBase: new URL("https://moviessuggestions.dheerajcarpenter21.workers.dev"),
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

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className="h-full antialiased"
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
            <main className="min-w-0 flex-1 pb-[calc(6rem+env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">{children}</main>
            <Suspense fallback={<nav className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto h-16 max-w-md rounded-full bg-surface/80 backdrop-blur-xl border border-default" />}>
              <BottomNav />
            </Suspense>
          </div>
        </Providers>
      </body>
    </html>
  );
}
