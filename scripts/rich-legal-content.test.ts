import { describe, expect, it } from "bun:test";
import { hasRichLegalContent } from "../src/lib/rich-legal-content";

describe("hasRichLegalContent", () => {
  it("keeps plain legal text plain, even with prices like $5", () => {
    expect(hasRichLegalContent("1. Member States shall ensure that costs of $5 apply.")).toBe(false);
  });
  it("detects display equations", () => {
    expect(hasRichLegalContent("$$\\text{Total} = \\sum_{i=1}^{D} W_i$$")).toBe(true);
  });
  it("detects inline equations", () => {
    expect(hasRichLegalContent("where $W_{ij}$ is the weight")).toBe(true);
  });
  it("detects images", () => {
    expect(hasRichLegalContent("![Label](https://x/y.png)")).toBe(true);
  });
  it("detects tables", () => {
    expect(hasRichLegalContent("| a | b |\n| --- | --- |\n| 1 | 2 |")).toBe(true);
  });
});
