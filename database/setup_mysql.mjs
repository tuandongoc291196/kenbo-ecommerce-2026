import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';

const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  for (const line of envContent.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

async function hasColumn(conn, dbName, table, col) {
  const [rows] = await conn.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [dbName, table, col]
  );
  return rows.length > 0;
}

async function hasConstraint(conn, dbName, table, constraintName) {
  const [rows] = await conn.query(
    `SELECT CONSTRAINT_NAME FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND CONSTRAINT_NAME = ?`,
    [dbName, table, constraintName]
  );
  return rows.length > 0;
}

async function addColIfMissing(conn, dbName, table, col, definition) {
  if (!(await hasColumn(conn, dbName, table, col))) {
    await conn.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${col}\` ${definition}`);
  }
}

async function dropColIfExists(conn, dbName, table, col) {
  if (await hasColumn(conn, dbName, table, col)) {
    await conn.query(`ALTER TABLE \`${table}\` DROP COLUMN \`${col}\``);
  }
}

async function addForeignKeyIfMissing(conn, dbName, table, constraintName, sqlDefinition) {
  if (!(await hasConstraint(conn, dbName, table, constraintName))) {
    await conn.query(`ALTER TABLE \`${table}\` ADD CONSTRAINT \`${constraintName}\` ${sqlDefinition}`);
  }
}

async function ensureUniqueIndex(conn, dbName, table, indexName, column) {
  const [rows] = await conn.query(
    `SELECT INDEX_NAME FROM INFORMATION_SCHEMA.STATISTICS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ? AND NON_UNIQUE = 0`,
    [dbName, table, column]
  );
  if (!rows.length) {
    await conn.query(`ALTER TABLE \`${table}\` ADD UNIQUE KEY \`${indexName}\` (\`${column}\`)`);
  }
}

