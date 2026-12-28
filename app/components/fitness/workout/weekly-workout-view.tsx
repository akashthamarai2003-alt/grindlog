"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, X, Check, Minus, ChevronDown, ArrowRight, Dumbbell } from "lucide-react";

export function WeeklyWorkoutView({
  weekDays = [],
  planDays = null,
}: {
  weekDays?: any[];
  planDays?: any[] | null;
}) {
  const [isPlanOpen, setIsPlanOpen] = useState(false);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed": return <Check className="w-4 h-4 text-[#ADFF00]" />;
      case "today": return <div className="w-2 h-2 rounded-full bg-[#ADFF00]" />;
      case "upcoming": return <div className="w-2.5 h-2.5 rounded-full border border-white/30" />;
      case "rest": return <Minus className="w-4 h-4 text-white/20" />;
      default: return <Minus className="w-4 h-4 text-white/20" />;
    }
  };

  const modalDays = planDays && planDays.length > 0 ? planDays : weekDays;

  const openModalForDay = (dayKey?: string) => {
    if (dayKey) setExpandedKey(dayKey);
    setIsPlanOpen(true);
  };

  return (
    <>
      <div className="w-full flex flex-col gap-4 mb-8">
        <div className="flex items-center justify-between px-2">
          <span className="text-[11px] font-black tracking-widest text-white/50 uppercase">
            This Week
          </span>
          <button
            onClick={() => openModalForDay()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 active:scale-95 transition-all border border-white/10"
          >
            <CalendarDays className="w-3.5 h-3.5 text-white/70" />
            <span className="text-[10px] font-black text-white/90 uppercase tracking-widest">Plan</span>
          </button>
        </div>

        <div className="flex justify-between items-center bg-[#111A10] border border-white/5 rounded-2xl p-4">
          {weekDays.map((d, i) => {
            const dayKey = d?.date || `${d?.day || "day"}-${i}`;
            const isClickable = d?.status !== "rest";
            return (
              <button
                key={dayKey}
                type="button"
                onClick={() => openModalForDay(isClickable ? d?.day : undefined)}
                className="flex flex-col items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
              >
                <span className={`text-[10px] font-black tracking-widest ${d?.isToday || d?.status === "today" ? "text-[#ADFF00]" : "text-white/40"}`}>
                  {(d?.day || "D").charAt(0)}
                </span>
                <div className="h-6 flex items-center justify-center">
                  {getStatusIcon(d?.status)}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Plan Modal */}
      <AnimatePresence>
        {isPlanOpen && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPlanOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-md bg-[#0A1108] border-t border-white/10 sm:border sm:rounded-[24px] rounded-t-[32px] p-6 shadow-2xl z-10 max-h-[90vh] overflow-y-auto"
            >
              <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-6 sm:hidden" />

              <div className="flex items-center justify-between mb-6">
                <div className="flex flex-col">
                  <h3 className="text-xl font-black text-white uppercase tracking-tight">
                    Your Weekly Plan
                  </h3>
                  <span className="text-[11px] text-white/40 font-medium mt-0.5">
                    Tap any training day to view exercises
                  </span>
                </div>
                <button
                  onClick={() => setIsPlanOpen(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col gap-3">
                {modalDays.map((day: any, idx: number) => {
                  const isCurrentDay = day.isToday || day.status === "today";
                  const isRest = day.status === "rest" || String(day.name || "").toLowerCase() === "rest";
                  const rowKey = day.day || `${day.date}-${idx}`;
                  const isExpanded = expandedKey === rowKey;
                  const exercises: any[] = Array.isArray(day.exercises) ? day.exercises : [];

                  return (
                    <div
                      key={day.date || `${day.day}-${day.name}-${idx}`}
                      className={`w-full rounded-2xl border transition-all overflow-hidden ${
                        isCurrentDay ? "bg-[#ADFF00]/10 border-[#ADFF00]/50" : "bg-[#111A10] border-white/5"
                      }`}
                    >
                      <button
                        type="button"
                        disabled={isRest}
                        onClick={() => setExpandedKey(isExpanded ? null : rowKey)}
                        className={`w-full flex items-center justify-between p-4 text-left ${
                          isRest ? "cursor-default" : "cursor-pointer hover:bg-white/[0.02] active:scale-[0.99] transition-all"
                        }`}
                      >
                        <div className="flex flex-col gap-1 pr-3">
                          <span className="text-[10px] font-black text-white/40 tracking-widest uppercase">
                            {day.day}
                            {day.durationMinutes ? ` · ${day.durationMinutes} MIN` : ""}
                          </span>
                          <span className={`text-sm font-bold uppercase tracking-wider ${isCurrentDay ? "text-[#ADFF00]" : "text-white"}`}>
                            {day.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="flex flex-col items-end gap-1">
                            <div className="h-5 flex items-center justify-center">
                              {getStatusIcon(day.status)}
                            </div>
                            <span className="text-[9px] font-bold text-white/30 tracking-widest uppercase">
                              {day.status}
                            </span>
                          </div>
                          {!isRest && (
                            <ChevronDown
                              className={`w-4 h-4 text-white/40 transition-transform duration-200 ${
                                isExpanded ? "rotate-180 text-[#ADFF00]" : ""
                              }`}
                            />
                          )}
                        </div>
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && !isRest && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden border-t border-white/5"
                          >
                            <div className="px-4 py-3 flex flex-col gap-2 bg-black/25">
                              {exercises.length > 0 ? (
                                exercises.map((ex: any, exIdx: number) => (
                                  <div
                                    key={ex.id || `${ex.name}-${exIdx}`}
                                    className="flex items-center justify-between py-2 px-3 rounded-xl bg-white/[0.03] border border-white/5"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                      <Dumbbell className="w-3.5 h-3.5 text-[#ADFF00]/70 shrink-0" />
                                      <span className="text-xs font-semibold text-white truncate">
                                        {ex.name}
                                      </span>
                                    </div>
                                    <span className="text-[11px] font-bold text-white/60 shrink-0">
                                      {ex.sets} × {ex.reps}
                                    </span>
                                  </div>
                                ))
                              ) : (
                                <p className="text-xs text-white/40 py-2">
                                  Exercises will appear once this session is scheduled.
                                </p>
                              )}

                              {day.workoutId && (
                                <Link
                                  href={`/workout/${day.workoutId}`}
                                  onClick={() => setIsPlanOpen(false)}
                                  className="mt-1 w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#ADFF00]/15 hover:bg-[#ADFF00]/25 border border-[#ADFF00]/30 text-[#ADFF00] text-xs font-black uppercase tracking-wider transition-colors"
                                >
                                  Open Workout
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
