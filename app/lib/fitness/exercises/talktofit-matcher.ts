import catalogData from "./talktofit-catalog.json" with { type: "json" };

export interface TalktoFitMuscle {
  name: string;
  share: number;
}

export interface TalktoFitMistake {
  id: string;
  label: string;
  region: string;
}

export interface TalktoFitExercise {
  id: string;
  name: string;
  muscles: TalktoFitMuscle[];
  mistakes: TalktoFitMistake[];
}

const CATALOG = catalogData as TalktoFitExercise[];

export const ALIAS_MAP: Record<string, string> = {
  "bench press": "barbell-bench-press",
  "flat barbell bench press": "barbell-bench-press",
  "barbell bench press": "barbell-bench-press",
  "incline bench press": "barbell-incline-bench-press",
  "incline barbell bench press": "barbell-incline-bench-press",
  "incline dumbbell press": "dumbbell-incline-bench-press",
  "incline dumbbell bench press": "dumbbell-incline-bench-press",
  "flat dumbbell press": "dumbbell-bench-press",
  "dumbbell bench press": "dumbbell-bench-press",
  "dumbbell floor press": "floor-press",
  "push up": "push-up",
  "standard push up": "push-up",
  "incline push up": "incline-push-up",
  "decline push up": "decline-push-up",
  "diamond push up": "diamond-push-ups",
  "pike push up": "pike-push-up",
  "lat pulldown": "lat-pulldown",
  "cable lat pulldown": "lat-pulldown",
  "wide grip lat pulldown": "wide-grip-lat-pulldown",
  "seated cable row": "machine-seated-cable-row",
  "one arm dumbbell row": "dumbbell-row-unilateral",
  "single arm dumbbell row": "dumbbell-row-unilateral",
  "dumbbell row": "dumbbell-row-bilateral",
  "barbell row": "barbell-bent-over-row",
  "bent over barbell row": "barbell-bent-over-row",
  "pull up": "pull-ups",
  "chin up": "chin-ups",
  "bodyweight squat": "bodyweight-squat",
  "air squat": "bodyweight-squat",
  "barbell squat": "barbell-squat",
  "back squat": "barbell-squat",
  "goblet squat": "dumbbell-goblet-squat",
  "dumbbell goblet squat": "dumbbell-goblet-squat",
  "leg press": "machine-leg-press",
  "leg extension": "machine-leg-extension",
  "lying leg curl": "lying-leg-curl",
  "romanian deadlift": "barbell-romanian-deadlift",
  "rdl": "barbell-romanian-deadlift",
  "deadlift": "barbell-deadlift",
  "barbell deadlift": "barbell-deadlift",
  "glute bridge": "glute-bridge",
  "hip thrust": "barbell-hip-thrust",
  "plank": "front-plank-on-elbows",
  "plank hold": "front-plank-on-elbows",
  "dead bug": "dead-bug",
  "bird dog": "bird-dog",
  "rope tricep pushdown": "cable-rope-pushdown",
  "cable rope pushdown": "cable-rope-pushdown",
  "tricep pushdown": "cable-bar-pushdown",
  "cable pushdown": "cable-bar-pushdown",
  "overhead rope tricep extension": "cable-rope-overhead-tricep-extension",
  "bicep curl": "dumbbell-curl",
  "dumbbell curl": "dumbbell-curl",
  "barbell curl": "barbell-curl",
  "hammer curl": "dumbbell-hammer-curl",
  "lateral raise": "dumbbell-lateral-raise",
  "dumbbell lateral raise": "dumbbell-lateral-raise",
  "shoulder press": "dumbbell-seated-overhead-press",
  "overhead press": "barbell-overhead-press",
  "military press": "barbell-overhead-press",
  "face pull": "cable-rope-face-pulls",
  "calf raise": "standing-calf-raise-machine",
  "standing calf raise": "standing-calf-raise-machine",
  "conventional deadlift": "barbell-deadlift",
  "dumbbell flyes": "dumbbell-chest-fly",
  "dumbbell fly": "dumbbell-chest-fly",
  "quad extension": "machine-leg-extension",
  "skull crusher": "barbell-skullcrusher",
  "skull crushers": "barbell-skullcrusher",
  "deadbug": "dead-bug",
  "bicycle crunch": "bicycle-crunches",
  "sit up": "sit-up",
  "sit ups": "sit-up",
};

const STOP_WORDS = new Set(["with", "on", "the", "and", "for", "of", "to", "a", "an", "hold", "variation"]);

function normalizeName(value: string): string {
  return value
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/\bpress[\s-]?downs?\b/g, "pushdown")
    .replace(/\bpush[\s-]?downs?\b/g, "pushdown")
    .replace(/\bpush[\s-]?ups?\b/g, "push up")
    .replace(/\bpull[\s-]?ups?\b/g, "pull up")
    .replace(/\bchin[\s-]?ups?\b/g, "chin up")
    .replace(/\btriceps\b/g, "tricep")
    .replace(/\bbiceps\b/g, "bicep")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function tokenize(value: string): string[] {
  return normalizeName(value)
    .split(" ")
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
    .map((w) => (w.endsWith("s") && w.length > 3 ? w.slice(0, -1) : w));
}

const byId = new Map<string, TalktoFitExercise>(CATALOG.map((ex) => [ex.id, ex]));
const byNormName = new Map<string, TalktoFitExercise>(CATALOG.map((ex) => [normalizeName(ex.name), ex]));

/**
 * Matches a GrindLog exercise name to the closest TalktoFit 3D exercise.
 * Returns null if no confident match exists so the UI falls back cleanly to 2D GIFs.
 */
export function matchTalktoFitExercise(exerciseName: string): TalktoFitExercise | null {
  if (!exerciseName || typeof exerciseName !== "string") return null;

  const norm = normalizeName(exerciseName);
  if (!norm) return null;

  const aliasId = ALIAS_MAP[norm];
  if (aliasId && byId.has(aliasId)) {
    return byId.get(aliasId)!;
  }

  const exact = byNormName.get(norm);
  if (exact) return exact;

  const slugMatch = byId.get(norm.replace(/\s+/g, "-"));
  if (slugMatch) return slugMatch;

  const queryTokens = tokenize(norm);
  if (queryTokens.length === 0) return null;

  let best: TalktoFitExercise | null = null;
  let bestScore = 0;

  for (const candidate of CATALOG) {
    const candTokens = tokenize(candidate.name);
    if (candTokens.length === 0) continue;

    let overlap = 0;
    for (const qt of queryTokens) {
      if (candTokens.includes(qt)) overlap += 1;
    }
    if (overlap === 0) continue;

    const union = new Set([...queryTokens, ...candTokens]).size;
    const jaccard = overlap / union;
    const coverage = overlap / queryTokens.length;
    const score = jaccard * 0.65 + coverage * 0.35;

    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }

  return bestScore >= 0.5 ? best : null;
}
