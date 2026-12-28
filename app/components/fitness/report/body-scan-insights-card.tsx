"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LoaderCircle, Sparkles, ChevronDown, Eye, Target, Compass, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

export interface BodyScanInsightsData {
  overall_summary: string;
  observed_strengths: string[];
  priority_improvements: string[];
  posture_or_movement_note?: string | null;
  goal_gap?: string | null;
}

interface BodyScanInsightsCardProps {
  initialInsights: BodyScanInsightsData | null;
  initialHasBodyScan: boolean;
  initialIsAnalyzing?: boolean;
  goalGap?: string | null;
  isRenew?: boolean;
}

export function BodyScanInsightsCard({
  initialInsights,
  initialHasBodyScan,
  initialIsAnalyzing = false,
  goalGap: initialGoalGap,
  isRenew = false,
}: BodyScanInsightsCardProps) {
  const router = useRouter();
  const [insights, setInsights] = useState<BodyScanInsightsData | null>(initialInsights);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(initialIsAnalyzing && !initialInsights);
  const [pollCount, setPollCount] = useState(0);
  const [showFullNotes, setShowFullNotes] = useState(false);
  const hasLoadedRef = useRef(Boolean(initialInsights));

  useEffect(() => {
    if (initialInsights) {
      setInsights(initialInsights);
      setIsAnalyzing(false);
      hasLoadedRef.current = true;
    }
  }, [initialInsights]);

  // Polling effect: When analysis is in progress, poll /api/fitness/scan-status every 2.5s
  useEffect(() => {
    if (hasLoadedRef.current || !isAnalyzing) return;

    let timeoutId: NodeJS.Timeout;
    let isCancelled = false;

    const checkStatus = async () => {
      try {
        const res = await fetch("/api/fitness/scan-status");
        if (!res.ok) return;
        const data = await res.json();

        if (isCancelled) return;

        if (data.status === "ready" && data.insights) {
          setInsights(data.insights);
          setIsAnalyzing(false);
          hasLoadedRef.current = true;
          router.refresh();
          return;
        }

        if (data.status === "none" && pollCount > 10) {
          // If no scan record exists after multiple checks, stop polling
          setIsAnalyzing(false);
          return;
        }

        // Keep polling up to 15 times (~35 seconds)
        if (pollCount < 15) {
          setPollCount((prev) => prev + 1);
          timeoutId = setTimeout(checkStatus, 2500);
        } else {
          setIsAnalyzing(false);
        }
      } catch (err) {
        console.warn("[BodyScanInsightsCard] Status check notice:", err);
        if (!isCancelled && pollCount < 15) {
          setPollCount((prev) => prev + 1);
          timeoutId = setTimeout(checkStatus, 3000);
        } else {
          setIsAnalyzing(false);
        }
      }
    };

    timeoutId = setTimeout(checkStatus, 2000);

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, [isAnalyzing, pollCount, router]);

  const currentGoalGap = insights?.goal_gap || initialGoalGap;

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="space-y-4 rounded-3xl border border-[#1A2619] bg-[#121E12] p-5 transition-all duration-300"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-bold tracking-wider text-[#ADFF00] uppercase">
            {isRenew ? "Month-End Check-In Insights" : initialHasBodyScan ? "Your body scan insights" : "AI Body Analysis"}
          </p>
          <h2 className="text-lg font-black tracking-tight text-white">
            {isRenew ? "Month 2 Physique & Progress Check" : initialHasBodyScan ? "What the uploaded photos show" : "Physique & Biometric Assessment"}
          </h2>
        </div>

        {/* Live Loading Badge */}
        {isAnalyzing && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ADFF00]/40 bg-[#ADFF00]/10 px-2.5 py-1 text-[10px] font-black text-[#ADFF00] tracking-wider uppercase animate-pulse">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ADFF00] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ADFF00]"></span>
            </span>
            <span>Analyzing...</span>
          </span>
        )}
      </div>

      {/* STATE 1: Ready Insights (Compact visual summary + expandable details) */}
      {insights ? (
        <div className="space-y-3">
          <div className="rounded-2xl border border-white/5 bg-[#0D150D] p-3.5">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <p className="text-[11px] font-bold tracking-wider text-emerald-400 uppercase flex items-center gap-1.5">
                <Eye size={13} />
                <span>{isRenew ? "Month 1 Progress Observation" : initialHasBodyScan ? "What I notice" : "Coaching Observations"}</span>
              </p>
              {((insights.observed_strengths?.length ?? 0) > 0 || insights.posture_or_movement_note || currentGoalGap) && (
                <button
                  type="button"
                  onClick={() => setShowFullNotes((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-400 hover:text-white transition-colors"
                >
                  <span>{showFullNotes ? "Less" : "Details"}</span>
                  <ChevronDown size={13} className={`transition-transform ${showFullNotes ? "rotate-180" : ""}`} />
                </button>
              )}
            </div>
            <p className="text-xs leading-relaxed text-gray-300">
              {insights.overall_summary || (isRenew ? "Your check-in photos show solid foundation from Month 1 training." : "Your photos provide a useful starting point for coaching.")}
            </p>

            {insights.observed_strengths && insights.observed_strengths.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {insights.observed_strengths.map((item, index) => (
                  <span
                    key={`${item}-${index}`}
                    className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200"
                  >
                    <CheckCircle2 size={11} className="text-[#ADFF00] shrink-0" />
                    <span className={showFullNotes ? "" : "line-clamp-1 max-w-[230px]"}>{item}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {insights.priority_improvements && insights.priority_improvements.length > 0 && (
            <div className="rounded-2xl border border-white/5 bg-[#0D150D] p-3.5">
              <p className="mb-2 text-[11px] font-bold tracking-wider text-[#ADFF00] uppercase flex items-center gap-1.5">
                <Target size={13} />
                <span>{isRenew ? "Month 2 Training Priorities" : "Your first priorities"}</span>
              </p>
              <div className="space-y-1.5">
                {insights.priority_improvements.map((item, index) => (
                  <div key={`${item}-${index}`} className="flex items-start gap-2 text-xs text-gray-300">
                    <span className="mt-0.5 text-[10px] font-black text-[#ADFF00] bg-[#ADFF00]/10 rounded px-1.5 py-0.5 shrink-0">
                      0{index + 1}
                    </span>
                    <span className={showFullNotes ? "leading-relaxed" : "line-clamp-1"}>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2">
            {insights.posture_or_movement_note && (
              <div className="rounded-2xl border border-white/5 bg-[#0D150D] px-3.5 py-2.5">
                <p className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                  Posture & alignment observation
                </p>
                <p className={`mt-1 text-xs leading-relaxed text-gray-300 ${showFullNotes ? "" : "line-clamp-2"}`}>
                  {String(insights.posture_or_movement_note)}
                </p>
              </div>
            )}

            {currentGoalGap && (
              <div className="rounded-2xl border border-[#ADFF00]/15 bg-[#ADFF00]/5 px-3.5 py-2.5">
                <p className="text-[10px] font-bold tracking-wider text-[#ADFF00] uppercase">
                  Goal direction & gap
                </p>
                <p className={`mt-1 text-xs leading-relaxed text-gray-300 ${showFullNotes ? "" : "line-clamp-2"}`}>
                  {currentGoalGap}
                </p>
              </div>
            )}
          </div>
        </div>
      ) : isAnalyzing ? (
        /* STATE 2: Sleek Animated Vision Scanner */
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-2xl border border-[#ADFF00]/30 bg-[#0D150D] p-4 shadow-[0_0_24px_rgba(173,255,0,0.06)]">
            <motion.div
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
              className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#ADFF00]/10 to-transparent"
            />
            <div className="relative flex items-start gap-3">
              <LoaderCircle className="h-5 w-5 shrink-0 text-[#ADFF00] animate-spin mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black tracking-wide text-white uppercase flex items-center gap-1.5">
                  <span>AI Vision Analysis In Progress</span>
                  <Sparkles size={13} className="text-[#ADFF00]" />
                </p>
                <p className="mt-1 text-xs leading-relaxed text-gray-400">
                  Scanning posture alignment, frame structure, and muscle distribution...
                </p>
              </div>
            </div>

            <div className="relative mt-4 grid grid-cols-3 gap-2">
              {[
                { label: "Posture", icon: Compass },
                { label: "Proportions", icon: Eye },
                { label: "Focus Areas", icon: Target },
              ].map((step, i) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={step.label}
                    animate={{ opacity: [0.45, 1, 0.45] }}
                    transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.4 }}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-black/30 py-2 px-2 text-[10px] font-bold text-gray-200"
                  >
                    <Icon size={12} className="text-[#ADFF00]" />
                    <span>{step.label}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* STATE 3: No photos uploaded in onboarding or renewal */
        <div className="rounded-2xl border border-white/5 bg-[#0D150D] p-4">
          <p className="text-sm font-bold text-white">
            {isRenew ? "Month 2 Mesocycle Recalibration" : "Visual coaching feedback"}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-gray-400">
            {isRenew
              ? "Your Month 2 progression is calibrated using your Month 1 workout adherence, strength progressions, and biometric measurements."
              : "Coaching observations are generated based on your biometric profile and fitness goals."}
          </p>
        </div>
      )}

      <p className="text-[11px] text-gray-500">
        {initialHasBodyScan
          ? "Photo observations are coaching guidance only, not a medical diagnosis or body-fat measurement."
          : "Observations are generated from your biometric profile and fitness goals."}
      </p>
    </motion.section>
  );
}
