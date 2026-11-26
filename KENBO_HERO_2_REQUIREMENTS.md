# Đặc Tả Yêu Cầu & Thiết Kế Chi Tiết (SRS) — Nâng Cấp Module Game Kenbo Hero 2.0 + Phễu Voucher / Referral / VR Studio

> Tài liệu này chuyển hóa toàn bộ các phát hiện từ bản review thực tế `https://dochoikenbo.com/kenbo-hero/` thành **bản thiết kế kỹ thuật & nghiệp vụ chi tiết** để nâng cấp module **Game Kenbo Hero 2.0** ngay trong hệ thống **Full-Stack mới (`Next.js 15 + MySQL 8.0 + AI Gấu Ca Cao`)**. Mục tiêu là biến trò chơi từ một tiện ích giải trí rời rạc thành **Cỗ máy Tăng trưởng (Growth & Conversion Engine)** khép kín cho thương mại điện tử.

---

## 1. Mục Tiêu Nâng Cấp & Bảng Đối Chiếu Giải Quyết Điểm Đứt Gãy

| Vấn đề của bản `/kenbo-hero/` hiện tại | Giải pháp trong **Kenbo Hero 2.0 (Full-Stack Integrated)** |
| :--- | :--- |
| **1. Đứt gãy chuyển đổi (Zero Conversion Loop)**: Chơi nhận sao, tiến hóa Gấu nhưng không có Voucher/Coupon hay động lực mua hàng. | **Cơ chế "Đổi Sao & Chuỗi Ngày lấy Ưu Đãi Thật" (Gamified Vouchers)**: Tự động mở khóa mã giảm giá / hỗ trợ phí ship có thời hạn (`72h`) khi đạt mốc sao và áp thẳng 1 chạm vào Giỏ hàng. |
| **2. Đứt gãy dữ liệu người chơi**: Lưu trên URL Hash (`#c=KB...`) và `sync.php` rời rạc; ảnh/chiều cao bé trong *Hộ chiếu vận động* mất sạch khi đổi từ trình duyệt Zalo sang Safari/Chrome. | **Đồng bộ 3 tầng gắn với MySQL & SĐT Zalo**: Lưu tức thì ở `localStorage` + đồng bộ bền vững vào bảng `game_progress` trong MySQL qua **Mã Tiếp Tục 8 ký tự** (`KB8X-92MA`) hoặc **SĐT Zalo của phụ huynh**. |
| **3. Không phân biệt khách Đã Mua vs. Chưa Mua**: Khách chưa có khung gỗ vào game không biết tập gì; khách đã mua không có đặc quyền hay lịch nhắc hậu mãi. | **Tách 2 luồng (Dual-Track Journey)**:<br>• *Track A (Chưa có đồ chơi)*: Đảo **"Chơi thử tại nhà không cần khung"** → dẫn sang **VR Studio ướm thử**.<br>• *Track B (Đã mua đồ chơi)*: Mở khóa lộ trình 4 tuần + Nhắc bảo trì siết ốc 90 ngày + Gợi ý mua **Phụ kiện ghép thêm**. |
| **4. Chỉ có 1 mini-game ("Gấu Đu Dây!") cho mọi đồ chơi**: Tập xe chòi chân hay ngựa bập bênh xong vẫn chơi game đu dây, thiếu liên kết với món đồ chơi thật. | **Bộ 3 Mini-Game Vật Lý `<canvas>` khớp đúng nhóm sản phẩm**:<br>1. `🪂 Gấu Đu Dây 2.0` (Xà đu đa năng)<br>2. `⚖️ Gấu Giữ Thăng Bằng` (Pikler & Ngựa bập bênh)<br>3. `🦊 Gấu Lái Xe Chòi Chân` (Xe chòi chân & Cầu trượt). |
| **5. Lỗi UX/UI trên bản cũ**: Lỗi nút `BẮT ĐẦU` trên `tv.html`, chồng chữ tiêu đề lên đảo, chồng lớp nhiều `<dialog>` sheet, hở viền 25px, và dòng cảnh báo *"bài tập mẫu giả thuyết demo"*. | **Kiến trúc Single-Modal State trong React 19 + Chế độ TV/Fullscreen chuẩn**: Không chồng sheet, nút bắt đầu đồng nhất mọi thiết bị, chuẩn hóa nội dung với nhãn **"Tham vấn chuyên môn vận động Montessori & An toàn 50 cm"**. |

