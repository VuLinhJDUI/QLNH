# Implementation Plan: Restaurant Chain Order Management System (RCOMS)

## Overview

Triển khai RCOMS theo kiến trúc Next.js 14+ App Router với TypeScript, Tailwind CSS, SQLite + Prisma ORM. Hệ thống gồm 4 phân hệ: POS, KDS, Quản lý Thực đơn & Kho, Báo cáo Chuỗi, phục vụ 8 chi nhánh với đầy đủ luồng nghiệp vụ từ tiếp nhận đơn đến thanh toán.

## Tasks

- [x] 1. Khởi tạo dự án và cấu trúc cơ sở
  - Tạo project Next.js 14+ với App Router, TypeScript, Tailwind CSS
  - Cài đặt Prisma ORM, cấu hình kết nối SQLite (file `prisma/dev.db`)
  - Thiết lập cấu trúc thư mục: `app/`, `components/`, `lib/`, `prisma/`
  - Cấu hình `tsconfig.json`, `eslint`, `prettier`
  - _Requirements: 12.5, 12.6_

  - [x] 1.1 Định nghĩa Prisma schema (10 bảng)
    - Tạo `prisma/schema.prisma` với đầy đủ 10 model: CHI_NHANH, NHAN_VIEN, BAN_AN, KHU_BEP, MON_AN, THUC_DON_CHI_NHANH, DON_HANG, CHI_TIET_DON_HANG, HOA_DON, CHI_TIET_HOA_DON
    - Định nghĩa đúng kiểu dữ liệu, khoá chính, khoá ngoại, và enum (TrangThaiBan, VaiTroNhanVien, TrangThaiDon, LoaiDon, HinhThucThanhToan)
    - Chạy `prisma migrate dev` tạo migration đầu tiên
    - _Requirements: 1.1, 1.2, 2.1_

  - [x] 1.2 Tạo seed script dữ liệu mẫu
    - Viết `prisma/seed.ts` nạp 8 CHI_NHANH, nhân viên mẫu mỗi vai trò, bàn ăn, khu bếp, và danh mục món ăn
    - Cấu hình `package.json` script `prisma:seed`
    - _Requirements: 1.1, 1.2_

  - [x] 1.3 Tạo Prisma Client singleton và helpers
    - Tạo `lib/prisma.ts` export Prisma Client singleton (tránh hot-reload tạo nhiều instance)
    - Tạo `lib/types.ts` định nghĩa các TypeScript type/interface dùng chung
    - _Requirements: 12.5_

- [x] 2. API layer: Quản lý Nhà hàng và Phân quyền
  - [x] 2.1 Implement API routes nhà hàng và nhân viên
    - Tạo `app/api/chi-nhanh/route.ts` (GET danh sách 8 chi nhánh)
    - Tạo `app/api/nhan-vien/route.ts` (GET danh sách nhân viên theo chi nhánh)
    - Implement logic phân quyền theo vai trò (Waiter, Cashier, Kitchen_Staff, Restaurant_Manager, Chain_Manager) thông qua middleware `lib/auth.ts`
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

  - [ ]* 2.2 Viết unit tests cho auth middleware
    - Kiểm thử phân quyền từng vai trò
    - Kiểm thử từ chối truy cập chi nhánh không được phép
    - _Requirements: 1.3, 1.5, 1.6_

- [x] 3. API layer: Quản lý Bàn
  - [x] 3.1 Implement API routes bàn ăn
    - Tạo `app/api/ban-an/route.ts` (GET danh sách bàn theo chi nhánh, POST tạo bàn)
    - Tạo `app/api/ban-an/[maBan]/route.ts` (PUT cập nhật trạng thái, PATCH bảo trì)
    - Implement logic chuyển trạng thái: Available ↔ Occupied ↔ Reserved ↔ Unavailable
    - Enforce constraint: không mở Session mới khi bàn Occupied hoặc Unavailable (Req 2.4, 2.5)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ]* 2.2 Viết unit tests cho bàn trạng thái
    - Kiểm thử các transition hợp lệ và không hợp lệ của trạng thái bàn
    - _Requirements: 2.2, 2.3, 2.4, 2.5_

