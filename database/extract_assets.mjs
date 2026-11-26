import fs from 'fs';
import path from 'path';

const htmlPath = 'C:\\Users\\tuand\\Downloads\\Kenbo_Ecommerce_2026_Code\\Kenbo_Ecommerce_2026.html';
const projDir = 'C:\\Users\\tuand\\Downloads\\Kenbo_Ecommerce_2026_Code\\kenbo-fullstack';
const outImgDir = path.join(projDir, 'public', 'uploads', 'products');
const outVendorDir = path.join(projDir, 'public', 'vendor');
const outDbDir = path.join(projDir, 'database');

const html = fs.readFileSync(htmlPath, 'utf8');

// 1. Extract Three.js base64 script
const threeMatch = html.match(/<script src="data:application\/javascript;base64,([^"]+)"><\/script>/);
if (threeMatch) {
  const buf = Buffer.from(threeMatch[1], 'base64');
  fs.writeFileSync(path.join(outVendorDir, 'three.min.js'), buf);
  console.log('Extracted three.min.js:', buf.length, 'bytes');
}

// 2. Extract Hero, Video thumb, Review photo
const heroMatch = html.match(/<div class="cell hero">\s*<img src="data:image\/([a-zA-Z]+);base64,([^"]+)"/);
if (heroMatch) {
  fs.writeFileSync(path.join(outImgDir, `hero-banner.${heroMatch[1]}`), Buffer.from(heroMatch[2], 'base64'));
  console.log('Extracted hero-banner');
}

const videoMatch = html.match(/<button class="cell videocell"[^>]*>\s*<img src="data:image\/([a-zA-Z]+);base64,([^"]+)"/);
if (videoMatch) {
  fs.writeFileSync(path.join(outImgDir, `video-thumb.${videoMatch[1]}`), Buffer.from(videoMatch[2], 'base64'));
  console.log('Extracted video-thumb');
}

const revMatch = html.match(/<div class="rev-photo"><img src="data:image\/([a-zA-Z]+);base64,([^"]+)"/);
if (revMatch) {
  fs.writeFileSync(path.join(outImgDir, `review-photo.${revMatch[1]}`), Buffer.from(revMatch[2], 'base64'));
  console.log('Extracted review-photo');
}

// 3. Extract PRODUCTS array and save product images
const prodBlockMatch = html.match(/var PRODUCTS=\[([\s\S]*?)\];\s*var CATS=/);
if (!prodBlockMatch) {
  console.error('Could not find PRODUCTS block');
  process.exit(1);
}

// Evaluate PRODUCTS safely
const fn = new Function(`${prodBlockMatch[0].replace(/var CATS=$/, '')}; return PRODUCTS;`);
const rawProducts = fn();

const cleanedProducts = rawProducts.map((p) => {
  let imageUrl = p.img;
  const m = p.img.match(/^data:image\/([a-zA-Z]+);base64,(.+)$/);
  if (m) {
    const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
    const filename = `${p.id}.${ext}`;
    fs.writeFileSync(path.join(outImgDir, filename), Buffer.from(m[2], 'base64'));
    imageUrl = `/uploads/products/${filename}`;
    console.log(`Extracted ${filename}`);
  }
  return {
    id: p.id,
    name: p.name,
    categoryId: p.cat,
    categoryName: p.catName,
    price: p.price,
    oldPrice: p.old || 0,
    imageUrl,
    ageMin: p.ageMin,
    ageMax: p.ageMax,
    ageLabel: p.age,
    dimL: p.dims[0],
    dimW: p.dims[1],
    dimH: p.dims[2],
    safetyLoad: p.load,
    featureSummary: p.feat,
    youtubeId: p.video,
    popularity: p.pop,
    stockQty: 25,
    isActive: true
  };
});

// 4. Define initial seed dataset (Categories, Products, Blog Posts, Reviews, Missions)
const categories = [
  { id: 'xadu', name: 'Xà đu đa năng', sortOrder: 1 },
  { id: 'noi', name: 'Nôi gỗ', sortOrder: 2 },
  { id: 'pikler', name: 'Pikler gỗ', sortOrder: 3 },
  { id: 'ngua', name: 'Ngựa bập bênh', sortOrder: 4 },
  { id: 'xe', name: 'Xe chòi chân', sortOrder: 5 }
];

