"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, ListChecks, ChevronRight, Dumbbell } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { WorkoutTemplate } from "@/types";

const CATEGORY_COLORS: Record<string, string> = {
  push: "from-rose-500/20 to-pink-500/20 border-rose-500/20",
  pull: "from-blue-500/20 to-indigo-500/20 border-blue-500/20",
  legs: "from-emerald-500/20 to-teal-500/20 border-emerald-500/20",
  upper: "from-violet-500/20 to-purple-500/20 border-violet-500/20",
  lower: "from-amber-500/20 to-orange-500/20 border-amber-500/20",
  full_body: "from-cyan-500/20 to-sky-500/20 border-cyan-500/20",
  custom: "from-white/5 to-white/5 border-white/10",
};

export default function TemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<string | null>(null);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const res = await fetch("/api/templates");
        const data = await res.json() as WorkoutTemplate[];
        setTemplates(data);
      } finally {
        setLoading(false);
      }
    };
    void fetchTemplates();
  }, []);

  const handleStartWorkout = async (templateId: string, templateName: string) => {
    setStarting(templateId);
    try {
      const res = await fetch("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: templateName,
          templateId,
        }),
      });
      if (!res.ok) throw new Error("Failed to create workout");
      const workout = await res.json() as { id: string };
      router.push(`/workouts/${workout.id}`);
    } catch {
      setStarting(null);
    }
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <p className="text-white/40 text-sm">
          {templates.length} template{templates.length !== 1 ? "s" : ""}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((template) => {
            const colorClass = CATEGORY_COLORS[template.category] ?? CATEGORY_COLORS.custom;
            const exerciseCount = template.templateExercises?.length ?? 0;

            return (
              <Card
                key={template.id}
                className={`bg-gradient-to-br ${colorClass} backdrop-blur-xl cursor-pointer hover:scale-[1.01] transition-all duration-200`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <ListChecks className="w-4 h-4 text-white/60" />
                        <Badge variant="secondary" className="text-xs capitalize">
                          {template.category.replace("_", " ")}
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-white text-lg">
                        {template.name}
                      </h3>
                      {template.description && (
                        <p className="text-sm text-white/50 mt-1">
                          {template.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Exercise list */}
                  {template.templateExercises && template.templateExercises.length > 0 && (
                    <div className="space-y-1 mb-4">
                      {template.templateExercises.slice(0, 4).map((te) => (
                        <div
                          key={te.id}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="flex items-center gap-1.5 text-white/60">
                            <Dumbbell className="w-3 h-3" />
                            {te.targetSets}×{te.targetReps}
                          </span>
                        </div>
                      ))}
                      {exerciseCount > 4 && (
                        <p className="text-xs text-white/30">
                          +{exerciseCount - 4} more exercises
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/40">
                      {exerciseCount} exercise{exerciseCount !== 1 ? "s" : ""}
                    </span>
                    <Button
                      size="sm"
                      onClick={() =>
                        void handleStartWorkout(template.id, template.name)
                      }
                      loading={starting === template.id}
                      className="gap-1"
                    >
                      Start Workout
                      <ChevronRight className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
