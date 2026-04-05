import { z } from "zod";

export const createWorkoutSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  templateId: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export const addSetSchema = z.object({
  workoutId: z.string().min(1),
  exerciseId: z.string().min(1),
  setNumber: z.number().int().positive(),
  reps: z.number().int().min(1).max(9999),
  weight: z.number().min(0).max(9999),
  rpe: z.number().min(1).max(10).optional(),
  isWarmup: z.boolean().default(false),
  notes: z.string().max(200).optional(),
});

export const completeWorkoutSchema = z.object({
  duration: z.number().int().positive().optional(),
  notes: z.string().max(500).optional(),
});

export const createExerciseSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  category: z.enum(["chest", "back", "legs", "shoulders", "arms", "core", "cardio"]),
  muscleGroup: z.string().min(1).max(100),
  equipment: z.enum(["barbell", "dumbbell", "machine", "bodyweight", "cable", "kettlebell", "other"]),
});

export const createTemplateSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(300).optional(),
  category: z.enum(["push", "pull", "legs", "upper", "lower", "full_body", "custom"]),
  exercises: z.array(
    z.object({
      exerciseId: z.string().min(1),
      order: z.number().int().positive(),
      targetSets: z.number().int().positive(),
      targetReps: z.string().min(1),
      targetWeight: z.number().optional(),
      notes: z.string().max(200).optional(),
    })
  ).min(1, "At least one exercise is required"),
});

export const createMeasurementSchema = z.object({
  date: z.string().optional(),
  weight: z.number().positive().optional(),
  bodyFat: z.number().min(0).max(100).optional(),
  chest: z.number().positive().optional(),
  waist: z.number().positive().optional(),
  hips: z.number().positive().optional(),
  leftArm: z.number().positive().optional(),
  rightArm: z.number().positive().optional(),
  leftThigh: z.number().positive().optional(),
  rightThigh: z.number().positive().optional(),
  notes: z.string().max(500).optional(),
});

export type CreateWorkoutInput = z.infer<typeof createWorkoutSchema>;
export type AddSetInput = z.infer<typeof addSetSchema>;
export type CompleteWorkoutInput = z.infer<typeof completeWorkoutSchema>;
export type CreateExerciseInput = z.infer<typeof createExerciseSchema>;
export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type CreateMeasurementInput = z.infer<typeof createMeasurementSchema>;
