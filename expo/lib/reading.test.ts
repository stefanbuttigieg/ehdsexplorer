import { describe, expect, test } from "bun:test";

import { emptyLibrary, markRead, openArticle, parseLibrary, progress, toggleSaved } from "./reading";

describe("reading progress", () => {
  test("an article counts as read once, however often it is finished", () => {
    const library = markRead(markRead(emptyLibrary, 3), 3);
    expect(library.read).toEqual([3]);
    expect(progress(library, [1, 2, 3])).toEqual({ done: 1, total: 3 });
  });

  test("progress counts only the articles asked about", () => {
    const library = markRead(markRead(emptyLibrary, 3), 50);
    expect(progress(library, [1, 2, 3])).toEqual({ done: 1, total: 3 });
  });
});

describe("saved articles", () => {
  test("saving puts the newest first and saving again removes it", () => {
    const saved = toggleSaved(toggleSaved(emptyLibrary, 3), 33);
    expect(saved.saved).toEqual([33, 3]);
    expect(toggleSaved(saved, 3).saved).toEqual([33]);
  });
});

describe("what the phone kept", () => {
  test("opening an article is remembered as the place to continue", () => {
    expect(openArticle(emptyLibrary, 33).last).toBe(33);
  });

  test("a stored library comes back as it was saved", () => {
    const library = { read: [1, 2], saved: [33], last: 2, textSize: "large" as const };
    expect(parseLibrary(JSON.stringify(library))).toEqual(library);
  });

  test("nothing stored or damaged data starts a fresh library", () => {
    expect(parseLibrary(null)).toEqual(emptyLibrary);
    expect(parseLibrary("{not json")).toEqual(emptyLibrary);
    expect(parseLibrary(JSON.stringify({ read: "x", saved: [1, 1, -2], last: "3", textSize: "huge" }))).toEqual({
      read: [],
      saved: [1],
      last: null,
      textSize: "medium",
    });
  });
});
