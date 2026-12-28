"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronDown, Flame, Dumbbell, Sparkles, Info, Droplets, Moon, Footprints, Utensils } from "lucide-react";

interface ReportHeroCardProps {
  weightText: string;
  targetWeightText: string;
  goalText: string;
  physiqueText: string;
  isRenew?: boolean;
  month2GainOrLoss?: number;
  remainingToTarget?: number;
  baseWeightText?: string;
}

export function ReportHeroCard({
  weightText,
  targetWeightText,
  goalText,
  physiqueText,
  isRenew = false,
  month2GainOrLoss = 0,
  remainingToTarget = 0,
  baseWeightText,
}: ReportHeroCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="space-y-4"
    >
      {/* Visual Journey Strip */}
      <div className="relative overflow-hidden rounded-3xl border border-[#ADFF00]/25 bg-gradient-to-br from-[#132213] via-[#0E180E] to-[#0A1108] p-5 shadow-xl">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#ADFF00]/10 blur-3xl" />

        <div className="relative z-10 flex items-center justify-between gap-3 mb-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
              {isRenew ? "Month 2 Weight" : "Weight"}
            </span>
            <p className="text-2xl font-black text-white mt-0.5">{weightText}</p>
            {isRenew && baseWeightText && (
              <span className="text-[10px] text-gray-400">Base: {baseWeightText}</span>
            )}
          </div>

          <div className="flex-1 flex flex-col items-center px-2">
            <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 0.9, ease: "easeOut", delay: 0.15 }}
                className="h-full rounded-full bg-gradient-to-r from-white/40 via-[#ADFF00]/70 to-[#ADFF00]"
              />
            </div>
            <div className="mt-1.5 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#ADFF00]">
              <ArrowRight size={11} />
              <span>
                {isRenew
                  ? `${month2GainOrLoss >= 0 ? `+${month2GainOrLoss}` : month2GainOrLoss} kg · ${remainingToTarget} kg left`
                  : "Your Path"}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
              Target Weight
            </span>
            <p className="text-2xl font-black text-[#ADFF00] mt-0.5">{targetWeightText}</p>
            {isRenew && (
              <span className="text-[10px] text-[#ADFF00]/80 font-bold">On Track</span>
            )}
          </div>
        </div>

        {/* Target & Physique Pills */}
        <div className="relative z-10 grid grid-cols-2 gap-3 pt-3 border-t border-white/10">
          <div className="rounded-2xl bg-black/30 border border-white/5 px-3.5 py-2.5">
            <p className="text-[10px] font-bold tracking-wider text-gray-500 uppercase">
              {isRenew ? "Training Phase" : "Target"}
            </p>
            <p className="text-sm font-black text-[#ADFF00] mt-0.5 leading-tight">{goalText}</p>
          </div>
          <div className="rounded-2xl bg-black/30 border border-white/5 px-3.5 py-2.5">
            <p className="text-[10px] font-bold tracking-wider text-gray-500 uppercase">
              Physique
            </p>
            <p className="text-sm font-black text-[#ADFF00] mt-0.5 leading-tight">{physiqueText}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface ReportFuelVisualCardProps {
  personalNumbers: string[][];
  isRenew?: boolean;
  isFatLossGoal?: boolean;
  isCutGoal?: boolean;
}

