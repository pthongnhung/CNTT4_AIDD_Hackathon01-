# Nhật ký đối chiếu PawCare

Kết quả bên dưới lấy từ các lần chạy riêng theo [hướng dẫn kiểm thử](../../README.md). Đường dẫn HTTP bắt đầu sau tiền tố `/api`. Tập lệnh hiển thị tham số đã giải mã và rút gọn danh sách đơn thành cặp ID và tên. Các nhóm yêu cầu đồng thời hiển thị mã HTTP theo thứ tự tăng dần.

## Danh sách và đặt chuồng

```text
GET /health → 200 {"today":"2026-12-20","ok":true}
GET /stays → 200 [[1,"Milo"],[2,"Bong"],[3,"Lucky"],[4,"Kiki"],[5,"Max"],[6,"Su"],[7,"Bi"],[8,"Na"],[9,"Xoai"]]
GET /stays?petName= milo  → 200 [[1,"Milo"]]
GET /stays?petName=iL&status=BOOKED → 200 [[1,"Milo"]]
GET /stays?status=BOOKED → 200 [[1,"Milo"],[2,"Bong"],[3,"Lucky"],[6,"Su"],[7,"Bi"],[8,"Na"],[9,"Xoai"]]
GET /stays?status=CANCELLED → 200 [[4,"Kiki"]]
GET /stays?status=COMPLETED → 200 [[5,"Max"]]
GET /stays?petName=% → 200 []
GET /stays?status=PENDING → 400 {"error":"Trạng thái phải là BOOKED, CANCELLED hoặc COMPLETED."}
GET /stays?status= → 400 {"error":"Trạng thái phải là BOOKED, CANCELLED hoặc COMPLETED."}
GET /stays?status=booked → 400 {"error":"Trạng thái phải là BOOKED, CANCELLED hoặc COMPLETED."}
POST /stays {"petName":"  ","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-27","nights":2} → 400 {"error":"Tên thú cưng phải có từ 1 đến 100 ký tự."}
POST /stays {"petName":"Mây","ownerName":null,"kennelType":"SMALL","checkInDate":"2026-12-27","nights":2} → 400 {"error":"Tên chủ nuôi phải có từ 1 đến 100 ký tự."}
POST /stays {"petName":123,"ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-27","nights":2} → 400 {"error":"Thiếu dữ liệu hoặc sai kiểu dữ liệu."}
POST /stays {"petName":"Mây","ownerName":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","kennelType":"SMALL","checkInDate":"2026-12-27","nights":2} → 400 {"error":"Tên chủ nuôi phải có từ 1 đến 100 ký tự."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"MEDIUM","checkInDate":"2026-12-27","nights":2} → 400 {"error":"Loại chuồng phải là SMALL hoặc LARGE."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":null,"checkInDate":"2026-12-27","nights":2} → 400 {"error":"Loại chuồng phải là SMALL hoặc LARGE."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-02-31","nights":2} → 400 {"error":"Ngày không tồn tại trên lịch."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-19","nights":2} → 400 {"error":"Ngày nhận chuồng không được trước 2026-12-20."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-2","nights":2} → 400 {"error":"Ngày phải có định dạng YYYY-MM-DD."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"20/12/2026","nights":2} → 400 {"error":"Ngày phải có định dạng YYYY-MM-DD."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2027-02-29","nights":2} → 400 {"error":"Ngày không tồn tại trên lịch."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":null,"nights":2} → 400 {"error":"Ngày phải có định dạng YYYY-MM-DD."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-27","nights":0} → 400 {"error":"Số đêm phải là số nguyên từ 1 đến 30."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-27","nights":31} → 400 {"error":"Số đêm phải là số nguyên từ 1 đến 30."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-27","nights":-1} → 400 {"error":"Số đêm phải là số nguyên từ 1 đến 30."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-27","nights":2.5} → 400 {"error":"Thiếu dữ liệu hoặc sai kiểu dữ liệu."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-27","nights":"2"} → 400 {"error":"Thiếu dữ liệu hoặc sai kiểu dữ liệu."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-27","nights":true} → 400 {"error":"Thiếu dữ liệu hoặc sai kiểu dữ liệu."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-27","nights":null} → 400 {"error":"Số đêm phải là số nguyên từ 1 đến 30."}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-26","nights":2} → 409 {"error":"Chuồng SMALL đã đủ 4 chỗ ngày 2026-12-26."}
POST /stays {"petName":" Mây ","ownerName":" An ","kennelType":"LARGE","checkInDate":"2026-12-26","nights":3,"totalPrice":1,"status":"COMPLETED"} → 201 {"id":10,"petName":"Mây","ownerName":"An","kennelType":"LARGE","checkInDate":"2026-12-26","nights":3,"totalPrice":750000,"status":"BOOKED","rescheduleCount":0,"totalFee":0,"discount":0,"finalAmount":null}
POST /stays/10/cancel → 200 {"id":10,"petName":"Mây","ownerName":"An","kennelType":"LARGE","checkInDate":"2026-12-26","nights":3,"totalPrice":750000,"status":"CANCELLED","rescheduleCount":0,"totalFee":0,"discount":0,"finalAmount":null}
POST /stays/10/cancel → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/4/cancel → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/5/cancel → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/9999/cancel → 404 {"error":"Không tìm thấy đơn #9999."}
GET /stays?status=CANCELLED → 200 [[4,"Kiki"],[10,"Mây"]]
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-20","nights":1} → 201 {"id":11,"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-20","nights":1,"totalPrice":200000,"status":"BOOKED","rescheduleCount":0,"totalFee":0,"discount":0,"finalAmount":null}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"LARGE","checkInDate":"2028-02-29","nights":30} → 201 {"id":12,"petName":"Mây","ownerName":"An","kennelType":"LARGE","checkInDate":"2028-02-29","nights":30,"totalPrice":7500000,"status":"BOOKED","rescheduleCount":0,"totalFee":0,"discount":0,"finalAmount":null}
```

