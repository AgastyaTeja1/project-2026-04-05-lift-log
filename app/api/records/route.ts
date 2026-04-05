import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const exerciseId = searchParams.get("exerciseId");
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "50"), 100);

    if (exerciseId) {
      // Get PR history for a specific exercise
      const records = await db.personalRecord.findMany({
        where: { exerciseId },
        include: { exercise: true },
        orderBy: { achievedAt: "desc" },
        take: limit,
      });
      return NextResponse.json(records);
    }

    // Get all-time PRs (best per exercise)
    const allExercises = await db.exercise.findMany({
      include: {
        personalRecords: {
          orderBy: { oneRepMax: "desc" },
          take: 1,
        },
      },
    });

    const prs = allExercises
      .filter((e) => e.personalRecords.length > 0)
      .map((e) => ({
        exercise: { id: e.id, name: e.name, category: e.category },
        ...e.personalRecords[0],
      }));

    return NextResponse.json(prs);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch records" },
      { status: 500 }
    );
  }
}
