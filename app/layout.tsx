import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = "https://github.com/khkim6040/kr-breach-archive";

export const metadata: Metadata = {
  metadataBase: new URL("https://kr-breach-archive.gwanho.com"),
  title: "한국 기업 보안 유출사고 아카이브 | KR Breach Archive",
  description:
    "한국 기업의 보안 침해·개인정보 유출 사고를 발생일, 유출 항목, 규모, 대응까지 한 파일씩 기록하는 오픈 아카이브.",
  keywords: [
    "개인정보 유출",
    "해킹",
    "보안 사고",
    "한국 기업",
    "침해사고",
    "KR Breach Archive",
  ],
  openGraph: {
    title: "한국 기업 보안 유출사고 아카이브",
    description:
      "한국 기업의 보안 침해·개인정보 유출 사고를 발생일, 유출 항목, 규모, 대응까지 기록하는 오픈 아카이브.",
    type: "website",
    locale: "ko_KR",
    siteName: "KR Breach Archive",
  },
  alternates: {
    canonical: "/",
  },
  authors: [{ name: "khkim6040", url: "https://github.com/khkim6040" }],
  other: {
    "github:repo": siteUrl,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0c0f" },
  ],
};

const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem("krba-theme");
    var dark = stored ? stored === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", dark);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
