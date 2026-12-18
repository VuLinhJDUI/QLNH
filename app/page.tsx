'use client'

import { useState, useEffect, useCallback } from 'react'

// ===== TYPES =====
type ChiNhanh = { MaChiNhanh: string; TenChiNhanh: string; DiaChi: string; banAns: BanAn[]; nhanViens: NhanVien[]; khuBeps: KhuBep[] }
type BanAn = { MaBan: string; SoBan: string; TrangThai: string; MaChiNhanh: string }
type NhanVien = { MaNhanVien: string; HoTen: string; VaiTro: string; MaChiNhanh: string | null }
type KhuBep = { MaKhuBep: string; TenKhuBep: string; LoaiBep: string }
type MonAn = { MaMon: string; TenMon: string; GiaTien: number; DanhMuc: string; KhuVucBep: string; ThoiGianCheBienChuan: number }
type ThucDonCN = { MaTDCN: string; MaMon: string; TrangThaiConMon: boolean; monAn: MonAn }
type ChiTietDH = { MaCTDH: string; MaDonHang: string; MaMon: string; SoLuongMon: number; DonGia: number; GhiChu: string | null; TrangThai: string; monAn: MonAn; khuBep: KhuBep; isOverdue?: boolean; donHang?: DonHang }
type DonHang = { MaDonHang: string; MaBan: string | null; MaChiNhanh: string; LoaiDon: string; TrangThaiDon: string; ThoiGianDatDon: string; chiTietDonHangs: ChiTietDH[]; banAn?: BanAn }

const TABS = [
  { id: 'pos', label: '🍽️ POS Bán hàng' },
  { id: 'kds', label: '👨‍🍳 Màn hình Bếp' },
  { id: 'menu', label: '📋 Thực đơn & Hết món' },
  { id: 'report', label: '📊 Báo cáo chuỗi' },
]

const FMT = (n: number) => n.toLocaleString('vi-VN') + '₫'

export default function App() {
  const [tab, setTab] = useState('pos')
  const [chiNhanhs, setChiNhanhs] = useState<ChiNhanh[]>([])
  const [selCN, setSelCN] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/chi-nhanh').then(r => r.json()).then(d => {
      setChiNhanhs(d)
      if (d.length > 0) setSelCN(d[0].MaChiNhanh)
      setLoading(false)
    })
  }, [])

  const cn = chiNhanhs.find(c => c.MaChiNhanh === selCN)

  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-gray-50">
      <div className="text-center">
        <div className="text-4xl mb-4">🍜</div>
        <p className="text-gray-600 text-lg">Đang tải dữ liệu...</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-red-700 text-white shadow-lg">
        <div className="max-w-screen-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🍜</span>
            <div>
              <h1 className="font-bold text-lg leading-none">Nhà hàng Phú Quý</h1>
              <p className="text-red-200 text-xs">Hệ thống quản lý chuỗi 8 chi nhánh</p>
            </div>
          </div>
          <select
            value={selCN}
            onChange={e => setSelCN(e.target.value)}
            className="bg-red-800 text-white border border-red-500 rounded px-3 py-1.5 text-sm focus:outline-none"
          >
            {chiNhanhs.map(c => (
              <option key={c.MaChiNhanh} value={c.MaChiNhanh}>{c.TenChiNhanh}</option>
            ))}
          </select>
        </div>
        {/* Tabs */}
        <div className="max-w-screen-2xl mx-auto px-4 flex gap-1 pb-0">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-5 py-2 text-sm font-medium rounded-t transition-colors ${
                tab === t.id
                  ? 'bg-white text-red-700'
                  : 'text-red-100 hover:bg-red-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Content */}
      <main className="max-w-screen-2xl mx-auto p-4">
        {tab === 'pos' && cn && <POSTab cn={cn} />}
        {tab === 'kds' && <KDSTab selCN={selCN} />}
        {tab === 'menu' && <MenuTab selCN={selCN} />}
        {tab === 'report' && <ReportTab />}
      </main>
    </div>
  )
}

