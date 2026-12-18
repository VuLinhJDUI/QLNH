import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const cn = req.nextUrl.searchParams.get('chiNhanh')
  const data = await prisma.hOA_DON.findMany({
    where: cn ? { MaChiNhanh: cn } : undefined,
    include: {
      chiTietHoaDons: { include: { chiTietDonHang: { include: { monAn: true } } } },
      nhanVien: true,
    },
    orderBy: { ThoiGianThanhToan: 'desc' }
  })
  return Response.json(data)
}

export async function POST(req: NextRequest) {
  const body = await req.json()

  const tongTien = body.items.reduce((s: number, i: any) => s + i.SoTien, 0)
  const giamGia = body.GiamGia || 0
  const thanhTien = tongTien - giamGia

  const hoaDon = await prisma.hOA_DON.create({
    data: {
      MaChiNhanh: body.MaChiNhanh,
      MaNhanVien: body.MaNhanVien,
      TongTien: tongTien,
      GiamGia: giamGia,
      ThanhTien: thanhTien,
      HinhThucThanhToan: body.HinhThucThanhToan,
      chiTietHoaDons: {
        create: body.items.map((i: any) => ({
          MaCTDH: i.MaCTDH,
          SoLuongTT: i.SoLuong,
          SoTienTT: i.SoTien,
        }))
      }
    },
    include: { chiTietHoaDons: true }
  })

  // Kiểm tra tất cả CTDH của bàn đã được thanh toán chưa
  if (body.MaBan) {
    const donHangsOfBan = await prisma.dON_HANG.findMany({
      where: { MaBan: body.MaBan, TrangThaiDon: { not: 'CANCELLED' } },
      include: { chiTietDonHangs: { include: { chiTietHoaDons: true } } }
    })
    const allPaid = donHangsOfBan.every((dh: any) =>
      dh.chiTietDonHangs
        .filter((ct: any) => ct.TrangThai !== 'HUY')
        .every((ct: any) => ct.chiTietHoaDons.length > 0)
    )
    if (allPaid) {
      await prisma.bAN_AN.update({
        where: { MaBan: body.MaBan },
        data: { TrangThai: 'TRONG' }
      })
      for (const dh of donHangsOfBan) {
        await prisma.dON_HANG.update({
          where: { MaDonHang: dh.MaDonHang },
          data: { TrangThaiDon: 'PAID' }
        })
      }
    }
  }

  return Response.json(hoaDon, { status: 201 })
}
