"use client";

import { useState, useEffect, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  Plus,
  Trash2,
  Trophy,
  Timer,
  Dumbbell,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { calculateOneRepMax, formatDuration, groupBy } from "@/lib/utils";
import type { Workout, Exercise, WorkoutSet } from "@/types";

interface WorkoutWithSets extends Workout {
  sets: (WorkoutSet & { exercise: Exercise })[];
}

interface NewSetForm {
  exerciseId: string;
  reps: string;
  weight: string;
  rpe: string;
  isWarmup: boolean;
}

export default function WorkoutDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [workout, setWorkout] = useState<WorkoutWithSets | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [addingSet, setAddingSet] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [expandedExercises, setExpandedExercises] = useState<Set<string>>(new Set());
  const [newSet, setNewSet] = useState<NewSetForm>({
    exerciseId: "",
    reps: "8",
    weight: "60",
    rpe: "",
    isWarmup: false,
  });
  const [newPR, setNewPR] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchWorkout = useCallback(async () => {
    try {
      const [workoutRes, exercisesRes] = await Promise.all([
        fetch(`/api/workouts/${id}`),
        fetch("/api/exercises"),
      ]);
      const [workoutData, exercisesData] = await Promise.all([
        workoutRes.json() as Promise<WorkoutWithSets>,
        exercisesRes.json() as Promise<Exercise[]>,
      ]);
      setWorkout(workoutData);
      setExercises(exercisesData);

      // Auto-expand all exercises
      const exerciseIds = new Set(workoutData.sets?.map((s) => s.exerciseId) ?? []);
      setExpandedExercises(exerciseIds);
    } catch {
      setError("Failed to load workout");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void fetchWorkout();
  }, [fetchWorkout]);

  // Timer
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!workout?.startedAt || workout.completedAt) return;
    const start = new Date(workout.startedAt).getTime();
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 60000));
    }, 10000);
    setElapsed(Math.floor((Date.now() - start) / 60000));
    return () => clearInterval(interval);
  }, [workout?.startedAt, workout?.completedAt]);

  const handleAddSet = async () => {
    if (!newSet.exerciseId) {
      setError("Please select an exercise");
      return;
    }
    const reps = parseInt(newSet.reps);
    const weight = parseFloat(newSet.weight);
    if (isNaN(reps) || reps <= 0) {
      setError("Please enter valid reps");
      return;
    }
    if (isNaN(weight) || weight < 0) {
      setError("Please enter valid weight");
      return;
    }

    setAddingSet(true);
    setError("");
    setNewPR(null);

    try {
      const existingSets = workout?.sets.filter(
        (s) => s.exerciseId === newSet.exerciseId
      );
      const setNumber = (existingSets?.length ?? 0) + 1;

      const res = await fetch("/api/sets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workoutId: id,
          exerciseId: newSet.exerciseId,
          setNumber,
          reps,
          weight,
          rpe: newSet.rpe ? parseFloat(newSet.rpe) : undefined,
          isWarmup: newSet.isWarmup,
        }),
      });

      if (!res.ok) {
        const data = await res.json() as { error?: string };
        throw new Error(data.error ?? "Failed to add set");
      }

      const addedSet = await res.json() as WorkoutSet & { exercise: Exercise; isPR: boolean };

      if (addedSet.isPR) {
        const exercise = exercises.find((e) => e.id === newSet.exerciseId);
        setNewPR(exercise?.name ?? "Exercise");
      }

      setWorkout((prev) =>
        prev
          ? { ...prev, sets: [...prev.sets, addedSet] }
          : null
      );

      setExpandedExercises((prev) => new Set([...prev, newSet.exerciseId]));

      // Keep same exercise, increment set number
      setNewSet((prev) => ({ ...prev, rpe: "" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add set");
    } finally {
      setAddingSet(false);
    }
  };

  const handleDeleteSet = async (setId: string) => {
    try {
      await fetch(`/api/sets?id=${setId}`, { method: "DELETE" });
      setWorkout((prev) =>
        prev ? { ...prev, sets: prev.sets.filter((s) => s.id !== setId) } : null
      );
    } catch {
      setError("Failed to delete set");
    }
  };

  const handleComplete = async () => {
    setCompleting(true);
    try {
      const res = await fetch(`/api/workouts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete" }),
      });
      if (!res.ok) throw new Error("Failed to complete workout");
      router.push("/workouts");
    } catch {
      setError("Failed to complete workout");
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  if (!workout) {
    return (
      <Card glass className="text-center py-12">
        <p className="text-white/50">Workout not found</p>
      </Card>
    );
  }

  const setsByExercise = groupBy(workout.sets, (s) => s.exerciseId);
  const isCompleted = !!workout.completedAt;

  const exerciseOptions = exercises.map((e) => ({
    value: e.id,
    label: `${e.name} (${e.category})`,
  }));

  return (
    <div className="space-y-5 fade-in max-w-3xl">
      {/* Workout header */}
      <Card glass>
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white">{workout.name}</h2>
              <div className="flex items-center gap-3 mt-2">
                <Badge variant={isCompleted ? "success" : "warning"}>
                  {isCompleted ? "Completed" : "In Progress"}
                </Badge>
                {!isCompleted && (
                  <span className="text-sm text-white/40 flex items-center gap-1">
                    <Timer className="w-3.5 h-3.5" />
                    {elapsed}m elapsed
                  </span>
                )}
                {workout.duration && (
                  <span className="text-sm text-white/40">
                    {formatDuration(workout.duration)}
                  </span>
                )}
              </div>
            </div>
            {!isCompleted && (
              <Button
                variant="success"
                onClick={() => void handleComplete()}
                loading={completing}
                className="gap-2 flex-shrink-0"
              >
                <CheckCircle className="w-4 h-4" />
                Finish
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* PR notification */}
      {newPR && (
        <Card className="border-amber-500/30 bg-amber-500/5 pr-badge">
          <CardContent className="p-4 flex items-center gap-3">
            <Trophy className="w-5 h-5 text-amber-400 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-300">
                New Personal Record! 🎉
              </p>
              <p className="text-xs text-white/50">{newPR}</p>
            </div>
            <button
              onClick={() => setNewPR(null)}
              className="ml-auto text-white/30 hover:text-white/60"
              aria-label="Dismiss"
            >
              ×
            </button>
          </CardContent>
        </Card>
      )}

      {/* Add set form */}
      {!isCompleted && (
        <Card glass className="border-violet-500/10">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Log a Set</CardTitle>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="text-white/40 hover:text-white transition-colors"
                aria-label={showAddForm ? "Hide form" : "Show form"}
              >
                {showAddForm ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>
          </CardHeader>
          {(showAddForm || workout.sets.length === 0) && (
            <CardContent className="p-4 pt-0">
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="col-span-2">
                  <Select
                    label="Exercise"
                    options={exerciseOptions}
                    value={newSet.exerciseId}
                    onChange={(e) =>
                      setNewSet((prev) => ({ ...prev, exerciseId: e.target.value }))
                    }
                    placeholder="Select exercise..."
                  />
                </div>
                <Input
                  label="Weight (kg)"
                  type="number"
                  value={newSet.weight}
                  onChange={(e) =>
                    setNewSet((prev) => ({ ...prev, weight: e.target.value }))
                  }
                  min="0"
                  step="2.5"
                />
                <Input
                  label="Reps"
                  type="number"
                  value={newSet.reps}
                  onChange={(e) =>
                    setNewSet((prev) => ({ ...prev, reps: e.target.value }))
                  }
                  min="1"
                  max="9999"
                />
                <Input
                  label="RPE (optional)"
                  type="number"
                  value={newSet.rpe}
                  onChange={(e) =>
                    setNewSet((prev) => ({ ...prev, rpe: e.target.value }))
                  }
                  placeholder="1-10"
                  min="1"
                  max="10"
                  step="0.5"
                />
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newSet.isWarmup}
                      onChange={(e) =>
                        setNewSet((prev) => ({
                          ...prev,
                          isWarmup: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 accent-violet-500"
                    />
                    <span className="text-sm text-white/60">Warmup set</span>
                  </label>
                </div>
              </div>

              {newSet.weight && newSet.reps && !newSet.isWarmup && (
                <p className="text-xs text-white/30 mb-3">
                  Est. 1RM:{" "}
                  <span className="text-violet-400 font-medium">
                    {calculateOneRepMax(
                      parseFloat(newSet.weight) || 0,
                      parseInt(newSet.reps) || 0
                    )}{" "}
                    kg
                  </span>
                </p>
              )}

              {error && <p className="text-sm text-red-400 mb-2">{error}</p>}

              <Button
                onClick={() => void handleAddSet()}
                loading={addingSet}
                className="gap-2 w-full sm:w-auto"
              >
                <Plus className="w-4 h-4" />
                Add Set
              </Button>
            </CardContent>
          )}
        </Card>
      )}

      {/* Sets by exercise */}
      {Object.keys(setsByExercise).length === 0 ? (
        <Card glass className="text-center py-10">
          <Dumbbell className="w-8 h-8 text-white/20 mx-auto mb-2" />
          <p className="text-white/40 text-sm">No sets logged yet</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {Object.entries(setsByExercise).map(([exerciseId, sets]) => {
            const exercise = sets[0]?.exercise;
            const isExpanded = expandedExercises.has(exerciseId);
            const workSets = sets.filter((s) => !s.isWarmup);
            const totalVolume = workSets.reduce(
              (sum, s) => sum + s.weight * s.reps,
              0
            );

            return (
              <Card key={exerciseId} glass glow>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center">
                        <Dumbbell className="w-3.5 h-3.5 text-violet-400" />
                      </div>
                      <div>
                        <CardTitle className="text-sm">
                          {exercise?.name ?? "Unknown"}
                        </CardTitle>
                        <p className="text-xs text-white/30">
                          {sets.length} sets · {totalVolume}kg volume
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        setExpandedExercises((prev) => {
                          const next = new Set(prev);
                          if (next.has(exerciseId)) {
                            next.delete(exerciseId);
                          } else {
                            next.add(exerciseId);
                          }
                          return next;
                        })
                      }
                      className="text-white/30 hover:text-white transition-colors"
                      aria-label={isExpanded ? "Collapse" : "Expand"}
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </CardHeader>

                {isExpanded && (
                  <CardContent className="p-4 pt-0">
                    <div className="space-y-1.5">
                      {/* Header row */}
                      <div className="grid grid-cols-5 gap-2 text-xs text-white/30 px-2">
                        <span>Set</span>
                        <span>Weight</span>
                        <span>Reps</span>
                        <span>1RM</span>
                        <span></span>
                      </div>

                      {sets.map((set, i) => (
                        <div
                          key={set.id}
                          className={`grid grid-cols-5 gap-2 items-center px-2 py-1.5 rounded-lg text-sm transition-colors ${
                            set.isPR
                              ? "bg-amber-500/10 border border-amber-500/20"
                              : set.isWarmup
                              ? "opacity-60"
                              : "hover:bg-white/5"
                          }`}
                        >
                          <span className="text-white/60">
                            {set.isWarmup ? "W" : `${i + 1}`}
                          </span>
                          <span className="font-medium text-white">
                            {set.weight}kg
                          </span>
                          <span className="text-white/80">{set.reps}</span>
                          <span className="text-white/40 text-xs">
                            {set.isWarmup
                              ? "-"
                              : `${calculateOneRepMax(set.weight, set.reps)}kg`}
                          </span>
                          <div className="flex items-center justify-end gap-1">
                            {set.isPR && (
                              <Trophy className="w-3 h-3 text-amber-400" />
                            )}
                            {!isCompleted && (
                              <button
                                onClick={() => void handleDeleteSet(set.id)}
                                className="p-1 rounded hover:bg-red-500/10 text-white/20 hover:text-red-400 transition-colors"
                                aria-label={`Delete set ${i + 1}`}
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
