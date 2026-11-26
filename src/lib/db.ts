import crypto from 'crypto';
import mysql from 'mysql2/promise';
import { KENBO_40_PRODUCTS } from './catalog-seed';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, storedHash: string | null | undefined): boolean {
  if (!storedHash) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  return derived.length === original.length && crypto.timingSafeEqual(derived, original);
}

export type UserRole = 'ADMIN' | 'MEMBER';

export interface CategoryRecord {
  id: string;
  name: string;
  sortOrder: number;
}

export interface ProductRecord {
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
  stockQty: number;
  isActive: boolean;
}

export interface BlogPostRecord {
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

export interface UserRecord {
  id: number;
  username: string;
  email: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MemberRecord {
  id: string;
  userId: number | null;
  fullName: string | null;
  email: string | null;
  gender: string | null;
  birthDate: string | null;
  province: string | null;
  district: string | null;
  ward: string | null;
  address: string | null;
  childAgeGroup: string | null;
  note: string | null;
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
  updatedAt: string;
  role?: UserRole;
}

export interface OrderItemRecord {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: number;
  orderCode: string;
  memberId: string;
  customerName: string | null;
  customerPhone: string;
  province: string | null;
  shippingAddress: string | null;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotalAmount: number;
  shippingFee: number;
  voucherCode: string | null;
  discountAmount: number;
  referralCode: string | null;
  totalAmount: number;
  customerNote: string | null;
  createdAt: string;
  items: OrderItemRecord[];
}

export interface ZaloLeadRecord {
  id: number;
  leadCode: string;
  memberId: string | null;
  parentName: string;
  zaloPhone: string;
  inquiryType: string;
  chatContext: string | null;
  status: string;
  createdAt: string;
}

export interface ReviewRecord {
  id: number;
  productId: string | null;
  reviewerName: string;
  reviewerSub: string;
  rating: number;
  comment: string;
  isVerified: boolean;
}

export interface PetStats {
  hunger: number;
  thirst: number;
  fun: number;
  feedsLeft: number;
}

export interface GameProgressRecord {
  sessionKey: string;
  continueCode: string;
  parentPhone: string | null;
  childNickname: string | null;
  selectedAge: string | null;
  childGender: string | null;
  childHeightCm: number;
  childWeightKg: number | null;
  bearSkin: string;
  selectedToyId: string | null;
  stars: number;
  swingWins: number;
  streakCount: number;
  lastPlayDate: string | null;
  petStats: PetStats;
  completedMissions: Record<string, boolean>;
  unlockedBadges: Record<string, boolean>;
  referralCode: string;
  referredByCode: string | null;
  installDate: string | null;
  updatedAt: string;
}

export interface VoucherRecord {
  code: string;
  title: string;
  discountType: 'FIXED_SHIP' | 'PERCENT_ORDER' | 'FIXED_ORDER';
  discountValue: number;
  maxDiscountAmount: number;
  minOrderAmount: number;
  requiredStars: number;
  isActive: boolean;
}

export interface VoucherClaimRecord {
  id: number;
  sessionKey: string;
  voucherCode: string;
  unlockedAt: string;
  expiresAt: string;
  isUsed: boolean;
  voucher?: VoucherRecord;
}

export interface ReferralLogRecord {
  id: number;
  referrerCode: string;
  refereeSessionKey: string;
  orderCode: string | null;
  rewardStatus: string;
  createdAt: string;
}

const globalForDb = globalThis as unknown as {
  __kenboPool?: mysql.Pool | null;
  __kenboSchemaVerified?: boolean;
  __kenboEnsurePromise?: Promise<void> | null;
};

function toNull(val: unknown): string | null {
  if (val === undefined || val === null) return null;
  const s = String(val).trim();
  return s.length > 0 ? s : null;
}

export function cleanPhone(raw: string): string {
  return String(raw || '').replace(/[\s.-]/g, '').trim();
}

function genCode(prefix: string, len: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = prefix;
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

async function runEnsureSchema(p: mysql.Pool): Promise<void> {
  // Đảm bảo dữ liệu tham chiếu cơ bản tồn tại trên schema 3NF (không chạy ALTER DDL nặng mỗi lần khởi động)
  await p.query(`
    INSERT IGNORE INTO vouchers (code, title, discount_type, discount_value, max_discount_amount, min_order_amount, required_stars, is_active) VALUES
      ('HEROSHIP100', 'Giảm 100.000₫ phí ship hàng cồng kềnh', 'FIXED_SHIP', 100000, 100000, 0, 2, 1),
      ('HERONHI5', 'Giảm 5% tổng đơn hàng (Cấp Gấu Nhí)', 'PERCENT_ORDER', 5, 300000, 0, 6, 1),
      ('HEROVIP10', 'Giảm 10% phụ kiện mở rộng (Cấp Gấu Khỏe)', 'PERCENT_ORDER', 10, 500000, 0, 16, 1),
      ('REF150K', 'Quà bạn bè Thẻ Huy Chương — Giảm 150.000₫', 'FIXED_ORDER', 150000, 150000, 1500000, 0, 1)
  `);

  // Đồng bộ đủ 40 sản phẩm từ dochoikenbo.com (kèm model .glb/.usdz & đúng video YouTube từng dòng)
  try {
    const [statRows]: any = await p.query(`
      SELECT
        COUNT(*) AS cnt,
        SUM(CASE WHEN model_glb_url IS NULL OR model_glb_url = '' THEN 1 ELSE 0 END) AS missing3d,
        SUM(CASE WHEN category_id <> 'xadu' AND youtube_id IN ('O-5-NEaOSOc', 'd2-LBT3ZO1o', 'OQ0oeUd9brk') THEN 1 ELSE 0 END) AS badVideos
      FROM products
    `);
    const stats = statRows?.[0] || { cnt: 0, missing3d: 1, badVideos: 0 };
    if (Number(stats.cnt) < KENBO_40_PRODUCTS.length || Number(stats.missing3d) > 0 || Number(stats.badVideos) > 0) {
      for (const prod of KENBO_40_PRODUCTS) {
        await p.query(
          `INSERT INTO products (id, name, category_id, price, old_price, image_url, age_min, age_max, age_label, dim_l, dim_w, dim_h, safety_load, feature_summary, youtube_id, model_glb_url, model_usdz_url, popularity, stock_qty, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 25, 1)
           ON DUPLICATE KEY UPDATE
             name = VALUES(name),
             category_id = VALUES(category_id),
             price = VALUES(price),
             old_price = VALUES(old_price),
             image_url = VALUES(image_url),
             age_min = VALUES(age_min),
             age_max = VALUES(age_max),
             age_label = VALUES(age_label),
             dim_l = VALUES(dim_l),
             dim_w = VALUES(dim_w),
             dim_h = VALUES(dim_h),
             safety_load = VALUES(safety_load),
             feature_summary = VALUES(feature_summary),
             youtube_id = VALUES(youtube_id),
             model_glb_url = VALUES(model_glb_url),
             model_usdz_url = VALUES(model_usdz_url),
             popularity = VALUES(popularity)`,
          [
            prod.id,
            prod.name,
            prod.categoryId,
            prod.price,
            prod.oldPrice,
            prod.imageUrl,
            prod.ageMin,
            prod.ageMax,
            prod.ageLabel,
            prod.dimL,
            prod.dimW,
            prod.dimH,
            prod.safetyLoad,
            prod.featureSummary,
            prod.youtubeId,
            prod.modelGlbUrl,
            prod.modelUsdzUrl,
            prod.popularity
          ]
        );
      }
    }
  } catch (syncErr) {
    console.warn('Cảnh báo đồng bộ danh mục 40 sản phẩm:', syncErr);
  }

  // Tự động khởi tạo tài khoản Admin mặc định (admin / Kenbo@2026) nếu chưa có Admin nào có mật khẩu
  const [adminRows]: any = await p.query(
    `SELECT id FROM users WHERE role = 'ADMIN' AND password_hash IS NOT NULL AND password_hash <> '' LIMIT 1`
  );
  if (!adminRows?.length) {
    const defaultPwdHash = hashPassword(process.env.ADMIN_DEFAULT_PASSWORD || 'Kenbo@2026');
    await p.query(
      `INSERT INTO users (username, email, password_hash, role, is_active)
       VALUES ('admin', 'admin@dochoikenbo.com', ?, 'ADMIN', 1)
       ON DUPLICATE KEY UPDATE
         password_hash = COALESCE(NULLIF(password_hash, ''), VALUES(password_hash)),
         role = 'ADMIN',
         is_active = 1`,
      [defaultPwdHash]
    );
  }
}

async function ensureSchema(p: mysql.Pool): Promise<void> {
  if (globalForDb.__kenboSchemaVerified) return;

  // Trên Vercel production, schema 3NF, 40 sản phẩm & admin đã nạp sẵn lên Aiven nên bỏ qua truy vấn khởi động thừa
  if (process.env.VERCEL === '1') {
    globalForDb.__kenboSchemaVerified = true;
    return;
  }

  if (!globalForDb.__kenboEnsurePromise) {
    globalForDb.__kenboEnsurePromise = runEnsureSchema(p)
      .then(() => {
        globalForDb.__kenboSchemaVerified = true;
      })
      .finally(() => {
        globalForDb.__kenboEnsurePromise = null;
      });
  }
  await globalForDb.__kenboEnsurePromise;
}

async function getMySQLPool(): Promise<mysql.Pool> {
  if (!globalForDb.__kenboPool) {
    const sslMode = (process.env.MYSQL_SSL || '').toUpperCase();
    const useSsl =
      sslMode === 'REQUIRED' ||
      sslMode === 'TRUE' ||
      sslMode === '1' ||
      String(process.env.DATABASE_URL || '').includes('ssl-mode=REQUIRED');
    const isServerless = Boolean(
      process.env.VERCEL ||
        process.env.AWS_LAMBDA_FUNCTION_NAME ||
        process.env.NODE_ENV === 'production'
    );

    globalForDb.__kenboPool = mysql.createPool({
      host: process.env.MYSQL_HOST || '127.0.0.1',
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'kenbo_ecommerce_2026',
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      waitForConnections: true,
      connectionLimit: isServerless ? 1 : 3,
      maxIdle: 1,
      idleTimeout: 10000,
      queueLimit: 0,
      connectTimeout: 10000
    });
  }
  try {
    await ensureSchema(globalForDb.__kenboPool);
    return globalForDb.__kenboPool;
  } catch (err: any) {
    const oldPool = globalForDb.__kenboPool;
    globalForDb.__kenboPool = null;
    globalForDb.__kenboSchemaVerified = false;
    globalForDb.__kenboEnsurePromise = null;
    if (oldPool) {
      oldPool.end().catch(() => {});
    }
    throw new Error(`Lỗi kết nối MySQL (${process.env.MYSQL_DATABASE || 'kenbo_ecommerce_2026'}): ${err.message}`);
  }
}

export async function getStorageEngineInfo() {
  try {
    const p = await getMySQLPool();
    await p.query('SELECT 1');
    return {
      engine: `MySQL 8.0 3NF (${process.env.MYSQL_DATABASE || 'kenbo_ecommerce_2026'})`,
      mysqlConnected: true,
      host: process.env.MYSQL_HOST || '127.0.0.1',
      port: Number(process.env.MYSQL_PORT || 3306),
      database: process.env.MYSQL_DATABASE || 'kenbo_ecommerce_2026'
    };
  } catch (err: any) {
    return {
      engine: `Mất kết nối MySQL: ${err.message}`,
      mysqlConnected: false,
      host: process.env.MYSQL_HOST || '127.0.0.1',
      port: Number(process.env.MYSQL_PORT || 3306),
      database: process.env.MYSQL_DATABASE || 'kenbo_ecommerce_2026'
    };
  }
}

// 1. PRODUCTS & CATEGORIES (JOIN categories thay vì lưu dư thừa category_name)
export async function listCategories(): Promise<CategoryRecord[]> {
  const p = await getMySQLPool();
  const [rows]: any = await p.query('SELECT id, name, sort_order FROM categories ORDER BY sort_order ASC');
  return (rows || []).map((c: any) => ({
    id: c.id,
    name: c.name,
    sortOrder: Number(c.sort_order)
  }));
}

export async function upsertCategory(cat: CategoryRecord): Promise<CategoryRecord> {
  const p = await getMySQLPool();
  const id = String(cat.id || '').trim().toLowerCase();
  const name = String(cat.name || '').trim();
  const sortOrder = Number(cat.sortOrder || 0);
  if (!id || !name) throw new Error('Mã danh mục và tên danh mục là bắt buộc');
  await p.query(
    `INSERT INTO categories (id, name, sort_order) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name), sort_order = VALUES(sort_order)`,
    [id, name, sortOrder]
  );
  return { id, name, sortOrder };
}

export async function deleteCategory(id: string): Promise<boolean> {
  const p = await getMySQLPool();
  try {
    const [res]: any = await p.query('DELETE FROM categories WHERE id = ?', [id]);
    return res.affectedRows > 0;
  } catch (err: any) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new Error('Không thể xóa danh mục đang có sản phẩm. Hãy chuyển sản phẩm sang danh mục khác trước.');
    }
    throw err;
  }
}

export async function listProducts(filters?: {
  cat?: string;
  q?: string;
  age?: string;
  maxArea?: number;
  budget?: number;
  sort?: string;
  includeInactive?: boolean;
}): Promise<{ products: ProductRecord[]; categories: CategoryRecord[] }> {
  const p = await getMySQLPool();
  const [catRows]: any = await p.query('SELECT id, name, sort_order FROM categories ORDER BY sort_order ASC');

  const conds: string[] = filters?.includeInactive ? ['1 = 1'] : ['p.is_active = 1'];
  const params: any[] = [];

  if (filters?.cat && filters.cat !== 'all') {
    conds.push('p.category_id = ?');
    params.push(filters.cat);
  }
  if (filters?.q) {
    const q = `%${filters.q.trim()}%`;
    conds.push('(p.name LIKE ? OR c.name LIKE ? OR p.feature_summary LIKE ?)');
    params.push(q, q, q);
  }
  if (filters?.age) {
    const parts = filters.age.split('-').map(Number);
    if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
      conds.push('p.age_max >= ? AND p.age_min <= ?');
      params.push(parts[0], parts[1]);
    }
  }
  if (filters?.maxArea) {
    const ar = Number(filters.maxArea);
    if (ar === 99) {
      conds.push('(p.dim_l * p.dim_w) / 10000 >= 4');
    } else {
      conds.push('(p.dim_l * p.dim_w) / 10000 <= ?');
      params.push(ar);
    }
  }
  if (filters?.budget) {
    const b = Number(filters.budget);
    if (b === 1000000) {
      conds.push('p.price < 1000000');
    } else if (b === 3000000) {
      conds.push('p.price BETWEEN 1000000 AND 3000000');
    } else if (b === 99999999) {
      conds.push('p.price > 3000000');
    } else {
      conds.push('p.price <= ?');
      params.push(b);
    }
  }