- [x] 4. API layer: Quản lý Thực đơn
  - [x] 4.1 Implement API routes món ăn
    - Tạo `app/api/mon-an/route.ts` (GET/POST danh mục món)
    - Tạo `app/api/mon-an/[maMon]/route.ts` (PUT cập nhật giá, trạng thái, DELETE/deactivate)
    - Implement lưu giá lịch sử: giá mới chỉ áp dụng cho đơn hàng tạo sau thời điểm cập nhật
    - _Requirements: 3.1, 3.2, 3.5, 3.7_

  - [x] 4.2 Implement API routes thực đơn chi nhánh
    - Tạo `app/api/thuc-don-chi-nhanh/route.ts` (GET/PUT trạng thái TrangThaiConMon theo chi nhánh)
    - Implement logic chain-wide: Chain_Manager bật/tắt món cho tất cả 8 chi nhánh cùng lúc
    - _Requirements: 3.3, 3.6_

  - [ ]* 4.3 Viết unit tests cho logic giá lịch sử và chain-wide menu
    - _Requirements: 3.3, 3.5_

- [x] 5. API layer: Tạo và Quản lý Đơn hàng
  - [x] 5.1 Implement API tạo đơn hàng
    - Tạo `app/api/don-hang/route.ts` (POST tạo đơn, GET danh sách)
    - Validate TrangThaiConMon trước khi thêm món; trả lỗi nếu món Unavailable (Req 4.5)
    - Assign MaDonHang unique, timestamp, trạng thái "Received"
    - _Requirements: 4.1, 4.2, 4.3, 4.5, 4.6_

  - [x] 5.2 Implement logic chi tiết đơn hàng và định tuyến bếp
    - Tạo `app/api/don-hang/[maDonHang]/route.ts` (GET/PUT/DELETE)
    - Tạo `app/api/don-hang/[maDonHang]/items/route.ts` (POST thêm món, PUT sửa số lượng/ghi chú)
    - Tự động tìm MaKhuBep của chi nhánh khớp KhuVucBep của món khi tạo CHI_TIET_DON_HANG
    - Enforce: không sửa Order_Item khi trạng thái "Preparing" hoặc "Ready" (Req 4.4)
    - Tính subtotal = DonGia × SoLuongMon và cập nhật tổng đơn
    - _Requirements: 4.2, 4.3, 4.4, 4.7, 5.4_

  - [ ]* 5.3 Viết unit tests cho định tuyến bếp và tính toán subtotal
    - Kiểm thử phân công KhuBep theo KhuVucBep
    - Kiểm thử tính đúng subtotal và tổng đơn
    - _Requirements: 4.3, 5.1_

- [x] 6. API layer: KDS – Xử lý đơn tại bếp
  - [x] 6.1 Implement API KDS
    - Tạo `app/api/kds/route.ts` (GET đơn hàng theo chi nhánh + khu bếp, sắp xếp theo ThoiGianDatDon tăng dần)
    - Tạo `app/api/kds/[maCTDH]/route.ts` (PUT chuyển trạng thái: Queued → Preparing → Ready)
    - Tính ưu tiên DELIVERY: trừ 3 phút vào ThoiGianDatDon khi sắp xếp để đơn DELIVERY hiển thị sớm hơn
    - Tự động chuyển DON_HANG sang "Ready" khi tất cả CHI_TIET_DON_HANG đạt "Ready"
    - _Requirements: 5.1, 5.2, 5.3, 5.5_

  - [x] 6.2 Implement logic hủy món và cảnh báo hết nguyên liệu
    - Tạo `app/api/kds/[maCTDH]/cancel/route.ts` (POST hủy với reason code bắt buộc)
    - Khi hủy: set TrangThaiConMon=false trong THUC_DON_CHI_NHANH, cảnh báo CHO_LAM/Queued items trên POS
    - Trigger cập nhật tổng đơn sau hủy
    - _Requirements: 5.6, 5.7, 8.5_

  - [ ]* 6.3 Viết unit tests cho transition trạng thái KDS và ưu tiên DELIVERY
    - _Requirements: 5.2, 5.3, 5.5_

- [x] 7. API layer: Thanh toán
  - [x] 7.1 Implement API tạo hóa đơn (tách/gộp)
    - Tạo `app/api/hoa-don/route.ts` (POST tạo HOA_DON + CHI_TIET_HOA_DON)
    - Hỗ trợ tách hóa đơn: một Session tạo nhiều HOA_DON, mỗi cái ánh xạ tập con CHI_TIET_DON_HANG
    - Hỗ trợ gộp hóa đơn: một HOA_DON bao phủ nhiều CHI_TIET_DON_HANG
    - Bàn chỉ trở về TRONG khi tất cả CHI_TIET_DON_HANG của bàn đã được ánh xạ vào HOA_DON
    - _Requirements: 6.1, 6.2, 6.3, 6.5, 6.8_

  - [x] 7.2 Implement logic giảm giá và thuế
    - Tính thuế theo cấu hình từng chi nhánh; ghi ThanhTien = TongTien − GiamGia + Thuế
    - Validate Discount rules theo cấu hình Restaurant_Manager
    - _Requirements: 6.4, 6.6_

  - [x] 7.3 Implement xử lý lỗi thanh toán và phát hành biên lai
    - Trả lỗi giữ Session/Order ở trạng thái unpaid khi thanh toán thất bại
    - Tạo `app/api/hoa-don/[maHoaDon]/receipt/route.ts` (GET trả JSON đầy đủ cho biên lai)
    - _Requirements: 6.5, 6.7_

  - [ ]* 7.4 Viết unit tests cho logic tách/gộp hóa đơn
    - Kiểm thử điều kiện bàn trở về TRONG chỉ khi tất cả items đã thanh toán
    - _Requirements: 6.1, 6.8_

