import 'dotenv/config'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '../app/generated/prisma/client'
import { LoaiBep, VaiTroNhanVien, TrangThaiBan } from '../app/generated/prisma/enums'

const url = process.env.DATABASE_URL ?? 'file:./prisma/dev.db'
const adapter = new PrismaBetterSqlite3({ url })
const prisma = new PrismaClient({ adapter } as any)

// ===================== DỮ LIỆU 8 CHI NHÁNH =====================

const chiNhanhData = [
  { MaChiNhanh: 'CN001', TenChiNhanh: 'Nhà hàng Phú Quý - Hoàn Kiếm', DiaChi: '12 Hàng Bài, Hoàn Kiếm, Hà Nội' },
  { MaChiNhanh: 'CN002', TenChiNhanh: 'Nhà hàng Phú Quý - Đống Đa', DiaChi: '45 Láng Hạ, Đống Đa, Hà Nội' },
  { MaChiNhanh: 'CN003', TenChiNhanh: 'Nhà hàng Phú Quý - Cầu Giấy', DiaChi: '78 Trần Thái Tông, Cầu Giấy, Hà Nội' },
  { MaChiNhanh: 'CN004', TenChiNhanh: 'Nhà hàng Phú Quý - Hai Bà Trưng', DiaChi: '23 Bà Triệu, Hai Bà Trưng, Hà Nội' },
  { MaChiNhanh: 'CN005', TenChiNhanh: 'Nhà hàng Phú Quý - Long Biên', DiaChi: '156 Nguyễn Văn Cừ, Long Biên, Hà Nội' },
  { MaChiNhanh: 'CN006', TenChiNhanh: 'Nhà hàng Phú Quý - Tây Hồ', DiaChi: '89 Xuân Diệu, Tây Hồ, Hà Nội' },
  { MaChiNhanh: 'CN007', TenChiNhanh: 'Nhà hàng Phú Quý - Nam Từ Liêm', DiaChi: '34 Mễ Trì, Nam Từ Liêm, Hà Nội' },
  { MaChiNhanh: 'CN008', TenChiNhanh: 'Nhà hàng Phú Quý - Thanh Xuân', DiaChi: '67 Nguyễn Trãi, Thanh Xuân, Hà Nội' },
]

const chiNhanhShortName: Record<string, string> = {
  CN001: 'HK', CN002: 'ĐĐ', CN003: 'CG', CN004: 'HBT',
  CN005: 'LB', CN006: 'TH', CN007: 'NTL', CN008: 'TX',
}

const monAnData = [
  // BEP_NONG
  { TenMon: 'Phở Bò Đặc Biệt',    DanhMuc: 'Phở & Bún',   GiaTien: 85000,  KhuVucBep: LoaiBep.BEP_NONG,  ThoiGianCheBienChuan: 15 },
  { TenMon: 'Bún Bò Huế',          DanhMuc: 'Phở & Bún',   GiaTien: 75000,  KhuVucBep: LoaiBep.BEP_NONG,  ThoiGianCheBienChuan: 15 },
  { TenMon: 'Cơm Rang Dương Châu', DanhMuc: 'Cơm',         GiaTien: 65000,  KhuVucBep: LoaiBep.BEP_NONG,  ThoiGianCheBienChuan: 15 },
  { TenMon: 'Mì Xào Hải Sản',      DanhMuc: 'Mì & Hủ Tiếu', GiaTien: 90000, KhuVucBep: LoaiBep.BEP_NONG, ThoiGianCheBienChuan: 15 },
  { TenMon: 'Súp Cua',             DanhMuc: 'Súp',          GiaTien: 55000,  KhuVucBep: LoaiBep.BEP_NONG,  ThoiGianCheBienChuan: 15 },
  // BEP_NUONG
  { TenMon: 'Bò Nướng Lá Lốt',    DanhMuc: 'Nướng',       GiaTien: 120000, KhuVucBep: LoaiBep.BEP_NUONG,  ThoiGianCheBienChuan: 20 },
  { TenMon: 'Sườn Nướng Mật Ong', DanhMuc: 'Nướng',        GiaTien: 150000, KhuVucBep: LoaiBep.BEP_NUONG,  ThoiGianCheBienChuan: 20 },
  { TenMon: 'Mực Nướng Sa Tế',    DanhMuc: 'Nướng',        GiaTien: 130000, KhuVucBep: LoaiBep.BEP_NUONG,  ThoiGianCheBienChuan: 20 },
  { TenMon: 'Gà Nướng Muối Ớt',  DanhMuc: 'Nướng',         GiaTien: 140000, KhuVucBep: LoaiBep.BEP_NUONG,  ThoiGianCheBienChuan: 20 },
  // BEP_LANH
  { TenMon: 'Gỏi Cuốn Tôm Thịt', DanhMuc: 'Khai Vị',      GiaTien: 65000,  KhuVucBep: LoaiBep.BEP_LANH,   ThoiGianCheBienChuan: 10 },
  { TenMon: 'Salad Rau Cải',      DanhMuc: 'Khai Vị',      GiaTien: 45000,  KhuVucBep: LoaiBep.BEP_LANH,   ThoiGianCheBienChuan: 10 },
  { TenMon: 'Chả Giò Hải Sản',   DanhMuc: 'Khai Vị',       GiaTien: 70000,  KhuVucBep: LoaiBep.BEP_LANH,   ThoiGianCheBienChuan: 10 },
  // QUAY_BAR
  { TenMon: 'Nước Ép Cam Tươi',  DanhMuc: 'Đồ Uống',       GiaTien: 35000,  KhuVucBep: LoaiBep.QUAY_BAR,   ThoiGianCheBienChuan: 5 },
  { TenMon: 'Sinh Tố Bơ',        DanhMuc: 'Đồ Uống',        GiaTien: 45000,  KhuVucBep: LoaiBep.QUAY_BAR,   ThoiGianCheBienChuan: 5 },
  { TenMon: 'Trà Đá',            DanhMuc: 'Đồ Uống',        GiaTien: 10000,  KhuVucBep: LoaiBep.QUAY_BAR,   ThoiGianCheBienChuan: 5 },
  { TenMon: 'Bia Hà Nội',        DanhMuc: 'Đồ Uống',        GiaTien: 30000,  KhuVucBep: LoaiBep.QUAY_BAR,   ThoiGianCheBienChuan: 5 },
  { TenMon: 'Coca Cola',          DanhMuc: 'Đồ Uống',       GiaTien: 25000,  KhuVucBep: LoaiBep.QUAY_BAR,   ThoiGianCheBienChuan: 5 },
]

