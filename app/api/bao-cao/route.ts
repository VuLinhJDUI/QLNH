import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const cn = req.nextUrl.searchParams.get('chiNhanh')
  const tuNgay = req.nextUrl.searchParams.get('tuNgay')
  const denNgay = req.nextUrl.searchParams.get('denNgay')

  const where: any = {}
  if (cn && cn !== 'all') where.MaChiNhanh = cn
  if (tuNgay) where.ThoiGianThanhToan = { gte: new Date(tuNgay) }
  if (denNgay) where.ThoiGianThanhToan = {
    ...where.ThoiGianThanhToan,
    lte: new Date(denNgay + 'T23:59:59')
  }

  const hoaDons = await prisma.hOA_DON.findMany({
    where,
    include: {
      chiTietHoaDons: { include: { chiTietDonHang: { include: { monAn: true } } } },
      chiNhanh: true,
    }
  })

  const tongDoanhThu = hoaDons.reduce((s: number, h: any) => s + h.ThanhTien, 0)
  const soHoaDon = hoaDons.length

  // Top món
  const monCount: Record<string, { ten: string; soLuong: number; doanhThu: number }> = {}
  for (const hd of hoaDons as any[]) {
    for (const ct of hd.chiTietHoaDons) {
      const tenMon = ct.chiTietDonHang.monAn.TenMon
      if (!monCount[tenMon]) monCount[tenMon] = { ten: tenMon, soLuong: 0, doanhThu: 0 }
      monCount[tenMon].soLuong += ct.SoLuongTT
      monCount[tenMon].doanhThu += ct.SoTienTT
    }
  }
  const topMon = Object.values(monCount).sort((a, b) => b.doanhThu - a.doanhThu).slice(0, 10)

  // Doanh thu theo chi nhánh
  const bcChiNhanh: Record<string, number> = {}
  for (const hd of hoaDons as any[]) {
    bcChiNhanh[hd.chiNhanh.TenChiNhanh] = (bcChiNhanh[hd.chiNhanh.TenChiNhanh] || 0) + hd.ThanhTien
  }

  return Response.json({ tongDoanhThu, soHoaDon, topMon, bcChiNhanh, hoaDons })
}