- [ ] 8. Checkpoint – Kiểm tra API layer
  - Đảm bảo tất cả migration đã chạy, seed data hoạt động, các API route trả đúng HTTP status code
  - Chạy `npx prisma studio` kiểm tra dữ liệu mẫu
  - Hỏi người dùng nếu có vướng mắc trước khi sang UI

- [ ] 9. API layer: Đặt bàn, Tồn kho, Thông báo
  - [ ] 9.1 Implement API đặt bàn (Reservation)
    - Tạo `app/api/dat-ban/route.ts` (POST tạo reservation, GET danh sách)
    - Tự động tìm bàn trống đủ chỗ; trả alternative time slots nếu không có (Req 7.3)
    - Tạo `app/api/dat-ban/[maDatBan]/route.ts` (PUT xác nhận/hủy, PATCH chuyển sang Session)
    - Logic No Show: đánh dấu "No Show" và trả bàn về Available sau 30 phút (cron job hoặc scheduled check)
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.7_

  - [ ] 9.2 Implement API tồn kho
    - Tạo `app/api/ton-kho/route.ts` (GET/POST nguyên liệu, PUT nhập kho)
    - Trừ tồn kho tự động khi CHI_TIET_DON_HANG chuyển sang "Preparing"
    - Hoàn trả tồn kho khi Order_Item bị hủy (Req 8.6)
    - Trigger cảnh báo low-stock khi dưới ngưỡng; tự động set Unavailable khi hết (Req 8.3, 8.5)
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

  - [ ] 9.3 Implement notification service
    - Tạo `lib/notifications.ts` với hàm gửi thông báo real-time (Server-Sent Events hoặc polling)
    - Lưu thông báo vào in-memory store / DB, giữ 7 ngày (Req 10.3)
    - Queue thông báo khi mất kết nối, delivery lại khi khôi phục (Req 10.5)
    - Trigger thông báo từ: đổi trạng thái đơn, low-stock, hủy món, reminder đặt bàn 60 phút
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

  - [ ]* 9.4 Viết unit tests cho tồn kho và notification queue
    - Kiểm thử trừ/hoàn trả tồn kho đúng số lượng
    - Kiểm thử notification queue khi offline
    - _Requirements: 8.2, 8.6, 10.5_

- [ ] 10. API layer: Đặt hàng trực tuyến và Báo cáo
  - [ ] 10.1 Implement API đặt hàng trực tuyến
    - Tạo `app/api/online-order/route.ts` (POST nhận đơn Delivery/Pickup)
    - Validate Unavailable items, trả danh sách nếu có (Req 11.6)
    - Assign Order number, timestamp ≤10s, forward sang KDS ≤5s
    - Tính phí giao hàng + thời gian dự kiến theo delivery zone (Req 11.7)
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.6, 11.7_

  - [x] 10.2 Implement API báo cáo doanh thu
    - Tạo `app/api/bao-cao/doanh-thu/route.ts` (GET theo ngày/khoảng ngày/chi nhánh)
    - Tính: tổng doanh thu, số đơn, AOV, breakdown theo danh mục món
    - Báo cáo chuỗi: aggregate 8 chi nhánh
    - Top món theo số lượng và doanh thu
    - Thời gian trung bình phiên phục vụ
    - Trả số tiền VND không có thập phân (Req 9.7)
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.7_

  - [ ] 10.3 Implement export báo cáo PDF/CSV
    - Tạo `app/api/bao-cao/export/route.ts` (GET trả file PDF hoặc CSV)
    - Dùng thư viện `papaparse` cho CSV; `@react-pdf/renderer` hoặc `puppeteer` cho PDF
    - Progress indicator cho báo cáo >90 ngày; hoàn thành trong 30s (Req 9.8)
    - _Requirements: 9.6, 9.8_

  - [ ]* 10.4 Viết unit tests cho tính toán báo cáo
    - Kiểm thử aggregate đúng doanh thu multi-chi nhánh
    - Kiểm thử AOV và session duration
    - _Requirements: 9.1, 9.2, 9.4_

