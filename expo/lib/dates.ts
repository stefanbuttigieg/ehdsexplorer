export type Milestone = {
  /** Local calendar date, year-month-day. */
  date: [number, number, number];
  title: string;
  detail: string;
};

// Dates of application set by Article 105 of Regulation (EU) 2025/327.
export const milestones: Milestone[] = [
  {
    date: [2025, 3, 26],
    title: "Entry into force",
    detail: "The Regulation entered into force twenty days after it was published in the Official Journal.",
  },
  {
    date: [2027, 3, 26],
    title: "The Regulation applies",
    detail:
      "General date of application. Article 55(6), Article 70, Article 73(5), Article 75(1) and (12), Article 77(4) and Article 78(6) of Chapter IV apply from this date too.",
  },
  {
    date: [2029, 3, 26],
    title: "First priority categories and secondary use",
    detail:
      "Articles 3 to 15, Article 23(2) to (6) and Articles 25, 26, 27, 47, 48 and 49 apply to the categories in Article 14(1), points (a), (b) and (c). Chapter IV applies.",
  },
  {
    date: [2031, 3, 26],
    title: "Remaining priority categories and EHR systems",
    detail:
      "The same Articles apply to the categories in Article 14(1), points (d), (e) and (f). Chapter III applies to EHR systems referred to in Article 26(2), and Article 51(1), points (b), (f), (g), (m) and (p), applies.",
  },
  {
    date: [2035, 3, 26],
    title: "Article 75(5)",
    detail: "Article 75(5) applies from this date.",
  },
];

const DAY = 24 * 60 * 60 * 1000;

function dayNumber(year: number, month: number, day: number): number {
  return Math.round(Date.UTC(year, month - 1, day) / DAY);
}

/** Whole calendar days from today to the date: 0 on the day, negative once it has passed. */
export function daysUntil(date: Milestone["date"], now: Date): number {
  return dayNumber(...date) - dayNumber(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/** The first date still ahead, counting today itself as ahead. */
export function nextMilestone(now: Date): Milestone | undefined {
  return milestones.find((m) => daysUntil(m.date, now) >= 0);
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function formatDate([year, month, day]: Milestone["date"]): string {
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export function dayCount(days: number): string {
  return days === 1 ? "1 day" : `${days.toLocaleString("en-GB")} days`;
}
