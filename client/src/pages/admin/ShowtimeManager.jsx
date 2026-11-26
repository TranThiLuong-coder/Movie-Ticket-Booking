import { useEffect, useState } from "react";
import api from "../../services/axiosClient";

const EMPTY = { movieId: "", roomId: "", date: "", time: "" };

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("vi-VN", {
    day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh",
  });
const fmtTime = (iso) =>
  new Date(iso).toLocaleTimeString("vi-VN", {
    hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Ho_Chi_Minh",
  });

export default function ShowtimeManager() {
  const [movies, setMovies] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [showtimes, setShowtimes] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const loadShowtimes = async () => {
    const res = await api.get("/admin/showtimes");
    setShowtimes(res.data.showtimes);
  };

  useEffect(() => {
    (async () => {
      try {
        const [m, r] = await Promise.all([api.get("/admin/movies"), api.get("/admin/rooms")]);
        setMovies(m.data.movies);
        setRooms(r.data.rooms);
        await loadShowtimes();
      } catch (err) {
        setError(err.response?.data?.message || "Không tải được dữ liệu suất chiếu");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");
    setSaving(true);
    try {
      await api.post("/admin/showtimes", form);
      setForm(EMPTY);
      setOk("Đã tạo suất chiếu");
      await loadShowtimes();
    } catch (err) {
      setError(err.response?.data?.message || "Tạo suất chiếu thất bại");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (s) => {
    if (!window.confirm(`Xóa suất chiếu "${s.movieTitle}" lúc ${fmtTime(s.start)} ngày ${fmtDate(s.start)}?`)) return;
    setError("");
    setOk("");
    try {
      await api.delete(`/admin/showtimes/${s.id}`);
      setOk("Đã xóa suất chiếu");
      await loadShowtimes();
    } catch (err) {
      setError(err.response?.data?.message || "Xóa suất chiếu thất bại");
    }
  };

  return (
    <>
      <h1 className="ad-title">Quản lý suất chiếu</h1>
      <p className="ad-sub">Tạo suất chiếu mới và quản lý lịch chiếu của rạp.</p>

      {error && <p className="ad-alert ad-alert--error">{error}</p>}
      {ok && <p className="ad-alert ad-alert--ok">{ok}</p>}

      <form className="ad-card" onSubmit={onSubmit}>
        <div className="ad-card-head">
          <h2>Tạo suất chiếu</h2>
        </div>

        <div className="ad-form-grid ad-form-grid--2">
          <div className="ad-field">
            <label htmlFor="movieId">Phim</label>
            <select id="movieId" name="movieId" value={form.movieId} onChange={onChange} required>
              <option value="">Chọn phim</option>
              {movies.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          </div>
          <div className="ad-field">
            <label htmlFor="roomId">Phòng chiếu</label>
            <select id="roomId" name="roomId" value={form.roomId} onChange={onChange} required>
              <option value="">Chọn phòng chiếu</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
          <div className="ad-field">
            <label htmlFor="date">Ngày chiếu</label>
            <input id="date" name="date" type="date" value={form.date} onChange={onChange} required />
          </div>
          <div className="ad-field">
            <label htmlFor="time">Giờ bắt đầu</label>
            <input id="time" name="time" type="time" value={form.time} onChange={onChange} required />
          </div>
        </div>

        <div className="ad-form-actions">
          <button type="submit" className="ad-btn" disabled={saving}>
            {saving ? "Đang tạo..." : "Tạo suất chiếu"}
          </button>
        </div>
      </form>

      <section className="ad-card">
        <div className="ad-card-head">
          <h2>Danh sách suất chiếu</h2>
          <span className="ad-count">{showtimes.length} suất chiếu</span>
        </div>

        <table className="ad-table">
          <thead>
            <tr>
              <th>Phim</th>
              <th>Phòng chiếu</th>
              <th>Ngày chiếu</th>
              <th>Giờ bắt đầu</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan="5" className="ad-empty">Đang tải...</td></tr>
            )}
            {!loading && showtimes.length === 0 && (
              <tr><td colSpan="5" className="ad-empty">Chưa có suất chiếu nào</td></tr>
            )}
            {showtimes.map((s) => (
              <tr key={s.id}>
                <td className="strong">{s.movieTitle}</td>
                <td>{s.roomName}</td>
                <td>{fmtDate(s.start)}</td>
                <td className="is-lime">{fmtTime(s.start)}</td>
                <td>
                  <button type="button" className="ad-btn ad-btn--sm" onClick={() => onDelete(s)}>
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}