"use client";

import { ThemeProvider } from "@/components/theme/theme-provider";
import { AuthProvider } from "@/lib/auth-client";
import { GlassStyles } from "@/components/liquid-glass";
import { GlassToaster } from "@/components/liquid-glass/glass-toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <GlassStyles />
        {children}
        <GlassToaster side="bottom" align="end" title="Notifications" />
      </ThemeProvider>
    </AuthProvider>
  );
}
