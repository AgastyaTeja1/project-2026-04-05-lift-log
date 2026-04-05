import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { addSetSchema } from "@/lib/validations";
import { calculateOneRepMax } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = addSetSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten() },
        { status: 422 }
      );
    }

    const data = result.data;

    // Verify workout exists and is not completed
    const workout = await db.workout.findUnique({
      where: { id: data.workoutId },
    });

    if (!workout) {
      return NextResponse.json({ error: "Workout not found" }, { status: 404 });
    }

    if (workout.completedAt) {
      return NextResponse.json(
        { error: "Cannot add sets to a completed workout" },
        { status: 400 }
      );
    }

    // Check for Personal Record
    const oneRepMax = calculateOneRepMax(data.weight, data.reps);
    let isPR = false;

    if (!data.isWarmup) {
      const currentPR = await db.personalRecord.findFirst({
        where: { exerciseId: data.exerciseId },
        orderBy: { oneRepMax: "desc" },
      });

      if (!currentPR || oneRepMax > currentPR.oneRepMax) {
        isPR = true;
        await db.personalRecord.create({
          data: {
            exerciseId: data.exerciseId,
            weight: data.weight,
            reps: data.reps,
            oneRepMax,
            workoutId: data.workoutId,
          },
        });
      }
    }

    const set = await db.workoutSet.create({
      data: {
        workoutId: data.workoutId,
        exerciseId: data.exerciseId,
        setNumber: data.setNumber,
        reps: data.reps,
        weight: data.weight,
        rpe: data.rpe ?? null,
        isWarmup: data.isWarmup,
        isPR,
        notes: data.notes ?? null,
      },
      include: { exercise: true },
    });

    return NextResponse.json({ ...set, isPR }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to add set" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Set ID is required" }, { status: 400 });
    }

    const set = await db.workoutSet.findUnique({ where: { id } });
    if (!set) {
      return NextResponse.json({ error: "Set not found" }, { status: 404 });
    }

    await db.workoutSet.delete({ where: { id } });
    return NextResponse.json({ message: "Set deleted" });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete set" },
      { status: 500 }
    );
  }
}
