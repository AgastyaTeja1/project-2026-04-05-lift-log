import { db } from "./db";

const EXERCISES = [
  // Chest
  { name: "Bench Press", category: "chest", muscleGroup: "Pectorals", equipment: "barbell" },
  { name: "Incline Bench Press", category: "chest", muscleGroup: "Upper Pectorals", equipment: "barbell" },
  { name: "Dumbbell Fly", category: "chest", muscleGroup: "Pectorals", equipment: "dumbbell" },
  { name: "Push Up", category: "chest", muscleGroup: "Pectorals", equipment: "bodyweight" },
  { name: "Cable Fly", category: "chest", muscleGroup: "Pectorals", equipment: "cable" },

  // Back
  { name: "Deadlift", category: "back", muscleGroup: "Lower Back, Hamstrings", equipment: "barbell" },
  { name: "Pull Up", category: "back", muscleGroup: "Lats, Biceps", equipment: "bodyweight" },
  { name: "Bent Over Row", category: "back", muscleGroup: "Lats, Rhomboids", equipment: "barbell" },
  { name: "Lat Pulldown", category: "back", muscleGroup: "Lats", equipment: "cable" },
  { name: "Seated Cable Row", category: "back", muscleGroup: "Rhomboids, Lats", equipment: "cable" },
  { name: "Dumbbell Row", category: "back", muscleGroup: "Lats, Rhomboids", equipment: "dumbbell" },

  // Legs
  { name: "Squat", category: "legs", muscleGroup: "Quadriceps, Glutes", equipment: "barbell" },
  { name: "Romanian Deadlift", category: "legs", muscleGroup: "Hamstrings, Glutes", equipment: "barbell" },
  { name: "Leg Press", category: "legs", muscleGroup: "Quadriceps, Glutes", equipment: "machine" },
  { name: "Lunges", category: "legs", muscleGroup: "Quadriceps, Glutes", equipment: "bodyweight" },
  { name: "Leg Curl", category: "legs", muscleGroup: "Hamstrings", equipment: "machine" },
  { name: "Leg Extension", category: "legs", muscleGroup: "Quadriceps", equipment: "machine" },
  { name: "Calf Raise", category: "legs", muscleGroup: "Calves", equipment: "machine" },

  // Shoulders
  { name: "Overhead Press", category: "shoulders", muscleGroup: "Deltoids", equipment: "barbell" },
  { name: "Dumbbell Shoulder Press", category: "shoulders", muscleGroup: "Deltoids", equipment: "dumbbell" },
  { name: "Lateral Raise", category: "shoulders", muscleGroup: "Lateral Deltoids", equipment: "dumbbell" },
  { name: "Front Raise", category: "shoulders", muscleGroup: "Front Deltoids", equipment: "dumbbell" },
  { name: "Face Pull", category: "shoulders", muscleGroup: "Rear Deltoids", equipment: "cable" },

  // Arms
  { name: "Bicep Curl", category: "arms", muscleGroup: "Biceps", equipment: "dumbbell" },
  { name: "Barbell Curl", category: "arms", muscleGroup: "Biceps", equipment: "barbell" },
  { name: "Hammer Curl", category: "arms", muscleGroup: "Biceps, Brachialis", equipment: "dumbbell" },
  { name: "Tricep Pushdown", category: "arms", muscleGroup: "Triceps", equipment: "cable" },
  { name: "Skull Crusher", category: "arms", muscleGroup: "Triceps", equipment: "barbell" },
  { name: "Dips", category: "arms", muscleGroup: "Triceps, Chest", equipment: "bodyweight" },

  // Core
  { name: "Plank", category: "core", muscleGroup: "Core", equipment: "bodyweight" },
  { name: "Crunches", category: "core", muscleGroup: "Abs", equipment: "bodyweight" },
  { name: "Russian Twist", category: "core", muscleGroup: "Obliques", equipment: "bodyweight" },
  { name: "Ab Wheel Rollout", category: "core", muscleGroup: "Core", equipment: "other" },
];

const TEMPLATES = [
  {
    name: "Push Day",
    description: "Chest, shoulders, and triceps workout",
    category: "push",
    exercises: [
      { name: "Bench Press", order: 1, targetSets: 4, targetReps: "6-8" },
      { name: "Incline Bench Press", order: 2, targetSets: 3, targetReps: "8-10" },
      { name: "Overhead Press", order: 3, targetSets: 3, targetReps: "8-10" },
      { name: "Lateral Raise", order: 4, targetSets: 3, targetReps: "12-15" },
      { name: "Tricep Pushdown", order: 5, targetSets: 3, targetReps: "12-15" },
    ],
  },
  {
    name: "Pull Day",
    description: "Back and biceps workout",
    category: "pull",
    exercises: [
      { name: "Deadlift", order: 1, targetSets: 4, targetReps: "4-6" },
      { name: "Pull Up", order: 2, targetSets: 3, targetReps: "8-10" },
      { name: "Bent Over Row", order: 3, targetSets: 3, targetReps: "8-10" },
      { name: "Lat Pulldown", order: 4, targetSets: 3, targetReps: "10-12" },
      { name: "Bicep Curl", order: 5, targetSets: 3, targetReps: "12-15" },
    ],
  },
  {
    name: "Leg Day",
    description: "Quadriceps, hamstrings, and glutes workout",
    category: "legs",
    exercises: [
      { name: "Squat", order: 1, targetSets: 4, targetReps: "6-8" },
      { name: "Romanian Deadlift", order: 2, targetSets: 3, targetReps: "8-10" },
      { name: "Leg Press", order: 3, targetSets: 3, targetReps: "10-12" },
      { name: "Leg Curl", order: 4, targetSets: 3, targetReps: "12-15" },
      { name: "Calf Raise", order: 5, targetSets: 4, targetReps: "15-20" },
    ],
  },
  {
    name: "Upper Body",
    description: "Full upper body workout",
    category: "upper",
    exercises: [
      { name: "Bench Press", order: 1, targetSets: 4, targetReps: "6-8" },
      { name: "Bent Over Row", order: 2, targetSets: 4, targetReps: "6-8" },
      { name: "Overhead Press", order: 3, targetSets: 3, targetReps: "8-10" },
      { name: "Pull Up", order: 4, targetSets: 3, targetReps: "8-10" },
      { name: "Bicep Curl", order: 5, targetSets: 2, targetReps: "12-15" },
      { name: "Tricep Pushdown", order: 6, targetSets: 2, targetReps: "12-15" },
    ],
  },
];

export async function seedDatabase() {
  const existingExercises = await db.exercise.count();
  if (existingExercises > 0) {
    return { message: "Database already seeded" };
  }

  // Seed exercises
  for (const exercise of EXERCISES) {
    await db.exercise.upsert({
      where: { name: exercise.name },
      update: {},
      create: exercise,
    });
  }

  // Seed templates
  for (const template of TEMPLATES) {
    const { exercises, ...templateData } = template;
    const created = await db.workoutTemplate.create({
      data: templateData,
    });

    for (const ex of exercises) {
      const exercise = await db.exercise.findUnique({
        where: { name: ex.name },
      });
      if (exercise) {
        await db.templateExercise.create({
          data: {
            templateId: created.id,
            exerciseId: exercise.id,
            order: ex.order,
            targetSets: ex.targetSets,
            targetReps: ex.targetReps,
          },
        });
      }
    }
  }

  return { message: "Database seeded successfully", exercises: EXERCISES.length, templates: TEMPLATES.length };
}
