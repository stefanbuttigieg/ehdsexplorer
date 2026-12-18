import { describe, expect, test } from "bun:test";

import { dayCount, daysUntil, formatDate, milestones, nextMilestone } from "./dates";

describe("application dates", () => {
  test("the dates are those of Article 105", () => {
    expect(milestones.map((m) => formatDate(m.date))).toEqual([
      "26 March 2025",
      "26 March 2027",
      "26 March 2029",
      "26 March 2031",
      "26 March 2035",
    ]);
  });

  test("days are counted in whole calendar days, whatever the time of day", () => {
    expect(daysUntil([2027, 3, 26], new Date(2026, 11, 18, 23, 59))).toBe(98);
    expect(daysUntil([2027, 3, 26], new Date(2026, 11, 18, 0, 1))).toBe(98);
    expect(daysUntil([2027, 3, 26], new Date(2027, 2, 26, 15))).toBe(0);
    expect(daysUntil([2027, 3, 26], new Date(2027, 2, 27))).toBe(-1);
  });

  test("the next date is the first not yet passed, and the day itself still counts", () => {
    expect(nextMilestone(new Date(2026, 11, 18))?.date).toEqual([2027, 3, 26]);
    expect(nextMilestone(new Date(2027, 2, 26))?.date).toEqual([2027, 3, 26]);
    expect(nextMilestone(new Date(2027, 2, 27))?.date).toEqual([2029, 3, 26]);
    expect(nextMilestone(new Date(2035, 2, 27))).toBeUndefined();
  });

  test("a single day is not written as a plural", () => {
    expect(dayCount(1)).toBe("1 day");
    expect(dayCount(98)).toBe("98 days");
  });
});
