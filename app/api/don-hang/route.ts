import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const cn = req.nextUrl.searchParams.get('chiNhanh')
  const ban = req.nextUrl.searchParams.get('ban')
  const where: any = {}
  if (cn) where.MaChiNhanh = cn
  if (ban) where.MaBan = ban

  const data = await prisma.dON_HANG.findMany({
    where,
    include: {
      chiTietDonHangs: { include: { monAn: true, khuBep: true } },
      banAn: true,
      nhanVien: true,
    },
    orderBy: { ThoiGianDatDon: 'desc' }
  })
  return Response.json(data)
}

export async function POST(req: NextRequest) {
  const body = await req.json()

  // Validate món còn không
  for (const item of body.items) {
    const tdcn = await prisma.tHUC_DON_CHI_NHANH.findFirst({
      where: { MaChiNhanh: body.MaChiNhanh, MaMon: item.MaMon }
    })
    if (tdcn && !tdcn.TrangThaiConMon) {
      return Response.json({ error: `Món đã hết tại chi nhánh này` }, { status: 400 })
    }
  }

  // Lấy khu bếp theo chi nhánh
  const khuBeps = await prisma.kHU_BEP.findMany({ where: { MaChiNhanh: body.MaChiNhanh } })
  const khuBepMap: Record<string, string> = {}
  for (const kb of khuBeps) khuBepMap[kb.LoaiBep] = kb.MaKhuBep

  // Lấy thông tin món để tính giá
  const monIds = body.items.map((i: any) => i.MaMon)
  const monList = await prisma.mON_AN.findMany({ where: { MaMon: { in: monIds } } })
  const monMap: Record<string, any> = {}
  for (const m of monList) monMap[m.MaMon] = m

  const donHang = await prisma.dON_HANG.create({
    data: {
      MaChiNhanh: body.MaChiNhanh,
      MaBan: body.MaBan || null,
      MaNhanVien: body.MaNhanVien || null,
      LoaiDon: body.LoaiDon || 'DINE_IN',
      MaDonDoiTac: body.MaDonDoiTac || null,
      TrangThaiDon: 'RECEIVED',
      chiTietDonHangs: {
        create: body.items.map((item: any) => {
          const mon = monMap[item.MaMon]
          const maKhuBep = khuBepMap[mon.KhuVucBep]
          return {
            MaMon: item.MaMon,
            MaKhuBep: maKhuBep,
            MaNhanVien: body.MaNhanVien || null,
            SoLuongMon: item.SoLuong,
            DonGia: mon.GiaTien,
            GhiChu: item.GhiChu || null,
            TrangThai: 'CHO_LAM',
          }
        })
      }
    },
    include: {
      chiTietDonHangs: { include: { monAn: true, khuBep: true } },
      banAn: true,
    }
  })

  // Đổi trạng thái bàn sang DANG_PHUC_VU
  if (body.MaBan) {
    await prisma.bAN_AN.update({
      where: { MaBan: body.MaBan },
      data: { TrangThai: 'DANG_PHUC_VU' }
    })
  }

  return Response.json(donHang, { status: 201 })
}
