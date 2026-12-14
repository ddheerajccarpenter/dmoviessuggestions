"use client";

import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { AuthProvider } from "@/lib/auth-client";
import { GlobalSearchProvider } from "@/components/layout/global-search";
import { GlassStyles, setGlassTempo } from "@/components/liquid-glass";
import { GlassToaster } from "@/components/liquid-glass/glass-toast";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    setGlassTempo("quick");
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <ThemeProvider>
          <GlobalSearchProvider>
            <GlassStyles />
            {children}
            <GlassToaster side="top" align="end" offset={84} title="Notifications" />
          </GlobalSearchProvider>
        </ThemeProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
