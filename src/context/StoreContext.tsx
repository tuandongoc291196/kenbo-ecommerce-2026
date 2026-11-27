'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export interface Category {
  id: string;
  name: string;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  price: number;
  oldPrice: number;
  imageUrl: string;
  ageMin: number;
  ageMax: number;
  ageLabel: string;
  dimL: number;
  dimW: number;
  dimH: number;
  safetyLoad: string;
  featureSummary: string;
  youtubeId: string;
  modelGlbUrl?: string | null;
  modelUsdzUrl?: string | null;
  popularity: number;
  stockQty?: number;
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  categoryName: string;
  targetAge: string;
  readTime: string;
  author: string;
  publishedDate: string;
  coverImage: string;
  isFeatured: boolean;
  excerpt: string;
  takeaways: string[];
  contentHtml: string;
  relatedProductIds: string[];
}

export interface Review {
  id: number;
  productId: string;
  reviewerName: string;
  reviewerSub: string;
  rating: number;
  comment: string;
}

interface StoreContextValue {
  categories: Category[];
  products: Product[];
  blogs: BlogPost[];
  reviews: Review[];
  cart: Record<string, number>;
  cartCount: number;
  cartSubtotal: number;
  sessionKey: string;
  setSessionKey: (sk: string) => void;
  childHeightCm: number;
  setChildHeightCm: (h: number) => void;
  referredByCode: string | null;
  vouchers: any[];
  voucherClaims: any[];
  setVouchers: (v: any[]) => void;
  setVoucherClaims: (c: any[]) => void;
  appliedVoucher: { code: string; title: string; discountAmount: number } | null;
  addCart: (id: string, qty?: number) => void;
  updateCartQty: (id: string, qty: number) => void;
  clearCart: () => void;
  openCartDrawer: () => void;
  openCheckout: () => void;
  validateAndApplyVoucher: (code: string, openCartAfter?: boolean) => Promise<boolean>;
  openChatWithContext: (ctx?: { activeProductId?: string; roomL?: number; roomW?: number; kidH?: number }) => void;
  setActiveVrContext: (ctx: { activeProductId?: string; roomL?: number; roomW?: number; kidH?: number }) => void;
  toast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

export function fmtVnd(n: number) {
  return Number(n || 0).toLocaleString('vi-VN') + ' ₫';
}

export function areaM2(p: { dimL: number; dimW: number }) {
  return (p.dimL * p.dimW) / 10000;
}

export function mapProductToGameToy(pid: string): string {
  if (pid.includes('xadu')) return 'xadu-full';
  if (pid.includes('pikler')) return 'pikler-tri';
  if (pid.includes('horse') || pid.includes('ngua')) return 'horse';
  if (pid.includes('ride') || pid.includes('xe')) return 'ride-fox';
  if (pid.includes('slide')) return 'slide-std';
  return 'trial-home';
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAdmin = pathname?.startsWith('/admin');

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  // Header search & 2-level dropdown nav
  const [headerSearch, setHeaderSearch] = useState('');
  const [openNavMenu, setOpenNavMenu] = useState<'products' | 'about' | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);

  // Session & Game shared state
  const [sessionKey, setSessionKey] = useState('default-family');
  const [childHeightCm, setChildHeightCm] = useState(105);
  const [referredByCode, setReferredByCode] = useState<string | null>(null);
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [voucherClaims, setVoucherClaims] = useState<any[]>([]);

