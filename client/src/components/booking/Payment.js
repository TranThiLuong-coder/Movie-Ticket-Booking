import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useTheme } from '../../context/ThemeContext';

const PAYMENT_OPTIONS = [
  { id: 'MOMO', name: 'Ví MoMo', desc: 'Quét mã QR MoMo để xác nhận nhanh' },
  { id: 'VNPAY', name: 'VNPay QR', desc: 'Thanh toán qua ứng dụng ngân hàng' },
  { id: 'ATM', name: 'Thẻ ATM / Nội địa', desc: 'Xác nhận giả lập qua cổng nội địa' },
];

// component chọn phương thức thanh toán và hiển thị mã QR giả lập
const Payment = ({ paymentMethod, onChangeMethod, amount, showtimeId }) => {
  const { isDark } = useTheme() || { isDark: true };
  const qrValue = `BHC-PAY|${showtimeId}|${paymentMethod}|${amount}`;

  return (
    <section className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
      <h2 className="text-base font-bold text-white mb-1">Phương thức thanh toán</h2>
      <p className="text-xs text-gray-400 mb-4">
        Đặt vé giả lập — chọn phương thức và bấm xác nhận để nhận vé ngay.
      </p>

      <div className="space-y-3">
        {PAYMENT_OPTIONS.map((opt) => {
          const active = paymentMethod === opt.id;
          return (
            <label
              key={opt.id}
              htmlFor={`pay-${opt.id}`}
              className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                active
                  ? 'border-[#ff7347] bg-[#ff7347]/10'
                  : isDark
                  ? 'border-gray-800 bg-gray-950/60 hover:border-gray-700'
                  : 'border-gray-200 bg-gray-50 hover:border-gray-300'
              }`}
            >
              <input
                id={`pay-${opt.id}`}
                type="radio"
                name="paymentMethod"
                value={opt.id}
                checked={active}
                onChange={() => onChangeMethod(opt.id)}
                className="mt-1 accent-[#ff7347]"
              />
              <div>
                <p className="text-sm font-semibold text-white">{opt.name}</p>
                <p className="text-xs text-gray-400">{opt.desc}</p>
              </div>
            </label>
          );
        })}
      </div>

      {/* khung quét mã QR giả lập cho MoMo / VNPay */}
      {(paymentMethod === 'MOMO' || paymentMethod === 'VNPAY') && (
        <div className="mt-4 p-4 rounded-xl bg-white text-gray-800 flex flex-col sm:flex-row items-center gap-4">
          <div className="p-2 bg-white rounded-lg border border-gray-200 shrink-0">
            <QRCodeSVG value={qrValue} size={110} />
          </div>
          <div className="text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Mã QR thanh toán ({paymentMethod})
            </p>
            <p className="text-lg font-black text-[#ff7347] mt-0.5">
              {amount.toLocaleString()}đ
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Quét mã bằng ứng dụng hoặc bấm nút &ldquo;Xác nhận đặt vé&rdquo; ở bên phải để hoàn tất.
            </p>
          </div>
        </div>
      )}
    </section>
  );
};

export default Payment;