---

## 2. Kiến Trúc Luồng Tương Tác Liên Thông (Game ↔ VR Studio ↔ Chatbot ↔ Cart)

```mermaid
flowchart TD
    subgraph Entry["Điểm Chạm Đầu Vào (Traffic & Entry Points)"]
        E1["Banner 'Chơi thử nhiệm vụ' trên Card / Modal Sản phẩm"]
        E2["Menu chính '🎮 Game Kenbo Hero' & Chế độ TV Fullscreen"]
        E3["Quét QR từ Thẻ Huy Chương bạn bè (Referral Link ?ref=HEROxxxx)"]
        E4["Quét QR in trên Thùng hàng Kenbo (Khách đã mua)"]
    end

    subgraph GameCore["Lõi Game Kenbo Hero 2.0"]
        G_Onboard["1. Onboarding & Hồ sơ Bé\n(Tuổi, Giới tính, Chiều cao cm, Chọn 4 màu Gấu)"]
        G_Track{"2. Nhà mình đã có đồ chơi chưa?"}
        G_Trial["Track A: Đảo Chơi Thử Tại Nhà\n(Vận động với gối/thảm, không cần khung gỗ)"]
        G_Islands["Track B: Bản Đồ 5 Đảo Theo Sản Phẩm\n(Xà đu / Pikler / Ngựa / Xe / Cầu trượt)"]
        G_Action["3. Vận động thật + Giọng đọc Tiếng Việt\n+ Gạt nút Giám sát 50 cm + Ba mẹ Giữ nút 1s xác nhận"]
        G_Mini["4. Bộ 3 Mini-Game Canvas\n(Đu Dây / Thăng Bằng / Đua Xe)"]
        G_Pet["5. Chăm Gấu (Ăn/Uống/Chơi)\n& Tiến hóa 4 Cấp + 16 Huy hiệu"]
    end

    subgraph Conversion["Phễu Chuyển Đổi & Viral Marketing"]
        C_Voucher["🎁 Mở khóa Voucher theo Mốc Sao / Streak\n(HEROSHIP100 / HERONHI5 / HEROVIP10)"]
        C_VR["🥽 Cầu nối sang VR Studio 1:1\n(Tự truyền Chiều cao của bé & Sản phẩm đang chơi)"]
        C_Share["🏅 Xuất ảnh Thẻ Huy Chương & Hộ Chiếu\n(Đính kèm QR Referral cá nhân hóa)"]
        C_Cart["🛒 Áp mã Voucher tự động vào Cart Drawer\n& Đặt hàng lưu MySQL"]
        C_LTV["📲 AI Gấu Ca Cao & Lịch Nhắc 90 Ngày\n(Cross-sell Phụ kiện & Nhắc siết ốc an toàn)"]
    end

    Entry --> G_Onboard --> G_Track
    G_Track -->|Chưa có| G_Trial --> G_Action
    G_Track -->|Đã có / Chọn mẫu| G_Islands --> G_Action
    G_Action --> G_Mini --> G_Pet
    G_Pet --> C_Voucher & C_Share & C_LTV
    C_Voucher --> C_VR --> C_Cart
```

---

## 3. Đặc Tả Chi Tiết Các Phân Hệ Nâng Cấp (Functional Requirements)

