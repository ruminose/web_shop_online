import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GreenAura | ร้านค้าสินค้าธรรมชาติ & ออร์แกนิค",
  description: "สินค้าออร์แกนิค ชาสมุนไพร สกินแคร์ธรรมชาติ และต้นไม้ฟอกอากาศเพื่อสุขภาพที่ดี",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className="h-full" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-[#fbfdfc] text-[#182820] antialiased">
        {children}
      </body>
    </html>
  );
}
