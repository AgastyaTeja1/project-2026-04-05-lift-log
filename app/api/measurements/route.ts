import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createMeasurementSchema } from "@/lib/validations";
import { sanitizeInput } from "@/lib/utils";

export async function GET() {
  try {
    const measurements = await db.bodyMeasurement.findMany({
      orderBy: { date: "desc" },
      take: 100,
    });

    return NextResponse.json(measurements);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch measurements" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = createMeasurementSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten() },
        { status: 422 }
      );
    }

    const data = result.data;
    const measurement = await db.bodyMeasurement.create({
      data: {
        date: data.date ? new Date(data.date) : new Date(),
        weight: data.weight ?? null,
        bodyFat: data.bodyFat ?? null,
        chest: data.chest ?? null,
        waist: data.waist ?? null,
        hips: data.hips ?? null,
        leftArm: data.leftArm ?? null,
        rightArm: data.rightArm ?? null,
        leftThigh: data.leftThigh ?? null,
        rightThigh: data.rightThigh ?? null,
        notes: data.notes ? sanitizeInput(data.notes) : null,
      },
    });

    return NextResponse.json(measurement, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create measurement" },
      { status: 500 }
    );
  }
}
