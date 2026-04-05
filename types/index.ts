export type ExerciseCategory =
  | "chest"
  | "back"
  | "legs"
  | "shoulders"
  | "arms"
  | "core"
  | "cardio";

export type Equipment =
  | "barbell"
  | "dumbbell"
  | "machine"
  | "bodyweight"
  | "cable"
  | "kettlebell"
  | "other";

export type TemplateCategory =
  | "push"
  | "pull"
  | "legs"
  | "upper"
  | "lower"
  | "full_body"
  | "custom";

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  muscleGroup: string;
  equipment: Equipment;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkoutSet {
  id: string;
  workoutId: string;
  exerciseId: string;
  setNumber: number;
  reps: number;
  weight: number;
  rpe: number | null;
  isWarmup: boolean;
  isPR: boolean;
  notes: string | null;
  createdAt: Date;
  exercise?: Exercise;
}

export interface Workout {
  id: string;
  name: string;
  templateId: string | null;
  startedAt: Date;
  completedAt: Date | null;
  duration: number | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  sets?: WorkoutSet[];
  template?: WorkoutTemplate | null;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  description: string | null;
  category: TemplateCategory;
  createdAt: Date;
  updatedAt: Date;
  templateExercises?: TemplateExercise[];
}

export interface TemplateExercise {
  id: string;
  templateId: string;
  exerciseId: string;
  order: number;
  targetSets: number;
  targetReps: string;
  targetWeight: number | null;
  notes: string | null;
}

export interface PersonalRecord {
  id: string;
  exerciseId: string;
  weight: number;
  reps: number;
  oneRepMax: number;
  achievedAt: Date;
  workoutId: string | null;
  exercise?: Exercise;
}

export interface BodyMeasurement {
  id: string;
  date: Date;
  weight: number | null;
  bodyFat: number | null;
  chest: number | null;
  waist: number | null;
  hips: number | null;
  leftArm: number | null;
  rightArm: number | null;
  leftThigh: number | null;
  rightThigh: number | null;
  notes: string | null;
  createdAt: Date;
}

export interface DashboardStats {
  totalWorkouts: number;
  totalVolume: number;
  currentStreak: number;
  thisWeekWorkouts: number;
  totalPRs: number;
  recentWorkouts: Workout[];
  recentPRs: PersonalRecord[];
}

export interface ProgressPoint {
  date: string;
  weight: number;
  reps: number;
  oneRepMax: number;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}