## Đổi lịch và phí

```text
POST /stays/1/reschedule {"newDate":"2026-12-25"} → 400 {"error":"Chọn một ngày từ hôm nay và khác ngày nhận hiện tại."}
POST /stays/1/reschedule {"newDate":"2026-12-19"} → 400 {"error":"Chọn một ngày từ hôm nay và khác ngày nhận hiện tại."}
POST /stays/1/reschedule {"newDate":"2026-02-31"} → 400 {"error":"Ngày không tồn tại trên lịch."}
POST /stays/1/reschedule {"newDate":"2026-12-2"} → 400 {"error":"Ngày phải có định dạng YYYY-MM-DD."}
POST /stays/1/reschedule {"newDate":null} → 400 {"error":"Ngày phải có định dạng YYYY-MM-DD."}
POST /stays/4/reschedule {"newDate":"2026-12-30"} → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/5/reschedule {"newDate":"2026-12-30"} → 409 {"error":"Chỉ có thể thao tác trên đơn đang đặt."}
POST /stays/9999/reschedule {"newDate":"2026-12-30"} → 404 {"error":"Không tìm thấy đơn #9999."}
GET /stays/9999/history → 404 {"error":"Không tìm thấy đơn #9999."}
POST /stays/1/reschedule {"newDate":"2026-12-26"} → 409 {"error":"Chuồng SMALL đã đủ 4 chỗ ngày 2026-12-26."}
GET /stays/1/history → 200 []
POST /stays/1/reschedule {"newDate":"2026-12-21"} → 200 {"stay":{"id":1,"petName":"Milo","ownerName":"Nguyen Minh Anh","kennelType":"SMALL","checkInDate":"2026-12-21","nights":2,"totalPrice":400000,"status":"BOOKED","rescheduleCount":1,"totalFee":0,"discount":0,"finalAmount":null},"fee":0,"history":[{"id":1,"stayId":1,"oldDate":"2026-12-25","newDate":"2026-12-21","daysBefore":5,"fee":0,"changedOn":"2026-12-20"}]}
POST /stays/1/reschedule {"newDate":"2026-12-20"} → 200 {"stay":{"id":1,"petName":"Milo","ownerName":"Nguyen Minh Anh","kennelType":"SMALL","checkInDate":"2026-12-20","nights":2,"totalPrice":400000,"status":"BOOKED","rescheduleCount":2,"totalFee":60000,"discount":0,"finalAmount":null},"fee":60000,"history":[{"id":1,"stayId":1,"oldDate":"2026-12-25","newDate":"2026-12-21","daysBefore":5,"fee":0,"changedOn":"2026-12-20"},{"id":2,"stayId":1,"oldDate":"2026-12-21","newDate":"2026-12-20","daysBefore":1,"fee":60000,"changedOn":"2026-12-20"}]}
POST /stays/1/reschedule {"newDate":"2026-12-30"} → 409 {"error":"Đơn đã đổi lịch đủ 2 lần."}
GET /stays/1/history → 200 [{"id":1,"stayId":1,"oldDate":"2026-12-25","newDate":"2026-12-21","daysBefore":5,"fee":0,"changedOn":"2026-12-20"},{"id":2,"stayId":1,"oldDate":"2026-12-21","newDate":"2026-12-20","daysBefore":1,"fee":60000,"changedOn":"2026-12-20"}]
POST /stays/2/reschedule {"newDate":"2026-12-29"} → 200 {"stay":{"id":2,"petName":"Bong","ownerName":"Tran Quoc Bao","kennelType":"SMALL","checkInDate":"2026-12-29","nights":3,"totalPrice":600000,"status":"BOOKED","rescheduleCount":1,"totalFee":90000,"discount":0,"finalAmount":null},"fee":90000,"history":[{"id":3,"stayId":2,"oldDate":"2026-12-22","newDate":"2026-12-29","daysBefore":2,"fee":90000,"changedOn":"2026-12-20"}]}
POST /stays/3/reschedule {"newDate":"2026-12-26"} → 200 {"stay":{"id":3,"petName":"Lucky","ownerName":"Le Thu Ha","kennelType":"LARGE","checkInDate":"2026-12-26","nights":2,"totalPrice":500000,"status":"BOOKED","rescheduleCount":1,"totalFee":150000,"discount":0,"finalAmount":null},"fee":150000,"history":[{"id":4,"stayId":3,"oldDate":"2026-12-20","newDate":"2026-12-26","daysBefore":0,"fee":150000,"changedOn":"2026-12-20"}]}
POST /stays/11/reschedule {"newDate":"2026-12-22"} → 200 {"stay":{"id":11,"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-22","nights":1,"totalPrice":200000,"status":"BOOKED","rescheduleCount":1,"totalFee":60000,"discount":0,"finalAmount":null},"fee":60000,"history":[{"id":5,"stayId":11,"oldDate":"2026-12-20","newDate":"2026-12-22","daysBefore":0,"fee":60000,"changedOn":"2026-12-20"}]}
POST /stays/11/reschedule {"newDate":"2026-12-24"} → 200 {"stay":{"id":11,"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-24","nights":1,"totalPrice":200000,"status":"BOOKED","rescheduleCount":2,"totalFee":90000,"discount":0,"finalAmount":null},"fee":30000,"history":[{"id":5,"stayId":11,"oldDate":"2026-12-20","newDate":"2026-12-22","daysBefore":0,"fee":60000,"changedOn":"2026-12-20"},{"id":6,"stayId":11,"oldDate":"2026-12-22","newDate":"2026-12-24","daysBefore":2,"fee":30000,"changedOn":"2026-12-20"}]}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-23","nights":2} → 201 {"id":13,"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-23","nights":2,"totalPrice":400000,"status":"BOOKED","rescheduleCount":0,"totalFee":0,"discount":0,"finalAmount":null}
POST /stays/13/reschedule {"newDate":"2026-12-27"} → 200 {"stay":{"id":13,"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-27","nights":2,"totalPrice":400000,"status":"BOOKED","rescheduleCount":1,"totalFee":0,"discount":0,"finalAmount":null},"fee":0,"history":[{"id":7,"stayId":13,"oldDate":"2026-12-23","newDate":"2026-12-27","daysBefore":3,"fee":0,"changedOn":"2026-12-20"}]}
```