async function migrateExistingTablesTo3NF(conn, dbName) {
  const [tables] = await conn.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ?`,
    [dbName]
  );
  const existing = new Set(tables.map((t) => t.TABLE_NAME));
  if (!existing.has('blog_posts') && !existing.has('game_progress')) {
    return; // DB mới tinh, kenbo_mysql_init.sql sẽ tạo trực tiếp 3NF
  }

  // 1. Tạo các bảng danh mục & liên kết mới trước khi chuyển dữ liệu
  await conn.query(`
    CREATE TABLE IF NOT EXISTS blog_categories (
      id VARCHAR(50) PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      sort_order INT NOT NULL DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

    CREATE TABLE IF NOT EXISTS blog_post_takeaways (
      id INT AUTO_INCREMENT PRIMARY KEY,
      blog_id VARCHAR(100) NOT NULL,
      sort_order INT NOT NULL DEFAULT 0,
      content TEXT NOT NULL,
      CONSTRAINT fk_takeaway_blog FOREIGN KEY (blog_id) REFERENCES blog_posts(id) ON DELETE CASCADE ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

    CREATE TABLE IF NOT EXISTS blog_post_products (
      blog_id VARCHAR(100) NOT NULL,
      product_id VARCHAR(64) NOT NULL,
      sort_order INT NOT NULL DEFAULT 0,
      PRIMARY KEY (blog_id, product_id),
      CONSTRAINT fk_bpp_blog FOREIGN KEY (blog_id) REFERENCES blog_posts(id) ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_bpp_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

    CREATE TABLE IF NOT EXISTS game_toys (
      id VARCHAR(64) PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      product_id VARCHAR(64) NULL,
      mini_game_mode ENUM('swing', 'balance', 'race') NOT NULL DEFAULT 'swing',
      CONSTRAINT fk_gametoy_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

    CREATE TABLE IF NOT EXISTS game_badges (
      code VARCHAR(50) PRIMARY KEY,
      title VARCHAR(120) NOT NULL,
      emoji VARCHAR(16) NOT NULL,
      description VARCHAR(255) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

    CREATE TABLE IF NOT EXISTS game_badge_unlocks (
      id INT AUTO_INCREMENT PRIMARY KEY,
      session_key VARCHAR(64) NOT NULL,
      badge_code VARCHAR(50) NOT NULL,
      unlocked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_session_badge (session_key, badge_code),
      CONSTRAINT fk_gbu_session FOREIGN KEY (session_key) REFERENCES game_progress(session_key) ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_gbu_badge FOREIGN KEY (badge_code) REFERENCES game_badges(code) ON DELETE CASCADE ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // Seed tạm danh mục để FK trên bảng cũ không bị vướng khi migrate
  await conn.query(`
    INSERT INTO blog_categories (id, name, sort_order) VALUES
      ('goc-choi', '🏢 Góc chơi chung cư', 1),
      ('van-dong', '🧗 Vận động theo độ tuổi', 2),
      ('montessori', '🌱 Giáo dục Montessori', 3),
      ('lap-rap', '🔧 Lắp ráp & Bảo quản', 4)
    ON DUPLICATE KEY UPDATE name = VALUES(name);
  `);

  // 2. Chuyển đổi bảng blog_posts nếu đang ở cấu trúc cũ (có cột category hoặc JSON)
  if (existing.has('blog_posts')) {
    await addColIfMissing(conn, dbName, 'blog_posts', 'category_id', `VARCHAR(50) NULL AFTER title`);
    if (await hasColumn(conn, dbName, 'blog_posts', 'category')) {
      await conn.query(`
        INSERT IGNORE INTO blog_categories (id, name, sort_order)
        SELECT DISTINCT category, COALESCE(NULLIF(category_name, ''), category), 99
        FROM blog_posts WHERE category IS NOT NULL AND category <> ''
      `);
      await conn.query(`UPDATE blog_posts SET category_id = category WHERE category_id IS NULL OR category_id = ''`);
    }
    await conn.query(`UPDATE blog_posts SET category_id = 'goc-choi' WHERE category_id IS NULL OR category_id = ''`);
    await conn.query(`ALTER TABLE blog_posts MODIFY COLUMN category_id VARCHAR(50) NOT NULL`);

    // Di chuyển dữ liệu takeaways JSON -> blog_post_takeaways
    if (await hasColumn(conn, dbName, 'blog_posts', 'takeaways')) {
      const [bRows] = await conn.query(`SELECT id, takeaways FROM blog_posts WHERE takeaways IS NOT NULL`);
      for (const b of bRows) {
        const [ex] = await conn.query(`SELECT COUNT(*) AS cnt FROM blog_post_takeaways WHERE blog_id = ?`, [b.id]);
        if (ex[0].cnt === 0) {
          const list = typeof b.takeaways === 'string' ? JSON.parse(b.takeaways) : b.takeaways;
          if (Array.isArray(list)) {
            for (let i = 0; i < list.length; i++) {
              await conn.query(
                `INSERT INTO blog_post_takeaways (blog_id, sort_order, content) VALUES (?, ?, ?)`,
                [b.id, i + 1, String(list[i])]
              );
            }
          }
        }
      }
      await dropColIfExists(conn, dbName, 'blog_posts', 'takeaways');
    }

    // Di chuyển dữ liệu related_product_ids JSON -> blog_post_products
    if (await hasColumn(conn, dbName, 'blog_posts', 'related_product_ids')) {
      const [bRows] = await conn.query(`SELECT id, related_product_ids FROM blog_posts WHERE related_product_ids IS NOT NULL`);
      for (const b of bRows) {
        const list = typeof b.related_product_ids === 'string' ? JSON.parse(b.related_product_ids) : b.related_product_ids;
        if (Array.isArray(list)) {
          for (let i = 0; i < list.length; i++) {
            const pid = String(list[i]);
            const [pEx] = await conn.query(`SELECT id FROM products WHERE id = ?`, [pid]);
            if (pEx.length) {
              await conn.query(
                `INSERT IGNORE INTO blog_post_products (blog_id, product_id, sort_order) VALUES (?, ?, ?)`,
                [b.id, pid, i + 1]
              );
            }
          }
        }
      }
      await dropColIfExists(conn, dbName, 'blog_posts', 'related_product_ids');
    }

    await dropColIfExists(conn, dbName, 'blog_posts', 'category_name');
    await dropColIfExists(conn, dbName, 'blog_posts', 'category');
    await addForeignKeyIfMissing(
      conn,
      dbName,
      'blog_posts',
      'fk_blog_cat',
      `FOREIGN KEY (category_id) REFERENCES blog_categories(id) ON UPDATE CASCADE`
    );
  }

  // 3. Bỏ cột dư thừa products.category_name & thêm cột model_glb_url / model_usdz_url
  if (existing.has('products')) {
    await dropColIfExists(conn, dbName, 'products', 'category_name');
    await addColIfMissing(conn, dbName, 'products', 'model_glb_url', `VARCHAR(500) NULL AFTER youtube_id`);
    await addColIfMissing(conn, dbName, 'products', 'model_usdz_url', `VARCHAR(500) NULL AFTER model_glb_url`);
  }

  // 4. Nâng cấp game_progress từ JSON sang cột chuẩn & bảng quan hệ
  if (existing.has('game_progress')) {
    await addColIfMissing(conn, dbName, 'game_progress', 'pet_hunger', `INT NOT NULL DEFAULT 75 AFTER last_play_date`);
    await addColIfMissing(conn, dbName, 'game_progress', 'pet_thirst', `INT NOT NULL DEFAULT 75 AFTER pet_hunger`);
    await addColIfMissing(conn, dbName, 'game_progress', 'pet_fun', `INT NOT NULL DEFAULT 75 AFTER pet_thirst`);
    await addColIfMissing(conn, dbName, 'game_progress', 'pet_feeds_left', `INT NOT NULL DEFAULT 4 AFTER pet_fun`);

    if (await hasColumn(conn, dbName, 'game_progress', 'pet_stats')) {
      const [gRows] = await conn.query(`SELECT session_key, pet_stats FROM game_progress WHERE pet_stats IS NOT NULL`);
      for (const g of gRows) {
        const ps = typeof g.pet_stats === 'string' ? JSON.parse(g.pet_stats) : g.pet_stats;
        if (ps && typeof ps === 'object') {
          await conn.query(
            `UPDATE game_progress SET pet_hunger = ?, pet_thirst = ?, pet_fun = ?, pet_feeds_left = ? WHERE session_key = ?`,
            [
              Number(ps.hunger ?? 75),
              Number(ps.thirst ?? 75),
              Number(ps.fun ?? 75),
              Number(ps.feedsLeft ?? 4),
              g.session_key
            ]
          );
        }
      }
      await dropColIfExists(conn, dbName, 'game_progress', 'pet_stats');
    }

    // Đảm bảo dữ liệu game_toys & game_badges có trước khi gắn FK
    await conn.query(`
      INSERT IGNORE INTO game_toys (id, name, product_id, mini_game_mode) VALUES
        ('trial-home', 'Chưa có đồ chơi (Chơi thử tại nhà)', NULL, 'race'),
        ('xadu-full', 'Xà đu đa năng Kenbo', 'xadu-full', 'swing'),
        ('pikler-tri', 'Pikler tam giác gỗ', 'pikler-tri', 'balance'),
        ('horse', 'Ngựa bập bênh gỗ', 'horse', 'balance'),
        ('ride-fox', 'Xe chòi chân hình cáo', 'ride-fox', 'race'),
        ('slide-std', 'Cầu trượt gỗ trẻ em', 'slide-std', 'race');
    `);
    await conn.query(`
      INSERT IGNORE INTO game_badges (code, title, emoji, description) VALUES
        ('first_star', 'Sao đầu tiên', '🌟', 'Bé tích lũy được ngôi sao vận động đầu tiên'),
        ('half_island', 'Qua nửa đảo', '🔥', 'Bé hoàn thành từ 3 Đảo Vận Động trở lên'),
        ('minigame_master', 'Cao thủ mini-game', '🪂', 'Bé chiến thắng từ 3 lượt mini-game trở lên'),
        ('five_islands', 'Chinh phục 5 đảo', '👑', 'Bé hoàn thành từ 5 Đảo Vận Động trở lên');
    `);

    // Đồng bộ parent_phone -> members trước khi gắn FK fk_game_member
    await conn.query(`
      INSERT IGNORE INTO members (id)
      SELECT DISTINCT parent_phone FROM game_progress
      WHERE parent_phone IS NOT NULL AND parent_phone <> ''
    `);
    await conn.query(`UPDATE game_progress SET parent_phone = NULL WHERE parent_phone = ''`);
    await conn.query(`UPDATE game_progress SET selected_toy_id = NULL WHERE selected_toy_id IS NOT NULL AND selected_toy_id NOT IN (SELECT id FROM game_toys)`);

    await ensureUniqueIndex(conn, dbName, 'game_progress', 'uq_game_continue_code', 'continue_code');
    await ensureUniqueIndex(conn, dbName, 'game_progress', 'uq_game_referral_code', 'referral_code');

    await addForeignKeyIfMissing(
      conn,
      dbName,
      'game_progress',
      'fk_game_member',
      `FOREIGN KEY (parent_phone) REFERENCES members(id) ON DELETE SET NULL ON UPDATE CASCADE`
    );
    await addForeignKeyIfMissing(
      conn,
      dbName,
      'game_progress',
      'fk_game_toy',
      `FOREIGN KEY (selected_toy_id) REFERENCES game_toys(id) ON DELETE SET NULL ON UPDATE CASCADE`
    );
  }

  // 5. Chuẩn hóa FK cho zalo_leads, reviews, orders, order_items, voucher_claims, referral_logs
  if (existing.has('zalo_leads')) {
    await addColIfMissing(conn, dbName, 'zalo_leads', 'member_id', `VARCHAR(30) NULL AFTER lead_code`);
    await conn.query(`
      INSERT IGNORE INTO members (id, full_name)
      SELECT DISTINCT zalo_phone, parent_name FROM zalo_leads
      WHERE zalo_phone IS NOT NULL AND zalo_phone <> ''
    `);
    await conn.query(`UPDATE zalo_leads SET member_id = zalo_phone WHERE member_id IS NULL AND zalo_phone IS NOT NULL AND zalo_phone <> ''`);
    await addForeignKeyIfMissing(
      conn,
      dbName,
      'zalo_leads',
      'fk_lead_member',
      `FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE SET NULL ON UPDATE CASCADE`
    );
  }

  if (existing.has('reviews')) {
    await conn.query(`UPDATE reviews SET product_id = NULL WHERE product_id IS NOT NULL AND product_id NOT IN (SELECT id FROM products)`);
    await addForeignKeyIfMissing(
      conn,
      dbName,
      'reviews',
      'fk_review_product',
      `FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL ON UPDATE CASCADE`
    );
  }

  if (existing.has('orders')) {
    await conn.query(`UPDATE orders SET voucher_code = NULL WHERE voucher_code IS NOT NULL AND voucher_code NOT IN (SELECT code FROM vouchers)`);
    await ensureUniqueIndex(conn, dbName, 'orders', 'uq_orders_order_code', 'order_code');
    await addForeignKeyIfMissing(
      conn,
      dbName,
      'orders',
      'fk_order_voucher',
      `FOREIGN KEY (voucher_code) REFERENCES vouchers(code) ON DELETE SET NULL ON UPDATE CASCADE`
    );
  }

  if (existing.has('order_items')) {
    await conn.query(`DELETE FROM order_items WHERE product_id NOT IN (SELECT id FROM products)`);
    await addForeignKeyIfMissing(
      conn,
      dbName,
      'order_items',
      'fk_item_product',
      `FOREIGN KEY (product_id) REFERENCES products(id) ON UPDATE CASCADE`
    );
  }

  if (existing.has('voucher_claims')) {
    await conn.query(`DELETE FROM voucher_claims WHERE session_key NOT IN (SELECT session_key FROM game_progress)`);
    await addForeignKeyIfMissing(
      conn,
      dbName,
      'voucher_claims',
      'fk_claim_session',
      `FOREIGN KEY (session_key) REFERENCES game_progress(session_key) ON DELETE CASCADE ON UPDATE CASCADE`
    );
  }

  if (existing.has('referral_logs')) {
    await conn.query(`
      DELETE FROM referral_logs
      WHERE referrer_code NOT IN (SELECT referral_code FROM game_progress WHERE referral_code IS NOT NULL)
         OR referee_session_key NOT IN (SELECT session_key FROM game_progress)
    `);
    await conn.query(`
      UPDATE referral_logs SET order_code = NULL
      WHERE order_code IS NOT NULL AND order_code NOT IN (SELECT order_code FROM orders)
    `);
    await addForeignKeyIfMissing(
      conn,
      dbName,
      'referral_logs',
      'fk_ref_referrer',
      `FOREIGN KEY (referrer_code) REFERENCES game_progress(referral_code) ON DELETE CASCADE ON UPDATE CASCADE`
    );
    await addForeignKeyIfMissing(
      conn,
      dbName,
      'referral_logs',
      'fk_ref_referee',
      `FOREIGN KEY (referee_session_key) REFERENCES game_progress(session_key) ON DELETE CASCADE ON UPDATE CASCADE`
    );
    await addForeignKeyIfMissing(
      conn,
      dbName,
      'referral_logs',
      'fk_ref_order',
      `FOREIGN KEY (order_code) REFERENCES orders(order_code) ON DELETE SET NULL ON UPDATE CASCADE`
    );
  }
}

async function setupMySQL() {
  const host = process.env.MYSQL_HOST || '127.0.0.1';
  const port = Number(process.env.MYSQL_PORT || 3306);
  const user = process.env.MYSQL_USER || 'root';
  const password = process.env.MYSQL_PASSWORD || '';
  const dbName = process.env.MYSQL_DATABASE || 'kenbo_ecommerce_2026';
  const sslMode = (process.env.MYSQL_SSL || '').toUpperCase();
  const useSsl =
    sslMode === 'REQUIRED' ||
    sslMode === 'TRUE' ||
    sslMode === '1' ||
    String(process.env.DATABASE_URL || '').includes('ssl-mode=REQUIRED');

  console.log(`Đang kết nối tới MySQL tại ${user}@${host}:${port}/${dbName} (SSL=${useSsl ? 'REQUIRED' : 'OFF'})...`);
  try {
    const conn = await mysql.createConnection({
      host,
      port,
      user,
      password,
      database: dbName,
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      connectTimeout: 10000,
      multipleStatements: true
    }).catch(async () => {
      const c = await mysql.createConnection({
        host,
        port,
        user,
        password,
        ssl: useSsl ? { rejectUnauthorized: false } : undefined,
        connectTimeout: 10000,
        multipleStatements: true
      });
      await c.query(
        `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      await c.query(`USE \`${dbName}\``);
      return c;
    });

    // Chạy migrate nếu đang tồn tại cấu trúc cũ (JSON / thiếu FK)
    await migrateExistingTablesTo3NF(conn, dbName);

    // Thực thi kenbo_mysql_init.sql (chuyển sang đúng dbName như defaultdb trên Cloud)
    const sqlPath = path.join(process.cwd(), 'database', 'kenbo_mysql_init.sql');
    let sql = fs.readFileSync(sqlPath, 'utf8');
    sql = sql.replace(/CREATE DATABASE IF NOT EXISTS[\s\S]*?;\s*/i, '');
    sql = sql.replace(/USE\s+kenbo_ecommerce_2026\s*;\s*/gi, `USE \`${dbName}\`;\n`);
    await conn.query(sql);
    await conn.query(`USE \`${dbName}\``);

    // Sau khi game_missions & game_badges đã được seed, migrate dữ liệu JSON cũ sang bảng liên kết rồi xóa cột JSON
    if (await hasColumn(conn, dbName, 'game_progress', 'completed_missions')) {
      const [gRows] = await conn.query(`SELECT session_key, completed_missions FROM game_progress WHERE completed_missions IS NOT NULL`);
      for (const g of gRows) {
        const cm = typeof g.completed_missions === 'string' ? JSON.parse(g.completed_missions) : g.completed_missions;
        if (cm && typeof cm === 'object') {
          for (const [mId, done] of Object.entries(cm)) {
            if (!done) continue;
            const [mEx] = await conn.query(`SELECT id FROM game_missions WHERE id = ?`, [mId]);
            if (mEx.length) {
              await conn.query(
                `INSERT IGNORE INTO game_mission_logs (session_key, mission_id, completed_count) VALUES (?, ?, 1)`,
                [g.session_key, mId]
              );
            }
          }
        }
      }
      await dropColIfExists(conn, dbName, 'game_progress', 'completed_missions');
    }

    if (await hasColumn(conn, dbName, 'game_progress', 'unlocked_badges')) {
      const [gRows] = await conn.query(`SELECT session_key, unlocked_badges FROM game_progress WHERE unlocked_badges IS NOT NULL`);
      for (const g of gRows) {
        const ub = typeof g.unlocked_badges === 'string' ? JSON.parse(g.unlocked_badges) : g.unlocked_badges;
        if (ub && typeof ub === 'object') {
          for (const [bCode, got] of Object.entries(ub)) {
            if (!got) continue;
            const [bEx] = await conn.query(`SELECT code FROM game_badges WHERE code = ?`, [bCode]);
            if (bEx.length) {
              await conn.query(
                `INSERT IGNORE INTO game_badge_unlocks (session_key, badge_code) VALUES (?, ?)`,
                [g.session_key, bCode]
              );
            }
          }
        }
      }
      await dropColIfExists(conn, dbName, 'game_progress', 'unlocked_badges');
    }

    // Dữ liệu demo cũ nếu còn tồn tại
    await conn.query(`DELETE FROM orders WHERE order_code = 'KB20260001'`);
    await conn.query(`DELETE FROM zalo_leads WHERE lead_code = 'ZL882910'`);

    // Lại kiểm tra lại một lần nữa để chắc chắn completed_missions ở session cũ đã migrate đầy đủ vào game_mission_logs
    // (Sau khi kenbo_mysql_init.sql đã seed đủ 30 missions)
    const [fkRows] = await conn.query(
      `SELECT TABLE_NAME, CONSTRAINT_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
       FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = ? AND REFERENCED_TABLE_NAME IS NOT NULL
       ORDER BY TABLE_NAME, CONSTRAINT_NAME`,
      [dbName]
    );

    const [jsonCols] = await conn.query(
      `SELECT TABLE_NAME, COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = ? AND DATA_TYPE = 'json'`,
      [dbName]
    );

    console.log(`\n✅ Đã chuẩn hóa Schema MySQL (${dbName}) sang RDBMS 3NF thành công!`);
    console.log(`📌 Số cột JSON còn lại: ${jsonCols.length}`);
    console.log(`🔗 Tổng số khóa ngoại (FOREIGN KEY) đang hoạt động: ${fkRows.length}`);
    for (const fk of fkRows) {
      console.log(
        `   - ${fk.TABLE_NAME}.${fk.COLUMN_NAME} -> ${fk.REFERENCED_TABLE_NAME}.${fk.REFERENCED_COLUMN_NAME} (${fk.CONSTRAINT_NAME})`
      );
    }

    await conn.end();
  } catch (err) {
    console.error('❌ Lỗi setup/migrate MySQL:', err.message);
    process.exit(1);
  }
}

setupMySQL();
