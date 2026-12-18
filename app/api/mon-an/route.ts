import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const cn = req.nextUrl.searchParams.get('chiNhanh')
  if (cn) {
    const data = await prisma.tHUC_DON_CHI_NHANH.findMany({
      where: { MaChiNhanh: cn },
      include: { monAn: true }
    })
    return Response.json(data)
  }
  const data = await prisma.mON_AN.findMany({ orderBy: { DanhMuc: 'asc' } })
  return Response.json(data)
}

export async function PATCH(req: NextRequest) {
  const body = await req.json()
  const updated = await prisma.tHUC_DON_CHI_NHANH.update({
    where: { MaTDCN: body.MaTDCN },
    data: { TrangThaiConMon: body.TrangThaiConMon }
  })
  return Response.json(updated)
}
