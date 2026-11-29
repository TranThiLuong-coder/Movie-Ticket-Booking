import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./AccountMenu.css";

// Nút có menu thả xuống (dùng cho nút "Admin" và nút "Tài khoản")
// items: [{ label, to? , onClick? , danger? }]
export default function AccountMenu({ label, items, className = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="acm" ref={ref}>
      <button
        type="button"
        className={`acm-btn ${className}`}
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {label} <span className="acm-caret">▾</span>
      </button>

      {open && (
        <div className="acm-menu" role="menu">
          {items.map((it) =>
            it.to ? (
              <Link key={it.label} to={it.to} className="acm-item" onClick={() => setOpen(false)}>
                {it.label}
              </Link>
            ) : (
              <button
                key={it.label}
                type="button"
                className={`acm-item ${it.danger ? "acm-item--danger" : ""}`}
                onClick={() => {
                  setOpen(false);
                  it.onClick?.();
                }}
              >
                {it.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}