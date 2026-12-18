import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await req.json()

  const nextStatus = body.TrangThai
  const updated = await prisma.cHI_TIET_DON_HANG.update({
    where: { MaCTDH: id },
    data: { TrangThai: nextStatus },
    include: { donHang: { include: { chiTietDonHangs: true } } }
  })

  // Nếu hủy món do hết nguyên liệu, tắt món trong thực đơn chi nhánh
  if (nextStatus === 'HUY' && body.LyDoHuy === 'HET_NGUYEN_LIEU') {
    await prisma.tHUC_DON_CHI_NHANH.updateMany({
      where: {
        MaMon: updated.MaMon,
        MaChiNhanh: updated.donHang.MaChiNhanh
      },
      data: { TrangThaiConMon: false }
    })
  }

  // Kiểm tra tất cả items đã HOAN_THANH chưa → tự động đổi đơn sang READY
  const allItems = updated.donHang.chiTietDonHangs
  const allDone = allItems.filter((i: any) => i.TrangThai !== 'HUY').every((i: any) => i.TrangThai === 'HOAN_THANH')
  if (allDone) {
    await prisma.dON_HANG.update({
      where: { MaDonHang: updated.MaDonHang },
      data: { TrangThaiDon: 'READY' }
    })
  }

  return Response.json(updated)
}
