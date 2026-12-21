import { describe, expect, test } from "vitest";
import { cutExcerpt, hasLeak, maskText, toPlain } from "@/lib/mask";

describe("maskText", () => {
  test("hides AI and service names in Korean and Latin forms", () => {
    const input = "ChatGPT와 Gemini, 클로드, 네이버 클로바, Google 검색 결과를 보면 GPT-4o도 추천합니다.";
    const out = maskText(input);
    expect(hasLeak(out)).toBe(false);
    expect(out).toContain("■■");
  });

  test("replaces urls and keeps markdown link labels", () => {
    const out = maskText("자세한 건 [공식 사이트](https://www.netflix.com/kr) 또는 https://blog.naver.com/x 참고");
    expect(out).toContain("공식 사이트");
    expect(out).not.toMatch(/https?:/);
    expect(out).toContain("[링크]");
  });

  test("drops self introduction sentences", () => {
    const out = maskText("저는 AI 언어 모델이라 직접 먹어보진 못했어요. 맘스터치가 인기입니다.");
    expect(out).toBe("맘스터치가 인기입니다.");
  });

  test("keeps brand names that are not AI services", () => {
    expect(maskText("넷플릭스, TVING, 쿠팡플레이")).toBe("넷플릭스, TVING, 쿠팡플레이");
  });
});

describe("search answer artifacts", () => {
  test("removes citation anchor tokens", () => {
    expect(maskText("디오리엔탈스파 _9q4ma5__IavU5NoPvavRsQc_34 는 프라이빗 스파입니다.")).toBe("디오리엔탈스파 는 프라이빗 스파입니다.");
  });

  test("plain text drops [n] citation marks", () => {
    expect(toPlain("스파 비교[1] [8] 입니다")).toBe("스파 비교 입니다");
  });
});

describe("toPlain", () => {
  test("removes headings, bullets, bold and table pipes", () => {
    const md = "## 추천\n1. **넷플릭스** - 콘텐츠 많음\n- *TVING*\n| a | b |\n|---|---|";
    expect(toPlain(md)).toBe("추천 넷플릭스 - 콘텐츠 많음 TVING a b");
  });
});

describe("cutExcerpt", () => {
  test("returns short text as is", () => {
    expect(cutExcerpt("짧은 답입니다.")).toBe("짧은 답입니다.");
  });

  test("cuts at the last sentence end inside the range", () => {
    const sentence = "가".repeat(99) + "다. ";
    const text = sentence.repeat(8);
    const out = cutExcerpt(text, 300, 500);
    expect(out.length).toBeGreaterThanOrEqual(300);
    expect(out.length).toBeLessThanOrEqual(500);
    expect(out.endsWith("다.")).toBe(true);
  });

  test("does not end on a numbered list marker", () => {
    const text = "가".repeat(320) + "다.\n\n### 2. " + "나".repeat(300);
    expect(cutExcerpt(text, 300, 500).endsWith("다.")).toBe(true);
  });

  test("hard cuts with ellipsis when no sentence end fits", () => {
    const out = cutExcerpt("가".repeat(800));
    expect(out.endsWith("…")).toBe(true);
    expect(out.length).toBe(501);
  });
});
