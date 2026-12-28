"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { AIPlanAnimation } from "@/components/fitness/plan-animation";
import { checkUserPremiumStatusAction, markStartingReportViewedAction } from "@/app/actions/payment";

export function GeneratePlanButton({
  isRenew,
  isSubscribed: initialSubscribed,
  needsPayment: initialNeedsPayment,
}: {
  isRenew?: boolean;
  isSubscribed?: boolean;
  needsPayment?: boolean;
}) {
  const router = useRouter();
  const [isPreparing, setIsPreparing] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(initialSubscribed ?? false);

  const requiresPayment = initialNeedsPayment ?? !isSubscribed;

  useEffect(() => {
    if (initialSubscribed !== undefined) {
      setIsSubscribed(initialSubscribed);
    }
    const renewSuffix = isRenew ? "&renew=true" : "";
    const renewQuery = isRenew ? "?renew=true" : "";
    router.prefetch(`/payment?plan=pro&returnTo=/plan-setup${renewSuffix}&intent=${isRenew ? "renew" : "generate_plan"}`);
    router.prefetch(`/plan-setup${renewQuery}`);
    if (initialSubscribed === undefined) {
      checkUserPremiumStatusAction(undefined, undefined, "fitness_os").then((res) => {
        setIsSubscribed(Boolean(res));
      });
    }
  }, [router, isRenew, initialSubscribed]);

  const handleClick = () => {
    if (isPreparing) return;
    setIsPreparing(true);
    markStartingReportViewedAction().catch((err) => {
      console.warn("Failed to mark starting report as viewed on click:", err);
    });

    const renewSuffix = isRenew ? "&renew=true" : "";
    const renewQuery = isRenew ? "?renew=true" : "";
    const targetUrl = requiresPayment
      ? `/payment?plan=pro&returnTo=/plan-setup${renewSuffix}&intent=${isRenew ? "renew" : "generate_plan"}`
      : `/plan-setup${renewQuery}`;
    router.prefetch(targetUrl);

    // Preload Razorpay checkout script in background so payment page mounts instantly
    if (requiresPayment && typeof window !== "undefined") {
      const scriptId = "razorpay-checkout-preload";
      if (!document.getElementById(scriptId)) {
        const script = document.createElement("script");
        script.id = scriptId;
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        document.body.appendChild(script);
      }
    }
  };

  const handleAnimationComplete = () => {
    const renewSuffix = isRenew ? "&renew=true" : "";
    const renewQuery = isRenew ? "?renew=true" : "";
    const targetUrl = requiresPayment
      ? `/payment?plan=pro&returnTo=/plan-setup${renewSuffix}&intent=${isRenew ? "renew" : "generate_plan"}`
      : `/plan-setup${renewQuery}`;
    router.push(targetUrl);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isPreparing}
        className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#ADFF00] py-4 text-base sm:text-lg font-black uppercase tracking-wider text-black shadow-[0_0_30px_rgba(173,255,0,0.35)] transition-transform hover:bg-[#c4ff33] active:scale-[0.98] disabled:cursor-wait disabled:opacity-90"
      >
        <span className="relative flex items-center gap-2">
          {isPreparing ? (
            <>
              <Loader2 size={20} className="animate-spin text-black" />
              Preparing your Month 2 plan…
            </>
          ) : (
            <>
              {isRenew 
                ? (requiresPayment ? "Unlock Month 2 Meso-Cycle ⚡" : "Generate Month 2 Plan ⚡")
                : (isSubscribed ? "Generate My Plan" : "Unlock My Plan ⚡")}
              <ArrowRight size={20} />
            </>
          )}
        </span>
      </button>

      {isPreparing && typeof document !== "undefined" && createPortal(
        <AIPlanAnimation
          isReady={true}
          minDurationMs={14000}
          exitMode="hold"
          onAnimationComplete={handleAnimationComplete}
        />,
        document.body
      )}
    </>
  );
}
