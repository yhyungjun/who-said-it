import { MatchStart } from "@/components/MatchStart";
import { StartButtons } from "@/components/StartButtons";
import { SampleBanner } from "@/components/SampleBanner";
import { LATEST_WEEK, QUIZ_NAME, SITE_NAME, getPool } from "@/lib/site";

export default function Home() {
  const pool = getPool(LATEST_WEEK);
  const names = pool?.models.map((m) => m.name) ?? [];
  return (
    <>
      <SampleBanner week={LATEST_WEEK} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-8 px-5 py-10">
        <header className="flex flex-col gap-3">
          <p className="text-sm font-semibold text-stone-500">AI 6곳의 실제 답변으로 노는 게임</p>
          <h1 className="text-4xl font-black tracking-tight">{SITE_NAME}</h1>
          <p className="text-base leading-relaxed text-stone-700">
            사람들이 AI에게 물은 질문에 AI 6곳이 실제로 한 대답을, 이름을 가리고 보여 드려요. 마음에 드는 답만 고르면 돼요.
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {names.map((n) => (
              <li key={n} className="rounded-full bg-stone-200 px-2.5 py-1 text-xs font-medium text-stone-700">
                {n}
              </li>
            ))}
          </ul>
        </header>
        <MatchStart week={LATEST_WEEK} />
        <section id="quiz" className="flex flex-col gap-3">
          <div>
            <h2 className="text-lg font-black">{QUIZ_NAME} 말투 맞히기 퀴즈</h2>
            <p className="text-sm text-stone-500">답을 읽고 어느 AI가 한 말인지 맞혀요. 난이도를 고르면 10문제가 바로 시작돼요.</p>
          </div>
          <StartButtons week={LATEST_WEEK} />
        </section>
        <p className="text-xs leading-relaxed text-stone-500">
          {LATEST_WEEK} 주에 측정된 답변이에요. 답에서 AI 이름은 ■■로, 링크는 [링크]로 가렸어요.
        </p>
      </main>
    </>
  );
}
