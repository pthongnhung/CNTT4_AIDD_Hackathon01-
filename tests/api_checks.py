"""Black-box checks for a disposable PawCare instance. Uses only Python's standard library."""
import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from urllib.error import HTTPError
from urllib.parse import unquote
from urllib.request import Request, urlopen

parser = argparse.ArgumentParser()
parser.add_argument("--seeded-test-db", action="store_true", required=True)
parser.add_argument("--base", default="http://localhost:8080/api")
parser.add_argument("--mode", choices=["full", "persisted", "past"], default="full")
args = parser.parse_args()
checks = 0


def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def send(method, path, body=None):
    data = compact(body).encode() if body is not None else None
    req = Request(args.base + path, data, {"Content-Type": "application/json"}, method=method)
    try:
        response = urlopen(req, timeout=15)
    except HTTPError as exc:
        response = exc
    with response:
        return response.status, json.load(response)


def call(method, path, status=200, body=None):
    global checks
    code, result = send(method, path, body)
    output = result
    if isinstance(result, list) and path.startswith("/stays") and "/history" not in path:
        output = [[row["id"], row["petName"]] for row in result]
    payload = "" if body is None else " " + compact(body)
    print(f"{method} {unquote(path)}{payload} → {code} {compact(output)}")
    assert code == status, (path, result)
    if status >= 400:
        assert set(result) == {"error"} and result["error"]
    checks += 1
    return result


def listing(query, expected_ids):
    rows = call("GET", "/stays" + query)
    assert [row["id"] for row in rows] == expected_ids
    return rows


def booking(**changes):
    return dict({"petName": "Mây", "ownerName": "An", "kennelType": "SMALL",
                 "checkInDate": "2026-12-27", "nights": 2}, **changes)


def create(status=201, /, **changes):
    row = call("POST", "/stays", status, booking(**changes))
    if status == 201:
        assert row["status"] == "BOOKED"
        assert row["totalPrice"] == row["nights"] * {"SMALL": 200000, "LARGE": 250000}[row["kennelType"]]
        assert row["rescheduleCount"] == row["totalFee"] == row["discount"] == 0
    return row


def move(number, date, status=200, days=None, fee=None, total=None, count=1):
    result = call("POST", f"/stays/{number}/reschedule", status, {"newDate": date})
    if status == 200:
        stay = result["stay"]
        assert stay["checkInDate"] == date and stay["id"] == number
        assert result["fee"] == fee and stay["totalFee"] == total
        assert stay["rescheduleCount"] == len(result["history"]) == count
        log = result["history"][-1]
        assert log["fee"] == fee and log["daysBefore"] == days
        assert log["changedOn"] == "2026-12-20" and log["newDate"] == date
    return result


def finish(number, code=None, status=200, discount=0, net=None):
    body = None if code is None else {"loyaltyCode": code}
    row = call("POST", f"/stays/{number}/complete", status, body)
    if status == 200:
        assert row["status"] == "COMPLETED" and row["discount"] == discount
        assert row["finalAmount"] == net == row["totalPrice"] + row["totalFee"] - discount
    return row


def report(day, small, large, completed=0, gross=0, fees=0, discount=0, net=0):
    date = "2026-12-" + day
    data = call("GET", "/reports/daily?date=" + date)
    assert data["date"] == date
    for name, used in (("SMALL", small), ("LARGE", large)):
        assert data["capacity"][name] == {"used": used, "available": 4 - used, "total": 4}
    assert [data[key] for key in ("completedCount", "totalPrice", "totalFee", "discount",
                                  "finalAmount")] == [completed, gross, fees, discount, net]


def core():
    print("=== 1 ===")
    assert call("GET", "/health") == {"today": "2026-12-20", "ok": True}
    rows = listing("", list(range(1, 10)))
    assert rows[4]["finalAmount"] == 500000
    listing("?petName=%20milo%20", [1])
    listing("?petName=iL&status=BOOKED", [1])
    listing("?status=BOOKED", [1, 2, 3, 6, 7, 8, 9])
    listing("?status=CANCELLED", [4])
    listing("?status=COMPLETED", [5])
    listing("?petName=%25", [])
    for status in ("PENDING", "", "booked"):
        call("GET", "/stays?status=" + status, 400)
    for invalid in [{"petName": "  "}, {"ownerName": None}, {"petName": 123},
                    {"ownerName": "a" * 101}, {"kennelType": "MEDIUM"}, {"kennelType": None}]:
        create(400, **invalid)
    for date in ("2026-02-31", "2026-12-19", "2026-12-2", "20/12/2026", "2027-02-29", None):
        create(400, checkInDate=date)
    for n in (0, 31, -1, 2.5, "2", True, None):
        create(400, nights=n)
    create(409, checkInDate="2026-12-26")
    row = create(petName=" Mây ", ownerName=" An ", kennelType="LARGE", checkInDate="2026-12-26",
                 nights=3, totalPrice=1, status="COMPLETED")
    assert row["id"] == 10 and row["petName"] == "Mây" and row["ownerName"] == "An"
    assert call("POST", "/stays/10/cancel")["status"] == "CANCELLED"
    for number in (10, 4, 5, 9999):
        call("POST", f"/stays/{number}/cancel", 404 if number == 9999 else 409)
    listing("?status=CANCELLED", [4, 10])
    assert create(checkInDate="2026-12-20", nights=1)["id"] == 11
    assert create(checkInDate="2028-02-29", nights=30, kennelType="LARGE")["id"] == 12


