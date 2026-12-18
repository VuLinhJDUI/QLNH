# Design Document - Hệ thống Quản lý Đơn hàng Chuỗi Nhà hàng (RCOMS)

## Overview

RCOMS (Restaurant Chain Order Management System) là nền tảng vận hành tập trung cho chuỗi 8 nhà hàng. Hệ thống xử lý toàn bộ vòng đời đơn hàng — từ tiếp nhận tại bàn hoặc qua kênh trực tuyến (Delivery/Takeaway), qua bếp, đến thanh toán — đồng thời cung cấp quản lý thực đơn, kiểm soát tồn kho theo ca, và báo cáo doanh thu tập trung cho ban quản lý chuỗi.

**Tech stack:** Next.js 14+ (App Router, TypeScript), Tailwind CSS, SQLite + Prisma ORM.

**Bốn phân hệ chính:**
1. **POS** — Phục vụ & Thu ngân: đặt món tại bàn, mang về, đơn App giao hàng; tách/gộp hóa đơn; thanh toán.
2. **KDS** — Màn hình bếp: nhận món theo khu bếp, sắp xếp ưu tiên, cập nhật tiến độ, báo hết nguyên liệu.
3. **Quản lý Thực đơn & Kho ca** — Bật/tắt trạng thái còn món theo chi nhánh; quản lý danh mục món toàn chuỗi.
4. **Báo cáo Chuỗi** — Thống kê doanh thu, hiệu suất bếp, truy vết lịch sử order theo nhân viên trên 8 chi nhánh.

---

## Architecture

RCOMS sử dụng kiến trúc monolith đơn giản trên nền Next.js 14 App Router, triển khai dưới dạng một ứng dụng web duy nhất chạy trên mỗi thiết bị chi nhánh (hoặc server trung tâm) với SQLite làm cơ sở dữ liệu nhúng.

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser / Client                         │
│  ┌──────────┐  ┌──────────┐  ┌────────────────┐  ┌──────────┐  │
│  │  POS UI  │  │  KDS UI  │  │  Menu Mgmt UI  │  │Report UI │  │
│  └────┬─────┘  └────┬─────┘  └───────┬────────┘  └────┬─────┘  │
└───────┼─────────────┼────────────────┼────────────────┼─────────┘
        │  Next.js App Router (RSC + Route Handlers)    │
