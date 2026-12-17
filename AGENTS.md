# Quy ước sửa PawCare

1. Giữ nguyên đề, `sample-agent.diff` và 9 đơn gốc. Không đọc, in, thêm hoặc gửi tệp `.env`. Truyền cấu hình qua biến môi trường, tham khảo `.env.example`. Trước khi commit kiểm tra `git diff --cached --name-only`, loại build, .gradle, dist và node_modules.
2. Dùng tên tiếng Anh cho mã và lược đồ. Viết thông báo cho lễ tân bằng tiếng Việt. Controller chỉ nhận/trả HTTP, dịch vụ giữ giao dịch và áp dụng quy tắc, repository truy cập MySQL. Không tin số tiền, trạng thái hay ngày hệ thống từ React.
3. Lấy ngày nghiệp vụ từ `pawcare.today` (mặc định 2026-12-20), dùng LocalDate. Tính bằng đồng nguyên, làm tròn một lần trên giá gốc. Kiểm tra lại 0, 1, 2, 3 ngày và trần 100.000 đồng khi sửa tính phí.
4. Khóa đơn trước khi chuyển trạng thái. Kiểm tra sức chứa và ghi đơn trong cùng giao dịch được tuần tự hóa theo loại chuồng. Khi đổi lịch, ghi lịch sử và cập nhật đơn cùng giao dịch. Bất kỳ lỗi nào cũng phải giữ nguyên số lần đổi và số tiền.
5. Kiểm tra API trên MySQL 8 riêng cho thử nghiệm. Chỉ chạy init.sql trên dữ liệu có thể bỏ. Ghi cả mã HTTP và giá trị thực, kể cả ca thất bại. Mở lại lịch sử sau khi tải lại giao diện. Không thay bằng phản hồi giả.
6. Chạy `gradle test bootJar` ở backend và `npm run build` ở frontend. Kiểm tra `git diff --stat`, `git diff --check`, lịch sử tệp và `git status`. Ghi đúng môi trường, không xác nhận bước chưa chạy.
