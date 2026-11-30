# Quy tắc dự án Nano Ceramic Window Films (`AGENTS.md`)

Tài liệu này định nghĩa các quy tắc bắt buộc khi làm việc với mã nguồn dự án **Nano Ceramic Window Films** (`nanoceramicfilms.com.vn`).

## 1. Kiến trúc Build & Nguyên tắc chỉnh sửa tệp (BẮT BUỘC)

- **TUYỆT ĐỐI KHÔNG sửa trực tiếp các file `.html` ở thư mục gốc** (`index.html`, `shop.html`, `phim-cach-nhiet-o-to.html`, `ppf.html`, `tin-tuc.html`, `bai-viet-*.html`, v.v.). Toàn bộ các file này được sinh tự động và sẽ bị ghi đè khi chạy `node build.js`.
- **Nơi chỉnh sửa hợp lệ:**
  - Giao diện dùng chung: `src/partials/header.html`, `src/partials/footer.html`
  - Nội dung từng trang: `src/pages/*.html` (giữ nguyên khối cấu hình `<!-- title, description, nav, bodyClass, head, scripts -->` ở đầu file)
  - Dữ liệu JSON: `src/data/posts.json`, `src/data/articles.json`, `src/data/products.json`, `src/data/car-film-pricing.json`
  - CSS / JS: `assets/css/*.css`, `assets/js/*.js`
  - Google Apps Script đặt lịch: `apps-script/Code.gs`
- **Sau mọi thay đổi trong `src/`**: Bắt buộc chạy lệnh `node build.js` tại thư mục gốc của dự án để cập nhật lại toàn bộ các file `.html` đầu ra và kiểm tra không có lỗi biên dịch.

## 2. Ràng buộc toàn vẹn dữ liệu (`src/data/*.json`)

1. **Bài viết (`posts.json` & `articles.json`)**:
   - Mọi phần tử trong mảng `"tin-tuc"` của `src/data/posts.json` có `url` là file nội bộ (ví dụ: `"bai-viet-ten-bai.html"`) **bắt buộc** phải có khóa tương ứng trong `src/data/articles.json` với cấu trúc `{ "intro": "...", "sections": [{ "heading": "...", "paragraphs": ["..."] }] }`. Nếu thiếu, `node build.js` sẽ báo lỗi và dừng lại.
2. **Sản phẩm (`products.json`)**:
   - Trường `prices` là mảng chuỗi định dạng tiền Việt Nam dùng dấu chấm phân cách hàng nghìn (ví dụ: `["165.750", "195.000"]`) để `build.js` tính `data-price` bằng `parseInt(p.prices[0].replace(/\./g, ''), 10)`.
   - Trường `variations[].price` là số nguyên (ví dụ: `195000`).
3. **Bảng giá phim cách nhiệt ô tô (`car-film-pricing.json`)**:
   - Giá trị `total` của mỗi gói (`STANDARD`, `TITAN X`, `NANO PREMIUM`...) phải bằng đúng tổng giá tiền của các vị trí kính trong mảng `items` của gói đó.

## 3. Hệ thống Đặt lịch (`booking.js` & `apps-script/Code.gs`)

- Form đặt lịch nằm tại `#booking-form` trong `src/partials/footer.html` và xử lý gửi dữ liệu qua `assets/js/booking.js`.
- Google Sheet lưu trữ: Spreadsheet ID `1n7VjHfiLMSj039oQ67FSjBwerqj5O6KiP1S4vrdhj-c` (Sheet: `Lịch đặt hẹn`).
- Không bao giờ nhúng khóa bí mật (API Key, OAuth Token, Service Account JSON) vào mã nguồn frontend hoặc repo.
- Khi thêm dịch vụ mới hoặc thay đổi các trường form trong `src/partials/footer.html`, bắt buộc đồng bộ với hàm `validateBooking(payload)` trong `apps-script/Code.gs`.
