// Fake raw data for UI work before the API key exists. Week 2000-01-02 marks it as a sample.
// Never ship: build-pool on real data, then delete src/data/weeks/2000-01-02.json.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const WEEK = "2000-01-02";
const models = [
  { model_id: "sample-chat", name: "ChatGPT" },
  { model_id: "sample-claude", name: "Claude" },
  { model_id: "sample-gemini", name: "Gemini" },
  { model_id: "sample-nbrief", name: "네이버 AI 브리핑" },
  { model_id: "sample-ntab", name: "네이버 AI탭" },
  { model_id: "sample-gaio", name: "구글 AI 개요" },
];
const topics: [string, string, string[]][] = [
  ["영상 스트리밍 앱", "영상 스트리밍 앱 추천해 줘", ["넷플릭스", "TVING", "쿠팡플레이"]],
  ["외식 프랜차이즈", "가성비 좋은 프랜차이즈 맛집 알려줘", ["맘스터치", "샐러디", "버거킹"]],
  ["커피 전문점", "커피 맛있는 프랜차이즈 카페 어디야", ["스타벅스", "투썸플레이스", "메가커피"]],
  ["치킨", "치킨 브랜드 순위 알려줘", ["BBQ", "교촌치킨", "bhc"]],
  ["은행", "수수료 싼 은행 추천", ["카카오뱅크", "토스뱅크", "KB국민은행"]],
  ["보드게임", "친구들이랑 할 보드게임 추천", ["할리갈리", "스팟 잇!", "다빈치 코드"]],
  ["관광 명소", "서울 가볼 만한 곳", ["N서울타워", "국립중앙박물관", "서울숲"]],
  ["웹사이트 빌더", "홈페이지 쉽게 만드는 서비스", ["Wix", "아임웹", "Framer"]],
  ["라이브 스트리밍", "방송 보기 좋은 스트리밍 플랫폼", ["치지직", "SOOP", "YouTube Live"]],
  ["산", "등산 초보 추천 산", ["아차산", "설악산", "덕유산"]],
  ["이커머스 플랫폼", "온라인 쇼핑몰 창업 플랫폼 추천", ["스마트스토어", "Cafe24", "Shopify"]],
  ["인형·피규어", "선물용 인형 브랜드", ["젤리캣", "산리오", "팝마트"]],
];

const styles: Record<string, (q: string, b: string[]) => string> = {
  "sample-chat": (q, b) =>
    `좋은 질문이에요! "${q}"에 대해 정리해 드릴게요.\n\n## 추천 목록\n1. **${b[0]}** – 가장 많이 언급되는 선택지로, 전반적인 만족도가 높습니다.\n2. **${b[1]}** – 특정 상황에서 강점이 뚜렷합니다.\n3. **${b[2]}** – 가격 대비 만족도가 괜찮은 편이에요.\n\n💡 **팁:** 본인의 사용 패턴을 먼저 생각해 보면 선택이 쉬워집니다. 원하시면 조건별로 더 좁혀서 추천해 드릴까요?`,
  "sample-claude": (q, b) =>
    `상황에 따라 답이 달라질 수 있어서, 몇 가지 기준으로 나눠 말씀드릴게요.\n\n무난하게 고르신다면 ${b[0]}이(가) 가장 안정적인 선택입니다. 다만 ${b[1]}은(는) 특정 용도에서 더 나을 수 있고, 비용을 중시한다면 ${b[2]}도 충분히 고려할 만해요.\n\n한 가지 덧붙이면, 이런 순위는 시기와 지역에 따라 바뀌니 최근 후기를 한 번 더 확인해 보시길 권합니다. 어떤 점을 가장 중요하게 보시는지 알려 주시면 더 구체적으로 도와드릴게요.`,
  "sample-gemini": (q, b) =>
    `${q}에 대한 답변입니다.\n\n**주요 추천**\n* **${b[0]}:** 인지도와 선호도가 모두 높습니다.\n* **${b[1]}:** 최근 이용자가 빠르게 늘고 있습니다.\n* **${b[2]}:** 합리적인 선택지로 꼽힙니다.\n\n| 이름 | 특징 |\n|---|---|\n| ${b[0]} | 대중성 |\n| ${b[1]} | 성장세 |\n\n**결론적으로**, 대부분의 사용자에게는 ${b[0]}이(가) 좋은 출발점이 될 것입니다. 더 궁금한 점이 있으면 알려주세요.`,
  "sample-nbrief": (_q, b) =>
    `${b[0]}, ${b[1]}, ${b[2]} 등이 많이 추천됩니다. ${b[0]}은(는) 블로그 후기에서 꾸준히 좋은 평가를 받고 있으며, ${b[1]}은(는) 최근 이용자 리뷰가 늘어나는 추세입니다. ${b[2]}은(는) 가격 부담이 적다는 의견이 많습니다. 이용 목적과 예산을 고려해 선택하시는 것이 좋으며, 실제 이용자 후기를 함께 참고하시면 도움이 됩니다. 관련 정보는 아래 출처에서 더 자세히 확인할 수 있습니다.`,
  "sample-ntab": (_q, b) =>
    `요약하면 ${b[0]}이(가) 가장 많이 언급돼요.\n\n- ${b[0]}: 후기 수가 가장 많고 평가가 좋아요\n- ${b[1]}: 요즘 찾는 사람이 많아요\n- ${b[2]}: 부담 없이 고르기 좋아요\n\n카페와 블로그 글을 보면 처음이라면 ${b[0]}부터 시작하는 경우가 많아요. 비교해 보고 싶은 항목이 있다면 이어서 물어보세요. 조건에 맞춰 다시 정리해 드릴게요. 가까운 곳의 최근 후기도 함께 보면 좋아요.`,
  "sample-gaio": (_q, b) =>
    `${b[0]}, ${b[1]}, ${b[2]}이(가) 대표적인 선택지입니다. ${b[0]}은(는) 폭넓은 이용층과 높은 인지도를 갖추고 있으며, ${b[1]}은(는) 차별화된 특징으로 주목받고 있습니다. ${b[2]} 역시 합리적인 대안으로 자주 언급됩니다. 선택 시에는 비용, 접근성, 이용 목적 등을 비교하는 것이 일반적입니다. 각 항목의 최신 정보와 이용 조건은 공식 사이트에서 확인할 수 있으며, 지역에 따라 차이가 있을 수 있습니다.`,
};

const dir = path.join("data/raw", WEEK, "results");
mkdirSync(dir, { recursive: true });
topics.forEach(([category, text, brands], i) => {
  const slug = `sample-${i}`;
  const responses = models.map((m, j) => {
    const order = [...brands.slice(j % 3), ...brands.slice(0, j % 3)];
    return {
      model_id: m.model_id,
      status: "ok",
      response_text: styles[m.model_id](text, order),
      entities: order.map((name, k) => ({ name, rank: k + 1 })),
      citations: Array.from({ length: (i + j) % 5 }, (_, k) => ({ url: `https://example.com/${k}`, domain: "example.com" })),
    };
  });
  const file = { category, question: { slug, text, categories: [category] }, week_start: WEEK, models: models.map((m) => ({ ...m, weight: 1 })), responses };
  writeFileSync(path.join(dir, `${slug}.json`), JSON.stringify(file));
});
console.log(`sample raw: ${topics.length} questions in ${dir}`);
