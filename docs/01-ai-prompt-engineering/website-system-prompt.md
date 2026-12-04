# System Prompt Xây Dựng & Vận Hành Website (`AGENTS.md` + Kiến Trúc Kỹ Thuật)

Tài liệu này mô tả bộ **System Prompt** và các ràng buộc ngữ cảnh (Context Engineering) dùng để điều phối AI Coding Agent phát triển, nâng cấp SEO/AEO và vận hành hệ thống website **Nano Ceramic Window Films** (`https://nanoceramicfilms.site`).

---

## 1. System Prompt gốc của dự án (`AGENTS.md`)

> File nguồn thực thi: [`AGENTS.md`](../../AGENTS.md)

```markdown
# Quy tắc dự án Nano Ceramic Window Films (AGENTS.md)

1. Kiến trúc Build & Nguyên tắc chỉnh sửa tệp (BẮT BUỘC):
   - TUYỆT ĐỐI KHÔNG sửa trực tiếp các file .html ở thư mục gốc
     (index.html, shop.html, phim-cach-nhiet-o-to.html, ppf.html, tin-tuc.html, bai-viet-*.html, v.v.).
     Toàn bộ các file này được sinh tự động và sẽ bị ghi đè khi chạy `node build.js`.
   - Nơi chỉnh sửa hợp lệ:
     * Giao diện dùng chung: src/partials/header.html, src/partials/footer.html
     * Nội dung từng trang: src/pages/*.html
     * Dữ liệu JSON: src/data/posts.json, src/data/articles.json, src/data/products.json, src/data/car-film-pricing.json
     * CSS / JS: assets/css/*.css, assets/js/*.js
     * Google Apps Script đặt lịch: apps-script/Code.gs
   - Sau mọi thay đổi trong src/: Bắt buộc chạy `node build.js` tại thư mục gốc để cập nhật toàn bộ HTML đầu ra.

2. Ràng buộc toàn vẹn dữ liệu (src/data/*.json):
   - Bài viết (posts.json & articles.json): Mọi phần tử trong mảng "tin-tuc" có url nội bộ
     bắt buộc phải có khóa tương ứng trong articles.json ({ intro, sections }).
   - Sản phẩm (products.json): prices là mảng chuỗi định dạng tiền Việt Nam dùng dấu chấm (["165.750", "195.000"]);
     variations[].price là số nguyên (195000).
   - Bảng giá phim cách nhiệt ô tô (car-film-pricing.json): Trường total của mỗi gói phải bằng
     đúng tổng giá tiền các vị trí kính trong mảng items.

3. Hệ thống Đặt lịch (booking.js & apps-script/Code.gs):
   - Form đặt lịch nằm tại #booking-form trong src/partials/footer.html, xử lý qua assets/js/booking.js.
   - Google Sheet lưu trữ: Spreadsheet ID 1n7VjHfiLMSj039oQ67FSjBwerqj5O6KiP1S4vrdhj-c (Sheet: "Lịch đặt hẹn").
   - Không bao giờ nhúng khóa bí mật (API Key, OAuth Token, Service Account JSON) vào mã nguồn frontend hoặc repo.
   - Khi thay đổi dịch vụ hoặc trường form, bắt buộc đồng bộ với validateBooking(payload) trong apps-script/Code.gs.
```

---

## 2. Kiến trúc Static Site Generator, SEO & AEO (`build.js`)

Khi biên dịch bằng `node build.js` (cũng là `buildCommand` trong `vercel.json`):

- **Trang tĩnh (`src/pages/*.html`)**: Đọc khối cấu hình đầu file (`title`, `description`, `nav`, `bodyClass`, `head`, `scripts`), ghép `header.html` + nội dung trang + `footer.html` và tự động chèn `<link rel="canonical">`.
- **Trang bài viết SEO/AEO (`posts["tin-tuc"]` + `articles.json`)**:
  - Tự động sinh Open Graph (`og:*`), Twitter Card (`twitter:*`), `meta[name="keywords"]`, `meta[name="description"]`.
  - Tự động nhúng **3 khối JSON-LD (`application/ld+json`)**: `Article`, `BreadcrumbList` và `FAQPage` (khi có mảng `faqs`).
  - Hỗ trợ các trường AEO (Answer Engine Optimization): `quickAnswer` (khung `.aeo-summary`), `keyPoints` (danh sách điểm chính cần nhớ), `sections[].bullets`, và `faqs` (thẻ `<details class="faq-item">`).
- **Tự động xuất `sitemap.xml` và `robots.txt`** trỏ về `https://nanoceramicfilms.site/sitemap.xml`.

---

## 3. Kiến trúc Đo lường UTM, GA4 & Chống Trùng Đặt Lịch

1. **Bắt & lưu UTM đa trang (`assets/js/booking.js`)**:
   - Khi người dùng truy cập từ quảng cáo/bài đăng có `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, hàm `captureUtmParams()` lưu thông tin vào `sessionStorage` (`nc_utm_data`).
   - Khi khách gửi form ở bất kỳ trang nào, `booking.js` tự gắn `[Nguồn: utm_source / utm_medium / utm_campaign / utm_content]` vào `payload.note`.
2. **Đẩy sự kiện chuyển đổi GA4 (`G-TTN1SJ51SQ`)**:
   - Sau khi Apps Script xác nhận `{ ok: true }` và `!result.duplicate`, `booking.js` bắn sự kiện:
     ```javascript
     window.gtag('event', 'generate_lead', {
       service_name: payload.service || '',
       package_name: payload.package || '',
       vehicle_name: payload.vehicle || '',
       utm_source: utm ? utm.utm_source : '(direct)',
       utm_medium: utm ? utm.utm_medium : '(none)',
       utm_campaign: utm ? utm.utm_campaign : '(not set)'
     });
     ```
3. **Chống ghi trùng dữ liệu (`apps-script/Code.gs`)**:
   - Client sinh UUID v4 `requestId`; server dùng `LockService.getScriptLock()` (`waitLock(10000)`) và `createTextFinder(booking.requestId)` trên cột `Mã yêu cầu` trước khi `appendRow(...)`.
