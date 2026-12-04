# 03. Báo Cáo Dữ Liệu Hệ Sinh Thái — Nano Ceramic Window Films (Nhóm 5)

Tài liệu tổng hợp toàn bộ số liệu đo lường đa kênh (**Website GA4, Đặt lịch/Chuyển đổi, Facebook Fanpage, TikTok**) của nhóm **Nano Ceramic Window Films** (`https://nanoceramicfilms.site`), đối chiếu giữa **Looker Studio** và nguồn **Google Sheets / TikTok Studio**.

- **Link Looker Studio chính thức:** https://datastudio.google.com/u/0/reporting/60645d57-1436-44cd-8e1a-4e9b199865b8/page/FdlEG
- **Link Google Sheet đặt lịch (nguồn đơn hàng):** `1n7VjHfiLMSj039oQ67FSjBwerqj5O6KiP1S4vrdhj-c` *(dữ liệu trong repo đã ẩn danh toàn bộ thông tin cá nhân khách hàng)*
- **Thời điểm trích xuất báo cáo:** `04/12/2026`

---

## 1. Bảng tổng hợp KPI toàn hệ sinh thái

| Kênh | Giai đoạn số liệu | Chỉ số nổi bật | Kết quả ghi nhận | Báo cáo chi tiết |
|---|---|---|---|---|
| **Website (GA4)** | `06/11/2026 – 03/12/2026` | Lượt xem / Phiên / Người dùng mới | **368** lượt xem · **137** phiên · **84** người dùng mới · TB **00:05:22**/phiên · **1.036** sự kiện · **37,96%** tương tác | [website-ga4-booking-report.md](./website-ga4-booking-report.md) |
| **Chuyển đổi & Đặt lịch** | `28/10/2026 – 02/12/2026` | Lead / Chốt đơn / Doanh thu | **98** yêu cầu trên Sheet (**97** trên phễu Looker) · **13** đơn chốt (**13,27%**) · **46.300.000 VNĐ** · AOV **3.561.538 VNĐ** | [website-ga4-booking-report.md](./website-ga4-booking-report.md) |
| **Facebook Fanpage** | `23/10/2026 – 01/12/2026` | Lượt xem / Truy cập / Click link | **1.693** lượt xem · **686** truy cập · **620** tương tác · **565** theo dõi · **520** người xem · **345** click liên kết | [facebook-fanpage-report.md](./facebook-fanpage-report.md) |
| **TikTok** | `21/10/2026 – 30/11/2026` | Video Views / Hồ sơ / Tương tác | **4.410** lượt xem video (4,4K) · **60** xem hồ sơ · **114** thích · **3** bình luận · **3** chia sẻ | [tiktok-report.md](./tiktok-report.md) |

---

## 2. Danh sách tệp dữ liệu sạch trong repo (`data/`)

| Tệp dữ liệu | Mô tả |
|---|---|
| [`data/booking-summary-anonymized.json`](./data/booking-summary-anonymized.json) | Tổng hợp ẩn danh số lượng đặt lịch theo dịch vụ, gói dán, nguồn UTM và ngày nhận đơn. |
| [`data/facebook-daily-metrics.csv`](./data/facebook-daily-metrics.csv) | Số liệu theo ngày của Facebook Fanpage giai đoạn `23/10/2026 – 01/12/2026` (40 ngày). |
| [`data/ke-hoach-noi-dung-facebook.csv`](./data/ke-hoach-noi-dung-facebook.csv) | Kế hoạch sản xuất & đăng bài Fanpage gồm 60 bài (`06/11/2026 – 05/12/2026`). |
| [`data/tiktok-daily-metrics.csv`](./data/tiktok-daily-metrics.csv) | Số liệu theo ngày của kênh TikTok giai đoạn `21/10/2026 – 30/11/2026` (41 ngày). |

---

## 3. Ghi chú kiểm toán dữ liệu trên Dashboard Looker Studio

Trong quá trình trích xuất nguyên trạng từ báo cáo Looker Studio (`60645d57-1436-44cd-8e1a-4e9b199865b8`), hệ thống ghi nhận 4 điểm cấu hình cần lưu ý (đã được hiệu chỉnh/làm rõ trong các báo cáo Markdown tại đây):

1. **Trang 2 (`Số liệu Tiktok`) đang trỏ nhầm nguồn dữ liệu trùng Trang 3 (`Số liệu Fanpage`)**: Trên Looker Studio, Trang 2 kết nối `data social - Lượt truy cập (1)` nhưng có số liệu 40 ngày (`23/10 – 01/12/2026`) trùng khớp 100% với `data traffic - Lượt truy cập (1)` của Fanpage Facebook (`1.693` lượt xem, `686` truy cập, `620` tương tác, `565` theo dõi, `520` người xem, `345` click). Do đó, file [tiktok-report.md](./tiktok-report.md) và [`data/tiktok-daily-metrics.csv`](./data/tiktok-daily-metrics.csv) bổ sung đầy đủ **số liệu TikTok gốc chuẩn** từ tab `tiktok` & `Trang tính3` trong Google Sheet (`4.410` lượt xem video, `60` xem hồ sơ, `114` thích).
2. **Biểu đồ `Tỷ lệ thoát theo từng trang` (Trang 1)** hiện kéo chiều dữ liệu `eventName` (`first_visit`, `session_start`, `page_view`...) thay vì `unifiedPagePathScreen`.
3. **Biểu đồ `Phiên theo nguồn qua ngày` và `Số người dùng mới theo nguồn` (Trang 1)** hiện đang kéo chỉ số `screenPageViews` thay vì `sessions` và `newUsers`.
4. **`Số lượt vào trang đặt lịch`** chưa gắn bộ lọc URL/sự kiện `generate_lead`, và **`Tổng người đặt lịch` (`97`)** đang là hộp văn bản tĩnh trên canvas (chưa nối trực tiếp `Record Count` từ Sheet `Lịch đặt hẹn`).
