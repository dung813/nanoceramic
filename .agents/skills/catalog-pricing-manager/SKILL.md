---
name: catalog-pricing-manager
description: >-
  Quản lý danh mục sản phẩm phim cách nhiệt (products.json), bảng giá phim cách nhiệt ô tô theo dòng xe (car-film-pricing.json) và đồng bộ bảng giá với Google Sheets. Sử dụng skill này khi người dùng yêu cầu thêm/sửa mã phim, cập nhật giá theo m², chỉnh giá gói dán theo dòng xe (VF3, 4 chỗ, 7 chỗ, 29+ chỗ), hoặc đồng bộ giá từ Google Sheets.
---

# Catalog & Pricing Manager (`catalog-pricing-manager`)

Quy trình chuẩn để cập nhật danh mục mã phim và bảng giá dịch vụ mà không làm hỏng bộ lọc giá trên trang Shop hoặc sai lệch tổng tiền gói dán ô tô.

## 1. Quản lý Sản phẩm tính theo diện tích (`src/data/products.json`)

Mỗi sản phẩm trong `src/data/products.json` được render vào `shop.html` qua hàm `renderProducts()` trong `build.js`.

### Quy tắc định dạng bắt buộc:
- **`cat`**: Chuỗi in hoa tên dòng phim (ví dụ: `"CARBON SERIES"`, `"NANO CERAMIC SERIES"`, `"TITAN X SERIES"`, `"DESIGN FILM"`, `"SAFETY FILM"`). `build.js` sẽ tự chuyển thành chữ thường nối gạch ngang (`carbon-series`) cho bộ lọc `data-cat`.
- **`prices`**: Mảng gồm 1 hoặc 2 chuỗi giá (tương ứng giá thấp nhất – giá cao nhất trên 1 m²), **bắt buộc dùng dấu chấm `.` phân cách hàng nghìn** và không kèm ký hiệu tiền tệ:
  - Đúng: `["165.750", "195.000"]`
  - Sai: `[165750, 195000]` hoặc `["165,750đ"]`
  - Lý do: `build.js` dùng `parseInt(p.prices[0].replace(/\./g, ''), 10)` để gán thuộc tính `data-price` phục vụ sắp xếp sản phẩm.
- **`variations`**: Mảng các mức giá theo diện tích, trong đó `price` là **số nguyên** (ví dụ: `195000`, `175500`, `165750`).
- **`options`**: Mảng các nhãn diện tích khớp với `variations` (thường gồm `["<10m²", "10-30m²", "30-100m²", ">100m²"]`).

## 2. Quản lý Bảng giá Phim cách nhiệt Ô tô (`src/data/car-film-pricing.json`)

File này điều khiển toàn bộ bảng giá và nút đặt lịch nhanh trên trang `phim-cach-nhiet-o-to.html`.

### Cấu trúc và Quy tắc tính tổng:
1. **`vehicles`**: Danh sách các nhóm xe (ví dụ: `"VF3"`, `"04 CHỖ"`, `"07 CHỖ"`).
2. **`packages`**: Các gói trong từng nhóm xe (`"STANDARD"`, `"TITAN X"`, `"NANO PREMIUM"`).
   - Mỗi dòng trong `items` có 3 phần tử: `[Vị trí kính, Mã phim gợi ý, Giá vị trí]`, ví dụ: `["Kính lái", "N70 | N50", "2.000.000đ"]`.
   - **Quy tắc bắt buộc:** Trường `"total"` của gói phải bằng **chính xác tổng số tiền** của tất cả các dòng trong `"items"`.
   - Ví dụ xe 04 CHỖ gói STANDARD: Kính lái (`2.000.000đ`) + Sườn trước (`600.000đ`) + Sườn sau (`600.000đ`) + Kính hậu (`600.000đ`) = `"3.800.000đ"`.
   - Khi render, `build.js` tự động gắn `data-booking-service="Phim cách nhiệt ô tô"`, `data-booking-package="<pkg.name>"` và `data-booking-vehicle="<vehicle.name>"` vào nút **Đặt lịch dán**.
3. **`largeVehicles`**: Bảng giá cho xe 29+ chỗ, mỗi hàng là mảng 4 phần tử: `[Mã phim, Gói dán, Giá theo m², Vị trí dán phù hợp]`.

## 3. Quy trình thực hiện khi cập nhật giá

1. Chỉnh sửa `src/data/products.json` và/hoặc `src/data/car-film-pricing.json`.
2. Chạy script kiểm tra tính toàn vẹn dữ liệu và tổng tiền gói:
   ```powershell
   node .agents/skills/pre-deploy-seo-audit/scripts/audit.js
   ```
3. Chạy lệnh build để cập nhật `shop.html` và `phim-cach-nhiet-o-to.html`:
   ```powershell
   node build.js
   ```
