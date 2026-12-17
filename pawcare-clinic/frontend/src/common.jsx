import { useEffect, useState } from "react";

export const labels = {
  BOOKED: "Đã đặt",
  COMPLETED: "Hoàn tất",
  CANCELLED: "Đã hủy",
};
export const rates = { SMALL: 200000, LARGE: 250000 };
export const money = value => new Intl.NumberFormat("vi-VN").format(value) + " ₫";
export const formatDate = iso => iso?.split("-").reverse().join("/") || "…";

export async function request(path, options = {}) {
  const result = await fetch("/api" + path, options);
  const data = await result.json().catch(() => null);
  if (!result.ok || data === null) {
    throw new Error(data?.error || "Không thể lấy dữ liệu. Hãy kiểm tra kết nối đến máy chủ.");
  }
  return data;
}

export function useData(path, version = 0) {
  const [state, setState] = useState({});
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    request(path, { signal: controller.signal })
      .then(data => setState({ path, version, data }))
      .catch(error => {
        if (!controller.signal.aborted) setState({ path, version, error: error.message });
      });
    return () => controller.abort();
  }, [path, version]);
  return state.path === path && state.version === version ? state : {};
}

export function Status({ status }) {
  return <span className={`badge ${status}`} title={status}>{labels[status]}</span>;
}

export function ErrorMessage({ message }) {
  return message && <div className="error" role="alert">{message}</div>;
}
