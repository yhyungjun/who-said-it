import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import { SourceFooter } from "@/components/SourceFooter";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: SITE_NAME,
  description: `${SITE_TAGLINE} 브랜드 순위가 아니라 AI의 말투를 맞히는 게임. 데이터 출처: GenRank.com`,
  openGraph: { title: SITE_NAME, description: SITE_TAGLINE, locale: "ko_KR", type: "website" },
};

export const viewport: Viewport = { themeColor: "#1c1917" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-stone-50 text-stone-900">
        {children}
        <SourceFooter />
      </body>
    </html>
  );
}
