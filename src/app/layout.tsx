import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import { SourceFooter } from "@/components/SourceFooter";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: `${SITE_TAGLINE} 나랑 맞는 AI 찾기와 말투 맞히기 퀴즈. 데이터 출처: GenRank.com`,
  openGraph: { title: SITE_NAME, description: SITE_TAGLINE, locale: "ko_KR", type: "website", images: ["/api/og-page"] },
  twitter: { card: "summary_large_image" },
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
