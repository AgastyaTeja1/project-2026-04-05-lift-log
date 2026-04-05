"use client";

import { useState, useEffect } from "react";
import { Trophy, TrendingUp, Filter } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatWeight, getRelativeDate } from "@/lib/utils";

interface PRRecord {
  id: string;
  exerciseId: string;
  weight: number;
  reps: number;
  oneRepMax: number;
  achievedAt: string;
  workoutId: string | null;
  exercise: {
    id: string;
    name: string;
    category: string;
  };
}

const CATEGORY_OPTIONS = [
  { value: "", label: "All Categories" },
  { value: "chest", label: "Chest" },
  { value: "back", label: "Back" },
  { value: "legs", label: "Legs" },
  { value: "shoulders", label: "Shoulders" },
  { value: "arms", label: "Arms" },
  { value: "core", label: "Core" },
];

const CATEGORY_ICONS: Record<string, string> = {
  chest: "💪",
  back: "🔙",
  legs: "🦵",
  shoulders: "🏋️",
  arms: "💪",
  core: "⚡",
  cardio: "🏃",
};

export default function RecordsPage() {
  const [records, setRecords] = useState<PRRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const res = await fetch("/api/records");
        const data = await res.json() as PRRecord[];
        setRecords(data);
      } finally {
        setLoading(false);
      }
    };
    void fetchRecords();
  }, []);

  const filtered = records.filter(
    (r) => !category || r.exercise?.category === category
  );

  const sortedByOneRM = [...filtered].sort((a, b) => b.oneRepMax - a.oneRepMax);

  return (
    <div className="space-y-6 fade-in">
      {/* Header stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Card glass>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-amber-400 stat-number">
              {records.length}
            </p>
            <p className="text-xs text-white/40 mt-1">Total PRs Set</p>
          </CardContent>
        </Card>
        <Card glass>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-white stat-number">
              {records.length > 0
                ? formatWeight(Math.max(...records.map((r) => r.oneRepMax)))
                : "—"}
            </p>
            <p className="text-xs text-white/40 mt-1">Highest Est. 1RM</p>
          </CardContent>
        </Card>
        <Card glass className="col-span-2 sm:col-span-1">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-white stat-number">
              {records.length > 0
                ? records[0]?.exercise?.name ?? "—"
                : "—"}
            </p>
            <p className="text-xs text-white/40 mt-1">Latest PR</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3">
        <Filter className="w-4 h-4 text-white/40" />
        <Select
          options={CATEGORY_OPTIONS}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-44"
          aria-label="Filter by category"
        />
        <span className="text-sm text-white/40">
          {filtered.length} record{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Records grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : sortedByOneRM.length === 0 ? (
        <Card glass className="text-center py-16">
          <Trophy className="w-12 h-12 text-white/20 mx-auto mb-3" />
          <p className="text-white/50 mb-2">No personal records yet</p>
          <p className="text-white/30 text-sm">
            Complete some sets and PRs will be automatically detected!
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {sortedByOneRM.map((record, index) => (
            <Card
              key={record.id}
              glass
              className={`transition-all duration-200 hover:scale-[1.01] ${
                index === 0 ? "border-amber-500/30 shadow-amber-500/10 shadow-lg" : ""
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">
                      {CATEGORY_ICONS[record.exercise?.category ?? ""] ?? "🏋️"}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white leading-tight">
                        {record.exercise?.name ?? "Unknown"}
                      </p>
                      <p className="text-xs text-white/40 capitalize">
                        {record.exercise?.category}
                      </p>
                    </div>
                  </div>
                  {index === 0 && (
                    <Trophy className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-white/5 rounded-lg p-2 text-center">
                    <p className="text-lg font-bold text-white">
                      {record.weight}
                      <span className="text-xs text-white/40 ml-0.5">kg</span>
                    </p>
                    <p className="text-xs text-white/30">Weight</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-2 text-center">
                    <p className="text-lg font-bold text-violet-400">
                      {record.oneRepMax}
                      <span className="text-xs text-violet-400/50 ml-0.5">kg</span>
                    </p>
                    <p className="text-xs text-white/30">Est. 1RM</p>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-2">
                  <Badge variant="secondary" className="text-xs">
                    {record.reps} reps
                  </Badge>
                  <span className="text-xs text-white/30">
                    {getRelativeDate(new Date(record.achievedAt))}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