  let orderSql = 'ORDER BY p.popularity DESC';
  if (filters?.sort === 'asc') orderSql = 'ORDER BY p.price ASC';
  else if (filters?.sort === 'desc') orderSql = 'ORDER BY p.price DESC';
  else if (filters?.sort === 'sale') {
    orderSql = 'ORDER BY (CASE WHEN p.old_price > 0 THEN 1 - p.price / p.old_price ELSE 0 END) DESC';
  }

  const [prodRows]: any = await p.query(
    `SELECT p.*, c.name AS category_name
     FROM products p
     JOIN categories c ON p.category_id = c.id
     WHERE ${conds.join(' AND ')}
     ${orderSql}`,
    params
  );

  const categories: CategoryRecord[] = (catRows || []).map((c: any) => ({
    id: c.id,
    name: c.name,
    sortOrder: Number(c.sort_order)
  }));

  const products: ProductRecord[] = (prodRows || []).map((r: any) => ({
    id: r.id,
    name: r.name,
    categoryId: r.category_id,
    categoryName: r.category_name,
    price: Number(r.price),
    oldPrice: Number(r.old_price || 0),
    imageUrl: r.image_url,
    ageMin: Number(r.age_min),
    ageMax: Number(r.age_max),
    ageLabel: r.age_label,
    dimL: Number(r.dim_l),
    dimW: Number(r.dim_w),
    dimH: Number(r.dim_h),
    safetyLoad: r.safety_load,
    featureSummary: r.feature_summary,
    youtubeId: r.youtube_id,
    modelGlbUrl: r.model_glb_url || null,
    modelUsdzUrl: r.model_usdz_url || null,
    popularity: Number(r.popularity),
    stockQty: Number(r.stock_qty),
    isActive: Boolean(r.is_active)
  }));

  return { products, categories };
}

export async function upsertProduct(prod: Partial<ProductRecord> & { id: string }): Promise<ProductRecord> {
  const p = await getMySQLPool();
  const [existingRows]: any = await p.query(
    `SELECT p.*, c.name AS category_name
     FROM products p
     JOIN categories c ON p.category_id = c.id
     WHERE p.id = ?`,
    [prod.id]
  );
  const existing = existingRows?.[0] || {};
  const categoryId = prod.categoryId ?? existing.category_id ?? 'xadu';

  const [catRows]: any = await p.query('SELECT name FROM categories WHERE id = ?', [categoryId]);
  const categoryName = catRows?.[0]?.name || 'Xà đu đa năng';

  const merged: ProductRecord = {
    id: prod.id,
    name: prod.name ?? existing.name ?? 'Sản phẩm mới',
    categoryId,
    categoryName,
    price: Number(prod.price ?? existing.price ?? 1000000),
    oldPrice: Number(prod.oldPrice ?? existing.old_price ?? 0),
    imageUrl: prod.imageUrl ?? existing.image_url ?? '/uploads/products/xadu-full.webp',
    ageMin: Number(prod.ageMin ?? existing.age_min ?? 1),
    ageMax: Number(prod.ageMax ?? existing.age_max ?? 6),
    ageLabel: prod.ageLabel ?? existing.age_label ?? `${prod.ageMin ?? 1}–${prod.ageMax ?? 6} tuổi`,
    dimL: Number(prod.dimL ?? existing.dim_l ?? 120),
    dimW: Number(prod.dimW ?? existing.dim_w ?? 80),
    dimH: Number(prod.dimH ?? existing.dim_h ?? 100),
    safetyLoad: prod.safetyLoad ?? existing.safety_load ?? 'Khung gỗ tự nhiên chắc chắn',
    featureSummary: prod.featureSummary ?? existing.feature_summary ?? 'Đồ chơi gỗ vận động tự nhiên Kenbo',
    youtubeId: prod.youtubeId ?? existing.youtube_id ?? '',
    modelGlbUrl: prod.modelGlbUrl !== undefined ? toNull(prod.modelGlbUrl) : (existing.model_glb_url || null),
    modelUsdzUrl: prod.modelUsdzUrl !== undefined ? toNull(prod.modelUsdzUrl) : (existing.model_usdz_url || null),
    popularity: Number(prod.popularity ?? existing.popularity ?? 80),
    stockQty: Number(prod.stockQty ?? existing.stock_qty ?? 20),
    isActive: prod.isActive ?? (existing.is_active !== undefined ? Boolean(existing.is_active) : true)
  };

  await p.query(
    `INSERT INTO products (id, name, category_id, price, old_price, image_url, age_min, age_max, age_label, dim_l, dim_w, dim_h, safety_load, feature_summary, youtube_id, model_glb_url, model_usdz_url, popularity, stock_qty, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       name = VALUES(name),
       category_id = VALUES(category_id),
       price = VALUES(price),
       old_price = VALUES(old_price),
       image_url = VALUES(image_url),
       age_min = VALUES(age_min),
       age_max = VALUES(age_max),
       age_label = VALUES(age_label),
       dim_l = VALUES(dim_l),
       dim_w = VALUES(dim_w),
       dim_h = VALUES(dim_h),
       safety_load = VALUES(safety_load),
       feature_summary = VALUES(feature_summary),
       youtube_id = VALUES(youtube_id),
       model_glb_url = VALUES(model_glb_url),
       model_usdz_url = VALUES(model_usdz_url),
       popularity = VALUES(popularity),
       stock_qty = VALUES(stock_qty),
       is_active = VALUES(is_active)`,
    [
      merged.id,
      merged.name,
      merged.categoryId,
      merged.price,
      merged.oldPrice,
      merged.imageUrl,
      merged.ageMin,
      merged.ageMax,
      merged.ageLabel,
      merged.dimL,
      merged.dimW,
      merged.dimH,
      merged.safetyLoad,
      merged.featureSummary,
      merged.youtubeId,
      merged.modelGlbUrl ?? null,
      merged.modelUsdzUrl ?? null,
      merged.popularity,
      merged.stockQty,
      merged.isActive ? 1 : 0
    ]
  );

  return merged;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const p = await getMySQLPool();
  try {
    const [res]: any = await p.query('DELETE FROM products WHERE id = ?', [id]);
    return res.affectedRows > 0;
  } catch (err: any) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new Error('Sản phẩm đã nằm trong đơn hàng cũ nên không thể xóa cứng. Bạn hãy chuyển trạng thái sang Ẩn (isActive = false).');
    }
    throw err;
  }
}

