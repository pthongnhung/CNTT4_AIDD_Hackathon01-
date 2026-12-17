import { useState } from "react";
import { ChevronRight, House, RotateCw } from "lucide-react";
import { ErrorMessage, formatDate, money, useData } from "./common";

export default function Report({ date, setDate, all, open, version, retry }) {
  const [input, setInput] = useState(date);
  const { data, error } = useData("/reports/daily?date=" + date, version);
  const completed = all.data?.filter(stay => stay.status === "COMPLETED" && stay.checkInDate === date);

  function submit(event) {
    event.preventDefault();
    if (date === input) retry();
    else setDate(input);
  }

  return <>
    <div className="page-title report-title">
      <h1>Báo cáo ngày</h1>
      <form className="controls" onSubmit={submit}>
        <input type="date" aria-label="Ngày báo cáo" required min="1000-01-01" max="9999-12-31"
          value={input} onChange={e => setInput(e.target.value)}/>
        <button className="primary"><RotateCw/>Xem báo cáo</button>
      </form>
    </div>
    <ErrorMessage message={error}/>
    {!data && !error && <p>Đang tải báo cáo…</p>}
    {data && <>
      <p className="report-day">Theo ngày nhận chuồng <b>{formatDate(data.date)}</b></p>
      <div className="report-grid">
        <section className="panel">
          <h2>Công suất chuồng</h2>
          {Object.entries(data.capacity).map(([size, value]) => <div key={size} className="capacity">
            <div className="line"><h3><House/>{size}</h3>
              <b>{value.used}/{value.total} đã đặt</b></div>
            <div className="meter">{Array.from({length: value.total}, (_, i) =>
              <i key={i} className={i < value.used ? "used" : ""}/>)}</div>
            <small>Còn trống {value.available} chỗ</small>
          </div>)}
        </section>
        <section className="panel">
          <h2>Doanh thu</h2>
          <div className="receipt">
            <div className="line"><span>Đơn hoàn tất</span><b>{data.completedCount}</b></div>
            <div className="line"><span>Doanh thu gốc</span><b>{money(data.totalPrice)}</b></div>
            <div className="line"><span>Tổng phí đổi lịch</span><b>{money(data.totalFee)}</b></div>
            <div className="line"><span>Tổng giảm giá</span><b>{money(data.discount)}</b></div>
            <div className="total"><span>Thực thu</span><b>{money(data.finalAmount)}</b></div>
          </div>
        </section>
      </div>
      <section className="panel completed-list">
        <h2>Đơn đã thanh toán</h2>
        <ErrorMessage message={all.error}/>
        {completed?.length === 0 && <p>Chưa có đơn hoàn tất cho ngày nhận này.</p>}
        {completed?.map(stay => <button className="plain line" key={stay.id} onClick={() => open(stay)}>
          <span>#{stay.id} · {stay.petName} · {stay.ownerName}</span>
          <b>{money(stay.finalAmount)} <ChevronRight/></b>
        </button>)}
      </section>
    </>}
  </>;
}
