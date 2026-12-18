import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "RCOMS — Quản lý chuỗi nhà hàng Phú Quý",
  description: "Hệ thống quản lý đơn hàng 8 chi nhánh",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  )
}
