import { describe, expect, test } from "bun:test";

import { articles, chapterGroups, chapters, roman, searchArticles, sentenceCase } from "./regulation";

describe("the Regulation on the phone", () => {
  test("holds all 105 articles in 9 chapters", () => {
    expect(articles).toHaveLength(105);
    expect(chapters).toHaveLength(9);
    expect(articles.every((a) => a.text.length > 0 && a.title.length > 0)).toBe(true);
  });

  test("a chapter lists every one of its articles once, in order", () => {
    for (const chapter of chapters) {
      const listed = chapterGroups(chapter.n).flatMap((g) => g.data.map((a) => a.n));
      const expected = articles.filter((a) => a.chapter === chapter.n).map((a) => a.n);
      expect(listed).toEqual(expected);
    }
  });

  test("chapter headings keep their acronyms and numerals", () => {
    expect(sentenceCase("EHR SYSTEMS AND WELLNESS APPLICATIONS")).toBe("EHR systems and wellness applications");
    expect(sentenceCase("EUROPEAN GOVERNANCE AND COORDINATION")).toBe("European governance and coordination");
    expect([1, 4, 9].map(roman)).toEqual(["I", "IV", "IX"]);
  });
});

describe("search", () => {
  test("an article number finds that article alone", () => {
    for (const query of ["33", "art. 33", "Article 33", " article 33 "]) {
      expect(searchArticles(query).map((h) => h.article.n)).toEqual([33]);
    }
    expect(searchArticles("999")).toEqual([]);
  });

  test("title matches come before matches in the wording", () => {
    const hits = searchArticles("definitions");
    expect(hits[0]?.article.n).toBe(2);
    expect(hits[0]?.snippet).toBeUndefined();
    expect(hits.slice(1).every((h) => h.snippet?.toLowerCase().includes("definitions"))).toBe(true);
  });

  test("an empty search finds nothing", () => {
    expect(searchArticles("   ")).toEqual([]);
  });
});
