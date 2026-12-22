import Link from "next/link";

// Full-page message for a missing page, an expired week or a broken link.
export function Notice({ title, body, action = "이번 주 문제로 하기", href = "/" }: { title: string; body: string; action?: string; href?: string }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-5 py-16 text-center">
      <h1 className="text-2xl font-black">{title}</h1>
      <p className="text-sm leading-relaxed text-stone-600">{body}</p>
      <Link href={href} className="rounded-xl bg-stone-900 px-6 py-3 text-base font-bold text-white">
        {action}
      </Link>
    </main>
  );
}
