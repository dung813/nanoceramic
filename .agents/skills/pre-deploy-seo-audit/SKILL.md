---
name: pre-deploy-seo-audit
description: >-
  Kiểm tra chất lượng toàn diện (QA), rà soát tính toàn vẹn dữ liệu JSON, kiểm tra ảnh/link nội bộ bị thiếu, kiểm tra thẻ SEO và tự động cập nhật sitemap.xml trước khi đưa website lên môi trường thực tế (production). Sử dụng skill này trước khi deploy hoặc khi người dùng yêu cầu kiểm tra lỗi toàn trang.
---

# Pre-Deploy QA & SEO Audit (`pre-deploy-seo-audit`)

Quy trình kiểm tra tự động để đảm bảo website Nano Ceramic Window Films không có lỗi dữ liệu, thiếu ảnh, gãy link nội bộ hoặc thiếu sitemap trước khi đưa lên thực tế.

## 1. Các bước thực hiện kiểm tra

1. **Biên dịch lại toàn bộ trang tĩnh**:
   ```powershell
   node build.js
   ```
2. **Chạy script kiểm tra tự động & sinh `sitemap.xml`**:
   Chạy [audit.js](./scripts/audit.js) bằng lệnh:
   ```powershell
   node .agents/skills/pre-deploy-seo-audit/scripts/audit.js
   ```
   Nếu muốn tự động cập nhật luôn file `sitemap.xml` ở thư mục gốc, chạy:
   ```powershell
   node .agents/skills/pre-deploy-seo-audit/scripts/audit.js --write-sitemap
   ```

## 2. Những hạng mục được `audit.js` kiểm tra

1. **Đồng bộ Bài viết (`posts.json` ↔ `articles.json`)**:
   - Đảm bảo mọi bài viết trong `posts["tin-tuc"]` đều có nội dung trong `articles.json` và không có bài nào trống `intro` hoặc `sections`.
2. **Toàn vẹn Bảng giá Ô tô (`car-film-pricing.json`)**:
   - Tự động cộng tổng giá của từng vị trí kính trong mỗi gói (`STANDARD`, `TITAN X`, `NANO PREMIUM`) và đối chiếu với trường `total` của gói đó để phát hiện lệch giá.
3. **Định dạng Giá Sản phẩm (`products.json`)**:
   - Kiểm tra định dạng chuỗi giá trong `prices` và số nguyên trong `variations`.
4. **Kiểm tra File Ảnh & Link nội bộ**:
   - Quét toàn bộ các file `.html` đã sinh ở thư mục gốc để đảm bảo mọi đường dẫn `src="assets/..."` và `href="*.html"` đều tồn tại trên ổ đĩa.
5. **Kiểm tra SEO cơ bản**:
   - Kiểm tra mỗi file `.html` đều có `<title>`, `<meta name="description">` và đúng 1 thẻ `<h1>`.
