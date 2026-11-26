import { useEffect, useState } from "react";
import api from "../../services/axiosClient";

const GENRES = [
  "Hành động", "Phiêu lưu", "Tình cảm", "Hoạt hình", "Kinh dị",
  "Hài", "Hình sự", "Khoa học viễn tưởng", "Tâm lý",
];
const STATUS = [
  { value: "NOW_SHOWING", label: "Đang chiếu" },
  { value: "COMING_SOON", label: "Sắp chiếu" },
];
const EMPTY = { title: "", genre: "", duration: "", status: "", releaseDate: "" };

const badge = (status) => {
  if (status === "NOW_SHOWING") return <span className="ad-badge ad-badge--now">Đang chiếu</span>;
  if (status === "COMING_SOON") return <span className="ad-badge ad-badge--soon">Sắp chiếu</span>;
  return <span className="ad-badge ad-badge--other">{status || "—"}</span>;
};

export default function MovieManager() {
  const [movies, setMovies] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const load = async () => {
    try {
      const res = await api.get("/admin/movies");
      setMovies(res.data.movies);
    } catch (err) {
      setError(err.response?.data?.message || "Không tải được danh sách phim");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");
    setSaving(true);
    try {
      await api.post("/admin/movies", form);
      setForm(EMPTY);
      setOk("Đã thêm phim");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Thêm phim thất bại");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (m) => {
    if (!window.confirm(`Xóa phim "${m.title}"?`)) return;
    setError("");
    setOk("");
    try {
      await api.delete(`/admin/movies/${m.id}`);
      setOk("Đã xóa phim");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Xóa phim thất bại");
    }
  };

  return (
    <>
      <h1 className="ad-title">Quản lý phim</h1>
      <p className="ad-sub">Thêm phim mới và quản lý danh sách phim của rạp.</p>

      {error && <p className="ad-alert ad-alert--error">{error}</p>}
      {ok && <p className="ad-alert ad-alert--ok">{ok}</p>}

      <form className="ad-card" onSubmit={onSubmit}>
        <div className="ad-card-head">
          <h2>Thêm phim</h2>
        </div>

        <div className="ad-form-grid">
          <div className="ad-field">
            <label htmlFor="title">Tên phim</label>
            <input id="title" name="title" value={form.title} onChange={onChange} placeholder="Nhập tên phim" required />
          </div>
          <div className="ad-field">
            <label htmlFor="genre">Thể loại</label>
            <select id="genre" name="genre" value={form.genre} onChange={onChange} required>
              <option value="">Chọn thể loại</option>
              {GENRES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
          <div className="ad-field">
            <label htmlFor="duration">Thời lượng</label>
            <input id="duration" name="duration" type="number" min="1" value={form.duration} onChange={onChange} placeholder="Nhập thời lượng (phút)" required />
          </div>
          <div className="ad-field">
            <label htmlFor="status">Trạng thái</label>
            <select id="status" name="status" value={form.status} onChange={onChange} required>
              <option value="">Chọn trạng thái</option>
              {STATUS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <div className="ad-field">
            <label htmlFor="releaseDate">Ngày khởi chiếu</label>
            <input id="releaseDate" name="releaseDate" type="date" value={form.releaseDate} onChange={onChange} required />
          </div>
        </div>

        <div className="ad-form-actions">
          <button type="submit" className="ad-btn" disabled={saving}>
            {saving ? "Đang thêm..." : "Thêm phim"}
          </button>
        </div>
      </form>

      <section className="ad-card">
        <div className="ad-card-head">
          <h2>Danh sách phim</h2>
          <span className="ad-count">{movies.length} phim</span>
        </div>

        <table className="ad-table">
          <thead>
            <tr>
              <th>Tên phim</th>
              <th>Thể loại</th>
              <th>Thời lượng</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan="5" className="ad-empty">Đang tải...</td></tr>
            )}
            {!loading && movies.length === 0 && (
              <tr><td colSpan="5" className="ad-empty">Chưa có phim nào</td></tr>
            )}
            {movies.map((m) => (
              <tr key={m.id}>
                <td className="strong">{m.title}</td>
                <td>{m.genre}</td>
                <td>{m.duration} phút</td>
                <td>{badge(m.status)}</td>
                <td>
                  <button type="button" className="ad-btn ad-btn--sm" onClick={() => onDelete(m)}>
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