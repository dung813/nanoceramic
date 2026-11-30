---
name: content-seo-publisher
description: >-
  Viết mới, chỉnh sửa hoặc đăng bài viết Tin tức, Tin tức cho ô tô và Dự án công trình chuẩn SEO cho website Nano Ceramic Window Films. Sử dụng skill này khi người dùng yêu cầu viết bài blog, thêm bài viết mới, thêm dự án thi công, hoặc cập nhật nội dung trong posts.json và articles.json.
---

# Content & SEO Publisher (`content-seo-publisher`)

Quy trình chuẩn để thêm hoặc cập nhật bài viết tin tức và dự án trên website Nano Ceramic Window Films mà không làm lỗi quá trình build.

## 1. Cấu trúc dữ liệu bài viết

Hệ thống bài viết được quản lý bởi 2 file JSON trong `src/data/`:

1. **`src/data/posts.json`**: Chứa danh sách thẻ bài viết hiển thị ở các trang danh mục:
   - `"tin-tuc"`: Danh sách bài viết hiển thị tại `tin-tuc.html` và được `build.js` dùng để **sinh ra các file HTML bài viết chi tiết** ở thư mục gốc.
   - `"tin-tuc-cho-o-to"`: Danh sách bài viết hiển thị tại `tin-tuc-cho-o-to.html`.
   - `"du-an-cong-trinh"`: Danh sách dự án hiển thị tại `du-an-cong-trinh.html`.
2. **`src/data/articles.json`**: Chứa nội dung chi tiết của từng bài viết. Khóa (key) là tên file `.html` (ví dụ: `"bai-viet-ten-bai-viet.html"`).

> **Lưu ý quan trọng:** Trong `build.js`, vòng lặp sinh trang chi tiết duyệt qua `posts['tin-tuc']`. Nếu một bài trong `posts['tin-tuc']` không có key tương ứng trong `src/data/articles.json`, lệnh `node build.js` sẽ ném lỗi `Missing article content for <file>`.

## 2. Quy trình thêm bài viết mới

### Bước 1: Chuẩn bị Slug và Hình ảnh
- Đặt tên file theo chuẩn: `bai-viet-<slug-khong-dau>.html` (ví dụ: `bai-viet-dan-phim-cach-nhiet-vinfast-vf3.html`).
- Nếu bài viết có ảnh đại diện:
  - Lưu ảnh định dạng `.webp` vào `assets/images/`.
  - Đường dẫn trong JSON luôn dùng đường dẫn tương đối: `"assets/images/<ten-file>.webp"`.
  - Nếu chưa có ảnh, đặt `"img": null`.

### Bước 2: Thêm nội dung chi tiết vào `src/data/articles.json`
Thêm một thuộc tính mới với key trùng khớp hoàn toàn với `url` của bài viết:

```json
"bai-viet-<slug>.html": {
  "intro": "Đoạn mở đầu tóm tắt 2-3 câu (cũng được dùng làm meta description của trang bài viết, nên dài khoảng 140-160 ký tự và chứa từ khóa chính).",
  "sections": [
    {
      "heading": "Tiêu đề phần 1 (thẻ H2)",
      "paragraphs": [
        "Đoạn văn thứ nhất trình bày rõ ràng, chính xác về kỹ thuật phim cách nhiệt / PPF.",
        "Đoạn văn thứ hai tư vấn thực tế theo điều kiện sử dụng tại Việt Nam."
      ]
    },
    {
      "heading": "Tiêu đề phần 2 (thẻ H2)",
      "paragraphs": [
        "Nội dung chi tiết phần 2...",
        "Lưu ý bảo hành, thi công và kiểm tra thông số VLT, cản nhiệt, UV."
      ]
    }
  ]
}
```

### Bước 3: Thêm thẻ bài viết vào `src/data/posts.json`
Chèn object bài viết mới lên đầu mảng `"tin-tuc"` (và `"tin-tuc-cho-o-to"` nếu là bài viết về ô tô):

```json
{
  "url": "bai-viet-<slug>.html",
  "title": "Tiêu đề bài viết chuẩn SEO",
  "img": "assets/images/<ten-anh>.webp",
  "excerpt": "Đoạn trích dẫn ngắn khoảng 20-30 từ kết thúc bằng[...]",
  "day": "18",
  "month": "Th11",
  "date": "18 Tháng 11, 2026"
}
```
*(Lưu ý: Nếu có `img`, `build.js` sẽ hiển thị huy hiệu `day` + `month`; nếu `img` là `null`, `build.js` sẽ hiển thị chuỗi `date`.)*

### Bước 4: Biên dịch và Kiểm tra
1. Chạy lệnh:
   ```powershell
   node build.js
   ```
2. Xác nhận dòng `✓ bai-viet-<slug>.html` xuất hiện trong kết quả đầu ra và file HTML tương ứng đã được tạo ở thư mục gốc.
