import { useEffect, useState } from "react";
import api from "../../services/axiosClient";

const INIT = { name: "", rowsCount: "8", seatsPerRow: "8", vipRows: "D, E" };

export default function RoomManager() {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(INIT);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const load = () => {
    setLoading(true);
    api
      .get("/admin/rooms")
      .then((res) => setRooms(res.data.rooms || []))
      .catch((err) => setMsg({ type: "error", text: err.response?.data?.message || "Không tải được danh sách phòng" }))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    setSubmitting(true);
    try {
      const res = await api.post("/admin/rooms", form);
      setRooms((prev) => [...prev, res.data.room]);
      setForm(INIT);
      setMsg({ type: "ok", text: "Đã thêm phòng chiếu mới" });
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Không thể tạo phòng chiếu" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <h1 className="ad-title">Quản lý rạp</h1>
      <p className="ad-sub">Thêm mới và quản lý danh sách phòng chiếu của rạp.</p>

      {msg.text && <p className={`ad-alert ad-alert--${msg.type}`}>{msg.text}</p>}

      <section className="ad-card">
        <div className="ad-card-head">
          <h2>Thêm phòng chiếu</h2>
        </div>

        <form onSubmit={onSubmit}>
          <div className="ad-form-grid ad-form-grid--2">
            <div className="ad-field">
              <label htmlFor="room-name">Tên phòng</label>
              <input
                id="room-name"
                name="name"
                type="text"
                value={form.name}
                onChange={onChange}
                placeholder="VD: Phòng chiếu 03"
                required
              />
            </div>

            <div className="ad-field">
              <label htmlFor="room-vip">Hàng VIP (cách nhau dấu phẩy)</label>
              <input
                id="room-vip"
                name="vipRows"
                type="text"
                value={form.vipRows}
                onChange={onChange}
                placeholder="VD: D, E, F"
              />
            </div>

            <div className="ad-field">
              <label htmlFor="room-rows">Số hàng ghế (1 - 12)</label>
              <input
                id="room-rows"
                name="rowsCount"
                type="number"
                min="1"
                max="12"
                value={form.rowsCount}
                onChange={onChange}
                required
              />
            </div>

            <div className="ad-field">
              <label htmlFor="room-cols">Ghế mỗi hàng (4 - 14)</label>
              <input
                id="room-cols"
                name="seatsPerRow"
                type="number"
                min="4"
                max="14"
                value={form.seatsPerRow}
                onChange={onChange}
                required
              />
            </div>
          </div>

          <div className="ad-form-actions">
            <button type="submit" className="ad-submit" disabled={submitting}>
              {submitting ? "Đang tạo..." : "Thêm phòng"}
            </button>
          </div>
        </form>
      </section>

      <section className="ad-card">
        <div className="ad-card-head">
          <h2>Danh sách phòng chiếu</h2>
          <span className="ad-count">{rooms.length} phòng</span>
        </div>

        <table className="ad-table">
          <thead>
            <tr>
              <th>Tên phòng</th>
              <th>Số hàng ghế</th>
              <th>Ghế mỗi hàng</th>
              <th>Hàng VIP</th>
              <th>Tổng số ghế</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan="5" className="ad-empty">Đang tải...</td></tr>
            )}
            {!loading && rooms.length === 0 && (
              <tr><td colSpan="5" className="ad-empty">Chưa có phòng chiếu nào</td></tr>
            )}
            {rooms.map((r) => (
              <tr key={r.id}>
                <td className="strong">{r.name}</td>
                <td>{r.rows || "—"}</td>
                <td>{r.cols || "—"}</td>
                <td>{Array.isArray(r.vipRows) && r.vipRows.length ? r.vipRows.join(", ") : "—"}</td>
                <td>{r.totalSeats || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
