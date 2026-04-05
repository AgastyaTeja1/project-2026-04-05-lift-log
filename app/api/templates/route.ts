import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createTemplateSchema } from "@/lib/validations";
import { sanitizeInput } from "@/lib/utils";

export async function GET() {
  try {
    const templates = await db.workoutTemplate.findMany({
      include: {
        templateExercises: {
          orderBy: { order: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(templates);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch templates" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = createTemplateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten() },
        { status: 422 }
      );
    }

    const { exercises, ...templateData } = result.data;

    const template = await db.workoutTemplate.create({
      data: {
        name: sanitizeInput(templateData.name),
        description: templateData.description
          ? sanitizeInput(templateData.description)
          : null,
        category: templateData.category,
        templateExercises: {
          create: exercises.map((ex) => ({
            exerciseId: ex.exerciseId,
            order: ex.order,
            targetSets: ex.targetSets,
            targetReps: ex.targetReps,
            targetWeight: ex.targetWeight ?? null,
            notes: ex.notes ? sanitizeInput(ex.notes) : null,
          })),
        },
      },
      include: {
        templateExercises: {
          orderBy: { order: "asc" },
        },
      },
    });

    return NextResponse.json(template, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create template" },
      { status: 500 }
    );
  }
}
