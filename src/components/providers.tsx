"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { GlassStyles } from "@/components/liquid-glass";
import { GlassToaster } from "@/components/liquid-glass/glass-toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "var(--accent)",
          colorForeground: "var(--text)",
          colorMutedForeground: "var(--text-muted)",
          colorBackground: "var(--bg-elevated)",
          colorInput: "var(--bg-subtle)",
          colorInputForeground: "var(--text)",
          borderRadius: "0.75rem",
          fontFamily: "var(--font-sans)",
        },
        elements: {
          formButtonPrimary:
            "bg-accent text-[color:var(--accent-contrast)] hover:opacity-90 text-sm font-semibold",
          card: "bg-[var(--bg-elevated)] border border-[var(--border)] shadow-sm",
          headerTitle: "text-[var(--text)]",
          headerSubtitle: "text-[var(--text-muted)]",
          socialButtonsBlockButton:
            "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-hover)]",
          footerActionLink: "text-[var(--accent)]",
          footerItem: "hidden",
          logoImage: "hidden",
          logoBox: "hidden",
        },
      }}
    >
      <ThemeProvider>
        <GlassStyles />
        {children}
        <GlassToaster side="bottom" align="end" title="Notifications" />
      </ThemeProvider>
    </ClerkProvider>
  );
}
