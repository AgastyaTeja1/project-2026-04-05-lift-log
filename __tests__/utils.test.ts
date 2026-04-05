import {
  calculateOneRepMax,
  calculateWeightFromPercentage,
  formatWeight,
  formatDuration,
  getRelativeDate,
  calculateVolume,
  sanitizeInput,
  groupBy,
} from "../lib/utils";

describe("calculateOneRepMax", () => {
  it("returns weight when reps === 1", () => {
    expect(calculateOneRepMax(100, 1)).toBe(100);
  });

  it("calculates 1RM using Epley formula for multiple reps", () => {
    // 100kg x 10 reps: 100 * (1 + 10/30) = 133.33 -> rounded to 133
    expect(calculateOneRepMax(100, 10)).toBe(133);
  });

  it("calculates 1RM for 5 reps", () => {
    // 80kg x 5 reps: 80 * (1 + 5/30) = 93.33 -> rounded to 93
    expect(calculateOneRepMax(80, 5)).toBe(93);
  });

  it("handles bodyweight (0kg) exercises", () => {
    expect(calculateOneRepMax(0, 10)).toBe(0);
  });
});

describe("calculateWeightFromPercentage", () => {
  it("calculates 80% of 1RM", () => {
    expect(calculateWeightFromPercentage(100, 80)).toBe(80);
  });

  it("calculates 100% of 1RM", () => {
    expect(calculateWeightFromPercentage(200, 100)).toBe(200);
  });

  it("rounds to nearest kg", () => {
    expect(calculateWeightFromPercentage(100, 75)).toBe(75);
  });
});

describe("formatWeight", () => {
  it("formats weight in kg", () => {
    expect(formatWeight(100)).toBe("100 kg");
    expect(formatWeight(77.5)).toBe("77.5 kg");
  });

  it("converts and formats weight in lbs", () => {
    const result = formatWeight(100, "lbs");
    expect(result).toContain("lbs");
    // 100 * 2.205 = 220.5, rounds to 221
    expect(result).toContain("221");
  });
});

describe("formatDuration", () => {
  it("formats minutes under 60", () => {
    expect(formatDuration(45)).toBe("45m");
    expect(formatDuration(1)).toBe("1m");
  });

  it("formats exactly 60 minutes as 1h", () => {
    expect(formatDuration(60)).toBe("1h");
  });

  it("formats hours and minutes", () => {
    expect(formatDuration(90)).toBe("1h 30m");
    expect(formatDuration(125)).toBe("2h 5m");
  });
});

describe("calculateVolume", () => {
  it("calculates total volume excluding warmup sets", () => {
    const sets = [
      { weight: 60, reps: 10, isWarmup: true },
      { weight: 100, reps: 5, isWarmup: false },
      { weight: 100, reps: 5, isWarmup: false },
      { weight: 100, reps: 4, isWarmup: false },
    ];
    // 100*5 + 100*5 + 100*4 = 500 + 500 + 400 = 1400
    expect(calculateVolume(sets)).toBe(1400);
  });

  it("returns 0 when all sets are warmups", () => {
    const sets = [
      { weight: 40, reps: 10, isWarmup: true },
      { weight: 60, reps: 8, isWarmup: true },
    ];
    expect(calculateVolume(sets)).toBe(0);
  });

  it("returns 0 for empty sets", () => {
    expect(calculateVolume([])).toBe(0);
  });
});

describe("sanitizeInput", () => {
  it("removes angle brackets stripping HTML-like input", () => {
    // removes < and > characters, leaving the text content
    const result = sanitizeInput("<script>alert('xss')</script>");
    expect(result).not.toContain("<");
    expect(result).not.toContain(">");
    expect(result).toContain("alert");
  });

  it("removes angle brackets", () => {
    const result = sanitizeInput("Hello <world>");
    expect(result).not.toContain("<");
    expect(result).not.toContain(">");
  });

  it("trims whitespace", () => {
    expect(sanitizeInput("  hello  ")).toBe("hello");
  });

  it("truncates at 500 characters", () => {
    const longInput = "a".repeat(600);
    expect(sanitizeInput(longInput).length).toBe(500);
  });
});

describe("groupBy", () => {
  it("groups items by key", () => {
    const items = [
      { category: "chest", name: "Bench Press" },
      { category: "back", name: "Pull Up" },
      { category: "chest", name: "Push Up" },
    ];
    const grouped = groupBy(items, (item) => item.category);
    expect(grouped.chest).toHaveLength(2);
    expect(grouped.back).toHaveLength(1);
    expect(grouped.chest?.[0]?.name).toBe("Bench Press");
  });

  it("returns empty object for empty array", () => {
    expect(groupBy([], () => "key")).toEqual({});
  });
});

describe("getRelativeDate", () => {
  it('returns "Today" for current date', () => {
    expect(getRelativeDate(new Date())).toBe("Today");
  });

  it('returns "Yesterday" for yesterday', () => {
    const yesterday = new Date(Date.now() - 86400000);
    expect(getRelativeDate(yesterday)).toBe("Yesterday");
  });

  it("returns days ago for recent dates", () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 86400000);
    expect(getRelativeDate(threeDaysAgo)).toBe("3 days ago");
  });
});