## Thanh toán và báo cáo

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
GET /reports/daily?date=2026-12-29 → 200 {"date":"2026-12-29","capacity":{"SMALL":{"used":0,"available":4,"total":4},"LARGE":{"used":0,"available":4,"total":4}},"completedCount":1,"totalPrice":600000,"totalFee":90000,"discount":60000,"finalAmount":630000}
GET /reports/daily?date=2026-12-26 → 200 {"date":"2026-12-26","capacity":{"SMALL":{"used":4,"available":0,"total":4},"LARGE":{"used":1,"available":3,"total":4}},"completedCount":0,"totalPrice":0,"totalFee":0,"discount":0,"finalAmount":0}
GET /reports/daily?date=2026-12-22 → 200 {"date":"2026-12-22","capacity":{"SMALL":{"used":0,"available":4,"total":4},"LARGE":{"used":0,"available":4,"total":4}},"completedCount":0,"totalPrice":0,"totalFee":0,"discount":0,"finalAmount":0}
GET /reports/daily?date=2026-12-15 → 200 {"date":"2026-12-15","capacity":{"SMALL":{"used":0,"available":4,"total":4},"LARGE":{"used":0,"available":4,"total":4}},"completedCount":1,"totalPrice":500000,"totalFee":0,"discount":0,"finalAmount":500000}
GET /reports/daily?date=2026-12-24 → 200 {"date":"2026-12-24","capacity":{"SMALL":{"used":0,"available":4,"total":4},"LARGE":{"used":0,"available":4,"total":4}},"completedCount":1,"totalPrice":200000,"totalFee":90000,"discount":0,"finalAmount":290000}
POST /stays {"petName":"Mây","ownerName":"An","kennelType":"LARGE","checkInDate":"2026-12-29","nights":2} → 201 {"id":14,"petName":"Mây","ownerName":"An","kennelType":"LARGE","checkInDate":"2026-12-29","nights":2,"totalPrice":500000,"status":"BOOKED","rescheduleCount":0,"totalFee":0,"discount":0,"finalAmount":null}
POST /stays/14/complete {"loyaltyCode":""} → 200 {"id":14,"petName":"Mây","ownerName":"An","kennelType":"LARGE","checkInDate":"2026-12-29","nights":2,"totalPrice":500000,"status":"COMPLETED","rescheduleCount":0,"totalFee":0,"discount":0,"finalAmount":500000}
GET /reports/daily?date=2026-12-29 → 200 {"date":"2026-12-29","capacity":{"SMALL":{"used":0,"available":4,"total":4},"LARGE":{"used":0,"available":4,"total":4}},"completedCount":2,"totalPrice":1100000,"totalFee":90000,"discount":60000,"finalAmount":1130000}
GET /reports/daily → 400 {"error":"Thiếu dữ liệu hoặc sai kiểu dữ liệu."}
GET /reports/daily?date= → 400 {"error":"Ngày phải có định dạng YYYY-MM-DD."}
GET /reports/daily?date=2026-02-31 → 400 {"error":"Ngày không tồn tại trên lịch."}
GET /reports/daily?date=2026-1-2 → 400 {"error":"Ngày phải có định dạng YYYY-MM-DD."}
GET /reports/daily?date=12/29/2026 → 400 {"error":"Ngày phải có định dạng YYYY-MM-DD."}
```

## Ghi đồng thời

```text
8 concurrent POST ["/stays",{"petName":"Mây","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-31","nights":2}] → [201, 201, 201, 201, 409, 409, 409, 409]
GET /reports/daily?date=2026-12-31 → 200 {"date":"2026-12-31","capacity":{"SMALL":{"used":4,"available":0,"total":4},"LARGE":{"used":0,"available":4,"total":4}},"completedCount":0,"totalPrice":0,"totalFee":0,"discount":0,"finalAmount":0}
2 concurrent POST ["/stays/13/complete",{}] → [200, 409]
GET /reports/daily?date=2026-12-27 → 200 {"date":"2026-12-27","capacity":{"SMALL":{"used":0,"available":4,"total":4},"LARGE":{"used":0,"available":4,"total":4}},"completedCount":1,"totalPrice":400000,"totalFee":0,"discount":0,"finalAmount":400000}
PASS 98 HTTP responses (full)
```

## MySQL sau lượt kiểm tra chính

```text
--------------
SELECT id, check_in_date, status, reschedule_count, total_price, total_fee, discount, final_amount
FROM stays WHERE id IN (1,2,3,10,11,12,14) ORDER BY id
--------------

