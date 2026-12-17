# Quy tắc đặt chuồng và nghiệm thu

Mỗi đơn giữ một chỗ vào **ngày nhận chuồng**. Mốc kiểm tra là ngày trên đơn, đúng như phép đếm trong diff mẫu và dữ liệu ngày 26/12 đã có bốn đơn SMALL dù Milo ở hai đêm từ 25/12. Số đêm dùng để tính tiền. SMALL và LARGE độc lập, mỗi loại có bốn chỗ. Chỉ BOOKED chiếm chỗ. Đổi ngày giải phóng chỗ cũ, hủy và hoàn tất giải phóng chỗ hiện tại.

## Hợp đồng HTTP

Tiền tính bằng VND, ngày theo lịch ISO `YYYY-MM-DD` trong miền DATE của MySQL. Lỗi nghiệp vụ trả JSON `{"error":"…"}`. Ngày nghiệp vụ đọc từ `GET /api/health`, mặc định 2026-12-20.

| Phương thức và đường dẫn | Đầu vào | Kết quả |
|---|---|---|
| GET /api/stays | petName, status tùy chọn | 200, mảng tăng theo id. Tên tìm theo chuỗi con, bỏ khoảng trắng hai đầu và không phân biệt hoa thường. Nếu gửi status thì phải là BOOKED, CANCELLED hoặc COMPLETED. |
| POST /api/stays | petName, ownerName, kennelType, checkInDate, nights | 201, đơn BOOKED. Hai tên dài 1–100 sau khi cắt khoảng trắng. SMALL 200.000, LARGE 250.000 mỗi đêm. Số đêm là số nguyên JSON 1–30. Ngày nhận từ hôm nay. |
| POST /api/stays/{id}/cancel | Không cần body | 200, đổi trạng thái sang CANCELLED, vẫn giữ bản ghi. |
| POST /api/stays/{id}/reschedule | newDate | 200, trả stay, fee và history từ lần đầu đến lần mới nhất. Ngày mới từ hôm nay và khác ngày cũ. |
| GET /api/stays/{id}/history | Không cần body | 200, mảng cũ đến mới gồm oldDate, newDate, daysBefore, fee, changedOn. Xem được cả sau khi đóng đơn. |
| POST /api/stays/{id}/complete | loyaltyCode tùy chọn | 200, đơn COMPLETED kèm discount, finalAmount. Cho phép bỏ body, bỏ mã hoặc để trống. |
| GET /api/reports/daily | date bắt buộc | 200, ngày, công suất theo loại và các tổng của đơn hoàn tất theo ngày nhận hiện tại. Cho phép tra cứu quá khứ. |

## Các trường hợp cần phân biệt

- 400 khi sai kiểu, rỗng, ngày 2026-02-31, ngày thiếu số 0, lùi trước hôm nay khi tạo/đổi, đổi trùng ngày, mã sai. 404 nếu id không tồn tại. 409 nếu không còn BOOKED, đã đổi hai lần, ngày cũ đã qua khi đổi hoặc loại chuồng đã đủ bốn chỗ.
- Tính số ngày báo trước từ hôm nay đến ngày nhận **trước lần đổi này**. Từ ba ngày miễn phí, một hoặc hai ngày thu 15%, trong ngày thu 30%. Mỗi lần làm tròn trên totalPrice rồi cộng vào totalFee, kể cả lần miễn phí vẫn tính một lượt và lưu lịch sử.
- PAW10 phân biệt chữ hoa, cần ít nhất hai đêm. Giảm 10% giá gốc làm tròn, tối đa 100.000. Không giảm trên phí. Thực thu bằng giá gốc cộng phí trừ giảm giá. Đơn #5 có sẵn phải ghi nhận 500.000 thực thu.
- Ngày 26/12 ban đầu có SMALL 4/4, LARGE 0/4, doanh thu 0. Đổi #2 sang 29/12 rồi hoàn tất với PAW10 phải cho 600.000 + 90.000 − 60.000 = 630.000. Báo cáo 22/12 không ghi nhận doanh thu này.
- Khi hai người cùng lấy chỗ cuối, chỉ một yêu cầu được thành công. Gửi hai yêu cầu đóng cùng một đơn chỉ được chuyển trạng thái một lần.

## Ngoài phạm vi

Không quản lý từng chuồng vật lý hay tính số chỗ theo tất cả đêm, không thêm đăng nhập, cổng thanh toán, hoàn tiền hoặc sửa/xóa lịch sử. Không ràng buộc ngày trả khi hoàn tất vì đề cho phép chốt mọi đơn BOOKED. Không thay mốc mặc định theo đồng hồ máy.
