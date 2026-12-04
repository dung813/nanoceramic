# 02. Bộ AI Skills Dùng Trong BTL — Nano Ceramic Window Films (Nhóm 5)

Thư mục [`.agents/skills/`](../../.agents/skills) lưu trữ **4 AI Skills chuyên biệt** được xây dựng cho dự án **Nano Ceramic Window Films** nhằm chuẩn hóa quy trình thao tác của AI Agent khi phát triển website, cập nhật bảng giá, xuất bản bài viết SEO/AEO và kiểm thử chất lượng trước khi deploy.

---

## 1. Bảng tổng hợp 4 AI Skills trong dự án

| STT | Tên Skill | Mục đích & Trigger | Tệp nguồn / Công cụ liên quan | Cổng kiểm soát chất lượng (Quality Gates) |
|---|---|---|---|---|
| 1 | [`booking-pipeline-sync`](../../.agents/skills/booking-pipeline-sync/SKILL.md) | Quản lý, đồng bộ và kiểm thử luồng Đặt lịch hẹn 3 tầng: giao diện web → Apps Script → Google Sheet `Lịch đặt hẹn`. | `src/partials/footer.html`, `assets/js/booking.js`, `apps-script/Code.gs`, kết hợp skill `gsheets` | Kiểm tra khớp 3 điểm (`data-booking-trigger` ↔ `#booking-service` ↔ `validateBooking()`), giữ `data-endpoint`, chạy `node build.js`. |
| 2 | [`catalog-pricing-manager`](../../.agents/skills/catalog-pricing-manager/SKILL.md) | Thêm/sửa mã phim (`products.json`) và cập nhật bảng giá dán phim ô tô theo dòng xe (`car-film-pricing.json`). | `src/data/products.json`, `src/data/car-film-pricing.json`, `shop.html`, `phim-cach-nhiet-o-to.html` | Giá `prices` dùng dấu `.` (`["165.750", "195.000"]`); `variations[].price` là số nguyên; `total` của gói phải bằng đúng tổng `items`. |
| 3 | [`content-seo-publisher`](../../.agents/skills/content-seo-publisher/SKILL.md) | Viết mới, chỉnh sửa hoặc đăng bài Tin tức, Tin tức cho ô tô & Dự án công trình chuẩn SEO/AEO. | `src/data/posts.json`, `src/data/articles.json`, `assets/images/*.webp` | Mọi bài nội bộ trong `posts["tin-tuc"]` bắt buộc có key khớp trong `articles.json`; chạy `node build.js` sinh trang & cập nhật `sitemap.xml`. |
| 4 | [`pre-deploy-seo-audit`](../../.agents/skills/pre-deploy-seo-audit/SKILL.md) | Kiểm tra QA toàn trang trước khi đưa lên production: JSON integrity, ảnh, link nội bộ, thẻ SEO. | [`.agents/skills/pre-deploy-seo-audit/scripts/audit.js`](../../.agents/skills/pre-deploy-seo-audit/scripts/audit.js) | Đối chiếu `posts.json` ↔ `articles.json`, cộng kiểm tổng giá từng gói, quét 100% file `.html` kiểm tra ảnh/link, `<title>`, `<meta name="description">`. |

---

## 2. Cơ chế phối hợp giữa `AGENTS.md` và Bộ AI Skills

1. **Tầng Quy tắc bắt buộc ([`AGENTS.md`](../../AGENTS.md))**: Định nghĩa giới hạn bất biến (không sửa file `.html` ở gốc, không lưu API Key/bí mật vào frontend, luôn chạy `node build.js`).
2. **Tầng Quy trình chuyên môn (`.agents/skills/*/SKILL.md`)**: Khi nhận yêu cầu thuộc một nghiệp vụ cụ thể (ví dụ: *"thêm bài viết mới"*, *"cập nhật giá gói VF3"*, *"thêm dịch vụ đặt lịch mới"*, *"kiểm tra lỗi toàn trang"*), AI Agent tự động đọc `SKILL.md` tương ứng trước khi sửa mã nguồn.
3. **Tầng Kiểm thử tự động (`audit.js` & `build.js`)**:
   - `node build.js` biên dịch toàn bộ trang tĩnh, chèn JSON-LD (`Article`, `BreadcrumbList`, `FAQPage`), cập nhật `sitemap.xml` và `robots.txt` cho domain `https://nanoceramicfilms.site`.
   - `node .agents/skills/pre-deploy-seo-audit/scripts/audit.js` kiểm tra sai lệch giá, thiếu ảnh/link hỏng hoặc thiếu thẻ SEO và trả về mã thoát khác `0` nếu phát hiện lỗi.

---

## 3. Hướng dẫn kích hoạt & kiểm tra nhanh

```powershell
# 1. Biên dịch lại toàn bộ website tĩnh từ src/
node build.js

# 2. Chạy script kiểm tra chất lượng toàn trang (Pre-Deploy QA)
node .agents/skills/pre-deploy-seo-audit/scripts/audit.js
```

> Ngoài 4 skill nội bộ của repo, quá trình tổng hợp và đối chiếu số liệu đặt lịch trên Google Sheet `Lịch đặt hẹn` (`1n7VjHfiLMSj039oQ67FSjBwerqj5O6KiP1S4vrdhj-c`) còn kết hợp plugin CLI **`gsheets`** và **Browser Subagent** để trích xuất dữ liệu từ Looker Studio.
