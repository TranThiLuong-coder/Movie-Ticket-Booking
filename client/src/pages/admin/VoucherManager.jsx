import { useEffect, useState } from "react";
import api from "../../services/axiosClient";

const EMPTY = {
  code: "",
  discountType: "FIXED",
  discountValue: "",
  minOrderAmount: "0",
  maxUsage: "100",
  expiresAt: "",
};

export default function VoucherManager() {
  const [vouchers, setVouchers] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const load = async () => {
    try {
      const res = await api.get("/admin/vouchers");
      setVouchers(res.data.vouchers || []);
    } catch (err) {
      setError(err.response?.data?.message || "Không tải được danh sách voucher");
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
      await api.post("/admin/vouchers", form);
      setForm(EMPTY);
      setOk("Đã tạo mã giảm giá mới");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Tạo voucher thất bại");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (v) => {
    setError("");
    setOk("");
    try {
      await api.patch(`/admin/vouchers/${v._id}`, { isActive: !v.isActive });
      setOk(v.isActive ? `Đã tạm ngưng mã ${v.code}` : `Đã kích hoạt lại mã ${v.code}`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Cập nhật thất bại");
    }
  };

  const onDelete = async (v) => {
    if (!window.confirm(`Xóa voucher "${v.code}"?`)) return;
    setError("");
    setOk("");
    try {
      await api.delete(`/admin/vouchers/${v._id}`);
      setOk(`Đã xóa voucher ${v.code}`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Xóa thất bại");
    }
  };

  return (
    <>
      <h1 className="adm-title">Quản lý voucher</h1>
      <p className="adm-sub">Tạo mới, gia hạn và bật/tắt mã giảm giá cho khách đặt vé.</p>

      {error && <p className="adm-alert adm-alert--error">{error}</p>}
      {ok && <p className="adm-alert adm-alert--ok">{ok}</p>}

      <form className="adm-card" onSubmit={onSubmit}>
        <div className="adm-card-head">
          <h2>Thêm voucher</h2>
        </div>

        <div className="adm-form-grid">
          <div className="adm-field">
            <label htmlFor="v-code">Mã voucher</label>
            <input
              id="v-code"
              name="code"
              value={form.code}
              onChange={onChange}
              placeholder="VD: GIAM30K"
              style={{ textTransform: "uppercase" }}
              required
            />
          </div>

          <div className="adm-field">
            <label htmlFor="v-type">Loại giảm giá</label>
            <select id="v-type" name="discountType" value={form.discountType} onChange={onChange}>
              <option value="FIXED">Giảm số tiền cố định (VNĐ)</option>
              <option value="PERCENT">Giảm theo phần trăm (%)</option>
            </select>
          </div>

          <div className="adm-field">
            <label htmlFor="v-val">
              Giá trị giảm ({form.discountType === "PERCENT" ? "%" : "VNĐ"})
            </label>
            <input
              id="v-val"
              name="discountValue"
              type="number"
              min="1"
              max={form.discountType === "PERCENT" ? 100 : undefined}
              value={form.discountValue}
              onChange={onChange}
              placeholder={form.discountType === "PERCENT" ? "VD: 15" : "VD: 30000"}
              required
            />
          </div>

          <div className="adm-field">
            <label htmlFor="v-min">Đơn tối thiểu (VNĐ)</label>
            <input
              id="v-min"
              name="minOrderAmount"
              type="number"
              min="0"
              value={form.minOrderAmount}
              onChange={onChange}
            />
          </div>

          <div className="adm-field">
            <label htmlFor="v-max">Số lượt tối đa</label>
            <input
              id="v-max"
              name="maxUsage"
              type="number"
              min="1"
              value={form.maxUsage}
              onChange={onChange}
              required
            />
          </div>

          <div className="adm-field">
            <label htmlFor="v-exp">Hạn sử dụng</label>
            <input
              id="v-exp"
              name="expiresAt"
              type="date"
              value={form.expiresAt}
              onChange={onChange}
              onClick={(e) => e.target.showPicker?.()}
              style={{ cursor: "pointer" }}
              required
            />
          </div>
        </div>

        <div className="adm-form-actions">
          <button type="submit" className="adm-btn" disabled={saving}>
            {saving ? "Đang tạo..." : "Thêm voucher"}
          </button>
        </div>
      </form>

      <section className="adm-card">
        <div className="adm-card-head">
          <h2>Danh sách voucher</h2>
          <span className="adm-count">{vouchers.length} mã</span>
        </div>

        <table className="adm-table">
          <thead>
            <tr>
              <th>Mã</th>
              <th>Mức giảm</th>
              <th>Đơn tối thiểu</th>
              <th>Lượt dùng</th>
              <th>Hạn sử dụng</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan="7" className="adm-empty">Đang tải...</td></tr>
            )}
            {!loading && vouchers.length === 0 && (
              <tr><td colSpan="7" className="adm-empty">Chưa có voucher nào</td></tr>
            )}
            {vouchers.map((v) => {
              const expired = new Date(v.expiresAt) < new Date();
              return (
                <tr key={v._id}>
                  <td className="strong" style={{ color: "#ff7347" }}>{v.code}</td>
                  <td>
                    {v.discountType === "PERCENT"
                      ? `${v.discountValue}%`
                      : `${v.discountValue.toLocaleString("vi-VN")} đ`}
                  </td>
                  <td>{(v.minOrderAmount || 0).toLocaleString("vi-VN")} đ</td>
                  <td>{v.usedCount}/{v.maxUsage}</td>
                  <td>{new Date(v.expiresAt).toLocaleDateString("vi-VN")}</td>
                  <td>
                    {expired ? (
                      <span className="adm-badge adm-badge--other">Hết hạn</span>
                    ) : v.isActive ? (
                      <span className="adm-badge adm-badge--now">Hoạt động</span>
                    ) : (
                      <span className="adm-badge adm-badge--soon">Tạm ngưng</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="adm-btn adm-btn--sm"
                        style={{ background: v.isActive ? "#64748b" : "#16a34a" }}
                        onClick={() => toggleActive(v)}
                      >
                        {v.isActive ? "Tắt" : "Bật"}
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--sm"
                        onClick={() => onDelete(v)}
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </>
  );
}