### 3.1. Phân hệ 1: Hồ Sơ Bé, Chọn Bạn Gấu & Hộ Chiếu Vận Động (`Passport & Onboarding`)
* **FR-GAME-01 (Chọn 4 Linh vật Gấu & 4 Cấp Tiến hóa gắn Voucher TMĐT)**:
  * Cho phép bé chọn 1 trong 4 màu lông Gấu: `🐻 Gấu Ca Cao (Nâu gỗ)`, `🍯 Gấu Mật (Vàng nắng)`, `🐻‍❄️ Gấu Tuyết (Trắng kem)`, `☁️ Gấu Mây (Xanh Sage)`.
  * Hệ thống 4 cấp tiến hóa theo tổng số sao tích lũy:
    1. **Cấp 1 — `Gấu Con` (`0–5 sao`)**: Hình dáng cơ bản, làm quen vận động.
    2. **Cấp 2 — `Gấu Nhí` (`6–15 sao`)**: Đeo khăn quàng cam năng động → **Mở khóa Voucher `HERONHI5` (Giảm 5% tối đa 300.000 ₫)**.
    3. **Cấp 3 — `Gấu Khỏe` (`16–29 sao`)**: Đeo băng đô thể thao → **Mở khóa Voucher `HEROVIP10` (Giảm 10% Phụ kiện mở rộng)**.
    4. **Cấp 4 — `Gấu Siêu Nhân` (`≥30 sao`)**: Đeo áo choàng & huy hiệu ngôi sao → **Đặc quyền Ưu tiên & Quà tặng kèm phụ kiện**.
  * *(Lưu ý: Ngay khi bé đạt `2 sao` đầu tiên sau Đảo 1, hệ thống mở khóa ngay Voucher `HEROSHIP100` — Giảm 100.000 ₫ phí ship hàng cồng kềnh để tạo cú hích chuyển đổi sớm).*
* **FR-GAME-02 (Hộ chiếu Vận động — Motion Passport)**:
  * Lưu trữ: *Tên gọi ở nhà của bé*, *Nhóm tuổi (`2–3`, `3–4`, `4–5`, `5–7`)*, *Giới tính*, *Chiều cao hiện tại (`75–145 cm`)*, *Cân nặng (`kg`)*, *Tổng số phút vận động thực tế*, *Chuỗi ngày liên tiếp (Streak)*, và *Ghi chú của ba mẹ*.
  * **Đồng bộ 2 chiều với VR Studio 3D**: Khi phụ huynh nhập chiều cao của bé trong Hộ chiếu (ví dụ `98 cm`), thông số này **tự động đồng bộ sang thanh trượt `Chiều cao của bé` trong VR Studio** để mặt cắt SVG và mô hình em bé 3D hiển thị đúng tỉ lệ chiều cao thật của con.
* **FR-GAME-03 (Chăm sóc Gấu — Tamagotchi Loop)**:
  * 3 thanh chỉ số của Gấu: **No bụng (`hunger`)**, **Đỡ khát (`thirst`)**, **Vui vẻ (`fun`)** (`0% → 100%`).
  * 9 thao tác chăm sóc (3 món ăn, 3 đồ uống, 3 trò chơi) giúp tăng chỉ số của Gấu và cộng thêm sao thưởng khi bé vừa hoàn thành vận động ngoài đời.

---

### 3.2. Phân hệ 2: Hai Luồng Hành Trình (Pre-Purchase Trial vs. Post-Purchase Owner)
* **FR-GAME-04 (Track A — Khách Chưa Có Đồ Chơi: "Đảo Chơi Thử Tại Nhà")**:
  * Nút chọn nổi bật ngay bước chọn đồ chơi: **`🏠 Nhà mình chưa có — Chơi thử ngay tại nhà (Không cần khung gỗ)`**.
  * Gồm 5 đảo vận động thô dùng đồ vật sẵn có trong phòng khách (gối ôm, băng dính giấy, ghế thấp):
    1. *Đảo Nhảy Qua Gối*, 2. *Đảo Đi Trên Vạch Thẳng*, 3. *Đảo Bò Chui Đường Hầm*, 4. *Đảo Đứng Thăng Bằng 1 Chân*, 5. *Đảo Bật Nhảy Siêu Nhân*.
  * Cuối nhiệm vụ chơi thử, hiển thị hộp chuyển đổi tự nhiên cho phụ huynh:
    > *"Bé nhà mình rất hào hứng với bài tập thăng bằng! Ba mẹ có thể ướm thử **Khung leo Pikler tam giác** hoặc **Xà đu đa năng** vào đúng kích thước phòng nhà mình ngay bằng VR 3D."*
    Kèm nút **`🥽 Ướm thử VR (Đã nạp chiều cao ${childHeightCm}cm)`** và **`🎁 Nhận mã giảm 100K phí ship`**.
