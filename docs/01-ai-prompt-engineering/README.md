# 01. AI Prompt Engineering — Nano Ceramic Window Films (Nhóm 5)

Thư mục này tổng hợp toàn bộ kiến trúc **Prompt Engineering** (System Prompt, Context Engineering, Structured Output & Guardrails) được nhóm sử dụng để xây dựng website, vận hành AI Agent tự động hóa (n8n + MCP) và sản xuất nội dung đa kênh chuẩn SEO/AEO.

## Mục lục tài liệu

| STT | Tài liệu | Vai trò trong dự án |
|---|---|---|
| 1 | [website-system-prompt.md](./website-system-prompt.md) | System Prompt & ràng buộc kỹ thuật xây dựng, biên dịch (`build.js`), theo dõi chuyển đổi GA4/UTM và đồng bộ đặt lịch Google Sheets. |
| 2 | [ai-agents-n8n-prompt.md](./ai-agents-n8n-prompt.md) | System Prompt thiết kế & kiểm thử AI Agent / workflow trên n8n qua `n8n-MCP`, kèm cấu hình MCP mẫu (đã che khóa bảo mật) và luồng tự động đăng bài Facebook. |
| 3 | [content-marketing-prompts.md](./content-marketing-prompts.md) | Bộ Prompt chuẩn hóa xuất bản bài Blog SEO/AEO (`articles.json` + `posts.json`), kế hoạch nội dung Facebook 4 trụ cột và kịch bản TikTok gắn UTM. |
| 4 | [AGENTS.md (gốc repo)](../../AGENTS.md) | File quy tắc gốc luôn được AI Coding Agent nạp tự động ở mọi phiên làm việc với mã nguồn. |

## Nguyên tắc thiết kế Prompt trong dự án

1. **Tách biệt Source & Build Output:** Prompt bắt buộc AI chỉ sửa trong `src/` hoặc `assets/`, tuyệt đối không sửa trực tiếp file `.html` ở thư mục gốc để tránh mất đồng bộ khi chạy `node build.js`.
2. **Ràng buộc Schema & Toàn vẹn dữ liệu (Data Integrity):** Mọi nội dung sinh ra đều ép định dạng JSON chuẩn (`posts.json` ↔ `articles.json`, `products.json`, `car-film-pricing.json`) và được hậu kiểm bằng script `audit.js`.
3. **Không suy diễn thông số kỹ thuật (Anti-Hallucination):** Khi viết nội dung về mã phim (`N15`, `N22`, `N35`, `N70`, `Black Sputter`, `Titan X`, `Carbon Series`), AI chỉ được sử dụng thông số VLT, IRR, UVR, TSER đã có trong tài liệu xác thực của doanh nghiệp.
4. **Kiểm định đa tầng cho AI Agent (Multi-Level Validation):** Với workflow n8n, prompt ép quy trình `validate_node (minimal)` → `validate_node (full)` → `validate_workflow` → `n8n_test_workflow`, không tin mặc định của node.
5. **Bảo mật & Chống ghi trùng:** Cấm nhúng API Key/OAuth token vào mã nguồn frontend; ép cơ chế UUID `requestId` + `LockService` khi ghi Google Sheets.
