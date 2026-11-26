-- =====================================================================
-- KENBO ECOMMERCE 2026 - MYSQL 8.0 FULL RELATIONAL SCHEMA (3NF) & SEED DATA
-- Chạy file này trong MySQL Workbench / phpMyAdmin / DBeaver hoặc CLI
-- Hoặc chạy: npm run db:setup-mysql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS kenbo_ecommerce_2026
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE kenbo_ecommerce_2026;

-- 1. Danh mục sản phẩm (categories)
CREATE TABLE IF NOT EXISTS categories (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Sản phẩm & Thông số VR (products) — chuẩn 3NF, lấy tên danh mục qua JOIN categories
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  category_id VARCHAR(50) NOT NULL,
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
  model_glb_url VARCHAR(500) NULL,
  model_usdz_url VARCHAR(500) NULL,
  popularity INT NOT NULL DEFAULT 50,
  stock_qty INT NOT NULL DEFAULT 25,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_prod_cat FOREIGN KEY (category_id) REFERENCES categories(id) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Danh mục Blog (blog_categories)
CREATE TABLE IF NOT EXISTS blog_categories (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Bài viết Cẩm nang Blog (blog_posts) — chuẩn 3NF, bỏ cột JSON & category_name dư thừa
CREATE TABLE IF NOT EXISTS blog_posts (
  id VARCHAR(100) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category_id VARCHAR(50) NOT NULL,
  target_age VARCHAR(50) NOT NULL,
  read_time VARCHAR(50) NOT NULL,
  author VARCHAR(100) NOT NULL,
  published_date VARCHAR(30) NOT NULL,
  cover_image VARCHAR(500) NOT NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  excerpt TEXT NOT NULL,
  content_html LONGTEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_blog_cat FOREIGN KEY (category_id) REFERENCES blog_categories(id) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Điểm chính bài viết Blog (blog_post_takeaways) — Quan hệ 1-N
CREATE TABLE IF NOT EXISTS blog_post_takeaways (
  id INT AUTO_INCREMENT PRIMARY KEY,
  blog_id VARCHAR(100) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  content TEXT NOT NULL,
  CONSTRAINT fk_takeaway_blog FOREIGN KEY (blog_id) REFERENCES blog_posts(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Sản phẩm liên quan trong bài viết Blog (blog_post_products) — Quan hệ N-N
CREATE TABLE IF NOT EXISTS blog_post_products (
  blog_id VARCHAR(100) NOT NULL,
  product_id VARCHAR(64) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (blog_id, product_id),
  CONSTRAINT fk_bpp_blog FOREIGN KEY (blog_id) REFERENCES blog_posts(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_bpp_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Tài khoản hệ thống (users) - Phân quyền ADMIN / MEMBER
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE COMMENT 'SĐT hoặc tên đăng nhập',
  email VARCHAR(150) NULL UNIQUE,
  password_hash VARCHAR(255) NULL,
  role ENUM('ADMIN', 'MEMBER') NOT NULL DEFAULT 'MEMBER',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Thành viên / Khách hàng (members) - ID là Số điện thoại
CREATE TABLE IF NOT EXISTS members (
  id VARCHAR(30) PRIMARY KEY COMMENT 'Số điện thoại của khách hàng',
  user_id INT NULL,
  full_name VARCHAR(120) NULL,
  email VARCHAR(150) NULL,
  gender VARCHAR(20) NULL,
  birth_date VARCHAR(20) NULL,
  province VARCHAR(100) NULL,
  district VARCHAR(100) NULL,
  ward VARCHAR(100) NULL,
  address TEXT NULL,
  child_age_group VARCHAR(50) NULL,
  note TEXT NULL,
  total_orders INT NOT NULL DEFAULT 0,
  total_spent INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_member_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Mã ưu đãi đổi sao từ Game Kenbo Hero (vouchers)
CREATE TABLE IF NOT EXISTS vouchers (
  code VARCHAR(32) PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  discount_type VARCHAR(20) NOT NULL,
  discount_value INT NOT NULL,
  max_discount_amount INT NOT NULL DEFAULT 0,
  min_order_amount INT NOT NULL DEFAULT 0,
  required_stars INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Đơn đặt hàng (orders) — Liên kết FK tới members và vouchers
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_code VARCHAR(32) NOT NULL UNIQUE,
  member_id VARCHAR(30) NOT NULL COMMENT 'Tham chiếu members.id (Số điện thoại)',
  customer_name VARCHAR(120) NULL,
  customer_phone VARCHAR(30) NOT NULL,
  province VARCHAR(100) NULL,
  shipping_address TEXT NULL,
  payment_method VARCHAR(50) NOT NULL DEFAULT 'COD',
  payment_status VARCHAR(30) NOT NULL DEFAULT 'UNPAID',
  order_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  subtotal_amount INT NOT NULL,
  shipping_fee INT NOT NULL DEFAULT 0,
  voucher_code VARCHAR(32) NULL,
  discount_amount INT NOT NULL DEFAULT 0,
  referral_code VARCHAR(20) NULL,
  total_amount INT NOT NULL,
  customer_note TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_member FOREIGN KEY (member_id) REFERENCES members(id) ON UPDATE CASCADE,
  CONSTRAINT fk_order_voucher FOREIGN KEY (voucher_code) REFERENCES vouchers(code) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Chi tiết đơn hàng (order_items) — Liên kết FK tới orders và products
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id VARCHAR(64) NOT NULL,
  product_name VARCHAR(200) NOT NULL,
  unit_price INT NOT NULL,
  quantity INT NOT NULL,
  line_total INT NOT NULL,
  CONSTRAINT fk_item_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_item_product FOREIGN KEY (product_id) REFERENCES products(id) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Phiếu tư vấn Zalo từ AI Chatbot (zalo_leads) — Liên kết FK tới members
CREATE TABLE IF NOT EXISTS zalo_leads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lead_code VARCHAR(32) NOT NULL UNIQUE,
  member_id VARCHAR(30) NULL,
  parent_name VARCHAR(120) NOT NULL,
  zalo_phone VARCHAR(30) NOT NULL,
  inquiry_type VARCHAR(255) NOT NULL,
  chat_context TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'NEW',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_lead_member FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Đánh giá của phụ huynh (reviews) — Liên kết FK tới products
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id VARCHAR(64) NULL,
  reviewer_name VARCHAR(120) NOT NULL,
  reviewer_sub VARCHAR(200) NOT NULL,
  rating INT NOT NULL DEFAULT 5,
  comment TEXT NOT NULL,
  is_verified TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_review_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Danh mục đồ chơi / Đảo chơi trong Game Kenbo Hero (game_toys)
CREATE TABLE IF NOT EXISTS game_toys (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  product_id VARCHAR(64) NULL,
  mini_game_mode ENUM('swing', 'balance', 'race') NOT NULL DEFAULT 'swing',
  CONSTRAINT fk_gametoy_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Danh mục 30 Đảo Nhiệm Vụ chuẩn (game_missions)
CREATE TABLE IF NOT EXISTS game_missions (
  id VARCHAR(80) PRIMARY KEY,
  toy_id VARCHAR(64) NOT NULL,
  mission_index INT NOT NULL,
  emoji VARCHAR(16) NOT NULL,
  name VARCHAR(120) NOT NULL,
  action_desc VARCHAR(255) NOT NULL,
  base_target INT NOT NULL,
  unit VARCHAR(40) NOT NULL,
  reward_stars INT NOT NULL DEFAULT 2,
  UNIQUE KEY uq_toy_mission_idx (toy_id, mission_index),
  CONSTRAINT fk_mission_toy FOREIGN KEY (toy_id) REFERENCES game_toys(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Danh mục Huy Hiệu (game_badges)
CREATE TABLE IF NOT EXISTS game_badges (
  code VARCHAR(50) PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  emoji VARCHAR(16) NOT NULL,
  description VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. Tiến trình Game Kenbo Hero 2.0 & Hộ chiếu vận động (game_progress) — Chuẩn 3NF, không còn JSON
CREATE TABLE IF NOT EXISTS game_progress (
  session_key VARCHAR(64) PRIMARY KEY,
  continue_code VARCHAR(16) NULL UNIQUE,
  parent_phone VARCHAR(30) NULL,
  child_nickname VARCHAR(80) NULL,
  selected_age VARCHAR(20) NULL,
  child_gender VARCHAR(16) NULL,
  child_height_cm INT NOT NULL DEFAULT 105,
  child_weight_kg DECIMAL(5,2) NULL,
  bear_skin VARCHAR(30) NOT NULL DEFAULT 'cacao',
  selected_toy_id VARCHAR(64) NULL,
  stars INT NOT NULL DEFAULT 0,
  swing_wins INT NOT NULL DEFAULT 0,
  streak_count INT NOT NULL DEFAULT 1,
  last_play_date VARCHAR(20) NULL,
  pet_hunger INT NOT NULL DEFAULT 75,
  pet_thirst INT NOT NULL DEFAULT 75,
  pet_fun INT NOT NULL DEFAULT 75,
  pet_feeds_left INT NOT NULL DEFAULT 4,
  referral_code VARCHAR(20) NULL UNIQUE,
  referred_by_code VARCHAR(20) NULL,
  install_date VARCHAR(20) NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_game_member FOREIGN KEY (parent_phone) REFERENCES members(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_game_toy FOREIGN KEY (selected_toy_id) REFERENCES game_toys(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 18. Nhật ký hoàn thành từng Đảo Nhiệm Vụ (game_mission_logs) — Quan hệ N-N
CREATE TABLE IF NOT EXISTS game_mission_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_key VARCHAR(64) NOT NULL,
  mission_id VARCHAR(80) NOT NULL,
  completed_count INT NOT NULL DEFAULT 1,
  completed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_session_mission (session_key, mission_id),
  CONSTRAINT fk_gml_session FOREIGN KEY (session_key) REFERENCES game_progress(session_key) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_gml_mission FOREIGN KEY (mission_id) REFERENCES game_missions(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 19. Nhật ký mở khóa Huy Hiệu (game_badge_unlocks) — Quan hệ N-N
CREATE TABLE IF NOT EXISTS game_badge_unlocks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_key VARCHAR(64) NOT NULL,
  badge_code VARCHAR(50) NOT NULL,
  unlocked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_session_badge (session_key, badge_code),
  CONSTRAINT fk_gbu_session FOREIGN KEY (session_key) REFERENCES game_progress(session_key) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_gbu_badge FOREIGN KEY (badge_code) REFERENCES game_badges(code) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 20. Lịch sử mở khóa Voucher theo phiên chơi (voucher_claims) — Liên kết FK 2 đầu
CREATE TABLE IF NOT EXISTS voucher_claims (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_key VARCHAR(64) NOT NULL,
  voucher_code VARCHAR(32) NOT NULL,
  unlocked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  is_used TINYINT(1) NOT NULL DEFAULT 0,
  UNIQUE KEY uq_claim_session_voucher (session_key, voucher_code),
  CONSTRAINT fk_claim_session FOREIGN KEY (session_key) REFERENCES game_progress(session_key) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_claim_voucher FOREIGN KEY (voucher_code) REFERENCES vouchers(code) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 21. Nhật ký giới thiệu bạn bè Thẻ Huy Chương QR (referral_logs) — Liên kết FK chặt chẽ
CREATE TABLE IF NOT EXISTS referral_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  referrer_code VARCHAR(20) NOT NULL,
  referee_session_key VARCHAR(64) NOT NULL,
  order_code VARCHAR(32) NULL,
  reward_status VARCHAR(30) NOT NULL DEFAULT 'PLAYED',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ref_referrer FOREIGN KEY (referrer_code) REFERENCES game_progress(referral_code) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_ref_referee FOREIGN KEY (referee_session_key) REFERENCES game_progress(session_key) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_ref_order FOREIGN KEY (order_code) REFERENCES orders(order_code) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- SEED DATA (Dùng INSERT ... ON DUPLICATE KEY UPDATE, an toàn khóa ngoại)
-- =====================================================================

INSERT INTO categories (id, name, sort_order) VALUES
  ('xadu', 'Xà đu đa năng', 1),
  ('noi', 'Nôi gỗ', 2),
  ('pikler', 'Pikler gỗ', 3),
  ('ngua', 'Ngựa bập bênh', 4),
  ('xe', 'Xe chòi chân', 5)
ON DUPLICATE KEY UPDATE name = VALUES(name), sort_order = VALUES(sort_order);

INSERT INTO products (id, name, category_id, price, old_price, image_url, age_min, age_max, age_label, dim_l, dim_w, dim_h, safety_load, feature_summary, youtube_id, model_glb_url, model_usdz_url, popularity, stock_qty, is_active) VALUES
  ('xadu-full', 'Xà Đu Đa Năng Cho Bé Kenbo – Leo Núi, Xích Đu, Lưới Leo', 'xadu', 8750000, 9500000, '/uploads/products/xadu-full.webp', 2, 7, '2–7 tuổi', 200, 160, 160, 'Tải trọng tối đa 300 kg (nhiều bé cùng chơi)', '7 hoạt động trên một khung: tường leo núi, xích đu, thang leo, thang dây, vòng đu tay, lưới leo và thanh chuyền tay.', 'h3q4EFtDA64', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xadu-548.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xadu-548.usdz?v=1795661112', 100, 25, 1),
  ('xadu-leo-nui', 'Xà Đu Leo Núi Kenbo (Đầy Đủ Công Năng)', 'xadu', 4650000, 5400000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/xa-du-leo-nui.avif', 2, 8, '2–8 tuổi', 150, 120, 150, 'Tải trọng khung 200 kg, ống thép bọc nhựa ABS', '7 bộ phận: khung thép bọc ABS, thang leo, thang dây, vòng đu inox, cầu khỉ, thang lưới và mảng leo núi nhiều màu.', 'nsdpD1slWt4', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xadu-243.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xadu-243.usdz?v=1795661112', 95, 25, 1),
  ('xadu-thang-luoi', 'Xà Đu Hình Thang Có Lưới Kenbo', 'xadu', 2950000, 3500000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/xa-du-hinh-thang-co-luoi6.avif', 1, 6, '1–6 tuổi', 150, 140, 130, 'Khung hình thang chắc chắn, tích hợp lưới mắt ô', 'Tích hợp lưới leo dạng mắt ô một bên khung cùng thang dây, xích đu và vòng bám cho bé nhiều đường leo linh hoạt.', 'P9O0aa1g3WY', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xadu-222.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xadu-222.usdz?v=1795661112', 92, 25, 1),
  ('xadu-hinh-thang-1', 'Xà Đu Hình Thang Loại 1 Kenbo', 'xadu', 2650000, 3250000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_8k_ultra_high_resolution_e_commerce_studio_hero_product_photograph.avif', 1, 5, '1–5 tuổi', 140, 120, 130, 'Tải trọng tối đa 80 kg, BH khung 5 năm', 'Ống thép bọc nhựa ABS, khớp nối sơn tĩnh điện; gồm thang dây, xích đu và vòng đu chuyền tay inox.', 'oEz32uyOFXQ', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xadu-196.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xadu-196.usdz?v=1795661112', 94, 25, 1),
  ('xadu-gap-gon', 'Xà Đu Gấp Gọn Kenbo', 'xadu', 2650000, 3200000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/xa-du-chu-nhat1-.avif', 1, 6, '1–6 tuổi', 140, 80, 130, 'Bắt vít cố định vào tường chịu lực, gấp gọn linh hoạt', 'Mở ra khi bé chơi và gấp gọn sát tường khi không dùng; đi kèm xích đu, thang dây và vòng đu inox.', '8H4YxrupjaQ', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xadu-236.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xadu-236.usdz?v=1795661112', 89, 25, 1),
  ('xadu-chu-nhat', 'Xà Đu Hình Chữ Nhật Kenbo', 'xadu', 2650000, 3200000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/xa-du-da-nang-loai-4a.avif', 1, 6, '1–6 tuổi', 140, 80, 130, 'Khung chữ nhật gọn rộng 80 cm (~1,12 m² sàn)', 'Thiết kế gọn bề ngang cho căn hộ chung cư: thanh ngang leo hai bên, xích đu, thang dây và 2 vòng bám.', 'EBAoUeH0RUY', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xadu-225.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xadu-225.usdz?v=1795661112', 85, 25, 1),
  ('slide-120', 'Cầu trượt gỗ trẻ em – Cầu trượt 1m2', 'xadu', 620000, 0, '/uploads/products/slide-120.webp', 1, 5, '1–5 tuổi', 120, 50, 70, '100% gỗ cao su tự nhiên, 2 gờ chắn chống trượt ngã', 'Máng trượt gỗ cao su 1m2 bề mặt mài nhẵn mịn, bo tròn góc cạnh, ghép linh hoạt với khung xà đu và Pikler.', 'BrY4lXOeZjc', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/truot-659.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/truot-659.usdz?v=1795661112', 80, 25, 1),
  ('slide-std', 'Cầu trượt gỗ trẻ em – Cầu trượt 1m5', 'xadu', 920000, 0, '/uploads/products/slide-std.webp', 1, 6, '1–6 tuổi', 150, 50, 80, '100% gỗ cao su tự nhiên, 2 gờ chắn dọc hai bên', 'Bản trượt dài 1m5 cho bé lớn, gắn vào khung xà đu tạo thêm lối trượt nối tiếp vận động tại nhà.', 'HdDpBqSe_3k', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/truot-656.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/truot-656.usdz?v=1795661112', 75, 25, 1),
  ('pikler-flex', 'Bộ Pikler Biến Hình Đa Góc Modular Kenbo – 3 Mô-đun', 'pikler', 5800000, 6500000, '/uploads/products/pikler-flex.webp', 1, 7, '1–7 tuổi', 180, 110, 120, 'Tổ hợp Modular 3 mô-đun gỗ tự nhiên chắc chắn', 'Gồm thang leo tam giác lớn (80×80cm), ván trượt 2 mặt (120cm) và vòm leo núi (90–100cm) ghép đa cấu hình Montessori.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler-311.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler-311.usdz?v=1795661112', 88, 25, 1),
  ('pikler-cau-thang-bang', 'Bộ Khung Leo Tam Giác Kèm Cầu Thăng Bằng Kenbo', 'pikler', 5550000, 6850000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_8k_ultra_high_resolution_e_commerce_product_photograph_square_1_1-3.avif', 1, 6, '1–6 tuổi', 142, 85, 75, '2 khung tam giác gỗ tự nhiên nối cầu thăng bằng', 'Hai khung leo tam giác nối bằng cầu thăng bằng có thanh nổi ngang để bé leo lên, đi qua và giữ thăng bằng.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler-271.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler-271.usdz?v=1795661112', 84, 25, 1),
  ('pikler-xich-du', 'Bộ Xích Đu Cầu Trượt Bằng Gỗ Kenbo', 'pikler', 4350000, 5450000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_8k_ultra_high_resolution_e_commerce_product_photograph_square_1_1-1-2.avif', 1, 6, '1–6 tuổi', 183, 118, 114, 'Gỗ thông tự nhiên, dây cotton, tải trọng 50 kg', 'Khu vui chơi 3 trong 1 bằng gỗ thông tự nhiên: xích đu ghế đệm êm, cầu trượt gỗ và thang leo bậc.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler-284.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler-284.usdz?v=1795661112', 87, 25, 1),
  ('pikler-bien-hinh-tuot', 'Bộ Thang Leo Tam Giác Biến Hình Kèm Cầu Tuột', 'pikler', 3450000, 4150000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_8k_ultra_high_resolution_e_commerce_product_photograph_square_1_1-2.avif', 1, 6, '1–6 tuổi', 203, 56, 69, 'Khung thang biến hình + ván trượt leo núi 2 mặt', 'Khung thang đổi góc mở kèm ván 2 mặt: 1 mặt trượt phẳng và 1 mặt gắn điểm bám leo núi nhiều màu sắc.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler-262.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler-262.usdz?v=1795661112', 83, 25, 1),
  ('pikler-bien-hinh', 'Khung Leo Tam Giác Biến Hình Kenbo', 'pikler', 2950000, 3200000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_8k_ultra_high_resolution_e_commerce_product_photograph_square_1_1.avif', 1, 6, '1–6 tuổi', 203, 56, 69, 'Cơ cấu khóa góc mở chắc chắn bằng gỗ tự nhiên', 'Thay đổi góc mở linh hoạt từ dáng tam giác (91×56×69cm) sang dạng trải dài (203×56×65cm) tạo nhiều kiểu leo.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler-256.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler-256.usdz?v=1795661112', 79, 25, 1),
  ('pikler-van-truot', 'Khung Leo Tam Giác Pikler Kèm Ván Trượt', 'pikler', 2650000, 3250000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_8k_ultra_high_resolution_e_commerce_product_photograph_square_1_1-5.avif', 1, 6, '1–6 tuổi', 115, 66, 75, 'Khung chữ A cao 75 cm + ván trượt móc ngang 115 cm', 'Combo khung leo chữ A màu gỗ tự nhiên kèm ván trượt 115×29 cm móc trực tiếp vào thanh ngang.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler-295.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler-295.usdz?v=1795661112', 85, 25, 1),
  ('pikler-tri', 'Khung Leo Tam Giác Pikler Gỗ Cho Bé Kenbo', 'pikler', 1390000, 1850000, '/uploads/products/pikler-tri.webp', 1, 6, '1–6 tuổi', 80, 60, 80, 'Khung tam giác tự đứng vững, thanh cách đều 10 cm', 'Món Pikler kinh điển cho phòng nhỏ: bé leo lên, chui gầm, bám đứng — rèn thăng bằng và tự tin.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler.glb?v=1795601549', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler.usdz?v=1795601549', 91, 25, 1),
  ('pikler-arch', 'Pikler Vòm Cong Kenbo – Leo Trèo & Thăng Bằng', 'pikler', 1250000, 1600000, '/uploads/products/pikler-arch.webp', 1, 6, '1–6 tuổi', 97, 60, 48, 'Lật úp làm cầu leo, lật ngửa thành bập bênh', 'Thiết kế vòm cong 2-trong-1: mặt leo trèo/hầm chui và mặt bập bênh thư giãn đọc sách.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler-319.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/pikler-319.usdz?v=1795661112', 86, 25, 1),
  ('bed-house', 'Giường Ngủ Cho Bé Hình Ngôi Nhà Kenbo – Gỗ Tự Nhiên', 'noi', 4250000, 5600000, '/uploads/products/bed-house.webp', 2, 8, '2–8 tuổi', 223, 125, 184, 'Khung gỗ tự nhiên chắc chắn, gầm 12 cm, đầu bọc đệm', 'Giường mái nhà Bắc Âu bản Premium tích hợp tấm đệm vải đầu giường êm ái (chỉ gồm khung giường, không kèm nệm nằm).', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/giuong-404.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/giuong-404.usdz?v=1795661112', 84, 25, 1),
  ('crib-house', 'Cũi Gỗ Hình Ngôi Nhà Kenbo – Lọt Lòng 100×180', 'noi', 3650000, 4800000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_8k_ultra_high_resolution_e_commerce_product_photograph_square_1_1-10.webp', 1, 7, '1–7 tuổi', 185, 105, 175, 'Phủ bì 185×105 cm, lọt lòng 180×100 cm, gầm 25 cm', 'Khung mái nhà gỗ tự nhiên chuẩn Montessori có thanh chắn bao quanh và 1 lối mở thấp cho bé tự ra vào.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/noi-369.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/noi-369.usdz?v=1795661112', 81, 25, 1),
  ('bed-join-ladder', 'Giường Gỗ Ghép Đôi Cho Bé Kenbo – Thanh Chắn & Bậc Thang', 'noi', 2950000, 3800000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_8k_ultra_high_resolution_e_commerce_product_photograph_square_1_1-12.webp', 1, 6, '1–6 tuổi', 180, 90, 85, 'Gỗ tự nhiên sáng màu, thanh chắn 2 bên + bậc thang', 'Giường ghép sát giường bố mẹ kèm bậc thang lên xuống và họa tiết ngôi sao & mặt trăng ở đầu giường.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/giuong-386.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/giuong-386.usdz?v=1795661112', 77, 25, 1),
  ('crib-6in1-wheel', 'Nôi Cũi Đa Năng 6 Trong 1 Kenbo – Gỗ Tự Nhiên Có Bánh Xe', 'noi', 2590000, 3890000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_e_commerce_product_photograph_square_1_1_aspect_ratio_based_directly.webp', 0, 4, '0–4 tuổi', 125, 70, 98, 'Gỗ tự nhiên bo tròn góc, có cửa mở dưới & bánh xe', 'Nôi cũi 6in1 đồng hành từ sơ sinh đến lớn, hai đầu bo cong, cửa mở khoang dưới tiện dụng.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/noi-330.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/noi-330.usdz?v=1795661112', 76, 25, 1),
  ('crib-fold', 'Cũi Gỗ Gấp Gọn Thông Minh Kenbo', 'noi', 2450000, 3200000, '/uploads/products/crib-fold.webp', 0, 3, '0–3 tuổi', 120, 65, 90, 'Xếp gọn còn 1/3 kích thước, 4 bánh xe có chốt khóa', 'Gấp phẳng siêu tốc khi không dùng — sàn nôi tùy chỉnh độ cao, phù hợp căn hộ nhỏ và nhà ông bà.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/noi-358.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/noi-358.usdz?v=1795661112', 78, 25, 1),
  ('bed-join', 'Giường Gỗ Ghép Đôi Giường Bố Mẹ Kenbo', 'noi', 2350000, 3200000, '/uploads/products/bed-join.webp', 0, 4, '0–4 tuổi', 150, 80, 60, 'Thành chắn 3 phía, 1 cạnh mở ghép sát giường bố mẹ', 'Phiên bản tối giản không bậc thang giúp bé ngủ riêng ngay cạnh bố mẹ an toàn trong những năm đầu đời.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/giuong-393.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/giuong-393.usdz?v=1795661112', 70, 25, 1),
  ('crib-6in1', 'Cũi Gỗ Biến Hình 6 Trong 1 Kenbo', 'noi', 2150000, 2900000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/ultra_realistic_8k_resolution_commercial_e_commerce_product_photograph_square_1.webp', 0, 4, '0–4 tuổi', 122, 68, 95, 'Gỗ tự nhiên bo cong, trang trí hình thú, có bánh xe', 'Thiết kế đa năng chuyển đổi nhiều cấu hình từ nôi sơ sinh đến cũi chơi và giường nhỏ có khoang chứa dưới.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/noi-350.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/noi-350.usdz?v=1795661112', 72, 25, 1),
  ('crib-2in1', 'Giường Cũi Trẻ Em 2 Trong 1 Gỗ Tự Nhiên Kenbo', 'noi', 1850000, 2400000, '/uploads/products/crib-2in1.webp', 0, 4, '0–4 tuổi', 130, 70, 95, 'Gỗ tự nhiên màu nâu ấm, hai đầu vòm bo cong, 4 chân trụ', 'Một lần mua dùng hai giai đoạn: cũi cho bé sơ sinh và giường thấp cho bé tập ngủ độc lập.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/noi-378.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/noi-378.usdz?v=1795661112', 74, 25, 1),
  ('horse-rustic', 'Ngựa Gỗ Bập Bênh Mộc Mạc Kenbo – Phong Cách Rustic', 'ngua', 2150000, 2900000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_8k_ultra_high_resolution_e_commerce_studio_product_photograph_square-3-2.webp', 1, 5, '1–5 tuổi', 85, 33, 56, 'Gỗ Walnut phối sắc mộc mạc, đế cong cân bằng', 'Bản Giới hạn phối hai tông vân gỗ nâu vàng – nâu sẫm sang trọng, tựa bán nguyệt và thanh đặt chân phía trước.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/ngua-436.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/ngua-436.usdz?v=1795661112', 75, 25, 1),
  ('horse-art', 'Ngựa Gỗ Bập Bênh Nghệ Thuật Kenbo – Thiết Kế Uốn Cong', 'ngua', 1890000, 2500000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_8k_ultra_high_resolution_e_commerce_studio_product_photograph_square-2.webp', 1, 5, '1–5 tuổi', 84, 32, 54, 'Gỗ uốn nguyên khối cắt đường cong liên tục', 'Tạo hình tối giản hiện đại với các dải gỗ sáng tối xen kẽ, vừa làm đồ chơi vận động vừa làm điểm nhấn decor.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/ngua-413.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/ngua-413.usdz?v=1795661112', 73, 25, 1),
  ('horse-aframe', 'Ngựa Gỗ Bập Bênh Khung Chữ A Kenbo – Ghế Thanh Gỗ', 'ngua', 1590000, 2100000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_8k_ultra_high_resolution_e_commerce_studio_product_photograph_square-5.webp', 1, 5, '1–5 tuổi', 82, 32, 55, 'Khung chân nghiêng chữ A vững vàng trên đế cong', 'Phong cách Scandinavian Bắc Âu cắt khối hình học thanh thoát, ghế dạng thanh song song thoáng mát.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/ngua-428.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/ngua-428.usdz?v=1795661112', 71, 25, 1),
  ('horse-vintage', 'Ngựa Gỗ Bập Bênh Kenbo – Thăng Bằng Cho Bé', 'ngua', 1390000, 1800000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_8k_ultra_high_resolution_e_commerce_studio_product_photograph_square.webp', 1, 5, '1–5 tuổi', 82, 32, 56, 'Hai tông màu gỗ tự nhiên, thanh đặt chân chống trượt', 'Phong cách vintage hai tông màu gỗ, ghế bo cong có chặn lưng thấp giúp bé giữ thăng bằng êm ái.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/ngua-408.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/ngua-408.usdz?v=1795661112', 74, 25, 1),
  ('horse-guard', 'Ngựa Gỗ Bập Bênh Có Vòng Bảo Vệ Kenbo', 'ngua', 1250000, 1450000, '/uploads/products/horse-guard.webp', 0, 4, '9 tháng–4 tuổi', 73, 30, 53, 'Tải trọng 35 kg, vòng gỗ chắn bảo vệ quanh ghế', 'Ghế ngồi cao 26–28 cm có vòng chắn gỗ ôm quanh lưng giúp bé mới biết ngồi bập bênh vững vàng hơn.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/ngua-528.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/ngua-528.usdz?v=1795661112', 79, 25, 1),
  ('horse-minimal', 'Ngựa Gỗ Bập Bênh Cho Bé Kenbo – Tối Giản Gỗ Sáng', 'ngua', 1050000, 1400000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_8k_ultra_high_resolution_e_commerce_studio_product_photograph_square-4.webp', 1, 5, '1–5 tuổi', 82, 32, 54, 'Gỗ trần màu sáng một tông, chân đế cong dài', 'Bản Tiêu chuẩn gỗ trần màu sáng một tông, đầu ngựa phẳng tối giản, mài nhẵn mọi góc cạnh.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/ngua-420.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/ngua-420.usdz?v=1795661112', 69, 25, 1),
  ('horse', 'Ngựa Gỗ Bập Bênh Truyền Thống Kenbo', 'ngua', 980000, 1200000, '/uploads/products/horse.webp', 1, 5, '1–5 tuổi', 85, 33, 56, 'Tải trọng tối đa 35 kg, ghế cao 31 cm, đế cong rộng', 'Thiết kế truyền thống kinh điển với vân gỗ vàng sáng tự nhiên và nhịp đung đưa trước – sau ổn định.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/horse.glb?v=1795601549', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/horse.usdz?v=1795601549', 82, 25, 1),
  ('horse-backrest', 'Ngựa Gỗ Bập Bênh Có Tựa Lưng Kenbo', 'ngua', 980000, 1200000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_e_commerce_studio_product_catalog_photograph_square_1_1_aspect_ratio-3.webp', 1, 5, '1–5 tuổi', 78, 33, 59, 'Tải trọng tối đa 30 kg, có tấm tựa lưng dựng đứng', 'Ghế ngồi bo cạnh kèm tấm tựa lưng cao phía sau, tay cầm chốt tròn và hai chân đế cong.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/ngua-511.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/ngua-511.usdz?v=1795661112', 76, 25, 1),
  ('ride-rocker', 'Xe Chòi Chân Gỗ Bập Bênh Kenbo – Uốn Cong Độc Đáo', 'xe', 3150000, 3650000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/a_clean_1_1_square_commercial_e_commerce_product_photograph_of_a_toddler_wooden.webp', 1, 4, '1–4 tuổi', 65, 30, 23, 'Thân gỗ uốn cong liền mạch, 4 bánh gỗ ổn định', 'Thiết kế gỗ uốn cong độc đáo, vừa làm xe chòi chân 4 bánh vừa chuyển đổi làm đồ chơi bập bênh cho bé.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xe-500.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xe-500.usdz?v=1795661112', 72, 25, 1),
  ('ride-fox', 'Xe Chòi Chân Hình Cáo Bằng Gỗ Kenbo', 'xe', 1450000, 1650000, '/uploads/products/ride-fox.webp', 1, 4, '1–4 tuổi', 53, 29, 42, '4 bánh gỗ viền tối êm ái, ghế dài có chặn sau', 'Đầu xe tạo hình chú cáo ngộ nghĩnh với tay cầm gỗ vừa vặn giúp bé rèn sức chân và khả năng định hướng.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xe-493.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xe-493.usdz?v=1795661112', 74, 25, 1),
  ('ride-lion', 'Xe Chòi Chân Sư Tử Bằng Gỗ Kenbo – Nhỏ Gọn', 'xe', 1450000, 1650000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_e_commerce_studio_product_photograph_of_a_toddler_wooden_ride_on.webp', 1, 4, '1–4 tuổi', 53, 23, 41, 'Gỗ gồi & gỗ dán an toàn, 4 bánh bọc cao su chống lật', 'Đầu xe hình sư tử đáng yêu, bánh xe bọc cao su di chuyển êm ái không làm trầy xước sàn gỗ.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/lion.glb?v=1795601549', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/lion.usdz?v=1795601549', 71, 25, 1),
  ('ride-rustic', 'Xe Chòi Chân Bằng Gỗ 4 Bánh Kenbo – Phong Cách Mộc Mạc', 'xe', 1250000, 1650000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/inpaint_and_replace_the_logo_at_the_top_center_of_data_image_image_164_with_the.webp', 1, 4, '1–4 tuổi', 55, 28, 40, '4 bánh gỗ chắc chắn, tựa sau bán nguyệt', 'Bản Vintage mộc mạc phối vân gỗ nâu sáng – nâu sẫm sang trọng, giúp bé phát triển cơ chân linh hoạt.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xe-460.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xe-460.usdz?v=1795661112', 68, 25, 1),
  ('walker-box', 'Xe Tập Đi Bằng Gỗ Kenbo – Kèm Thùng Chứa Đồ Chơi', 'xe', 950000, 1350000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/commercial_8k_ultra_high_resolution_e_commerce_product_photograph_square_1_1-15.webp', 0, 2, '9 tháng–2 tuổi', 40, 32, 40, 'Tay vịn thanh tròn vững chắc, 4 bánh gỗ ổn định', 'Xe đẩy tập đi màu nâu tự nhiên kèm khoang chứa đồ rộng rãi để bé vừa tập bước vừa chở gấu bông.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xe-443.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xe-443.usdz?v=1795661112', 67, 25, 1),
  ('ride-modern', 'Xe Chòi Chân 4 Bánh Cho Bé Kenbo – Thiết Kế Hiện Đại', 'xe', 910000, 1200000, 'https://dochoikenbo.com/wp-content/uploads/2026/10/combine_the_two_provided_images_into_a_clean_1_1_square_product_showcase_image.webp', 1, 4, '1–4 tuổi', 48, 21, 38, 'Đánh bóng tinh xảo không cạnh sắc, 4 bánh lăn trơn', 'Xe mini 4 bánh thân bo cong màu kem nhạt thanh lịch, nhỏ gọn dễ xoay trở trong phòng chung cư.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xe-469.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xe-469.usdz?v=1795661112', 65, 25, 1),
  ('walker', 'Xe Tập Đi Bằng Gỗ Mộc Mạc Kenbo – Thùng Chứa Đồ Chơi', 'xe', 850000, 1250000, '/uploads/products/walker.webp', 0, 2, '9 tháng–2 tuổi', 40, 32, 40, 'Tay vịn chắc, 4 bánh gỗ ổn định cho bé chập chững', 'Phiên bản Vintage mộc mạc kết hợp tay đẩy tập đi vững chãi và thùng gỗ mở chở đồ chơi quanh nhà.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xe-451.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xe-451.usdz?v=1795661112', 66, 25, 1),
  ('ride-basic', 'Xe Chòi Chân Bằng Gỗ 3 Bánh Cho Bé Kenbo', 'xe', 350000, 450000, '/uploads/products/ride-basic.webp', 1, 3, '1–3 tuổi', 59, 32, 42, 'Tải trọng tối đa 30 kg, 3 bánh gỗ (1 trước, 2 sau)', 'Mẫu xe 3 bánh thân gỗ uốn cong thấp, màu gỗ sáng tự nhiên, giá mềm nhất dòng xe chòi chân.', '', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xe-476.glb?v=1795661112', 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/xe-476.usdz?v=1795661112', 62, 25, 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name), category_id = VALUES(category_id), price = VALUES(price), old_price = VALUES(old_price),
  image_url = VALUES(image_url), age_min = VALUES(age_min), age_max = VALUES(age_max), age_label = VALUES(age_label),
  dim_l = VALUES(dim_l), dim_w = VALUES(dim_w), dim_h = VALUES(dim_h), safety_load = VALUES(safety_load),
  feature_summary = VALUES(feature_summary), youtube_id = VALUES(youtube_id),
  model_glb_url = VALUES(model_glb_url), model_usdz_url = VALUES(model_usdz_url), popularity = VALUES(popularity);

INSERT INTO blog_categories (id, name, sort_order) VALUES
  ('goc-choi', '🏢 Góc chơi chung cư', 1),
  ('van-dong', '🧗 Vận động theo độ tuổi', 2),
  ('montessori', '🌱 Giáo dục Montessori', 3),
  ('lap-rap', '🔧 Lắp ráp & Bảo quản', 4)
ON DUPLICATE KEY UPDATE name = VALUES(name), sort_order = VALUES(sort_order);

INSERT INTO blog_posts (id, title, category_id, target_age, read_time, author, published_date, cover_image, is_featured, excerpt, content_html) VALUES
  ('goc-van-dong-chung-cu', 'Cách bố trí góc vận động Montessori cho phòng chung cư dưới 15m² vẫn thoáng rộng', 'goc-choi', '1–6 tuổi', '4 phút đọc', 'Chuyên gia Không gian Kenbo', '20/11/2026', '/uploads/products/pikler-flex.webp', 1, 'Nhiều ba mẹ ở chung cư sợ đồ chơi gỗ cồng kềnh làm chật nhà. Bí quyết nằm ở quy tắc "vùng an toàn 50 cm" và các tổ hợp khung leo gấp gọn sát tường sau khi bé chơi xong.', '<p>Khi sống tại các căn hộ chung cư từ 55–75m², mỗi mét vuông sàn đều quý giá. Tuy nhiên, giai đoạn từ <strong>1 đến 6 tuổi</strong> lại là "thời điểm vàng" để phát triển vận động thô (Gross Motor Skills) — giúp bé tiêu hao năng lượng tích cực, ăn ngon, ngủ sâu và giảm hẳn thời gian dán mắt vào TV hay iPad.</p><h3>1. Chọn combo biến hình hoặc gấp gọn thay vì khung cố định lớn</h3><p>Nếu góc phòng khách của gia đình chỉ trống khoảng <strong>1,5m × 2m</strong>, thay vì chọn bộ Xà đu đa năng cỡ lớn (chiếm ~2,5 m²), ba mẹ nên bắt đầu với <strong>Khung leo tam giác Pikler</strong> hoặc <strong>Bộ Pikler biến hình đa góc</strong>. Khi bé chơi xong, khung có thể thu gọn dựng sát vách tường chỉ tốn chưa tới 0,3 m².</p><h3>2. Quy tắc "Vùng an toàn 50 cm" của Kenbo</h3><p>Khi đặt đồ chơi vận động trong phòng, ba mẹ đừng chỉ đo kích thước khung gỗ. Hãy cộng thêm <strong>50 cm khoảng trống</strong> xung quanh hướng leo và hướng trượt xuống, đồng thời lót thảm xốp hoặc thảm nỉ êm dưới sàn. Ba mẹ có thể bấm nút <em>"Ướm thử VR"</em> ngay bên dưới để kéo thử mô hình 1:1 vào kích thước phòng thật nhà mình.</p>'),
  ('xadu-vs-pikler-theo-tuoi', 'Bé 1–3 tuổi và 3–8 tuổi: Nên chọn Khung leo Pikler hay Xà đu đa năng Kenbo?', 'van-dong', '1–8 tuổi', '5 phút đọc', 'Cố vấn Vận động Kenbo', '18/11/2026', '/uploads/products/xadu-full.webp', 0, 'So sánh chi tiết chiều cao, độ khó vận động và thời gian sử dụng của hai dòng đồ chơi gỗ bán chạy nhất tại Kenbo để ba mẹ đầu tư một lần dùng bền nhiều năm.', '<p>Rất nhiều ba mẹ nhắn cho Kenbo hỏi: <em>"Con mình 2 tuổi nhưng muốn mua luôn bộ Xà đu lớn để dùng tới 8 tuổi có được không?"</em> Câu trả lời phụ thuộc vào sự tự tin vận động của bé và diện tích phòng.</p><h3>Khi nào nên chọn Khung leo Pikler?</h3><p>Tiến sĩ Emmi Pikler thiết kế khung tam giác leo trèo dành riêng cho trẻ từ khi biết bò tới khoảng 4–5 tuổi. Độ cao vừa tầm (95 cm) giúp bé <strong>tự làm chủ độ cao</strong> mà không cần ba mẹ phải bế lên. Khoảng cách các thanh ngang được tính toán chuẩn sải chân của trẻ nhỏ.</p><h3>Khi nào nên nâng cấp lên Xà đu đa năng Kenbo?</h3><p>Từ 2,5 tuổi trở lên, lực nắm bàn tay của bé đã khỏe hơn. Bộ <strong>Xà đu đa năng Kenbo</strong> tích hợp 6 trò chơi trong 1: thang dây, vách leo núi mấu sắc màu, lưới leo, xà đơn đu tay, xích đu và cầu trượt. Đặc biệt, bài tập treo người trên xà giúp kéo giãn cột sống và kích thích sụn tăng trưởng chiều cao cực tốt.</p>'),
  ('giuong-cui-montessori-tu-lap', 'Chuyển từ ngủ chung sang ngủ riêng êm ái với Cũi ghép đôi và Giường ngôi nhà Montessori', 'montessori', '0–6 tuổi', '3 phút đọc', 'Mẹ Minh Anh & Kenbo Team', '14/11/2026', '/uploads/products/bed-house.webp', 0, 'Lộ trình 2 giai đoạn giúp con tự lập giấc ngủ không nước mắt: 0–2 tuổi dùng cũi gỗ ghép sát giường bố mẹ, từ 2 tuổi chuyển sang giường sàn mái nhà ấm áp.', '<p>Theo phương pháp Montessori, chiếc giường không nên là một "chiếc lồng nhốt bé" mà là một không gian mở, nơi bé có thể tự bò lên khi buồn ngủ và tự bước xuống khám phá phòng khi thức dậy.</p><h3>Bước đệm hoàn hảo: Giường cũi ghép sát giường bố mẹ</h3><p>Với trẻ sơ sinh tại Việt Nam, việc tách phòng ngay từ đầu thường khó khăn. Mẫu <strong>Giường gỗ ghép đôi cùng giường bố mẹ</strong> hoặc <strong>Cũi gấp gọn thông minh</strong> của Kenbo cho phép mở một bên thành cũi để nối liền với đệm của ba mẹ, vừa chống ngạt, chống lăn rơi, vừa giữ hơi ấm gia đình.</p><h3>Ngôi nhà nhỏ của riêng con từ 2 tuổi</h3><p>Khi bé tròn 2 tuổi, <strong>Giường ngủ hình ngôi nhà Kenbo</strong> biến góc ngủ thành góc chơi đóng vai ban ngày. Ba mẹ chỉ cần treo thêm dây đèn vàng ấm hoặc màn voan mỏng là bé sẽ hào hứng tự giác đi ngủ mỗi tối.</p>'),
  ('huong-dan-lap-rap-va-ship-cong-kenh', 'Tự lắp khung gỗ Kenbo tại nhà trong 35 phút & Chính sách giao hàng cồng kềnh toàn quốc', 'lap-rap', 'Mọi độ tuổi', '3 phút đọc', 'Đội Kỹ thuật Kenbo', '10/11/2026', '/uploads/products/crib-fold.webp', 0, 'Giải đáp toàn bộ thắc mắc của ba mẹ ở tỉnh xa: Đóng gói chống sốc ra sao, phí ship tính thế nào, dụng cụ lắp ráp có sẵn trong thùng không và chế độ bảo hành gỗ.', '<p>Một trong những băn khoăn lớn nhất của ba mẹ khi đặt mua xà đu, nôi cũi hay khung Pikler online là: <em>"Hàng gỗ nặng và cồng kềnh vậy gửi về tỉnh có sợ trầy xước không, và mẹ ở nhà một mình có tự lắp được không?"</em></p><h3>1. Đóng gói 3 lớp & Đồng kiểm khi nhận hàng</h3><p>Toàn bộ các thanh gỗ của Kenbo đều được bọc màng co chống ẩm, chèn xốp nổ ở 4 góc và đóng thùng carton 5 lớp chịu lực. Khi shipper giao tới, ba mẹ <strong>được mở thùng kiểm tra bề mặt gỗ và phụ kiện</strong> trước khi thanh toán COD.</p><h3>2. Lắp ráp dễ như chơi Lego cùng con</h3><p>Các lỗ bắt vít âm đều được khoan CNC chính xác 100% tại xưởng Kenbo. Trong kiện hàng đã có sẵn khóa lục giác chuyên dụng và video hướng dẫn chi tiết từng bước. Các mẫu như <em>Cũi gấp gọn</em> hay <em>Pikler tam giác</em> chỉ mất chưa tới 20 phút để hoàn thiện.</p>')
ON DUPLICATE KEY UPDATE
  title = VALUES(title), category_id = VALUES(category_id), target_age = VALUES(target_age),
  read_time = VALUES(read_time), author = VALUES(author), published_date = VALUES(published_date),
  cover_image = VALUES(cover_image), is_featured = VALUES(is_featured), excerpt = VALUES(excerpt), content_html = VALUES(content_html);

INSERT INTO blog_post_takeaways (id, blog_id, sort_order, content) VALUES
  (1, 'goc-van-dong-chung-cu', 1, 'Chỉ cần diện tích sàn từ 1,2 m² đến 2 m² là đủ cho combo Khung tam giác Pikler + Vòm cong + Máng trượt.'),
  (2, 'goc-van-dong-chung-cu', 2, 'Luôn chừa vùng đệm an toàn tối thiểu 50 cm ở hướng tiếp đất của cầu trượt (có thể kiểm tra trước trong VR Studio).'),
  (3, 'goc-van-dong-chung-cu', 3, 'Ưu tiên tông gỗ sáng tự nhiên (Warm Scandinavian) giúp phòng khách nhỏ trông rộng và ấm cúng hơn đồ nhựa nhiều màu.'),
  (4, 'xadu-vs-pikler-theo-tuoi', 1, 'Bé 10 tháng – 3 tuổi: Phù hợp nhất với Khung Pikler (cao 50–95 cm), tập vịn đứng, bước qua đỉnh tam giác và giữ thăng bằng.'),
  (5, 'xadu-vs-pikler-theo-tuoi', 2, 'Bé 2,5 – 10 tuổi (hoặc nhà có 2 bé): Nên đầu tư Xà đu đa năng (cao 190 cm) để đu tay phát triển chiều cao, leo vách núi và leo lưới.'),
  (6, 'xadu-vs-pikler-theo-tuoi', 3, 'Cả hai dòng đều ghép chung được với Máng trượt gỗ 1m2 của Kenbo.'),
  (7, 'giuong-cui-montessori-tu-lap', 1, 'Giai đoạn 0–24 tháng: Giường gỗ ghép đôi giúp mẹ dễ dàng cho bé bú đêm mà bé vẫn có không gian nằm an toàn riêng.'),
  (8, 'giuong-cui-montessori-tu-lap', 2, 'Giai đoạn 2–8 tuổi: Giường ngôi nhà hạ thấp sát sàn theo triết lý Montessori giúp bé tự lên xuống giường độc lập.'),
  (9, 'giuong-cui-montessori-tu-lap', 3, 'Gỗ tự nhiên mài nhẵn, không mùi sơn độc hại, tuyệt đối an toàn khi bé bước vào giai đoạn ngậm/gặm thành cũi.'),
  (10, 'huong-dan-lap-rap-va-ship-cong-kenh', 1, 'Mỗi thùng hàng đều đi kèm sẵn bộ lục giác, ốc vít đánh số và mã QR xem video hướng dẫn lắp từng bước (30–60 phút).'),
  (11, 'huong-dan-lap-rap-va-ship-cong-kenh', 2, 'Giao hàng toàn quốc tận nhà: Cho phép đồng kiểm hàng trước khi thanh toán COD.'),
  (12, 'huong-dan-lap-rap-va-ship-cong-kenh', 3, 'Bảo hành kết cấu khung gỗ 12 tháng; đổi mới miễn phí ngay nếu có thanh gỗ nứt gãy do vận chuyển.')
ON DUPLICATE KEY UPDATE content = VALUES(content), sort_order = VALUES(sort_order);

INSERT INTO blog_post_products (blog_id, product_id, sort_order) VALUES
  ('goc-van-dong-chung-cu', 'pikler-tri', 1),
  ('goc-van-dong-chung-cu', 'pikler-arch', 2),
  ('goc-van-dong-chung-cu', 'slide-120', 3),
  ('xadu-vs-pikler-theo-tuoi', 'xadu-full', 1),
  ('xadu-vs-pikler-theo-tuoi', 'pikler-tri', 2),
  ('xadu-vs-pikler-theo-tuoi', 'horse-guard', 3),
  ('giuong-cui-montessori-tu-lap', 'bed-join', 1),
  ('giuong-cui-montessori-tu-lap', 'crib-2in1', 2),
  ('giuong-cui-montessori-tu-lap', 'bed-house', 3),
  ('huong-dan-lap-rap-va-ship-cong-kenh', 'xadu-full', 1),
  ('huong-dan-lap-rap-va-ship-cong-kenh', 'crib-fold', 2),
  ('huong-dan-lap-rap-va-ship-cong-kenh', 'walker', 3)
ON DUPLICATE KEY UPDATE sort_order = VALUES(sort_order);

INSERT INTO reviews (id, product_id, reviewer_name, reviewer_sub, rating, comment, is_verified) VALUES
  (1, 'xadu-full', 'Bố Anh Trường', 'Bé Na (3 tuổi) – Vinhomes Grand Park, TP.HCM', 5, 'Đầu tư bộ này đáng đồng tiền bát gạo. Hai bé tự chơi với nhau, hạn chế xem tivi hẳn. Khung xà vô cùng chắc chắn, các mối nối bo tròn an toàn nên mình rất yên tâm.', 1),
  (2, 'pikler-tri', 'Bố Thế Sơn', 'Bé Ken (2 tuổi) – Hướng Hóa, Quảng Trị', 5, 'Lúc đầu sợ cồng kềnh chiếm diện tích, nhưng lắp lên góc phòng thấy vừa vặn và gọn gàng. Màu gỗ sáng làm sáng cả góc phòng của con, tối nào bé cũng leo trèo vài vòng mới chịu đi ngủ.', 1),
  (3, 'xadu-full', 'Mẹ Kim Tuyền', 'Bé Hà Anh (2 tuổi) – Biên Hòa, Đồng Nai', 5, 'Từ ngày sắm bộ gym mini đặt ngoài sân là con hạn chế xem tivi, iPad hẳn. Bề mặt gỗ và các chốt nối được mài nhẵn mịn, không lo con bị trầy xước tay chân.', 1),
  (4, 'pikler-flex', 'Giáo viên mầm non', 'Trường mầm non Ánh Sao – Đồng Nai', 5, 'Lớp mình đổi mới góc vận động bằng bộ này, các con hào hứng lắm. Chất liệu gỗ và khung nối rất mịn, không có góc sắc cạnh nguy hiểm. Vệ sinh lau chùi cũng dễ dàng.', 1),
  (5, 'xadu-full', 'Mẹ Vân Quỳnh', 'Bé Mi (2 tuổi) – Bình Sơn, Quảng Ngãi', 5, 'Khung lắp vừa vặn góc phòng ngủ, rất chắc chắn và an toàn. Bé thích nhất ngồi xích đu, chơi ngoan cho mẹ rảnh tay làm việc. Đáng mua!', 1)
ON DUPLICATE KEY UPDATE
  product_id = VALUES(product_id), reviewer_name = VALUES(reviewer_name),
  reviewer_sub = VALUES(reviewer_sub), rating = VALUES(rating), comment = VALUES(comment);

INSERT INTO vouchers (code, title, discount_type, discount_value, max_discount_amount, min_order_amount, required_stars, is_active) VALUES
  ('HEROSHIP100', 'Giảm 100.000₫ phí ship hàng cồng kềnh', 'FIXED_SHIP', 100000, 100000, 0, 2, 1),
  ('HERONHI5', 'Giảm 5% tổng đơn hàng (Cấp Gấu Nhí)', 'PERCENT_ORDER', 5, 300000, 0, 6, 1),
  ('HEROVIP10', 'Giảm 10% phụ kiện mở rộng (Cấp Gấu Khỏe)', 'PERCENT_ORDER', 10, 500000, 0, 16, 1),
  ('REF150K', 'Quà bạn bè Thẻ Huy Chương — Giảm 150.000₫', 'FIXED_ORDER', 150000, 150000, 1500000, 0, 1)
ON DUPLICATE KEY UPDATE
  title = VALUES(title), discount_type = VALUES(discount_type), discount_value = VALUES(discount_value),
  max_discount_amount = VALUES(max_discount_amount), min_order_amount = VALUES(min_order_amount),
  required_stars = VALUES(required_stars), is_active = VALUES(is_active);

INSERT INTO game_toys (id, name, product_id, mini_game_mode) VALUES
  ('trial-home', 'Chưa có đồ chơi (Chơi thử tại nhà)', NULL, 'race'),
  ('xadu-full', 'Xà đu đa năng Kenbo', 'xadu-full', 'swing'),
  ('pikler-tri', 'Pikler tam giác gỗ', 'pikler-tri', 'balance'),
  ('horse', 'Ngựa bập bênh gỗ', 'horse', 'balance'),
  ('ride-fox', 'Xe chòi chân hình cáo', 'ride-fox', 'race'),
  ('slide-std', 'Cầu trượt gỗ trẻ em', 'slide-std', 'race')
ON DUPLICATE KEY UPDATE name = VALUES(name), product_id = VALUES(product_id), mini_game_mode = VALUES(mini_game_mode);

INSERT INTO game_missions (id, toy_id, mission_index, emoji, name, action_desc, base_target, unit, reward_stars) VALUES
  ('trial-home-0', 'trial-home', 0, '🛋️', 'Đảo Nhảy Qua Gối', 'đặt 3 chiếc gối trên thảm phòng khách và nhảy qua từng chiếc bằng 2 chân', 6, 'lần nhảy', 2),
  ('trial-home-1', 'trial-home', 1, '📏', 'Đảo Đi Vạch Thẳng', 'đi thăng bằng từng bước dọc theo đường băng dính dán trên sàn', 5, 'lượt đi', 2),
  ('trial-home-2', 'trial-home', 2, '🚇', 'Đảo Bò Đường Hầm', 'bò chui dưới gầm bàn hoặc ghế thấp không chạm lưng', 6, 'lần chui', 2),
  ('trial-home-3', 'trial-home', 3, '🦩', 'Đảo Hạc Đứng 1 Chân', 'giơ hai tay sang ngang giữ thăng bằng trên 1 chân, ba mẹ đếm giây', 8, 'giây giữ', 2),
  ('trial-home-4', 'trial-home', 4, '🦸', 'Đảo Siêu Nhân Tiếp Đất', 'bật nhảy từ bậc thềm thấp xuống thảm êm và giữ tư thế siêu nhân 3 giây', 6, 'lần nhảy', 2),
  ('xadu-full-0', 'xadu-full', 0, '🦥', 'Đảo Đu Dây', 'đu dây / đu xà qua lại', 10, 'lần đu', 2),
  ('xadu-full-1', 'xadu-full', 1, '🧗', 'Đảo Leo Bậc', 'leo lên rồi leo xuống khung xà đu', 6, 'lượt leo', 2),
  ('xadu-full-2', 'xadu-full', 2, '🛝', 'Đảo Cầu Trượt', 'trượt cầu trượt và tiếp đất bằng hai chân', 8, 'lần trượt', 2),
  ('xadu-full-3', 'xadu-full', 3, '⏱️', 'Đảo Treo Người', 'bám xà treo người, ba mẹ đếm giây thành tiếng', 10, 'giây treo', 2),
  ('xadu-full-4', 'xadu-full', 4, '🦘', 'Đảo Tiếp Đất', 'nhảy từ bậc thấp xuống thảm và đứng vững 3 giây', 8, 'lần nhảy', 2),
  ('pikler-tri-0', 'pikler-tri', 0, '🔺', 'Đảo Tam Giác', 'leo lên đỉnh khung Pikler rồi xuống phía bên kia', 5, 'lượt leo', 2),
  ('pikler-tri-1', 'pikler-tri', 1, '🚇', 'Đảo Đường Hầm', 'chui qua gầm khung Pikler', 8, 'lần chui', 2),
  ('pikler-tri-2', 'pikler-tri', 2, '🛝', 'Đảo Dốc Trượt', 'trườn / trượt xuống tấm dốc ghép với Pikler', 8, 'lần trượt', 2),
  ('pikler-tri-3', 'pikler-tri', 3, '⚖️', 'Đảo Thăng Bằng', 'đứng trên bậc thấp nhất, giữ thăng bằng, ba mẹ đếm giây', 12, 'giây đứng', 2),
  ('pikler-tri-4', 'pikler-tri', 4, '🔁', 'Đảo Vòng Quanh', 'leo một vòng quanh khung không chạm đất', 4, 'vòng leo', 2),
  ('horse-0', 'horse', 0, '🐴', 'Đảo Bập Bênh', 'ngồi ngựa gỗ bập bênh đều nhịp', 15, 'nhịp bập bênh', 2),
  ('horse-1', 'horse', 1, '🙌', 'Đảo Không Vịn', 'bập bênh và buông một tay vẫy chào (ba mẹ đỡ sát bên)', 6, 'lần vẫy', 2),
  ('horse-2', 'horse', 2, '📖', 'Đảo Kể Chuyện', 'vừa bập bênh vừa kể một câu chuyện ngắn tới hết chuyện', 1, 'câu chuyện', 2),
  ('horse-3', 'horse', 3, '🎯', 'Đảo Dừng Đúng Lúc', 'bập bênh rồi dừng lại đúng khi ba mẹ hô “dừng”', 5, 'lần dừng đúng', 2),
  ('horse-4', 'horse', 4, '🏁', 'Đảo Phi Nước Đại', 'bập bênh nhanh dần trong 10 nhịp cuối (ba mẹ giám sát)', 10, 'nhịp nhanh', 2),
  ('ride-fox-0', 'ride-fox', 0, '🦊', 'Đảo Chòi Chân', 'chòi chân xe cáo một vòng quanh phòng', 4, 'vòng phòng', 2),
  ('ride-fox-1', 'ride-fox', 1, '🚧', 'Đảo Né Chướng Ngại', 'lái xe lượn qua 3 chiếc gối đặt trên sàn', 6, 'lần lượn qua', 2),
  ('ride-fox-2', 'ride-fox', 2, '🏁', 'Đảo Về Đích', 'chòi chân từ vạch xuất phát về tới chỗ Gấu Ca Cao', 5, 'lượt về đích', 2),
  ('ride-fox-3', 'ride-fox', 3, '🛑', 'Đảo Phanh Đúng Vạch', 'chòi chân và dừng chân đúng trên vạch tape dán sẵn', 6, 'lần dừng đúng', 2),
  ('ride-fox-4', 'ride-fox', 4, '🧸', 'Đảo Chở Gấu', 'chở gấu bông trên xe đi một vòng mà không làm rơi gấu', 3, 'vòng chở gấu', 2),
  ('slide-std-0', 'slide-std', 0, '🛝', 'Đảo Trượt Dốc', 'trượt cầu trượt gỗ và tiếp đất an toàn', 8, 'lần trượt', 2),
  ('slide-std-1', 'slide-std', 1, '🧗', 'Đảo Leo Lên', 'leo bậc lên đỉnh cầu trượt bằng hai tay bám', 6, 'lượt leo', 2),
  ('slide-std-2', 'slide-std', 2, '🦸', 'Đảo Siêu Nhân', 'trượt xuống và dang hai tay như siêu nhân khi tiếp đất', 6, 'lần trượt', 2),
  ('slide-std-3', 'slide-std', 3, '🔢', 'Đảo Đếm Ngược', 'ba mẹ đếm ngược 3-2-1 rồi bé mới trượt', 6, 'lần trượt đúng hiệu lệnh', 2),
  ('slide-std-4', 'slide-std', 4, '🎯', 'Đảo Tiếp Đất Đúng Ô', 'trượt xuống và đứng gọn trong ô tape dán dưới chân dốc', 6, 'lần đứng đúng ô', 2)
ON DUPLICATE KEY UPDATE
  name = VALUES(name), action_desc = VALUES(action_desc), base_target = VALUES(base_target),
  unit = VALUES(unit), reward_stars = VALUES(reward_stars);

INSERT INTO game_badges (code, title, emoji, description) VALUES
  ('first_star', 'Sao đầu tiên', '🌟', 'Bé tích lũy được ngôi sao vận động đầu tiên'),
  ('half_island', 'Qua nửa đảo', '🔥', 'Bé hoàn thành từ 3 Đảo Vận Động trở lên'),
  ('minigame_master', 'Cao thủ mini-game', '🪂', 'Bé chiến thắng từ 3 lượt mini-game trở lên'),
  ('five_islands', 'Chinh phục 5 đảo', '👑', 'Bé hoàn thành từ 5 Đảo Vận Động trở lên')
ON DUPLICATE KEY UPDATE title = VALUES(title), emoji = VALUES(emoji), description = VALUES(description);
