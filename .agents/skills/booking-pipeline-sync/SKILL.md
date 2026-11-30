---
name: booking-pipeline-sync
description: >-
  Quản lý, đồng bộ và kiểm thử luồng Đặt lịch hẹn từ giao diện web (footer.html, booking.js) tới Google Apps Script (apps-script/Code.gs) và Google Sheet "Lịch đặt hẹn". Sử dụng skill này khi thêm dịch vụ đặt lịch mới, thêm chi nhánh, sửa các trường trong form đặt lịch, hoặc xử lý dữ liệu khách hàng trên Google Sheets.
---

# Booking Pipeline & Google Sheet Sync (`booking-pipeline-sync`)

Hệ thống đặt lịch của dự án đi qua 3 tầng: **HTML Form (`src/partials/footer.html`)** -> **Client JS (`assets/js/booking.js`)** -> **Google Apps Script (`apps-script/Code.gs`)** -> **Google Sheet (`Lịch đặt hẹn`)**.

## 1. Thông tin kết nối Google Sheet hiện tại

- **Spreadsheet ID**: `1n7VjHfiLMSj039oQ67FSjBwerqj5O6KiP1S4vrdhj-c`
- **Tên Sheet**: `Lịch đặt hẹn`
- **Các cột (`HEADERS` trong `apps-script/Code.gs`)**:
  1. `Thời gian nhận`
  2. `Mã yêu cầu` (UUID v4 chống trùng lặp)
  3. `Họ và tên`
  4. `Số điện thoại`
  5. `Dịch vụ`
  6. `Gói dịch vụ`
  7. `Dòng xe / mẫu xe`
  8. `Loại xe`
  9. `Địa điểm thi công`
  10. `Ngày mong muốn` (`yyyy-MM-dd`)
  11. `Khung giờ mong muốn`
  12. `Ghi chú`
  13. `Trạng thái` (mặc định khi mới tạo là `'Mới'`)

> Khi người dùng yêu cầu xem danh sách khách đặt lịch, thống kê đơn hoặc đổi trạng thái đơn trên Google Sheet, hãy kết hợp với skill `gsheets` (đã cài đặt) trên Spreadsheet ID `1n7VjHfiLMSj039oQ67FSjBwerqj5O6KiP1S4vrdhj-c`.

## 2. Danh sách kiểm tra 3 điểm khi sửa Form hoặc Dịch vụ

Mỗi khi thay đổi dịch vụ, chi nhánh hoặc trường dữ liệu đặt lịch, bắt buộc kiểm tra đồng bộ cả 3 nơi:

### Điểm 1: Nút kích hoạt đặt lịch (`data-booking-trigger`)
Trong `src/pages/*.html` và `build.js`, các nút mở modal đặt lịch sử dụng:
- `data-booking-trigger`
- `data-booking-service="..."` (phải khớp hoàn toàn với `value` của `<option>` trong `#booking-service`)
- `data-booking-package="..."`
- `data-booking-vehicle="..."`

### Điểm 2: Form `#booking-form` trong `src/partials/footer.html`
- Kiểm tra thẻ `<select name="service" id="booking-service">` có chứa `<option value="...">` tương ứng.
- Kiểm tra thuộc tính `data-endpoint` trên `#booking-form` trỏ đúng URL Web App `/exec` của Google Apps Script.

### Điểm 3: Hàm `validateBooking(payload)` trong `apps-script/Code.gs`
- Lưu ý dòng kiểm tra danh sách dịch vụ hợp lệ trong `apps-script/Code.gs`:
  ```javascript
  if (booking.service !== 'Phim cách nhiệt ô tô' && booking.service !== 'PPF') {
    throw new Error('Dịch vụ đã chọn không hợp lệ.');
  }
  ```
  Nếu thêm dịch vụ mới (ví dụ: `'Phim cách nhiệt nhà kính'`), phải cập nhật điều kiện này trong `apps-script/Code.gs` và nhắc người dùng tạo **Bản triển khai mới (New deployment)** trên Google Apps Script.

## 3. Kiểm thử Endpoint Đặt lịch

Sau khi cập nhật `src/partials/footer.html` hoặc `assets/js/booking.js`, luôn chạy `node build.js` để cập nhật form đặt lịch trên toàn bộ các trang HTML.
