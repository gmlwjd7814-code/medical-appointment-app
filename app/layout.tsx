import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "진료 예약 도우미",
  description: "AI 기반 진료 예약 관리 시스템",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="bg-gradient-to-br from-blue-50 via-indigo-50 to-white min-h-screen">
        {children}
      </body>
    </html>
  );
}