* **FR-GAME-05 (Track B — Khách Đã Mua Đồ Chơi: "Lộ trình 4 Tuần & Nhắc An Toàn 90 Ngày")**:
  * Khi khách chọn món đồ chơi nhà đang có (hoặc kích hoạt từ mã đơn `KB...`), hệ thống mở khóa:
    * **Lộ trình vận động Thứ 2 – Chủ Nhật** phù hợp theo độ tuổi.
    * **Bộ đếm An toàn 90 ngày (`Safety Bolt Check Reminder`)**: Tính từ `install_date` (ngày lắp đặt khung gỗ), nhắc ba mẹ kiểm tra và siết lại các khớp nối/ốc lục giác trên khung gỗ định kỳ 90 ngày.
    * **Gợi ý Cross-sell theo tiến độ Đảo**: Khi bé hoàn thành hết các đảo của *Pikler tam giác*, hiển thị gợi ý ghép thêm *Cầu trượt gỗ 1m2 (`620.000 ₫`)* hoặc *Pikler vòm cong* để mở khóa bộ đảo nâng cao.

---

### 3.3. Phân hệ 3: Chống Nghiện Màn Hình & Bộ 3 Mini-Game Vật Lý
* **FR-GAME-06 (Quy trình Vận động An toàn 4 bước & Giọng đọc Tiếng Việt)**:
  1. **Màn hình chuẩn bị (`Briefing`)**: Hiển thị minh họa bài tập + nút **`🔊 Nghe giọng đọc hướng dẫn`** (`Web Speech API vi-VN`) + **Checkbox/Nút gạt bắt buộc: `☑ Có người lớn đang ở cạnh giám sát & vùng trống an toàn 50 cm`**.
  2. **Đồng hồ đếm giờ tập thật (`Exercise Timer`)**: Đếm ngược chuẩn bị `3-2-1` rồi chạy đồng hồ hoặc nút chạm đếm lượt `+1` (có tùy chọn *Demo nhanh 3s* trong Cài đặt Phụ huynh).
  3. **Nút Giữ Xác Nhận (`Hold-to-Confirm 1000ms`)**: Nút **`👨‍👩‍👧 Ba mẹ ấn giữ 1 giây để xác nhận bé đã làm thật`** yêu cầu giữ liên tục đủ `1 giây` (với thanh/vòng tiến trình chạy đầy `0% → 100%`) mới mở khóa nhận sao, ngăn bé tự bấm lướt qua.
  4. **Nhắc giới hạn thời gian (`5-Minute Screen Guard`)**: Nhắc bé nghỉ mắt/uống nước sau 5 phút sử dụng màn hình liên tục.
* **FR-GAME-07 (Bộ 3 Mini-Game Vật Lý `<canvas>` Khớp Từng Dòng Đồ Chơi)**:
  * **Mini-game 1 — `🪂 Gấu Đu Dây 2.0` (Nhóm *Xà đu đa năng*)**: Con lắc vật lý có trọng lực và gió đổi chiều (`-2` đến `+2`), thả dây đúng lúc để Gấu bay trúng bục lá.
  * **Mini-game 2 — `⚖️ Gấu Giữ Thăng Bằng` (Nhóm *Pikler gỗ* & *Ngựa bập bênh*)**: Bấm Trái/Phải điều khiển góc nghiêng thanh gỗ để giữ Gấu không bị ngã trong 10 giây khi có gió thổi, đồng thời hứng các ngôi sao rơi xuống.
  * **Mini-game 3 — `🦊 Gấu Lái Xe Chòi Chân` (Nhóm *Xe chòi chân* & *Cầu trượt*)**: Bấm chuyển làn xe gỗ trên 3 làn đường sàn nhà để né chướng ngại vật (gối bông) và về đích an toàn.

---