+----+---------------+-----------+------------------+-------------+-----------+----------+--------------+
| id | check_in_date | status    | reschedule_count | total_price | total_fee | discount | final_amount |
+----+---------------+-----------+------------------+-------------+-----------+----------+--------------+
|  1 | 2026-12-20    | BOOKED    |                2 |      400000 |     60000 |        0 |         NULL |
|  2 | 2026-12-29    | COMPLETED |                1 |      600000 |     90000 |    60000 |       630000 |
|  3 | 2026-12-26    | BOOKED    |                1 |      500000 |    150000 |        0 |         NULL |
| 10 | 2026-12-26    | CANCELLED |                0 |      750000 |         0 |        0 |         NULL |
| 11 | 2026-12-24    | COMPLETED |                2 |      200000 |     90000 |        0 |       290000 |
| 12 | 2028-02-29    | COMPLETED |                0 |     7500000 |         0 |   100000 |      7400000 |
| 14 | 2026-12-29    | COMPLETED |                0 |      500000 |         0 |        0 |       500000 |
+----+---------------+-----------+------------------+-------------+-----------+----------+--------------+
--------------
SELECT stay_id, old_date, new_date, days_before, fee, changed_on FROM reschedule_logs ORDER BY id
--------------

+---------+------------+------------+-------------+--------+------------+
| stay_id | old_date   | new_date   | days_before | fee    | changed_on |
+---------+------------+------------+-------------+--------+------------+
|       1 | 2026-12-25 | 2026-12-21 |           5 |      0 | 2026-12-20 |
|       1 | 2026-12-21 | 2026-12-20 |           1 |  60000 | 2026-12-20 |
|       2 | 2026-12-22 | 2026-12-29 |           2 |  90000 | 2026-12-20 |
|       3 | 2026-12-20 | 2026-12-26 |           0 | 150000 | 2026-12-20 |
|      11 | 2026-12-20 | 2026-12-22 |           0 |  60000 | 2026-12-20 |
|      11 | 2026-12-22 | 2026-12-24 |           2 |  30000 | 2026-12-20 |
|      13 | 2026-12-23 | 2026-12-27 |           3 |      0 | 2026-12-20 |
+---------+------------+------------+-------------+--------+------------+
--------------
SELECT check_in_date, COUNT(*) AS completed, SUM(total_price) AS gross, SUM(total_fee) AS fees,
       SUM(discount) AS discounts, SUM(final_amount) AS net