┌───────┼─────────────┼────────────────┼────────────────┼─────────┐
│       ▼             ▼                ▼                ▼         │
│  /api/orders   /api/kds        /api/menu         /api/reports   │
│  /api/tables   /api/kitchen    /api/inventory    /api/branches  │
│  /api/payments /api/items      /api/staff                       │
│                                                                  │
│              Business Logic Layer (TypeScript)                   │
│   OrderService  KitchenRouter  InventoryService  ReportService  │
│                                                                  │
│                     Prisma ORM                                   │
│                         │                                        │
│                      SQLite DB                                   │
└──────────────────────────────────────────────────────────────────┘
```

**Luồng dữ liệu chính:**
1. POS UI gọi Route Handler `/api/orders` → `OrderService` tạo `DON_HANG` + `CHI_TIET_DON_HANG`.
2. `KitchenRouter` đọc `KhuVucBep` của từng món, ghi `MaKhuBep` vào `CHI_TIET_DON_HANG`, đẩy real-time lên KDS qua Server-Sent Events (SSE).
3. KDS UI gọi `/api/kds/items/:id/status` → cập nhật trạng thái, kích hoạt SSE thông báo ngược về POS.
4. Thanh toán qua `/api/payments` → tạo `HOA_DON` + `CHI_TIET_HOA_DON` → đổi trạng thái bàn về `TRONG`.

---

## Components and Interfaces

### POS Subsystem

**UI Components:**
- `BranchSelector` — chọn chi nhánh làm việc.
- `StaffSelector` — chọn nhân viên trực ca (không dùng mật khẩu).
- `FloorMap` — sơ đồ bàn hiển thị trạng thái real-time (`TRONG`, `DANG_PHUC_VU`, `DA_GOP`).
- `OrderBuilder` — thêm/sửa/xóa món, hiển thị Modifier, tính tổng tiền tạm thời.
- `BillSplitModal` — tách hóa đơn theo món hoặc chia đều; gộp hóa đơn nhiều bàn.
- `PaymentPanel` — chọn hình thức thanh toán, áp giảm giá, in/xuất hóa đơn.

**API Routes:**
| Method | Route | Mô tả |
|--------|-------|--------|
| GET | `/api/branches` | Danh sách 8 chi nhánh |
| GET | `/api/branches/:id/tables` | Sơ đồ bàn của chi nhánh |
| POST | `/api/orders` | Tạo đơn hàng mới |
| PATCH | `/api/orders/:id/items` | Thêm/sửa/xóa Order_Item (khi chưa `DANG_NAU`) |
| POST | `/api/payments` | Xử lý thanh toán, tạo HOA_DON |
| POST | `/api/payments/split` | Tách/gộp hóa đơn |

### KDS Subsystem

**UI Components:**
- `KitchenFilter` — lọc theo chi nhánh và khu bếp (Bếp nóng, Bếp nướng, Bếp lạnh, Quầy Bar).
- `OrderTicket` — hiển thị một đơn hàng với danh sách món, timestamp, cờ SLA quá hạn.
- `ItemStatusButton` — nút chuyển trạng thái `CHO_LAM` → `DANG_NAU` → `HOAN_THANH`.
- `OutOfStockButton` — báo hết nguyên liệu, kèm chọn món bị ảnh hưởng.

**API Routes:**
| Method | Route | Mô tả |
|--------|-------|--------|
| GET | `/api/kds/:branchId/:kitchenZone` | Danh sách Order_Item theo khu bếp, sắp xếp ưu tiên |
| PATCH | `/api/kds/items/:itemId/status` | Cập nhật trạng thái chế biến |
| POST | `/api/kds/items/:itemId/out-of-stock` | Báo hết nguyên liệu, cập nhật THUC_DON_CHI_NHANH |

### Menu Management Subsystem

**UI Components:**
- `MenuItemToggle` — bật/tắt trạng thái còn món theo từng chi nhánh.
- `MenuItemForm` — thêm/sửa tên, giá, danh mục, khu bếp, SLA của món.
- `CategoryManager` — quản lý danh mục món toàn chuỗi.

**API Routes:**
| Method | Route | Mô tả |
|--------|-------|--------|
| GET | `/api/menu` | Danh sách tất cả món |
| POST | `/api/menu` | Tạo món mới |
| PATCH | `/api/menu/:id` | Sửa thông tin món |
| PATCH | `/api/menu/:id/availability` | Bật/tắt trạng thái còn món tại chi nhánh |

### Reports Subsystem

**UI Components:**
- `RevenueChart` — biểu đồ doanh thu theo ngày/tuần/tháng, so sánh 8 chi nhánh.
- `KitchenPerformanceTable` — thống kê số món hoàn thành, số món quá SLA theo khu bếp.
- `OrderHistoryTable` — truy vết lịch sử order theo nhân viên, bàn, thời gian.
- `ExportButton` — xuất báo cáo PDF/CSV.

**API Routes:**
| Method | Route | Mô tả |
|--------|-------|--------|
| GET | `/api/reports/revenue` | Doanh thu theo chi nhánh và khoảng thời gian |
| GET | `/api/reports/kitchen` | Hiệu suất bếp theo khu |
| GET | `/api/reports/orders` | Lịch sử order có filter nhân viên/bàn |
| GET | `/api/reports/export` | Xuất PDF hoặc CSV |

---

## Data Models

Hệ thống sử dụng 10 bảng quan hệ, được quản lý bởi Prisma ORM trên SQLite. Dữ liệu mẫu cho 8 chi nhánh được nạp qua script `prisma/seed.ts`.

### ERD (10 bảng)

```
CHI_NHANH ──< NHAN_VIEN
CHI_NHANH ──< BAN_AN
CHI_NHANH ──< KHU_BEP
CHI_NHANH ──< THUC_DON_CHI_NHANH >── MON_AN
CHI_NHANH ──< DON_HANG >── BAN_AN (nullable)
                        >── NHAN_VIEN (nullable)
DON_HANG ──< CHI_TIET_DON_HANG >── MON_AN
                                >── KHU_BEP
                                >── NHAN_VIEN (nullable)
