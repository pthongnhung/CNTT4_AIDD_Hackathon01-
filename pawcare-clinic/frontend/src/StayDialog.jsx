import { useEffect, useRef, useState } from "react";
import { CalendarClock, Check, History, X } from "lucide-react";
import { ErrorMessage, formatDate, money, rates, request, Status, useData } from "./common";

function CreateFields({ today }) {
  const [type, setType] = useState("SMALL");
  const [nights, setNights] = useState("2");
  return <>
    <label>Tên thú cưng<input required name="petName" maxLength="100" placeholder="Ví dụ: Milo"/></label>
    <label>Tên chủ nuôi<input required name="ownerName" maxLength="100" placeholder="Họ tên chủ nuôi"/></label>
    <label>Loại chuồng<select name="kennelType" value={type} onChange={e => setType(e.target.value)}>
      {Object.entries(rates).map(([size, rate]) =>
        <option key={size} value={size}>{size} · {money(rate)}/đêm</option>)}
    </select></label>
    <div className="pair">
      <label>Ngày nhận chuồng<input required type="date" name="checkInDate" min={today}
        max="9999-12-31" defaultValue={today}/></label>
      <label>Số đêm<input required type="number" min="1" max="30" name="nights"
        value={nights} onChange={e => setNights(e.target.value)}/></label>
    </div>
    <div className="total"><span>Tổng tiền</span>
      <b>{nights >= 1 && nights <= 30 && Number.isInteger(+nights) ? money(rates[type] * nights) : "—"}</b>
    </div>
  </>;
}

function HistoryList({ id }) {
  const {data, error} = useData(`/stays/${id}/history`);
  return <div className="log">
    <h3><History/>Lịch sử đổi lịch</h3>
    <ErrorMessage message={error}/>
    {!error && !data && <small>Đang tải lịch sử…</small>}
    {data?.length === 0 && <small>Đơn chưa đổi lịch.</small>}
    {data?.map(entry => <div key={entry.id} className="log-row">
      <div className="line"><b>{formatDate(entry.oldDate)} → {formatDate(entry.newDate)}</b><b>{money(entry.fee)}</b></div>
      <small>Đổi ngày {formatDate(entry.changedOn)} · Báo trước {entry.daysBefore} ngày</small>
    </div>)}
  </div>;
}

function Payment({ stay, editing = false }) {
  const [code, setCode] = useState("");
  const eligible = code === "PAW10" && stay.nights >= 2;
  const discount = editing ? (eligible ? Math.min(100000, Math.round(stay.totalPrice * 0.1)) : 0) : stay.discount;
  const total = editing ? stay.totalPrice + stay.totalFee - discount : stay.finalAmount;
  return <>
    {editing && <label>Mã ưu đãi (tùy chọn)
      <input name="loyaltyCode" placeholder="Nhập mã nếu có" value={code} onChange={e => setCode(e.target.value)}/>
      <small>PAW10 giảm 10% giá gốc cho đơn từ 2 đêm, tối đa 100.000 ₫.</small>
    </label>}
    <div className="receipt">
      <div className="line"><span>Giá gốc</span><b>{money(stay.totalPrice)}</b></div>
      <div className="line"><span>Phí đổi lịch</span><b>{money(stay.totalFee)}</b></div>
      {total != null && <>
        <div className="line"><span>Giảm giá</span><b>{discount > 0 && "− "}{money(discount)}</b></div>
        <div className="total"><span>{editing ? "Cần thanh toán" : "Thực thu"}</span><b>{money(total)}</b></div>
      </>}
    </div>
  </>;
}

function MoveFields({ stay, today }) {
  const days = (Date.parse(stay.checkInDate) - Date.parse(today)) / 86400000;
  const rate = days === 0 ? 30 : days < 3 ? 15 : 0;
  return <>
    <label>Ngày nhận mới<input type="date" name="newDate" required min={today} max="9999-12-31"/></label>
    <small>Báo trước {days} ngày so với ngày nhận hiện tại. Phí lần này bằng {rate}% giá gốc.</small>
    <div className="total"><span>Phí đổi lần này</span><b>{money(Math.round(stay.totalPrice * rate / 100))}</b></div>
  </>;
}

