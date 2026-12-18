/**
 * lib/types.ts
 *
 * Shared TypeScript types and interfaces for RCOMS.
 * Pure type definitions only — no runtime code.
 *
 * Import models from the generated Prisma output; re-export enums so the
 * rest of the app only needs to import from this single module.
 */

// ─── Re-export generated model types ────────────────────────────────────────

import type {
  CHI_NHANH,
  NHAN_VIEN,
  BAN_AN,
  KHU_BEP,
  MON_AN,
  THUC_DON_CHI_NHANH,
  DON_HANG,
  CHI_TIET_DON_HANG,
  HOA_DON,
  CHI_TIET_HOA_DON,
} from '@/app/generated/prisma/client'

export type ChiNhanh = CHI_NHANH
export type NhanVien = NHAN_VIEN
export type BanAn = BAN_AN
export type KhuBep = KHU_BEP
export type MonAn = MON_AN
export type ThucDonChiNhanh = THUC_DON_CHI_NHANH
export type DonHang = DON_HANG
export type ChiTietDonHang = CHI_TIET_DON_HANG
export type HoaDon = HOA_DON
export type ChiTietHoaDon = CHI_TIET_HOA_DON

// ─── Re-export enums ─────────────────────────────────────────────────────────
// Using a single `export { ... }` exports both the const object (runtime value)
// and its TypeScript type, avoiding duplicate identifier errors.

export {
  VaiTroNhanVien,
  TrangThaiBan,
  LoaiBep,
  LoaiDon,
  TrangThaiDon,
  TrangThaiChiTiet,
  HinhThucThanhToan,
} from '@/app/generated/prisma/client'

// ─── Generic API response shapes ─────────────────────────────────────────────

/** Standard envelope for every API route response. */
export type ApiResponse<T> = {
  data: T
  error?: string
}

/** Paginated variant — extends ApiResponse with pagination metadata. */
export type PaginatedResponse<T> = ApiResponse<T> & {
  total: number
  page: number
  limit: number
}

// ─── Composite / joined types ─────────────────────────────────────────────────

/** CHI_TIET_DON_HANG with its related MON_AN populated. */
export type ChiTietDonHangWithMon = ChiTietDonHang & {
  monAn: MonAn
}

/**
 * DON_HANG with its CHI_TIET_DON_HANG lines, each line carrying the
 * related MON_AN.  Used by POS, KDS, and receipt views.
 */
export type DonHangWithItems = DonHang & {
  chiTietDonHangs: ChiTietDonHangWithMon[]
}