### 3.4. Phân hệ 4: Cổng Phụ Huynh, Phễu Voucher & Viral Referral
* **FR-GAME-08 (Cổng Phép Toán Phụ Huynh — Parental Math Gate)**:
  * Mọi màn hình nhạy cảm về thương mại (xem kho Voucher, mở link mua phụ kiện, điền SĐT Zalo, xem Hộ chiếu & Cài đặt) đều yêu cầu giải phép toán 1 chữ số ngẫu nhiên (VD: `5 + 4 = ?`), sau đó giữ trạng thái đã mở khóa trong phiên hiện tại.
* **FR-GAME-09 (Phễu Đổi Sao Lấy Voucher TMĐT Thật — Gamified Coupon Funnel)**:
  * Hệ thống 4 mã Voucher lưu trong bảng `vouchers` của MySQL:
    * `HEROSHIP100`: Giảm `100.000 ₫` phí vận chuyển hàng cồng kềnh (Mở ở `2 sao`).
    * `HERONHI5`: Giảm `5%` tổng đơn hàng, tối đa `300.000 ₫` (Mở ở `6 sao` — cấp *Gấu Nhí*).
    * `HEROVIP10`: Giảm `10%` phụ kiện mở rộng (Mở ở `16 sao` — cấp *Gấu Khỏe*).
    * `REF150K`: Giảm `150.000 ₫` cho đơn từ `1.500.000 ₫` dành cho bạn bè được mời qua QR Referral.
  * Mỗi Voucher khi mở khóa có **thời hạn hiệu lực `72 giờ`** để thúc đẩy quyết định mua hàng, kèm nút **`🛒 Áp dụng ngay vào Giỏ hàng`** tự động trừ tiền trong `Cart Drawer` & `Checkout Modal`.
* **FR-GAME-10 (Xuất Ảnh "Thẻ Huy Chương" & "Hộ Chiếu Vận Động" kèm Mã QR Referral 2 Chiều)**:
  * Dùng HTML5 `<canvas>` (`800 × 1000 px`) vẽ tấm thẻ chia sẻ sắc nét gồm: Avatar Gấu theo cấp tiến hóa, Tên gọi ở nhà của bé, Tổng sao & Huy hiệu, **Mã giới thiệu cá nhân hóa (`HERO-xxxx`)**, và **Mã QR** dẫn về `?ref=HERO-xxxx#game`.
  * Hỗ trợ tải trực tiếp ảnh `.png` về máy để đăng Zalo/Facebook Story và nút sao chép link mời bạn bè (`+5 sao` & Voucher khi bạn bè phát sinh đơn).
* **FR-GAME-11 (Điểm chạm Game ngược lên Trang Sản Phẩm)**:
  * Bổ sung ô Bento thứ 9 (`🎮 Lộ trình Game Kenbo Hero đi kèm`) bên trong **Product Bento Modal** (khi khách xem chi tiết sản phẩm), ghi rõ số đảo nhiệm vụ của sản phẩm đó và nút **`Chơi thử đảo của món này ngay`** để xóa bỏ nỗi lo *"mua về con chơi 3 hôm rồi chán"*.

---

## 4. Thiết Kế Mở Rộng Cơ Sở Dữ Liệu MySQL (`kenbo_ecommerce_2026`)

