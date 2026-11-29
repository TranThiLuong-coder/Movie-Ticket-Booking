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
const EMPTY = {
  title: "",
  genres: [],
  duration: "",
  status: "",
  releaseDate: "",
  ageRating: "P",
  poster: "",
  trailer: "",
  description: "",
};

const badge = (status) => {
  if (status === "NOW_SHOWING") return <span className="adm-badge adm-badge--now">Đang chiếu</span>;
  if (status === "COMING_SOON") return <span className="adm-badge adm-badge--soon">Sắp chiếu</span>;
  return <span className="adm-badge adm-badge--other">{status || "—"}</span>;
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

  const toggleGenre = (g) => {
    setForm((prev) => ({
      ...prev,
      genres: prev.genres.includes(g)
        ? prev.genres.filter((item) => item !== g)
        : [...prev.genres, g],
    }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");
    if (form.genres.length === 0) {
      setError("Vui lòng chọn ít nhất 1 thể loại");
      return;
    }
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
      <h1 className="adm-title">Quản lý phim</h1>
      <p className="adm-sub">Thêm phim mới và quản lý danh sách phim của rạp.</p>

      {error && <p className="adm-alert adm-alert--error">{error}</p>}
      {ok && <p className="adm-alert adm-alert--ok">{ok}</p>}

      <form className="adm-card" onSubmit={onSubmit}>
        <div className="adm-card-head">
          <h2>Thêm phim</h2>
        </div>

        <div className="adm-form-grid">
          <div className="adm-field">
            <label htmlFor="title">Tên phim</label>
            <input id="title" name="title" value={form.title} onChange={onChange} placeholder="Nhập tên phim" required />
          </div>
          <div className="adm-field" style={{ gridColumn: "1 / -1" }}>
            <label>Thể loại (chọn 1 hoặc nhiều)</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "4px" }}>
              {GENRES.map((g) => {
                const selected = form.genres.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleGenre(g)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "999px",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                      border: selected ? "1px solid #ff7347" : "1px solid var(--adm-line)",
                      background: selected ? "#ff7347" : "var(--adm-input)",
                      color: selected ? "#ffffff" : "inherit",
                      transition: "0.15s",
                    }}
                  >
                    {selected ? `✓ ${g}` : g}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="adm-field">
            <label htmlFor="duration">Thời lượng</label>
            <input id="duration" name="duration" type="number" min="1" value={form.duration} onChange={onChange} placeholder="Nhập thời lượng (phút)" required />
          </div>
          <div className="adm-field">
            <label htmlFor="status">Trạng thái</label>
            <select id="status" name="status" value={form.status} onChange={onChange} required>
              <option value="">Chọn trạng thái</option>
              {STATUS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <div className="adm-field">
            <label htmlFor="releaseDate">Ngày khởi chiếu</label>
            <input id="releaseDate" name="releaseDate" type="date" value={form.releaseDate} onChange={onChange} required />
          </div>
          <div className="adm-field">
            <label htmlFor="ageRating">Giới hạn tuổi</label>
            <select id="ageRating" name="ageRating" value={form.ageRating} onChange={onChange}>
              <option value="P">P - Mọi lứa tuổi</option>
              <option value="T13">T13</option>
              <option value="T16">T16</option>
              <option value="T18">T18</option>
            </select>
          </div>
          <div className="adm-field">
            <label htmlFor="poster">Link ảnh Poster</label>
            <input id="poster" name="poster" value={form.poster} onChange={onChange} placeholder="https://..." />
          </div>
          <div className="adm-field">
            <label htmlFor="trailer">Link Trailer YouTube</label>
            <input id="trailer" name="trailer" value={form.trailer} onChange={onChange} placeholder="https://www.youtube.com/watch?v=..." />
          </div>
          <div className="adm-field" style={{ gridColumn: "1 / -1" }}>
            <label htmlFor="description">Mô tả phim</label>
            <textarea
              id="description"
              name="description"
              rows="2"
              value={form.description}
              onChange={onChange}
              placeholder="Nhập tóm tắt nội dung phim..."
            />
          </div>
        </div>

        <div className="adm-form-actions">
          <button type="submit" className="adm-btn" disabled={saving}>
            {saving ? "Đang thêm..." : "Thêm phim"}
          </button>
        </div>
      </form>

      <section className="adm-card">
        <div className="adm-card-head">
          <h2>Danh sách phim</h2>
          <span className="adm-count">{movies.length} phim</span>
        </div>

        <table className="adm-table">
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
              <tr><td colSpan="5" className="adm-empty">Đang tải...</td></tr>
            )}
            {!loading && movies.length === 0 && (
              <tr><td colSpan="5" className="adm-empty">Chưa có phim nào</td></tr>
            )}
            {movies.map((m) => (
              <tr key={m.id}>
                <td className="strong">{m.title}</td>
                <td>{m.genre}</td>
                <td>{m.duration} phút</td>
                <td>{badge(m.status)}</td>
                <td>
                  <button type="button" className="adm-btn adm-btn--sm" onClick={() => onDelete(m)}>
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