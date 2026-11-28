import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/axiosClient";
import { useAuth } from "../../context/AuthContext";
import UserHeader from "../../components/common/UserHeader";
import "./Profile.css";

// Thử lần lượt các endpoint lấy vé của người dùng (do TV phụ trách đặt vé làm)
const TICKET_ENDPOINTS = ["/bookings/my", "/bookings/me", "/bookings/my-bookings"];

async function fetchTickets() {
  for (const url of TICKET_ENDPOINTS) {
    try {
      const res = await api.get(url);
      const d = res.data;
      return Array.isArray(d) ? d : d.bookings || d.data || [];
    } catch {
      /* thử endpoint tiếp theo */
    }
  }
  return null; // chưa có API
}

const money = (v) => (Number(v) || 0).toLocaleString("vi-VN") + " đ";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "" });
  const [pw, setPw] = useState({ oldPassword: "", newPassword: "" });
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);
  const [tickets, setTickets] = useState(undefined); // undefined = đang tải, null = chưa có API

  useEffect(() => {
    if (user) setForm({ name: user.name || "", phone: user.phone || "", email: user.email || "" });
  }, [user]);

  useEffect(() => {
    fetchTickets().then(setTickets);
  }, []);

  const flash = (type, text) => setMsg({ type, text });

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    flash("", "");
    try {
      const res = await api.put("/users/me", form);
      setUser({ ...user, ...res.data.user });
      setEditing(false);
      flash("ok", "Đã cập nhật hồ sơ");
    } catch (err) {
      flash("error", err.response?.data?.message || "Cập nhật thất bại");
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    flash("", "");
    try {
      await api.put("/users/me/password", pw);
      setPw({ oldPassword: "", newPassword: "" });
      flash("ok", "Đổi mật khẩu thành công");
    } catch (err) {
      flash("error", err.response?.data?.message || "Đổi mật khẩu thất bại");
    }
  };

  const handleCancelTicket = async (bookingId) => {
    if (!window.confirm("Bạn chắc chắn muốn hủy vé này?")) return;
    flash("", "");
    try {
      await api.put(`/bookings/${bookingId}/cancel`);
      setTickets((prev) =>
        Array.isArray(prev)
          ? prev.map((item) => (item._id === bookingId ? { ...item, status: "CANCELLED" } : item))
          : prev
      );
      flash("ok", "Đã hủy vé thành công");
    } catch (err) {
      flash("error", err.response?.data?.message || "Không thể hủy vé");
    }
  };

  if (!user) return null;
  const displayName = user.name || user.username;
  const isAdmin = /admin/i.test(user.role || "");
  const list = Array.isArray(tickets) ? tickets : [];

  return (
    <div className="pf-page">
      <UserHeader />

      <main className="pf-main">
        <p className="pf-crumb">
          <Link to="/">TRANG CHỦ</Link> / TÀI KHOẢN
        </p>
        <h1 className="pf-title">Tài khoản của tôi</h1>
        <p className="pf-sub">Quản lý thông tin cá nhân và những buổi hẹn cùng điện ảnh.</p>

        {msg.text && <p className={`pf-alert pf-alert--${msg.type}`}>{msg.text}</p>}

        <section className="pf-card pf-profile">
          <div className="pf-avatar">{displayName.charAt(0).toUpperCase()}</div>
          <div className="pf-info">
            <div className="pf-name-row">
              <h2>{displayName}</h2>
              <span className="pf-badge">{isAdmin ? "Quản trị viên" : "Thành viên BHC"}</span>
            </div>
            <p>Tên đăng nhập: {user.username}</p>
            <p>{user.email}</p>
            {user.phone && <p>SĐT: {user.phone}</p>}
          </div>
          <div className="pf-actions">
            <button type="button" className="pf-btn pf-btn--ghost" onClick={() => setEditing(!editing)}>
              {editing ? "Đóng" : "Chỉnh sửa hồ sơ"}
            </button>
          </div>
        </section>

        {editing && (
          <section className="pf-card">
            <div className="pf-edit-grid">
              <form onSubmit={saveProfile} className="pf-form">
                <h3>Thông tin cá nhân</h3>
                <label>Họ tên</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                <label>Số điện thoại</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <label>Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                <button type="submit" className="pf-btn" disabled={saving}>
                  {saving ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </form>

              <form onSubmit={changePassword} className="pf-form">
                <h3>Đổi mật khẩu</h3>
                <label>Mật khẩu cũ</label>
                <input type="password" value={pw.oldPassword} onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })} required />
                <label>Mật khẩu mới (ít nhất 8 ký tự)</label>
                <input type="password" minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required />
                <button type="submit" className="pf-btn">Đổi mật khẩu</button>
              </form>
            </div>
          </section>
        )}

        <section className="pf-tickets">
          <div className="pf-tickets-head">
            <div>
              <h2>Vé của tôi</h2>
              <p>Những bộ phim đã đặt, sẵn sàng chờ giờ chiếu.</p>
            </div>
            {Array.isArray(tickets) && <span className="pf-count">{list.length} đơn vé đã mua</span>}
          </div>

          {tickets === undefined && <p className="pf-empty">Đang tải...</p>}
          {tickets === null && (
            <p className="pf-empty">Chưa có dữ liệu vé (đang chờ API đặt vé của nhóm).</p>
          )}
          {Array.isArray(tickets) && list.length === 0 && (
            <p className="pf-empty">Bạn chưa đặt vé nào.</p>
          )}

          {list.map((b) => {
            const st = b.showtime || {};
            const title = st.movie?.title || b.movie?.title || b.movieTitle || "Vé xem phim";
            const total = b.totalPrice ?? b.totalAmount ?? b.total ?? b.amount;
            const seats = Array.isArray(b.seats)
              ? b.seats.map((s) => s.seatCode || s).join(", ")
              : "";
            const start = st.startTime || st.startAt || st.start;
            return (
              <article className="pf-ticket" key={b._id || b.id}>
                <div className="pf-ticket-main">
                  <h3>{title}</h3>
                  {start && (
                    <p>
                      {new Date(start).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}
                    </p>
                  )}
                  {seats && <p>Ghế: {seats}</p>}
                  <div style={{ display: "flex", gap: "8px", alignItems: "center", marginTop: "6px", flexWrap: "wrap" }}>
                    {b.status && <span className="pf-badge">{b.status}</span>}
                    {b.bookingCode && <span style={{ fontSize: "12px", fontWeight: 700, color: "#ff7347" }}>#{b.bookingCode}</span>}
                  </div>
                </div>
                <div className="pf-ticket-side" style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "8px" }}>
                  {total != null && <strong>{money(total)}</strong>}
                  {b.status === "CONFIRMED" && (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <Link
                        to={`/booking/confirmation?id=${b._id || b.id}`}
                        className="pf-btn"
                        style={{ padding: "6px 12px", fontSize: "12px", textDecoration: "none" }}
                      >
                        Xem mã QR
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleCancelTicket(b._id || b.id)}
                        className="pf-btn-outline"
                        style={{ padding: "6px 12px", fontSize: "12px", color: "#ef4444", borderColor: "rgba(239,68,68,0.4)" }}
                      >
                        Hủy vé
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}