// 2. BLOG POSTS (Chuẩn 3NF: JOIN blog_categories + blog_post_takeaways + blog_post_products)
export async function listBlogPosts(cat?: string): Promise<BlogPostRecord[]> {
  const p = await getMySQLPool();
  const conds: string[] = [];
  const params: any[] = [];
  if (cat && cat !== 'all') {
    conds.push('b.category_id = ?');
    params.push(cat);
  }
  const whereSql = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
  const [rows]: any = await p.query(
    `SELECT b.*, bc.name AS category_name
     FROM blog_posts b
     JOIN blog_categories bc ON b.category_id = bc.id
     ${whereSql}
     ORDER BY b.is_featured DESC, b.created_at DESC`,
    params
  );

  if (!rows?.length) return [];
  const blogIds = rows.map((r: any) => r.id);

  const [takeawayRows]: any = await p.query(
    `SELECT blog_id, content FROM blog_post_takeaways WHERE blog_id IN (?) ORDER BY sort_order ASC, id ASC`,
    [blogIds]
  );
  const [relProdRows]: any = await p.query(
    `SELECT blog_id, product_id FROM blog_post_products WHERE blog_id IN (?) ORDER BY sort_order ASC`,
    [blogIds]
  );

  const takeawaysByBlog: Record<string, string[]> = {};
  for (const row of takeawayRows || []) {
    if (!takeawaysByBlog[row.blog_id]) takeawaysByBlog[row.blog_id] = [];
    takeawaysByBlog[row.blog_id].push(row.content);
  }

  const prodsByBlog: Record<string, string[]> = {};
  for (const row of relProdRows || []) {
    if (!prodsByBlog[row.blog_id]) prodsByBlog[row.blog_id] = [];
    prodsByBlog[row.blog_id].push(row.product_id);
  }

  return rows.map((r: any) => ({
    id: r.id,
    title: r.title,
    category: r.category_id,
    categoryName: r.category_name,
    targetAge: r.target_age,
    readTime: r.read_time,
    author: r.author,
    publishedDate: r.published_date,
    coverImage: r.cover_image,
    isFeatured: Boolean(r.is_featured),
    excerpt: r.excerpt,
    takeaways: takeawaysByBlog[r.id] || [],
    contentHtml: r.content_html,
    relatedProductIds: prodsByBlog[r.id] || []
  }));
}

export async function upsertBlogPost(post: Partial<BlogPostRecord> & { id: string }): Promise<BlogPostRecord> {
  const p = await getMySQLPool();
  const existingList = await listBlogPosts();
  const existing = existingList.find((b) => b.id === post.id);

  const catId = post.category ?? existing?.category ?? 'goc-choi';
  const [catRows]: any = await p.query('SELECT name FROM blog_categories WHERE id = ?', [catId]);
  const categoryName = catRows?.[0]?.name || '🏢 Góc chơi chung cư';

  const merged: BlogPostRecord = {
    id: post.id,
    title: post.title ?? existing?.title ?? 'Bài viết cẩm nang mới',
    category: catId,
    categoryName,
    targetAge: post.targetAge ?? existing?.targetAge ?? '1–6 tuổi',
    readTime: post.readTime ?? existing?.readTime ?? '4 phút đọc',
    author: post.author ?? existing?.author ?? 'Kenbo Team',
    publishedDate: post.publishedDate ?? existing?.publishedDate ?? new Date().toLocaleDateString('vi-VN'),
    coverImage: post.coverImage ?? existing?.coverImage ?? '/uploads/products/pikler-flex.webp',
    isFeatured: Boolean(post.isFeatured ?? existing?.isFeatured ?? false),
    excerpt: post.excerpt ?? existing?.excerpt ?? '',
    takeaways: post.takeaways ?? existing?.takeaways ?? ['Gỗ tự nhiên an toàn, chừa vùng đệm 50 cm quanh khung.'],
    contentHtml: post.contentHtml ?? existing?.contentHtml ?? '<p>Nội dung cẩm nang Kenbo.</p>',
    relatedProductIds: post.relatedProductIds ?? existing?.relatedProductIds ?? ['xadu-full', 'pikler-tri']
  };

  const conn = await p.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(
      `INSERT INTO blog_posts (id, title, category_id, target_age, read_time, author, published_date, cover_image, is_featured, excerpt, content_html)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         category_id = VALUES(category_id),
         target_age = VALUES(target_age),
         read_time = VALUES(read_time),
         author = VALUES(author),
         published_date = VALUES(published_date),
         cover_image = VALUES(cover_image),
         is_featured = VALUES(is_featured),
         excerpt = VALUES(excerpt),
         content_html = VALUES(content_html)`,
      [
        merged.id,
        merged.title,
        merged.category,
        merged.targetAge,
        merged.readTime,
        merged.author,
        merged.publishedDate,
        merged.coverImage,
        merged.isFeatured ? 1 : 0,
        merged.excerpt,
        merged.contentHtml
      ]
    );

    await conn.query('DELETE FROM blog_post_takeaways WHERE blog_id = ?', [merged.id]);
    for (let i = 0; i < merged.takeaways.length; i++) {
      await conn.query(
        'INSERT INTO blog_post_takeaways (blog_id, sort_order, content) VALUES (?, ?, ?)',
        [merged.id, i + 1, merged.takeaways[i]]
      );
    }

    await conn.query('DELETE FROM blog_post_products WHERE blog_id = ?', [merged.id]);
    for (let i = 0; i < merged.relatedProductIds.length; i++) {
      const pid = merged.relatedProductIds[i];
      const [pExists]: any = await conn.query('SELECT id FROM products WHERE id = ?', [pid]);
      if (pExists?.length) {
        await conn.query(
          'INSERT IGNORE INTO blog_post_products (blog_id, product_id, sort_order) VALUES (?, ?, ?)',
          [merged.id, pid, i + 1]
        );
      }
    }

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return merged;
}

export async function deleteBlogPost(id: string): Promise<boolean> {
  const p = await getMySQLPool();
  const [res]: any = await p.query('DELETE FROM blog_posts WHERE id = ?', [id]);
  return res.affectedRows > 0;
}

// 3. SHIPPING CALCULATOR
export async function calculateBulkyShipping(
  province: string,
  items: { productId: string; quantity: number }[]
) {
  const { products } = await listProducts();
  let totalAreaM2 = 0;
  let totalPrice = 0;

  for (const item of items) {
    const prod = products.find((x) => x.id === item.productId);
    if (prod) {
      totalAreaM2 += ((prod.dimL * prod.dimW) / 10000) * item.quantity;
      totalPrice += prod.price * item.quantity;
    }
  }

  const prov = (province || 'TP. Hồ Chí Minh').toLowerCase();
  const isMetro =
    prov.includes('hồ chí minh') ||
    prov.includes('hcm') ||
    prov.includes('hà nội') ||
    prov.includes('đồng nai') ||
    prov.includes('bình dương');

  let shippingFee = 0;
  if (totalPrice >= 8000000 && isMetro) {
    shippingFee = 0;
  } else {
    const baseFee = isMetro ? 65000 : 110000;
    const bulkySurcharge = Math.round(totalAreaM2 * (isMetro ? 35000 : 55000));
    shippingFee = Math.round((baseFee + bulkySurcharge) / 5000) * 5000;
  }

  return {
    shippingFee,
    estimatedDays: isMetro ? 'Giao nhanh trong 24h – 48h' : 'Giao tận nhà 2 – 4 ngày làm việc',
    packagingNote:
      'Đóng gói 3 lớp chống sốc (Màng co chống ẩm + Xốp nổ bọc góc + Thùng carton 5 lớp). Cho phép mở thùng đồng kiểm bề mặt gỗ trước khi thanh toán COD.'
  };
}

// 4. VOUCHERS & CLAIMS
function mapVoucherRow(r: any): VoucherRecord {
  return {
    code: r.code,
    title: r.title,
    discountType: r.discount_type,
    discountValue: Number(r.discount_value),
    maxDiscountAmount: Number(r.max_discount_amount || 0),
    minOrderAmount: Number(r.min_order_amount || 0),
    requiredStars: Number(r.required_stars || 0),
    isActive: Boolean(r.is_active)
  };
}

