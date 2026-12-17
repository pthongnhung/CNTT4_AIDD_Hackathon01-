# Kế hoạch thực hiện và kiểm tra

| Bước | Thay đổi | Cách xác nhận trước khi bàn giao |
|---|---|---|
| 1 | Chụp bộ khung trong Git, chốt quy ước, API và phạm vi | Kiểm tra tệp bỏ qua, đối chiếu seed, đọc diff nhưng không áp dụng. |
| 2 | Bổ sung lược đồ, entity, repository, kiểm tra dữ liệu và API danh sách, tạo, hủy | Nạp MySQL thử nghiệm. So sánh chín ID, tìm Milo, thử ngày sai, số đêm biên và đầy SMALL. Hủy hai lần rồi truy vấn dòng cũ. |
| 3 | Giao dịch đổi lịch, lưu lịch sử, tính ưu đãi và tổng hợp theo ngày | Kiểm tra ngưỡng phí, cộng dồn, lần ba, ngày cũ quá hạn, PAW10 và trần giảm. Đối chiếu báo cáo với SELECT và đọc lại lịch sử sau khởi động. |
| 4 | Nối biểu mẫu, bộ lọc, thao tác từng đơn và báo cáo với API | Dùng trình duyệt tạo, lọc, đổi, tải lại, xem lịch sử, chốt, hủy. Kiểm tra cả màn hình hẹp, lỗi và build sản xuất. |
| 5 | Chạy lại từ mẫu sạch và điền phiếu nộp | Lưu đầu vào, kết quả, phản biện ba lỗi, kết quả build và Git. So sánh với commit gốc, kiểm tra đường dẫn bị cấm và trạng thái sạch. |