export function ReportFuelVisualCard({
  personalNumbers,
  isRenew = false,
  isFatLossGoal = false,
  isCutGoal = false,
}: ReportFuelVisualCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  const getIcon = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes("protein") || l.includes("calorie")) return <Utensils size={13} className="text-[#ADFF00]" />;
    if (l.includes("water")) return <Droplets size={13} className="text-sky-400" />;
    if (l.includes("sleep")) return <Moon size={13} className="text-indigo-300" />;
    if (l.includes("step")) return <Footprints size={13} className="text-emerald-400" />;
    return <Sparkles size={13} className="text-[#ADFF00]" />;
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="space-y-4 rounded-3xl border border-[#1A2619] bg-[#121E12] p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="mb-1 text-xs font-bold tracking-wider text-[#ADFF00] uppercase">
            {isRenew ? "Month 2 Personal Numbers" : "Your personal numbers"}
          </p>
          <h2 className="text-lg font-black tracking-tight text-white">
            {isRenew ? "Month 2 Recalibrated Targets & Routine" : "Starting targets and routine"}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {personalNumbers.map(([label, value], idx) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.25, delay: idx * 0.04 }}
            className="rounded-2xl border border-white/5 bg-[#0D150D] px-3.5 py-3 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-1.5">
              <p className="text-[10px] font-bold tracking-wider text-gray-500 uppercase">
                {label}
              </p>
              {getIcon(label)}
            </div>
            <p className="mt-1.5 text-sm leading-snug font-black text-white">{value}</p>
          </motion.div>
        ))}
      </div>

      {isFatLossGoal && (
        <div className="rounded-2xl border border-[#ADFF00]/20 bg-[#0D150D] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-black tracking-wider text-[#ADFF00] uppercase">
              Fat-loss nutrition direction
            </p>
            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-400 hover:text-white transition-colors"
            >
              <span>{showDetails ? "Less" : "Details"}</span>
              <ChevronDown size={13} className={`transition-transform ${showDetails ? "rotate-180" : ""}`} />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#ADFF00]/10 border border-[#ADFF00]/20 px-2.5 py-1 text-[11px] font-bold text-[#ADFF00]">
              <Flame size={11} /> Calorie Deficit
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-[11px] font-bold text-gray-200">
              🥩 High Protein + Veggies
            </span>
            {isCutGoal && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-[11px] font-bold text-gray-200">
                <Dumbbell size={11} className="text-[#ADFF00]" /> Lift to Keep Muscle
              </span>
            )}
          </div>

          <AnimatePresence initial={false}>
            {showDetails && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden text-xs leading-relaxed text-gray-300 space-y-1.5 pt-1 border-t border-white/5"
              >
                <p>
                  Limit added sugar, sugary drinks, deep-fried foods, and frequent fast food.
                  Use measured cooking oil, prioritise protein and vegetables, and keep
                  occasional treats within your calorie target.
                </p>
                {isCutGoal && (
                  <p className="text-gray-400">
                    Cut focus: keep resistance training and your protein target high to help
                    preserve muscle while body fat decreases.
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.section>
  );
}

export function ReportRealityCheckCard({
  isRenew = false,
  isTimeframeRealistic = true,
  assessment,
  achievableList = [],
}: {
  isRenew?: boolean;
  isTimeframeRealistic?: boolean;
  assessment: string;
  achievableList?: string[];
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="relative space-y-3 overflow-hidden rounded-3xl border border-[#1A2619] bg-[#121E12] p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">⚡</span>
          <h2 className="text-base leading-tight font-black tracking-tight text-white">
            {isRenew ? "Month 2 Coach Recalibration" : "Timeframe & Reality Check"}
          </h2>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-center text-[10px] font-bold tracking-wider uppercase ${
            isRenew
              ? "border border-[#ADFF00]/40 bg-[#ADFF00]/15 text-[#ADFF00]"
              : isTimeframeRealistic
              ? "border border-emerald-500/30 bg-emerald-500/20 text-emerald-400"
              : "border border-amber-500/30 bg-amber-500/20 text-amber-400"
          }`}
        >
          {isRenew ? "Progressing On Track" : isTimeframeRealistic ? "Realistic" : "Expectation Adjusted"}
        </span>
      </div>

      <p className={`rounded-2xl border border-white/5 bg-[#0D150D] p-3.5 text-xs leading-relaxed text-gray-300 ${expanded ? "" : "line-clamp-2"}`}>
        {assessment}
      </p>

      {(achievableList.length > 0 || assessment.length > 120) && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#ADFF00] hover:opacity-80 transition-opacity"
        >
          <span>{expanded ? "Hide breakdown" : "What you will achieve"}</span>
          <ChevronDown size={13} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
        </button>
      )}

      <AnimatePresence initial={false}>
        {expanded && achievableList.length > 0 && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden space-y-1.5 pt-1"
          >
            {achievableList.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-gray-300">
                <span className="mt-0.5 font-bold text-[#ADFF00]">✓</span>
                <span>{String(item)}</span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function ReportScoreGauge({
  score,
  isRenew = false,
}: {
  score: number;
  isRenew?: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <h2 className="mb-3 text-lg font-black text-white">
        {isRenew ? "Mesocycle 2 Readiness Score" : "Fitness Score"}
      </h2>
      <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-[#1A2619] bg-[#121E12] p-6">
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-10">
          <div className="h-[150px] w-[150px] rounded-full bg-[#ADFF00] blur-[50px]" />
        </div>

        <div className="relative z-10 flex items-center justify-center mb-3">
          <svg className="w-36 h-36 -rotate-90" viewBox="0 0 132 132">
            <circle
              cx="66"
              cy="66"
              r={radius}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="10"
              fill="none"
            />
            <motion.circle
              cx="66"
              cy="66"
              r={radius}
              stroke="#ADFF00"
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              whileInView={{ strokeDashoffset }}
              viewport={{ once: true }}
              transition={{ duration: 1.0, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black tracking-tighter text-white">
                {clamped}
              </span>
              <span className="text-sm font-bold text-gray-500">/ 100</span>
            </div>
          </div>
        </div>

        <p className="relative z-10 mb-3 text-xs font-bold text-[#ADFF00]">
          {isRenew ? "Mesocycle 2 Progression & Adherence Index" : "App-generated coaching score"}
        </p>

        <div className="relative z-10 flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 text-[11px] text-gray-400">
          <Info size={12} />
          <span>Not a medical measurement.</span>
        </div>
      </div>
    </motion.div>
  );
}
