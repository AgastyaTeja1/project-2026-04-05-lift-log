import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { completeWorkoutSchema } from "@/lib/validations";
import { sanitizeInput } from "@/lib/utils";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const workout = await db.workout.findUnique({
      where: { id },
      include: {
        template: true,
        sets: {
          include: { exercise: true },
          orderBy: [{ exerciseId: "asc" }, { setNumber: "asc" }],
        },
      },
    });

    if (!workout) {
      return NextResponse.json({ error: "Workout not found" }, { status: 404 });
    }

    return NextResponse.json(workout);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch workout" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const workout = await db.workout.findUnique({ where: { id } });
    if (!workout) {
      return NextResponse.json({ error: "Workout not found" }, { status: 404 });
    }

    // Handle complete action
    if (body.action === "complete") {
      const result = completeWorkoutSchema.safeParse(body);
      if (!result.success) {
        return NextResponse.json(
          { error: "Validation failed", details: result.error.flatten() },
          { status: 422 }
        );
      }

      const durationMinutes =
        result.data.duration ??
        Math.round(
          (new Date().getTime() - new Date(workout.startedAt).getTime()) /
            60000
        );

      const updated = await db.workout.update({
        where: { id },
        data: {
          completedAt: new Date(),
          duration: durationMinutes,
          notes: result.data.notes ? sanitizeInput(result.data.notes) : workout.notes,
        },
        include: { template: true, sets: { include: { exercise: true } } },
      });

      return NextResponse.json(updated);
    }

    return NextResponse.json(
      { error: "Invalid action" },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to update workout" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const workout = await db.workout.findUnique({ where: { id } });
    if (!workout) {
      return NextResponse.json({ error: "Workout not found" }, { status: 404 });
    }

    await db.workout.delete({ where: { id } });
    return NextResponse.json({ message: "Workout deleted" });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete workout" },
      { status: 500 }
    );
  }
}
