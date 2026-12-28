import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/services/supabase/server";
import { autoRepairPlanSafety } from "@/lib/fitness/safety/fitness-ai-safety";
import type { GeneratedPlanData } from "@/lib/fitness/ai/schemas";

type QuickExercise = {
  name: string;
  target_sets: number;
  target_reps: string;
  rest_seconds: number;
  sort_order: number;
};

function buildProfileAwareQuickWorkout(profile: any, todayStr: string) {
  const equipment: string[] = Array.isArray(profile?.equipment) ? profile.equipment : [];
  const equipmentText = equipment.join(" ").toLowerCase();
  const hasGymOrBarbell = equipmentText.includes("full commercial gym") || equipmentText.includes("barbell");
  const hasDumbbells = equipmentText.includes("dumbbell");
  const duration = typeof profile?.workout_duration_minutes === "number" && profile.workout_duration_minutes > 0
    ? profile.workout_duration_minutes
    : 45;
  const level = typeof profile?.fitness_level === "string" ? profile.fitness_level : "Moderate";
  const setsCount = level === "Beginner" ? 2 : level === "Advanced" ? 4 : 3;

  let baseExercises: QuickExercise[];
  let title = "Upper Body & Core (Generated)";
  let targetMuscles = ["Chest", "Back", "Core"];

  if (hasGymOrBarbell) {
    title = "Chest, Back & Core (Generated)";
    baseExercises = [
      { name: "Barbell Bench Press", target_sets: setsCount, target_reps: "8-10", rest_seconds: 90, sort_order: 1 },
      { name: "Incline Dumbbell Press", target_sets: setsCount, target_reps: "10-12", rest_seconds: 75, sort_order: 2 },
      { name: "Lat Pulldown", target_sets: setsCount, target_reps: "10-12", rest_seconds: 75, sort_order: 3 },
      { name: "Dead Bug", target_sets: setsCount, target_reps: "10-12", rest_seconds: 45, sort_order: 4 },
    ];
  } else if (hasDumbbells) {
    title = "Dumbbell Full Body (Generated)";
    targetMuscles = ["Full Body", "Core"];
    baseExercises = [
      { name: "Dumbbell Goblet Squat", target_sets: setsCount, target_reps: "10-12", rest_seconds: 75, sort_order: 1 },
      { name: "Dumbbell Floor Press", target_sets: setsCount, target_reps: "10-12", rest_seconds: 75, sort_order: 2 },
      { name: "One-Arm Dumbbell Row", target_sets: setsCount, target_reps: "10-12", rest_seconds: 60, sort_order: 3 },
      { name: "Dead Bug", target_sets: setsCount, target_reps: "10-12", rest_seconds: 45, sort_order: 4 },
    ];
  } else {
    title = "Bodyweight Full Body (Generated)";
    targetMuscles = ["Full Body", "Core"];
    baseExercises = [
      { name: "Bodyweight Squat", target_sets: setsCount, target_reps: "12-15", rest_seconds: 60, sort_order: 1 },
      { name: "Standard Push-Up", target_sets: setsCount, target_reps: "8-12", rest_seconds: 60, sort_order: 2 },
      { name: "Glute Bridge", target_sets: setsCount, target_reps: "12-15", rest_seconds: 45, sort_order: 3 },
      { name: "Plank Hold", target_sets: setsCount, target_reps: "30-45 sec", rest_seconds: 45, sort_order: 4 },
    ];
  }

  if (duration <= 20) {
    baseExercises = baseExercises.slice(0, 3);
  }

  const draftPlan: GeneratedPlanData = {
    plan: { name: title, description: "Quick profile-aware workout", goal: profile?.goal || "Fitness" },
    workouts: [
      {
        title,
        workout_date: todayStr,
        duration_minutes: duration,
        exercises: baseExercises.map((ex) => ({
          name: ex.name,
          exercise_order: ex.sort_order,
          sets: ex.target_sets,
          reps_string: ex.target_reps,
          target_reps_num: parseInt(ex.target_reps, 10) || 10,
          rest_seconds: ex.rest_seconds,
          notes: "Focus on controlled form and steady breathing.",
        })),
      },
    ],
  };

  const safePlan = autoRepairPlanSafety(draftPlan, profile || {});
  const safeExercises: QuickExercise[] = (safePlan.workouts[0]?.exercises || []).map((ex, idx) => ({
    name: ex.name,
    target_sets: ex.sets || setsCount,
    target_reps: ex.reps_string || "10-12",
    rest_seconds: ex.rest_seconds || 60,
    sort_order: idx + 1,
  }));

  return {
    title: safePlan.workouts[0]?.title || title,
    duration,
    difficulty: level === "Beginner" ? "Beginner" : level === "Advanced" ? "Challenging" : "Moderate",
    targetMuscles,
    exercises: safeExercises,
  };
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [{ data: profile }, { data: fitnessProfile }] = await Promise.all([
      supabase.from("profiles").select("timezone").eq("id", user.id).single(),
      supabase.from("fitness_os_profiles").select("*").eq("user_id", user.id).maybeSingle(),
    ]);

    if (typeof fitnessProfile?.current_pain_severity === "number" && fitnessProfile.current_pain_severity >= 7) {
      return NextResponse.json(
        { error: "Workouts are paused due to severe pain reported in your profile. Please consult a clinician first." },
        { status: 400 },
      );
    }

    const tz = profile?.timezone || "UTC";
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const todayStr = formatter.format(new Date());
    const generated = buildProfileAwareQuickWorkout(fitnessProfile, todayStr);

    // 1. Create Workout
    const { data: workout, error: workoutErr } = await supabase
      .from("fitness_os_workouts")
      .insert({
        user_id: user.id,
        name: generated.title,
        workout_date: todayStr,
        status: "scheduled",
        duration_minutes: generated.duration,
        difficulty_level: generated.difficulty,
        plan_data: { target_muscles: generated.targetMuscles },
      })
      .select()
      .single();

    if (workoutErr) throw workoutErr;

    // 2. Insert Exercises & Sets
    for (const ex of generated.exercises) {
      const { data: exerciseRecord, error: exErr } = await supabase
        .from("fitness_os_exercises")
        .insert({
          workout_id: workout.id,
          name: ex.name,
          target_sets: ex.target_sets,
          target_reps: ex.target_reps,
          rest_seconds: ex.rest_seconds,
          sort_order: ex.sort_order,
        })
        .select()
        .single();

      if (exErr) throw exErr;

      const sets = [];
      for (let i = 1; i <= ex.target_sets; i++) {
        sets.push({
          exercise_id: exerciseRecord.id,
          set_number: i,
          target_reps: parseInt(ex.target_reps.split("-")[0], 10) || 10,
          weight_kg: 0,
        });
      }

      const { error: setErr } = await supabase.from("fitness_os_sets").insert(sets);
      if (setErr) throw setErr;
    }

    return NextResponse.json({ success: true, workoutId: workout.id });
  } catch (error: any) {
    console.error("POST /api/workouts/generate-plan error:", error);
    return NextResponse.json({ error: "Failed to generate plan" }, { status: 500 });
  }
}
