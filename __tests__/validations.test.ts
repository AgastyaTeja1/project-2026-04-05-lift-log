import {
  createWorkoutSchema,
  addSetSchema,
  createExerciseSchema,
  createMeasurementSchema,
} from "../lib/validations";

describe("createWorkoutSchema", () => {
  it("validates a valid workout", () => {
    const result = createWorkoutSchema.safeParse({
      name: "Push Day A",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty name", () => {
    const result = createWorkoutSchema.safeParse({ name: "" });
    expect(result.success).toBe(false);
  });

  it("rejects name over 100 characters", () => {
    const result = createWorkoutSchema.safeParse({ name: "a".repeat(101) });
    expect(result.success).toBe(false);
  });

  it("accepts optional templateId", () => {
    const result = createWorkoutSchema.safeParse({
      name: "Test Workout",
      templateId: "clxyz123",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.templateId).toBe("clxyz123");
    }
  });
});

describe("addSetSchema", () => {
  const validSet = {
    workoutId: "workout-id-123",
    exerciseId: "exercise-id-456",
    setNumber: 1,
    reps: 8,
    weight: 100,
    isWarmup: false,
  };

  it("validates a valid set", () => {
    const result = addSetSchema.safeParse(validSet);
    expect(result.success).toBe(true);
  });

  it("rejects zero reps", () => {
    const result = addSetSchema.safeParse({ ...validSet, reps: 0 });
    expect(result.success).toBe(false);
  });

  it("rejects negative weight", () => {
    const result = addSetSchema.safeParse({ ...validSet, weight: -5 });
    expect(result.success).toBe(false);
  });

  it("rejects zero setNumber", () => {
    const result = addSetSchema.safeParse({ ...validSet, setNumber: 0 });
    expect(result.success).toBe(false);
  });

  it("accepts warmup sets", () => {
    const result = addSetSchema.safeParse({ ...validSet, isWarmup: true });
    expect(result.success).toBe(true);
  });

  it("validates RPE within range", () => {
    const result = addSetSchema.safeParse({ ...validSet, rpe: 8.5 });
    expect(result.success).toBe(true);
  });

  it("rejects RPE > 10", () => {
    const result = addSetSchema.safeParse({ ...validSet, rpe: 11 });
    expect(result.success).toBe(false);
  });
});

describe("createExerciseSchema", () => {
  it("validates a valid exercise", () => {
    const result = createExerciseSchema.safeParse({
      name: "Bench Press",
      category: "chest",
      muscleGroup: "Pectorals",
      equipment: "barbell",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid category", () => {
    const result = createExerciseSchema.safeParse({
      name: "Test",
      category: "invalid_category",
      muscleGroup: "Test",
      equipment: "barbell",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid equipment", () => {
    const result = createExerciseSchema.safeParse({
      name: "Test",
      category: "chest",
      muscleGroup: "Test",
      equipment: "hammer",
    });
    expect(result.success).toBe(false);
  });
});

describe("createMeasurementSchema", () => {
  it("validates empty measurement (all optional)", () => {
    const result = createMeasurementSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("validates weight and body fat", () => {
    const result = createMeasurementSchema.safeParse({
      weight: 75.5,
      bodyFat: 15.2,
    });
    expect(result.success).toBe(true);
  });

  it("rejects body fat over 100%", () => {
    const result = createMeasurementSchema.safeParse({ bodyFat: 105 });
    expect(result.success).toBe(false);
  });

  it("rejects negative weight", () => {
    const result = createMeasurementSchema.safeParse({ weight: -5 });
    expect(result.success).toBe(false);
  });
});
