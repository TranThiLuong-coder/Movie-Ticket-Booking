import { useEffect, useMemo, useState } from "react";
import api from "../../services/axiosClient";

const EMPTY = { movieId: "", roomId: "", date: "", time: "" };
// các khung giờ cả ngày từ 00:00, mỗi suất cách nhau 1 tiếng 50 phút
const QUICK_TIMES = [
  "00:00",
  "01:50",
  "03:40",
  "05:30",
  "07:20",
  "09:10",
  "11:00",
  "12:50",
  "14:40",
  "16:30",
  "18:20",
  "20:10",
  "22:00",
];

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("vi-VN", {
    day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh",
  });
const fmtIsoDate = (iso) =>
  new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
const fmtTime = (iso) =>
  new Date(iso).toLocaleTimeString("vi-VN", {
    hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Ho_Chi_Minh",
  });

export default function ShowtimeManager() {
  const [movies, setMovies] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [showtimes, setShowtimes] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [selectedTimes, setSelectedTimes] = useState([]);
  const [filterDate, setFilterDate] = useState("");
  const [filterRoom, setFilterRoom] = useState("");
  const [filterMovie, setFilterMovie] = useState("");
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
        setMovies([...m.data.movies].sort((a, b) => (a.title || "").localeCompare(b.title || "", "vi")));
        setRooms([...r.data.rooms].sort((a, b) => (a.name || "").localeCompare(b.name || "", "vi")));
        await loadShowtimes();
      } catch (err) {
        setError(err.response?.data?.message || "Không tải được dữ liệu suất chiếu");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleQuickTime = (t) => {
    setSelectedTimes((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]
    );
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");

    const timesToCreate = selectedTimes.length > 0 ? selectedTimes : form.time ? [form.time] : [];
    if (timesToCreate.length === 0) {
      setError("Vui lòng nhập hoặc chọn ít nhất 1 khung giờ bắt đầu");
      return;
    }

    setSaving(true);
    let createdCount = 0;
    const failedMsgs = [];

    for (const t of timesToCreate) {
      try {
        await api.post("/admin/showtimes", {
          movieId: form.movieId,
          roomId: form.roomId,
          date: form.date,
          time: t,
        });
        createdCount += 1;
      } catch (err) {
        failedMsgs.push(`${t}: ${err.response?.data?.message || "Thất bại"}`);
      }
    }

    if (createdCount > 0) {
      setOk(`Đã tạo thành công ${createdCount} suất chiếu`);
      setForm((prev) => ({ ...prev, time: "" }));
      setSelectedTimes([]);
      await loadShowtimes();
    }
    if (failedMsgs.length > 0) {
      setError(failedMsgs.join(" | "));
    }
    setSaving(false);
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

  const filteredShowtimes = useMemo(() => {
    return showtimes.filter((s) => {
      if (filterDate && fmtIsoDate(s.start) !== filterDate) return false;
      if (filterRoom && s.roomName !== filterRoom) return false;
      if (filterMovie && s.movieTitle !== filterMovie) return false;
      return true;
    });
  }, [showtimes, filterDate, filterRoom, filterMovie]);

  const groupedByDate = useMemo(() => {
    const dateMap = new Map();
    const sorted = [...filteredShowtimes].sort((a, b) => new Date(a.start) - new Date(b.start));

    sorted.forEach((s) => {
      const isoKey = fmtIsoDate(s.start);
      if (!dateMap.has(isoKey)) {
        dateMap.set(isoKey, { date: fmtDate(s.start), roomMap: new Map() });
      }
      const { roomMap } = dateMap.get(isoKey);
      const roomKey = s.roomName || "Chưa rõ phòng";
      if (!roomMap.has(roomKey)) roomMap.set(roomKey, []);
      roomMap.get(roomKey).push(s);
    });

    return Array.from(dateMap.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([, { date, roomMap }]) => ({
        date,
        rooms: Array.from(roomMap.entries())
          .sort(([a], [b]) => a.localeCompare(b, "vi"))
          .map(([roomName, items]) => ({ roomName, items })),
      }));
  }, [filteredShowtimes]);

  return (
    <>
      <h1 className="adm-title">Quản lý suất chiếu</h1>
      <p className="adm-sub">Tạo suất chiếu mới và quản lý lịch chiếu của rạp.</p>

      {error && <p className="adm-alert adm-alert--error">{error}</p>}
      {ok && <p className="adm-alert adm-alert--ok">{ok}</p>}

      <form className="adm-card" onSubmit={onSubmit}>
        <div className="adm-card-head">
          <h2>Tạo suất chiếu</h2>
        </div>

        <div className="adm-form-grid adm-form-grid--2">
          <div className="adm-field">
            <label htmlFor="movieId">Phim</label>
            <select id="movieId" name="movieId" value={form.movieId} onChange={onChange} required>
              <option value="">Chọn phim</option>
              {movies.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          </div>
          <div className="adm-field">
            <label htmlFor="roomId">Phòng chiếu</label>
            <select id="roomId" name="roomId" value={form.roomId} onChange={onChange} required>
              <option value="">Chọn phòng chiếu</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
          <div className="adm-field">
            <label htmlFor="date">Ngày chiếu</label>
            <input
              id="date"
              name="date"
              type="date"
              value={form.date}
              onChange={onChange}
              onClick={(e) => e.target.showPicker?.()}
              style={{ cursor: "pointer" }}
              required
            />
          </div>
          <div className="adm-field">
            <label htmlFor="time">Giờ bắt đầu</label>
            <input
              id="time"
              name="time"
              type="time"
              value={form.time}
              onChange={onChange}
              onClick={(e) => e.target.showPicker?.()}
              style={{ cursor: "pointer" }}
              required={selectedTimes.length === 0}
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "8px" }}>
              {QUICK_TIMES.map((t) => {
                const active = selectedTimes.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleQuickTime(t)}
                    style={{
                      padding: "4px 10px",
                      borderRadius: "999px",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                      border: active ? "1px solid #ff7347" : "1px solid var(--adm-line)",
                      background: active ? "#ff7347" : "var(--adm-input)",
                      color: active ? "#ffffff" : "inherit",
                    }}
                  >
                    {active ? `✓ ${t}` : t}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() =>
                  setSelectedTimes(
                    selectedTimes.length === QUICK_TIMES.length ? [] : [...QUICK_TIMES]
                  )
                }
                style={{
                  padding: "4px 10px",
                  borderRadius: "999px",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                  border: "1px dashed #ff7347",
                  background: "transparent",
                  color: "#ff7347",
                }}
              >
                {selectedTimes.length === QUICK_TIMES.length ? "Bỏ chọn hết" : "Chọn cả ngày"}
              </button>
            </div>
          </div>
        </div>

        <div className="adm-form-actions">
          <button type="submit" className="adm-btn" disabled={saving}>
            {saving ? "Đang tạo..." : "Tạo suất chiếu"}
          </button>
        </div>
      </form>

      <section className="adm-card">
        <div className="adm-card-head">
          <h2>Danh sách suất chiếu</h2>
          <span className="adm-count">{filteredShowtimes.length} suất chiếu</span>
        </div>

        {/* thanh lọc nhanh theo ngày, phòng và phim */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "10px",
            marginBottom: "16px",
          }}
        >
          <div className="adm-field" style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              title="Lọc theo ngày chiếu"
              style={{ flex: 1 }}
            />
            {filterDate && (
              <button
                type="button"
                className="adm-btn-outline"
                onClick={() => setFilterDate("")}
                style={{ padding: "8px 10px", fontSize: "12px", whiteSpace: "nowrap" }}
              >
                Tất cả ngày
              </button>
            )}
          </div>
          <div className="adm-field">
            <select value={filterRoom} onChange={(e) => setFilterRoom(e.target.value)}>
              <option value="">Tất cả phòng chiếu</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.name}>{r.name}</option>
              ))}
            </select>
          </div>
          <div className="adm-field">
            <select value={filterMovie} onChange={(e) => setFilterMovie(e.target.value)}>
              <option value="">Tất cả phim</option>
              {movies.map((m) => (
                <option key={m.id} value={m.title}>{m.title}</option>
              ))}
            </select>
          </div>
          {(filterDate || filterRoom || filterMovie) && (
            <button
              type="button"
              onClick={() => {
                setFilterDate("");
                setFilterRoom("");
                setFilterMovie("");
              }}
              style={{
                padding: "8px 14px",
                borderRadius: "10px",
                border: "1px solid var(--adm-line)",
                background: "var(--adm-input)",
                color: "inherit",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Xóa bộ lọc
            </button>
          )}
        </div>

        {loading && <p className="adm-empty">Đang tải...</p>}
        {!loading && filteredShowtimes.length === 0 && (
          <p className="adm-empty">Không có suất chiếu nào phù hợp</p>
        )}

        {!loading && groupedByDate.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {groupedByDate.map((day) => (
              <div
                key={day.date}
                style={{
                  border: "1px solid var(--adm-line)",
                  borderRadius: "12px",
                  padding: "16px",
                  background: "var(--adm-input)",
                }}
              >
                <h3 style={{ margin: "0 0 12px", fontSize: "15px", fontWeight: 700, color: "#ff7347" }}>
                  Ngày {day.date}
                </h3>

                <table className="adm-table" style={{ tableLayout: "fixed", width: "100%" }}>
                  <colgroup>
                    <col style={{ width: "22%" }} />
                    <col style={{ width: "14%" }} />
                    <col style={{ width: "50%" }} />
                    <col style={{ width: "14%" }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th>Phòng chiếu</th>
                      <th>Giờ chiếu</th>
                      <th>Phim</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {day.rooms.map((room, roomIdx) =>
                      room.items.map((s, idx) => (
                        <tr
                          key={s.id}
                          style={
                            idx === 0 && roomIdx > 0
                              ? { borderTop: "2px solid var(--adm-line)" }
                              : undefined
                          }
                        >
                          <td className="strong">
                            {room.roomName}
                          </td>
                          <td className="is-lime">{fmtTime(s.start)}</td>
                          <td>{s.movieTitle}</td>
                          <td>
                            <button
                              type="button"
                              className="adm-btn adm-btn--sm"
                              onClick={() => onDelete(s)}
                            >
                              Xóa
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}