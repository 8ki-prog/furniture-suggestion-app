import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const notoSans = Noto_Sans_JP({
  subsets: ["latin"],
  variable: "--font-noto-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ルームアドバイザー | 写真で家具・配置を提案",
  description: "部屋の写真を撮るだけで、おすすめの家具や配置をアドバイス",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={`${notoSans.variable} font-sans antialiased min-h-screen`}>
        {children}
      </body>
    </html>
  );
}
