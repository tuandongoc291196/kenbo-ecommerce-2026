'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

function fmt(n: number) {
  return Number(n || 0).toLocaleString('vi-VN') + ' ₫';
}

type AdminSection =
  | 'overview'
  | 'orders'
  | 'products'
  | 'members'
  | 'leads'
  | 'blogs'
  | 'reviews'
  | 'game'
  | 'users';

export default function AdminDashboardClient({
  currentAdmin
}: {
  currentAdmin: { id: number; username: string; role: string };
}) {
  const router = useRouter();
  const [section, setSection] = useState<AdminSection>('overview');
  const [orders, setOrders] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [blogs, setBlogs] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [gameSessions, setGameSessions] = useState<any[]>([]);
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [storage, setStorage] = useState<any>(null);
  const [msg, setMsg] = useState<{ text: string; type: 'ok' | 'bad' } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Forms state
  const [catForm, setCatForm] = useState({ id: '', name: '', sortOrder: 1 });
  const [pForm, setPForm] = useState({
    id: '',
    name: '',
    categoryId: 'xadu',
    price: 1500000,
    oldPrice: 1850000,
    imageUrl: '/uploads/products/xadu-full.webp',
    ageMin: 1,
    ageMax: 6,
    ageLabel: '1–6 tuổi',
    dimL: 120,
    dimW: 80,
    dimH: 110,
    safetyLoad: 'Khung gỗ tự nhiên chắc chắn, tải trọng 60kg',
    featureSummary: 'Đồ chơi gỗ vận động tự nhiên Kenbo',
    youtubeId: 'OQ0oeUd9brk',
    modelGlbUrl: '',
    modelUsdzUrl: '',
    popularity: 80,
    stockQty: 25,
    isActive: true
  });

  const [editingOrder, setEditingOrder] = useState<any | null>(null);
  const [newOrderForm, setNewOrderForm] = useState({
    customerPhone: '',
    customerName: '',
    province: 'TP. Hồ Chí Minh',
    shippingAddress: '',
    paymentMethod: 'COD',
    productId: 'xadu-full',
    quantity: 1,
    customerNote: ''
  });

  const [mForm, setMForm] = useState({
    id: '',
    fullName: '',
    email: '',
    gender: '',
    birthDate: '',
    province: '',
    district: '',
    ward: '',
    address: '',
    childAgeGroup: '',
    note: ''
  });

  const [lForm, setLForm] = useState({
    leadCode: '',
    parentName: '',
    zaloPhone: '',
    inquiryType: 'Tư vấn chọn mẫu & đo phòng',
    chatContext: '',
    status: 'NEW'
  });

  const [bForm, setBForm] = useState({
    id: '',
    title: '',
    category: 'goc-choi',
    targetAge: '1–6 tuổi',
    readTime: '4 phút đọc',
    author: 'Kenbo Team',
    coverImage: '/uploads/products/pikler-flex.webp',
    isFeatured: false,
    excerpt: '',
    takeawaysText: 'Gỗ tự nhiên an toàn, chừa vùng đệm 50 cm quanh khung.',
    relatedProductIdsText: 'xadu-full, pikler-tri',
    contentHtml: '<p>Nội dung chi tiết...</p>'
  });

  const [rForm, setRForm] = useState({
    id: 0,
    productId: 'xadu-full',
    reviewerName: '',
    reviewerSub: '',
    rating: 5,
    comment: '',
    isVerified: true
  });

  const [vForm, setVForm] = useState({
    code: '',
    title: '',
    discountType: 'FIXED_ORDER' as 'FIXED_SHIP' | 'PERCENT_ORDER' | 'FIXED_ORDER',
    discountValue: 100000,
    maxDiscountAmount: 100000,
    minOrderAmount: 0,
    requiredStars: 2,
    isActive: true
  });

  const [uForm, setUForm] = useState({
    id: 0,
    username: '',
    email: '',
    password: '',
    role: 'ADMIN' as 'ADMIN' | 'MEMBER',
    isActive: true
  });

  function notify(text: string, type: 'ok' | 'bad' = 'ok') {
    setMsg({ text, type });
    setTimeout(() => setMsg(null), 4500);
  }

  async function loadAdminData() {
    try {
      const [oRes, mRes, uRes, lRes, pRes, bRes, gRes, rRes] = await Promise.all([
        fetch('/api/v1/orders').then((r) => r.json()),
        fetch('/api/v1/members').then((r) => r.json()),
        fetch('/api/v1/users').then((r) => r.json()),
        fetch('/api/v1/leads').then((r) => r.json()),
        fetch('/api/v1/products?all=1').then((r) => r.json()),
        fetch('/api/v1/blogs').then((r) => r.json()),
        fetch('/api/v1/game?all=1').then((r) => r.json()),
        fetch('/api/v1/reviews').then((r) => r.json())
      ]);

      if (oRes.status === 401 || uRes.error?.includes('ADMIN')) {
        router.replace('/admin/login');
        return;
      }

      if (oRes.ok) setOrders(oRes.orders || []);
      if (mRes.ok) setMembers(mRes.members || []);
      if (uRes.ok) setUsers(uRes.users || []);
      if (lRes.ok) setLeads(lRes.leads || []);
      if (pRes.ok) {
        setProducts(pRes.products || []);
        setCategories(pRes.categories || []);
        setStorage(pRes.storage);
      }
      if (bRes.ok) setBlogs(bRes.posts || []);
      if (gRes.ok) {
        setGameSessions(gRes.sessions || []);
        setVouchers(gRes.vouchers || []);
        setReferrals(gRes.referrals || []);
      }
      if (rRes.ok) setReviews(rRes.reviews || []);
    } catch (e: any) {
      notify(e.message || 'Lỗi tải dữ liệu', 'bad');
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  async function handleLogout() {
    await fetch('/api/v1/auth/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' })
    });
    router.replace('/admin/login');
    router.refresh();
  }

  const totalRevenue = orders
    .filter((o) => o.orderStatus !== 'CANCELLED')
    .reduce((s, o) => s + Number(o.totalAmount || 0), 0);

  const q = searchTerm.trim().toLowerCase();

  const navItems: { id: AdminSection; label: string; count?: number }[] = [
    { id: 'overview', label: '📊 Tổng quan' },
    { id: 'orders', label: '📦 Đơn hàng', count: orders.length },
    { id: 'products', label: '🪵 Sản phẩm & Danh mục', count: products.length },
    { id: 'members', label: '👥 Khách hàng (Members)', count: members.length },
    { id: 'leads', label: '📲 Phiếu Zalo', count: leads.filter((l) => l.status === 'NEW').length },
    { id: 'blogs', label: '📖 Cẩm nang Blog', count: blogs.length },
    { id: 'reviews', label: '⭐ Đánh giá', count: reviews.length },
    { id: 'game', label: '🎮 Game & Vouchers', count: vouchers.length },
    { id: 'users', label: '🔐 Tài khoản & Admin', count: users.length }
  ];

  return (
    <div className="adm-shell">
      {/* SIDEBAR */}
      <aside className="adm-side">
        <Link className="adm-brand" href="/admin">
          <span className="dot">K</span>
          <div>
            <strong>KENBO ADMIN</strong>
            <small>DASHBOARD CRUD 3NF</small>
          </div>
        </Link>

        {navItems.map((it) => (
          <button
            key={it.id}
            className={`adm-nav-btn ${section === it.id ? 'on' : ''}`}
            onClick={() => {
              setSection(it.id);
              setSearchTerm('');
            }}
          >
            <span>{it.label}</span>
            {it.count !== undefined && <span className="adm-nav-cnt">{it.count}</span>}
          </button>
        ))}

        <div style={{ marginTop: 'auto', paddingTop: 14, borderTop: '1px solid rgba(255,248,231,.14)', display: 'grid', gap: 8 }}>
          <button
            className="adm-nav-btn"
            style={{ background: 'rgba(201,106,68,.28)', color: '#FFD8C8', justifyContent: 'center' }}
            onClick={handleLogout}
          >
            🚪 Đăng xuất ({currentAdmin.username})
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="adm-main">
        <header className="adm-top">
          <div>
            <h1 style={{ fontSize: '1.3rem' }}>
              {navItems.find((n) => n.id === section)?.label || 'Tổng quan'}
            </h1>
            <small style={{ color: 'var(--ink2)', fontWeight: 700 }}>
              Quản trị viên: <strong>{currentAdmin.username}</strong> ({currentAdmin.role}) ·{' '}
              <span style={{ color: storage?.mysqlConnected ? 'var(--sage-d)' : 'var(--clay)' }}>
                {storage?.engine || 'Đang kết nối MySQL...'}
              </span>
            </small>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm nhanh trong bảng..."
              style={{
                border: '1.5px solid var(--line)',
                borderRadius: 999,
                padding: '6px 14px',
                minHeight: '2.3rem',
                fontSize: '.86rem'
              }}
            />
            <button className="btn btn-ghost adm-btn-sm" onClick={loadAdminData}>
              ↻ Làm mới
            </button>
          </div>
        </header>

        <main className="adm-content">
          {msg && <div className={`verdict ${msg.type}`}>{msg.text}</div>}

          {/* SECTION 1: OVERVIEW */}
          {section === 'overview' && (
            <>
              <div className="adm-kpis">
                <div className="cell">
                  <div className="ic">💰</div>
                  <h3>Doanh thu thực</h3>
                  <div className="bigstat">{fmt(totalRevenue)}</div>
                  <p>{orders.filter((o) => o.orderStatus !== 'CANCELLED').length} đơn hợp lệ</p>
                </div>
                <div className="cell">
                  <div className="ic">📦</div>
                  <h3>Đơn hàng &amp; Members</h3>
                  <div className="bigstat">{orders.length} / {members.length}</div>
                  <p>Đơn hàng / Khách hàng SĐT</p>
                </div>
                <div className="cell">
                  <div className="ic">📲</div>
                  <h3>Phiếu Zalo mới</h3>
                  <div className="bigstat" style={{ color: 'var(--clay)' }}>
                    {leads.filter((l) => l.status === 'NEW').length}
                  </div>
                  <p>Trên tổng {leads.length} phiếu tư vấn</p>
                </div>
                <div className="cell">
                  <div className="ic">🎮</div>
                  <h3>Hộ chiếu Game Hero</h3>
                  <div className="bigstat">{gameSessions.length}</div>
                  <p>{vouchers.filter((v) => v.isActive).length} voucher đang mở</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
                <div className="cell">
                  <h3>Đơn hàng gần nhất</h3>
                  {orders.length === 0 ? (
                    <p style={{ marginTop: 8 }}>Chưa có đơn hàng nào.</p>
                  ) : (
                    <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
                      {orders.slice(0, 5).map((o) => (
                        <div key={o.orderCode} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px dashed var(--line)' }}>
                          <div>
                            <strong>#{o.orderCode}</strong> · {o.customerName || o.memberId}
                            <div style={{ fontSize: '.8rem', color: 'var(--ink2)' }}>{o.orderStatus} · {o.paymentMethod}</div>
                          </div>
                          <strong style={{ color: 'var(--clay)' }}>{fmt(o.totalAmount)}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="cell">
                  <h3>Cảnh báo Tồn kho &amp; Phiếu Zalo</h3>
                  <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
                    {products
                      .filter((p) => p.stockQty <= 10 || !p.isActive)
                      .slice(0, 5)
                      .map((p) => (
                        <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.88rem' }}>
                          <span>{p.name}</span>
                          <span style={{ color: 'var(--clay)', fontWeight: 800 }}>
                            {!p.isActive ? 'Đang ẩn' : `Còn ${p.stockQty}`}
                          </span>
                        </div>
                      ))}
                    {leads
                      .filter((l) => l.status === 'NEW')
                      .slice(0, 4)
                      .map((l) => (
                        <div key={l.leadCode} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.88rem', background: '#FFF8E7', padding: 8, borderRadius: 10 }}>
                          <span>📲 {l.parentName} ({l.zaloPhone})</span>
                          <button className="btn btn-sun adm-btn-sm" onClick={() => setSection('leads')}>
                            Xử lý
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* SECTION 2: ORDERS CRUD */}
          {section === 'orders' && (
            <>
              <div className="cell">
                <h3>+ Tạo đơn hàng mới từ Admin</h3>
                <form
                  className="co adm-form-grid"
                  style={{ marginTop: 10 }}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch('/api/v1/orders', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        customerPhone: newOrderForm.customerPhone,
                        customerName: newOrderForm.customerName,
                        province: newOrderForm.province,
                        shippingAddress: newOrderForm.shippingAddress,
                        paymentMethod: newOrderForm.paymentMethod,
                        customerNote: newOrderForm.customerNote,
                        items: [{ productId: newOrderForm.productId, quantity: Number(newOrderForm.quantity || 1) }]
                      })
                    }).then((r) => r.json());
                    if (res.ok) {
                      notify(`✓ Đã tạo đơn #${res.orderCode} thành công!`);
                      setNewOrderForm({ ...newOrderForm, customerPhone: '', customerName: '', shippingAddress: '', customerNote: '' });
                      loadAdminData();
                    } else {
                      notify(res.error || 'Lỗi tạo đơn', 'bad');
                    }
                  }}
                >
                  <label>
                    SĐT Khách (ID Member) *
                    <input required value={newOrderForm.customerPhone} onChange={(e) => setNewOrderForm({ ...newOrderForm, customerPhone: e.target.value })} placeholder="09xx..." />
                  </label>
                  <label>
                    Họ tên khách
                    <input value={newOrderForm.customerName} onChange={(e) => setNewOrderForm({ ...newOrderForm, customerName: e.target.value })} placeholder="Nguyễn Văn A" />
                  </label>
                  <label>
                    Sản phẩm *
                    <select value={newOrderForm.productId} onChange={(e) => setNewOrderForm({ ...newOrderForm, productId: e.target.value })}>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>{p.name} ({fmt(p.price)})</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Số lượng
                    <input type="number" min={1} value={newOrderForm.quantity} onChange={(e) => setNewOrderForm({ ...newOrderForm, quantity: Number(e.target.value) })} />
                  </label>
                  <label>
                    Tỉnh/Thành phố
                    <input value={newOrderForm.province} onChange={(e) => setNewOrderForm({ ...newOrderForm, province: e.target.value })} />
                  </label>
                  <label>
                    Địa chỉ giao hàng
                    <input value={newOrderForm.shippingAddress} onChange={(e) => setNewOrderForm({ ...newOrderForm, shippingAddress: e.target.value })} />
                  </label>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <button type="submit" className="btn btn-wood">Tạo đơn hàng vào MySQL</button>
                  </div>
                </form>
              </div>

              {editingOrder && (
                <div className="cell" style={{ borderColor: 'var(--sun)', background: '#FFFDF6' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3>✏️ Sửa chi tiết đơn #{editingOrder.orderCode}</h3>
                    <button className="btn btn-ghost adm-btn-sm" onClick={() => setEditingOrder(null)}>Đóng</button>
                  </div>
                  <form
                    className="co adm-form-grid"
                    style={{ marginTop: 10 }}
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const res = await fetch('/api/v1/orders', {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(editingOrder)
                      }).then((r) => r.json());
                      if (res.ok) {
                        notify(`✓ Đã cập nhật đơn #${editingOrder.orderCode}`);
                        setEditingOrder(null);
                        loadAdminData();
                      } else notify(res.error || 'Lỗi cập nhật', 'bad');
                    }}
                  >
                    <label>
                      Tên khách hàng
                      <input value={editingOrder.customerName || ''} onChange={(e) => setEditingOrder({ ...editingOrder, customerName: e.target.value })} />
                    </label>
                    <label>
                      Tỉnh/TP
                      <input value={editingOrder.province || ''} onChange={(e) => setEditingOrder({ ...editingOrder, province: e.target.value })} />
                    </label>
                    <label>
                      Địa chỉ giao
                      <input value={editingOrder.shippingAddress || ''} onChange={(e) => setEditingOrder({ ...editingOrder, shippingAddress: e.target.value })} />
                    </label>
                    <label>
                      Phí vận chuyển (VND)
                      <input type="number" value={editingOrder.shippingFee} onChange={(e) => setEditingOrder({ ...editingOrder, shippingFee: Number(e.target.value) })} />
                    </label>
                    <label>
                      Trạng thái đơn
                      <select value={editingOrder.orderStatus} onChange={(e) => setEditingOrder({ ...editingOrder, orderStatus: e.target.value })}>
                        <option value="PENDING">PENDING</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="SHIPPING">SHIPPING</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </label>
                    <label>
                      Trạng thái thanh toán
                      <select value={editingOrder.paymentStatus} onChange={(e) => setEditingOrder({ ...editingOrder, paymentStatus: e.target.value })}>
                        <option value="UNPAID">UNPAID</option>
                        <option value="PENDING_TRANSFER">PENDING_TRANSFER</option>
                        <option value="PAID">PAID</option>
                      </select>
                    </label>
                    <label style={{ gridColumn: '1 / -1' }}>
                      Ghi chú đơn
                      <input value={editingOrder.customerNote || ''} onChange={(e) => setEditingOrder({ ...editingOrder, customerNote: e.target.value })} />
                    </label>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <button type="submit" className="btn btn-wood">Lưu thay đổi đơn hàng</button>
                    </div>
                  </form>
                </div>
              )}

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Mã đơn</th>
                      <th>Khách hàng / Member</th>
                      <th>Sản phẩm</th>
                      <th>Tổng thu</th>
                      <th>Trạng thái</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders
                      .filter((o) => !q || o.orderCode.toLowerCase().includes(q) || o.memberId.includes(q) || (o.customerName || '').toLowerCase().includes(q))
                      .map((o) => (
                        <tr key={o.orderCode}>
                          <td>
                            <strong style={{ color: 'var(--wood-d)' }}>#{o.orderCode}</strong>
                            <div style={{ fontSize: '.75rem', color: 'var(--ink2)' }}>{o.paymentMethod} · {o.paymentStatus}</div>
                          </td>
                          <td>
                            <strong>{o.customerName || 'Chưa điền tên'}</strong>
                            <div style={{ fontSize: '.78rem', color: 'var(--ink2)' }}>{o.memberId} · {o.province || '—'}</div>
                          </td>
                          <td>
                            {(o.items || []).map((it: any, i: number) => (
                              <div key={i} style={{ fontSize: '.82rem' }}>{it.productName} × {it.quantity}</div>
                            ))}
                          </td>
                          <td>
                            <strong style={{ color: 'var(--clay)' }}>{fmt(o.totalAmount)}</strong>
                            {o.voucherCode && <div style={{ fontSize: '.74rem', color: 'var(--sage-d)' }}>🎟️ {o.voucherCode}</div>}
                          </td>
                          <td>
                            <select
                              value={o.orderStatus}
                              onChange={async (e) => {
                                await fetch('/api/v1/orders', {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ orderCode: o.orderCode, orderStatus: e.target.value })
                                });
                                notify(`Đã đổi trạng thái #${o.orderCode} → ${e.target.value}`);
                                loadAdminData();
                              }}
                              className="sortsel"
                              style={{ minHeight: '2rem', padding: '4px 10px', fontSize: '.8rem' }}
                            >
                              <option value="PENDING">PENDING</option>
                              <option value="CONFIRMED">CONFIRMED</option>
                              <option value="SHIPPING">SHIPPING</option>
                              <option value="COMPLETED">COMPLETED</option>
                              <option value="CANCELLED">CANCELLED</option>
                            </select>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button className="btn btn-ghost adm-btn-sm" onClick={() => setEditingOrder({ ...o })}>Sửa</button>
                              <button
                                className="btn btn-ghost adm-btn-sm"
                                style={{ color: 'var(--clay)', borderColor: '#E8A07E' }}
                                onClick={async () => {
                                  if (!confirm(`Xóa đơn hàng #${o.orderCode}?`)) return;
                                  const res = await fetch(`/api/v1/orders?orderCode=${encodeURIComponent(o.orderCode)}`, { method: 'DELETE' }).then((r) => r.json());
                                  if (res.ok) {
                                    notify(`Đã xóa đơn #${o.orderCode}`);
                                    loadAdminData();
                                  } else notify(res.error || 'Lỗi xóa', 'bad');
                                }}
                              >
                                Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* SECTION 3: PRODUCTS & CATEGORIES CRUD */}
          {section === 'products' && (
            <>
              <div className="cell">
                <h3>+ Thêm / Cập nhật Danh mục sản phẩm</h3>
                <form
                  className="co adm-form-grid"
                  style={{ marginTop: 10 }}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch('/api/v1/products', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ action: 'upsert_category', ...catForm })
                    }).then((r) => r.json());
                    if (res.ok) {
                      notify(`✓ Đã lưu danh mục "${res.category.name}"`);
                      setCatForm({ id: '', name: '', sortOrder: 1 });
                      loadAdminData();
                    } else notify(res.error || 'Lỗi lưu danh mục', 'bad');
                  }}
                >
                  <label>
                    Mã danh mục *
                    <input required value={catForm.id} onChange={(e) => setCatForm({ ...catForm, id: e.target.value })} placeholder="VD: xadu" />
                  </label>
                  <label>
                    Tên danh mục *
                    <input required value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} placeholder="VD: Xà đu đa năng" />
                  </label>
                  <label>
                    Thứ tự hiển thị
                    <input type="number" value={catForm.sortOrder} onChange={(e) => setCatForm({ ...catForm, sortOrder: Number(e.target.value) })} />
                  </label>
                  <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button type="submit" className="btn btn-sun adm-btn-sm">Lưu Danh mục</button>
                    {categories.map((c) => (
                      <span key={c.id} className="cpchip" style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                        <span onClick={() => setCatForm(c)} style={{ cursor: 'pointer' }}>{c.name} ({c.id})</span>
                        <button
                          type="button"
                          style={{ border: 'none', background: 'none', color: 'var(--clay)', fontWeight: 900, minHeight: 'auto', padding: 0 }}
                          onClick={async () => {
                            const res = await fetch(`/api/v1/products?categoryId=${encodeURIComponent(c.id)}`, { method: 'DELETE' }).then((r) => r.json());
                            if (res.ok) {
                              notify(`Đã xóa danh mục ${c.id}`);
                              loadAdminData();
                            } else notify(res.error || 'Không thể xóa', 'bad');
                          }}
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                </form>
              </div>

              <div className="cell">
                <h3>{products.some((x) => x.id === pForm.id) ? `✏️ Sửa sản phẩm: ${pForm.id}` : '+ Thêm Sản phẩm mới'}</h3>
                <form
                  className="co adm-form-grid"
                  style={{ marginTop: 10 }}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch('/api/v1/products', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(pForm)
                    }).then((r) => r.json());
                    if (res.ok) {
                      notify(`✓ Đã lưu sản phẩm "${res.product.name}" vào MySQL!`);
                      loadAdminData();
                    } else notify(res.error || 'Lỗi lưu sản phẩm', 'bad');
                  }}
                >
                  <label>
                    Slug ID *
                    <input required value={pForm.id} onChange={(e) => setPForm({ ...pForm, id: e.target.value })} placeholder="pikler-combo-2026" />
                  </label>
                  <label>
                    Tên sản phẩm *
                    <input required value={pForm.name} onChange={(e) => setPForm({ ...pForm, name: e.target.value })} />
                  </label>
                  <label>
                    Danh mục
                    <select value={pForm.categoryId} onChange={(e) => setPForm({ ...pForm, categoryId: e.target.value })}>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Giá bán (VND)
                    <input type="number" value={pForm.price} onChange={(e) => setPForm({ ...pForm, price: Number(e.target.value) })} />
                  </label>
                  <label>
                    Giá niêm yết gốc (VND)
                    <input type="number" value={pForm.oldPrice} onChange={(e) => setPForm({ ...pForm, oldPrice: Number(e.target.value) })} />
                  </label>
                  <label>
                    Tồn kho (stockQty)
                    <input type="number" value={pForm.stockQty} onChange={(e) => setPForm({ ...pForm, stockQty: Number(e.target.value) })} />
                  </label>
                  <label>
                    Dài × Rộng × Cao VR (cm)
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input type="number" value={pForm.dimL} onChange={(e) => setPForm({ ...pForm, dimL: Number(e.target.value) })} />
                      <input type="number" value={pForm.dimW} onChange={(e) => setPForm({ ...pForm, dimW: Number(e.target.value) })} />
                      <input type="number" value={pForm.dimH} onChange={(e) => setPForm({ ...pForm, dimH: Number(e.target.value) })} />
                    </div>
                  </label>
                  <label>
                    Nhãn độ tuổi (VD: 1–6 tuổi)
                    <input value={pForm.ageLabel} onChange={(e) => setPForm({ ...pForm, ageLabel: e.target.value })} />
                  </label>
                  <label>
                    Ảnh sản phẩm (URL)
                    <input value={pForm.imageUrl} onChange={(e) => setPForm({ ...pForm, imageUrl: e.target.value })} />
                  </label>
                  <label>
                    YouTube Video ID
                    <input value={pForm.youtubeId} onChange={(e) => setPForm({ ...pForm, youtubeId: e.target.value })} />
                  </label>
                  <label>
                    URL File 3D (.glb)
                    <input value={pForm.modelGlbUrl || ''} onChange={(e) => setPForm({ ...pForm, modelGlbUrl: e.target.value })} placeholder="/models/xadu.glb (tùy chọn)" />
                  </label>
                  <label>
                    URL File AR iOS (.usdz)
                    <input value={pForm.modelUsdzUrl || ''} onChange={(e) => setPForm({ ...pForm, modelUsdzUrl: e.target.value })} placeholder="/models/xadu.usdz (tùy chọn)" />
                  </label>
                  <label>
                    Tải trọng / An toàn
                    <input value={pForm.safetyLoad} onChange={(e) => setPForm({ ...pForm, safetyLoad: e.target.value })} />
                  </label>
                  <label>
                    Trạng thái hiển thị
                    <select value={pForm.isActive ? '1' : '0'} onChange={(e) => setPForm({ ...pForm, isActive: e.target.value === '1' })}>
                      <option value="1">Đang bán (Hiển thị)</option>
                      <option value="0">Tạm ẩn</option>
                    </select>
                  </label>
                  <label style={{ gridColumn: '1 / -1' }}>
                    Mô tả ngắn tính năng
                    <input value={pForm.featureSummary} onChange={(e) => setPForm({ ...pForm, featureSummary: e.target.value })} />
                  </label>
                  <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
                    <button type="submit" className="btn btn-wood">Lưu Sản phẩm vào MySQL</button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() =>
                        setPForm({
                          id: '',
                          name: '',
                          categoryId: 'xadu',
                          price: 1500000,
                          oldPrice: 1850000,
                          imageUrl: '/uploads/products/xadu-full.webp',
                          ageMin: 1,
                          ageMax: 6,
                          ageLabel: '1–6 tuổi',
                          dimL: 120,
                          dimW: 80,
                          dimH: 110,
                          safetyLoad: 'Khung gỗ tự nhiên chắc chắn, tải trọng 60kg',
                          featureSummary: 'Đồ chơi gỗ vận động tự nhiên Kenbo',
                          youtubeId: '',
                          modelGlbUrl: '',
                          modelUsdzUrl: '',
                          popularity: 80,
                          stockQty: 25,
                          isActive: true
                        })
                      }
                    >
                      Làm mới form
                    </button>
                  </div>
                </form>
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Sản phẩm</th>
                      <th>Danh mục</th>
                      <th>Giá bán</th>
                      <th>VR (D×R×C)</th>
                      <th>Kho</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products
                      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q))
                      .map((p) => (
                        <tr key={p.id}>
                          <td>
                            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                              <img src={p.imageUrl} alt={p.name} style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'cover' }} />
                              <div>
                                <strong>{p.name}</strong>
                                <div style={{ fontSize: '.76rem', color: 'var(--ink2)' }}>{p.id} · {p.isActive ? 'Hiển thị' : 'Đang ẩn'}</div>
                              </div>
                            </div>
                          </td>
                          <td>{p.categoryName}</td>
                          <td><strong style={{ color: 'var(--clay)' }}>{fmt(p.price)}</strong></td>
                          <td>{p.dimL}×{p.dimW}×{p.dimH} cm</td>
                          <td>{p.stockQty}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button className="btn btn-ghost adm-btn-sm" onClick={() => setPForm(p)}>Sửa</button>
                              <button
                                className="btn btn-ghost adm-btn-sm"
                                style={{ color: 'var(--clay)', borderColor: '#E8A07E' }}
                                onClick={async () => {
                                  if (!confirm(`Xóa sản phẩm "${p.name}"?`)) return;
                                  const res = await fetch(`/api/v1/products?id=${encodeURIComponent(p.id)}`, { method: 'DELETE' }).then((r) => r.json());
                                  if (res.ok) {
                                    notify(`Đã xóa sản phẩm ${p.id}`);
                                    loadAdminData();
                                  } else notify(res.error || 'Không thể xóa', 'bad');
                                }}
                              >
                                Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* SECTION 4: MEMBERS CRUD */}
          {section === 'members' && (
            <>
              <div className="cell">
                <h3>+ Thêm / Cập nhật Khách hàng (Member ID = SĐT)</h3>
                <form
                  className="co adm-form-grid"
                  style={{ marginTop: 10 }}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch('/api/v1/members', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(mForm)
                    }).then((r) => r.json());
                    if (res.ok) {
                      notify(`✓ Đã lưu Member ${res.member.id}`);
                      setMForm({ id: '', fullName: '', email: '', gender: '', birthDate: '', province: '', district: '', ward: '', address: '', childAgeGroup: '', note: '' });
                      loadAdminData();
                    } else notify(res.error || 'Lỗi lưu Member', 'bad');
                  }}
                >
                  <label>SĐT (ID Member) *<input required value={mForm.id} onChange={(e) => setMForm({ ...mForm, id: e.target.value })} placeholder="09xx..." /></label>
                  <label>Họ và tên<input value={mForm.fullName} onChange={(e) => setMForm({ ...mForm, fullName: e.target.value })} /></label>
                  <label>Email<input type="email" value={mForm.email} onChange={(e) => setMForm({ ...mForm, email: e.target.value })} /></label>
                  <label>Tỉnh / Thành phố<input value={mForm.province} onChange={(e) => setMForm({ ...mForm, province: e.target.value })} /></label>
                  <label>Quận / Huyện<input value={mForm.district} onChange={(e) => setMForm({ ...mForm, district: e.target.value })} /></label>
                  <label>Độ tuổi bé<input value={mForm.childAgeGroup} onChange={(e) => setMForm({ ...mForm, childAgeGroup: e.target.value })} placeholder="VD: 2–4 tuổi" /></label>
                  <label style={{ gridColumn: '1 / -1' }}>Địa chỉ chi tiết<input value={mForm.address} onChange={(e) => setMForm({ ...mForm, address: e.target.value })} /></label>
                  <div style={{ gridColumn: '1 / -1' }}><button type="submit" className="btn btn-wood">Lưu Member vào MySQL</button></div>
                </form>
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>SĐT (Member ID)</th>
                      <th>Họ tên &amp; Email</th>
                      <th>Địa chỉ</th>
                      <th>Đơn hàng / Chi tiêu</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members
                      .filter((m) => !q || m.id.includes(q) || (m.fullName || '').toLowerCase().includes(q))
                      .map((m) => (
                        <tr key={m.id}>
                          <td><strong style={{ color: 'var(--wood-d)' }}>{m.id}</strong></td>
                          <td>
                            <strong>{m.fullName || '—'}</strong>
                            <div style={{ fontSize: '.78rem', color: 'var(--ink2)' }}>{m.email || '—'} · Bé: {m.childAgeGroup || '—'}</div>
                          </td>
                          <td>{m.address || '—'}{m.province ? `, ${m.province}` : ''}</td>
                          <td><strong>{m.totalOrders} đơn</strong> · <span style={{ color: 'var(--clay)', fontWeight: 800 }}>{fmt(m.totalSpent)}</span></td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                className="btn btn-ghost adm-btn-sm"
                                onClick={() =>
                                  setMForm({
                                    id: m.id,
                                    fullName: m.fullName || '',
                                    email: m.email || '',
                                    gender: m.gender || '',
                                    birthDate: m.birthDate || '',
                                    province: m.province || '',
                                    district: m.district || '',
                                    ward: m.ward || '',
                                    address: m.address || '',
                                    childAgeGroup: m.childAgeGroup || '',
                                    note: m.note || ''
                                  })
                                }
                              >
                                Sửa
                              </button>
                              <button
                                className="btn btn-ghost adm-btn-sm"
                                style={{ color: 'var(--clay)', borderColor: '#E8A07E' }}
                                onClick={async () => {
                                  if (!confirm(`Xóa Member ${m.id}?`)) return;
                                  const res = await fetch(`/api/v1/members?id=${encodeURIComponent(m.id)}`, { method: 'DELETE' }).then((r) => r.json());
                                  if (res.ok) {
                                    notify(`Đã xóa Member ${m.id}`);
                                    loadAdminData();
                                  } else notify(res.error || 'Không thể xóa', 'bad');
                                }}
                              >
                                Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* SECTION 5: ZALO LEADS CRUD */}
          {section === 'leads' && (
            <>
              <div className="cell">
                <h3>{lForm.leadCode ? `✏️ Sửa phiếu Zalo ${lForm.leadCode}` : '+ Tạo Phiếu tư vấn Zalo mới'}</h3>
                <form
                  className="co adm-form-grid"
                  style={{ marginTop: 10 }}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const isEdit = Boolean(lForm.leadCode);
                    const res = await fetch('/api/v1/leads', {
                      method: isEdit ? 'PATCH' : 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(lForm)
                    }).then((r) => r.json());
                    if (res.ok) {
                      notify(`✓ Đã lưu phiếu Zalo ${res.lead.leadCode}`);
                      setLForm({ leadCode: '', parentName: '', zaloPhone: '', inquiryType: 'Tư vấn chọn mẫu & đo phòng', chatContext: '', status: 'NEW' });
                      loadAdminData();
                    } else notify(res.error || 'Lỗi lưu phiếu', 'bad');
                  }}
                >
                  <label>Tên phụ huynh *<input required value={lForm.parentName} onChange={(e) => setLForm({ ...lForm, parentName: e.target.value })} /></label>
                  <label>SĐT Zalo *<input required value={lForm.zaloPhone} onChange={(e) => setLForm({ ...lForm, zaloPhone: e.target.value })} /></label>
                  <label>
                    Trạng thái
                    <select value={lForm.status} onChange={(e) => setLForm({ ...lForm, status: e.target.value })}>
                      <option value="NEW">NEW (Chờ gọi)</option>
                      <option value="CONTACTED">CONTACTED (Đã gọi)</option>
                      <option value="CONVERTED">CONVERTED (Đã chốt đơn)</option>
                      <option value="CLOSED">CLOSED (Đóng)</option>
                    </select>
                  </label>
                  <label style={{ gridColumn: '1 / -1' }}>Nhu cầu tư vấn<input value={lForm.inquiryType} onChange={(e) => setLForm({ ...lForm, inquiryType: e.target.value })} /></label>
                  <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
                    <button type="submit" className="btn btn-wood">Lưu phiếu Zalo</button>
                    {lForm.leadCode && (
                      <button type="button" className="btn btn-ghost" onClick={() => setLForm({ leadCode: '', parentName: '', zaloPhone: '', inquiryType: 'Tư vấn chọn mẫu & đo phòng', chatContext: '', status: 'NEW' })}>
                        Hủy sửa
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Mã phiếu</th>
                      <th>Phụ huynh / SĐT</th>
                      <th>Nhu cầu</th>
                      <th>Trạng thái</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads
                      .filter((l) => !q || l.leadCode.toLowerCase().includes(q) || l.parentName.toLowerCase().includes(q) || l.zaloPhone.includes(q))
                      .map((l) => (
                        <tr key={l.leadCode}>
                          <td><strong>{l.leadCode}</strong></td>
                          <td>
                            <strong>{l.parentName}</strong>
                            <div style={{ fontSize: '.78rem', color: 'var(--clay)', fontWeight: 800 }}>{l.zaloPhone}</div>
                          </td>
                          <td>
                            {l.inquiryType}
                            {l.chatContext && <div style={{ fontSize: '.75rem', color: 'var(--ink2)' }}>{l.chatContext}</div>}
                          </td>
                          <td>
                            <span className="adm-badge" style={{ background: l.status === 'NEW' ? '#FFF3D1' : '#F2F7E3', color: l.status === 'NEW' ? '#7A5510' : '#44542A' }}>
                              {l.status}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button className="btn btn-ghost adm-btn-sm" onClick={() => setLForm(l)}>Sửa</button>
                              <button
                                className="btn btn-ghost adm-btn-sm"
                                style={{ color: 'var(--clay)', borderColor: '#E8A07E' }}
                                onClick={async () => {
                                  if (!confirm(`Xóa phiếu ${l.leadCode}?`)) return;
                                  const res = await fetch(`/api/v1/leads?leadCode=${encodeURIComponent(l.leadCode)}`, { method: 'DELETE' }).then((r) => r.json());
                                  if (res.ok) {
                                    notify(`Đã xóa phiếu ${l.leadCode}`);
                                    loadAdminData();
                                  }
                                }}
                              >
                                Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* SECTION 6: BLOGS CRUD */}
          {section === 'blogs' && (
            <>
              <div className="cell">
                <h3>{blogs.some((b) => b.id === bForm.id) ? `✏️ Sửa bài viết: ${bForm.id}` : '+ Đăng bài viết Cẩm nang Blog'}</h3>
                <form
                  className="co adm-form-grid"
                  style={{ marginTop: 10 }}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const takeaways = bForm.takeawaysText
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean);
                    const relatedProductIds = bForm.relatedProductIdsText
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean);
                    const res = await fetch('/api/v1/blogs', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ ...bForm, takeaways, relatedProductIds })
                    }).then((r) => r.json());
                    if (res.ok) {
                      notify(`✓ Đã lưu bài viết "${res.post.title}"`);
                      loadAdminData();
                    } else notify(res.error || 'Lỗi lưu bài viết', 'bad');
                  }}
                >
                  <label>Slug bài viết *<input required value={bForm.id} onChange={(e) => setBForm({ ...bForm, id: e.target.value })} placeholder="kinh-nghiem-chon-xadu" /></label>
                  <label>Tiêu đề bài viết *<input required value={bForm.title} onChange={(e) => setBForm({ ...bForm, title: e.target.value })} /></label>
                  <label>
                    Chuyên mục
                    <select value={bForm.category} onChange={(e) => setBForm({ ...bForm, category: e.target.value })}>
                      <option value="goc-choi">Góc chơi chung cư</option>
                      <option value="van-dong">Vận động theo độ tuổi</option>
                      <option value="montessori">Giáo dục Montessori</option>
                      <option value="lap-rap">Lắp ráp &amp; Bảo quản</option>
                    </select>
                  </label>
                  <label>Độ tuổi mục tiêu<input value={bForm.targetAge} onChange={(e) => setBForm({ ...bForm, targetAge: e.target.value })} /></label>
                  <label>Thời gian đọc<input value={bForm.readTime} onChange={(e) => setBForm({ ...bForm, readTime: e.target.value })} /></label>
                  <label>Tác giả<input value={bForm.author} onChange={(e) => setBForm({ ...bForm, author: e.target.value })} /></label>
                  <label>Ảnh bìa (URL)<input value={bForm.coverImage} onChange={(e) => setBForm({ ...bForm, coverImage: e.target.value })} /></label>
                  <label>ID Sản phẩm liên quan (cách dấu phẩy)<input value={bForm.relatedProductIdsText} onChange={(e) => setBForm({ ...bForm, relatedProductIdsText: e.target.value })} /></label>
                  <label>
                    Bài nổi bật
                    <select value={bForm.isFeatured ? '1' : '0'} onChange={(e) => setBForm({ ...bForm, isFeatured: e.target.value === '1' })}>
                      <option value="0">Bài thường</option>
                      <option value="1">Nổi bật trang chủ</option>
                    </select>
                  </label>
                  <label style={{ gridColumn: '1 / -1' }}>Tóm tắt ngắn (Excerpt)<input value={bForm.excerpt} onChange={(e) => setBForm({ ...bForm, excerpt: e.target.value })} /></label>
                  <label style={{ gridColumn: '1 / -1' }}>Điểm chính (mỗi dòng 1 ý)<textarea rows={3} value={bForm.takeawaysText} onChange={(e) => setBForm({ ...bForm, takeawaysText: e.target.value })} /></label>
                  <label style={{ gridColumn: '1 / -1' }}>Nội dung HTML<textarea rows={5} value={bForm.contentHtml} onChange={(e) => setBForm({ ...bForm, contentHtml: e.target.value })} /></label>
                  <div style={{ gridColumn: '1 / -1' }}><button type="submit" className="btn btn-wood">Lưu Bài viết Blog</button></div>
                </form>
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Tiêu đề &amp; Slug</th>
                      <th>Chuyên mục</th>
                      <th>SP liên kết</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {blogs
                      .filter((b) => !q || b.title.toLowerCase().includes(q) || b.id.toLowerCase().includes(q))
                      .map((b) => (
                        <tr key={b.id}>
                          <td>
                            <strong>{b.title}</strong>
                            <div style={{ fontSize: '.76rem', color: 'var(--ink2)' }}>/{b.id} · {b.readTime}</div>
                          </td>
                          <td>{b.categoryName}</td>
                          <td>{(b.relatedProductIds || []).join(', ')}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                className="btn btn-ghost adm-btn-sm"
                                onClick={() =>
                                  setBForm({
                                    id: b.id,
                                    title: b.title,
                                    category: b.category,
                                    targetAge: b.targetAge,
                                    readTime: b.readTime,
                                    author: b.author,
                                    coverImage: b.coverImage,
                                    isFeatured: b.isFeatured,
                                    excerpt: b.excerpt,
                                    takeawaysText: (b.takeaways || []).join('\n'),
                                    relatedProductIdsText: (b.relatedProductIds || []).join(', '),
                                    contentHtml: b.contentHtml
                                  })
                                }
                              >
                                Sửa
                              </button>
                              <button
                                className="btn btn-ghost adm-btn-sm"
                                style={{ color: 'var(--clay)', borderColor: '#E8A07E' }}
                                onClick={async () => {
                                  if (!confirm(`Xóa bài viết "${b.title}"?`)) return;
                                  const res = await fetch(`/api/v1/blogs?id=${encodeURIComponent(b.id)}`, { method: 'DELETE' }).then((r) => r.json());
                                  if (res.ok) {
                                    notify(`Đã xóa bài viết ${b.id}`);
                                    loadAdminData();
                                  }
                                }}
                              >
                                Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* SECTION 7: REVIEWS CRUD */}
          {section === 'reviews' && (
            <>
              <div className="cell">
                <h3>{rForm.id ? `✏️ Sửa đánh giá #${rForm.id}` : '+ Thêm Đánh giá phụ huynh mới'}</h3>
                <form
                  className="co adm-form-grid"
                  style={{ marginTop: 10 }}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch('/api/v1/reviews', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(rForm)
                    }).then((r) => r.json());
                    if (res.ok) {
                      notify('✓ Đã lưu đánh giá vào MySQL!');
                      setRForm({ id: 0, productId: 'xadu-full', reviewerName: '', reviewerSub: '', rating: 5, comment: '', isVerified: true });
                      loadAdminData();
                    } else notify(res.error || 'Lỗi lưu đánh giá', 'bad');
                  }}
                >
                  <label>
                    Sản phẩm
                    <select value={rForm.productId} onChange={(e) => setRForm({ ...rForm, productId: e.target.value })}>
                      <option value="">Đánh giá chung</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </label>
                  <label>Tên phụ huynh *<input required value={rForm.reviewerName} onChange={(e) => setRForm({ ...rForm, reviewerName: e.target.value })} placeholder="Mẹ Minh Anh" /></label>
                  <label>Thông tin bé / Khu vực<input required value={rForm.reviewerSub} onChange={(e) => setRForm({ ...rForm, reviewerSub: e.target.value })} placeholder="Bé Bắp (3 tuổi) – TP.HCM" /></label>
                  <label style={{ gridColumn: '1 / -1' }}>Nội dung đánh giá *<textarea required rows={2} value={rForm.comment} onChange={(e) => setRForm({ ...rForm, comment: e.target.value })} /></label>
                  <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
                    <button type="submit" className="btn btn-wood">Lưu Đánh giá</button>
                    {rForm.id > 0 && (
                      <button type="button" className="btn btn-ghost" onClick={() => setRForm({ id: 0, productId: 'xadu-full', reviewerName: '', reviewerSub: '', rating: 5, comment: '', isVerified: true })}>
                        Hủy sửa
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Phụ huynh</th>
                      <th>Sản phẩm</th>
                      <th>Nội dung</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviews.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <strong>{r.reviewerName}</strong>
                          <div style={{ fontSize: '.76rem', color: 'var(--ink2)' }}>{r.reviewerSub}</div>
                        </td>
                        <td>{r.productId || 'Chung'}</td>
                        <td style={{ maxWidth: 420 }}>{r.comment}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-ghost adm-btn-sm" onClick={() => setRForm({ ...r, productId: r.productId || '' })}>Sửa</button>
                            <button
                              className="btn btn-ghost adm-btn-sm"
                              style={{ color: 'var(--clay)', borderColor: '#E8A07E' }}
                              onClick={async () => {
                                if (!confirm('Xóa đánh giá này?')) return;
                                await fetch(`/api/v1/reviews?id=${r.id}`, { method: 'DELETE' });
                                notify('Đã xóa đánh giá');
                                loadAdminData();
                              }}
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* SECTION 8: GAME & VOUCHERS CRUD */}
          {section === 'game' && (
            <>
              <div className="cell">
                <h3>+ Thêm / Sửa Mã Voucher Game Kenbo Hero</h3>
                <form
                  className="co adm-form-grid"
                  style={{ marginTop: 10 }}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch('/api/v1/game', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ action: 'upsert_voucher', ...vForm })
                    }).then((r) => r.json());
                    if (res.ok) {
                      notify(`✓ Đã lưu Voucher ${res.voucher.code}`);
                      setVForm({ code: '', title: '', discountType: 'FIXED_ORDER', discountValue: 100000, maxDiscountAmount: 100000, minOrderAmount: 0, requiredStars: 2, isActive: true });
                      loadAdminData();
                    } else notify(res.error || 'Lỗi lưu Voucher', 'bad');
                  }}
                >
                  <label>Mã Code *<input required value={vForm.code} onChange={(e) => setVForm({ ...vForm, code: e.target.value.toUpperCase() })} placeholder="KENBO200K" /></label>
                  <label>Tên hiển thị *<input required value={vForm.title} onChange={(e) => setVForm({ ...vForm, title: e.target.value })} /></label>
                  <label>
                    Loại giảm giá
                    <select value={vForm.discountType} onChange={(e) => setVForm({ ...vForm, discountType: e.target.value as any })}>
                      <option value="FIXED_ORDER">Giảm tiền đơn (FIXED_ORDER)</option>
                      <option value="PERCENT_ORDER">Giảm % đơn (PERCENT_ORDER)</option>
                      <option value="FIXED_SHIP">Giảm phí ship (FIXED_SHIP)</option>
                    </select>
                  </label>
                  <label>Giá trị giảm (₫ hoặc %)<input type="number" value={vForm.discountValue} onChange={(e) => setVForm({ ...vForm, discountValue: Number(e.target.value) })} /></label>
                  <label>Giảm tối đa (VND)<input type="number" value={vForm.maxDiscountAmount} onChange={(e) => setVForm({ ...vForm, maxDiscountAmount: Number(e.target.value) })} /></label>
                  <label>Số sao mở khóa<input type="number" value={vForm.requiredStars} onChange={(e) => setVForm({ ...vForm, requiredStars: Number(e.target.value) })} /></label>
                  <div style={{ gridColumn: '1 / -1' }}><button type="submit" className="btn btn-wood">Lưu Voucher</button></div>
                </form>
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Mã Voucher</th>
                      <th>Mô tả</th>
                      <th>Loại / Giá trị</th>
                      <th>Mốc sao</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vouchers.map((v) => (
                      <tr key={v.code}>
                        <td><strong style={{ color: 'var(--wood-d)' }}>{v.code}</strong></td>
                        <td>{v.title}</td>
                        <td>{v.discountType} · {v.discountValue} (tối đa {fmt(v.maxDiscountAmount)})</td>
                        <td>{v.requiredStars} ⭐ · {v.isActive ? 'Bật' : 'Tắt'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-ghost adm-btn-sm" onClick={() => setVForm(v)}>Sửa</button>
                            <button
                              className="btn btn-ghost adm-btn-sm"
                              style={{ color: 'var(--clay)', borderColor: '#E8A07E' }}
                              onClick={async () => {
                                if (!confirm(`Xóa Voucher ${v.code}?`)) return;
                                await fetch(`/api/v1/game?voucherCode=${encodeURIComponent(v.code)}`, { method: 'DELETE' });
                                notify(`Đã xóa Voucher ${v.code}`);
                                loadAdminData();
                              }}
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="cell">
                <h3>🪪 Hồ sơ Game Kenbo Hero ({gameSessions.length} phiên · {referrals.length} lượt Referral)</h3>
                <div className="adm-table-wrap" style={{ marginTop: 10 }}>
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Bé / Mã khôi phục</th>
                        <th>SĐT Phụ huynh</th>
                        <th>Sao / Thắng</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {gameSessions.map((g) => (
                        <tr key={g.sessionKey}>
                          <td>
                            <strong>{g.childNickname || 'Bé chưa đặt tên'}</strong> · {g.continueCode}
                            <div style={{ fontSize: '.76rem', color: 'var(--ink2)' }}>Ref: {g.referralCode} · Cao {g.childHeightCm}cm</div>
                          </td>
                          <td>{g.parentPhone || '—'}</td>
                          <td><strong style={{ color: 'var(--clay)' }}>{g.stars} ⭐</strong> · {g.swingWins} thắng</td>
                          <td>
                            <button
                              className="btn btn-ghost adm-btn-sm"
                              style={{ color: 'var(--clay)', borderColor: '#E8A07E' }}
                              onClick={async () => {
                                if (!confirm(`Xóa phiên chơi ${g.sessionKey}?`)) return;
                                await fetch(`/api/v1/game?sessionKey=${encodeURIComponent(g.sessionKey)}`, { method: 'DELETE' });
                                notify(`Đã xóa phiên ${g.sessionKey}`);
                                loadAdminData();
                              }}
                            >
                              Xóa
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* SECTION 9: USERS & MEMBERS CRUD */}
          {section === 'users' && (
            <>
              <div className="cell">
                <h3>{uForm.id ? `✏️ Sửa tài khoản #${uForm.id}` : '+ Tạo tài khoản Thành viên (MEMBER) mới'}</h3>
                <form
                  className="co adm-form-grid"
                  style={{ marginTop: 10 }}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch('/api/v1/users', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(uForm)
                    }).then((r) => r.json());
                    if (res.ok) {
                      notify(`✓ Đã lưu tài khoản "${res.user.username}" (${res.user.role})`);
                      setUForm({ id: 0, username: '', email: '', password: '', role: 'MEMBER', isActive: true });
                      loadAdminData();
                    } else notify(res.error || 'Lỗi lưu tài khoản', 'bad');
                  }}
                >
                  <label>Username / SĐT *<input required value={uForm.username} onChange={(e) => setUForm({ ...uForm, username: e.target.value })} placeholder="09xx..." /></label>
                  <label>Email<input type="email" value={uForm.email} onChange={(e) => setUForm({ ...uForm, email: e.target.value })} placeholder="member@example.com" /></label>
                  <label>
                    Mật khẩu {uForm.id ? '(Để trống nếu giữ nguyên)' : '(Khuyến nghị >= 6 ký tự)'}
                    <input type="password" value={uForm.password} onChange={(e) => setUForm({ ...uForm, password: e.target.value })} placeholder="••••••••" />
                  </label>
                  <label>
                    Quyền (Role)
                    <select
                      value={uForm.role}
                      disabled={uForm.id === 0}
                      onChange={(e) => setUForm({ ...uForm, role: e.target.value as 'ADMIN' | 'MEMBER' })}
                    >
                      <option value="MEMBER">MEMBER (Thành viên)</option>
                      {uForm.id > 0 && uForm.role === 'ADMIN' && <option value="ADMIN">ADMIN (Quản trị viên)</option>}
                    </select>
                  </label>
                  <label>
                    Trạng thái
                    <select value={uForm.isActive ? '1' : '0'} onChange={(e) => setUForm({ ...uForm, isActive: e.target.value === '1' })}>
                      <option value="1">Hoạt động</option>
                      <option value="0">Khóa tài khoản</option>
                    </select>
                  </label>
                  <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
                    <button type="submit" className="btn btn-wood">Lưu Tài khoản</button>
                    {uForm.id > 0 && (
                      <button type="button" className="btn btn-ghost" onClick={() => setUForm({ id: 0, username: '', email: '', password: '', role: 'MEMBER', isActive: true })}>
                        Hủy sửa
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>ID / Username</th>
                      <th>Email</th>
                      <th>Quyền (Role)</th>
                      <th>Trạng thái</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users
                      .filter((u) => !q || u.username.toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q))
                      .map((u) => (
                        <tr key={u.id}>
                          <td><strong>#{u.id} · {u.username}</strong></td>
                          <td>{u.email || '—'}</td>
                          <td>
                            <span className="adm-badge" style={{ background: u.role === 'ADMIN' ? 'var(--clay)' : '#F2F7E3', color: u.role === 'ADMIN' ? '#fff' : '#44542A' }}>
                              {u.role}
                            </span>
                          </td>
                          <td>{u.isActive ? '✓ Hoạt động' : '🔒 Đã khóa'}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                className="btn btn-ghost adm-btn-sm"
                                onClick={() => setUForm({ id: u.id, username: u.username, email: u.email || '', password: '', role: u.role, isActive: u.isActive })}
                              >
                                Sửa / Đổi MK
                              </button>
                              {u.id !== currentAdmin.id && (
                                <button
                                  className="btn btn-ghost adm-btn-sm"
                                  style={{ color: 'var(--clay)', borderColor: '#E8A07E' }}
                                  onClick={async () => {
                                    if (!confirm(`Xóa tài khoản "${u.username}"?`)) return;
                                    const res = await fetch(`/api/v1/users?id=${u.id}`, { method: 'DELETE' }).then((r) => r.json());
                                    if (res.ok) {
                                      notify(`Đã xóa User ${u.username}`);
                                      loadAdminData();
                                    } else notify(res.error || 'Không thể xóa', 'bad');
                                  }}
                                >
                                  Xóa
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
