import { useEffect, useState } from "react";
import api from "../../services/axiosClient";

// Dữ liệu minh họa theo Figma, chỉ hiện khi chưa có booking thật
const DEMO_MOVIES = [
  { title: "Bên kia đường chân trời", revenue: 420e6 },
  { title: "Thành phố không ngủ", revenue: 315e6 },
  { title: "Mùa hè năm ấy", revenue: 240e6 },
  { title: "Khu rừng kỳ diệu", revenue: 180e6 },
];
const DEMO_DAYS = [
  { date: "2026-11-13", tickets: 120, revenue: 18e6 },
  { date: "2026-11-14", tickets: 98, revenue: 14.7e6 },
];

const toMillion = (v) => `${(v / 1e6).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} triệu`;
const fmtDate = (d) => d.split("-").reverse().join("/");

export default function RevenueStats() {
  const [data, setData] = useState({ byMovie: [], byDay: [], availableMonths: [] });
  const [selectedMonth, setSelectedMonth] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .get("/admin/stats/revenue", {
        params: selectedMonth ? { month: selectedMonth } : undefined,
      })
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || "Không tải được thống kê"))
      .finally(() => setLoading(false));
  }, [selectedMonth]);

  const isDemo = !loading && !selectedMonth && data.byMovie.length === 0 && data.byDay.length === 0;
  const byMovie = isDemo ? DEMO_MOVIES : data.byMovie;
  const byDay = isDemo ? DEMO_DAYS : data.byDay;
  const availableMonths = data.availableMonths || [];
  const max = Math.max(...byMovie.map((m) => m.revenue), 1);
  const tag = isDemo ? "Dữ liệu minh họa" : "Dữ liệu thực";
  const totalRevenue = byMovie.reduce((sum, m) => sum + (Number(m.revenue) || 0), 0);
  const totalTickets = byDay.reduce((sum, d) => sum + (Number(d.tickets) || 0), 0);

  const fmtMonthLabel = (ym) => {
    const [y, m] = ym.split("-");
    return `Tháng ${m}/${y}`;
  };

  return (
    <>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: "12px",
          marginBottom: "18px",
        }}
      >
        <div>
          <h1 className="adm-title">Thống kê doanh thu</h1>
          <p className="adm-sub" style={{ marginBottom: 0 }}>
            Theo dõi doanh thu và hiệu quả kinh doanh hệ thống
          </p>
        </div>

        <div className="adm-field" style={{ minWidth: "180px" }}>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            aria-label="Lọc doanh thu theo tháng"
          >
            <option value="">Tất cả các tháng</option>
            {availableMonths.map((ym) => (
              <option key={ym} value={ym}>
                {fmtMonthLabel(ym)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="adm-alert ad-alert--error">{error}</p>}

      {/* thẻ tổng quan doanh thu gọn nhẹ */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "12px",
          marginBottom: "16px",
        }}
      >
        <div className="adm-card" style={{ marginBottom: 0, padding: "10px 16px" }}>
          <p className="adm-note" style={{ margin: 0, fontSize: "11px" }}>TỔNG DOANH THU</p>
          <p style={{ margin: "2px 0 0", fontSize: "18px", fontWeight: 800, color: "#ff7347" }}>
            {totalRevenue.toLocaleString("vi-VN")} đ
          </p>
        </div>
        <div className="adm-card" style={{ marginBottom: 0, padding: "10px 16px" }}>
          <p className="adm-note" style={{ margin: 0, fontSize: "11px" }}>TỔNG VÉ ĐÃ BÁN</p>
          <p style={{ margin: "2px 0 0", fontSize: "18px", fontWeight: 800 }}>
            {totalTickets.toLocaleString("vi-VN")} vé
          </p>
        </div>
        <div className="adm-card" style={{ marginBottom: 0, padding: "10px 16px" }}>
          <p className="adm-note" style={{ margin: 0, fontSize: "11px" }}>PHIM CÓ DOANH THU</p>
          <p style={{ margin: "2px 0 0", fontSize: "18px", fontWeight: 800 }}>
            {byMovie.length} phim
          </p>
        </div>
      </div>

      <section className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>Doanh thu theo phim</h2>
            <p className="adm-note" style={{ margin: "4px 0 0" }}>So sánh doanh thu vé • Đơn vị: triệu đồng</p>
          </div>
          <span className="adm-tag">{tag}</span>
        </div>

        {loading ? (
          <p className="adm-empty">Đang tải...</p>
        ) : (
          <div className="adm-chart">
            {byMovie.map((m) => (
              <div className="adm-bar-row" key={m.title}>
                <span className="adm-bar-label">{m.title}</span>
                <div className="adm-bar-track">
                  <div className="adm-bar-wrap" style={{ width: `${(m.revenue / max) * 80}%` }}>
                    <div className="adm-bar" style={{ width: "100%" }} />
                    <span className="adm-bar-value" style={{ left: "100%" }}>{toMillion(m.revenue)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {isDemo && (
          <p className="adm-note">Số liệu mẫu dùng để minh họa bố cục, chưa phải doanh thu thực tế.</p>
        )}
      </section>

      <section className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>Doanh thu theo ngày</h2>
            <p className="adm-note" style={{ margin: "4px 0 0" }}>So sánh doanh thu vé • Đơn vị: triệu đồng</p>
          </div>
          <span className="adm-tag">{tag}</span>
        </div>

        <table className="adm-table">
          <thead>
            <tr>
              <th>Ngày chiếu</th>
              <th>Số vé bán</th>
              <th>Doanh thu</th>
            </tr>
          </thead>
          <tbody>
            {byDay.map((d) => (
              <tr key={d.date}>
                <td className="strong">{fmtDate(d.date)}</td>
                <td>{d.tickets}</td>
                <td className="is-lime">{toMillion(d.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {isDemo && (
          <p className="adm-note">Số liệu mẫu dùng để minh họa bố cục, chưa phải doanh thu thực tế.</p>
        )}
      </section>
    </>
  );
}