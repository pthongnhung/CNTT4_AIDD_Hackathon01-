import { useEffect, useState } from "react";
import { CalendarDays, ChartNoAxesCombined, CheckCircle2, ChevronRight, History,
  ListFilter, Plus, Search, X, ClipboardList, RotateCw } from "lucide-react";
import { ErrorMessage, formatDate, labels, money, Status, useData } from "./common";
import Pet from "./Pets";
import StayDialog from "./StayDialog";
import Report from "./Report";

function Summary({ stays, status, onFilter }) {
  return <div className="summary">
    {Object.entries(labels).map(([key, label]) =>
      <button type="button" key={key} className={`metric ${key}`} aria-pressed={status === key}
        onClick={() => onFilter(status === key ? "" : key)}>
        <span>{label}</span>
        <strong>{stays ? stays.filter(stay => stay.status === key).length : "–"}</strong>
        <Pet status={key}/>
      </button>
    )}
  </div>;
}

function StayTable({ stays, open, empty }) {
  return <div className="table-wrap">
    <table aria-label="Danh sách đơn lưu trú">
      <thead><tr>
        <th>Mã đơn</th><th>Thú cưng / Chủ nuôi</th><th>Chuồng</th><th>Ngày nhận</th>
        <th>Số đêm</th><th className="amount">Giá gốc</th><th className="amount">Phí đổi</th>
        <th>Lịch sử</th><th>Trạng thái</th><th><span className="sr">Chi tiết</span></th>
      </tr></thead>
      <tbody>
        {!stays?.length && <tr><td colSpan="10" className="empty">{empty}</td></tr>}
        {stays?.map(stay =>
          <tr key={stay.id} onClick={() => open(stay)}>
            <td className="id">#{stay.id}</td>
            <td className="identity"><b>{stay.petName}</b><small>{stay.ownerName}</small></td>
            <td data-label="Chuồng"><span className="type">{stay.kennelType}</span></td>
            <td data-label="Ngày nhận">{formatDate(stay.checkInDate)}</td>
            <td data-label="Số đêm">{stay.nights}</td>
            <td data-label="Giá gốc" className="amount">{money(stay.totalPrice)}</td>
            <td data-label="Phí đổi" className="amount">{money(stay.totalFee)}</td>
            <td data-label="Lịch sử"><button className="plain history" aria-label={`Lịch sử đơn #${stay.id}`}
              onClick={e => { e.stopPropagation(); open(stay); }}><History/>{stay.rescheduleCount}</button></td>
            <td className="state"><Status status={stay.status}/></td>
            <td className="details"><button className="plain" aria-label={`Chi tiết đơn #${stay.id} ${stay.petName}`}
              onClick={e => { e.stopPropagation(); open(stay); }}><ChevronRight/></button></td>
          </tr>
        )}
      </tbody>
    </table>
  </div>;
}

function Bookings({ all, version, open, retry }) {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setName(search.trim()), 180);
    return () => clearTimeout(timer);
  }, [search]);
  const params = new URLSearchParams();
  if (name) params.set("petName", name);
  if (status) params.set("status", status);
  const filtered = useData(params.size ? "/stays?" + params : null, version);
  const { data, error } = params.size ? filtered : all;
  return <>
    <div className="page-title">
      <h1>Quản lý lưu trú</h1>
      <button className="primary" onClick={() => open(null)}><Plus/>Tạo đơn mới</button>
    </div>
    <Summary stays={all.data} status={status} onFilter={setStatus}/>
    <section className="panel">
      <div className="toolbar">
        <h2>Danh sách đơn <span className="counter">{data?.length ?? "–"}</span></h2>
        <div className="controls">
          <label className="field-icon"><Search/><input aria-label="Tìm theo tên thú cưng" type="search"
            placeholder="Tìm tên thú cưng..." value={search} onChange={e => setSearch(e.target.value)}/></label>
          <label className="field-icon"><ListFilter/><select aria-label="Lọc trạng thái"
            value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            {Object.entries(labels).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
          </select></label>
          <button className="icon" onClick={retry} title="Tải lại danh sách" aria-label="Tải lại danh sách"><RotateCw/></button>
        </div>
      </div>
      <ErrorMessage message={error || all.error}/>
      <StayTable stays={data} open={open} empty={error ? "Hãy tải lại danh sách." :
        !data ? "Đang tải đơn…" : <div>Không tìm thấy đơn phù hợp.
          <button className="plain" onClick={() => {setSearch(""); setStatus("");}}>Xóa bộ lọc</button></div>}/>
    </section>
  </>;
}

export default function App() {
  const [report, setReport] = useState(location.hash === "#report");
  const [reportDate, setReportDate] = useState("2026-12-26");
  const [version, setVersion] = useState(0);
  const [modal, setModal] = useState(null);
  const [message, setMessage] = useState("");
  const health = useData("/health", version);
  const all = useData("/stays", version);
  const today = health.data?.today;
  const reload = () => setVersion(value => value + 1);

  useEffect(() => {
    function navigate() {
      setReport(location.hash === "#report");
      setModal(null);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 4800);
    return () => clearTimeout(timer);
  }, [message]);

  function open(stay) {
    setMessage("");
    setModal({ stay });
  }

  function saved(notice) {
    setMessage(notice);
    setModal(null);
    reload();
  }

  return <>
    <header>
      <div className="wrap top">
        <a className="brand" href="#stays"><img src="/paw.svg" alt=""/>PawCare</a>
        <nav>
          <a href="#stays" aria-current={!report ? "page" : undefined}><ClipboardList/>Đơn lưu trú</a>
          <a href="#report" aria-current={report ? "page" : undefined}><ChartNoAxesCombined/>Báo cáo ngày</a>
        </nav>
        <div className="today"><CalendarDays/><span>Ngày hệ thống</span> <b>{formatDate(today)}</b></div>
      </div>
    </header>
    <main className="wrap">
      {health.error && <ErrorMessage message="Không đọc được ngày hệ thống. Hãy kiểm tra máy chủ rồi tải lại."/>}
      {report ? <Report date={reportDate} setDate={setReportDate} version={version} all={all} open={open} retry={reload}/>
        : <Bookings all={all} version={version} open={open} retry={reload}/>}
    </main>
    {modal && <StayDialog stay={modal.stay} today={today} close={() => setModal(null)} saved={saved}/>}
    {message && <div role="status" className="toast"><CheckCircle2/>{message}
      <button aria-label="Đóng thông báo" className="plain" onClick={() => setMessage("")}><X/></button></div>}
  </>;
}