def changes():
    print("=== 2 ===")
    for date in ("2026-12-25", "2026-12-19", "2026-02-31", "2026-12-2", None):
        move(1, date, 400)
    for number in (4, 5, 9999):
        move(number, "2026-12-30", 404 if number == 9999 else 409)
    call("GET", "/stays/9999/history", 404)
    move(1, "2026-12-26", 409)
    assert call("GET", "/stays/1/history") == []
    move(1, "2026-12-21", days=5, fee=0, total=0)
    result = move(1, "2026-12-20", days=1, fee=60000, total=60000, count=2)
    move(1, "2026-12-30", 409)
    history = call("GET", "/stays/1/history")
    assert history == result["history"]
    assert [entry["oldDate"] for entry in history] == ["2026-12-25", "2026-12-21"]
    move(2, "2026-12-29", days=2, fee=90000, total=90000)
    move(3, "2026-12-26", days=0, fee=150000, total=150000)
    move(11, "2026-12-22", days=0, fee=60000, total=60000)
    move(11, "2026-12-24", days=2, fee=30000, total=90000, count=2)
    assert create(checkInDate="2026-12-23")["id"] == 13
    move(13, "2026-12-27", days=3, fee=0, total=0)


def settlement():
    print("=== 3 ===")
    finish(2, "BAD", 400)
    finish(2, "paw10", 400)
    finish(6, "PAW10", 400)
    finish(4, status=409)
    finish(5, status=409)
    finish(9999, status=404)
    finish(2, "PAW10", discount=60000, net=630000)
    finish(2, status=409)
    move(2, "2026-12-31", 409)
    call("POST", "/stays/2/cancel", 409)
    finish(12, "PAW10", discount=100000, net=7400000)
    finish(11, net=290000)
    report("29", 0, 0, 1, 600000, 90000, 60000, 630000)
    report("26", 4, 1)
    report("22", 0, 0)
    report("15", 0, 0, 1, 500000, 0, 0, 500000)
    report("24", 0, 0, 1, 200000, 90000, 0, 290000)
    assert create(kennelType="LARGE", nights=2, checkInDate="2026-12-29")["id"] == 14
    finish(14, "", net=500000)
    report("29", 0, 0, 2, 1100000, 90000, 60000, 1130000)
    for query in ("", "?date=", "?date=2026-02-31", "?date=2026-1-2", "?date=12/29/2026"):
        call("GET", "/reports/daily" + query, 400)


def race(paths, expected):
    global checks
    gate = Barrier(len(paths))

    def compete(pair):
        gate.wait(timeout=10)
        return send("POST", *pair)

    with ThreadPoolExecutor(max_workers=len(paths)) as pool:
        results = list(pool.map(compete, paths))
    codes = sorted(code for code, data in results)
    print(f"{len(paths)} concurrent POST {compact(paths[0])} → {codes}")
    assert codes == expected
    assert all("error" in data for code, data in results if code == 409)
    checks += len(results)


def concurrent():
    print("=== 4 ===")
    race([("/stays", booking(checkInDate="2026-12-31"))] * 8, [201] * 4 + [409] * 4)
    report("31", 4, 0)
    race([("/stays/13/complete", {})] * 2, [200, 409])
    report("27", 0, 0, 1, 400000, 0, 0, 400000)


def persisted():
    print("=== 5 ===")
    logs = call("GET", "/stays/1/history")
    assert [log["fee"] for log in logs] == [0, 60000]
    row = listing("?petName=Bong", [2])[0]
    assert row["finalAmount"] == 630000 and row["status"] == "COMPLETED"
    assert call("GET", "/stays/2/history")[0]["fee"] == 90000
    listing("?status=CANCELLED", [4, 10])
    report("29", 0, 0, 2, 1100000, 90000, 60000, 1130000)


def past():
    print("=== 6 ===")
    assert call("GET", "/health")["today"] == "2026-12-21"
    move(3, "2026-12-27", 409)
    assert call("GET", "/stays/3/history") == []


if __name__ == "__main__":
    if args.mode == "full":
        core()
        changes()
        settlement()
        concurrent()
    elif args.mode == "persisted":
        persisted()
    else:
        past()
    print(f"PASS {checks} HTTP responses ({args.mode})")
