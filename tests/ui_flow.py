"""Exercise the real React UI against a freshly seeded disposable MySQL database."""
import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--seeded-test-db", action="store_true", required=True)
parser.add_argument("--url", default="http://127.0.0.1:5173")
parser.add_argument("--chromium")
parser.add_argument("--screenshots", type=Path)
args = parser.parse_args()


def capture(name):
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=args.screenshots / (name + ".png"), full_page=name in ("stays", "report-29", "report-26"))


def click(label):
    page.get_by_role("button", name=label, exact=True).click()


def fill(name, value):
    page.locator(f'input[name="{name}"]').fill(value)


def check_report(day, amounts, capacity):
    page.get_by_label("Ngày báo cáo").fill("2026-12-" + day)
    click("Xem báo cáo")
    expect(page.locator(".report-day b")).to_have_text(day + "/12/2026")
    expect(page.locator(".receipt b")).to_have_text(amounts)
    expect(page.locator(".capacity b")).to_have_text(capacity)
    print(day + "/12", page.locator(".capacity b").all_text_contents(),
          page.locator(".receipt b").all_text_contents())
    capture("report-" + day)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, headless=True)
    page = browser.new_page(viewport={"width": 1360, "height": 900}, locale="vi-VN")
    page.set_default_timeout(6000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
    page.goto(args.url, wait_until="networkidle")
    print("Chromium", browser.version)
    rows = page.locator("tbody .identity b")
    expect(rows).to_have_text(["Milo", "Bong", "Lucky", "Kiki", "Max", "Su", "Bi", "Na", "Xoai"])
    expect(page.locator(".today b")).to_have_text("20/12/2026")
    capture("stays")
    search = page.get_by_label("Tìm theo tên thú cưng")
    search.fill(" milo ")
    expect(rows).to_have_text(["Milo"])
    search.fill("")
    page.get_by_label("Lọc trạng thái").select_option("COMPLETED")
    expect(rows).to_have_text(["Max"])
    page.get_by_label("Lọc trạng thái").select_option("")
    expect(rows).to_have_count(9)
    print("9 đơn | ' milo ' → Milo | COMPLETED → Max")

    click("Tạo đơn mới")
    fill("petName", "Mây")
    fill("ownerName", "An")
    page.locator("select[name=kennelType]").select_option("LARGE")
    fill("checkInDate", "2026-12-27")
    fill("nights", "3")
    expect(page.locator("dialog .total b")).to_have_text("750.000 ₫")
    capture("create")
    click("Đặt lịch")
    expect(rows).to_have_count(10)
    click("Chi tiết đơn #10 Mây")
    click("Hủy đơn")
    click("Xác nhận hủy")
    expect(page.locator("tbody tr").filter(has_text="Mây").locator(".badge")).to_have_text("Đã hủy")
    print("Tạo #10 Mây, An, LARGE, 27/12, 3 đêm → 750.000 ₫ | Hủy → Đã hủy")

    click("Chi tiết đơn #2 Bong")
    click("Đổi lịch")
    fill("newDate", "2026-12-29")
    expect(page.locator("dialog .total b")).to_have_text("90.000 ₫")
    click("Xác nhận đổi lịch")
    expect(page.get_by_role("status")).to_contain_text("90.000 ₫")
    page.reload(wait_until="networkidle")
    click("Lịch sử đơn #2")
    expect(page.locator(".log-row")).to_contain_text("22/12/2026 → 29/12/2026")
    expect(page.locator(".log-row")).to_contain_text("90.000 ₫")
    print("Tải lại →", " ".join(page.locator(".log-row").inner_text().split()))
    capture("history")
    click("Hoàn tất")
    fill("loyaltyCode", "PAW10")
    expect(page.locator("dialog .total b")).to_have_text("630.000 ₫")
    capture("payment")
    click("Xác nhận thanh toán")
    expect(page.get_by_role("status")).to_contain_text("630.000 ₫")
    page.reload(wait_until="networkidle")
    click("Chi tiết đơn #2 Bong")
    expect(page.locator("dialog .total b")).to_have_text("630.000 ₫")
    expect(page.locator("dialog .actions")).to_have_count(0)
    click("Đóng")
    print("#2 PAW10 → 630.000 ₫ | tải lại, không còn nút đổi, hủy hay thanh toán")
    page.get_by_role("link", name="Báo cáo ngày").click()
    check_report("29", ["1", "600.000 ₫", "90.000 ₫", "60.000 ₫", "630.000 ₫"],
                 ["0/4 đã đặt", "0/4 đã đặt"])
    check_report("26", ["0", "0 ₫", "0 ₫", "0 ₫", "0 ₫"], ["4/4 đã đặt", "0/4 đã đặt"])
    for width in (1440, 1024, 901, 768, 390, 320):
        page.set_viewport_size({"width": width, "height": 850})
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
    page.get_by_role("link", name="Đơn lưu trú").click()
    expect(rows).to_have_count(10)
    for width in (1440, 1024, 901, 768, 390, 320):
        page.set_viewport_size({"width": width, "height": 850})
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
    page.set_viewport_size({"width": 390, "height": 844})
    click("Chi tiết đơn #3 Lucky")
    click("Đổi lịch")
    fill("newDate", "2026-12-26")
    expect(page.locator("dialog .total b")).to_have_text("150.000 ₫")
    capture("mobile")
    click("Xác nhận đổi lịch")
    expect(page.get_by_role("status")).to_contain_text("150.000 ₫")
    print("320–1440 px | 390 px: #3 → 26/12, phí 150.000 ₫")
    print("Console errors / page errors / HTTP >= 400:", errors)
    assert not errors
    browser.close()
