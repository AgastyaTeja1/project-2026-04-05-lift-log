import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Calculate estimated 1 Rep Max using the Epley formula
 * 1RM = weight × (1 + reps / 30)
 */
export function calculateOneRepMax(weight: number, reps: number): number {
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30));
}

/**
 * Calculate the weight for a given percentage of 1RM
 */
export function calculateWeightFromPercentage(
  oneRepMax: number,
  percentage: number
): number {
  return Math.round((oneRepMax * percentage) / 100);
}

/**
 * Format weight with unit
 */
export function formatWeight(weight: number, unit: "kg" | "lbs" = "kg"): string {
  if (unit === "lbs") {
    return `${Math.round(weight * 2.205)} lbs`;
  }
  return `${weight} kg`;
}

/**
 * Format duration in minutes to human readable
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

/**
 * Get relative date string
 */
export function getRelativeDate(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/**
 * Calculate workout volume (total weight lifted)
 */
export function calculateVolume(
  sets: Array<{ weight: number; reps: number; isWarmup: boolean }>
): number {
  return sets
    .filter((s) => !s.isWarmup)
    .reduce((sum, set) => sum + set.weight * set.reps, 0);
}

/**
 * Group array by key
 */
export function groupBy<T>(
  array: T[],
  key: (item: T) => string
): Record<string, T[]> {
  return array.reduce(
    (groups, item) => {
      const group = key(item);
      groups[group] = groups[group] ?? [];
      groups[group].push(item);
      return groups;
    },
    {} as Record<string, T[]>
  );
}

/**
 * Sanitize string input to prevent XSS
 */
export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, "")
    .substring(0, 500);
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}
