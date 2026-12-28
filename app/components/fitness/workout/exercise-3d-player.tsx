"use client";

import { memo, useEffect, useRef, useState } from "react";
import { Loader2, RotateCcw, AlertTriangle, CheckCircle2, Gauge } from "lucide-react";
import type { TalktoFitExercise, TalktoFitMistake } from "@/lib/fitness/exercises/talktofit-matcher";
import type { ExercisePlayer, Sex } from "@/lib/fitness/exercises/talktofit-player";

const CDN_DATA_BASES = [
  "https://cdn.jsdelivr.net/gh/cihataykas/talktofit-3d-exercises@main/data",
  "https://fastly.jsdelivr.net/gh/cihataykas/talktofit-3d-exercises@main/data",
];

interface Exercise3DPlayerProps {
  exercise: TalktoFitExercise;
  defaultSex?: Sex;
  onFallbackToGif?: () => void;
  className?: string;
}

export const Exercise3DPlayer = memo(function Exercise3DPlayer({
  exercise,
  defaultSex = "male",
  onFallbackToGif,
  className = "",
}: Exercise3DPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerRef = useRef<ExercisePlayer | null>(null);

  const [sex, setSex] = useState<Sex>(defaultSex);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [activeMistake, setActiveMistake] = useState<TalktoFitMistake | null>(null);
  const [showWrongForm, setShowWrongForm] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cdnIndex, setCdnIndex] = useState<number>(0);

  const onFallbackToGifRef = useRef(onFallbackToGif);
  useEffect(() => {
    onFallbackToGifRef.current = onFallbackToGif;
  }, [onFallbackToGif]);

  useEffect(() => {
    setActiveMistake(null);
    setShowWrongForm(true);
  }, [exercise.id]);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Check WebGL support on a temporary canvas so we don't pre-lock canvasRef's context
    try {
      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2") || probe.getContext("webgl");
      if (!gl) {
        setErrorMsg("3D WebGL is unavailable on this device.");
        setIsLoading(false);
        return;
      }
    } catch {
      setErrorMsg("3D WebGL is unavailable on this device.");
      setIsLoading(false);
      return;
    }

    let player: ExercisePlayer | null = null;

    const initAndLoad = async () => {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const { ExercisePlayer: PlayerClass } = await import("@/lib/fitness/exercises/talktofit-player");
        if (cancelled || !canvasRef.current) return;

        player = new PlayerClass(canvasRef.current, {
          data: CDN_DATA_BASES[cdnIndex] || CDN_DATA_BASES[0],
          accent: 0xadff00,
          background: 0x0b140b,
        });
        playerRef.current = player;

        const shares = exercise.muscles.map((m) => m.share);
        const ok = await player.load(exercise.id, sex, shares);
        if (cancelled) return;

        if (!ok) {
          throw new Error("Clip load aborted");
        }
        player.speed = speed;
        setIsLoading(false);
      } catch (err) {
        if (cancelled) return;
        console.warn("[Exercise3DPlayer] Failed to load 3D clip:", err);
        if (cdnIndex < CDN_DATA_BASES.length - 1) {
          setCdnIndex((prev) => prev + 1);
        } else {
          setErrorMsg("Could not load 3D model. Falling back to 2D GIF.");
          setIsLoading(false);
          onFallbackToGifRef.current?.();
        }
      }
    };

    initAndLoad();

    return () => {
      cancelled = true;
      if (player) {
        try {
          player.dispose();
        } catch {}
      }
      if (playerRef.current === player) {
        playerRef.current = null;
      }
    };
  }, [exercise.id, sex, cdnIndex]);

  useEffect(() => {
    if (playerRef.current) {
      playerRef.current.speed = speed;
    }
  }, [speed]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (activeMistake) {
        player.compare(
          { id: activeMistake.id, region: activeMistake.region },
          showWrongForm,
        );
      } else {
        player.compare(null);
      }
    } catch {}
  }, [activeMistake, showWrongForm]);

  return (
    <div className={`relative w-full aspect-square rounded-3xl overflow-hidden bg-gradient-to-b from-[#132213] to-[#080F08] border border-white/10 ${className}`}>
      <canvas ref={canvasRef} className="w-full h-full block touch-none cursor-grab active:cursor-grabbing" />

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0A1108]/80 backdrop-blur-sm z-20 gap-2">
          <Loader2 className="w-7 h-7 text-[#ADFF00] animate-spin" />
          <span className="text-[11px] font-bold uppercase tracking-widest text-white/70">
            Loading 3D Form...
          </span>
        </div>
      )}

      {/* Error Overlay */}
      {errorMsg && !isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0A1108]/90 z-20 p-6 text-center gap-2">
          <AlertTriangle className="w-6 h-6 text-amber-400" />
          <p className="text-xs text-gray-300">{errorMsg}</p>
        </div>
      )}

      {/* Top Controls: Model Sex + Speed */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
        <div className="flex items-center rounded-full bg-black/65 backdrop-blur-md border border-white/10 p-0.5">
          {(["male", "female"] as Sex[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSex(s)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-colors ${
                sex === s ? "bg-[#ADFF00] text-black" : "text-white/60 hover:text-white"
              }`}
            >
              {s === "male" ? "M" : "F"}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSpeed((prev) => (prev === 1 ? 0.5 : 1))}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 text-[10px] font-black text-white/90 hover:text-[#ADFF00] transition-colors"
        >
          <Gauge className="w-3 h-3 text-[#ADFF00]" />
          <span>{speed}x</span>
        </button>
      </div>

      {/* Bottom Controls: Drag hint + Mistake / Correct Form Comparison */}
      <div className="absolute bottom-3 inset-x-3 z-10 flex flex-col gap-2">
        {exercise.mistakes.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveMistake(null)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors ${
                !activeMistake
                  ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                  : "bg-black/65 border-white/10 text-white/70 hover:text-white"
              }`}
            >
              <CheckCircle2 className="w-3 h-3" />
              <span>Good Form</span>
            </button>

            {exercise.mistakes.slice(0, 2).map((m) => {
              const isSelected = activeMistake?.id === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      setShowWrongForm((prev) => !prev);
                    } else {
                      setActiveMistake(m);
                      setShowWrongForm(true);
                    }
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors ${
                    isSelected
                      ? showWrongForm
                        ? "bg-red-500/25 border-red-400/60 text-red-200"
                        : "bg-emerald-500/25 border-emerald-400/60 text-emerald-200"
                      : "bg-black/65 border-white/10 text-white/70 hover:text-white"
                  }`}
                >
                  <AlertTriangle className="w-3 h-3" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between text-[10px] text-white/50 px-1">
          <span className="inline-flex items-center gap-1">
            <RotateCcw className="w-3 h-3" />
            Drag to rotate · Pinch to zoom
          </span>
          {activeMistake && (
            <span className={showWrongForm ? "text-red-300 font-bold" : "text-emerald-300 font-bold"}>
              {showWrongForm ? "Showing Mistake (tap again for fix)" : "Showing Corrected Form"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
});