const monAnWithIds = monAnData.map((m, idx) => ({
  MaMon: `MON-${String(idx + 1).padStart(3, '0')}`,
  ...m,
}))

async function main() {
  console.log('🌱 Bắt đầu seed dữ liệu mẫu...')

  // Xoá dữ liệu cũ theo thứ tự FK
  console.log('  → Xoá dữ liệu cũ...')
  await prisma.cHI_TIET_HOA_DON.deleteMany()
  await prisma.hOA_DON.deleteMany()
  await prisma.cHI_TIET_DON_HANG.deleteMany()
  await prisma.dON_HANG.deleteMany()
  await prisma.tHUC_DON_CHI_NHANH.deleteMany()
  await prisma.mON_AN.deleteMany()
  await prisma.kHU_BEP.deleteMany()
  await prisma.bAN_AN.deleteMany()
  await prisma.nHAN_VIEN.deleteMany()
  await prisma.cHI_NHANH.deleteMany()

  // ── 1. CHI NHANH ────────────────────────────────────────────────
  console.log('  → Seed 8 chi nhánh...')
  for (const cn of chiNhanhData) {
    await prisma.cHI_NHANH.create({ data: cn })
  }

  // ── 2. CHAIN MANAGER ────────────────────────────────────────────
  console.log('  → Seed Chain Manager...')
  await prisma.nHAN_VIEN.create({
    data: {
      MaNhanVien: 'NV-CHAIN-MGR',
      HoTen: 'Nguyễn Văn Toàn',
      VaiTro: VaiTroNhanVien.CHAIN_MANAGER,
      MaChiNhanh: null,
    },
  })

  // ── 3. NHAN VIEN, BAN AN, KHU BEP per branch ────────────────────
  for (const cn of chiNhanhData) {
    const id = cn.MaChiNhanh
    const short = chiNhanhShortName[id]
    console.log(`  → Seed nhân viên / bàn ăn / khu bếp cho ${id}...`)

    // NHAN VIEN
    const staffRows = [
      { MaNhanVien: `NV-${id}-MGR`, HoTen: `Quản lý ${short}`,   VaiTro: VaiTroNhanVien.RESTAURANT_MANAGER },
      { MaNhanVien: `NV-${id}-W1`,  HoTen: `Phục vụ ${short} 1`, VaiTro: VaiTroNhanVien.WAITER },
      { MaNhanVien: `NV-${id}-W2`,  HoTen: `Phục vụ ${short} 2`, VaiTro: VaiTroNhanVien.WAITER },
      { MaNhanVien: `NV-${id}-CSH`, HoTen: `Thu ngân ${short}`,  VaiTro: VaiTroNhanVien.CASHIER },
      { MaNhanVien: `NV-${id}-K1`,  HoTen: `Bếp ${short} 1`,     VaiTro: VaiTroNhanVien.KITCHEN_STAFF },
      { MaNhanVien: `NV-${id}-K2`,  HoTen: `Bếp ${short} 2`,     VaiTro: VaiTroNhanVien.KITCHEN_STAFF },
    ]
    for (const s of staffRows) {
      await prisma.nHAN_VIEN.create({ data: { ...s, MaChiNhanh: id } })
    }

    // BAN AN — 10 tables per branch
    const banAnRows = [
      ...Array.from({ length: 6 }, (_, i) => ({
        MaBan: `${id}-B0${i + 1}`, MaChiNhanh: id, SoBan: `B0${i + 1}`, TrangThai: TrangThaiBan.TRONG,
      })),
      { MaBan: `${id}-VIP1`, MaChiNhanh: id, SoBan: 'B07-VIP', TrangThai: TrangThaiBan.TRONG },
      { MaBan: `${id}-VIP2`, MaChiNhanh: id, SoBan: 'B08-VIP', TrangThai: TrangThaiBan.TRONG },
      { MaBan: `${id}-ST1`,  MaChiNhanh: id, SoBan: 'B09-ST',  TrangThai: TrangThaiBan.TRONG },
      { MaBan: `${id}-ST2`,  MaChiNhanh: id, SoBan: 'B10-ST',  TrangThai: TrangThaiBan.TRONG },
    ]
    for (const b of banAnRows) {
      await prisma.bAN_AN.create({ data: b })
    }

    // KHU BEP — 4 zones per branch
    const khuBepRows = [
      { MaKhuBep: `${id}-BN`,  MaChiNhanh: id, TenKhuBep: 'Bếp Nóng',  LoaiBep: LoaiBep.BEP_NONG },
      { MaKhuBep: `${id}-BNU`, MaChiNhanh: id, TenKhuBep: 'Bếp Nướng', LoaiBep: LoaiBep.BEP_NUONG },
      { MaKhuBep: `${id}-BL`,  MaChiNhanh: id, TenKhuBep: 'Bếp Lạnh',  LoaiBep: LoaiBep.BEP_LANH },
      { MaKhuBep: `${id}-QB`,  MaChiNhanh: id, TenKhuBep: 'Quầy Bar',  LoaiBep: LoaiBep.QUAY_BAR },
    ]
    for (const kb of khuBepRows) {
      await prisma.kHU_BEP.create({ data: kb })
    }
  }

  // ── 4. MON AN ────────────────────────────────────────────────────
  console.log('  → Seed món ăn toàn chuỗi...')
  for (const m of monAnWithIds) {
    await prisma.mON_AN.create({ data: m })
  }

  // ── 5. THUC DON CHI NHANH ────────────────────────────────────────
  console.log('  → Seed thực đơn chi nhánh (8 chi nhánh × 17 món)...')
  for (const cn of chiNhanhData) {
    for (const mon of monAnWithIds) {
      await prisma.tHUC_DON_CHI_NHANH.create({
        data: {
          MaTDCN: `TDCN-${cn.MaChiNhanh}-${mon.MaMon}`,
          MaChiNhanh: cn.MaChiNhanh,
          MaMon: mon.MaMon,
          TrangThaiConMon: true,
        },
      })
    }
  }

  // ── Summary ──────────────────────────────────────────────────────
  const [cntCN, cntNV, cntBan, cntBep, cntMon, cntTDCN] = await Promise.all([
    prisma.cHI_NHANH.count(),
    prisma.nHAN_VIEN.count(),
    prisma.bAN_AN.count(),
    prisma.kHU_BEP.count(),
    prisma.mON_AN.count(),
    prisma.tHUC_DON_CHI_NHANH.count(),
  ])

  console.log('\n✅ Seed hoàn thành!')
  console.log(`   CHI_NHANH:          ${cntCN}  (kỳ vọng: 8)`)
  console.log(`   NHAN_VIEN:          ${cntNV}  (kỳ vọng: 49)`)
  console.log(`   BAN_AN:             ${cntBan}  (kỳ vọng: 80)`)
  console.log(`   KHU_BEP:            ${cntBep}  (kỳ vọng: 32)`)
  console.log(`   MON_AN:             ${cntMon}  (kỳ vọng: 17)`)
  console.log(`   THUC_DON_CHI_NHANH: ${cntTDCN} (kỳ vọng: 136)`)
}

main()
  .catch((err) => {
    console.error('❌ Seed thất bại:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
