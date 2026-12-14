import type { Metadata } from "next";
import { GlassCard } from "@/components/liquid-glass";
import { SupabaseGoogleAuthCard } from "@/components/auth/supabase-auth-forms";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function SignInPage() {
  return (
    <div className="flex min-h-[70dvh] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <GlassCard
        material="clear"
        className="w-full max-w-md p-6 sm:p-8 rounded-3xl flex flex-col items-center"
      >
        <SupabaseGoogleAuthCard mode="sign-in" />
      </GlassCard>
    </div>
  );
}
