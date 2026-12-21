import { SAMPLE_WEEK } from "@/lib/site";

export function SampleBanner({ week }: { week: string }) {
  if (week !== SAMPLE_WEEK) return null;
  return (
    <div className="bg-amber-100 px-4 py-2 text-center text-xs font-medium text-amber-900">
      개발용 샘플 문제입니다. 실제 AI 답변이 아닙니다.
    </div>
  );
}
