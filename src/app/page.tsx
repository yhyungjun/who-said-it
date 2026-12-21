import { StartButtons } from "@/components/StartButtons";
import { SampleBanner } from "@/components/SampleBanner";
import { LATEST_WEEK, SITE_NAME, getPool } from "@/lib/site";

export default function Home() {
  const pool = getPool(LATEST_WEEK);
  const names = pool?.models.map((m) => m.name) ?? [];
  return (
    <>
      <SampleBanner week={LATEST_WEEK} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-8 px-5 py-10">
        <header className="flex flex-col gap-3">
          <p className="text-sm font-semibold text-stone-500">AI 말투 감별 게임</p>
          <h1 className="text-4xl font-black tracking-tight">{SITE_NAME}</h1>
          <p className="text-base leading-relaxed text-stone-700">
            같은 질문에 AI 6곳이 실제로 한 대답을 보여 드려요.
            <br />
            브랜드 순위가 아니라, <strong>어느 AI가 한 말인지</strong> 맞히는 게임이에요.
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {names.map((n) => (
              <li key={n} className="rounded-full bg-stone-200 px-2.5 py-1 text-xs font-medium text-stone-700">
                {n}
              </li>
            ))}
          </ul>
        </header>
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-stone-500">난이도를 고르면 바로 10문제가 시작돼요</h2>
          <StartButtons week={LATEST_WEEK} />
        </section>
        <p className="text-xs leading-relaxed text-stone-500">
          {LATEST_WEEK} 주에 측정된 답변이에요. 답에서 AI 이름은 ■■로, 링크는 [링크]로 가렸어요.
        </p>
      </main>
    </>
  );
}