const blogPosts = [
  {
    id: 'goc-van-dong-chung-cu',
    title: 'Cách bố trí góc vận động Montessori cho phòng chung cư dưới 15m² vẫn thoáng rộng',
    category: 'goc-choi',
    categoryName: '🏢 Góc chơi chung cư',
    targetAge: '1–6 tuổi',
    readTime: '4 phút đọc',
    author: 'Chuyên gia Không gian Kenbo',
    publishedDate: '20/11/2026',
    isFeatured: true,
    coverImage: '/uploads/products/pikler-flex.webp',
    relatedProductIds: ['pikler-tri', 'pikler-arch', 'slide-120'],
    excerpt: 'Nhiều ba mẹ ở chung cư sợ đồ chơi gỗ cồng kềnh làm chật nhà. Bí quyết nằm ở quy tắc "vùng an toàn 50 cm" và các tổ hợp khung leo gấp gọn sát tường sau khi bé chơi xong.',
    takeaways: [
      'Chỉ cần diện tích sàn từ 1,2 m² đến 2 m² là đủ cho combo Khung tam giác Pikler + Vòm cong + Máng trượt.',
      'Luôn chừa vùng đệm an toàn tối thiểu 50 cm ở hướng tiếp đất của cầu trượt (có thể kiểm tra trước trong VR Studio).',
      'Ưu tiên tông gỗ sáng tự nhiên (Warm Scandinavian) giúp phòng khách nhỏ trông rộng và ấm cúng hơn đồ nhựa nhiều màu.'
    ],
    contentHtml: '<p>Khi sống tại các căn hộ chung cư từ 55–75m², mỗi mét vuông sàn đều quý giá. Tuy nhiên, giai đoạn từ <strong>1 đến 6 tuổi</strong> lại là "thời điểm vàng" để phát triển vận động thô (Gross Motor Skills) — giúp bé tiêu hao năng lượng tích cực, ăn ngon, ngủ sâu và giảm hẳn thời gian dán mắt vào TV hay iPad.</p><h3>1. Chọn combo biến hình hoặc gấp gọn thay vì khung cố định lớn</h3><p>Nếu góc phòng khách của gia đình chỉ trống khoảng <strong>1,5m × 2m</strong>, thay vì chọn bộ Xà đu đa năng cỡ lớn (chiếm ~2,5 m²), ba mẹ nên bắt đầu với <strong>Khung leo tam giác Pikler</strong> hoặc <strong>Bộ Pikler biến hình đa góc</strong>. Khi bé chơi xong, khung có thể thu gọn dựng sát vách tường chỉ tốn chưa tới 0,3 m².</p><h3>2. Quy tắc "Vùng an toàn 50 cm" của Kenbo</h3><p>Khi đặt đồ chơi vận động trong phòng, ba mẹ đừng chỉ đo kích thước khung gỗ. Hãy cộng thêm <strong>50 cm khoảng trống</strong> xung quanh hướng leo và hướng trượt xuống, đồng thời lót thảm xốp hoặc thảm nỉ êm dưới sàn. Ba mẹ có thể bấm nút <em>"Ướm thử VR"</em> ngay bên dưới để kéo thử mô hình 1:1 vào kích thước phòng thật nhà mình.</p>'
  },
  {
    id: 'xadu-vs-pikler-theo-tuoi',
    title: 'Bé 1–3 tuổi và 3–8 tuổi: Nên chọn Khung leo Pikler hay Xà đu đa năng Kenbo?',
    category: 'van-dong',
    categoryName: '🧗 Vận động theo độ tuổi',
    targetAge: '1–8 tuổi',
    readTime: '5 phút đọc',
    author: 'Cố vấn Vận động Kenbo',
    publishedDate: '18/11/2026',
    isFeatured: false,
    coverImage: '/uploads/products/xadu-full.webp',
    relatedProductIds: ['xadu-full', 'pikler-tri', 'horse-guard'],
    excerpt: 'So sánh chi tiết chiều cao, độ khó vận động và thời gian sử dụng của hai dòng đồ chơi gỗ bán chạy nhất tại Kenbo để ba mẹ đầu tư một lần dùng bền nhiều năm.',
    takeaways: [
      'Bé 10 tháng – 3 tuổi: Phù hợp nhất với Khung Pikler (cao 50–95 cm), tập vịn đứng, bước qua đỉnh tam giác và giữ thăng bằng.',
      'Bé 2,5 – 10 tuổi (hoặc nhà có 2 bé): Nên đầu tư Xà đu đa năng (cao 190 cm) để đu tay phát triển chiều cao, leo vách núi và leo lưới.',
      'Cả hai dòng đều ghép chung được với Máng trượt gỗ 1m2 của Kenbo.'
    ],
    contentHtml: '<p>Rất nhiều ba mẹ nhắn cho Kenbo hỏi: <em>"Con mình 2 tuổi nhưng muốn mua luôn bộ Xà đu lớn để dùng tới 8 tuổi có được không?"</em> Câu trả lời phụ thuộc vào sự tự tin vận động của bé và diện tích phòng.</p><h3>Khi nào nên chọn Khung leo Pikler?</h3><p>Tiến sĩ Emmi Pikler thiết kế khung tam giác leo trèo dành riêng cho trẻ từ khi biết bò tới khoảng 4–5 tuổi. Độ cao vừa tầm (95 cm) giúp bé <strong>tự làm chủ độ cao</strong> mà không cần ba mẹ phải bế lên. Khoảng cách các thanh ngang được tính toán chuẩn sải chân của trẻ nhỏ.</p><h3>Khi nào nên nâng cấp lên Xà đu đa năng Kenbo?</h3><p>Từ 2,5 tuổi trở lên, lực nắm bàn tay của bé đã khỏe hơn. Bộ <strong>Xà đu đa năng Kenbo</strong> tích hợp 6 trò chơi trong 1: thang dây, vách leo núi mấu sắc màu, lưới leo, xà đơn đu tay, xích đu và cầu trượt. Đặc biệt, bài tập treo người trên xà giúp kéo giãn cột sống và kích thích sụn tăng trưởng chiều cao cực tốt.</p>'
  },
  {
    id: 'giuong-cui-montessori-tu-lap',
    title: 'Chuyển từ ngủ chung sang ngủ riêng êm ái với Cũi ghép đôi và Giường ngôi nhà Montessori',
    category: 'montessori',
    categoryName: '🌱 Giáo dục Montessori',
    targetAge: '0–6 tuổi',
    readTime: '3 phút đọc',
    author: 'Mẹ Minh Anh & Kenbo Team',
    publishedDate: '14/11/2026',
    isFeatured: false,
    coverImage: '/uploads/products/bed-house.webp',
    relatedProductIds: ['bed-join', 'crib-2in1', 'bed-house'],
    excerpt: 'Lộ trình 2 giai đoạn giúp con tự lập giấc ngủ không nước mắt: 0–2 tuổi dùng cũi gỗ ghép sát giường bố mẹ, từ 2 tuổi chuyển sang giường sàn mái nhà ấm áp.',
    takeaways: [
      'Giai đoạn 0–24 tháng: Giường gỗ ghép đôi giúp mẹ dễ dàng cho bé bú đêm mà bé vẫn có không gian nằm an toàn riêng.',
      'Giai đoạn 2–8 tuổi: Giường ngôi nhà hạ thấp sát sàn theo triết lý Montessori giúp bé tự lên xuống giường độc lập.',
      'Gỗ tự nhiên mài nhẵn, không mùi sơn độc hại, tuyệt đối an toàn khi bé bước vào giai đoạn ngậm/gặm thành cũi.'
    ],
    contentHtml: '<p>Theo phương pháp Montessori, chiếc giường không nên là một "chiếc lồng nhốt bé" mà là một không gian mở, nơi bé có thể tự bò lên khi buồn ngủ và tự bước xuống khám phá phòng khi thức dậy.</p><h3>Bước đệm hoàn hảo: Giường cũi ghép sát giường bố mẹ</h3><p>Với trẻ sơ sinh tại Việt Nam, việc tách phòng ngay từ đầu thường khó khăn. Mẫu <strong>Giường gỗ ghép đôi cùng giường bố mẹ</strong> hoặc <strong>Cũi gấp gọn thông minh</strong> của Kenbo cho phép mở một bên thành cũi để nối liền với đệm của ba mẹ, vừa chống ngạt, chống lăn rơi, vừa giữ hơi ấm gia đình.</p><h3>Ngôi nhà nhỏ của riêng con từ 2 tuổi</h3><p>Khi bé tròn 2 tuổi, <strong>Giường ngủ hình ngôi nhà Kenbo</strong> biến góc ngủ thành góc chơi đóng vai ban ngày. Ba mẹ chỉ cần treo thêm dây đèn vàng ấm hoặc màn voan mỏng là bé sẽ hào hứng tự giác đi ngủ mỗi tối.</p>'
  },
  {
    id: 'huong-dan-lap-rap-va-ship-cong-kenh',
    title: 'Tự lắp khung gỗ Kenbo tại nhà trong 35 phút & Chính sách giao hàng cồng kềnh toàn quốc',
    category: 'lap-rap',
    categoryName: '🔧 Lắp ráp & Bảo quản',
    targetAge: 'Mọi độ tuổi',
    readTime: '3 phút đọc',
    author: 'Đội Kỹ thuật Kenbo',
    publishedDate: '10/11/2026',
    isFeatured: false,
    coverImage: '/uploads/products/crib-fold.webp',
    relatedProductIds: ['xadu-full', 'crib-fold', 'walker'],
    excerpt: 'Giải đáp toàn bộ thắc mắc của ba mẹ ở tỉnh xa: Đóng gói chống sốc ra sao, phí ship tính thế nào, dụng cụ lắp ráp có sẵn trong thùng không và chế độ bảo hành gỗ.',
    takeaways: [
      'Mỗi thùng hàng đều đi kèm sẵn bộ lục giác, ốc vít đánh số và mã QR xem video hướng dẫn lắp từng bước (30–60 phút).',
      'Giao hàng toàn quốc tận nhà: Cho phép đồng kiểm hàng trước khi thanh toán COD.',
      'Bảo hành kết cấu khung gỗ 12 tháng; đổi mới miễn phí ngay nếu có thanh gỗ nứt gãy do vận chuyển.'
    ],
    contentHtml: '<p>Một trong những băn khoăn lớn nhất của ba mẹ khi đặt mua xà đu, nôi cũi hay khung Pikler online là: <em>"Hàng gỗ nặng và cồng kềnh vậy gửi về tỉnh có sợ trầy xước không, và mẹ ở nhà một mình có tự lắp được không?"</em></p><h3>1. Đóng gói 3 lớp & Đồng kiểm khi nhận hàng</h3><p>Toàn bộ các thanh gỗ của Kenbo đều được bọc màng co chống ẩm, chèn xốp nổ ở 4 góc và đóng thùng carton 5 lớp chịu lực. Khi shipper giao tới, ba mẹ <strong>được mở thùng kiểm tra bề mặt gỗ và phụ kiện</strong> trước khi thanh toán COD.</p><h3>2. Lắp ráp dễ như chơi Lego cùng con</h3><p>Các lỗ bắt vít âm đều được khoan CNC chính xác 100% tại xưởng Kenbo. Trong kiện hàng đã có sẵn khóa lục giác chuyên dụng và video hướng dẫn chi tiết từng bước. Các mẫu như <em>Cũi gấp gọn</em> hay <em>Pikler tam giác</em> chỉ mất chưa tới 20 phút để hoàn thiện.</p>'
  }
];

