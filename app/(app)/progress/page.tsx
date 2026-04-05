"use client";

import { useState, useEffect, useCallback } from "react";
import { TrendingUp, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ProgressChart } from "@/components/charts/progress-chart";
import type { Exercise, ProgressPoint } from "@/types";

const TIME_OPTIONS = [
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
  { value: "180", label: "Last 6 months" },
  { value: "365", label: "Last year" },
];

const METRIC_OPTIONS = [
  { value: "oneRepMax", label: "Estimated 1RM" },
  { value: "weight", label: "Best Weight" },
];

export default function ProgressPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedExercise, setSelectedExercise] = useState("");
  const [days, setDays] = useState("90");
  const [metric, setMetric] = useState<"oneRepMax" | "weight">("oneRepMax");
  const [progressData, setProgressData] = useState<ProgressPoint[]>([]);
  const [loadingExercises, setLoadingExercises] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(false);

  useEffect(() => {
    const fetchExercises = async () => {
      try {
        const res = await fetch("/api/exercises");
        const data = await res.json() as Exercise[];
        setExercises(data);
        if (data.length > 0 && data[0]) {
          setSelectedExercise(data[0].id);
        }
      } finally {
        setLoadingExercises(false);
      }
    };
    void fetchExercises();
  }, []);

  const fetchProgress = useCallback(async () => {
    if (!selectedExercise) return;
    setLoadingProgress(true);
    try {
      const res = await fetch(
        `/api/progress?exerciseId=${selectedExercise}&days=${days}`
      );
      const data = await res.json() as ProgressPoint[];
      setProgressData(data);
    } finally {
      setLoadingProgress(false);
    }
  }, [selectedExercise, days]);

  useEffect(() => {
    void fetchProgress();
  }, [fetchProgress]);

  const selectedExerciseInfo = exercises.find((e) => e.id === selectedExercise);

  const exerciseOptions = exercises.map((e) => ({
    value: e.id,
    label: `${e.name} (${e.category})`,
  }));

  const currentMax = progressData.length > 0
    ? Math.max(...progressData.map((d) => d[metric]))
    : 0;

  const firstValue = progressData[0]?.[metric] ?? 0;
  const lastValue = progressData[progressData.length - 1]?.[metric] ?? 0;
  const improvement = firstValue > 0 ? ((lastValue - firstValue) / firstValue) * 100 : 0;

  return (
    <div className="space-y-6 fade-in">
      {/* Controls */}
      <Card glass>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {loadingExercises ? (
              <Skeleton className="h-10 col-span-1" />
            ) : (
              <Select
                label="Exercise"
                options={exerciseOptions}
                value={selectedExercise}
                onChange={(e) => setSelectedExercise(e.target.value)}
                className="sm:col-span-1"
              />
            )}
            <Select
              label="Time Period"
              options={TIME_OPTIONS}
              value={days}
              onChange={(e) => setDays(e.target.value)}
            />
            <Select
              label="Metric"
              options={METRIC_OPTIONS}
              value={metric}
              onChange={(e) => setMetric(e.target.value as "oneRepMax" | "weight")}
            />
          </div>
        </CardContent>
      </Card>

      {/* Stats summary */}
      {progressData.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <Card glass>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-white">{currentMax}kg</p>
              <p className="text-xs text-white/40 mt-1">
                Best {metric === "oneRepMax" ? "1RM" : "Weight"}
              </p>
            </CardContent>
          </Card>
          <Card glass>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-white">
                {progressData.length}
              </p>
              <p className="text-xs text-white/40 mt-1">Sessions tracked</p>
            </CardContent>
          </Card>
          <Card glass>
            <CardContent className="p-4 text-center">
              <p
                className={`text-2xl font-bold ${improvement >= 0 ? "text-emerald-400" : "text-red-400"}`}
              >
                {improvement >= 0 ? "+" : ""}
                {improvement.toFixed(1)}%
              </p>
              <p className="text-xs text-white/40 mt-1">Improvement</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Chart */}
      <Card glass>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <TrendingUp className="w-4 h-4 text-violet-400" />
            {selectedExerciseInfo?.name ?? "Select an Exercise"} —{" "}
            {metric === "oneRepMax" ? "Estimated 1RM" : "Weight"} Progression
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {loadingProgress ? (
            <Skeleton className="h-56" />
          ) : (
            <ProgressChart data={progressData} metric={metric} />
          )}
        </CardContent>
      </Card>

      {/* Exercise info */}
      {selectedExerciseInfo && (
        <Card glass>
          <CardContent className="p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-sm font-medium text-white">{selectedExerciseInfo.name}</p>
                <p className="text-xs text-white/40">Exercise</p>
              </div>
              <div>
                <p className="text-sm font-medium text-white capitalize">
                  {selectedExerciseInfo.category}
                </p>
                <p className="text-xs text-white/40">Category</p>
              </div>
              <div>
                <p className="text-sm font-medium text-white capitalize">
                  {selectedExerciseInfo.equipment}
                </p>
                <p className="text-xs text-white/40">Equipment</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
