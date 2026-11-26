import { GoogleGenAI } from '@google/genai';
import { listProducts, listBlogPosts, ProductRecord } from './db';

export interface ChatAction {
  lbl: string;
  q?: string;
  blog?: string;
  vr?: string;
  act?: 'lead';
  cls?: string;
}

export interface ChatResponsePayload {
  replyHtml: string;
  recommendedProducts: ProductRecord[];
  suggestedActions: ChatAction[];
  showLeadForm: boolean;
  engineUsed: string;
}

function resolveModelFailoverChain(): string[] {
  const configured = (process.env.GEMINI_MODEL || '').trim();
  const primary =
    !configured || /^gemini-(1\.5|2\.0|2\.5)/i.test(configured)
      ? 'gemini-3.5-flash-lite'
      : configured;
  const candidates = [
    primary,
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite',
    'gemini-4-hydrogen',
    'gemma-4-26b-a4b-it'
  ];
  return Array.from(new Set(candidates));
}

export async function processGauCaCaoChat(
  message: string,
  context?: { activeProductId?: string; roomL?: number; roomW?: number; kidH?: number }
): Promise<ChatResponsePayload> {
  const { products } = await listProducts();
  const blogs = await listBlogPosts();
  const byId = (id: string) => products.find((p) => p.id === id);

  // 1. Ưu tiên gọi Google Gemini API (@google/genai Interactions API) với chuỗi Failover tức thì
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (apiKey.length > 10 && !apiKey.includes('DAN_API_KEY')) {
    const modelsToTry = resolveModelFailoverChain();
    const ai = new GoogleGenAI({ apiKey });

    const catalogSummary = products
      .map(
        (p) =>
          `- [${p.id}] ${p.name}: Giá ${p.price.toLocaleString('vi-VN')}đ` +
          (p.oldPrice ? ` (giá gốc ${p.oldPrice.toLocaleString('vi-VN')}đ)` : '') +
          `, Độ tuổi ${p.ageLabel}, Kích thước ${p.dimL}×${p.dimW}×${p.dimH}cm (chiếm ${((p.dimL * p.dimW) / 10000).toFixed(1)}m²), An toàn: ${p.safetyLoad}, Đặc điểm: ${p.featureSummary}`
      )
      .join('\n');

    const blogSummary = blogs
      .map((b) => `- [${b.id}] ${b.title} (${b.targetAge}): ${b.excerpt}`)
      .join('\n');

    const systemInstruction = `Bạn là Trợ lý Gấu Ca Cao 🐻 — chuyên viên tư vấn AI của thương hiệu đồ chơi gỗ vận động & Montessori Kenbo (dochoikenbo.com).
Phong cách trả lời: Ấm áp, thân thiện với ba mẹ, ngắn gọn súc tích, xưng "Gấu Ca Cao" hoặc "mình" và gọi khách là "ba mẹ".

DỮ LIỆU SẢN PHẨM THỰC TẾ TỪ MYSQL:
${catalogSummary}

CẨM NANG BLOG HIỆN CÓ:
${blogSummary}

CHÍNH SÁCH CHÍNH THỨC CỦA KENBO:
- Vận chuyển hàng gỗ cồng kềnh: Đóng gói 3 lớp chống sốc (màng co + xốp nổ bọc góc + carton 5 lớp). Nội thành TP.HCM/Hà Nội giao 24h–48h (miễn phí đơn từ 8 triệu), gửi tỉnh 2–4 ngày tận nhà. Được mở thùng đồng kiểm bề mặt gỗ trước khi thanh toán COD.
- Lắp ráp tại nhà: Lỗ vít âm khoan CNC chuẩn 100%, trong thùng có sẵn lục giác chuyên dụng + ốc đánh số + mã QR xem video lắp từng bước (20–45 phút).
- Bảo hành & Chất liệu: Gỗ tự nhiên mài nhẵn mịn, góc bo tròn an toàn cho bé nhỏ; bảo hành kết cấu khung gỗ 12 tháng, 1 đổi 1 nếu nứt gãy do vận chuyển.
- An toàn không gian: Khuyến nghị chừa vùng đệm an toàn 50 cm quanh khung đồ chơi.

NGỮ CẢNH PHÒNG KHÁCH HÀNG ĐANG MỞ TRONG VR STUDIO:
- Phòng dài ${context?.roomL || 4.5}m × rộng ${context?.roomW || 3.6}m, chiều cao của bé ${context?.kidH || 105}cm, đang xem sản phẩm [${context?.activeProductId || 'xadu-full'}].

QUY TẮC ĐẦU RA JSON:
- replyHtml: Câu trả lời bằng HTML đơn giản (chỉ dùng <strong>, <em>, <br>, •). Không viết thẻ <h1>, <script>, hay markdown.
- productIds: Mảng tối đa 3 mã sản phẩm [id] phù hợp nhất để hiển thị thẻ sản phẩm kèm nút "+ Giỏ" và "🥽 Ướm VR" (để mảng rỗng [] nếu khách chỉ hỏi chính sách/Zalo).
- blogId: 1 mã [id] bài blog liên quan nhất (hoặc chuỗi rỗng "" nếu không cần).
- showLeadForm: Đặt true nếu khách muốn để lại SĐT, cần nhân viên Zalo gọi lại, hỏi báo giá phí ship tỉnh chi tiết hoặc cần gửi video xưởng; ngược lại đặt false.`;

    for (const model of modelsToTry) {
      try {
        const interaction = await ai.interactions.create(
          {
            model,
            input: message,
            system_instruction: systemInstruction,
            store: false,
            response_format: {
              type: 'object',
              properties: {
                replyHtml: { type: 'string' },
                productIds: { type: 'array', items: { type: 'string' } },
                blogId: { type: 'string' },
                showLeadForm: { type: 'boolean' }
              },
              required: ['replyHtml', 'productIds', 'blogId', 'showLeadForm']
            }
          },
          {
            retries: { strategy: 'none' },
            timeout_ms: 10000
          }
        );

        const rawText = interaction.output_text;
        if (rawText) {
          const parsed = JSON.parse(rawText);
          const recs = (Array.isArray(parsed.productIds) ? parsed.productIds : [])
            .map((id: string) => byId(id))
            .filter(Boolean) as ProductRecord[];
          const validBlog = parsed.blogId && blogs.some((b) => b.id === parsed.blogId) ? parsed.blogId : '';

          return {
            replyHtml: String(parsed.replyHtml || ''),
            recommendedProducts: recs.slice(0, 3),
            suggestedActions: [
              ...(validBlog ? [{ lbl: '📖 Đọc bài Blog liên quan', blog: validBlog }] : []),
              ...(!parsed.showLeadForm ? [{ lbl: '📞 Nhờ nhân viên Zalo gọi lại', act: 'lead' as const, cls: 'pri' }] : [])
            ],
            showLeadForm: Boolean(parsed.showLeadForm),
            engineUsed: `Google Gemini (${model}) + MySQL RAG`
          };
        }
      } catch (err: any) {
        console.warn(`[Kenbo Gemini] Model ${model} lỗi (${err?.statusCode || err?.message}), chuyển model dự phòng...`);
      }
    }
  }

  // 2. Fallback: Local RAG Engine khi chưa điền GEMINI_API_KEY hoặc gọi API thất bại
  const q = message.toLowerCase().trim();

  if (
    q.includes('zalo') ||
    q.includes('sđt') ||
    q.includes('gọi lại') ||
    q.includes('nhân viên') ||
    q.includes('số điện thoại') ||
    q.includes('liên hệ')
  ) {
    return {
      replyHtml:
        'Dạ vâng! Để chuyên viên Kenbo gửi video quay thực tế tại xưởng, đo kích thước phòng qua Zalo và báo phí ship ưu đãi nhất cho gia đình, ba mẹ điền nhanh SĐT vào phiếu dưới đây nhé:',
      recommendedProducts: [],
      suggestedActions: [],
      showLeadForm: true,
      engineUsed: 'Kenbo RAG Lead Engine'
    };
  }

  if (
    q.includes('ship') ||
    q.includes('vận chuyển') ||
    q.includes('giao hàng') ||
    q.includes('cồng kềnh') ||
    q.includes('tỉnh')
  ) {
    return {
      replyHtml:
        '🚚 <strong>Chính sách giao hàng đồ gỗ cồng kềnh của Kenbo:</strong><br>' +
        '• <strong>Đóng gói 3 lớp chống sốc:</strong> Màng co chống ẩm + Xốp nổ bọc 4 góc + Thùng carton 5 lớp chịu lực.<br>' +
        '• <strong>Thời gian &amp; Phí ship:</strong> Nội thành TP.HCM / Hà Nội giao nhanh trong 24h–48h (Miễn phí ship cho đơn từ 8 triệu); gửi đi các tỉnh từ 2–4 ngày tận nhà với mức phí hỗ trợ theo kích thước đóng gói.<br>' +
        '• <strong>Đồng kiểm COD:</strong> Ba mẹ được mở thùng kiểm tra bề mặt gỗ nhẵn mịn, đủ ốc vít &amp; lục giác rồi mới thanh toán!',
      recommendedProducts: [],
      suggestedActions: [
        { lbl: '📖 Đọc bài Lắp ráp & Ship tỉnh', blog: 'huong-dan-lap-rap-va-ship-cong-kenh' },
        { lbl: '📞 Nhờ báo phí ship qua Zalo', act: 'lead', cls: 'pri' }
      ],
      showLeadForm: false,
      engineUsed: 'Kenbo RAG Policy Engine'
    };
  }

  if (q.includes('lắp') || q.includes('dụng cụ') || q.includes('ốc vít') || q.includes('lục giác')) {
    return {
      replyHtml:
        '🔧 <strong>Tự lắp ráp tại nhà cực dễ trong 20–45 phút:</strong><br>' +
        '• Toàn bộ lỗ bắt vít âm đều được <strong>khoan CNC chính xác 100%</strong> tại xưởng Kenbo.<br>' +
        '• Trong thùng hàng <strong>tặng kèm sẵn khóa lục giác chuyên dụng</strong>, bộ ốc đánh số thứ tự và mã QR dẫn tới <strong>Video hướng dẫn lắp từng bước</strong>.<br>' +
        '• Các mẫu như <em>Cũi gỗ gấp gọn</em> hay <em>Khung leo Pikler tam giác</em> mẹ ở nhà một mình cũng lắp gọn được trong 20 phút!',
      recommendedProducts: [byId('pikler-tri'), byId('crib-fold')].filter(Boolean) as ProductRecord[],
      suggestedActions: [
        { lbl: '📖 Xem cẩm nang lắp ráp', blog: 'huong-dan-lap-rap-va-ship-cong-kenh' },
        { lbl: '📞 Cần kỹ thuật hỗ trợ qua Zalo', act: 'lead' }
      ],
      showLeadForm: false,
      engineUsed: 'Kenbo RAG Assembly Engine'
    };
  }

  if (
    q.includes('bảo hành') ||
    q.includes('đổi trả') ||
    q.includes('an toàn') ||
    q.includes('gỗ') ||
    q.includes('ngậm') ||
    q.includes('sơn')
  ) {
    return {
      replyHtml:
        '🛡️ <strong>Cam kết Chất liệu &amp; Bảo hành chính hãng Kenbo:</strong><br>' +
        '• <strong>Gỗ tự nhiên chuẩn Scandinavian:</strong> Bề mặt mài nhẵn mịn, bo tròn toàn bộ góc cạnh và mối nối — không mùi sơn độc hại, an toàn tuyệt đối kể cả với bé nhỏ trong giai đoạn hay ngậm/cắn thành cũi.<br>' +
        '• <strong>Bảo hành 12 tháng</strong> cho toàn bộ kết cấu khung gỗ và chốt nối.<br>' +
        '• <strong>1 đổi 1 miễn phí</strong> ngay khi nhận hàng nếu có bất kỳ thanh gỗ nào trầy nứt do quá trình vận chuyển.',
      recommendedProducts: [],
      suggestedActions: [{ lbl: '📞 Kết nối Zalo nhận phiếu BH', act: 'lead', cls: 'pri' }],
      showLeadForm: false,
      engineUsed: 'Kenbo RAG Warranty Engine'
    };
  }

  const isSmall =
    q.includes('nhỏ') || q.includes('chung cư') || q.includes('chật') || q.includes('gấp gọn') || q.includes('2 tuổi');
  const isBaby = q.includes('sơ sinh') || q.includes('nôi') || q.includes('cũi') || q.includes('ngủ') || q.includes('1 tuổi');

  let picks: ProductRecord[] = [];
  if (isBaby) {
    picks = [byId('crib-fold'), byId('bed-join'), byId('crib-2in1')].filter(Boolean) as ProductRecord[];
  } else if (isSmall) {
    picks = [byId('pikler-tri'), byId('pikler-arch'), byId('crib-fold')].filter(Boolean) as ProductRecord[];
  } else {
    const keywordMatches = products.filter(
      (p) => q.includes(p.categoryId) || p.name.toLowerCase().includes(q)
    );
    picks =
      keywordMatches.length > 0
        ? keywordMatches.slice(0, 3)
        : ([byId('xadu-full'), byId('pikler-flex'), byId('bed-house')].filter(Boolean) as ProductRecord[]);
  }

  return {
    replyHtml:
      '🌱 Dựa trên nhu cầu của gia đình (phòng ' +
      (context?.roomL || 4.5) +
      '×' +
      (context?.roomW || 3.6) +
      ' m trong VR Studio), <strong>Gấu Ca Cao 🐻</strong> gợi ý các mẫu đồ chơi gỗ tự nhiên phù hợp nhất dưới đây.<br>' +
      '<em>Ba mẹ có thể bấm <strong>🥽 Ướm VR</strong> ngay trên thẻ sản phẩm để đặt thử mô hình 1:1 vào phòng nhà mình nhé!</em>',
    recommendedProducts: picks,
    suggestedActions: [
      { lbl: '📖 Bố trí góc chơi chung cư <15m²', blog: 'goc-van-dong-chung-cu' },
      { lbl: '📖 So sánh Xà đu vs Pikler', blog: 'xadu-vs-pikler-theo-tuoi' },
      { lbl: '📞 Để lại SĐT Zalo tư vấn riêng', act: 'lead', cls: 'pri' }
    ],
    showLeadForm: false,
    engineUsed: 'Kenbo Local RAG Engine'
  };
}
