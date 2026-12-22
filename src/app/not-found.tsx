import type { Metadata } from "next";
import { Notice } from "@/components/Notice";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: `페이지를 찾지 못했어요 · ${SITE_NAME}` };

export default function NotFound() {
  return <Notice title="페이지를 찾지 못했어요" body="주소가 바뀌었거나, 지난주 질문이라 내려갔을 수 있어요." action="이번 주 질문 보기" href="/q" />;
}