export async function listVouchers(): Promise<VoucherRecord[]> {
  const p = await getMySQLPool();
  const [rows]: any = await p.query('SELECT * FROM vouchers WHERE is_active = 1 ORDER BY required_stars ASC');
  return (rows || []).map(mapVoucherRow);
}

export async function listVouchersAll(): Promise<VoucherRecord[]> {
  const p = await getMySQLPool();
  const [rows]: any = await p.query('SELECT * FROM vouchers ORDER BY required_stars ASC, code ASC');
  return (rows || []).map(mapVoucherRow);
}

export async function upsertVoucher(v: Partial<VoucherRecord> & { code: string }): Promise<VoucherRecord> {
  const p = await getMySQLPool();
  const code = String(v.code || '').trim().toUpperCase();
  if (!code) throw new Error('Mã Voucher là bắt buộc');
  const title = String(v.title || 'Ưu đãi Kenbo').trim();
  const discountType = (v.discountType || 'FIXED_ORDER') as VoucherRecord['discountType'];
  const discountValue = Number(v.discountValue || 0);
  const maxDiscountAmount = Number(v.maxDiscountAmount || 0);
  const minOrderAmount = Number(v.minOrderAmount || 0);
  const requiredStars = Number(v.requiredStars || 0);
  const isActive = v.isActive === undefined ? 1 : v.isActive ? 1 : 0;

  await p.query(
    `INSERT INTO vouchers (code, title, discount_type, discount_value, max_discount_amount, min_order_amount, required_stars, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       title = VALUES(title),
       discount_type = VALUES(discount_type),
       discount_value = VALUES(discount_value),
       max_discount_amount = VALUES(max_discount_amount),
       min_order_amount = VALUES(min_order_amount),
       required_stars = VALUES(required_stars),
       is_active = VALUES(is_active)`,
    [code, title, discountType, discountValue, maxDiscountAmount, minOrderAmount, requiredStars, isActive]
  );
  return {
    code,
    title,
    discountType,
    discountValue,
    maxDiscountAmount,
    minOrderAmount,
    requiredStars,
    isActive: Boolean(isActive)
  };
}

export async function deleteVoucher(code: string): Promise<boolean> {
  const p = await getMySQLPool();
  const [res]: any = await p.query('DELETE FROM vouchers WHERE code = ?', [code.trim().toUpperCase()]);
  return res.affectedRows > 0;
}

export async function listVoucherClaims(sessionKey: string): Promise<VoucherClaimRecord[]> {
  const p = await getMySQLPool();
  const [rows]: any = await p.query(
    `SELECT c.*, v.title, v.discount_type, v.discount_value, v.max_discount_amount, v.min_order_amount, v.required_stars, v.is_active
     FROM voucher_claims c
     JOIN vouchers v ON c.voucher_code = v.code
     WHERE c.session_key = ?
     ORDER BY c.unlocked_at DESC`,
    [sessionKey]
  );
  return (rows || []).map((r: any) => ({
    id: Number(r.id),
    sessionKey: r.session_key,
    voucherCode: r.voucher_code,
    unlockedAt: new Date(r.unlocked_at).toISOString(),
    expiresAt: new Date(r.expires_at).toISOString(),
    isUsed: Boolean(r.is_used),
    voucher: mapVoucherRow({
      code: r.voucher_code,
      title: r.title,
      discount_type: r.discount_type,
      discount_value: r.discount_value,
      max_discount_amount: r.max_discount_amount,
      min_order_amount: r.min_order_amount,
      required_stars: r.required_stars,
      is_active: r.is_active
    })
  }));
}

export async function claimEarnedVouchers(
  sessionKey: string,
  stars: number,
  extraCodes: string[] = []
): Promise<VoucherClaimRecord[]> {
  const p = await getMySQLPool();
  const allVouchers = await listVouchers();
  const eligible = allVouchers.filter(
    (v) => (v.requiredStars > 0 && stars >= v.requiredStars) || extraCodes.includes(v.code)
  );
  const newlyUnlocked: VoucherClaimRecord[] = [];

  for (const v of eligible) {
    const [res]: any = await p.query(
      `INSERT IGNORE INTO voucher_claims (session_key, voucher_code, unlocked_at, expires_at, is_used)
       VALUES (?, ?, NOW(), DATE_ADD(NOW(), INTERVAL 72 HOUR), 0)`,
      [sessionKey, v.code]
    );
    if (res.affectedRows > 0) {
      newlyUnlocked.push({
        id: Number(res.insertId),
        sessionKey,
        voucherCode: v.code,
        unlockedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
        isUsed: false,
        voucher: v
      });
    }
  }
  return newlyUnlocked;
}

export async function validateVoucher(
  rawCode: string,
  subtotalAmount: number,
  shippingFee: number
): Promise<{
  valid: boolean;
  reason?: string;
  discountAmount: number;
  finalTotal: number;
  voucher?: VoucherRecord;
}> {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    return { valid: false, reason: 'Chưa nhập mã Voucher', discountAmount: 0, finalTotal: subtotalAmount + shippingFee };
  }
  const p = await getMySQLPool();
  const [rows]: any = await p.query('SELECT * FROM vouchers WHERE code = ? AND is_active = 1', [code]);
  if (!rows?.length) {
    return { valid: false, reason: `Mã "${code}" không tồn tại hoặc đã hết hạn`, discountAmount: 0, finalTotal: subtotalAmount + shippingFee };
  }
  const v = mapVoucherRow(rows[0]);
  if (subtotalAmount < v.minOrderAmount) {
    return {
      valid: false,
      reason: `Mã ${v.code} áp dụng cho đơn từ ${v.minOrderAmount.toLocaleString('vi-VN')} ₫`,
      discountAmount: 0,
      finalTotal: subtotalAmount + shippingFee,
      voucher: v
    };
  }

  let discountAmount = 0;
  if (v.discountType === 'FIXED_SHIP') {
    discountAmount = Math.min(v.discountValue, shippingFee);
  } else if (v.discountType === 'PERCENT_ORDER') {
    const pct = Math.round((subtotalAmount * v.discountValue) / 100);
    discountAmount = v.maxDiscountAmount > 0 ? Math.min(pct, v.maxDiscountAmount) : pct;
  } else {
    discountAmount = Math.min(v.discountValue, subtotalAmount);
  }

  const finalTotal = Math.max(0, subtotalAmount + shippingFee - discountAmount);
  return { valid: true, discountAmount, finalTotal, voucher: v };
}

// 5. USERS & ROLES (ADMIN / MEMBER)
function mapUserRow(r: any): UserRecord {
  return {
    id: Number(r.id),
    username: r.username,
    email: r.email || null,
    role: r.role === 'ADMIN' ? 'ADMIN' : 'MEMBER',
    isActive: Boolean(r.is_active),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString()
  };
}

export async function listUsers(): Promise<UserRecord[]> {
  const p = await getMySQLPool();
  const [rows]: any = await p.query('SELECT * FROM users ORDER BY id DESC');
  return (rows || []).map(mapUserRow);
}

export async function upsertUser(payload: {
  id?: number;
  username: string;
  email?: string | null;
  password?: string | null;
  role?: UserRole;
  isActive?: boolean;
}): Promise<UserRecord> {
  const p = await getMySQLPool();
  const username = String(payload.username || '').trim();
  const role: UserRole = String(payload.role || 'MEMBER').toUpperCase() === 'ADMIN' ? 'ADMIN' : 'MEMBER';
  const email = toNull(payload.email);
  const isActive = payload.isActive === undefined ? 1 : payload.isActive ? 1 : 0;
  const pwdHash = payload.password && payload.password.trim().length > 0 ? hashPassword(payload.password.trim()) : null;

  if (payload.id) {
    if (pwdHash) {
      await p.query(
        `UPDATE users SET username = ?, email = ?, password_hash = ?, role = ?, is_active = ? WHERE id = ?`,
        [username, email, pwdHash, role, isActive, payload.id]
      );
    } else {
      await p.query(`UPDATE users SET username = ?, email = ?, role = ?, is_active = ? WHERE id = ?`, [
        username,
        email,
        role,
        isActive,
        payload.id
      ]);
    }
    const [rows]: any = await p.query('SELECT * FROM users WHERE id = ?', [payload.id]);
    return mapUserRow(rows[0]);
  }

  await p.query(
    `INSERT INTO users (username, email, password_hash, role, is_active)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       email = COALESCE(VALUES(email), email),
       password_hash = COALESCE(VALUES(password_hash), password_hash),
       role = VALUES(role),
       is_active = VALUES(is_active)`,
    [username, email, pwdHash, role, isActive]
  );
  const [rows]: any = await p.query('SELECT * FROM users WHERE username = ?', [username]);
  return mapUserRow(rows[0]);
}

export async function authenticateAdmin(usernameOrEmail: string, password: string): Promise<UserRecord | null> {
  const p = await getMySQLPool();
  const ident = String(usernameOrEmail || '').trim();
  if (!ident || !password) return null;
  const [rows]: any = await p.query(
    `SELECT * FROM users WHERE (username = ? OR email = ?) AND role = 'ADMIN' AND is_active = 1 LIMIT 1`,
    [ident, ident]
  );
  if (!rows?.length) return null;
  const row = rows[0];
  if (!verifyPassword(password, row.password_hash)) return null;
  return mapUserRow(row);
}