CHI_NHANH ──< HOA_DON >── NHAN_VIEN
HOA_DON ──< CHI_TIET_HOA_DON >── CHI_TIET_DON_HANG
```

### Định nghĩa bảng

| Bảng | Các cột chính |
|------|--------------|
| `CHI_NHANH` | MaChiNhanh PK, TenChiNhanh, DiaChi |
| `NHAN_VIEN` | MaNhanVien PK, MaChiNhanh FK nullable, HoTen, VaiTro |
| `BAN_AN` | MaBan PK, MaChiNhanh FK, SoBan, TrangThai |
| `KHU_BEP` | MaKhuBep PK, MaChiNhanh FK, TenKhuBep, LoaiBep |
| `MON_AN` | MaMon PK, TenMon, GiaTien, KhuVucBep, ThoiGianCheBienChuan |
| `THUC_DON_CHI_NHANH` | MaTDCN PK, MaChiNhanh FK, MaMon FK, TrangThaiConMon |
| `DON_HANG` | MaDonHang PK, MaChiNhanh FK, MaBan FK nullable, MaNhanVien FK nullable, LoaiDon, MaDonDoiTac, ThoiGianDatDon, TrangThaiDon |
| `CHI_TIET_DON_HANG` | MaCTDH PK, MaDonHang FK, MaMon FK, MaKhuBep FK, MaNhanVien FK nullable, SoLuongMon, DonGia, GhiChu, TrangThai |
| `HOA_DON` | MaHoaDon PK, MaChiNhanh FK, MaNhanVien FK, TongTien, GiamGia, ThanhTien, HinhThucThanhToan, ThoiGianThanhToan |
| `CHI_TIET_HOA_DON` | MaCTHD PK, MaHoaDon FK, MaCTDH FK, SoLuongTT, SoTienTT |

> **Lưu ý thiết kế NHAN_VIEN:** Không lưu tài khoản/mật khẩu; nhân viên được chọn trực tiếp trên POS theo ca trực.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Tính đúng tổng tiền Order_Item

*For any* Order_Item với giá đơn vị `p` và số lượng `q`, tổng tiền dòng phải bằng đúng `p × q`. Với bất kỳ danh sách Order_Item nào, tổng tiền đơn hàng phải bằng tổng của tất cả các dòng chưa bị hủy.

**Validates: Requirements 4.3**

### Property 2: Định tuyến bếp nhất quán

*For any* Order_Item được tạo từ một MON_AN có `KhuVucBep = X` tại chi nhánh `B`, trường `MaKhuBep` trong `CHI_TIET_DON_HANG` phải trỏ đúng đến bản ghi `KHU_BEP` có `LoaiBep = X` và `MaChiNhanh = B`.

**Validates: Requirements 5.1, 5.2**

### Property 3: Trạng thái bàn — tính nhất quán sau thanh toán

*For any* bàn có trạng thái `DANG_PHUC_VU`, bàn chỉ được chuyển về `TRONG` khi và chỉ khi mọi `CHI_TIET_DON_HANG` thuộc tất cả đơn hàng của phiên đó đã có ánh xạ đầy đủ trong `CHI_TIET_HOA_DON` với tổng `SoTienTT` khớp `DonGia × SoLuongTT`.

**Validates: Requirements 2.3, 6.8**

### Property 4: Bất biến tách/gộp hóa đơn

*For any* phiên phục vụ, tổng `ThanhTien` của tất cả `HOA_DON` được tạo từ phiên đó phải bằng tổng `DonGia × SoLuongTT` của tất cả `CHI_TIET_DON_HANG` chưa bị hủy trong phiên, bất kể số lần tách hay gộp.

**Validates: Requirements 6.1, 6.8**

### Property 5: Khóa món khi hết nguyên liệu

*For any* món có `THUC_DON_CHI_NHANH.TrangThaiConMon = false` tại chi nhánh `B`, mọi yêu cầu thêm món đó vào đơn hàng tại chi nhánh `B` phải bị từ chối.

**Validates: Requirements 3.2, 4.5**

### Property 6: Lịch sử giá bất biến

*For any* Order_Item đã được tạo với `DonGia = p`, việc cập nhật giá `MON_AN` sau thời điểm tạo đơn không được thay đổi `DonGia` của Order_Item đó.

**Validates: Requirements 3.5**

---

## Error Handling

### Thanh toán thất bại

Khi giao dịch thanh toán thất bại (lỗi cổng thanh toán, timeout, từ chối thẻ):
- API trả về HTTP 402 kèm mã lỗi và mô tả.
- `DON_HANG` và `Session` giữ nguyên trạng thái chưa thanh toán.
- Không tạo bản ghi `HOA_DON`.
- POS hiển thị thông báo lỗi cụ thể và cho phép thử lại hoặc chọn hình thức thanh toán khác.

### Chế độ offline

Khi mất kết nối đến server trung tâm:
- Hệ thống chuyển sang offline mode; POS và KDS tiếp tục hoạt động với dữ liệu local (SQLite).
- Mọi thao tác ghi được đưa vào hàng đợi đồng bộ (`sync_queue` table) kèm timestamp.
- Khi kết nối phục hồi, hệ thống đồng bộ theo thứ tự timestamp tăng dần trong vòng 60 giây.
- Nếu phát hiện xung đột (cùng bản ghi bị sửa ở hai nơi), ghi log đầy đủ và thông báo cho Restaurant_Manager xử lý thủ công.

### Xung đột tồn kho

Khi hai chi nhánh hoặc hai phiên cùng thao tác trên `THUC_DON_CHI_NHANH`:
- API dùng optimistic locking (kiểm tra version/timestamp trước khi ghi).
- Nếu xung đột, trả về HTTP 409; client thử lại sau khi tải lại trạng thái mới nhất.
- Kitchen_Staff khi báo hết nguyên liệu: hệ thống set `TrangThaiConMon = false` và đánh dấu cảnh báo lên các `CHI_TIET_DON_HANG` đang ở `CHO_LAM` để POS có thể đổi/hủy món.

### Validation chung

- Mọi Route Handler validate input bằng Zod schema trước khi gọi service layer.
- Lỗi validation trả về HTTP 400 kèm danh sách field lỗi.
- Lỗi không xác định trả về HTTP 500; server log stack trace; client hiển thị thông báo lỗi chung.

---

## Testing Strategy

### Unit Tests

Tập trung vào business logic thuần túy, không phụ thuộc database:

- `OrderService.calculateTotal()` — tính tổng tiền đơn hàng từ danh sách Order_Item.
- `KitchenRouter.route()` — định tuyến món về đúng khu bếp theo `KhuVucBep`.
- `BillSplitter.split()` / `BillSplitter.merge()` — logic tách/gộp hóa đơn, kiểm tra bất biến tổng tiền.
- `InventoryService.deduct()` / `InventoryService.restore()` — tính toán tồn kho khi xác nhận/hủy món.
- `PriorityQueue.sort()` — sắp xếp Order_Item theo `ThoiGianDatDon`, ưu tiên DELIVERY.

### Integration Tests

Kiểm tra API Route Handlers với database thật (SQLite in-memory qua Prisma):

- `POST /api/orders` — tạo đơn hàng, kiểm tra `DON_HANG` và `CHI_TIET_DON_HANG` được tạo đúng.
- `PATCH /api/kds/items/:id/status` — chuyển trạng thái món, kiểm tra SSE notification.
- `POST /api/payments` — thanh toán thành công và thất bại, kiểm tra trạng thái bàn.
- `PATCH /api/menu/:id/availability` — tắt món, kiểm tra đặt món bị từ chối ngay sau đó.

### Property-Based Tests

Sử dụng thư viện **fast-check** (TypeScript). Mỗi property test chạy tối thiểu 100 iterations.

| Property | Tag | Mô tả |
|----------|-----|--------|
| Property 1 | `Feature: restaurant-chain-order-management, Property 1: subtotal correctness` | Sinh ngẫu nhiên danh sách (giá, số lượng), kiểm tra tổng tiền |
| Property 2 | `Feature: restaurant-chain-order-management, Property 2: kitchen routing consistency` | Sinh ngẫu nhiên món + chi nhánh, kiểm tra MaKhuBep được gán đúng |
| Property 3 | `Feature: restaurant-chain-order-management, Property 3: table state after payment` | Sinh ngẫu nhiên phiên + đơn hàng, kiểm tra bàn chỉ về TRONG khi mọi món đã thanh toán |
| Property 4 | `Feature: restaurant-chain-order-management, Property 4: bill split/merge invariant` | Sinh ngẫu nhiên cách tách/gộp, kiểm tra tổng HOA_DON = tổng DON_HANG |
| Property 5 | `Feature: restaurant-chain-order-management, Property 5: unavailable item blocked` | Sinh ngẫu nhiên món + trạng thái, kiểm tra món tắt bị từ chối |
| Property 6 | `Feature: restaurant-chain-order-management, Property 6: price history immutability` | Sinh ngẫu nhiên cập nhật giá, kiểm tra Order_Item cũ không bị ảnh hưởng |

### Snapshot & Seed Tests

- `prisma/seed.ts` được kiểm tra bằng snapshot test: sau khi seed, số lượng bản ghi mỗi bảng phải khớp với giá trị kỳ vọng (8 chi nhánh, N bàn, M món...).
- API response schema được validate bằng Zod snapshot để phát hiện breaking change.

---

## 1. Công nghệ sử dụng

- Frontend & Backend: Next.js 14+ (App Router, TypeScript), Tailwind CSS.

- Database & ORM: SQLite + Prisma ORM (kèm script prisma/seed.ts nạp sẵn dữ liệu mẫu 8 chi nhánh).

- Giao diện gồm 4 phân hệ chuyển đổi nhanh trên thanh điều hướng:

  1. Màn hình POS (Phục vụ & Thu ngân): Chọn chi nhánh, chọn nhân viên trực ca (không cần đăng nhập mật khẩu), sơ đồ bàn, đặt món tại bàn/mang về, nút giả lập đơn App giao hàng, tách/gộp hóa đơn và thanh toán.

  2. Màn hình KDS (Khu bếp): Lọc theo chi nhánh và từng khu bếp (Bếp nóng, Bếp nướng, Bếp lạnh, Quầy Bar), sắp xếp món theo độ ưu tiên thời gian, tô màu cảnh báo SLA, nút cập nhật tiến độ nấu và nút "Báo hết nguyên liệu".

  3. Quản lý Thực đơn & Kho ca: Bật/tắt trạng thái còn món theo từng chi nhánh; quản lý danh mục món toàn chuỗi.

  4. Báo cáo Chuỗi (8 chi nhánh): Thống kê doanh thu, hiệu suất bếp và truy vết lịch sử order theo từng nhân viên.

## 2. Thiết kế Cơ sở dữ liệu (10 Bảng chuẩn ERD)

1. CHI_NHANH (MaChiNhanh PK, TenChiNhanh, DiaChi)

2. NHAN_VIEN (MaNhanVien PK, MaChiNhanh FK nullable, HoTen, VaiTro) — Không lưu tài khoản/mật khẩu; dùng chọn trực tiếp nhân viên trực ca trên POS.

3. BAN_AN (MaBan PK, MaChiNhanh FK, SoBan, TrangThai)

4. KHU_BEP (MaKhuBep PK, MaChiNhanh FK, TenKhuBep, LoaiBep)

5. MON_AN (MaMon PK, TenMon, GiaTien, KhuVucBep, ThoiGianCheBienChuan)

6. THUC_DON_CHI_NHANH (MaTDCN PK, MaChiNhanh FK, MaMon FK, TrangThaiConMon)

7. DON_HANG (MaDonHang PK, MaChiNhanh FK, MaBan FK nullable, MaNhanVien FK nullable, LoaiDon, MaDonDoiTac, ThoiGianDatDon, TrangThaiDon)

8. CHI_TIET_DON_HANG (MaCTDH PK, MaDonHang FK, MaMon FK, MaKhuBep FK, MaNhanVien FK nullable, SoLuongMon, DonGia, GhiChu, TrangThai)

9. HOA_DON (MaHoaDon PK, MaChiNhanh FK, MaNhanVien FK, TongTien, GiamGia, ThanhTien, HinhThucThanhToan, ThoiGianThanhToan)

10. CHI_TIET_HOA_DON (MaCTHD PK, MaHoaDon FK, MaCTDH FK, SoLuongTT, SoTienTT)

## 3. Logic xử lý 3 điểm khó nghiệp vụ

- Định tuyến bếp & Ưu tiên: Khi tạo CHI_TIET_DON_HANG, tự động tìm MaKhuBep của chi nhánh khớp với KhuVucBep của món. KDS sắp xếp theo ThoiGianDatDon tăng dần (đơn DELIVERY được cộng ưu tiên sớm hơn 3 phút).

- Hết nguyên liệu theo chi nhánh: Khi THUC_DON_CHI_NHANH.TrangThaiConMon = false, API đặt món chặn thêm món đó ở chi nhánh hiện tại và đánh dấu cảnh báo trên các CHI_TIET_DON_HANG đang ở trạng thái CHO_LAM để POS đổi/hủy.

- Tách & Gộp hóa đơn: Không sửa bảng DON_HANG, chỉ tạo các bản ghi HOA_DON và ánh xạ số lượng/số tiền thanh toán qua CHI_TIET_HOA_DON. Bàn chỉ đổi về TRONG khi mọi CHI_TIET_DON_HANG của bàn đã được thanh toán hết.
