import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const exerciseId = searchParams.get("exerciseId");
    const days = Math.min(parseInt(searchParams.get("days") ?? "90"), 365);

    if (!exerciseId) {
      return NextResponse.json(
        { error: "exerciseId is required" },
        { status: 400 }
      );
    }

    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const sets = await db.workoutSet.findMany({
      where: {
        exerciseId,
        isWarmup: false,
        createdAt: { gte: since },
      },
      include: {
        workout: { select: { startedAt: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    // Group by workout date and find best set per day
    const byDate = sets.reduce(
      (acc, set) => {
        const date = set.workout.startedAt.toISOString().split("T")[0];
        if (!acc[date] || acc[date].oneRepMax < set.weight * (1 + set.reps / 30)) {
          acc[date] = {
            date,
            weight: set.weight,
            reps: set.reps,
            oneRepMax: Math.round(set.weight * (1 + set.reps / 30)),
          };
        }
        return acc;
      },
      {} as Record<string, { date: string; weight: number; reps: number; oneRepMax: number }>
    );

    const progressPoints = Object.values(byDate).sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    return NextResponse.json(progressPoints);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch progress data" },
      { status: 500 }
    );
  }
}