// ===== POS TAB =====
function POSTab({ cn }: { cn: ChiNhanh }) {
  const [selNV, setSelNV] = useState('')
  const [selBan, setSelBan] = useState<BanAn | null>(null)
  const [thucDon, setThucDon] = useState<ThucDonCN[]>([])
  const [cart, setCart] = useState<{ mon: MonAn; sl: number; ghiChu: string }[]>([])
  const [donHangs, setDonHangs] = useState<DonHang[]>([])
  const [msg, setMsg] = useState('')
  const [loaiDon, setLoaiDon] = useState('DINE_IN')
  const [splitItems, setSplitItems] = useState<string[]>([])
  const [httt, setHttt] = useState('TIEN_MAT')
  const [giamGia, setGiamGia] = useState(0)

  useEffect(() => {
    fetch(`/api/mon-an?chiNhanh=${cn.MaChiNhanh}`).then(r => r.json()).then(setThucDon)
    loadDonHangs()
  }, [cn.MaChiNhanh])

  const loadDonHangs = () => {
    fetch(`/api/don-hang?chiNhanh=${cn.MaChiNhanh}`).then(r => r.json()).then(setDonHangs)
  }

  const waiters = cn.nhanViens.filter(nv => ['WAITER', 'CASHIER', 'RESTAURANT_MANAGER'].includes(nv.VaiTro))
  const banDangDung = cn.banAns.filter(b => b.TrangThai === 'DANG_PHUC_VU')

  const addToCart = (td: ThucDonCN) => {
    if (!td.TrangThaiConMon) return
    setCart(prev => {
      const ex = prev.find(c => c.mon.MaMon === td.monAn.MaMon)
      if (ex) return prev.map(c => c.mon.MaMon === td.monAn.MaMon ? { ...c, sl: c.sl + 1 } : c)
      return [...prev, { mon: td.monAn, sl: 1, ghiChu: '' }]
    })
  }

  const totalCart = cart.reduce((s, c) => s + c.mon.GiaTien * c.sl, 0)

  const submitOrder = async () => {
    if (!selNV) { setMsg('⚠️ Chọn nhân viên trực ca'); return }
    if (loaiDon === 'DINE_IN' && !selBan) { setMsg('⚠️ Chọn bàn'); return }
    if (cart.length === 0) { setMsg('⚠️ Chưa có món nào'); return }

    const res = await fetch('/api/don-hang', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        MaChiNhanh: cn.MaChiNhanh,
        MaBan: loaiDon === 'DINE_IN' ? selBan?.MaBan : null,
        MaNhanVien: selNV,
        LoaiDon: loaiDon,
        items: cart.map(c => ({ MaMon: c.mon.MaMon, SoLuong: c.sl, GhiChu: c.ghiChu }))
      })
    })
    if (res.ok) {
      setMsg('✅ Đã gửi đơn xuống bếp!')
      setCart([])
      setSelBan(null)
      loadDonHangs()
      setTimeout(() => setMsg(''), 3000)
    } else {
      const err = await res.json()
      setMsg('❌ ' + err.error)
    }
  }

  const simulateDelivery = async () => {
    if (cart.length === 0) { setMsg('⚠️ Thêm món vào giỏ trước'); return }
    const res = await fetch('/api/don-hang', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        MaChiNhanh: cn.MaChiNhanh,
        MaNhanVien: selNV || cn.nhanViens[0]?.MaNhanVien,
        LoaiDon: 'DELIVERY',
        MaDonDoiTac: 'GF-' + Math.floor(Math.random() * 100000),
        items: cart.map(c => ({ MaMon: c.mon.MaMon, SoLuong: c.sl, GhiChu: c.ghiChu }))
      })
    })
    if (res.ok) { setMsg('🛵 Đơn Delivery đã gửi xuống bếp!'); setCart([]); loadDonHangs(); setTimeout(() => setMsg(''), 3000) }
  }

  const getOrdersOfBan = (maBan: string) =>
    donHangs.filter(d => d.MaBan === maBan && d.TrangThaiDon !== 'PAID' && d.TrangThaiDon !== 'CANCELLED')

  const totalBan = (maBan: string) =>
    getOrdersOfBan(maBan).flatMap(d => d.chiTietDonHangs).reduce((s, ct) => s + ct.DonGia * ct.SoLuongMon, 0)

  const allCTDHOfBan = (maBan: string) =>
    getOrdersOfBan(maBan).flatMap(d => d.chiTietDonHangs).filter(ct => ct.TrangThai !== 'HUY')

  const handleThanhToan = async (maBan: string) => {
    const ctdh = allCTDHOfBan(maBan)
    const nhanVienId = selNV || waiters[0]?.MaNhanVien
    if (!nhanVienId) { setMsg('⚠️ Chọn nhân viên thu ngân'); return }

    const selectedItems = splitItems.length > 0
      ? ctdh.filter(ct => splitItems.includes(ct.MaCTDH))
      : ctdh

    const items = selectedItems.map(ct => ({
      MaCTDH: ct.MaCTDH,
      SoLuong: ct.SoLuongMon,
      SoTien: ct.DonGia * ct.SoLuongMon,
    }))

    const res = await fetch('/api/hoa-don', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        MaChiNhanh: cn.MaChiNhanh,
        MaNhanVien: nhanVienId,
        MaBan: maBan,
        HinhThucThanhToan: httt,
        GiamGia: giamGia,
        items,
      })
    })
    if (res.ok) {
      setMsg('✅ Thanh toán thành công!')
      setSplitItems([])
      setGiamGia(0)
      loadDonHangs()
      window.location.reload()
    } else {
      setMsg('❌ Lỗi thanh toán')
    }
  }

  const danhMucs = [...new Set(thucDon.map(t => t.monAn.DanhMuc))]

  return (
    <div className="grid grid-cols-12 gap-4">
      {/* Cột trái: Sơ đồ bàn + Menu */}
      <div className="col-span-8 space-y-4">
        {/* Chọn nhân viên & loại đơn */}
        <div className="bg-white rounded-xl shadow p-4 flex flex-wrap gap-3 items-center">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Nhân viên trực ca</label>
            <select value={selNV} onChange={e => setSelNV(e.target.value)}
              className="border rounded px-3 py-1.5 text-sm">
              <option value="">-- Chọn nhân viên --</option>
              {waiters.map(nv => <option key={nv.MaNhanVien} value={nv.MaNhanVien}>{nv.HoTen} ({nv.VaiTro})</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Loại đơn</label>
            <select value={loaiDon} onChange={e => setLoaiDon(e.target.value)}
              className="border rounded px-3 py-1.5 text-sm">
              <option value="DINE_IN">🍽️ Tại bàn</option>
              <option value="TAKEAWAY">🥡 Mang về</option>
            </select>
          </div>
          <button onClick={simulateDelivery}
            className="ml-auto bg-orange-500 text-white px-4 py-1.5 rounded text-sm hover:bg-orange-600">
            🛵 Giả lập đơn Delivery
          </button>
        </div>

        {/* Sơ đồ bàn */}
        {loaiDon === 'DINE_IN' && (
          <div className="bg-white rounded-xl shadow p-4">
            <h2 className="font-semibold text-gray-700 mb-3">🗺️ Sơ đồ bàn</h2>
            <div className="grid grid-cols-5 gap-2">
              {cn.banAns.map(ban => (
                <button
                  key={ban.MaBan}
                  onClick={() => setSelBan(ban)}
                  className={`p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                    selBan?.MaBan === ban.MaBan ? 'border-blue-500 bg-blue-50' :
                    ban.TrangThai === 'TRONG' ? 'border-green-300 bg-green-50 hover:border-green-500' :
                    ban.TrangThai === 'DANG_PHUC_VU' ? 'border-red-300 bg-red-50' :
                    'border-gray-200 bg-gray-100'
                  }`}
                >
                  <div>{ban.SoBan}</div>
                  <div className="text-xs mt-1 text-gray-500">
                    {ban.TrangThai === 'TRONG' ? '🟢 Trống' :
                     ban.TrangThai === 'DANG_PHUC_VU' ? '🔴 Đang dùng' : '⚫ Bảo trì'}
                  </div>
                  {ban.TrangThai === 'DANG_PHUC_VU' && (
                    <div className="text-xs text-red-600 font-bold">{FMT(totalBan(ban.MaBan))}</div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Thực đơn */}
        <div className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold text-gray-700 mb-3">📋 Thực đơn</h2>
          {danhMucs.map(dm => (
            <div key={dm} className="mb-4">
              <h3 className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-wider">{dm}</h3>
              <div className="grid grid-cols-3 gap-2">
                {thucDon.filter(t => t.monAn.DanhMuc === dm).map(td => (
                  <button
                    key={td.MaTDCN}
                    onClick={() => addToCart(td)}
                    disabled={!td.TrangThaiConMon}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      !td.TrangThaiConMon
                        ? 'border-gray-200 bg-gray-100 opacity-50 cursor-not-allowed'
                        : 'border-gray-200 hover:border-red-400 hover:bg-red-50'
                    }`}
                  >
                    <div className="text-sm font-medium">{td.monAn.TenMon}</div>
                    <div className="text-red-600 font-bold text-sm">{FMT(td.monAn.GiaTien)}</div>
                    {!td.TrangThaiConMon && <div className="text-xs text-red-500">Hết món</div>}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Các bàn đang dùng — thanh toán */}
        {banDangDung.length > 0 && (
          <div className="bg-white rounded-xl shadow p-4">
            <h2 className="font-semibold text-gray-700 mb-3">💰 Thanh toán bàn</h2>
            {banDangDung.map(ban => {
              const ctdh = allCTDHOfBan(ban.MaBan)
              const total = ctdh.reduce((s, ct) => s + ct.DonGia * ct.SoLuongMon, 0)
              return (
                <div key={ban.MaBan} className="border rounded-lg p-3 mb-3">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">🍽️ Bàn {ban.SoBan}</span>
                    <span className="text-red-600 font-bold">{FMT(total - giamGia)}</span>
                  </div>
                  <div className="space-y-1 mb-3">
                    {ctdh.map(ct => (
                      <div key={ct.MaCTDH} className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={splitItems.includes(ct.MaCTDH)}
                          onChange={e => setSplitItems(prev => e.target.checked ? [...prev, ct.MaCTDH] : prev.filter(id => id !== ct.MaCTDH))} />
                        <span className="flex-1">{ct.monAn.TenMon} ×{ct.SoLuongMon}</span>
                        <span className={`text-xs px-1 rounded ${ct.TrangThai === 'HOAN_THANH' ? 'bg-green-100 text-green-700' : ct.TrangThai === 'DANG_NAU' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100'}`}>{ct.TrangThai}</span>
                        <span className="text-gray-600">{FMT(ct.DonGia * ct.SoLuongMon)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 items-center">
                    <select value={httt} onChange={e => setHttt(e.target.value)}
                      className="border rounded px-2 py-1 text-sm">
                      <option value="TIEN_MAT">💵 Tiền mặt</option>
                      <option value="CHUYEN_KHOAN">🏦 Chuyển khoản</option>
                      <option value="THE">💳 Thẻ</option>
                      <option value="E_WALLET">📱 Ví điện tử</option>
                    </select>
                    <input type="number" placeholder="Giảm giá (₫)" value={giamGia || ''}
                      onChange={e => setGiamGia(Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm w-32" />
                    <button onClick={() => handleThanhToan(ban.MaBan)}
                      className="bg-green-600 text-white px-4 py-1.5 rounded text-sm hover:bg-green-700 ml-auto">
                      {splitItems.length > 0 ? `💰 Tách thanh toán (${splitItems.length} món)` : '💰 Thanh toán'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Cột phải: Giỏ hàng */}
      <div className="col-span-4">
        <div className="bg-white rounded-xl shadow p-4 sticky top-4">
          <h2 className="font-semibold text-gray-700 mb-3">🛒 Giỏ hàng {selBan && <span className="text-blue-600">— Bàn {selBan.SoBan}</span>}</h2>
          {cart.length === 0
            ? <p className="text-gray-400 text-sm text-center py-8">Chưa có món nào</p>
            : (
              <>
                {cart.map((c, i) => (
                  <div key={i} className="flex items-center gap-2 mb-2 text-sm">
                    <div className="flex-1">
                      <div className="font-medium">{c.mon.TenMon}</div>
                      <div className="text-gray-500">{FMT(c.mon.GiaTien)} × {c.sl}</div>
                    </div>
                    <div className="text-red-600 font-bold">{FMT(c.mon.GiaTien * c.sl)}</div>
                    <button onClick={() => setCart(prev => prev.filter((_, j) => j !== i))}
                      className="text-gray-400 hover:text-red-500 ml-1">✕</button>
                  </div>
                ))}
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between font-bold">
                    <span>Tổng cộng</span>
                    <span className="text-red-600">{FMT(totalCart)}</span>
                  </div>
                </div>
                <button onClick={submitOrder}
                  className="w-full mt-3 bg-red-600 text-white py-2.5 rounded-lg font-medium hover:bg-red-700 transition">
                  Gửi xuống bếp 🍳
                </button>
              </>
            )
          }
          {msg && <div className={`mt-3 p-2 rounded text-sm text-center ${msg.startsWith('✅') || msg.startsWith('🛵') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{msg}</div>}
        </div>
      </div>
    </div>
  )
}

// ===== KDS TAB =====
function KDSTab({ selCN }: { selCN: string }) {
  const [items, setItems] = useState<ChiTietDH[]>([])
  const [filterBep, setFilterBep] = useState('ALL')
  const [loading, setLoading] = useState(false)

  const load = useCallback(() => {
    const url = `/api/kds?chiNhanh=${selCN}${filterBep !== 'ALL' ? '&loaiBep=' + filterBep : ''}`
    fetch(url).then(r => r.json()).then(setItems)
  }, [selCN, filterBep])

  useEffect(() => {
    load()
    const t = setInterval(load, 5000)
    return () => clearInterval(t)
  }, [load])

  const updateStatus = async (maCTDH: string, newStatus: string, lyDo?: string) => {
    setLoading(true)
    await fetch(`/api/kds/${maCTDH}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ TrangThai: newStatus, LyDoHuy: lyDo })
    })
    load()
    setLoading(false)
  }

  const BEP_FILTERS = [
    { id: 'ALL', label: 'Tất cả' },
    { id: 'BEP_NONG', label: '🔥 Bếp Nóng' },
    { id: 'BEP_NUONG', label: '🥩 Bếp Nướng' },
    { id: 'BEP_LANH', label: '🥗 Bếp Lạnh' },
    { id: 'QUAY_BAR', label: '🍹 Quầy Bar' },
  ]

  const grouped = items.reduce((acc, item) => {
    const key = item.donHang?.MaDonHang || item.MaDonHang
    if (!acc[key]) acc[key] = []
    acc[key].push(item)
    return acc
  }, {} as Record<string, ChiTietDH[]>)

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {BEP_FILTERS.map(f => (
          <button key={f.id} onClick={() => setFilterBep(f.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filterBep === f.id ? 'bg-red-600 text-white' : 'bg-white border hover:bg-gray-50'
            }`}>
            {f.label}
          </button>
        ))}
        <button onClick={load} className="ml-auto bg-white border px-3 py-2 rounded-lg text-sm hover:bg-gray-50">
          🔄 Làm mới
        </button>
      </div>

      {items.length === 0
        ? <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-3">👨‍🍳</div>
            <p>Không có món nào đang chờ chế biến</p>
          </div>
        : (
          <div className="grid grid-cols-3 gap-3">
            {Object.entries(grouped).map(([maDH, groupItems]) => {
              const firstItem = groupItems[0]
              const isOverdue = groupItems.some(i => i.isOverdue)
              const tgDat = firstItem.donHang?.ThoiGianDatDon
              return (
                <div key={maDH} className={`bg-white rounded-xl shadow border-2 p-4 ${isOverdue ? 'border-red-400' : 'border-gray-200'}`}>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="font-bold text-gray-800">
                        {firstItem.donHang?.banAn ? `Bàn ${firstItem.donHang.banAn.SoBan}` : firstItem.donHang?.LoaiDon === 'DELIVERY' ? '🛵 Delivery' : '🥡 Mang về'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {tgDat && new Date(tgDat).toLocaleTimeString('vi-VN')}
                        {firstItem.donHang?.LoaiDon === 'DELIVERY' && <span className="ml-1 bg-orange-100 text-orange-600 px-1 rounded">DELIVERY</span>}
                      </div>
                    </div>
                    {isOverdue && <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full font-bold">⚠️ Trễ SLA</span>}
                  </div>
                  {groupItems.map(item => (
                    <div key={item.MaCTDH} className="mb-2 pb-2 border-b last:border-0">
                      <div className="flex justify-between items-start">
                        <span className="text-sm font-medium">{item.monAn.TenMon} ×{item.SoLuongMon}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          item.TrangThai === 'CHO_LAM' ? 'bg-yellow-100 text-yellow-700' :
                          item.TrangThai === 'DANG_NAU' ? 'bg-blue-100 text-blue-700' :
                          'bg-green-100 text-green-700'
                        }`}>{item.TrangThai}</span>
                      </div>
                      <div className="text-xs text-gray-400 mb-1">{item.khuBep.TenKhuBep} · SLA {item.monAn.ThoiGianCheBienChuan}p</div>
                      {item.GhiChu && <div className="text-xs text-orange-600 italic">📝 {item.GhiChu}</div>}
                      <div className="flex gap-1 mt-1">
                        {item.TrangThai === 'CHO_LAM' && (
                          <button onClick={() => updateStatus(item.MaCTDH, 'DANG_NAU')}
                            className="bg-blue-500 text-white text-xs px-2 py-1 rounded hover:bg-blue-600">
                            ▶ Bắt đầu nấu
                          </button>
                        )}
                        {item.TrangThai === 'DANG_NAU' && (
                          <button onClick={() => updateStatus(item.MaCTDH, 'HOAN_THANH')}
                            className="bg-green-500 text-white text-xs px-2 py-1 rounded hover:bg-green-600">
                            ✓ Hoàn thành
                          </button>
                        )}
                        <button onClick={() => updateStatus(item.MaCTDH, 'HUY', 'HET_NGUYEN_LIEU')}
                          className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded hover:bg-red-200">
                          ⚠ Hết nguyên liệu
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        )
      }
    </div>
  )
}

// ===== MENU TAB =====
function MenuTab({ selCN }: { selCN: string }) {
  const [thucDon, setThucDon] = useState<ThucDonCN[]>([])

  const load = () => fetch(`/api/mon-an?chiNhanh=${selCN}`).then(r => r.json()).then(setThucDon)
  useEffect(() => { load() }, [selCN])

  const toggle = async (td: ThucDonCN) => {
    await fetch('/api/mon-an', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ MaTDCN: td.MaTDCN, TrangThaiConMon: !td.TrangThaiConMon })
    })
    load()
  }

  const danhMucs = [...new Set(thucDon.map(t => t.monAn.DanhMuc))]
  const BEP_LABEL: Record<string, string> = { BEP_NONG: '🔥 Bếp Nóng', BEP_NUONG: '🥩 Bếp Nướng', BEP_LANH: '🥗 Bếp Lạnh', QUAY_BAR: '🍹 Quầy Bar' }

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-lg font-bold text-gray-800 mb-4">📋 Quản lý thực đơn & trạng thái còn món</h2>
      {danhMucs.map(dm => (
        <div key={dm} className="mb-6">
          <h3 className="font-semibold text-gray-600 mb-2 pb-1 border-b">{dm}</h3>
          <div className="grid grid-cols-2 gap-2">
            {thucDon.filter(t => t.monAn.DanhMuc === dm).map(td => (
              <div key={td.MaTDCN} className={`flex items-center justify-between p-3 rounded-lg border ${td.TrangThaiConMon ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                <div>
                  <div className="font-medium text-sm">{td.monAn.TenMon}</div>
                  <div className="text-xs text-gray-500">{FMT(td.monAn.GiaTien)} · {BEP_LABEL[td.monAn.KhuVucBep]}</div>
                </div>
                <button onClick={() => toggle(td)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
                    td.TrangThaiConMon
                      ? 'bg-green-500 text-white hover:bg-red-500'
                      : 'bg-red-500 text-white hover:bg-green-500'
                  }`}>
                  {td.TrangThaiConMon ? '✅ Còn món' : '❌ Hết món'}
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ===== REPORT TAB =====
function ReportTab() {
  const [data, setData] = useState<any>(null)
  const [selCN, setSelCN] = useState('all')
  const [chiNhanhs, setChiNhanhs] = useState<{ MaChiNhanh: string; TenChiNhanh: string }[]>([])
  const [tuNgay, setTuNgay] = useState('')
  const [denNgay, setDenNgay] = useState('')

  useEffect(() => {
    fetch('/api/chi-nhanh').then(r => r.json()).then(d => setChiNhanhs(d))
    loadReport()
  }, [])

  const loadReport = () => {
    const params = new URLSearchParams()
    if (selCN) params.set('chiNhanh', selCN)
    if (tuNgay) params.set('tuNgay', tuNgay)
    if (denNgay) params.set('denNgay', denNgay)
    fetch(`/api/bao-cao?${params}`).then(r => r.json()).then(setData)
  }

  return (
    <div className="space-y-4">
      {/* Filter */}
      <div className="bg-white rounded-xl shadow p-4 flex flex-wrap gap-3 items-end">
        <div>
          <label className="text-xs text-gray-500 block mb-1">Chi nhánh</label>
          <select value={selCN} onChange={e => setSelCN(e.target.value)}
            className="border rounded px-3 py-1.5 text-sm">
            <option value="all">Toàn chuỗi</option>
            {chiNhanhs.map(c => <option key={c.MaChiNhanh} value={c.MaChiNhanh}>{c.TenChiNhanh}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Từ ngày</label>
          <input type="date" value={tuNgay} onChange={e => setTuNgay(e.target.value)}
            className="border rounded px-3 py-1.5 text-sm" />
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Đến ngày</label>
          <input type="date" value={denNgay} onChange={e => setDenNgay(e.target.value)}
            className="border rounded px-3 py-1.5 text-sm" />
        </div>
        <button onClick={loadReport}
          className="bg-red-600 text-white px-4 py-1.5 rounded text-sm hover:bg-red-700">
          📊 Xem báo cáo
        </button>
      </div>

      {data && (
        <>
          {/* KPI */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow p-5 text-center">
              <div className="text-3xl font-bold text-red-600">{FMT(data.tongDoanhThu)}</div>
              <div className="text-gray-500 text-sm mt-1">Tổng doanh thu</div>
            </div>
            <div className="bg-white rounded-xl shadow p-5 text-center">
              <div className="text-3xl font-bold text-blue-600">{data.soHoaDon}</div>
              <div className="text-gray-500 text-sm mt-1">Số hóa đơn</div>
            </div>
            <div className="bg-white rounded-xl shadow p-5 text-center">
              <div className="text-3xl font-bold text-green-600">{data.soHoaDon > 0 ? FMT(Math.round(data.tongDoanhThu / data.soHoaDon)) : '—'}</div>
              <div className="text-gray-500 text-sm mt-1">Giá trị TB / hóa đơn</div>
            </div>
          </div>

          {/* Doanh thu theo chi nhánh */}
          <div className="bg-white rounded-xl shadow p-4">
            <h3 className="font-bold text-gray-700 mb-3">🏪 Doanh thu theo chi nhánh</h3>
            {Object.entries(data.bcChiNhanh as Record<string, number>).map(([ten, dt]) => (
              <div key={ten} className="flex items-center gap-3 mb-2">
                <span className="text-sm text-gray-600 w-64 truncate">{ten}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                  <div className="bg-red-500 h-full rounded-full"
                    style={{ width: `${data.tongDoanhThu > 0 ? (dt / data.tongDoanhThu) * 100 : 0}%` }} />
                </div>
                <span className="text-sm font-bold text-red-600 w-28 text-right">{FMT(dt)}</span>
              </div>
            ))}
          </div>

          {/* Top món */}
          <div className="bg-white rounded-xl shadow p-4">
            <h3 className="font-bold text-gray-700 mb-3">🏆 Top 10 món bán chạy</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-2">#</th>
                  <th className="pb-2">Tên món</th>
                  <th className="pb-2 text-right">Số lượng</th>
                  <th className="pb-2 text-right">Doanh thu</th>
                </tr>
              </thead>
              <tbody>
                {data.topMon.map((m: any, i: number) => (
                  <tr key={m.ten} className="border-b last:border-0">
                    <td className="py-2 text-gray-400">{i + 1}</td>
                    <td className="py-2 font-medium">{m.ten}</td>
                    <td className="py-2 text-right">{m.soLuong}</td>
                    <td className="py-2 text-right text-red-600 font-bold">{FMT(m.doanhThu)}</td>
                  </tr>
                ))}
                {data.topMon.length === 0 && <tr><td colSpan={4} className="py-4 text-center text-gray-400">Chưa có dữ liệu</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