- [ ] 11. UI: Shared Components và Layout
  - [x] 11.1 Tạo layout chính và navigation
    - Tạo `app/layout.tsx` với navigation bar 4 tab: POS, KDS, Thực đơn & Kho, Báo cáo
    - Component `components/ChiNhanhSelector.tsx` – dropdown chọn chi nhánh (dùng chung)
    - Component `components/NhanVienSelector.tsx` – chọn nhân viên trực ca (không cần mật khẩu)
    - _Requirements: 1.3, 1.4_

  - [ ] 11.2 Tạo shared UI components
    - `components/ui/StatusBadge.tsx` – hiển thị trạng thái bàn/đơn với màu sắc
    - `components/ui/Modal.tsx`, `components/ui/Toast.tsx` – modal và thông báo toast
    - `components/ui/LoadingSpinner.tsx`, `components/ui/ErrorBoundary.tsx`
    - _Requirements: 10.1, 12.5_

- [x] 12. UI: Màn hình POS
  - [x] 12.1 Tạo sơ đồ bàn real-time
    - Tạo `app/pos/page.tsx` với grid/floor map hiển thị tất cả bàn của chi nhánh đã chọn
    - Màu sắc theo trạng thái: Available (xanh), Occupied (đỏ), Reserved (vàng), Unavailable (xám)
    - Poll hoặc SSE cập nhật trạng thái bàn real-time
    - _Requirements: 2.6, 2.7_

  - [x] 12.2 Tạo giao diện đặt món tại bàn
    - Tạo `app/pos/[maBan]/page.tsx` – màn hình đặt món cho bàn cụ thể
    - Hiển thị menu theo danh mục, lọc theo danh mục; ẩn/disable món TrangThaiConMon=false
    - Form thêm món: số lượng, Modifier, ghi chú; tính subtotal tức thì
    - Nút "Gửi bếp" submit đơn và forward tới KDS
    - _Requirements: 4.1, 4.2, 4.3, 4.5, 4.6, 4.8, 3.6_

  - [x] 12.3 Tạo giao diện nút giả lập đơn Delivery và split order
    - Nút "Thêm đơn Delivery/Mang về" tạo DON_HANG với LoaiDon=DELIVERY hoặc TAKEAWAY
    - UI tách hóa đơn: cho phép Cashier chọn từng Order_Item phân vào hóa đơn riêng
    - UI gộp hóa đơn: thanh toán toàn bộ bàn trong một hóa đơn
    - _Requirements: 4.7, 6.1_

  - [x] 12.4 Tạo màn hình thanh toán POS
    - Hiển thị consolidated bill: tất cả đơn trong session, Discount, Tax, ThanhTien
    - Chọn hình thức thanh toán (cash/chuyển khoản/thẻ/e-wallet)
    - Hiển thị biên lai (tên nhà hàng, bàn, tóm tắt, thuế, giảm giá, tổng, hình thức)
    - _Requirements: 6.1, 6.2, 6.3, 6.5_

  - [x] 12.5 Tạo UI cảnh báo hết nguyên liệu trên POS
    - Highlight Order_Item ở trạng thái "Queued" bị cảnh báo khi TrangThaiConMon=false
    - Dialog đổi/hủy món cho Waiter
    - _Requirements: 8.5, 5.7_

- [x] 13. UI: Màn hình KDS
  - [x] 13.1 Tạo màn hình KDS
    - Tạo `app/kds/page.tsx` – hiển thị danh sách đơn hàng sorted by ThoiGianDatDon tăng dần
    - Filter theo chi nhánh và từng KhuBep (Bếp nóng, Bếp nướng, Bếp lạnh, Quầy Bar)
    - Card đơn hàng: Mã đơn, bàn, timestamp, danh sách món + Modifier
    - Highlight đơn > 15 phút bằng màu cảnh báo (overdue SLA)
    - _Requirements: 5.1, 5.5_

  - [x] 13.2 Tạo nút cập nhật tiến độ nấu và báo hết nguyên liệu
    - Nút chuyển trạng thái: "Bắt đầu nấu" (Queued→Preparing), "Hoàn thành" (Preparing→Ready)
    - Nút "Báo hết nguyên liệu" mở dialog chọn reason code, gọi cancel API
    - Auto-refresh KDS bằng SSE hoặc polling ≤3s
    - _Requirements: 5.2, 5.3, 5.6, 10.1_