const reviews = [
  { id: 1, productId: 'xadu-full', reviewerName: 'Bố Anh Trường', reviewerSub: 'Bé Na (3 tuổi) – Vinhomes Grand Park, TP.HCM', rating: 5, comment: 'Đầu tư bộ này đáng đồng tiền bát gạo. Hai bé tự chơi với nhau, hạn chế xem tivi hẳn. Khung xà vô cùng chắc chắn, các mối nối bo tròn an toàn nên mình rất yên tâm.', isVerified: true },
  { id: 2, productId: 'pikler-tri', reviewerName: 'Bố Thế Sơn', reviewerSub: 'Bé Ken (2 tuổi) – Hướng Hóa, Quảng Trị', rating: 5, comment: 'Lúc đầu sợ cồng kềnh chiếm diện tích, nhưng lắp lên góc phòng thấy vừa vặn và gọn gàng. Màu gỗ sáng làm sáng cả góc phòng của con, tối nào bé cũng leo trèo vài vòng mới chịu đi ngủ.', isVerified: true },
  { id: 3, productId: 'xadu-full', reviewerName: 'Mẹ Kim Tuyền', reviewerSub: 'Bé Hà Anh (2 tuổi) – Biên Hòa, Đồng Nai', rating: 5, comment: 'Từ ngày sắm bộ gym mini đặt ngoài sân là con hạn chế xem tivi, iPad hẳn. Bề mặt gỗ và các chốt nối được mài nhẵn mịn, không lo con bị trầy xước tay chân.', isVerified: true },
  { id: 4, productId: 'pikler-flex', reviewerName: 'Giáo viên mầm non', reviewerSub: 'Trường mầm non Ánh Sao – Đồng Nai', rating: 5, comment: 'Lớp mình đổi mới góc vận động bằng bộ này, các con hào hứng lắm. Chất liệu gỗ và khung nối rất mịn, không có góc sắc cạnh nguy hiểm. Vệ sinh lau chùi cũng dễ dàng.', isVerified: true },
  { id: 5, productId: 'xadu-full', reviewerName: 'Mẹ Vân Quỳnh', reviewerSub: 'Bé Mi (2 tuổi) – Bình Sơn, Quảng Ngãi', rating: 5, comment: 'Khung lắp vừa vặn góc phòng ngủ, rất chắc chắn và an toàn. Bé thích nhất ngồi xích đu, chơi ngoan cho mẹ rảnh tay làm việc. Đáng mua!', isVerified: true }
];

