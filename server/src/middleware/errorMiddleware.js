const notFound = (req, res, next) => {
  const error = new Error(`Không tìm thấy đường dẫn: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || "Lỗi máy chủ";

  if (err.name === "CastError") {
    statusCode = 400;
    message = "ID không đúng định dạng";
  } else if (err.code === 11000) {
    statusCode = 400;
    message = "Dữ liệu đã tồn tại";
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  }

  res.status(statusCode).json({ message });
};

module.exports = { notFound, errorHandler };