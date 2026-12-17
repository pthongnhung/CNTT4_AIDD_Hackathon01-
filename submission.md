# Phiếu nộp Hackathon 01 — PawCare Clinic

| Thông tin | Giá trị |
|---|---|
| Mã đề | 01 |
| Họ và tên | Phạm Thị Hồng Nhung |
| Lớp | CNTT4 |
| Kho GitHub | [pthongnhung/CNTT4_AIDD_Hackathon01-](https://github.com/pthongnhung/CNTT4_AIDD_Hackathon01-) · nhánh `main` |
| Môi trường đã chạy | Debian GNU/Linux 13, JDK 17.0.21.1, Gradle 8.10.2, Spring Boot 3.3.5, MySQL 8.0.46 |
| Giao diện | Node.js 24.22.3, npm 11.19.1, Vite 5.4.21, Chromium 156.0.8078.79 |

**Kết quả kiểm tra.** 8 kiểm thử JUnit đạt. Tập lệnh HTTP kiểm tra 98 phản hồi trong lượt chính, 5 sau khi khởi động lại và 3 khi giả lập ngày cũ đã qua. Kiểm thử giao diện dùng Chromium và MySQL thật. [Nhật ký đầy đủ](docs/evidence/verification.md) · [Cách chạy lại](README.md)

## 1. Quy trình làm việc với AI

- Lưu nguyên bộ khung an toàn ở `bb0b6b2`. Trước khi lập trình, commit `6799ccf` xác định [quy ước cho agent](AGENTS.md), [đặc tả, trường hợp biên và phạm vi loại trừ](docs/requirements.md) cùng [kế hoạch kiểm tra từng bước](docs/plan.md).
- Dùng Codex để triển khai, đọc lại thay đổi và chạy kiểm thử trong môi trường Linux. Chưa chạy trên Windows/macOS hoặc trong Antigravity IDE. Giữ tên kho có dấu gạch nối cuối theo URL được cung cấp.
- Kiểm tra nghiệp vụ bằng [tập lệnh HTTP](tests/api_checks.py), đối chiếu độc lập với [truy vấn MySQL](tests/check_results.sql) và [luồng thao tác React](tests/ui_flow.py). Lần thử giao diện đầu tiên phát hiện POST qua 127.0.0.1 bị chặn 403. Bổ sung đúng nguồn 127.0.0.1:5173 bên cạnh localhost:5173 rồi chạy lại.
- Giữ cấu hình mặc định 8080 cho backend và 5173 cho Vite. Khi kiểm tra trên máy đám mây, cổng 8080 được dành cho dịch vụ hệ thống nên dùng 18080 cho backend và đặt `PAWCARE_API_URL=http://127.0.0.1:18080`. Tiền tính bằng VND. Các đường dẫn dưới đây bắt đầu sau `/api`.

## 2. Quản lý đơn lưu trú

Ngày hệ thống là **20/12/2026**. Lượt chính bắt đầu ngay sau khi nạp [init.sql](pawcare-clinic/database/init.sql). Mỗi lần tìm, danh sách dưới đây chỉ hiển thị ID và tên để tiện đối chiếu.

```text
GET /health → 200 {"today":"2026-12-20","ok":true}
GET /stays → 200 [[1,"Milo"],[2,"Bong"],[3,"Lucky"],[4,"Kiki"],[5,"Max"],[6,"Su"],[7,"Bi"],[8,"Na"],[9,"Xoai"]]
GET /stays?petName= milo  → 200 [[1,"Milo"]]
GET /stays?petName=iL&status=BOOKED → 200 [[1,"Milo"]]
GET /stays?status=BOOKED → 200 [[1,"Milo"],[2,"Bong"],[3,"Lucky"],[6,"Su"],[7,"Bi"],[8,"Na"],[9,"Xoai"]]
GET /stays?status=CANCELLED → 200 [[4,"Kiki"]]
GET /stays?status=COMPLETED → 200 [[5,"Max"]]
GET /stays?status=PENDING → 400 {"error":"Trạng thái phải là BOOKED, CANCELLED hoặc COMPLETED."}
```

Với `GET /stays?petName=%20milo%20`, hai mã %20 đại diện cho khoảng trắng ở hai đầu tên. Tìm chuỗi con `iL` đồng thời lọc BOOKED cũng chỉ trả về Milo.

| Đầu vào thực tế | Kết quả quan sát |
|---|---|
| POST /stays với Mây, An, SMALL, 2026-12-27, 2 đêm, thay từng trường bằng tên chỉ gồm khoảng trắng, chủ nuôi null, loại MEDIUM | Mỗi lần 400 |
| Thay ngày bằng 2026-02-31, 2026-12-19, 2026-12-2 hoặc 2027-02-29 | 400 cho cả bốn trường hợp |
| Thay `nights` bằng 0, 31, −1, 2.5, chuỗi "2", true hoặc null | 400 cho từng lần gửi |
| SMALL, ngày 26/12, 2 đêm | 409, bốn chỗ SMALL đã kín |
| LARGE cùng ngày, 3 đêm, cố gửi giá 1 và trạng thái COMPLETED | 201, đơn #10 BOOKED, giá do máy chủ tính là 750.000 |
| Hủy #10 rồi hủy lại, tiếp theo thử #4, #5 và #9999 | 200, 409, 409, 409, 404. Lọc CANCELLED vẫn thấy #10 |
| Đặt 1 đêm SMALL đúng ngày hệ thống, 30 đêm LARGE ngày nhuận 29/02/2028 | 201 cho #11 giá 200.000 và #12 giá 7.500.000 |
| Tám POST đồng thời cho SMALL ngày 31/12, chạy cuối lượt chính | Bốn phản hồi 201, bốn phản hồi 409. MySQL có đúng bốn đơn BOOKED ngày này |

<details><summary>Yêu cầu và phản hồi tạo, hủy đơn</summary>

```text
POST /stays {"petName":"  ","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-27","nights":2} → 400 {"error":"Tên thú cưng phải có từ 1 đến 100 ký tự."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"MEDIUM","checkInDate":"2026-12-27","nights":2} → 400 {"error":"Loại chuồng phải là SMALL hoặc LARGE."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-02-31","nights":2} → 400 {"error":"Ngày không tồn tại trên lịch."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-19","nights":2} → 400 {"error":"Ngày nhận chuồng không được trước 2026-12-20."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-27","nights":0} → 400 {"error":"Số đêm phải là số nguyên từ 1 đến 30."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-27","nights":31} → 400 {"error":"Số đêm phải là số nguyên từ 1 đến 30."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-27","nights":2.5} → 400 {"error":"Thiếu dữ liệu hoặc sai kiểu dữ liệu."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-26","nights":2} → 409 {"error":"Chuồng SMALL đã đủ 4 chỗ ngày 2026-12-26."}
POST /stays {"petName":" Mây ","ownerName":" An ","kennelType":"LARGE","checkInDate":"2026-12-26","nights":3,"totalPrice":1,"status":"COMPLETED"} → 201 {"id":10,"petName":"Mây","ownerName":"An","kennelType":"LARGE","checkInDate":"2026-12-26","nights":3,"totalPrice":750000,"status":"BOOKED","rescheduleCount":0,"totalFee":0,"discount":0,"finalAmount":null}
POST /stays/10/cancel → 200 {"id":10,"petName":"Mây","ownerName":"An","kennelType":"LARGE","checkInDate":"2026-12-26","nights":3,"totalPrice":750000,"status":"CANCELLED","rescheduleCount":0,"totalFee":0,"discount":0,"finalAmount":null}
POST /stays/10/cancel → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/4/cancel → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/5/cancel → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/9999/cancel → 404 {"error":"Không tìm thấy đơn #9999."}
GET /stays?status=CANCELLED → 200 [[4,"Kiki"],[10,"Mây"]]
```

</details>

## 3. Đổi ngày nhận và lịch sử

Các dòng dưới đây theo thứ tự gọi `POST /stays/{id}/reschedule` với trường `newDate`. Ngày cũ và mới trong bảng thuộc tháng 12/2026. Mỗi dòng thành công trả HTTP 200, đơn đã cập nhật, phí lần này và lịch sử.

| Đơn | Ngày cũ → mới | Báo trước | Phí lần này | Tổng phí | Số lần |
|---|---|---:|---:|---:|---:|
| #1 Milo | 25 → 21 | 5 ngày | 0 | 0 | 1 |
| #1 Milo | 21 → 20 | 1 ngày | 60.000 | 60.000 | 2 |
| #2 Bong | 22 → 29 | 2 ngày | 90.000 | 90.000 | 1 |
| #3 Lucky | 20 → 26 | 0 ngày | 150.000 | 150.000 | 1 |
| #11 Mây | 20 → 22 | 0 ngày | 60.000 | 60.000 | 1 |
| #11 Mây | 22 → 24 | 2 ngày | 30.000 | 90.000 | 2 |
| #13 Mây | 23 → 27 | 3 ngày | 0 | 0 | 1 |

Trước lần đổi hợp lệ đầu tiên, #1 không thể chuyển vào ngày 26 vì hết chỗ SMALL. #3 vẫn đổi được vì dùng LARGE. Sau lần đổi thứ hai của #1, lần thứ ba bị chặn. Các yêu cầu lỗi không sinh thêm lịch sử.

```text
POST /stays/1/reschedule {"newDate":"2026-12-25"} → 400 {"error":"Chọn một ngày từ hôm nay và khác ngày nhận hiện tại."}
POST /stays/1/reschedule {"newDate":"2026-12-19"} → 400 {"error":"Chọn một ngày từ hôm nay và khác ngày nhận hiện tại."}
POST /stays/1/reschedule {"newDate":"2026-02-31"} → 400 {"error":"Ngày không tồn tại trên lịch."}
POST /stays/1/reschedule {"newDate":"2026-12-2"} → 400 {"error":"Ngày phải có định dạng YYYY-MM-DD."}
POST /stays/4/reschedule {"newDate":"2026-12-30"} → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/5/reschedule {"newDate":"2026-12-30"} → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/9999/reschedule {"newDate":"2026-12-30"} → 404 {"error":"Không tìm thấy đơn #9999."}
POST /stays/1/reschedule {"newDate":"2026-12-26"} → 409 {"error":"Chuồng SMALL đã đủ 4 chỗ ngày 2026-12-26."}
GET /stays/1/history → 200 []
POST /stays/1/reschedule {"newDate":"2026-12-30"} → 409 {"error":"Đơn đã đổi lịch đủ 2 lần."}
GET /stays/1/history → 200 [{"id":1,"stayId":1,"oldDate":"2026-12-25","newDate":"2026-12-21","daysBefore":5,"fee":0,"changedOn":"2026-12-20"},{"id":2,"stayId":1,"oldDate":"2026-12-21","newDate":"2026-12-20","daysBefore":1,"fee":60000,"changedOn":"2026-12-20"}]
```

**Đọc lại sau khi dừng rồi khởi động lại Spring Boot**, giữ nguyên MySQL của lượt chính.

```text
GET /stays/1/history → 200 [{"id":1,"stayId":1,"oldDate":"2026-12-25","newDate":"2026-12-21","daysBefore":5,"fee":0,"changedOn":"2026-12-20"},{"id":2,"stayId":1,"oldDate":"2026-12-21","newDate":"2026-12-20","daysBefore":1,"fee":60000,"changedOn":"2026-12-20"}]
GET /stays?petName=Bong → 200 [[2,"Bong"]]
GET /stays/2/history → 200 [{"id":3,"stayId":2,"oldDate":"2026-12-22","newDate":"2026-12-29","daysBefore":2,"fee":90000,"changedOn":"2026-12-20"}]
GET /stays?status=CANCELLED → 200 [[4,"Kiki"],[10,"Mây"]]
GET /reports/daily?date=2026-12-29 → 200 {"date":"2026-12-29","capacity":{"SMALL":{"used":0,"available":4,"total":4},"LARGE":{"used":0,"available":4,"total":4}},"completedCount":2,"totalPrice":1100000,"totalFee":90000,"discount":60000,"finalAmount":1130000}
PASS 5 HTTP responses (persisted)
```

**Kiểm tra ngày nhận đã qua.** Nạp lại chín đơn, riêng tiến trình này dùng ngày 21/12/2026. #3 có ngày nhận cũ 20/12. Sau khi kiểm tra đã khôi phục mốc mặc định.

```text
GET /health → 200 {"today":"2026-12-21","ok":true}
POST /stays/3/reschedule {"newDate":"2026-12-27"} → 409 {"error":"Đơn đã quá ngày nhận chuồng."}
GET /stays/3/history → 200 []
PASS 3 HTTP responses (past)
```

## 4. Hoàn tất và báo cáo ngày

Đơn #2 có giá gốc 600.000 và phí đổi 90.000. Mã PAW10 giảm 60.000 trên giá gốc. Thực thu **630.000 đồng**. Không thể đổi, hủy hoặc chốt lại sau đó. Đơn #12 đạt trần giảm 100.000 dù 10% giá gốc là 750.000. Đơn #11 không nhập mã nên thanh toán đủ 290.000.

```text
POST /stays/2/complete {"loyaltyCode":"BAD"} → 400 {"error":"Mã ưu đãi không hợp lệ."}
POST /stays/2/complete {"loyaltyCode":"paw10"} → 400 {"error":"Mã ưu đãi không hợp lệ."}
POST /stays/6/complete {"loyaltyCode":"PAW10"} → 400 {"error":"PAW10 chỉ áp dụng cho đơn từ 2 đêm."}
POST /stays/4/complete → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/5/complete → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/9999/complete → 404 {"error":"Không tìm thấy đơn #9999."}
POST /stays/2/complete {"loyaltyCode":"PAW10"} → 200 {"id":2,"petName":"Bong","ownerName":"Tran Quoc Bao","kennelType":"SMALL","checkInDate":"2026-12-29","nights":3,"totalPrice":600000,"status":"COMPLETED","rescheduleCount":1,"totalFee":90000,"discount":60000,"finalAmount":630000}
POST /stays/2/complete → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/2/reschedule {"newDate":"2026-12-31"} → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/2/cancel → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/12/complete {"loyaltyCode":"PAW10"} → 200 {"id":12,"petName":"Mây","ownerName":"An","kennelType":"LARGE","checkInDate":"2028-02-29","nights":30,"totalPrice":7500000,"status":"COMPLETED","rescheduleCount":0,"totalFee":0,"discount":100000,"finalAmount":7400000}
POST /stays/11/complete → 200 {"id":11,"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-24","nights":1,"totalPrice":200000,"status":"COMPLETED","rescheduleCount":2,"totalFee":90000,"discount":0,"finalAmount":290000}
```

### Đối chiếu báo cáo với MySQL

Mỗi ô công suất ghi **đã dùng / còn trống** trên tổng 4 chỗ. Các dòng lấy từ `GET /reports/daily?date=YYYY-MM-DD` và đều nhận 200. Doanh thu chỉ cộng các đơn COMPLETED theo ngày nhận hiện tại.

| Ngày và thời điểm truy vấn | SMALL | LARGE | Hoàn tất | Giá gốc | Phí | Giảm | Thực thu |
|---|---:|---:|---:|---:|---:|---:|---:|
| 29/12 sau chốt #2 | 0 / 4 | 0 / 4 | 1 | 600.000 | 90.000 | 60.000 | 630.000 |
| 26/12 sau đổi #3 | 4 / 0 | 1 / 3 | 0 | 0 | 0 | 0 | 0 |
| 22/12 sau khi #2 chuyển đi | 0 / 4 | 0 / 4 | 0 | 0 | 0 | 0 | 0 |
| 15/12 đơn mẫu #5 | 0 / 4 | 0 / 4 | 1 | 500.000 | 0 | 0 | 500.000 |
| 24/12 đơn #11 | 0 / 4 | 0 / 4 | 1 | 200.000 | 90.000 | 0 | 290.000 |
| 29/12 sau chốt thêm #14 | 0 / 4 | 0 / 4 | 2 | 1.100.000 | 90.000 | 60.000 | 1.130.000 |

```text
GET /reports/daily?date=2026-12-29 → 200 {"date":"2026-12-29","capacity":{"SMALL":{"used":0,"available":4,"total":4},"LARGE":{"used":0,"available":4,"total":4}},"completedCount":1,"totalPrice":600000,"totalFee":90000,"discount":60000,"finalAmount":630000}
GET /reports/daily?date=2026-12-26 → 200 {"date":"2026-12-26","capacity":{"SMALL":{"used":4,"available":0,"total":4},"LARGE":{"used":1,"available":3,"total":4}},"completedCount":0,"totalPrice":0,"totalFee":0,"discount":0,"finalAmount":0}
GET /reports/daily?date=2026-12-29 → 200 {"date":"2026-12-29","capacity":{"SMALL":{"used":0,"available":4,"total":4},"LARGE":{"used":0,"available":4,"total":4}},"completedCount":2,"totalPrice":1100000,"totalFee":90000,"discount":60000,"finalAmount":1130000}
GET /reports/daily → 400 {"error":"Thiếu dữ liệu hoặc sai kiểu dữ liệu."}
GET /reports/daily?date= → 400 {"error":"Ngày phải có định dạng YYYY-MM-DD."}
GET /reports/daily?date=2026-02-31 → 400 {"error":"Ngày không tồn tại trên lịch."}
GET /reports/daily?date=2026-1-2 → 400 {"error":"Ngày phải có định dạng YYYY-MM-DD."}
```

Đối chiếu sau khi hoàn tất thêm #14. Kết quả MySQL khớp năm chỉ số của báo cáo.

```text
SELECT check_in_date, COUNT(*) AS completed, SUM(total_price) AS gross, SUM(total_fee) AS fees,
       SUM(discount) AS discounts, SUM(final_amount) AS net
FROM stays WHERE status='COMPLETED' AND check_in_date='2026-12-29' GROUP BY check_in_date
--------------

+---------------+-----------+---------+-------+-----------+---------+
| check_in_date | completed | gross   | fees  | discounts | net     |
+---------------+-----------+---------+-------+-----------+---------+
| 2026-12-29    |         2 | 1100000 | 90000 |     60000 | 1130000 |
+---------------+-----------+---------+-------+-----------+---------+
```

### Thao tác trên React

Lượt giao diện bắt đầu lại từ chín đơn mẫu. Ảnh ngày 26/12 được chụp **trước** khi đổi #3, nên LARGE còn bốn chỗ. Lượt API phía trên đo **sau** khi đổi #3, khi đó còn ba chỗ.

[Danh sách](docs/evidence/stays.png) · [Lịch sử sau tải lại](docs/evidence/history.png) · [PAW10](docs/evidence/payment.png) · [Báo cáo 29/12](docs/evidence/report-29.png) · [Báo cáo 26/12](docs/evidence/report-26.png) · [Đổi lịch trên màn hình hẹp](docs/evidence/mobile.png)

```text
Chromium 156.0.8078.79
9 đơn | ' milo ' → Milo | COMPLETED → Max
Tạo #10 Mây, An, LARGE, 27/12, 3 đêm → 750.000 ₫ | Hủy → Đã hủy
Tải lại → 22/12/2026 → 29/12/2026 90.000 ₫ Đổi ngày 20/12/2026 · Báo trước 2 ngày
#2 PAW10 → 630.000 ₫ | tải lại, không còn nút đổi, hủy hay thanh toán
29/12 ['0/4 đã đặt', '0/4 đã đặt'] ['1', '600.000 ₫', '90.000 ₫', '60.000 ₫', '630.000 ₫']
26/12 ['4/4 đã đặt', '0/4 đã đặt'] ['0', '0 ₫', '0 ₫', '0 ₫', '0 ₫']
320–1440 px | 390 px: #3 → 26/12, phí 150.000 ₫
Console errors / page errors / HTTP >= 400: []
```

## 5. Phản biện bản sửa của agent

Số dòng tính từ đầu [sample-agent.diff](sample-agent.diff). Không áp dụng bản vá vào dự án.

| STT | Vị trí và lỗi | Hậu quả có thể kiểm tra | Cách sửa |
|---|---|---|---|
| 1 | Dòng 9–13, `cancelStay` xóa điều kiện `status != BOOKED` rồi ghi thẳng CANCELLED. | Hủy lặp #4 vẫn báo thành công. Nếu hủy #5 đã hoàn tất thì báo cáo 15/12 mất 500.000 đồng dù tiền đã thu. | Khóa dòng đơn trong giao dịch, trả 404 nếu thiếu, trả 409 nếu không phải BOOKED. Chỉ sau đó mới đặt CANCELLED và giữ nguyên dòng. |
| 2 | Dòng 27–30, `countByCheckInDateAndStatus` gộp hai loại chuồng. | Ngày 26/12 đã có bốn SMALL. Bản vá từ chối nhầm #3 LARGE dù bốn chỗ LARGE đều còn trống. | Đếm theo cả ngày mới, loại chuồng của đơn và BOOKED. Kiểm tra ngưỡng 4 và ghi đơn trong cùng giao dịch có khóa theo loại, dùng chung khi tạo và đổi. |
| 3 | Dòng 32–35, `DAYS.between(stay.getCheckInDate(), newDate)` đo độ dài dịch lịch. | Đổi #2 từ 22/12 sang 29/12 cho ra 7 ngày và miễn phí. Thực tế báo trước 2 ngày nên phải thu 90.000. Đổi #3 ngay 20/12 sang 26/12 cũng bị mất phí 150.000. | Dùng `DAYS.between(today, oldDate)` trước khi thay ngày. Âm trả 409, 0 thu 30%, 1–2 thu 15%, từ 3 miễn phí. Làm tròn trên giá gốc rồi cộng dồn. |

Khi kiểm chứng bản sửa, cần kiểm tra thêm dữ liệu ở cả hai đầu giao dịch. Dòng 17 chỉ phân tích định dạng nên cần từ chối ngày mới trùng hoặc trước hôm nay bằng 400. Dòng 37–41 trả `List.of()` và bỏ qua ghi lịch sử. Lưu ngày cũ, ngày mới, số ngày báo trước, phí và ngày thực hiện cùng giao dịch cập nhật đơn, rồi trả các bản ghi theo thứ tự phát sinh.

## 6. Build và rà soát Git

Backend chạy `./gradlew clean test bootJar --warning-mode all`. JUnit ghi nhận 8 kiểm thử, 0 bỏ qua, 0 thất bại và 0 lỗi. Frontend chạy `npm run build`. Dưới đây rút gọn danh sách tệp phông chữ. Bản đầy đủ nằm trong [nhật ký](docs/evidence/verification.md).

```text
BUILD SUCCESSFUL in 12s
7 actionable tasks: 7 executed

> pawcare-frontend@1.0.0 build
> vite build

vite v5.4.21 building for production...
transforming...
✓ 1589 modules transformed.
rendering chunks...
computing gzip size...
…
dist/assets/index-BKIW6zl1.css                                    15.17 kB │ gzip:  3.88 kB
dist/assets/index-B6_QLyIN.js                                    167.60 kB │ gzip: 53.62 kB
✓ built in 1.87s
```

Kết quả lệnh Git tại `3d4ecf9`, sau khi đẩy mã và bằng chứng, trước commit điền phiếu này. So với commit gốc, thay đổi nằm trong tài liệu, kiểm thử, SQL, backend, frontend và Gradle Wrapper. Không có thay đổi đối với bản diff mẫu. Kiểm tra đường dẫn trong toàn bộ lịch sử cho kết quả 0 tệp bí mật hoặc thư mục sinh tự động thuộc danh sách loại trừ.

```text
$ git log --oneline
3d4ecf9 docs: provide startup guide and verified HTTP, MySQL and browser evidence
0579dad test: verify API boundaries, persistence and simultaneous requests with MySQL 8
ec38064 feat: connect Vietnamese React stay management, history, checkout and report views
785ee10 feat: record rescheduling history, settle loyalty discounts and report daily revenue
24eb1da feat: persist stays and enforce strict booking, listing and cancellation rules
6799ccf docs: define agent rules, boundary cases and verification plan before implementation
bb0b6b2 chore: snapshot supplied PawCare starter and assessment templates

$ git status
On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean

$ git log --format='' --name-only | grep -E '(^|/)(\.env$|build/|\.gradle/|node_modules/|dist/)' | wc -l
0
```

<details><summary>Kết quả git diff --stat từ commit gốc</summary>

```text
$ git diff --stat bb0b6b2 HEAD
 AGENTS.md                                          |   8 +
 README.md                                          |  65 +++++
 docs/evidence/history.png                          | Bin 0 -> 203976 bytes
 docs/evidence/mobile.png                           | Bin 0 -> 84616 bytes
 docs/evidence/payment.png                          | Bin 0 -> 203828 bytes
 docs/evidence/report-26.png                        | Bin 0 -> 65189 bytes
 docs/evidence/report-29.png                        | Bin 0 -> 69620 bytes
 docs/evidence/stays.png                            | Bin 0 -> 139832 bytes
 docs/evidence/verification.md                      | 269 ++++++++++++++++++++
 docs/plan.md                                       |   9 +
 docs/requirements.md                               |  29 +++
 pawcare-clinic/backend/.gitattributes              |   2 +
 pawcare-clinic/backend/build.gradle                |   5 +
 .../backend/gradle/wrapper/gradle-wrapper.jar      | Bin 0 -> 43583 bytes
 .../gradle/wrapper/gradle-wrapper.properties       |   8 +
 pawcare-clinic/backend/gradlew                     | 252 ++++++++++++++++++
 pawcare-clinic/backend/gradlew.bat                 |  94 +++++++
 .../main/java/com/pawcare/config/CorsConfig.java   |   2 +-
 .../main/java/com/pawcare/config/JsonConfig.java   |  26 ++
 .../com/pawcare/controller/ReportController.java   |  20 ++
 .../com/pawcare/controller/StayController.java     |  53 ++++
 .../java/com/pawcare/error/ApiErrorHandler.java    |  23 ++
 .../main/java/com/pawcare/error/ApiException.java  |  26 ++
 .../main/java/com/pawcare/model/KennelType.java    |  16 ++
 .../main/java/com/pawcare/model/RescheduleLog.java |  37 +++
 .../src/main/java/com/pawcare/model/Stay.java      | 107 ++++++++
 .../main/java/com/pawcare/model/StayStatus.java    |   5 +
 .../repository/RescheduleLogRepository.java        |   9 +
 .../com/pawcare/repository/StayRepository.java     |  36 +++
 .../java/com/pawcare/service/ReportService.java    |  50 ++++
 .../main/java/com/pawcare/service/StayInput.java   |  46 ++++
 .../main/java/com/pawcare/service/StayService.java | 100 ++++++++
 .../src/main/resources/application.properties      |   2 +-
 .../src/test/java/com/pawcare/model/StayTest.java  |  67 +++++
 pawcare-clinic/database/init.sql                   |  35 ++-
 pawcare-clinic/frontend/index.html                 |   3 +-
 pawcare-clinic/frontend/package-lock.json          |  20 ++
 pawcare-clinic/frontend/package.json               |   2 +
 pawcare-clinic/frontend/public/paw.svg             |  10 +
 pawcare-clinic/frontend/src/App.jsx                | 283 ++++++++++-----------
 pawcare-clinic/frontend/src/Pets.jsx               |  57 +++++
 pawcare-clinic/frontend/src/Report.jsx             |  62 +++++
 pawcare-clinic/frontend/src/StayDialog.jsx         | 159 ++++++++++++
 pawcare-clinic/frontend/src/common.jsx             |  42 +++
 pawcare-clinic/frontend/src/main.jsx               |   4 +
 pawcare-clinic/frontend/src/styles.css             | 238 ++++++++++++++---
 pawcare-clinic/frontend/vite.config.js             |   2 +-
 tests/api_checks.py                                | 234 +++++++++++++++++
 tests/check_results.sql                            |  10 +
 tests/ui_flow.py                                   | 127 +++++++++
 50 files changed, 2461 insertions(+), 193 deletions(-)
```

</details>
