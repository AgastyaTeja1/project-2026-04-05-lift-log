import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";

export async function GET() {
  try {
    // Seed database on first load
    await seedDatabase();

    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalWorkouts,
      thisWeekWorkouts,
      recentWorkouts,
      recentPRs,
      allWorkouts,
    ] = await Promise.all([
      db.workout.count({ where: { completedAt: { not: null } } }),
      db.workout.count({
        where: {
          completedAt: { not: null },
          startedAt: { gte: weekAgo },
        },
      }),
      db.workout.findMany({
        where: { completedAt: { not: null } },
        include: {
          template: true,
          sets: {
            include: { exercise: true },
          },
        },
        orderBy: { startedAt: "desc" },
        take: 5,
      }),
      db.personalRecord.findMany({
        include: { exercise: true },
        orderBy: { achievedAt: "desc" },
        take: 5,
      }),
      db.workout.findMany({
        where: { completedAt: { not: null } },
        select: { startedAt: true },
        orderBy: { startedAt: "desc" },
        take: 365,
      }),
    ]);

    // Calculate current streak
    let currentStreak = 0;
    const workoutDates = allWorkouts.map((w) =>
      w.startedAt.toISOString().split("T")[0]
    );
    const uniqueDates = [...new Set(workoutDates)].sort().reverse();

    const today = new Date().toISOString().split("T")[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

    if (uniqueDates[0] === today || uniqueDates[0] === yesterday) {
      for (let i = 0; i < uniqueDates.length; i++) {
        const expected = new Date(Date.now() - i * 86400000)
          .toISOString()
          .split("T")[0];
        if (uniqueDates[i] === expected) {
          currentStreak++;
        } else {
          break;
        }
      }
    }

    // Calculate total volume
    const volumeData = await db.workoutSet.aggregate({
      _sum: { weight: true },
      where: { isWarmup: false },
    });

    const totalVolume = Math.round(
      await db.workoutSet
        .findMany({
          where: { isWarmup: false },
          select: { weight: true, reps: true },
        })
        .then((sets) => sets.reduce((sum, s) => sum + s.weight * s.reps, 0))
    );

    const totalPRs = await db.personalRecord.count();

    return NextResponse.json({
      totalWorkouts,
      thisWeekWorkouts,
      currentStreak,
      totalVolume,
      totalPRs,
      recentWorkouts,
      recentPRs,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 }
    );
  }
}