export async function deleteUser(id: number): Promise<boolean> {
  const p = await getMySQLPool();
  const [rows]: any = await p.query('SELECT role FROM users WHERE id = ?', [id]);
  if (!rows?.length) return false;
  if (rows[0].role === 'ADMIN') {
    const [admins]: any = await p.query(`SELECT COUNT(*) AS cnt FROM users WHERE role = 'ADMIN' AND is_active = 1`);
    if (admins[0].cnt <= 1) {
      throw new Error('Không thể xóa tài khoản ADMIN hoạt động cuối cùng trong hệ thống');
    }
  }
  const [res]: any = await p.query('DELETE FROM users WHERE id = ?', [id]);
  return res.affectedRows > 0;
}

// 6. MEMBERS (ID = Số điện thoại)
function mapMemberRow(r: any): MemberRecord {
  return {
    id: r.id,
    userId: r.user_id ? Number(r.user_id) : null,
    fullName: r.full_name || null,
    email: r.email || null,
    gender: r.gender || null,
    birthDate: r.birth_date || null,
    province: r.province || null,
    district: r.district || null,
    ward: r.ward || null,
    address: r.address || null,
    childAgeGroup: r.child_age_group || null,
    note: r.note || null,
    totalOrders: Number(r.total_orders || 0),
    totalSpent: Number(r.total_spent || 0),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
    role: r.role ? (r.role === 'ADMIN' ? 'ADMIN' : 'MEMBER') : undefined
  };
}

export async function listMembers(): Promise<MemberRecord[]> {
  const p = await getMySQLPool();
  const [rows]: any = await p.query(`
    SELECT m.*, u.role
    FROM members m
    LEFT JOIN users u ON m.user_id = u.id
    ORDER BY m.updated_at DESC
  `);
  return (rows || []).map(mapMemberRow);
}

export async function getMemberByPhone(phone: string): Promise<MemberRecord | null> {
  const id = cleanPhone(phone);
  if (!id) return null;
  const p = await getMySQLPool();
  const [rows]: any = await p.query(
    `SELECT m.*, u.role FROM members m LEFT JOIN users u ON m.user_id = u.id WHERE m.id = ?`,
    [id]
  );
  if (!rows?.length) return null;
  return mapMemberRow(rows[0]);
}

export async function upsertMember(payload: {
  id: string;
  fullName?: string | null;
  email?: string | null;
  gender?: string | null;
  birthDate?: string | null;
  province?: string | null;
  district?: string | null;
  ward?: string | null;
  address?: string | null;
  childAgeGroup?: string | null;
  note?: string | null;
  role?: UserRole;
}): Promise<MemberRecord> {
  const phone = cleanPhone(payload.id);
  if (!phone) throw new Error('Số điện thoại (ID Member) là bắt buộc');
  const p = await getMySQLPool();

  const role: UserRole = String(payload.role || 'MEMBER').toUpperCase() === 'ADMIN' ? 'ADMIN' : 'MEMBER';
  const email = toNull(payload.email);

  await p.query(
    `INSERT INTO users (username, email, role)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE email = COALESCE(VALUES(email), email)`,
    [phone, email, role]
  );
  const [uRows]: any = await p.query('SELECT id FROM users WHERE username = ?', [phone]);
  const userId = uRows[0].id;

  await p.query(
    `INSERT INTO members (id, user_id, full_name, email, gender, birth_date, province, district, ward, address, child_age_group, note)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       user_id = COALESCE(user_id, VALUES(user_id)),
       full_name = COALESCE(VALUES(full_name), full_name),
       email = COALESCE(VALUES(email), email),
       gender = COALESCE(VALUES(gender), gender),
       birth_date = COALESCE(VALUES(birth_date), birth_date),
       province = COALESCE(VALUES(province), province),
       district = COALESCE(VALUES(district), district),
       ward = COALESCE(VALUES(ward), ward),
       address = COALESCE(VALUES(address), address),
       child_age_group = COALESCE(VALUES(child_age_group), child_age_group),
       note = COALESCE(VALUES(note), note)`,
    [
      phone,
      userId,
      toNull(payload.fullName),
      email,
      toNull(payload.gender),
      toNull(payload.birthDate),
      toNull(payload.province),
      toNull(payload.district),
      toNull(payload.ward),
      toNull(payload.address),
      toNull(payload.childAgeGroup),
      toNull(payload.note)
    ]
  );

  const member = await getMemberByPhone(phone);
  return member!;
}

export async function deleteMember(id: string): Promise<boolean> {
  const p = await getMySQLPool();
  const phone = cleanPhone(id);
  try {
    const [res]: any = await p.query('DELETE FROM members WHERE id = ?', [phone]);
    return res.affectedRows > 0;
  } catch (err: any) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new Error('Không thể xóa Member đã có đơn hàng liên kết. Hãy xóa các đơn hàng của khách này trước.');
    }
    throw err;
  }
}

// 7. ORDERS (Liên kết FK Member + Voucher + Product + Referral)
export async function listOrders(query?: { code?: string; phone?: string }): Promise<OrderRecord[]> {
  const p = await getMySQLPool();
  let sql = 'SELECT * FROM orders';
  const params: any[] = [];
  const conds: string[] = [];

  if (query?.code) {
    conds.push('order_code LIKE ?');
    params.push(`%${query.code.trim()}%`);
  }
  if (query?.phone) {
    const ph = cleanPhone(query.phone);
    conds.push('(member_id LIKE ? OR customer_phone LIKE ?)');
    params.push(`%${ph}%`, `%${ph}%`);
  }
  if (conds.length) sql += ' WHERE ' + conds.join(' AND ');
  sql += ' ORDER BY created_at DESC, id DESC';

  const [orderRows]: any = await p.query(sql, params);
  if (!orderRows?.length) return [];

  const orderIds = orderRows.map((o: any) => o.id);
  const [itemRows]: any = await p.query('SELECT * FROM order_items WHERE order_id IN (?)', [orderIds]);
  const itemsByOrder: Record<number, OrderItemRecord[]> = {};
  for (const it of itemRows || []) {
    if (!itemsByOrder[it.order_id]) itemsByOrder[it.order_id] = [];
    itemsByOrder[it.order_id].push({
      productId: it.product_id,
      productName: it.product_name,
      unitPrice: Number(it.unit_price),
      quantity: Number(it.quantity),
      lineTotal: Number(it.line_total)
    });
  }

  return orderRows.map((o: any) => ({
    id: Number(o.id),
    orderCode: o.order_code,
    memberId: o.member_id,
    customerName: o.customer_name || null,
    customerPhone: o.customer_phone,
    province: o.province || null,
    shippingAddress: o.shipping_address || null,
    paymentMethod: o.payment_method,
    paymentStatus: o.payment_status,
    orderStatus: o.order_status,
    subtotalAmount: Number(o.subtotal_amount),
    shippingFee: Number(o.shipping_fee),
    voucherCode: o.voucher_code || null,
    discountAmount: Number(o.discount_amount || 0),
    referralCode: o.referral_code || null,
    totalAmount: Number(o.total_amount),
    customerNote: o.customer_note || null,
    createdAt: o.created_at ? new Date(o.created_at).toISOString() : new Date().toISOString(),
    items: itemsByOrder[o.id] || []
  }));
}

