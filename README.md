# PawCare Clinic

Ứng dụng tiếng Việt cho lễ tân quản lý đơn lưu trú, đổi lịch và chốt tiền. Màn hình **Báo cáo ngày** hiển thị công suất từng loại chuồng và doanh thu theo ngày nhận. [Phiếu nộp và kết quả kiểm tra](submission.md) · [Quy tắc nghiệp vụ và API](docs/requirements.md) · [Kế hoạch](docs/plan.md)

![Danh sách chín đơn mẫu](docs/evidence/stays.png)

## Chạy từ bản sao mới

Cần JDK 17, MySQL 8 và Node.js 18 trở lên. Gradle Wrapper đi kèm sẽ tải Gradle 8.10.2 vào lần chạy đầu. Mở các cửa sổ lệnh dưới đây từ thư mục chứa README.

**1. Nạp dữ liệu mẫu.** Chỉ thực hiện trên máy thử nghiệm. Tệp SQL tạo `pawcare_db`, xóa các bảng lịch sử, đơn và khóa chuồng trong cơ sở dữ liệu đó rồi nạp lại chín đơn. Đừng nạp lại khi cần giữ kết quả. Từ thư mục gốc, chạy `mysql -u root -p` và nhập trong MySQL:

```sql
SOURCE pawcare-clinic/database/init.sql;
SELECT COUNT(*) FROM pawcare_db.stays;
EXIT;
```

**2. Khởi động Spring Boot.** Thiết lập biến môi trường `DB_USERNAME`, `DB_PASSWORD` theo tài khoản MySQL được quyền truy cập cơ sở dữ liệu mẫu. Mặc định kết nối localhost cổng 3306. Đặt `DB_URL` nếu dùng địa chỉ khác. Xem mẫu giá trị trong [cấu hình ví dụ](pawcare-clinic/.env.example). Không đưa mật khẩu vào mã nguồn. Biến `PAWCARE_TODAY` mặc định là `2026-12-20`.

Windows PowerShell

```powershell
cd pawcare-clinic/backend
$env:DB_USERNAME = Read-Host "MySQL user"
$env:DB_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "MySQL password" -AsSecureString)).Password
.\gradlew.bat bootRun
```

macOS Terminal (zsh)

```zsh
cd pawcare-clinic/backend
read "DB_USERNAME?MySQL user: "
read -s "DB_PASSWORD?MySQL password: "
export DB_USERNAME DB_PASSWORD
./gradlew bootRun
```

Kiểm tra [API sức khỏe](http://localhost:8080/api/health). Phản hồi có `ok=true` và `today=2026-12-20`. Nếu thiếu cột, kiểm tra lại bước nạp SQL của bản này. Hibernate chỉ xác nhận lược đồ khi khởi động.

**3. Mở React ở cửa sổ lệnh khác.**

```sh
cd pawcare-clinic/frontend
npm ci
npm run dev
```

Mở [PawCare](http://localhost:5173). Ô tìm tên tự lọc. Bấm thẻ trạng thái để lọc nhanh, bấm lần nữa để bỏ lọc. Bấm vào một dòng để xem lịch sử và các thao tác. Nếu chạy backend ở cổng khác, đặt biến `PAWCARE_API_URL` thành địa chỉ gốc của backend trước khi khởi động Vite, ví dụ `http://127.0.0.1:18080`.

## Thử một đơn từ đầu đến cuối

1. Mở **Bong #2**, chọn **Đổi lịch**, nhập 29/12/2026 và xác nhận. Phí lần này là 90.000 đồng. Tải lại và kiểm tra lịch sử.
2. Mở lại đơn, chọn **Hoàn tất**, nhập **PAW10** rồi xác nhận thanh toán. Thực thu 630.000 đồng.
3. Chọn **Báo cáo ngày** và xem 29/12/2026. Bấm đơn đã thanh toán để đối chiếu chi tiết. Tra 26/12/2026 để kiểm tra bốn chỗ SMALL đã kín, bốn chỗ LARGE còn trống nếu chưa đổi đơn nào khác.

## Chạy lại kiểm thử

- Backend ở `pawcare-clinic/backend` dùng `./gradlew clean test bootJar` hoặc `.\gradlew.bat clean test bootJar` trên Windows. Frontend ở `pawcare-clinic/frontend` dùng `npm run build`.
- Các lệnh Python bên dưới chạy từ gốc kho với Python 3.10+ và **thay đổi dữ liệu**. Chỉ dùng máy thử nghiệm. Với mỗi kịch bản yêu cầu mẫu sạch, nạp lại bằng bước 1. Không chạy song song hai bộ kiểm tra. Nếu backend dùng cổng khác, thêm `--base http://127.0.0.1:18080/api` cho tập lệnh API.
- **API chính**. Nạp mẫu sạch, ngày mặc định, khởi chạy backend. Chạy `python tests/api_checks.py --seeded-test-db`. Chạy các câu [đối chiếu SQL](tests/check_results.sql) sau khi bộ kiểm tra kết thúc.
- **Lưu bền vững**. Dừng rồi khởi động lại backend, giữ nguyên MySQL từ lần chạy chính. Chạy `python tests/api_checks.py --seeded-test-db --mode persisted`.
- **Ngày cũ đã qua**. Nạp mẫu sạch và chỉ cho lần chạy riêng này đặt `PAWCARE_TODAY=2026-12-21` khi khởi động backend. Chạy `python tests/api_checks.py --seeded-test-db --mode past`. Bỏ biến ghi đè rồi khởi động lại backend với ngày mặc định.
- **Giao diện**. Nạp mẫu sạch, chạy cả hai dịch vụ. Trong môi trường Python thử nghiệm, chạy `python -m pip install playwright`, `python -m playwright install chromium`, rồi `python tests/ui_flow.py --seeded-test-db`. Có thể thêm `--chromium` kèm đường dẫn Chromium có sẵn hoặc `--screenshots` kèm thư mục lưu ảnh bên ngoài kho.