```mermaid
erDiagram
    GAME_PROGRESS ||--o{ VOUCHER_CLAIMS : "mở khóa"
    VOUCHERS ||--o{ VOUCHER_CLAIMS : "được cấp"
    ORDERS }o--o| VOUCHERS : "áp dụng mã (voucher_code)"
    GAME_PROGRESS ||--o{ REFERRAL_LOGS : "giới thiệu bạn bè"

    GAME_PROGRESS {
        varchar(64) session_key PK "Mã thiết bị / phiên chơi"
        varchar(16) continue_code UK "Mã khôi phục 8 ký tự: KB8X-92MA"
        varchar(30) parent_phone "SĐT Zalo phụ huynh (nếu liên kết)"
        varchar(80) child_nickname "Tên gọi ở nhà của bé"
        varchar(20) selected_age "2-3, 3-4, 4-5, 5-7"
        varchar(16) child_gender "boy, girl, skip"
        int child_height_cm "Chiều cao bé (75-145cm, sync VR Studio)"
        decimal child_weight_kg "Cân nặng bé"
        varchar(30) bear_skin "cacao, honey, snow, cloud"
        varchar(64) selected_toy_id "trial-home, xadu-full, pikler-tri..."
        int stars "Tổng sao tích lũy"
        int swing_wins "Số lần thắng mini-game"
        int streak_count "Chuỗi ngày liên tiếp"
        varchar(20) last_play_date "YYYY-MM-DD"
        json pet_stats "{ hunger: 80, thirst: 80, fun: 90, feedsLeft: 4 }"
        json completed_missions "Map các đảo đã xong"
        json unlocked_badges "Map 16 huy hiệu"
        varchar(20) referral_code UK "Mã mời bạn bè: HEROxxxx"
        varchar(20) referred_by_code "Mã của người đã giới thiệu"
        varchar(20) install_date "Ngày lắp khung gỗ (đếm mốc 90 ngày)"
        datetime updated_at
    }

    VOUCHERS {
        varchar(32) code PK "HEROSHIP100, HERONHI5, HEROVIP10, REF150K"
        varchar(150) title "Tên ưu đãi hiển thị"
        varchar(20) discount_type "FIXED_SHIP, PERCENT_ORDER, FIXED_ORDER"
        int discount_value "100000 hoặc 5 (%)"
        int max_discount_amount "Số tiền giảm tối đa (VND)"
        int min_order_amount "Giá trị đơn tối thiểu"
        int required_stars "Số sao cần để mở khóa trong Game"
        boolean is_active
    }

    VOUCHER_CLAIMS {
        int id PK "AUTO_INCREMENT"
        varchar(64) session_key FK
        varchar(32) voucher_code FK
        datetime unlocked_at
        datetime expires_at "Hiệu lực 72 giờ tạo FOMO"
        boolean is_used
    }

    REFERRAL_LOGS {
        int id PK "AUTO_INCREMENT"
        varchar(20) referrer_code "Mã HEROxxxx của người mời"
        varchar(64) referee_session_key "Phiên của người được mời"
        varchar(32) order_code "Đơn hàng phát sinh (nếu có)"
        varchar(30) reward_status "CLICKED, PLAYED, ORDERED"
        datetime created_at
    }
```

### Cập nhật bảng `orders`:
* Bổ sung 3 cột vào bảng `orders`:
  * `voucher_code VARCHAR(32) NULL`: Mã voucher từ Game Kenbo Hero được áp dụng.
  * `discount_amount INT NOT NULL DEFAULT 0`: Số tiền được giảm nhờ voucher.
  * `referral_code VARCHAR(20) NULL`: Ghi nhận đơn hàng đến từ mã giới thiệu Thẻ Huy Chương nào.

---

## 5. Đặc Tả Các RESTful API Endpoints Mới & Nâng Cấp

