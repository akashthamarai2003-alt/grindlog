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

const ALIAS_MAP: Record<string, string> = {
  "bench press": "barbell-bench-press",
  "flat barbell bench press": "barbell-bench-press",
  "barbell bench press": "barbell-bench-press",
  "incline bench press": "incline-barbell-bench-press",
  "incline barbell bench press": "incline-barbell-bench-press",
  "incline dumbbell press": "incline-dumbbell-press",
  "incline dumbbell bench press": "incline-dumbbell-press",
  "flat dumbbell press": "dumbbell-bench-press",
  "dumbbell bench press": "dumbbell-bench-press",
  "dumbbell floor press": "dumbbell-floor-press",
  "push up": "push-up",
  "push ups": "push-up",
  "standard push up": "push-up",
  "incline push up": "incline-push-up",
  "decline push up": "decline-push-up",
  "diamond push up": "diamond-push-up",
  "pike push up": "pike-push-up",
  "lat pulldown": "lat-pulldown",
  "cable lat pulldown": "lat-pulldown",
  "wide grip lat pulldown": "wide-grip-lat-pulldown",
  "seated cable row": "seated-cable-row",
  "one arm dumbbell row": "single-arm-dumbbell-row",
  "single arm dumbbell row": "single-arm-dumbbell-row",
  "dumbbell row": "single-arm-dumbbell-row",
  "barbell row": "barbell-bent-over-row",
  "bent over barbell row": "barbell-bent-over-row",
  "pull up": "pull-up",
  "pull ups": "pull-up",
  "chin up": "chin-up",
  "chin ups": "chin-up",
  "bodyweight squat": "bodyweight-squat",
  "air squat": "bodyweight-squat",
  "barbell squat": "barbell-squat",
  "back squat": "barbell-squat",
  "goblet squat": "dumbbell-goblet-squat",
  "dumbbell goblet squat": "dumbbell-goblet-squat",
  "leg press": "leg-press",
  "leg extension": "leg-extension",
  "lying leg curl": "lying-leg-curl",
  "romanian deadlift": "barbell-romanian-deadlift",
  "rdl": "barbell-romanian-deadlift",
  "deadlift": "barbell-deadlift",
  "barbell deadlift": "barbell-deadlift",
  "glute bridge": "glute-bridge",
  "hip thrust": "barbell-hip-thrust",
  "plank": "plank",
  "plank hold": "plank",
  "dead bug": "dead-bug",
  "bird dog": "bird-dog",
  "tricep pushdown": "cable-tricep-pushdown",
  "tricep pushdowns": "cable-tricep-pushdown",
  "cable pushdown": "cable-tricep-pushdown",
  "overhead rope tricep extension": "cable-overhead-tricep-extension",
  "bicep curl": "dumbbell-bicep-curl",
  "dumbbell curl": "dumbbell-bicep-curl",
  "barbell curl": "barbell-bicep-curl",
  "hammer curl": "dumbbell-hammer-curl",
  "lateral raise": "dumbbell-lateral-raise",
  "dumbbell lateral raise": "dumbbell-lateral-raise",
  "shoulder press": "dumbbell-shoulder-press",
  "overhead press": "barbell-overhead-press",
  "military press": "barbell-overhead-press",
  "face pull": "cable-face-pull",
  "face pulls": "cable-face-pull",
  "calf raise": "standing-calf-raise",
  "standing calf raise": "standing-calf-raise",
};

const STOP_WORDS = new Set(["with", "on", "the", "and", "for", "of", "to", "a", "an", "hold", "variation"]);

function normalizeName(value: string): string {
  return value
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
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

  return bestScore >= 0.58 ? best : null;
}
