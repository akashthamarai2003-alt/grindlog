"use client";

import { useEffect, useState } from "react";
import { WorkoutSkeleton } from "./workout-skeleton";
import { WorkoutView } from "./workout-view";
import { workoutClientCache } from "@/lib/api/workout-cache";
import type { WorkoutPageData } from "@/types/fitness/workout-page";

/**
 * Renders cached workout data immediately during tab transitions when available,
 * falling back to the clean skeleton on first-ever load.
 */
export function WorkoutInstantFallback() {
  const [cached, setCached] = useState<WorkoutPageData | null>(null);

  useEffect(() => {
    const data = workoutClientCache.get();
    if (data) setCached(data);
  }, []);

  if (cached) {
    return <WorkoutView initialData={cached} />;
  }

  return <WorkoutSkeleton />;
}
