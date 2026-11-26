import { useEffect, useState } from "react";
import api from "../../services/axiosClient";

export default function RoomManager() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/rooms")
      .then((res) => setRooms(res.data.rooms))
      .catch((err) => setError(err.response?.data?.message || "Không tải được danh sách phòng"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <h1 className="ad-title">Quản lý rạp</h1>
      <p className="ad-sub">Danh sách phòng chiếu hiện có của rạp.</p>

      {error && <p className="ad-alert ad-alert--error">{error}</p>}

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
              <th>Tổng số ghế</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan="4" className="ad-empty">Đang tải...</td></tr>
            )}
            {!loading && rooms.length === 0 && (
              <tr><td colSpan="4" className="ad-empty">Chưa có phòng chiếu nào</td></tr>
            )}
            {rooms.map((r) => (
              <tr key={r.id}>
                <td className="strong">{r.name}</td>
                <td>{r.rows || "—"}</td>
                <td>{r.cols || "—"}</td>
                <td>{r.totalSeats || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}