FROM stays WHERE status='COMPLETED' AND check_in_date='2026-12-29' GROUP BY check_in_date
--------------

+---------------+-----------+---------+-------+-----------+---------+
| check_in_date | completed | gross   | fees  | discounts | net     |
+---------------+-----------+---------+-------+-----------+---------+
| 2026-12-29    |         2 | 1100000 | 90000 |     60000 | 1130000 |
+---------------+-----------+---------+-------+-----------+---------+
--------------
SELECT check_in_date, kennel_type, COUNT(*) AS used FROM stays
WHERE status='BOOKED' AND check_in_date IN ('2026-12-26','2026-12-31')
GROUP BY check_in_date, kennel_type ORDER BY check_in_date, kennel_type
--------------

+---------------+-------------+------+
| check_in_date | kennel_type | used |
+---------------+-------------+------+
| 2026-12-26    | LARGE       |    1 |
| 2026-12-26    | SMALL       |    4 |
| 2026-12-31    | SMALL       |    4 |
+---------------+-------------+------+
```

## Đọc lại sau khi khởi động lại Spring Boot

```text
GET /stays/1/history → 200 [{"id":1,"stayId":1,"oldDate":"2026-12-25","newDate":"2026-12-21","daysBefore":5,"fee":0,"changedOn":"2026-12-20"},{"id":2,"stayId":1,"oldDate":"2026-12-21","newDate":"2026-12-20","daysBefore":1,"fee":60000,"changedOn":"2026-12-20"}]
GET /stays?petName=Bong → 200 [[2,"Bong"]]
GET /stays/2/history → 200 [{"id":3,"stayId":2,"oldDate":"2026-12-22","newDate":"2026-12-29","daysBefore":2,"fee":90000,"changedOn":"2026-12-20"}]
GET /stays?status=CANCELLED → 200 [[4,"Kiki"],[10,"Mây"]]
GET /reports/daily?date=2026-12-29 → 200 {"date":"2026-12-29","capacity":{"SMALL":{"used":0,"available":4,"total":4},"LARGE":{"used":0,"available":4,"total":4}},"completedCount":2,"totalPrice":1100000,"totalFee":90000,"discount":60000,"finalAmount":1130000}
PASS 5 HTTP responses (persisted)
```

## Lượt riêng khi ngày cũ đã qua

```text
GET /health → 200 {"today":"2026-12-21","ok":true}
POST /stays/3/reschedule {"newDate":"2026-12-27"} → 409 {"error":"Đơn đã quá ngày nhận chuồng."}
GET /stays/3/history → 200 []
PASS 3 HTTP responses (past)
```

## Chromium với bộ dữ liệu mẫu mới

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

## Backend

```text
Downloading https://services.gradle.org/distributions/gradle-8.10.2-bin.zip
.............10%.............20%.............30%.............40%.............50%.............60%.............70%.............80%.............90%.............100%
> Task :clean
> Task :compileJava
> Task :processResources
> Task :classes
> Task :resolveMainClassName
> Task :bootJar
> Task :compileTestJava
> Task :processTestResources NO-SOURCE
> Task :testClasses
> Task :test

