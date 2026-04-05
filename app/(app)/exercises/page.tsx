"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Search, Filter, Dumbbell } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Exercise, ExerciseCategory } from "@/types";

const CATEGORY_COLORS: Record<string, string> = {
  chest: "from-rose-500 to-pink-500",
  back: "from-blue-500 to-indigo-500",
  legs: "from-emerald-500 to-teal-500",
  shoulders: "from-violet-500 to-purple-500",
  arms: "from-amber-500 to-orange-500",
  core: "from-cyan-500 to-sky-500",
  cardio: "from-red-500 to-rose-500",
};

const CATEGORY_OPTIONS = [
  { value: "", label: "All Categories" },
  { value: "chest", label: "Chest" },
  { value: "back", label: "Back" },
  { value: "legs", label: "Legs" },
  { value: "shoulders", label: "Shoulders" },
  { value: "arms", label: "Arms" },
  { value: "core", label: "Core" },
  { value: "cardio", label: "Cardio" },
];

const EQUIPMENT_OPTIONS = [
  { value: "barbell", label: "Barbell" },
  { value: "dumbbell", label: "Dumbbell" },
  { value: "machine", label: "Machine" },
  { value: "bodyweight", label: "Bodyweight" },
  { value: "cable", label: "Cable" },
  { value: "kettlebell", label: "Kettlebell" },
  { value: "other", label: "Other" },
];

const CATEGORY_FORM_OPTIONS = CATEGORY_OPTIONS.filter((c) => c.value !== "");

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [newExercise, setNewExercise] = useState({
    name: "",
    category: "chest" as ExerciseCategory,
    muscleGroup: "",
    equipment: "barbell",
  });

  const fetchExercises = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (category) params.set("category", category);
      const res = await fetch(`/api/exercises?${params.toString()}`);
      const data = await res.json() as Exercise[];
      setExercises(data);
    } catch {
      setError("Failed to load exercises");
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    void fetchExercises();
  }, [fetchExercises]);

  const filtered = exercises.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = filtered.reduce(
    (acc, ex) => {
      const cat = ex.category;
      acc[cat] = acc[cat] ?? [];
      acc[cat].push(ex);
      return acc;
    },
    {} as Record<string, Exercise[]>
  );

  const handleCreate = async () => {
    if (!newExercise.name.trim() || !newExercise.muscleGroup.trim()) {
      setError("Name and muscle group are required");
      return;
    }
    setCreating(true);
    setError("");

    try {
      const res = await fetch("/api/exercises", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newExercise),
      });
      if (!res.ok) {
        const data = await res.json() as { error?: string };
        throw new Error(data.error ?? "Failed to create exercise");
      }
      const created = await res.json() as Exercise;
      setExercises((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      setShowForm(false);
      setNewExercise({ name: "", category: "chest", muscleGroup: "", equipment: "barbell" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            type="text"
            placeholder="Search exercises..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-4 rounded-lg border border-white/10 bg-white/5 text-white placeholder:text-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all"
            aria-label="Search exercises"
          />
        </div>
        <Select
          options={CATEGORY_OPTIONS}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="sm:w-44"
          aria-label="Filter by category"
        />
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Exercise
        </Button>
      </div>

      {/* Add form */}
      {showForm && (
        <Card glass className="border-violet-500/20">
          <CardContent className="p-5">
            <h3 className="text-sm font-semibold text-white mb-4">New Exercise</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Input
                  label="Exercise Name"
                  value={newExercise.name}
                  onChange={(e) =>
                    setNewExercise((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. Incline Cable Fly"
                  autoFocus
                />
              </div>
              <Input
                label="Muscle Group"
                value={newExercise.muscleGroup}
                onChange={(e) =>
                  setNewExercise((p) => ({ ...p, muscleGroup: e.target.value }))
                }
                placeholder="e.g. Upper Pectorals"
              />
              <Select
                label="Category"
                options={CATEGORY_FORM_OPTIONS}
                value={newExercise.category}
                onChange={(e) =>
                  setNewExercise((p) => ({
                    ...p,
                    category: e.target.value as ExerciseCategory,
                  }))
                }
              />
              <Select
                label="Equipment"
                options={EQUIPMENT_OPTIONS}
                value={newExercise.equipment}
                onChange={(e) =>
                  setNewExercise((p) => ({ ...p, equipment: e.target.value }))
                }
              />
            </div>
            {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
            <div className="flex gap-2 mt-4">
              <Button onClick={() => void handleCreate()} loading={creating}>
                Create Exercise
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Exercise groups */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : Object.keys(grouped).length === 0 ? (
        <Card glass className="text-center py-12">
          <Dumbbell className="w-10 h-10 text-white/20 mx-auto mb-2" />
          <p className="text-white/40">No exercises found</p>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([cat, exs]) => (
            <div key={cat}>
              <div className="flex items-center gap-2 mb-3">
                <div
                  className={`w-2 h-2 rounded-full bg-gradient-to-r ${CATEGORY_COLORS[cat] ?? "from-white to-white"}`}
                />
                <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider">
                  {cat}
                </h3>
                <span className="text-xs text-white/30">({exs.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {exs.map((exercise) => (
                  <Card
                    key={exercise.id}
                    glass
                    className="hover:border-white/20 transition-all duration-200"
                  >
                    <CardContent className="p-3.5 flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg bg-gradient-to-br ${CATEGORY_COLORS[exercise.category] ?? "from-white/20 to-white/10"} flex items-center justify-center flex-shrink-0 opacity-80`}
                      >
                        <Dumbbell className="w-4 h-4 text-white" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {exercise.name}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-xs text-white/30 truncate">
                            {exercise.muscleGroup}
                          </span>
                          <span className="text-white/20">·</span>
                          <Badge variant="secondary" className="text-xs px-1.5 py-0">
                            {exercise.equipment}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