const titles = {
  create: "Tạo đơn lưu trú", view: "Chi tiết đơn", reschedule: "Đổi lịch",
  complete: "Hoàn tất đơn", cancel: "Hủy đơn",
};
const submitLabels = {
  create: "Đặt lịch", reschedule: "Xác nhận đổi lịch", complete: "Xác nhận thanh toán", cancel: "Xác nhận hủy",
};

export default function StayDialog({ stay, today, close, saved }) {
  const ref = useRef(null);
  const [mode, setMode] = useState(stay ? "view" : "create");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const canMove = stay && stay.rescheduleCount < 2 && stay.checkInDate >= today;

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function changeMode(value) {
    setError("");
    setMode(value);
    ref.current.scrollTop = 0;
  }

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const body = Object.fromEntries(new FormData(event.currentTarget));
    if (mode === "create") body.nights = Number(body.nights);
    setPending(true);
    setError("");
    try {
      const data = await request(stay ? `/stays/${stay.id}/${mode}` : "/stays", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      if (mode === "create") saved(`Đã tạo đơn #${data.id} cho ${data.petName} · ${money(data.totalPrice)}`);
      if (mode === "cancel") saved(`Đã hủy đơn #${stay.id}.`);
      if (mode === "reschedule") saved(`Đã đổi đơn #${stay.id} sang ${formatDate(data.stay.checkInDate)} · Phí ${money(data.fee)}`);
      if (mode === "complete") saved(`Đã hoàn tất đơn #${stay.id} · Thực thu ${money(data.finalAmount)}`);
    } catch (failure) {
      setError(failure.message);
      setPending(false);
    }
  }

  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={e => {e.preventDefault(); if (!pending) close();}}
    onClick={e => { if (e.target === ref.current && !pending) close(); }}>
    <div className="dialog-content">
      <div className="line">
        <h2 id="dialog-title">{titles[mode]}{stay && ` #${stay.id}`}</h2>
        <button className="plain" disabled={pending} onClick={close} aria-label="Đóng"><X/></button>
      </div>
      {stay && <div className="stay-info">
        <div className="line"><strong>{stay.petName}</strong><Status status={stay.status}/></div>
        <small>Chủ nuôi · {stay.ownerName}</small>
        <p>{stay.kennelType} · Nhận {formatDate(stay.checkInDate)} · {stay.nights} đêm</p>
      </div>}
      {mode === "view" ? <>
        <Payment stay={stay}/>
        <HistoryList id={stay.id}/>
        {stay.status === "BOOKED" && <>
          {!canMove && <small>{stay.rescheduleCount >= 2 ? "Đã đổi đủ 2 lần." : "Đã quá ngày nhận chuồng."}</small>}
          <div className="actions">
            <button className="plain danger" onClick={() => changeMode("cancel")}>Hủy đơn</button>
            <button disabled={!canMove} onClick={() => changeMode("reschedule")}><CalendarClock/>Đổi lịch</button>
            <button className="primary" onClick={() => changeMode("complete")}><Check/>Hoàn tất</button>
          </div>
        </>}
      </> :
        <form onSubmit={submit}>
          {mode === "create" && <CreateFields today={today}/>}
          {mode === "reschedule" && <MoveFields stay={stay} today={today}/>}
          {mode === "complete" && <Payment stay={stay} editing/>}
          {mode === "cancel" && <p>Hủy đơn sẽ trả lại chỗ đã đặt. Bạn không thể khôi phục đơn này sau khi xác nhận.</p>}
          <ErrorMessage message={error}/>
          <div className="actions">
            <button type="button" disabled={pending} onClick={() => stay ? changeMode("view") : close()}>Quay lại</button>
            <button className={mode === "cancel" ? "destructive" : "primary"} disabled={pending || !today}>
              {pending ? "Đang lưu…" : submitLabels[mode]}
            </button>
          </div>
        </form>}
    </div>
  </dialog>;
}
