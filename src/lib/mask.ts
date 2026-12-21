const MASK = "■■";
const LINK = "[링크]";

// AI and service names that would give the answer away (Korean and Latin forms).
const NAME_PATTERNS: RegExp[] = [
  /chat\s*gpt/gi,
  /\bgpt[-\s]?\d*(\.\d+)?[a-z]*\b/gi,
  /open\s*ai/gi,
  /챗\s*지\s*피\s*티/g,
  /오픈\s*AI/gi,
  /\bclaude\b/gi,
  /클로드/g,
  /anthropic/gi,
  /앤트로픽/g,
  /gemini/gi,
  /제미(나이|니)/g,
  /\bbard\b/gi,
  /google/gi,
  /구글/g,
  /naver/gi,
  /네이버/g,
  /clova/gi,
  /클로바/g,
  /hyper\s*clova\s*x?/gi,
  /하이퍼\s*클로바/g,
  /큐:/g,
];

const SELF_INTRO = /(저는|나는|제가)\s*[^.!?\n]{0,40}(AI|인공지능|언어\s*모델|어시스턴트|챗봇)[^.!?\n]*[.!?]?/g;

export function maskText(text: string): string {
  let out = text
    // markdown links: keep the label, drop the target
    .replace(/\[([^\]]+)\]\((?:https?:\/\/|www\.)[^)]*\)/g, "$1")
    .replace(/(?:https?:\/\/|www\.)\S+/gi, LINK)
    .replace(/\b[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|net|org|co\.kr|kr|io|ai)\b(\/\S*)?/gi, LINK)
    // citation anchor tokens left by search-based answers, e.g. "_9q4ma5__IavU5NoPvavRsQc_34"
    .replace(/\s?_[A-Za-z0-9_-]{12,}_\d+(?=\s|$|[.,)])/g, "")
    .replace(SELF_INTRO, "");
  for (const pattern of NAME_PATTERNS) out = out.replace(pattern, MASK);
  return out.replace(/(■■\s*){2,}/g, `${MASK} `).replace(/[ \t]{2,}/g, " ").trim();
}

export function hasLeak(text: string): boolean {
  return NAME_PATTERNS.some((p) => {
    p.lastIndex = 0;
    const hit = p.test(text);
    p.lastIndex = 0;
    return hit;
  });
}

export function toPlain(text: string): string {
  return text
    .replace(/\s?\[\d+\]/g, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/^\s*([-*+•]|\d+[.)])\s+/gm, "")
    .replace(/\*\*|__|\*|`/g, "")
    .replace(/^\s*\|?[-:\s|]+\|?\s*$/gm, "")
    .replace(/\|/g, " ")
    .replace(/\s*\n+\s*/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// a period after a digit is a list marker ("2."), not a sentence end
const SENTENCE_END = /(다\.|요\.|[^\d\s][.!?])(?=\s|$)/g;

export function cutExcerpt(text: string, min = 300, max = 500): string {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  let cut = -1;
  for (const m of clean.matchAll(SENTENCE_END)) {
    const end = (m.index ?? 0) + m[0].length;
    if (end > max) break;
    if (end >= min) cut = end;
  }
  if (cut > 0) return clean.slice(0, cut);
  // no sentence end in range (tables, long lists): cut at the last line break so rows stay whole
  const lineBreak = clean.lastIndexOf("\n", max);
  if (lineBreak >= min) return `${clean.slice(0, lineBreak).trimEnd()}\n…`;
  return `${clean.slice(0, max).trimEnd()}…`;
}
