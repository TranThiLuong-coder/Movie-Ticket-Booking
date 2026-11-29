import "./Auth.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AuthLayout, { PasswordField } from "../../components/common/AuthLayout";
export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "", agree: false });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) return setError("Mật khẩu phải có ít nhất 8 ký tự");
    if (!form.agree) return setError("Bạn cần đồng ý với Điều khoản và Chính sách bảo mật");

    setSubmitting(true);
    try {
      await register(form.username, form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Không kết nối được máy chủ");
    } finally {
      setSubmitting(false);
    }
  };

  const stop = (e) => e.preventDefault();

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={onSubmit}>
        <h2>Đăng ký</h2>
        <p className="auth-form-sub">Tạo tài khoản mới để bắt đầu đặt vé.</p>

        <div className="auth-field">
          <label htmlFor="username">Tên đăng nhập</label>
          <input
            id="username"
            name="username"
            type="text"
            value={form.username}
            onChange={onChange}
            placeholder="Tạo tên đăng nhập của bạn"
            autoComplete="username"
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={onChange}
            placeholder="Nhập địa chỉ email"
            autoComplete="email"
            required
          />
        </div>

        <PasswordField
          label="Mật khẩu"
          name="password"
          value={form.password}
          onChange={onChange}
          placeholder="Tạo mật khẩu (ít nhất 8 ký tự)"
        />

        <label className="auth-check">
          <input type="checkbox" name="agree" checked={form.agree} onChange={onChange} />
          <span>
            Tôi đồng ý với{" "}
            <a href="#dieu-khoan" className="auth-link" onClick={stop}>Điều khoản</a> và{" "}
            <a href="#bao-mat" className="auth-link" onClick={stop}>Chính sách bảo mật</a>.
          </span>
        </label>

        {error && <p className="auth-error">{error}</p>}

        <button type="submit" className="auth-btn auth-btn--primary" disabled={submitting}>
          {submitting ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
        </button>
      </form>
    </AuthLayout>
  );
}