// 5. Generate MySQL init SQL file (DDL + Catalog/Blog Seed)
const esc = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
let sql = `-- =====================================================================
-- KENBO ECOMMERCE 2026 - MYSQL 8.0 FULL SCHEMA & SEED DATA
-- Chạy file này trong MySQL Workbench / phpMyAdmin / DBeaver hoặc CLI
-- =====================================================================

CREATE DATABASE IF NOT EXISTS kenbo_ecommerce_2026
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE kenbo_ecommerce_2026;

-- 1. Bảng Danh mục sản phẩm (categories)
CREATE TABLE IF NOT EXISTS categories (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Bảng Sản phẩm & Thông số VR (products)
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  category_id VARCHAR(50) NOT NULL,
  category_name VARCHAR(100) NOT NULL,
  price INT NOT NULL,
  old_price INT NOT NULL DEFAULT 0,
  image_url VARCHAR(500) NOT NULL,
  age_min INT NOT NULL DEFAULT 0,
  age_max INT NOT NULL DEFAULT 10,
  age_label VARCHAR(50) NOT NULL,
  dim_l INT NOT NULL COMMENT 'Chiều dài (cm)',
  dim_w INT NOT NULL COMMENT 'Chiều rộng (cm)',
  dim_h INT NOT NULL COMMENT 'Chiều cao (cm)',
  safety_load VARCHAR(255) NOT NULL,
  feature_summary TEXT NOT NULL,
  youtube_id VARCHAR(50) NOT NULL,
  popularity INT NOT NULL DEFAULT 50,
  stock_qty INT NOT NULL DEFAULT 25,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_prod_cat FOREIGN KEY (category_id) REFERENCES categories(id) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Bảng Bài viết Cẩm nang Blog (blog_posts)
CREATE TABLE IF NOT EXISTS blog_posts (
  id VARCHAR(100) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  category_name VARCHAR(100) NOT NULL,
  target_age VARCHAR(50) NOT NULL,
  read_time VARCHAR(50) NOT NULL,
  author VARCHAR(100) NOT NULL,
  published_date VARCHAR(30) NOT NULL,
  cover_image VARCHAR(500) NOT NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  excerpt TEXT NOT NULL,
  takeaways JSON NOT NULL,
  content_html LONGTEXT NOT NULL,
  related_product_ids JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Bảng Đơn đặt hàng (orders)
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_code VARCHAR(32) NOT NULL UNIQUE,
  customer_name VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(30) NOT NULL,
  province VARCHAR(100) NOT NULL DEFAULT 'TP. Hồ Chí Minh',
  shipping_address TEXT NOT NULL,
  payment_method VARCHAR(50) NOT NULL DEFAULT 'COD',
  payment_status VARCHAR(30) NOT NULL DEFAULT 'UNPAID',
  order_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  subtotal_amount INT NOT NULL,
  shipping_fee INT NOT NULL DEFAULT 0,
  total_amount INT NOT NULL,
  customer_note TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Bảng Chi tiết đơn hàng (order_items)
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id VARCHAR(64) NOT NULL,
  product_name VARCHAR(200) NOT NULL,
  unit_price INT NOT NULL,
  quantity INT NOT NULL,
  line_total INT NOT NULL,
  CONSTRAINT fk_item_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Bảng Phiếu tư vấn Zalo từ AI Chatbot (zalo_leads)
CREATE TABLE IF NOT EXISTS zalo_leads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lead_code VARCHAR(32) NOT NULL UNIQUE,
  parent_name VARCHAR(120) NOT NULL,
  zalo_phone VARCHAR(30) NOT NULL,
  inquiry_type VARCHAR(255) NOT NULL,
  chat_context TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'NEW',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Bảng Đánh giá của phụ huynh (reviews)
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id VARCHAR(64),
  reviewer_name VARCHAR(120) NOT NULL,
  reviewer_sub VARCHAR(200) NOT NULL,
  rating INT NOT NULL DEFAULT 5,
  comment TEXT NOT NULL,
  is_verified TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Bảng Tiến trình Game Kenbo Hero (game_progress)
CREATE TABLE IF NOT EXISTS game_progress (
  session_key VARCHAR(64) PRIMARY KEY,
  selected_age VARCHAR(20),
  selected_toy_id VARCHAR(64),
  stars INT NOT NULL DEFAULT 0,
  swing_wins INT NOT NULL DEFAULT 0,
  completed_missions JSON NOT NULL,
  unlocked_badges JSON NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- SEED DATA
-- =====================================================================

REPLACE INTO categories (id, name, sort_order) VALUES
${categories.map(c => `  ('${esc(c.id)}', '${esc(c.name)}', ${c.sortOrder})`).join(',\n')};

REPLACE INTO products (id, name, category_id, category_name, price, old_price, image_url, age_min, age_max, age_label, dim_l, dim_w, dim_h, safety_load, feature_summary, youtube_id, popularity, stock_qty, is_active) VALUES
${cleanedProducts.map(p => `  ('${esc(p.id)}', '${esc(p.name)}', '${esc(p.categoryId)}', '${esc(p.categoryName)}', ${p.price}, ${p.oldPrice}, '${esc(p.imageUrl)}', ${p.ageMin}, ${p.ageMax}, '${esc(p.ageLabel)}', ${p.dimL}, ${p.dimW}, ${p.dimH}, '${esc(p.safetyLoad)}', '${esc(p.featureSummary)}', '${esc(p.youtubeId)}', ${p.popularity}, ${p.stockQty}, 1)`).join(',\n')};

REPLACE INTO blog_posts (id, title, category, category_name, target_age, read_time, author, published_date, cover_image, is_featured, excerpt, takeaways, content_html, related_product_ids) VALUES
${blogPosts.map(b => `  ('${esc(b.id)}', '${esc(b.title)}', '${esc(b.category)}', '${esc(b.categoryName)}', '${esc(b.targetAge)}', '${esc(b.readTime)}', '${esc(b.author)}', '${esc(b.publishedDate)}', '${esc(b.coverImage)}', ${b.isFeatured ? 1 : 0}, '${esc(b.excerpt)}', '${esc(JSON.stringify(b.takeaways))}', '${esc(b.contentHtml)}', '${esc(JSON.stringify(b.relatedProductIds))}')`).join(',\n')};

REPLACE INTO reviews (id, product_id, reviewer_name, reviewer_sub, rating, comment, is_verified) VALUES
${reviews.map(r => `  (${r.id}, '${esc(r.productId)}', '${esc(r.reviewerName)}', '${esc(r.reviewerSub)}', ${r.rating}, '${esc(r.comment)}', 1)`).join(',\n')};
`;

fs.writeFileSync(path.join(outDbDir, 'kenbo_mysql_init.sql'), sql, 'utf8');
console.log('Generated database/kenbo_mysql_init.sql');
