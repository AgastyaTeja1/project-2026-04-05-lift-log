import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createWorkoutSchema } from "@/lib/validations";
import { sanitizeInput } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "20"), 100);
    const offset = parseInt(searchParams.get("offset") ?? "0");

    const [workouts, total] = await Promise.all([
      db.workout.findMany({
        include: {
          template: true,
          sets: {
            include: { exercise: true },
            orderBy: [{ exerciseId: "asc" }, { setNumber: "asc" }],
          },
        },
        orderBy: { startedAt: "desc" },
        take: limit,
        skip: offset,
      }),
      db.workout.count(),
    ]);

    return NextResponse.json({ workouts, total });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch workouts" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = createWorkoutSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten() },
        { status: 422 }
      );
    }

    const data = result.data;
    const workout = await db.workout.create({
      data: {
        name: sanitizeInput(data.name),
        templateId: data.templateId ?? null,
        notes: data.notes ? sanitizeInput(data.notes) : null,
      },
      include: { template: true },
    });

    return NextResponse.json(workout, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create workout" },
      { status: 500 }
    );
  }
}