BUILD SUCCESSFUL in 12s
7 actionable tasks: 7 executed
```

## Frontend

```text
> pawcare-frontend@1.0.0 build
> vite build

vite v5.4.21 building for production...
transforming...
✓ 1589 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                                                    0.45 kB │ gzip:  0.32 kB
dist/assets/be-vietnam-pro-vietnamese-400-normal-BuGn0gnm.woff     6.57 kB
dist/assets/be-vietnam-pro-vietnamese-600-normal-DkpCIyan.woff     6.88 kB
dist/assets/be-vietnam-pro-vietnamese-500-normal-CfdwVo8-.woff     6.88 kB
dist/assets/be-vietnam-pro-vietnamese-700-normal-By_5yT39.woff     6.89 kB
dist/assets/be-vietnam-pro-latin-ext-400-normal-DYBYyMQr.woff      8.90 kB
dist/assets/be-vietnam-pro-latin-ext-700-normal-4Hjo2OtD.woff      9.19 kB
dist/assets/be-vietnam-pro-latin-ext-500-normal-CK0UkkKf.woff      9.20 kB
dist/assets/be-vietnam-pro-latin-ext-600-normal-BeUwKxhG.woff      9.22 kB
dist/assets/be-vietnam-pro-vietnamese-400-normal-CRcqvyg1.woff2   11.53 kB
dist/assets/be-vietnam-pro-vietnamese-500-normal-DREgrEoJ.woff2   12.17 kB
dist/assets/be-vietnam-pro-vietnamese-600-normal-nyU-ZL2p.woff2   12.18 kB
dist/assets/be-vietnam-pro-vietnamese-700-normal-Csr0PCuG.woff2   12.47 kB
dist/assets/be-vietnam-pro-latin-ext-400-normal-CiZNW1ec.woff2    13.06 kB
dist/assets/be-vietnam-pro-latin-ext-500-normal-h0Fp6aX0.woff2    13.55 kB
dist/assets/be-vietnam-pro-latin-ext-600-normal-BNd8euf0.woff2    13.61 kB
dist/assets/be-vietnam-pro-latin-ext-700-normal-C8_gqRu2.woff2    13.85 kB
dist/assets/be-vietnam-pro-latin-400-normal-bXgqVju9.woff         16.43 kB
dist/assets/be-vietnam-pro-latin-700-normal-C2EtzaOi.woff         16.91 kB
dist/assets/be-vietnam-pro-latin-500-normal-BJkVuMHw.woff         17.00 kB
dist/assets/be-vietnam-pro-latin-600-normal-5IO4e7bK.woff         17.02 kB
dist/assets/be-vietnam-pro-latin-400-normal-PpnXBOrz.woff2        21.17 kB
dist/assets/be-vietnam-pro-latin-500-normal-B6LVzGNe.woff2        21.89 kB
dist/assets/be-vietnam-pro-latin-600-normal-BZDkUTrt.woff2        22.03 kB
dist/assets/be-vietnam-pro-latin-700-normal-DlW1Zbsh.woff2        22.15 kB
dist/assets/index-BKIW6zl1.css                                    15.17 kB │ gzip:  3.88 kB
dist/assets/index-B6_QLyIN.js                                    167.60 kB │ gzip: 53.62 kB
✓ built in 1.87s
```
