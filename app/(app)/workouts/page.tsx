"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus, Dumbbell, Clock, TrendingUp, ChevronRight, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatDuration, getRelativeDate, calculateVolume } from "@/lib/utils";
import type { Workout, WorkoutTemplate } from "@/types";

interface WorkoutsResponse {
  workouts: Workout[];
  total: number;
}

export default function WorkoutsPage() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [newWorkoutName, setNewWorkoutName] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [error, setError] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const [workoutsRes, templatesRes] = await Promise.all([
        fetch("/api/workouts?limit=20"),
        fetch("/api/templates"),
      ]);
      const [workoutsData, templatesData] = await Promise.all([
        workoutsRes.json() as Promise<WorkoutsResponse>,
        templatesRes.json() as Promise<WorkoutTemplate[]>,
      ]);
      setWorkouts(workoutsData.workouts ?? []);
      setTemplates(templatesData ?? []);
    } catch {
      setError("Failed to load workouts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleCreateWorkout = async () => {
    if (!newWorkoutName.trim()) {
      setError("Please enter a workout name");
      return;
    }

    setCreating(true);
    setError("");

    try {
      const res = await fetch("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newWorkoutName.trim(),
          templateId: selectedTemplate || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json() as { error?: string };
        throw new Error(data.error ?? "Failed to create workout");
      }

      const workout = await res.json() as Workout;
      window.location.href = `/workouts/${workout.id}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create workout");
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this workout?")) return;
    try {
      await fetch(`/api/workouts/${id}`, { method: "DELETE" });
      setWorkouts((prev) => prev.filter((w) => w.id !== id));
    } catch {
      setError("Failed to delete workout");
    }
  };

  const templateOptions = [
    { value: "", label: "No template (blank workout)" },
    ...templates.map((t) => ({ value: t.id, label: t.name })),
  ];

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/40 text-sm">
            {workouts.length} workout{workouts.length !== 1 ? "s" : ""} logged
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="w-4 h-4" />
          New Workout
        </Button>
      </div>

      {/* New workout form */}
      {showForm && (
        <Card glass className="border-violet-500/20">
          <CardContent className="p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Start New Workout</h3>
            <div className="space-y-3">
              <Input
                label="Workout Name"
                value={newWorkoutName}
                onChange={(e) => setNewWorkoutName(e.target.value)}
                placeholder="e.g. Push Day A"
                onKeyDown={(e) => e.key === "Enter" && void handleCreateWorkout()}
                autoFocus
              />
              <Select
                label="Template (optional)"
                options={templateOptions}
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
              />
              {error && <p className="text-sm text-red-400">{error}</p>}
              <div className="flex gap-2">
                <Button
                  onClick={() => void handleCreateWorkout()}
                  loading={creating}
                  disabled={creating}
                >
                  Start Workout
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowForm(false);
                    setError("");
                    setNewWorkoutName("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Workouts list */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : workouts.length === 0 ? (
        <Card glass className="text-center py-16">
          <Dumbbell className="w-12 h-12 text-white/20 mx-auto mb-3" />
          <p className="text-white/50 mb-4">No workouts logged yet</p>
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Log Your First Workout
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {workouts.map((workout) => {
            const volume = calculateVolume(workout.sets ?? []);
            const exerciseCount = new Set(
              (workout.sets ?? []).map((s) => s.exerciseId)
            ).size;

            return (
              <Link key={workout.id} href={`/workouts/${workout.id}`}>
                <Card
                  glass
                  glow
                  className="hover:border-violet-500/20 transition-all duration-200 cursor-pointer"
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center flex-shrink-0">
                        <Dumbbell className="w-5 h-5 text-violet-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-white truncate">
                            {workout.name}
                          </p>
                          {!workout.completedAt && (
                            <Badge variant="warning">In progress</Badge>
                          )}
                          {workout.template && (
                            <Badge variant="secondary" className="hidden sm:inline-flex">
                              {workout.template.name}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-white/40">
                            {getRelativeDate(new Date(workout.startedAt))}
                          </span>
                          {workout.duration && (
                            <span className="text-xs text-white/40 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatDuration(workout.duration)}
                            </span>
                          )}
                          {exerciseCount > 0 && (
                            <span className="text-xs text-white/40">
                              {exerciseCount} exercise{exerciseCount !== 1 ? "s" : ""}
                            </span>
                          )}
                          {volume > 0 && (
                            <span className="text-xs text-white/40 flex items-center gap-1">
                              <TrendingUp className="w-3 h-3" />
                              {volume >= 1000
                                ? `${(volume / 1000).toFixed(1)}k`
                                : volume}
                              kg
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            void handleDelete(workout.id);
                          }}
                          className="p-2 rounded-lg hover:bg-red-500/10 text-white/30 hover:text-red-400 transition-colors"
                          aria-label={`Delete ${workout.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <ChevronRight className="w-4 h-4 text-white/30" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