| Method & Endpoint | Chức năng chi tiết | Request Payload / Query | Response Payload |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/game` | Lấy hồ sơ Game, Hộ chiếu vận động, trạng thái Gấu, danh sách Voucher & Voucher đã mở khóa. Hỗ trợ khôi phục theo `sessionKey`, `continueCode` (`KB8X-92MA`) hoặc `parentPhone`. | `?sessionKey=...` hoặc `?continueCode=...` | `{ ok: true, progress, vouchers, claims }` |
| `POST /api/v1/game` | Cập nhật tiến trình sau khi hoàn thành đảo, chăm Gấu, thắng mini-game, cập nhật Hộ chiếu vận động hoặc liên kết SĐT Zalo. Tự động kiểm tra và mở khóa Voucher khi đủ sao. | `{ sessionKey, stars, petStats, childNickname, childHeightCm, bearSkin, ... }` | `{ ok: true, progress, newlyUnlockedVouchers: [...] }` |
| `POST /api/v1/vouchers/validate` | Kiểm tra và tính số tiền giảm giá khi khách áp mã Voucher từ Game vào Giỏ hàng / Checkout. | `{ code: "HERONHI5", subtotalAmount, shippingFee }` | `{ ok: true, valid: true, discountAmount, finalTotal, voucher }` |
| `POST /api/v1/game/referral` | Ghi nhận lượt bạn bè truy cập qua link giới thiệu Thẻ Huy Chương (`?ref=HEROxxxx`) và cộng sao thưởng cho người giới thiệu. | `{ referrerCode, refereeSessionKey }` | `{ ok: true, bonusStarsAwarded: 2 }` |
| `POST /api/v1/orders` *(Nâng cấp)* | Chấp nhận thêm `voucherCode` và `referralCode`, tự động kiểm tra hợp lệ và trừ `discountAmount` vào `totalAmount` khi lưu đơn hàng vào MySQL. | `{ ..., voucherCode, referralCode }` | `{ ok: true, orderCode, order }` |

---

## 6. Thiết Kế Giao Diện (UX/UI Component Breakdown) & Sửa Lỗi Bản Cũ

### 6.1. Khu vực Game Kenbo Hero 2.0 trên Trang chủ (`#game`)
1. **Thanh Header Game (`Game Hero Bar`)**:
   * **Bên trái**: Avatar Gấu theo đúng **Màu lông đã chọn** + **Phụ kiện cấp tiến hóa** (Khăn quàng cam / Băng đô / Áo choàng) + Tên gọi ở nhà của bé.
   * **Ở giữa**: **3 Thanh trạng thái Chăm Gấu (`No bụng`, `Đỡ khát`, `Vui vẻ`)** kèm 3 nút bấm nhanh (`🍯 Cho ăn`, `🥛 Uống sữa`, `⚽ Chơi đùa`).
   * **Bên phải**: Hộp **Tổng Sao & Streak** + Nút **`🖥 Chế độ Toàn màn hình / TV`** (mở giao diện màn hình rộng không bị đè chữ tiêu đề) + Nút **`👨‍👩‍👧 Cổng Bố Mẹ & Voucher`** (có badge đỏ hiển thị số Voucher đã mở khóa).
2. **Cột Trái (`Thiết lập & Kho Voucher`)**:
   * **Bước 1 — Chọn tuổi & màu Gấu**: 4 chip tuổi (`2–3`, `3–4`, `4–5`, `5–7`) + 4 nút chọn màu Gấu (*Ca Cao, Mật, Tuyết, Mây*).
   * **Bước 2 — Chọn chế độ & đồ chơi**: Nút nổi bật **`🏠 Chưa có đồ chơi (Chơi thử tại nhà)`** + 5 nhóm đồ chơi chính.
   * **Khối `🎁 Kho Voucher Đổi Sao của Ba Mẹ`**: Hiển thị trực quan 3 thẻ Voucher (`HEROSHIP100`, `HERONHI5`, `HEROVIP10`) kèm thanh tiến trình sao. Khi đủ sao, nút **`🛒 Áp dụng vào Giỏ hàng`** sáng lên nổi bật.
3. **Cột Phải (`Bản đồ Đảo, Buồng Tập An Toàn & Bộ 3 Mini-Game`)**:
   * **Bản đồ 5 Đảo**: Hiển thị trạng thái khóa / đang chọn / đã xong.
   * **Buồng Tập Vận Động Thực Tế (`Safe Exercise Box`)**:
     * Nút **`🔊 Đọc hướng dẫn cho bé`**.
     * Checkbox an toàn bắt buộc: **`☑ Đã có ba mẹ ở cạnh & vùng trống an toàn 50 cm`**.
     * Nút chạm `+1` và nút **`👨‍👩‍👧 Ba mẹ ấn giữ 1 giây để xác nhận`** (với thanh progress bar chạy từ `0% → 100%` khi giữ chuột/chạm tay).
   * **Khung Mini-Game Đa Chế Độ (`Multi-Game Canvas`)**:
     * Tự động chọn game khớp với đồ chơi (`🪂 Gấu Đu Dây 2.0`, `⚖️ Gấu Giữ Thăng Bằng`, `🦊 Gấu Lái Xe Chòi Chân`), hoặc cho phép bé chuyển đổi nhanh bằng tab.

