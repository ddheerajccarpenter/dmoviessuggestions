import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";
import { GlassCard } from "@/components/liquid-glass";

export default function SignInPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <GlassCard
        material="clear"
        className="w-full max-w-md p-6 rounded-3xl flex flex-col items-center"
      >
        <Suspense
          fallback={
            <div className="h-[450px] w-full max-w-[400px] bg-surface rounded-2xl border border-default animate-pulse" />
          }
        >
          <SignIn
            appearance={{
              elements: {
                rootBox: "mx-auto shadow-none",
              },
            }}
          />
        </Suspense>
      </GlassCard>
    </div>
  );
}
