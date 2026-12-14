"use client";

import { useRouter } from "next/navigation";
import { faArrowLeft, faPlay, faShareNodes } from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";
import { GlassButton } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";

export function DetailBackButton() {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <GlassButton
      type="button"
      size="sm"
      material="tinted"
      onClick={handleBack}
      icon={<FaIcon icon={faArrowLeft} className="h-3.5 w-3.5" />}
      iconPosition="start"
      className="bg-black/55 text-white border border-white/20 hover:bg-black/70 backdrop-blur-md"
    >
      Back
    </GlassButton>
  );
}

export function DetailActionButtons({
  hasTrailer,
  title,
}: {
  hasTrailer: boolean;
  title: string;
}) {
  const handleJumpTrailer = () => {
    const el = document.getElementById("trailer-section");
    if (el) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    }
  };

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      // Share unavailable or failed; fall back to clipboard copy
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Could not copy link");
    }
  };

  return (
    <>
      {hasTrailer && (
        <GlassButton
          type="button"
          material="tinted"
          onClick={handleJumpTrailer}
          icon={<FaIcon icon={faPlay} className="h-3.5 w-3.5" />}
          iconPosition="start"
          className="bg-white text-neutral-950 font-semibold shadow-sm"
        >
          Watch Trailer
        </GlassButton>
      )}
      <GlassButton
        type="button"
        material="tinted"
        onClick={handleShare}
        aria-label={`Share ${title}`}
        icon={<FaIcon icon={faShareNodes} className="h-3.5 w-3.5" />}
        iconPosition="start"
        className="bg-black/50 text-white border border-white/20 hover:bg-black/65"
      >
        Share
      </GlassButton>
    </>
  );
}