### 6.2. Modal Cổng Bố Mẹ & Hộ Chiếu Vận Động (`Parental Portal Modal` — Single-Modal State)
Khi bấm vào **`👨‍👩‍👧 Cổng Bố Mẹ`** hoặc **`🏅 Xuất Thẻ Huy Chương`**, hiển thị cổng phép toán 1 chữ số kiểm tra nhanh, bên trong gồm 4 Tab (đảm bảo tại 1 thời điểm chỉ 1 modal mở, không bị chồng sheet hay hở viền):
1. **Tab `🏅 Thẻ Huy Chương & Mời Bạn Bè`**: Xem trước & tải xuống ảnh **Thẻ Huy Chương Canvas (`800×1000px`)** kèm mã QR Referral `HERO-xxxx` và nút copy link mời bạn bè.
2. **Tab `📔 Hộ Chiếu Vận Động & VR`**: Cập nhật *Tên bé*, *Chiều cao (`cm`)*, *Cân nặng (`kg`)*, *Ngày lắp khung (`install_date`)* để theo dõi mốc kiểm tra ốc 90 ngày + Nút **`🥽 Mở VR Studio với chiều cao ${kidH}cm của bé`**.
3. **Tab `🎁 Kho Voucher & Phụ Kiện Gợi Ý`**: Danh sách Voucher đã mở khóa (kèm đồng hồ đếm ngược 72h) + gợi ý phụ kiện Cross-sell dựa trên các đảo bé đã hoàn thành.
4. **Tab `🔄 Mã Khôi Phục Đa Thiết Bị (Continue Code)`**: Hiển thị mã 8 ký tự (`KB8X-92MA`) và ô nhập mã / SĐT Zalo để đồng bộ tiến trình trên Tivi hoặc điện thoại khác.

---

## 7. Kế Hoạch Triển Khai 4 Bước Vào Dự Án Full-Stack (`kenbo-fullstack`)

Khi bạn duyệt bản thiết kế này, lộ trình nâng cấp code trong thư mục `kenbo-fullstack` sẽ gồm 4 bước:

1. **Bước 1 — Nâng cấp Database Schema & Seed Data**:
   * Cập nhật `database/kenbo_mysql_init.sql`, `prisma/schema.prisma`, `database/local_store.json` và `src/lib/db.ts` để bổ sung bảng `vouchers`, `voucher_claims`, `referral_logs`, các trường mở rộng của `game_progress` và 3 cột voucher/referral trong `orders`.
2. **Bước 2 — Xây dựng API Voucher, Referral & Game 2.0**:
   * Nâng cấp `/api/v1/game` (hỗ trợ Hộ chiếu, Pet stats, tự động mở khóa Voucher theo sao, khôi phục bằng Continue Code).
   * Tạo mới `/api/v1/vouchers/validate`, `/api/v1/game/referral` và cập nhật `/api/v1/orders`.
3. **Bước 3 — Nâng cấp Giao diện Game Kenbo Hero 2.0, VR Sync & Checkout Voucher**:
   * Cập nhật `src/app/page.tsx`: Tích hợp **4 màu Gấu**, **Thanh chăm Gấu Tamagotchi**, **Đảo chơi thử tại nhà**, **Nút gạt an toàn + Ấn giữ 1s xác nhận + Giọng đọc tiếng Việt**, **Bộ 3 Mini-game Canvas**, **Modal Hộ Chiếu & Xuất ảnh Thẻ Huy Chương QR**, **Chế độ Toàn màn hình TV**, ô Bento thứ 9 trong **Product Bento Modal**, và **Áp mã Voucher 1 chạm vào Giỏ hàng/Checkout**.
4. **Bước 4 — Cập nhật Trang Quản trị (`/admin`)**:
   * Hiển thị thông tin Voucher đã áp dụng và nguồn Referral trên từng đơn hàng, kèm tab theo dõi Tiến trình Game & Hiệu quả phát hành Voucher trong `/admin`.