- [ ] 14. UI: Quản lý Thực đơn & Kho
  - [x] 14.1 Tạo màn hình quản lý thực đơn
    - Tạo `app/menu/page.tsx` – danh sách món theo danh mục, bật/tắt TrangThaiConMon theo chi nhánh
    - Form CRUD món: tên, mô tả, danh mục, giá, KhuVucBep, ThoiGianCheBienChuan, Modifier
    - Toggle chain-wide cho Chain_Manager
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.6_

  - [ ] 14.2 Tạo màn hình quản lý tồn kho
    - Tạo `app/inventory/page.tsx` – danh sách nguyên liệu, mức tồn hiện tại, ngưỡng tối thiểu
    - Form nhập kho: tên nguyên liệu, số lượng, nhà cung cấp, timestamp
    - Hiển thị cảnh báo low-stock highlight
    - _Requirements: 8.1, 8.3, 8.4, 8.7_

- [ ] 15. UI: Báo cáo Chuỗi
  - [x] 15.1 Tạo màn hình báo cáo doanh thu
    - Tạo `app/reports/page.tsx` – date range picker, chọn chi nhánh hoặc "Toàn chuỗi"
    - Hiển thị: tổng doanh thu (VND), số đơn, AOV, biểu đồ doanh thu theo ngày
    - Bảng top món bán chạy, thời gian trung bình phiên
    - Progress bar khi generate >90 ngày
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.7, 9.8_

  - [ ] 15.2 Tạo nút export và màn hình tracking đơn online
    - Nút export PDF/CSV gọi API export
    - Tạo `app/tracking/[maDonHang]/page.tsx` – hiển thị trạng thái đơn online cho khách
    - Poll trạng thái ≤10s cập nhật một lần
    - _Requirements: 9.6, 11.5_

- [ ] 16. Offline Mode và Reliability
  - [ ] 16.1 Implement offline mode cơ bản
    - Tạo `lib/offlineQueue.ts` – queue thao tác khi mất kết nối (tạo/update đơn, chuyển trạng thái KDS)
    - Dùng `localStorage` / IndexedDB lưu queue
    - Khi kết nối khôi phục: flush queue, sync với server, log conflict nếu có
    - _Requirements: 12.2, 12.3, 12.4_

  - [ ]* 16.2 Viết integration tests cho offline queue
    - Giả lập mất kết nối, kiểm thử queue và sync
    - _Requirements: 12.3, 12.4_

- [ ] 17. Checkpoint cuối – Kiểm tra toàn bộ hệ thống
  - Chạy toàn bộ test suite, đảm bảo không có lỗi compile TypeScript
  - Kiểm thử thủ công luồng nghiệp vụ chính: đặt món → KDS → thanh toán
  - Kiểm thử split/merge hóa đơn, DELIVERY priority, hết nguyên liệu
  - Hỏi người dùng nếu có vướng mắc

## Notes

- Task đánh dấu `*` là tùy chọn và có thể bỏ qua cho MVP nhanh hơn
- Mỗi task tham chiếu requirements cụ thể để truy vết
- Checkpoint đảm bảo kiểm tra incremental sau mỗi layer lớn
- Không có property-based test riêng vì design không có phần "Correctness Properties" — sử dụng unit tests và integration tests
- Đơn vị tiền tệ luôn là VND, không có thập phân (Req 9.7)

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3"] },
    { "id": 2, "tasks": ["2.1", "3.1"] },
    { "id": 3, "tasks": ["2.2", "3.2", "4.1", "4.2"] },
    { "id": 4, "tasks": ["4.3", "5.1", "11.1", "11.2"] },
    { "id": 5, "tasks": ["5.2", "5.3", "9.1"] },
    { "id": 6, "tasks": ["6.1", "6.2", "9.2", "9.3"] },
    { "id": 7, "tasks": ["6.3", "7.1", "9.4", "10.1"] },
    { "id": 8, "tasks": ["7.2", "7.3", "10.2"] },
    { "id": 9, "tasks": ["7.4", "10.3", "12.1"] },
    { "id": 10, "tasks": ["10.4", "12.2", "13.1"] },
    { "id": 11, "tasks": ["12.3", "12.4", "13.2", "14.1"] },
    { "id": 12, "tasks": ["12.5", "14.2", "15.1"] },
    { "id": 13, "tasks": ["15.2", "16.1"] },
    { "id": 14, "tasks": ["16.2"] }
  ]
}
```
