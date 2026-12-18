import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const cn = req.nextUrl.searchParams.get('chiNhanh')
  const loaiBep = req.nextUrl.searchParams.get('loaiBep')

  const where: any = {
    TrangThai: { in: ['CHO_LAM', 'DANG_NAU'] },
    donHang: { TrangThaiDon: { not: 'PAID' } }
  }
  if (cn) where.donHang = { ...where.donHang, MaChiNhanh: cn }
  if (loaiBep) where.khuBep = { LoaiBep: loaiBep }

  const items = await prisma.cHI_TIET_DON_HANG.findMany({
    where,
    include: {
      monAn: true,
      khuBep: true,
      donHang: { include: { banAn: true } }
    },
  })

  // Sắp xếp: DELIVERY ưu tiên sớm hơn 3 phút
  const sorted = items.sort((a: any, b: any) => {
    const tA = new Date(a.donHang.ThoiGianDatDon).getTime() - (a.donHang.LoaiDon === 'DELIVERY' ? 180000 : 0)
    const tB = new Date(b.donHang.ThoiGianDatDon).getTime() - (b.donHang.LoaiDon === 'DELIVERY' ? 180000 : 0)
    return tA - tB
  })

  const now = Date.now()
  return Response.json(sorted.map((item: any) => ({
    ...item,
    isOverdue: (now - new Date(item.donHang.ThoiGianDatDon).getTime()) > 15 * 60 * 1000
  })))
}
