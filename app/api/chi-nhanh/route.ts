import prisma from '@/lib/prisma'

export async function GET() {
  const data = await prisma.cHI_NHANH.findMany({
    include: {
      banAns: { orderBy: { SoBan: 'asc' } },
      nhanViens: { orderBy: { VaiTro: 'asc' } },
      khuBeps: true,
    }
  })
  return Response.json(data)
}