  // Cart & Checkout
  const [cart, setCart] = useState<Record<string, number>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [coOpen, setCoOpen] = useState(false);
  const [coName, setCoName] = useState('');
  const [coPhone, setCoPhone] = useState('');
  const [coEmail, setCoEmail] = useState('');
  const [coProvince, setCoProvince] = useState('TP. Hồ Chí Minh');
  const [coDistrict, setCoDistrict] = useState('');
  const [coAddr, setCoAddr] = useState('');
  const [coChildAge, setCoChildAge] = useState('');
  const [coNote, setCoNote] = useState('');
  const [memberFound, setMemberFound] = useState<string | null>(null);
  const [coPay, setCoPay] = useState('COD');
  const [shipEstimate, setShipEstimate] = useState({ shippingFee: 0, estimatedDays: '24h – 48h', packagingNote: '' });
  const [voucherCodeInput, setVoucherCodeInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<{ code: string; title: string; discountAmount: number } | null>(null);
  const [voucherError, setVoucherError] = useState('');
  const [orderResult, setOrderResult] = useState<any>(null);

  // Chatbot state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [vrContext, setVrContext] = useState<{ activeProductId?: string; roomL?: number; roomW?: number; kidH?: number }>({
    activeProductId: 'xadu-full',
    roomL: 4.5,
    roomW: 3.6,
    kidH: 105
  });
  const [chatMessages, setChatMessages] = useState<any[]>([
    {
      role: 'bot',
      html:
        'Xin chào ba mẹ! Mình là <strong>Gấu Ca Cao 🐻</strong> — trợ lý AI tư vấn của Kenbo.<br><br>Mình kết nối trực tiếp với MySQL để giúp ba mẹ:<br>• Chọn đồ chơi theo <strong>tuổi bé &amp; diện tích phòng</strong><br>• Tính <strong>phí ship hàng gỗ cồng kềnh</strong>, hướng dẫn <strong>tự lắp ráp</strong> &amp; <strong>bảo hành</strong><br>• Hoặc ghi nhận SĐT để <strong>chuyên viên Zalo</strong> gọi lại ngay!',
      actions: [
        { lbl: '🏢 Phòng nhỏ cho bé 2 tuổi', q: 'Phòng chung cư nhỏ cho bé 2 tuổi chọn mẫu nào?' },
        { lbl: '🚚 Chính sách ship & lắp ráp', q: 'Chính sách vận chuyển hàng cồng kềnh và hướng dẫn lắp ráp?' },
        { lbl: '📞 Nhờ Zalo gọi tư vấn', act: 'lead', cls: 'pri' }
      ],
      prods: [],
      showLead: false
    }
  ]);
  const chatMsgsEndRef = useRef<HTMLDivElement | null>(null);

  // Toast
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef<any>(null);
  function toast(msg: string) {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 2800);
  }

  // Initial load across pages
  useEffect(() => {
    let sk = 'local-family';
    try {
      const existing = localStorage.getItem('kenbo_hero_session_key');
      if (existing) sk = existing;
      else {
        sk = 'kh_' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem('kenbo_hero_session_key', sk);
      }
      setSessionKey(sk);
    } catch {}

    try {
      const savedCart = localStorage.getItem('kenbo_cart_2026');
      if (savedCart) setCart(JSON.parse(savedCart));
    } catch {}

    async function loadShared() {
      try {
        if (!isAdmin) {
          const authRes = await fetch('/api/v1/auth/admin').then((r) => r.json()).catch(() => null);
          if (authRes?.ok && authRes?.authenticated) {
            router.replace('/admin');
            return;
          }
        }

        const refParam = new URLSearchParams(window.location.search).get('ref');
        if (refParam) {
          await fetch('/api/v1/game/referral', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ referrerCode: refParam, refereeSessionKey: sk })
          }).catch(() => {});
        }

        const [pRes, bRes, gRes] = await Promise.all([
          fetch('/api/v1/products').then((r) => r.json()),
          fetch('/api/v1/blogs').then((r) => r.json()),
          fetch(`/api/v1/game?sessionKey=${encodeURIComponent(sk)}`).then((r) => r.json())
        ]);
        if (pRes.ok) {
          setCategories(pRes.categories || []);
          setProducts(pRes.products || []);
          setReviews(pRes.reviews || []);
        }
        if (bRes.ok) setBlogs(bRes.posts || []);
        if (gRes.ok) {
          if (gRes.vouchers) setVouchers(gRes.vouchers);
          if (gRes.claims) setVoucherClaims(gRes.claims);
          if (gRes.progress) {
            if (gRes.progress.childHeightCm) setChildHeightCm(Number(gRes.progress.childHeightCm));
            if (gRes.progress.referredByCode) setReferredByCode(gRes.progress.referredByCode);
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadShared();
  }, []);

  useEffect(() => {
    setOpenNavMenu(null);
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenNavMenu(null);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Save cart & estimate shipping
  useEffect(() => {
    try {
      localStorage.setItem('kenbo_cart_2026', JSON.stringify(cart));
    } catch {}
    const items = Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([productId, quantity]) => ({ productId, quantity }));
    if (items.length > 0) {
      fetch('/api/v1/shipping/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ province: coProvince, items })
      })
        .then((r) => r.json())
        .then((d) => {
          if (d.ok) setShipEstimate(d);
        })
        .catch(() => {});
    }
  }, [cart, coProvince]);

  const byId = (id: string) => products.find((p) => p.id === id);
  const cartItems = Object.entries(cart)
    .map(([id, qty]) => ({ p: byId(id), qty }))
    .filter((x): x is { p: Product; qty: number } => Boolean(x.p && x.qty > 0));
  const cartCount = Object.values(cart).reduce((s, q) => s + (q > 0 ? q : 0), 0);
  const cartSubtotal = cartItems.reduce((s, x) => s + x.p.price * x.qty, 0);

  function addCart(id: string, qty = 1) {
    const p = byId(id);
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + qty }));
    toast(p ? `Đã thêm “${p.name}” vào giỏ` : 'Đã thêm sản phẩm vào giỏ');
  }

  function updateCartQty(id: string, qty: number) {
    setCart((prev) => {
      const next = { ...prev, [id]: qty };
      if (next[id] <= 0) delete next[id];
      return next;
    });
  }

  function clearCart() {
    setCart({});
  }

  async function validateAndApplyVoucher(codeStr: string, openCartAfter = false): Promise<boolean> {
    const cleanCode = codeStr.trim().toUpperCase();
    if (!cleanCode) return false;
    setVoucherError('');
    const res = await fetch('/api/v1/vouchers/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: cleanCode,
        subtotalAmount: cartSubtotal,
        shippingFee: shipEstimate.shippingFee
      })
    }).then((r) => r.json());
    if (res.ok && res.valid && res.voucher) {
      setAppliedVoucher({
        code: res.voucher.code,
        title: res.voucher.title,
        discountAmount: res.discountAmount
      });
      setVoucherCodeInput(res.voucher.code);
      toast(`🎁 Đã áp dụng mã ${res.voucher.code}!`);
      if (openCartAfter) {
        if (cartCount > 0) {
          setOrderResult(null);
          setCoOpen(true);
        } else {
          setDrawerOpen(true);
        }
      }
      return true;
    } else {
      setAppliedVoucher(null);
      setVoucherError(res.reason || 'Mã Voucher chưa hợp lệ với giỏ hàng hiện tại');
      if (openCartAfter) {
        toast(res.reason || 'Thêm sản phẩm vào giỏ trước để áp dụng Voucher nhé!');
        setDrawerOpen(true);
      }
      return false;
    }
  }

  async function lookupMemberByPhone(phoneVal: string) {
    const clean = phoneVal.replace(/[\s.-]/g, '').trim();
    if (clean.length < 9) {
      setMemberFound(null);
      return;
    }
    try {
      const res = await fetch(`/api/v1/members?phone=${encodeURIComponent(clean)}`).then((r) => r.json());
      if (res.ok && res.member) {
        const m = res.member;
        if (m.fullName && !coName) setCoName(m.fullName);
        if (m.email && !coEmail) setCoEmail(m.email);
        if (m.province) setCoProvince(m.province);
        if (m.district && !coDistrict) setCoDistrict(m.district);
        if (m.address && !coAddr) setCoAddr(m.address);
        if (m.childAgeGroup && !coChildAge) setCoChildAge(m.childAgeGroup);
        setMemberFound(`Chào mừng Member ${m.id} quay lại (${m.totalOrders} đơn đã đặt)`);
      } else {
        setMemberFound(null);
      }
    } catch {
      setMemberFound(null);
    }
  }

  async function submitCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!cartItems.length) return;
    const res = await fetch('/api/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerPhone: coPhone,
        customerName: coName,
        email: coEmail,
        province: coProvince,
        district: coDistrict,
        shippingAddress: coAddr,
        childAgeGroup: coChildAge,
        customerNote: coNote,
        paymentMethod: coPay,
        voucherCode: appliedVoucher?.code || null,
        referralCode: referredByCode,
        sessionKey,
        items: cartItems.map((x) => ({ productId: x.p.id, quantity: x.qty }))
      })
    }).then((r) => r.json());
    if (res.ok) {
      setOrderResult(res.order);
      setCart({});
      setAppliedVoucher(null);
      setVoucherCodeInput('');
      toast(`🎉 Đã tạo đơn hàng ${res.orderCode} cho Member ${res.order.memberId}!`);
    } else {
      toast(res.error || 'Lỗi khi tạo đơn hàng');
    }
  }

  async function sendChatMessage(text: string) {
    const clean = text.trim();
    if (!clean) return;
    setChatMessages((prev) => [...prev, { role: 'usr', text: clean }]);
    setChatInput('');
    setChatLoading(true);
    try {
      const res = await fetch('/api/v1/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          context: { ...vrContext, kidH: childHeightCm }
        })
      }).then((r) => r.json());
      if (res.ok) {
        setChatMessages((prev) => [
          ...prev,
          {
            role: 'bot',
            html: res.replyHtml,
            prods: res.recommendedProducts || [],
            actions: res.suggestedActions || [],
            showLead: res.showLeadForm || false
          }
        ]);
      }
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { role: 'bot', html: 'Gấu Ca Cao đang kiểm tra kho, ba mẹ thử lại sau giây lát nhé!' }
      ]);
    } finally {
      setChatLoading(false);
      setTimeout(() => chatMsgsEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }

  async function handleLeadSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parentName = String(fd.get('lname') || '').trim();
    const zaloPhone = String(fd.get('lphone') || '').trim();
    const inquiryType = String(fd.get('lneed') || '');
    const res = await fetch('/api/v1/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        parentName,
        zaloPhone,
        inquiryType,
        chatContext: `Trang: ${pathname}, Phòng VR ${vrContext.roomL || 4.5}x${vrContext.roomW || 3.6}m, SP: ${vrContext.activeProductId || 'xadu-full'}`
      })
    }).then((r) => r.json());
    if (res.ok) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          html: `<div style="background:#F2F7E3;border:1.5px solid #B9C98F;border-radius:12px;padding:10px;color:#44542A;font-weight:800">✓ Đã lưu mã phiếu tư vấn <strong>${res.leadCode}</strong> của <strong>${parentName}</strong> (${zaloPhone}) vào Database!<br>Chuyên viên Zalo Kenbo sẽ gọi lại cho ba mẹ trong 15 phút nữa.</div>`
        }
      ]);
      toast(`Đã gửi yêu cầu tư vấn Zalo (${res.leadCode})`);
    }
  }

  const navCategories: Category[] =
    categories.length > 0
      ? categories
      : Array.from(
          new Map(products.map((p) => [p.categoryId, { id: p.categoryId, name: p.categoryName, sortOrder: 0 }])).values()
        );

  const value: StoreContextValue = {
    categories,
    products,
    blogs,
    reviews,
    cart,
    cartCount,
    cartSubtotal,
    sessionKey,
    setSessionKey,
    childHeightCm,
    setChildHeightCm,
    referredByCode,
    vouchers,
    voucherClaims,
    setVouchers,
    setVoucherClaims,
    appliedVoucher,
    addCart,
    updateCartQty,
    clearCart,
    openCartDrawer: () => setDrawerOpen(true),
    openCheckout: () => {
      setOrderResult(null);
      setCoOpen(true);
    },
    validateAndApplyVoucher,
    openChatWithContext: (ctx) => {
      if (ctx) setVrContext((prev) => ({ ...prev, ...ctx }));
      setChatOpen(true);
    },
    setActiveVrContext: (ctx) => setVrContext((prev) => ({ ...prev, ...ctx })),
    toast
  };

  if (isAdmin) {
    return (
      <StoreContext.Provider value={value}>
        {children}
        <div className={`toast ${toastMsg ? 'show' : ''}`}>{toastMsg}</div>
      </StoreContext.Provider>
    );
  }

  return (
    <StoreContext.Provider value={value}>
      <header>
        <div className="wrap hbar">
          <Link className="logo" href="/" aria-label="Đồ chơi Kenbo - Trang chủ">
            <img src="/uploads/logo/logokennbo.png" alt="Đồ chơi Kenbo" className="logo-img" />
          </Link>

          <nav
            ref={navRef}
            className={`main ${mobileNavOpen ? 'open' : ''}`}
            aria-label="Menu chính"
          >
            <div
              className={`nav-dd ${openNavMenu === 'products' ? 'open' : ''}`}
              onMouseEnter={() => setOpenNavMenu('products')}
              onMouseLeave={() => setOpenNavMenu(null)}
            >
              <div className={`nav-pill ${pathname?.startsWith('/san-pham') ? 'nav-active' : ''}`}>
                <Link
                  href="/san-pham"
                  onClick={() => {
                    setOpenNavMenu(null);
                    setMobileNavOpen(false);
                  }}
                >
                  Sản phẩm
                </Link>
                <button
                  type="button"
                  className="nav-caret"
                  aria-label="Mở danh mục sản phẩm"
                  aria-expanded={openNavMenu === 'products'}
                  onClick={() => setOpenNavMenu((cur) => (cur === 'products' ? null : 'products'))}
                >
                  ▾
                </button>
              </div>
              <div className="nav-sub" role="menu" aria-label="Danh mục sản phẩm">
                <Link
                  href="/san-pham"
                  className={pathname === '/san-pham' ? 'sub-active' : ''}
                  onClick={() => {
                    setOpenNavMenu(null);
                    setMobileNavOpen(false);
                  }}
                >
                  Tất cả sản phẩm
                </Link>
                {navCategories.length > 0 && <div className="nav-sub-divider" />}
                {navCategories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/san-pham?cat=${encodeURIComponent(c.id)}`}
                    onClick={() => {
                      setOpenNavMenu(null);
                      setMobileNavOpen(false);
                    }}
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/vr-studio"
              className={`nav-link ${pathname?.startsWith('/vr-studio') ? 'nav-active' : ''}`}
              onClick={() => setMobileNavOpen(false)}
            >
              VR&amp;3D
            </Link>
            <Link
              href="/kenbo-hero"
              className={`nav-link ${pathname?.startsWith('/kenbo-hero') ? 'nav-active' : ''}`}
              onClick={() => setMobileNavOpen(false)}
            >
              Kenbo Hero
            </Link>
            <Link
              href="/blog"
              className={`nav-link ${pathname?.startsWith('/blog') ? 'nav-active' : ''}`}
              onClick={() => setMobileNavOpen(false)}
            >
              Cẩm nang
            </Link>

            <div
              className={`nav-dd ${openNavMenu === 'about' ? 'open' : ''}`}
              onMouseEnter={() => setOpenNavMenu('about')}
              onMouseLeave={() => setOpenNavMenu(null)}
            >
              <button
                type="button"
                className={`nav-link ${pathname?.startsWith('/ve-kenbo') || pathname?.startsWith('/lien-he') ? 'nav-active' : ''}`}
                aria-expanded={openNavMenu === 'about'}
                onClick={() => setOpenNavMenu((cur) => (cur === 'about' ? null : 'about'))}
              >
                Giới thiệu <span className="nav-caret" aria-hidden="true">▾</span>
              </button>
              <div className="nav-sub" role="menu" aria-label="Giới thiệu">
                <Link
                  href="/ve-kenbo"
                  className={pathname?.startsWith('/ve-kenbo') ? 'sub-active' : ''}
                  onClick={() => {
                    setOpenNavMenu(null);
                    setMobileNavOpen(false);
                  }}
                >
                  Về Kenbo
                </Link>
                <Link
                  href="/lien-he"
                  className={pathname?.startsWith('/lien-he') ? 'sub-active' : ''}
                  onClick={() => {
                    setOpenNavMenu(null);
                    setMobileNavOpen(false);
                  }}
                >
                  Liên hệ
                </Link>
              </div>
            </div>

            <Link
              href="/tra-cuu-don"
              className={`nav-link ${pathname?.startsWith('/tra-cuu-don') ? 'nav-active' : ''}`}
              onClick={() => setMobileNavOpen(false)}
            >
              Tra cứu đơn
            </Link>
          </nav>

          <div className="hactions">
            <form
              className="hsearch"
              onSubmit={(e) => {
                e.preventDefault();
                const clean = headerSearch.trim();
                router.push(clean ? `/san-pham?q=${encodeURIComponent(clean)}` : '/san-pham');
              }}
            >
              <span className="hsearch-ic" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </span>
              <input
                type="search"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Tìm xà đu, pikler, nôi gỗ…"
                aria-label="Tìm sản phẩm"
              />
            </form>
            <button type="button" className="cartbtn" onClick={() => setDrawerOpen(true)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="8" cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
              </svg>
              <span>Giỏ hàng</span>
              <span className="n">{cartCount}</span>
            </button>
            <button
              type="button"
              className="hmenu-btn"
              aria-label="Mở menu"
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((v) => !v)}
            >
              {mobileNavOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </header>

      {children}

      <footer>
        <div className="wrap cols">
          <div>
            <Link className="logo" href="/">
              <img
                src="/uploads/logo/logokennbo.png"
                alt="Đồ chơi Kenbo"
                className="footer-logo-img"
              />
            </Link>
            <div style={{ marginTop: 12, color: 'var(--ink2)', fontSize: '.9rem', lineHeight: 1.65 }}>
              <strong style={{ color: 'var(--ink)' }}>ĐỒ CHƠI KENBO</strong>
              <p style={{ margin: '6px 0 8px' }}>
                Đơn vị tiên phong sản xuất &amp; phân phối thiết bị đồ chơi vận động gỗ tự nhiên thông minh Montessori hàng đầu Việt Nam.
              </p>
              <div>✦ Bình Dương: Bình Chuẩn 44, P. Bình Chuẩn, TP. Thuận An, Bình Dương</div>
              <div>✦ TP. Hồ Chí Minh: 256/39/17M tổ 12, ấp 12, Xã Đông Thạnh, Huyện Hóc Môn</div>
              <div>✦ Hà Nội: 18 Chính Kinh, P. Nhân Chính, Q. Thanh Xuân, Hà Nội</div>
              <div style={{ marginTop: 6 }}>✉ Email: thegioixadu@gmail.com</div>
              <div>☎ Hotline: 0708.659.659</div>
            </div>
          </div>
          <div>
            <h3>Danh mục sản phẩm</h3>
            <ul>
              <li><Link href="/san-pham?cat=xadu">Xà đu đa năng</Link></li>
              <li><Link href="/san-pham?cat=noi">Nôi gỗ cho bé</Link></li>
              <li><Link href="/san-pham?cat=pikler">Pikler gỗ vận động</Link></li>
              <li><Link href="/san-pham?cat=ngua">Ngựa gỗ bập bênh</Link></li>
              <li><Link href="/san-pham?cat=xe">Xe chòi chân gỗ</Link></li>
            </ul>
          </div>
          <div>
            <h3>Thông tin &amp; Trải nghiệm</h3>
            <ul>
              <li><Link href="/ve-kenbo">Về Kenbo</Link></li>
              <li><Link href="/vr-studio">VR Studio — đo phòng 1:1</Link></li>
              <li><Link href="/kenbo-hero">Game Kenbo Hero 2.0</Link></li>
              <li><Link href="/blog">Cẩm nang Montessori</Link></li>
              <li><Link href="/tra-cuu-don">Tra cứu đơn &amp; Bảo hành</Link></li>
              <li><Link href="/lien-he">Liên hệ &amp; Showroom</Link></li>
            </ul>
          </div>
        </div>
      </footer>

      {/* CART DRAWER */}
      <div className={`overlay ${drawerOpen ? 'show' : ''}`} onClick={() => setDrawerOpen(false)} />
      <aside className={`drawer ${drawerOpen ? 'show' : ''}`} aria-label="Giỏ hàng">
        <header>
          <h3 style={{ fontSize: '1.2rem' }}>Giỏ hàng của ba mẹ</h3>
          <button className="xbtn" onClick={() => setDrawerOpen(false)}>
            ✕
          </button>
        </header>
        <div className="items">
          {cartItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '26px 0' }}>
              <p style={{ color: 'var(--ink2)', fontWeight: 700 }}>
                Giỏ đang trống. Ba mẹ xem các món gỗ trong cửa hàng nhé.
              </p>
              <Link
                href="/san-pham"
                className="btn btn-sun"
                onClick={() => setDrawerOpen(false)}
                style={{ marginTop: 8 }}
              >
                Xem cửa hàng Kenbo
              </Link>
            </div>
          ) : (
            cartItems.map(({ p, qty }) => (
              <div key={p.id} className="citem">
                <img src={p.imageUrl} alt={p.name} />
                <div style={{ flex: 1 }}>
                  <Link
                    href={`/san-pham/${p.id}`}
                    onClick={() => setDrawerOpen(false)}
                    style={{ fontWeight: 800, color: 'var(--ink)', textDecoration: 'none' }}
                  >
                    {p.name}
                  </Link>
                  <br />
                  <span style={{ color: 'var(--clay)', fontWeight: 900 }}>{fmtVnd(p.price)}</span>
                  <br />
                  <span className="qty">
                    <button onClick={() => updateCartQty(p.id, qty - 1)}>−</button>
                    <strong style={{ minWidth: 22, textAlign: 'center' }}>{qty}</strong>
                    <button onClick={() => updateCartQty(p.id, qty + 1)}>+</button>
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="foot">
          <div className="total">
            <span>Tạm tính</span>
            <span>{fmtVnd(cartSubtotal)}</span>
          </div>
          <button
            className="btn btn-wood"
            style={{ width: '100%' }}
            onClick={() => {
              if (!cartItems.length) {
                toast('Giỏ đang trống — ba mẹ thêm món nào đó trước nhé');
                return;
              }
              setDrawerOpen(false);
              setOrderResult(null);
              setCoOpen(true);
            }}
          >
            Đặt hàng
          </button>
        </div>
      </aside>

      {/* CHECKOUT MODAL */}
      {coOpen && (
        <div className="modal show" onClick={(e) => e.target === e.currentTarget && setCoOpen(false)}>
          <div className="box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <h2 style={{ fontSize: '1.4rem' }}>Thông tin đặt hàng</h2>
              <button className="xbtn" onClick={() => setCoOpen(false)}>
                ✕
              </button>
            </div>
            {!orderResult ? (
              <form className="co" onSubmit={submitCheckout}>
                <label>
                  Số điện thoại — Mã Member *
                  <input
                    required
                    inputMode="tel"
                    value={coPhone}
                    onChange={(e) => {
                      setCoPhone(e.target.value);
                      lookupMemberByPhone(e.target.value);
                    }}
                    placeholder="09xx xxx xxx (dùng làm ID thành viên)"
                  />
                </label>
                {memberFound && (
                  <div style={{ fontSize: '.83rem', color: 'var(--sage-d)', fontWeight: 800, marginTop: 4 }}>
                    ✓ {memberFound}
                  </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <label>
                    Họ tên ba / mẹ (có thể bỏ trống)
                    <input value={coName} onChange={(e) => setCoName(e.target.value)} placeholder="Ví dụ: Nguyễn Văn A" />
                  </label>
                  <label>
                    Email (có thể bỏ trống)
                    <input type="email" value={coEmail} onChange={(e) => setCoEmail(e.target.value)} placeholder="email@example.com" />
                  </label>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <label>
                    Tỉnh / Thành phố (Tính phí ship)
                    <select value={coProvince} onChange={(e) => setCoProvince(e.target.value)}>
                      <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh (Giao 24h–48h)</option>
                      <option value="Hà Nội">Hà Nội (Giao 24h–48h)</option>
                      <option value="Đồng Nai / Bình Dương">Đồng Nai / Bình Dương</option>
                      <option value="Đà Nẵng / Miền Trung">Đà Nẵng / Các tỉnh Miền Trung</option>
                      <option value="Tỉnh thành khác">Tỉnh thành khác (Giao 2–4 ngày)</option>
                    </select>
                  </label>
                  <label>
                    Quận / Huyện (có thể bỏ trống)
                    <input value={coDistrict} onChange={(e) => setCoDistrict(e.target.value)} placeholder="VD: TP. Thủ Đức" />
                  </label>
                </div>
                <label>
                  Địa chỉ nhận hàng chi tiết (có thể bỏ trống)
                  <textarea
                    rows={2}
                    value={coAddr}
                    onChange={(e) => setCoAddr(e.target.value)}
                    placeholder="Số nhà, đường, phường/xã (nhân viên có thể gọi xác nhận sau)"
                  />
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <label>
                    Độ tuổi bé (có thể bỏ trống)
                    <select value={coChildAge} onChange={(e) => setCoChildAge(e.target.value)}>
                      <option value="">Bỏ trống</option>
                      <option value="0–2 tuổi">0–2 tuổi</option>
                      <option value="2–4 tuổi">2–4 tuổi</option>
                      <option value="4–7 tuổi">4–7 tuổi</option>
                      <option value="7–10 tuổi">7–10 tuổi</option>
                    </select>
                  </label>
                  <label>
                    Ghi chú đơn hàng (có thể bỏ trống)
                    <input value={coNote} onChange={(e) => setCoNote(e.target.value)} placeholder="Giờ giao, lời nhắn..." />
                  </label>
                </div>
                <div className="payrow" style={{ marginTop: 10 }}>
                  {['COD', 'VietQR', 'VNPay'].map((pm) => (
                    <label key={pm}>
                      <input
                        type="radio"
                        name="pay"
                        value={pm}
                        checked={coPay === pm}
                        onChange={() => setCoPay(pm)}
                      />
                      {pm === 'COD' ? '💵 COD — đồng kiểm khi nhận' : pm === 'VietQR' ? '📱 Chuyển khoản VietQR' : '🏦 Cổng VNPay'}
                    </label>
                  ))}
                </div>
                {referredByCode && (
                  <div
                    style={{
                      background: '#F2F7E3',
                      border: '1.5px solid #B9C98F',
                      borderRadius: 12,
                      padding: '8px 12px',
                      marginTop: 12,
                      fontSize: '.84rem',
                      fontWeight: 800,
                      color: '#44542A'
                    }}
                  >
                    🎁 Bạn được giới thiệu từ mã <strong>{referredByCode}</strong> — đủ điều kiện dùng mã <strong>REF150K</strong>!
                  </div>
                )}

                <div style={{ marginTop: 12, padding: 12, borderRadius: 14, border: '1.5px dashed var(--wood)', background: '#FFFDF7' }}>
                  <div style={{ fontWeight: 800, fontSize: '.88rem', marginBottom: 6 }}>🎟️ Mã giảm giá / Voucher Game Kenbo Hero</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      value={voucherCodeInput}
                      onChange={(e) => setVoucherCodeInput(e.target.value)}
                      placeholder="Nhập mã (VD: HEROSHIP100, REF150K...)"
                      style={{ flex: 1, padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--line)', fontWeight: 700 }}
                    />
                    <button
                      type="button"
                      className="btn btn-sun"
                      style={{ minHeight: '2.4rem', padding: '0 16px' }}
                      onClick={() => validateAndApplyVoucher(voucherCodeInput)}
                    >
                      Áp mã
                    </button>
                  </div>
                  {voucherClaims.length > 0 && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                      {voucherClaims
                        .filter((c) => !c.isUsed)
                        .map((c) => (
                          <button
                            key={c.voucherCode}
                            type="button"
                            className="cpchip"
                            onClick={() => validateAndApplyVoucher(c.voucherCode)}
                          >
                            Dùng {c.voucherCode}
                          </button>
                        ))}
                    </div>
                  )}
                  {voucherError && (
                    <div style={{ color: '#8A3B1E', fontSize: '.82rem', fontWeight: 800, marginTop: 6 }}>{voucherError}</div>
                  )}
                  {appliedVoucher && (
                    <div style={{ color: '#44542A', fontSize: '.83rem', fontWeight: 800, marginTop: 6 }}>
                      ✓ Đã áp dụng <strong>{appliedVoucher.code}</strong> ({appliedVoucher.title}): giảm{' '}
                      <strong>{fmtVnd(appliedVoucher.discountAmount)}</strong>
                    </div>
                  )}
                </div>

                <div style={{ background: 'var(--surface2)', padding: 12, borderRadius: 14, marginTop: 14, fontSize: '.9rem' }}>
                  <div>Tạm tính: <strong>{fmtVnd(cartSubtotal)}</strong></div>
                  <div>Phí vận chuyển hàng cồng kềnh ({shipEstimate.estimatedDays}): <strong>{fmtVnd(shipEstimate.shippingFee)}</strong></div>
                  {appliedVoucher && (
                    <div style={{ color: 'var(--sage-d)' }}>
                      Giảm giá Voucher ({appliedVoucher.code}): <strong>−{fmtVnd(appliedVoucher.discountAmount)}</strong>
                    </div>
                  )}
                  <div className="total" style={{ marginTop: 6, marginBottom: 0 }}>
                    <span>Tổng thanh toán</span>
                    <span style={{ color: 'var(--clay)' }}>
                      {fmtVnd(Math.max(0, cartSubtotal + shipEstimate.shippingFee - (appliedVoucher?.discountAmount || 0)))}
                    </span>
                  </div>
                </div>
                <button className="btn btn-wood" type="submit" style={{ width: '100%', marginTop: 14 }}>
                  Xác nhận Tạo đơn hàng
                </button>
              </form>
            ) : (
              <div className="successbox">
                <div className="tick">✓</div>
                <h3>Đã tạo đơn hàng {orderResult.orderCode}</h3>
                <p style={{ color: 'var(--ink2)' }}>
                  Đơn hàng và hồ sơ thành viên (ID: <strong>{orderResult.memberId}</strong>) đã được lưu trực tiếp vào MySQL. Shop sẽ liên hệ xác nhận qua số điện thoại này.
                </p>
                <pre className="orderdump">
                  {`MÃ ĐƠN: ${orderResult.orderCode}\nMember ID (SĐT): ${orderResult.memberId}\nKhách hàng: ${orderResult.customerName || 'Chưa cung cấp'}\nĐịa chỉ: ${orderResult.shippingAddress || 'Xác nhận qua SĐT'}${orderResult.province ? `, ${orderResult.province}` : ''}\nPhương thức: ${orderResult.paymentMethod}${orderResult.voucherCode ? `\nVoucher: ${orderResult.voucherCode} (−${fmtVnd(orderResult.discountAmount || 0)})` : ''}\nTổng cộng: ${fmtVnd(orderResult.totalAmount)} (gồm phí ship ${fmtVnd(orderResult.shippingFee)})`}
                </pre>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Link
                    href={`/tra-cuu-don?code=${orderResult.orderCode}`}
                    className="btn btn-sun"
                    onClick={() => setCoOpen(false)}
                  >
                    Theo dõi đơn hàng
                  </Link>
                  <button className="btn btn-wood" onClick={() => setCoOpen(false)}>
                    Hoàn tất
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* AI CHATBOT WIDGET */}
      <button className="chat-fab" onClick={() => setChatOpen(!chatOpen)}>
        <span className="bavatar" style={{ position: 'relative' }}>
          🐻<span className="pulse"></span>
        </span>
        <span className="lbl">Tư vấn chọn đồ &amp; Ship · Gấu Ca Cao</span>
      </button>

      <aside className={`chat-win ${chatOpen ? 'show' : ''}`} aria-label="Trợ lý AI Gấu Ca Cao">
        <div className="chat-head">
          <div className="bavatar">🐻</div>
          <div style={{ flex: 1 }}>
            <h3>Trợ lý Gấu Ca Cao · Kenbo AI</h3>
            <small>● Trực tuyến · Kết nối Database &amp; VR Studio</small>
          </div>
          <button
            className="xbtn"
            style={{ width: 36, height: 36, minHeight: 36 }}
            onClick={() => setChatOpen(false)}
          >
            ✕
          </button>
        </div>
        <div className="chat-msgs">
          {chatMessages.map((m, idx) =>
            m.role === 'usr' ? (
              <div key={idx} className="cmsg usr">
                <div className="bub">{m.text}</div>
              </div>
            ) : (
              <div key={idx} className="cmsg bot">
                <div className="av">🐻</div>
                <div className="bub">
                  <div dangerouslySetInnerHTML={{ __html: m.html }} />
                  {m.prods?.map((p: Product) => (
                    <div key={p.id} className="cprod">
                      <img src={p.imageUrl} alt={p.name} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Link
                          href={`/san-pham/${p.id}`}
                          onClick={() => setChatOpen(false)}
                          style={{ fontSize: '.86rem', display: 'block', fontWeight: 800, color: 'var(--ink)', textDecoration: 'none' }}
                        >
                          {p.name}
                        </Link>
                        <span style={{ color: 'var(--clay)', fontWeight: 900, fontSize: '.84rem' }}>
                          {fmtVnd(p.price)}
                        </span>{' '}
                        · <small>Bé {p.ageLabel}</small>
                        <div style={{ display: 'flex', gap: 5, marginTop: 5 }}>
                          <button className="cbtn pri" onClick={() => addCart(p.id)}>
                            + Giỏ
                          </button>
                          <button
                            className="cbtn"
                            onClick={() => {
                              setChatOpen(false);
                              router.push(`/vr-studio?product=${p.id}`);
                            }}
                          >
                            🥽 Ướm VR
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {m.showLead && (
                    <form className="lead-form" onSubmit={handleLeadSubmit}>
                      <strong style={{ fontSize: '.85rem', color: 'var(--wood-d)' }}>
                        📲 Để lại SĐT — Nhân viên Zalo Kenbo gọi lại trong 15 phút:
                      </strong>
                      <input required name="lname" placeholder="Tên của ba / mẹ (VD: Mẹ Lan)" />
                      <input required name="lphone" placeholder="Số điện thoại Zalo (09xx…)" />
                      <select name="lneed">
                        <option value="Tư vấn chọn mẫu & đo phòng">Cần tư vấn chọn mẫu &amp; đo phòng</option>
                        <option value="Báo phí ship tỉnh & thời gian giao">Báo phí ship tỉnh &amp; thời gian giao</option>
                        <option value="Hỗ trợ video lắp ráp / bảo hành">Hỗ trợ video lắp ráp / bảo hành</option>
                      </select>
                      <button
                        type="submit"
                        className="btn btn-wood"
                        style={{ padding: '7px 12px', fontSize: '.83rem', minHeight: '2.1rem', width: '100%' }}
                      >
                        Gửi yêu cầu gọi lại ngay
                      </button>
                    </form>
                  )}
                  {m.actions?.length > 0 && (
                    <div className="cacts">
                      {m.actions.map((a: any, i: number) => (
                        <button
                          key={i}
                          className={`cbtn ${a.cls || ''}`}
                          onClick={() => {
                            if (a.q) sendChatMessage(a.q);
                            else if (a.blog) {
                              setChatOpen(false);
                              router.push(`/blog/${a.blog}`);
                            } else if (a.act === 'lead') {
                              setChatMessages((prev) => [
                                ...prev,
                                {
                                  role: 'bot',
                                  html: 'Ba mẹ điền thông tin bên dưới nhé, phiếu sẽ được lưu trực tiếp về hệ thống quản trị Zalo của Kenbo:',
                                  showLead: true
                                }
                              ]);
                            }
                          }}
                        >
                          {a.lbl}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          )}
          {chatLoading && (
            <div className="cmsg bot">
              <div className="av">🐻</div>
              <div className="bub">Gấu Ca Cao đang tra cứu dữ liệu…</div>
            </div>
          )}
          <div ref={chatMsgsEndRef} />
        </div>
        <div className="chat-Prompts">
          <button className="cpchip" onClick={() => sendChatMessage('Phòng chung cư nhỏ cho bé 2 tuổi chọn mẫu nào?')}>
            🏢 Phòng chung cư nhỏ · Bé 2 tuổi
          </button>
          <button className="cpchip" onClick={() => sendChatMessage('Chính sách vận chuyển hàng cồng kềnh và phí ship thế nào?')}>
            🚚 Ship hàng cồng kềnh &amp; Phí ship
          </button>
          <button className="cpchip" onClick={() => sendChatMessage('Hướng dẫn tự lắp ráp tại nhà có khó không?')}>
            🔧 Tự lắp ráp mất bao lâu?
          </button>
          <button className="cpchip" onClick={() => sendChatMessage('Mình muốn để lại SĐT để nhân viên Zalo tư vấn kỹ hơn')}>
            📞 Nhờ nhân viên Zalo gọi lại
          </button>
        </div>
        <form
          className="chat-foot"
          onSubmit={(e) => {
            e.preventDefault();
            sendChatMessage(chatInput);
          }}
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Nhập tuổi bé, diện tích phòng, hoặc hỏi phí ship…"
          />
          <button type="submit">Gửi</button>
        </form>
      </aside>

      <div className={`toast ${toastMsg ? 'show' : ''}`}>{toastMsg}</div>
    </StoreContext.Provider>
  );
}