export async function createOrder(payload: {
  customerPhone: string;
  customerName?: string | null;
  email?: string | null;
  gender?: string | null;
  birthDate?: string | null;
  province?: string | null;
  district?: string | null;
  ward?: string | null;
  shippingAddress?: string | null;
  childAgeGroup?: string | null;
  paymentMethod?: string;
  customerNote?: string | null;
  voucherCode?: string | null;
  referralCode?: string | null;
  sessionKey?: string | null;
  items: { productId: string; quantity: number }[];
}): Promise<OrderRecord> {
  const phone = cleanPhone(payload.customerPhone);
  if (!phone) throw new Error('Số điện thoại (ID Member) là bắt buộc khi đặt hàng');
  if (!payload.items?.length) throw new Error('Giỏ hàng trống');

  const p = await getMySQLPool();
  const { products } = await listProducts();

  const orderItems: OrderItemRecord[] = [];
  let subtotalAmount = 0;

  for (const it of payload.items) {
    const prod = products.find((x) => x.id === it.productId);
    if (!prod || it.quantity <= 0) continue;
    const lineTotal = prod.price * it.quantity;
    subtotalAmount += lineTotal;
    orderItems.push({
      productId: prod.id,
      productName: prod.name,
      unitPrice: prod.price,
      quantity: it.quantity,
      lineTotal
    });
  }

  if (!orderItems.length) throw new Error('Không có sản phẩm hợp lệ trong giỏ hàng');

  const provinceVal = toNull(payload.province);
  const shipEst = await calculateBulkyShipping(provinceVal || 'TP. Hồ Chí Minh', payload.items);

  let appliedVoucherCode: string | null = null;
  let discountAmount = 0;
  if (payload.voucherCode) {
    const check = await validateVoucher(payload.voucherCode, subtotalAmount, shipEst.shippingFee);
    if (check.valid && check.voucher) {
      appliedVoucherCode = check.voucher.code;
      discountAmount = check.discountAmount;
    }
  }

  const totalAmount = Math.max(0, subtotalAmount + shipEst.shippingFee - discountAmount);
  const orderCode = 'KB' + Date.now().toString().slice(-8);
  const paymentMethod = payload.paymentMethod || 'COD';
  const paymentStatus = paymentMethod === 'COD' ? 'UNPAID' : 'PENDING_TRANSFER';
  const referralCode = toNull(payload.referralCode);

  const conn = await p.getConnection();
  try {
    await conn.beginTransaction();

    const email = toNull(payload.email);
    await conn.query(
      `INSERT INTO users (username, email, role)
       VALUES (?, ?, 'MEMBER')
       ON DUPLICATE KEY UPDATE email = COALESCE(VALUES(email), email)`,
      [phone, email]
    );
    const [uRows]: any = await conn.query('SELECT id FROM users WHERE username = ?', [phone]);
    const userId = uRows[0].id;

    const customerName = toNull(payload.customerName);
    const shippingAddress = toNull(payload.shippingAddress);

    await conn.query(
      `INSERT INTO members (id, user_id, full_name, email, gender, birth_date, province, district, ward, address, child_age_group, note, total_orders, total_spent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
       ON DUPLICATE KEY UPDATE
         user_id = COALESCE(user_id, VALUES(user_id)),
         full_name = COALESCE(VALUES(full_name), full_name),
         email = COALESCE(VALUES(email), email),
         gender = COALESCE(VALUES(gender), gender),
         birth_date = COALESCE(VALUES(birth_date), birth_date),
         province = COALESCE(VALUES(province), province),
         district = COALESCE(VALUES(district), district),
         ward = COALESCE(VALUES(ward), ward),
         address = COALESCE(VALUES(address), address),
         child_age_group = COALESCE(VALUES(child_age_group), child_age_group),
         note = COALESCE(VALUES(note), note),
         total_orders = total_orders + 1,
         total_spent = total_spent + VALUES(total_spent)`,
      [
        phone,
        userId,
        customerName,
        email,
        toNull(payload.gender),
        toNull(payload.birthDate),
        provinceVal,
        toNull(payload.district),
        toNull(payload.ward),
        shippingAddress,
        toNull(payload.childAgeGroup),
        toNull(payload.customerNote),
        totalAmount
      ]
    );

    const [res]: any = await conn.query(
      `INSERT INTO orders (order_code, member_id, customer_name, customer_phone, province, shipping_address, payment_method, payment_status, order_status, subtotal_amount, shipping_fee, voucher_code, discount_amount, referral_code, total_amount, customer_note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderCode,
        phone,
        customerName,
        phone,
        provinceVal,
        shippingAddress,
        paymentMethod,
        paymentStatus,
        subtotalAmount,
        shipEst.shippingFee,
        appliedVoucherCode,
        discountAmount,
        referralCode,
        totalAmount,
        toNull(payload.customerNote)
      ]
    );

    const orderId = Number(res.insertId);
    for (const item of orderItems) {
      await conn.query(
        `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [orderId, item.productId, item.productName, item.unitPrice, item.quantity, item.lineTotal]
      );
      await conn.query(
        `UPDATE products SET stock_qty = GREATEST(0, stock_qty - ?) WHERE id = ?`,
        [item.quantity, item.productId]
      );
    }

    if (appliedVoucherCode && payload.sessionKey) {
      await conn.query(
        `UPDATE voucher_claims SET is_used = 1 WHERE session_key = ? AND voucher_code = ?`,
        [payload.sessionKey, appliedVoucherCode]
      );
    }

    if (referralCode) {
      // Kiểm tra referral_code tồn tại trong game_progress trước khi ghi log (thỏa mãn FK fk_ref_referrer & fk_ref_referee)
      const [refOwner]: any = await conn.query('SELECT session_key FROM game_progress WHERE referral_code = ?', [referralCode]);
      if (refOwner?.length) {
        const refereeKey = payload.sessionKey || `order_${phone}`;
        const [refereeExists]: any = await conn.query('SELECT session_key FROM game_progress WHERE session_key = ?', [refereeKey]);
        if (!refereeExists?.length) {
          await conn.query(
            `INSERT INTO game_progress (session_key, continue_code, parent_phone, referral_code, referred_by_code)
             VALUES (?, ?, ?, ?, ?)`,
            [refereeKey, genCode('KB', 6), phone, genCode('HERO', 4), referralCode]
          );
        }
        await conn.query(
          `INSERT INTO referral_logs (referrer_code, referee_session_key, order_code, reward_status)
           VALUES (?, ?, ?, 'ORDERED')`,
          [referralCode, refereeKey, orderCode]
        );
        await conn.query(`UPDATE game_progress SET stars = stars + 5 WHERE referral_code = ?`, [referralCode]);
      }
    }

    await conn.commit();

    return {
      id: orderId,
      orderCode,
      memberId: phone,
      customerName,
      customerPhone: phone,
      province: provinceVal,
      shippingAddress,
      paymentMethod,
      paymentStatus,
      orderStatus: 'PENDING',
      subtotalAmount,
      shippingFee: shipEst.shippingFee,
      voucherCode: appliedVoucherCode,
      discountAmount,
      referralCode,
      totalAmount,
      customerNote: toNull(payload.customerNote),
      createdAt: new Date().toISOString(),
      items: orderItems
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function updateOrderStatus(
  orderCode: string,
  orderStatus: string,
  paymentStatus?: string
): Promise<OrderRecord | null> {
  const p = await getMySQLPool();
  const [rows]: any = await p.query('SELECT * FROM orders WHERE order_code = ?', [orderCode]);
  if (!rows?.length) return null;

  const prev = rows[0];
  const nextPayStatus = paymentStatus || prev.payment_status;
  await p.query('UPDATE orders SET order_status = ?, payment_status = ? WHERE order_code = ?', [
    orderStatus,
    nextPayStatus,
    orderCode
  ]);

  if (prev.order_status !== 'CANCELLED' && orderStatus === 'CANCELLED') {
    await p.query(
      `UPDATE members
       SET total_orders = GREATEST(0, total_orders - 1),
           total_spent = GREATEST(0, total_spent - ?)
       WHERE id = ?`,
      [Number(prev.total_amount || 0), prev.member_id]
    );
    const [items]: any = await p.query('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [prev.id]);
    for (const it of items || []) {
      await p.query('UPDATE products SET stock_qty = stock_qty + ? WHERE id = ?', [it.quantity, it.product_id]);
    }
  }

  const updated = await listOrders({ code: orderCode });
  return updated[0] || null;
}

export async function updateOrderDetails(
  orderCode: string,
  payload: {
    customerName?: string | null;
    province?: string | null;
    shippingAddress?: string | null;
    paymentMethod?: string;
    paymentStatus?: string;
    orderStatus?: string;
    shippingFee?: number;
    customerNote?: string | null;
  }
): Promise<OrderRecord | null> {
  const p = await getMySQLPool();
  const [rows]: any = await p.query('SELECT * FROM orders WHERE order_code = ?', [orderCode]);
  if (!rows?.length) return null;
  const cur = rows[0];

  const nextStatus = payload.orderStatus ?? cur.order_status;
  const nextPayStatus = payload.paymentStatus ?? cur.payment_status;
  const nextShipFee = payload.shippingFee !== undefined ? Number(payload.shippingFee) : Number(cur.shipping_fee);
  const nextTotal = Math.max(0, Number(cur.subtotal_amount) + nextShipFee - Number(cur.discount_amount || 0));

  await p.query(
    `UPDATE orders
     SET customer_name = ?, province = ?, shipping_address = ?, payment_method = ?,
         payment_status = ?, order_status = ?, shipping_fee = ?, total_amount = ?, customer_note = ?
     WHERE order_code = ?`,
    [
      payload.customerName !== undefined ? toNull(payload.customerName) : cur.customer_name,
      payload.province !== undefined ? toNull(payload.province) : cur.province,
      payload.shippingAddress !== undefined ? toNull(payload.shippingAddress) : cur.shipping_address,
      payload.paymentMethod ?? cur.payment_method,
      nextPayStatus,
      nextStatus,
      nextShipFee,
      nextTotal,
      payload.customerNote !== undefined ? toNull(payload.customerNote) : cur.customer_note,
      orderCode
    ]
  );

  if (cur.order_status !== 'CANCELLED' && nextStatus === 'CANCELLED') {
    await p.query(
      `UPDATE members SET total_orders = GREATEST(0, total_orders - 1), total_spent = GREATEST(0, total_spent - ?) WHERE id = ?`,
      [Number(cur.total_amount || 0), cur.member_id]
    );
    const [items]: any = await p.query('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [cur.id]);
    for (const it of items || []) {
      await p.query('UPDATE products SET stock_qty = stock_qty + ? WHERE id = ?', [it.quantity, it.product_id]);
    }
  }

  const updated = await listOrders({ code: orderCode });
  return updated[0] || null;
}

export async function deleteOrder(orderCode: string): Promise<boolean> {
  const p = await getMySQLPool();
  const [rows]: any = await p.query('SELECT * FROM orders WHERE order_code = ?', [orderCode]);
  if (!rows?.length) return false;
  const cur = rows[0];

  if (cur.order_status !== 'CANCELLED') {
    await p.query(
      `UPDATE members SET total_orders = GREATEST(0, total_orders - 1), total_spent = GREATEST(0, total_spent - ?) WHERE id = ?`,
      [Number(cur.total_amount || 0), cur.member_id]
    );
    const [items]: any = await p.query('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [cur.id]);
    for (const it of items || []) {
      await p.query('UPDATE products SET stock_qty = stock_qty + ? WHERE id = ?', [it.quantity, it.product_id]);
    }
  }

  const [res]: any = await p.query('DELETE FROM orders WHERE order_code = ?', [orderCode]);
  return res.affectedRows > 0;
}

// 8. ZALO LEADS (Liên kết FK tới members)
export async function listZaloLeads(): Promise<ZaloLeadRecord[]> {
  const p = await getMySQLPool();
  const [rows]: any = await p.query('SELECT * FROM zalo_leads ORDER BY created_at DESC, id DESC');
  return (rows || []).map((r: any) => ({
    id: Number(r.id),
    leadCode: r.lead_code,
    memberId: r.member_id || null,
    parentName: r.parent_name,
    zaloPhone: r.zalo_phone,
    inquiryType: r.inquiry_type,
    chatContext: r.chat_context || null,
    status: r.status,
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString()
  }));
}

export async function createZaloLead(payload: {
  parentName: string;
  zaloPhone: string;
  inquiryType: string;
  chatContext?: string;
}): Promise<ZaloLeadRecord> {
  const p = await getMySQLPool();
  const leadCode = 'ZL' + Date.now().toString().slice(-6);
  const phone = cleanPhone(payload.zaloPhone);
  const name = payload.parentName.trim();

  let memberId: string | null = null;
  if (phone) {
    await p.query(`INSERT IGNORE INTO members (id, full_name) VALUES (?, ?)`, [phone, name]);
    memberId = phone;
  }

  const [res]: any = await p.query(
    `INSERT INTO zalo_leads (lead_code, member_id, parent_name, zalo_phone, inquiry_type, chat_context, status)
     VALUES (?, ?, ?, ?, ?, ?, 'NEW')`,
    [leadCode, memberId, name, phone, payload.inquiryType, toNull(payload.chatContext)]
  );

  return {
    id: Number(res.insertId),
    leadCode,
    memberId,
    parentName: name,
    zaloPhone: phone,
    inquiryType: payload.inquiryType,
    chatContext: toNull(payload.chatContext),
    status: 'NEW',
    createdAt: new Date().toISOString()
  };
}

export async function updateZaloLeadStatus(leadCode: string, status: string): Promise<ZaloLeadRecord | null> {
  return updateZaloLead(leadCode, { status });
}

export async function updateZaloLead(
  leadCode: string,
  payload: { parentName?: string; zaloPhone?: string; inquiryType?: string; chatContext?: string | null; status?: string }
): Promise<ZaloLeadRecord | null> {
  const p = await getMySQLPool();
  const [curRows]: any = await p.query('SELECT * FROM zalo_leads WHERE lead_code = ?', [leadCode]);
  if (!curRows?.length) return null;
  const cur = curRows[0];

  const nextPhone = payload.zaloPhone !== undefined ? cleanPhone(payload.zaloPhone) : cur.zalo_phone;
  const nextName = payload.parentName !== undefined ? payload.parentName.trim() : cur.parent_name;
  let memberId = cur.member_id;
  if (nextPhone) {
    await p.query(`INSERT IGNORE INTO members (id, full_name) VALUES (?, ?)`, [nextPhone, nextName]);
    memberId = nextPhone;
  }

  await p.query(
    `UPDATE zalo_leads SET member_id = ?, parent_name = ?, zalo_phone = ?, inquiry_type = ?, chat_context = ?, status = ? WHERE lead_code = ?`,
    [
      memberId,
      nextName,
      nextPhone,
      payload.inquiryType ?? cur.inquiry_type,
      payload.chatContext !== undefined ? toNull(payload.chatContext) : cur.chat_context,
      payload.status ?? cur.status,
      leadCode
    ]
  );

  const [rows]: any = await p.query('SELECT * FROM zalo_leads WHERE lead_code = ?', [leadCode]);
  const r = rows[0];
  return {
    id: Number(r.id),
    leadCode: r.lead_code,
    memberId: r.member_id || null,
    parentName: r.parent_name,
    zaloPhone: r.zalo_phone,
    inquiryType: r.inquiry_type,
    chatContext: r.chat_context || null,
    status: r.status,
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString()
  };
}

export async function deleteZaloLead(leadCode: string): Promise<boolean> {
  const p = await getMySQLPool();
  const [res]: any = await p.query('DELETE FROM zalo_leads WHERE lead_code = ?', [leadCode]);
  return res.affectedRows > 0;
}

// 9. GAME PROGRESS 2.0 (Chuẩn 3NF: 4 cột pet_* + game_mission_logs + game_badge_unlocks)
function mapGameRow(
  r: any,
  completedMissions: Record<string, boolean>,
  unlockedBadges: Record<string, boolean>
): GameProgressRecord {
  return {
    sessionKey: r.session_key,
    continueCode: r.continue_code || genCode('KB', 6),
    parentPhone: r.parent_phone || null,
    childNickname: r.child_nickname || null,
    selectedAge: r.selected_age || null,
    childGender: r.child_gender || null,
    childHeightCm: Number(r.child_height_cm || 105),
    childWeightKg: r.child_weight_kg ? Number(r.child_weight_kg) : null,
    bearSkin: r.bear_skin || 'cacao',
    selectedToyId: r.selected_toy_id || null,
    stars: Number(r.stars || 0),
    swingWins: Number(r.swing_wins || 0),
    streakCount: Number(r.streak_count || 1),
    lastPlayDate: r.last_play_date || null,
    petStats: {
      hunger: Number(r.pet_hunger ?? 75),
      thirst: Number(r.pet_thirst ?? 75),
      fun: Number(r.pet_fun ?? 75),
      feedsLeft: Number(r.pet_feeds_left ?? 4)
    },
    completedMissions,
    unlockedBadges,
    referralCode: r.referral_code || genCode('HERO', 4),
    referredByCode: r.referred_by_code || null,
    installDate: r.install_date || null,
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString()
  };
}

async function fetchGameRelations(p: mysql.Pool, sessionKeys: string[]) {
  const missionsMap: Record<string, Record<string, boolean>> = {};
  const badgesMap: Record<string, Record<string, boolean>> = {};
  if (!sessionKeys.length) return { missionsMap, badgesMap };

  const [mRows]: any = await p.query(
    'SELECT session_key, mission_id FROM game_mission_logs WHERE session_key IN (?)',
    [sessionKeys]
  );
  for (const row of mRows || []) {
    if (!missionsMap[row.session_key]) missionsMap[row.session_key] = {};
    missionsMap[row.session_key][row.mission_id] = true;
  }

  const [bRows]: any = await p.query(
    'SELECT session_key, badge_code FROM game_badge_unlocks WHERE session_key IN (?)',
    [sessionKeys]
  );
  for (const row of bRows || []) {
    if (!badgesMap[row.session_key]) badgesMap[row.session_key] = {};
    badgesMap[row.session_key][row.badge_code] = true;
  }

  return { missionsMap, badgesMap };
}

export async function getGameProgress(query: {
  sessionKey?: string;
  continueCode?: string;
  parentPhone?: string;
}): Promise<GameProgressRecord> {
  const p = await getMySQLPool();
  let rows: any = [];

  if (query.continueCode) {
    const cc = query.continueCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    const [r]: any = await p.query(
      'SELECT * FROM game_progress WHERE continue_code = ? OR REPLACE(continue_code, "-", "") = ?',
      [cc, cc.replace(/-/g, '')]
    );
    rows = r;
  } else if (query.parentPhone) {
    const ph = cleanPhone(query.parentPhone);
    const [r]: any = await p.query(
      'SELECT * FROM game_progress WHERE parent_phone = ? ORDER BY updated_at DESC LIMIT 1',
      [ph]
    );
    rows = r;
  } else if (query.sessionKey) {
    const [r]: any = await p.query('SELECT * FROM game_progress WHERE session_key = ?', [query.sessionKey]);
    rows = r;
  }

  if (rows?.length) {
    const sk = rows[0].session_key;
    const { missionsMap, badgesMap } = await fetchGameRelations(p, [sk]);
    return mapGameRow(rows[0], missionsMap[sk] || {}, badgesMap[sk] || {});
  }

  const sessionKey = query.sessionKey || 'family-' + Date.now();
  return {
    sessionKey,
    continueCode: genCode('KB', 6),
    parentPhone: null,
    childNickname: null,
    selectedAge: null,
    childGender: null,
    childHeightCm: 105,
    childWeightKg: null,
    bearSkin: 'cacao',
    selectedToyId: null,
    stars: 0,
    swingWins: 0,
    streakCount: 1,
    lastPlayDate: null,
    petStats: { hunger: 75, thirst: 75, fun: 75, feedsLeft: 4 },
    completedMissions: {},
    unlockedBadges: {},
    referralCode: genCode('HERO', 4),
    referredByCode: null,
    installDate: null,
    updatedAt: new Date().toISOString()
  };
}

export async function saveGameProgress(
  sessionKey: string,
  data: Partial<GameProgressRecord>
): Promise<{
  progress: GameProgressRecord;
  claims: VoucherClaimRecord[];
  newlyUnlockedVouchers: VoucherClaimRecord[];
}> {
  const p = await getMySQLPool();
  const cur = await getGameProgress({ sessionKey });
  const today = new Date().toISOString().slice(0, 10);

  let streakCount = cur.streakCount || 1;
  if (cur.lastPlayDate && cur.lastPlayDate !== today) {
    const diffDays = Math.round((new Date(today).getTime() - new Date(cur.lastPlayDate).getTime()) / 86400000);
    if (diffDays === 1) streakCount += 1;
    else if (diffDays > 1) streakCount = 1;
  }

  const nextPhone = data.parentPhone !== undefined ? toNull(cleanPhone(data.parentPhone || '')) : cur.parentPhone;
  let validToyId: string | null = data.selectedToyId !== undefined ? toNull(data.selectedToyId) : cur.selectedToyId;
  if (validToyId) {
    const [toyRows]: any = await p.query('SELECT id FROM game_toys WHERE id = ?', [validToyId]);
    if (!toyRows?.length) validToyId = null;
  }

  const updated: GameProgressRecord = {
    ...cur,
    ...data,
    sessionKey,
    continueCode: cur.continueCode || genCode('KB', 6),
    referralCode: cur.referralCode || genCode('HERO', 4),
    parentPhone: nextPhone,
    selectedToyId: validToyId,
    childNickname: data.childNickname !== undefined ? toNull(data.childNickname) : cur.childNickname,
    childHeightCm: Number(data.childHeightCm ?? cur.childHeightCm ?? 105),
    childWeightKg: data.childWeightKg !== undefined ? (data.childWeightKg ? Number(data.childWeightKg) : null) : cur.childWeightKg,
    bearSkin: data.bearSkin ?? cur.bearSkin ?? 'cacao',
    streakCount: data.streakCount ?? streakCount,
    lastPlayDate: today,
    petStats: data.petStats ? { ...cur.petStats, ...data.petStats } : cur.petStats,
    completedMissions: data.completedMissions ? { ...cur.completedMissions, ...data.completedMissions } : cur.completedMissions,
    unlockedBadges: data.unlockedBadges ? { ...cur.unlockedBadges, ...data.unlockedBadges } : cur.unlockedBadges,
    updatedAt: new Date().toISOString()
  };

  const conn = await p.getConnection();
  try {
    await conn.beginTransaction();

    // Đảm bảo parentPhone tồn tại trong bảng members trước khi gắn vào game_progress.parent_phone (FK fk_game_member)
    if (updated.parentPhone) {
      await conn.query(
        `INSERT IGNORE INTO members (id, child_age_group) VALUES (?, ?)`,
        [updated.parentPhone, updated.selectedAge]
      );
    }

    await conn.query(
      `INSERT INTO game_progress (
        session_key, continue_code, parent_phone, child_nickname, selected_age, child_gender,
        child_height_cm, child_weight_kg, bear_skin, selected_toy_id, stars, swing_wins,
        streak_count, last_play_date, pet_hunger, pet_thirst, pet_fun, pet_feeds_left,
        referral_code, referred_by_code, install_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        continue_code = COALESCE(continue_code, VALUES(continue_code)),
        parent_phone = VALUES(parent_phone),
        child_nickname = VALUES(child_nickname),
        selected_age = VALUES(selected_age),
        child_gender = VALUES(child_gender),
        child_height_cm = VALUES(child_height_cm),
        child_weight_kg = VALUES(child_weight_kg),
        bear_skin = VALUES(bear_skin),
        selected_toy_id = VALUES(selected_toy_id),
        stars = VALUES(stars),
        swing_wins = VALUES(swing_wins),
        streak_count = VALUES(streak_count),
        last_play_date = VALUES(last_play_date),
        pet_hunger = VALUES(pet_hunger),
        pet_thirst = VALUES(pet_thirst),
        pet_fun = VALUES(pet_fun),
        pet_feeds_left = VALUES(pet_feeds_left),
        referral_code = COALESCE(referral_code, VALUES(referral_code)),
        referred_by_code = COALESCE(VALUES(referred_by_code), referred_by_code),
        install_date = VALUES(install_date)`,
      [
        sessionKey,
        updated.continueCode,
        updated.parentPhone,
        updated.childNickname,
        updated.selectedAge,
        updated.childGender,
        updated.childHeightCm,
        updated.childWeightKg,
        updated.bearSkin,
        updated.selectedToyId,
        updated.stars,
        updated.swingWins,
        updated.streakCount,
        updated.lastPlayDate,
        updated.petStats.hunger,
        updated.petStats.thirst,
        updated.petStats.fun,
        updated.petStats.feedsLeft,
        updated.referralCode,
        updated.referredByCode,
        updated.installDate
      ]
    );

    for (const [mId, done] of Object.entries(updated.completedMissions)) {
      if (!done) continue;
      const [mEx]: any = await conn.query('SELECT id FROM game_missions WHERE id = ?', [mId]);
      if (mEx?.length) {
        await conn.query(
          `INSERT IGNORE INTO game_mission_logs (session_key, mission_id, completed_count) VALUES (?, ?, 1)`,
          [sessionKey, mId]
        );
      }
    }

    // Tự động mở khóa huy hiệu tương ứng trong bảng game_badge_unlocks
    const doneCount = Object.values(updated.completedMissions).filter(Boolean).length;
    const autoBadges: Record<string, boolean> = {
      ...updated.unlockedBadges,
      ...(updated.stars > 0 ? { first_star: true } : {}),
      ...(doneCount >= 3 ? { half_island: true } : {}),
      ...(updated.swingWins >= 3 ? { minigame_master: true } : {}),
      ...(doneCount >= 5 ? { five_islands: true } : {})
    };
    updated.unlockedBadges = autoBadges;

    for (const [bCode, got] of Object.entries(autoBadges)) {
      if (!got) continue;
      const [bEx]: any = await conn.query('SELECT code FROM game_badges WHERE code = ?', [bCode]);
      if (bEx?.length) {
        await conn.query(
          `INSERT IGNORE INTO game_badge_unlocks (session_key, badge_code) VALUES (?, ?)`,
          [sessionKey, bCode]
        );
      }
    }

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  const extraCodes = updated.referredByCode ? ['REF150K'] : [];
  const newlyUnlockedVouchers = await claimEarnedVouchers(sessionKey, updated.stars, extraCodes);
  const claims = await listVoucherClaims(sessionKey);

  return { progress: updated, claims, newlyUnlockedVouchers };
}

export async function recordReferral(referrerCode: string, refereeSessionKey: string) {
  const code = String(referrerCode || '').trim().toUpperCase();
  if (!code) return { ok: false, bonusStarsAwarded: 0 };
  const p = await getMySQLPool();

  const [refRows]: any = await p.query('SELECT session_key FROM game_progress WHERE referral_code = ?', [code]);
  if (!refRows?.length) return { ok: false, bonusStarsAwarded: 0 };

  const ownerSession = refRows[0].session_key;
  if (ownerSession === refereeSessionKey) return { ok: false, bonusStarsAwarded: 0 };

  const [existing]: any = await p.query(
    'SELECT id FROM referral_logs WHERE referrer_code = ? AND referee_session_key = ?',
    [code, refereeSessionKey]
  );
  if (existing?.length) return { ok: true, bonusStarsAwarded: 0 };

  // Đảm bảo người được mời có bản ghi trong game_progress trước khi ghi referral_logs (FK fk_ref_referee)
  const referee = await getGameProgress({ sessionKey: refereeSessionKey });
  await saveGameProgress(refereeSessionKey, { ...referee, referredByCode: code });

  await p.query(
    `INSERT INTO referral_logs (referrer_code, referee_session_key, reward_status) VALUES (?, ?, 'PLAYED')`,
    [code, refereeSessionKey]
  );
  await p.query(`UPDATE game_progress SET stars = stars + 2 WHERE referral_code = ?`, [code]);

  await claimEarnedVouchers(refereeSessionKey, referee.stars, ['REF150K']);

  return { ok: true, bonusStarsAwarded: 2 };
}

export async function listGameProgressAll(): Promise<GameProgressRecord[]> {
  const p = await getMySQLPool();
  const [rows]: any = await p.query('SELECT * FROM game_progress ORDER BY updated_at DESC');
  if (!rows?.length) return [];
  const sessionKeys = rows.map((r: any) => r.session_key);
  const { missionsMap, badgesMap } = await fetchGameRelations(p, sessionKeys);
  return rows.map((r: any) => mapGameRow(r, missionsMap[r.session_key] || {}, badgesMap[r.session_key] || {}));
}

export async function listReferralLogs(): Promise<ReferralLogRecord[]> {
  const p = await getMySQLPool();
  const [rows]: any = await p.query('SELECT * FROM referral_logs ORDER BY created_at DESC');
  return (rows || []).map((r: any) => ({
    id: Number(r.id),
    referrerCode: r.referrer_code,
    refereeSessionKey: r.referee_session_key,
    orderCode: r.order_code || null,
    rewardStatus: r.reward_status,
    createdAt: new Date(r.created_at).toISOString()
  }));
}

// 10. REVIEWS & GAME ADMIN HELPERS
export async function deleteGameProgress(sessionKey: string): Promise<boolean> {
  const p = await getMySQLPool();
  const [res]: any = await p.query('DELETE FROM game_progress WHERE session_key = ?', [sessionKey]);
  return res.affectedRows > 0;
}

export async function listReviews(): Promise<ReviewRecord[]> {
  const p = await getMySQLPool();
  const [rows]: any = await p.query('SELECT * FROM reviews ORDER BY id DESC');
  return (rows || []).map((r: any) => ({
    id: Number(r.id),
    productId: r.product_id || null,
    reviewerName: r.reviewer_name,
    reviewerSub: r.reviewer_sub,
    rating: Number(r.rating),
    comment: r.comment,
    isVerified: Boolean(r.is_verified)
  }));
}

export async function upsertReview(payload: {
  id?: number;
  productId?: string | null;
  reviewerName: string;
  reviewerSub: string;
  rating?: number;
  comment: string;
  isVerified?: boolean;
}): Promise<ReviewRecord> {
  const p = await getMySQLPool();
  const productId = toNull(payload.productId);
  const reviewerName = String(payload.reviewerName || '').trim();
  const reviewerSub = String(payload.reviewerSub || '').trim();
  const rating = Math.max(1, Math.min(5, Number(payload.rating || 5)));
  const comment = String(payload.comment || '').trim();
  const isVerified = payload.isVerified === undefined ? 1 : payload.isVerified ? 1 : 0;

  if (payload.id) {
    await p.query(
      `UPDATE reviews SET product_id = ?, reviewer_name = ?, reviewer_sub = ?, rating = ?, comment = ?, is_verified = ? WHERE id = ?`,
      [productId, reviewerName, reviewerSub, rating, comment, isVerified, payload.id]
    );
    return {
      id: payload.id,
      productId,
      reviewerName,
      reviewerSub,
      rating,
      comment,
      isVerified: Boolean(isVerified)
    };
  }

  const [res]: any = await p.query(
    `INSERT INTO reviews (product_id, reviewer_name, reviewer_sub, rating, comment, is_verified) VALUES (?, ?, ?, ?, ?, ?)`,
    [productId, reviewerName, reviewerSub, rating, comment, isVerified]
  );
  return {
    id: Number(res.insertId),
    productId,
    reviewerName,
    reviewerSub,
    rating,
    comment,
    isVerified: Boolean(isVerified)
  };
}

export async function deleteReview(id: number): Promise<boolean> {
  const p = await getMySQLPool();
  const [res]: any = await p.query('DELETE FROM reviews WHERE id = ?', [id]);
  return res.affectedRows > 0;
}
