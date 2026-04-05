import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createExerciseSchema } from "@/lib/validations";
import { sanitizeInput } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const exercises = await db.exercise.findMany({
      where: {
        ...(category ? { category } : {}),
        ...(search
          ? { name: { contains: sanitizeInput(search) } }
          : {}),
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(exercises);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch exercises" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = createExerciseSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten() },
        { status: 422 }
      );
    }

    const { name, ...rest } = result.data;
    const sanitizedName = sanitizeInput(name);

    const existing = await db.exercise.findUnique({
      where: { name: sanitizedName },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Exercise with this name already exists" },
        { status: 409 }
      );
    }

    const exercise = await db.exercise.create({
      data: { name: sanitizedName, ...rest },
    });

    return NextResponse.json(exercise, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create exercise" },
      { status: 500 }
    );
  }
}
